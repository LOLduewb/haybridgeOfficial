/* eslint-disable object-curly-spacing, no-trailing-spaces, operator-linebreak, no-unused-vars, require-jsdoc, indent, comma-dangle, no-empty, curly, max-len */

import { onRequest } from "firebase-functions/v2/https";
import { defineSecret } from "firebase-functions/params";
import { logger } from "firebase-functions";
import admin from "firebase-admin";
import { Client } from "@microsoft/microsoft-graph-client";
import { ClientSecretCredential } from "@azure/identity";

if (!admin.apps.length) {
  admin.initializeApp();
}
  
const db = admin.firestore();
const TEST_MODE = false;

/* ─────────── Ameria vPOS secrets ─────────── */
const VPOS_CLIENT_ID = defineSecret("VPOS_CLIENT_ID");
const VPOS_USERNAME = defineSecret("VPOS_USERNAME");
const VPOS_PASSWORD = defineSecret("VPOS_PASSWORD");
const BASE_URL = defineSecret("BASE_URL");
const MS_TENANT_ID = defineSecret("MS_TENANT_ID");
const MS_CLIENT_ID = defineSecret("MS_CLIENT_ID");
const MS_CLIENT_SECRET = defineSecret("MS_CLIENT_SECRET");
const MS_SENDER = defineSecret("MS_SENDER"); // e.g. admin@haybridge.org

const ADMIN_EMAIL_FIXED = "admin@haybridge.org";
const ENDPOINT = TEST_MODE
  ? "https://servicestest.ameriabank.am/VPOS/api/VPOS"
  : "https://services.ameriabank.am/VPOS/api/VPOS";
const PAY_ROOT = ENDPOINT.replace(/\/api\/VPOS$/, "");
const jsonHdr = { "Content-Type": "application/json" };
const IS_SANDBOX = ENDPOINT.includes("servicestest");
const DEFAULT_TIMEZONE = "Asia/Yerevan";

/* ─────────── Helpers ─────────── */
function defaultOrderIdInt32() {
  const sec = Math.floor(Date.now() / 1000);
  const jitter = Math.floor(Math.random() * 1000);
  return sec + jitter;
}

async function getAuthedEmail(req) {
  try {
    const authHeader = req.get("Authorization") || "";
    const m = authHeader.match(/^Bearer (.+)$/);
    if (!m) return null;
    const decoded = await admin.auth().verifyIdToken(m[1]);
    return decoded.email || null;
  } catch {
    return null;
  }
}

function formatLocalRange(startISO, endISO, tz) {
  const start = new Date(startISO);
  const end = new Date(endISO);
  const date = start.toLocaleDateString("en-US", {
    timeZone: tz,
    weekday: "short",
    month: "short",
    day: "numeric",
  });
  const s = start.toLocaleTimeString("en-US", {
    timeZone: tz,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  const e = end.toLocaleTimeString("en-US", {
    timeZone: tz,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  return { date, time: `${s}–${e}`, tz };
}

// ───────── Microsoft Graph mail helper (replaces SMTP/nodemailer) ─────────
function mkGraphClient() {
    const tenantId = MS_TENANT_ID.value();
    const clientId = MS_CLIENT_ID.value();
    const clientSecret = MS_CLIENT_SECRET.value();
    const cred = new ClientSecretCredential(tenantId, clientId, clientSecret);
    return Client.initWithMiddleware({
      authProvider: {
        getAccessToken: async () => {
          const t = await cred.getToken("https://graph.microsoft.com/.default");
          return t.token;
        },
      },
    });
  }
  
  async function sendMail(opts) {
    // opts: { to, subject, text?, html? }
    const sender = MS_SENDER.value(); // e.g. admin@haybridge.org (licensed mailbox)
    if (!sender) {
      logger.warn("MS_SENDER missing; email skipped", { to: opts?.to });
      return;
    }
  
    const graph = mkGraphClient();
  
    const body = opts.html
      ? { contentType: "HTML", content: opts.html }
      : { contentType: "Text", content: opts.text || "" };
  
    const payload = {
      message: {
        subject: opts.subject || "",
        body,
        toRecipients: [{ emailAddress: { address: opts.to } }],
        from: { emailAddress: { address: sender } }, // optional; implied by sender
      },
      saveToSentItems: true,
    };
  
    await graph.api(`/users/${encodeURIComponent(sender)}/sendMail`).post(payload);
    logger.info("Graph Mail sent", { to: opts?.to, subject: opts?.subject });
  }

/* =========================================================================
   1) Payments: InitPayment  (unchanged except sandbox amount=10 AMD)
   Body: { amount, description, currency="051", backURL, opaque }
   Return: { paymentId }
========================================================================= */
export const initPayment = onRequest(
  {
    cors: true,
    secrets: [VPOS_CLIENT_ID, VPOS_USERNAME, VPOS_PASSWORD, BASE_URL],
  },
  async (req, res) => {
    logger.info("▶ initPayment invoked");
    if (req.method !== "POST") return res.status(405).end();

    const {
      amount,
      description,
      currency = "051",
      orderId,
      backURL,
      opaque,
    } = req.body || {};

    if (!amount || !description) {
      return res.status(400).json({ error: "amount and description required" });
    }

    const requestedAmount = Number(amount);
    const finalAmount = requestedAmount;
    const safeOrderId = Number.isFinite(Number(orderId))
      ? Math.floor(Number(orderId))
      : defaultOrderIdInt32();

          // ✅ require real creds in prod
    const cid = VPOS_CLIENT_ID.value()?.trim();
    const usr = VPOS_USERNAME.value()?.trim();
    const pwd = VPOS_PASSWORD.value()?.trim();
    if (!cid || !usr || !pwd) {
        logger.error("Missing vPOS secrets");
        return res.status(500).json({ error: "VPOS credentials not configured" });
    }

    const body = {
      ClientID: cid,
      Username: usr,
      Password: pwd,
      OrderID: safeOrderId,
      Amount: Number(finalAmount).toFixed(2),
      Currency: currency,
      Description: String(description).replace(/[^ -~]/g, ""),
      BackURL: backURL ?? BASE_URL.value(),
      Opaque: typeof opaque === "string" ? opaque : "",
    };

    logger.info("ENV", { ENDPOINT, PAY_ROOT, isSandbox: IS_SANDBOX });
    logger.info("Merchant", {
      clientId_preview: (cid || "").slice(0, 4) + "…",
      username_preview: (usr || "").slice(0, 4) + "…",
    });
    logger.info("BackURL", { backURL: body.BackURL });

    logger.info("📤 vPOS InitPayment payload", { ...body, Password: "•••" });

    try {
      const resp = await fetch(`${ENDPOINT}/InitPayment`, {
        method: "POST",
        headers: jsonHdr,
        body: JSON.stringify(body),
      });
      const raw = await resp.text();
      let data = null;
      try {
        data = JSON.parse(raw);
      } catch {}
      logger.info("📊 vPOS InitPayment parsed", data);

      if (!data || data.ResponseCode !== 1) {
        return res.status(400).json({ error: data?.ResponseMessage || raw });
      }
      const redirectURL = `${PAY_ROOT}/Payments/Pay?id=${encodeURIComponent(
        data.PaymentID
        )}&lang=en`;
        logger.info("REDIRECT", { paymentId: data.PaymentID, redirectURL });
        return res.json({ paymentId: data.PaymentID, redirectURL });
    } catch (err) {
      logger.error("vPOS InitPayment fetch failed", err);
      return res.status(500).json({ error: "vPOS unreachable" });
    }
  }
);

/* =========================================================================
   2) Payments: VerifyPayment
   Query: ?paymentId=UUID
   Return: { ok, details }
========================================================================= */
export const verifyPayment = onRequest(
  { cors: true, secrets: [VPOS_USERNAME, VPOS_PASSWORD] },
  async (req, res) => {
    const { paymentId } = req.query || {};
    if (!paymentId) return res.status(400).json({ error: "paymentId missing" });

    const body = {
      PaymentID: paymentId,
      Username: VPOS_USERNAME.value(),
      Password: VPOS_PASSWORD.value(),
    };

    try {
      const r = await fetch(`${ENDPOINT}/GetPaymentDetails`, {
        method: "POST",
        headers: jsonHdr,
        body: JSON.stringify(body),
      });
      const data = await r.json();
      logger.info("VerifyPayment result", {
        paymentId,
        respCode: data?.ResponseCode,
        description: data?.Description,
        merchantId: data?.MerchantId,
        terminalId: data?.TerminalId,
        paymentState: data?.PaymentState,
      });
      return res.json({ ok: data.ResponseCode === "00", details: data });
    } catch (err) {
      logger.error("GetPaymentDetails error:", err);
      return res.status(500).json({ ok: false });
    }
  }
);

/* =========================================================================
   3) Grant credits (idempotent)
   Body: { paymentId, uid, mentorId, packageId }
   - Verifies with bank again
   - Creates purchases/{paymentId} once with sessions
========================================================================= */
const PACKAGE_SESSIONS = {
    "pack-1": 1,
    "pack-2": 2,
    "pack-3": 3,
};

export const grantCredits = onRequest(
  { cors: true, secrets: [VPOS_USERNAME, VPOS_PASSWORD] },
  async (req, res) => {
    try {
      if (req.method !== "POST") return res.status(405).end();
      const { paymentId, uid, mentorId, packageId, sessions } = req.body || {};
      if (!paymentId || !uid || !mentorId || !packageId) {
        return res
          .status(400)
          .json({ error: "paymentId, uid, mentorId, packageId required" });
      }

    const totalSessions =
    Number(sessions) || Number(PACKAGE_SESSIONS[packageId]);
  if (!Number.isFinite(totalSessions) || totalSessions <= 0) {
    return res
      .status(400)
      .json({ error: "Unknown packageId or missing sessions" });
  }

      // Double-check with bank
      const body = {
        PaymentID: paymentId,
        Username: VPOS_USERNAME.value(),
        Password: VPOS_PASSWORD.value(),
      };
      const r = await fetch(`${ENDPOINT}/GetPaymentDetails`, {
        method: "POST",
        headers: jsonHdr,
        body: JSON.stringify(body),
      });
      const data = await r.json().catch(() => null);
      if (!data || data.ResponseCode !== "00") {
        return res.status(400).json({ error: "payment not confirmed" });
      }

      const ref = db.doc(`purchases/${paymentId}`);
      const snap = await ref.get();
      if (!snap.exists) {
        await ref.set({
          uid,
          mentorId,
          packageId,
          totalSessions,
          sessionsUsed: 0,
          createdAt: admin.firestore.FieldValue.serverTimestamp(),
        });
      }
      return res.json({ ok: true, totalSessions });
    } catch (e) {
      logger.error("grantCredits error", e);
      return res.status(500).json({ error: "internal" });
    }
  }
);

/* =========================================================================
   4) Publish / Update slots (mentor tool)
   Body: {
     mentorId: string,
     slots?: [{ startISO, endISO }],   // additions
     removeIds?: [string]              // doc IDs to delete (start millis)
   }
   - Writes/overwrites future "open" slots beyond NOW+24h
   - Deletes specified open slots by doc id
   - Sets mentors/{mentorId}.nextAvailableStart to earliest remaining open slot
   - Adds expireAt = end for TTL auto-cleanup
   NOTE: Enable TTL on collection group "slots" with field "expireAt".
========================================================================= */
export const publishSlots = onRequest({ cors: true }, async (req, res) => {
  try {
    if (req.method !== "POST") return res.status(405).end();

    // 1) Auth: verify caller
    const authHeader = req.get("Authorization") || "";
    const m = authHeader.match(/^Bearer (.+)$/);
    if (!m) return res.status(401).json({ error: "unauthenticated" });

    let decoded;
    try {
      decoded = await admin.auth().verifyIdToken(m[1]);
    } catch (e) {
      return res.status(401).json({ error: "unauthenticated" });
    }
    const uid = decoded.uid;
    const callerEmail = (decoded.email || "").toLowerCase();

    // 2) Params
    const { mentorId, slots = [], removeIds = [] } = req.body || {};
    if (!mentorId) return res.status(400).json({ error: "mentorId required" });
    if (!Array.isArray(slots) || !Array.isArray(removeIds)) {
      return res
        .status(400)
        .json({ error: "slots and removeIds must be arrays" });
    }

    // 3) Allow-list: portalMentors by UID OR by email (lowercased)
    const emailDocRef = callerEmail
      ? db.doc(`portalMentors/${callerEmail}`)
      : null;
    const uidDocRef = db.doc(`portalMentors/${uid}`);

    const [emailSnap, uidSnap] = await Promise.all([
      emailDocRef
        ? emailDocRef.get()
        : Promise.resolve({ exists: false, data: () => null }),
      uidDocRef.get(),
    ]);
    const allowSnap = uidSnap.exists ? uidSnap : emailSnap;

    if (!allowSnap.exists)
      return res.status(403).json({ error: "not-allowlisted" });

    const allow = allowSnap.data() || {};
    if (allow.active === false)
      return res.status(403).json({ error: "inactive mentor" });
    if (allow.mentorId !== mentorId) {
      return res.status(403).json({ error: "mentorId mismatch" });
    }

    // 4) Apply changes (24h guard + TTL)
    const col = db.collection(`mentors/${mentorId}/slots`);
    const batch = db.batch();
    const nowTs = admin.firestore.Timestamp.now();
    const cutoffMs = nowTs.toMillis() + 24 * 60 * 60 * 1000;

    let added = 0;
    let removed = 0;

    // Adds
    for (const s of slots) {
      const start = admin.firestore.Timestamp.fromDate(new Date(s.startISO));
      const end = admin.firestore.Timestamp.fromDate(new Date(s.endISO));
      if (isNaN(start.toMillis()) || isNaN(end.toMillis())) continue;
      if (start.toMillis() <= cutoffMs) continue; // enforce 24h

      const id = `${start.toMillis()}`;
      const ref = col.doc(id);
      batch.set(
        ref,
        {
          start,
          end,
          status: "open",
          heldBy: null,
          holdUntil: null,
          bookedBy: null,
          meetingLink: null,
          updatedAt: admin.firestore.FieldValue.serverTimestamp(),
          expireAt: end, // TTL field
          createdBy: uid,
        },
        { merge: true }
      );
      added++;
    }

    // Removes
    for (const id of removeIds) {
      if (typeof id === "string" && id.trim()) {
        batch.delete(col.doc(id.trim()));
        removed++;
      }
    }

    await batch.commit();

    // 5) Recompute nextAvailableStart (respect 24h)
    try {
      const cutoffTs = admin.firestore.Timestamp.fromMillis(cutoffMs);
      const qSnap = await col
        .where("start", ">=", cutoffTs)
        .orderBy("start", "asc")
        .limit(20)
        .get();

      let nextEarliest = null;
      for (const d of qSnap.docs) {
        const slot = d.data();
        if (slot.status === "open") {
          nextEarliest = slot.start;
          break;
        }
      }

      await db.doc(`mentors/${mentorId}`).set(
        {
          nextAvailableStart:
            nextEarliest ?? admin.firestore.FieldValue.delete(),
        },
        { merge: true }
      );
    } catch (err) {
      logger.warn("nextAvailableStart recompute skipped", err);
    }

    return res.json({ ok: true, added, removed });
  } catch (e) {
    logger.error("publishSlots error", e);
    return res.status(500).json({ error: "internal" });
  }
});
  
/* =========================================================================
   5) Confirm booking (transaction)
   Body: { mentorId, slotId, uid }
   - Ensures slot available
   - Finds a purchase with remaining credits
   - Marks slot booked and increments sessionsUsed
   - NO email, NO link (mentor will send link later)
   - Optional: ping n8n webhook (commented)
========================================================================= */
export const confirmSlot = onRequest(
  { cors: true, secrets: [MS_TENANT_ID, MS_CLIENT_ID, MS_CLIENT_SECRET, MS_SENDER] },
  async (req, res) => {
    try {
      if (req.method !== "POST") return res.status(405).end();

      // NEW: allow client to pass mentorName/email (from mentors.json)
      const {
        mentorId,
        slotId,
        uid,
        mentorName: mentorNameIn,
        mentorEmail: mentorEmailIn,
      } = req.body || {};
      if (!mentorId || !slotId || !uid) {
        return res
          .status(400)
          .json({ error: "mentorId, slotId, uid required" });
      }

      const slotRef = db.doc(`mentors/${mentorId}/slots/${slotId}`);
      const purchasesQ = db
        .collection("purchases")
        .where("uid", "==", uid)
        .where("mentorId", "==", mentorId);

      let startISO = "";
      let endISO = "";
      let consumedPaymentId = "";

      // ---- Book atomically
      await db.runTransaction(async (tx) => {
        const slotSnap = await tx.get(slotRef);
        if (!slotSnap.exists) throw new Error("slot missing");

        const slot = slotSnap.data();
        const now = admin.firestore.Timestamp.now();

        const startMs = slot.start.toMillis
          ? slot.start.toMillis()
          : new Date(slot.start).getTime();
        if (startMs <= now.toMillis() + 24 * 60 * 60 * 1000) {
          throw new Error("slot not bookable (<24h)");
        }

        const isOpen =
          slot.status === "open" ||
          (slot.status === "held" &&
            slot.holdUntil &&
            slot.holdUntil.toMillis &&
            slot.holdUntil.toMillis() < now.toMillis());
        if (!isOpen) throw new Error("slot not available");

        const purchSnaps = await tx.get(purchasesQ);
        let chosenRef = null;
        purchSnaps.forEach((docSnap) => {
          const d = docSnap.data();
          if (d.totalSessions > d.sessionsUsed && !chosenRef)
            chosenRef = docSnap.ref;
        });
        if (!chosenRef) throw new Error("no credits");

        const startDate = slot.start.toDate
          ? slot.start.toDate()
          : new Date(slot.start);
        const endDate = slot.end.toDate
          ? slot.end.toDate()
          : new Date(slot.end);
        startISO = startDate.toISOString();
        endISO = endDate.toISOString();
        consumedPaymentId = chosenRef.id;

        tx.update(slotRef, {
          status: "booked",
          bookedBy: uid,
          heldBy: null,
          holdUntil: null,
          updatedAt: now,
        });
        tx.update(chosenRef, {
          sessionsUsed: admin.firestore.FieldValue.increment(1),
        });
      });

      // ---- Recompute nextAvailableStart (best effort)
      try {
        const nowTs = admin.firestore.Timestamp.now();
        const cutoffTs = admin.firestore.Timestamp.fromMillis(
          nowTs.toMillis() + 24 * 60 * 60 * 1000
        );
        const col = db.collection(`mentors/${mentorId}/slots`);
        const qSnap = await col
          .where("start", ">=", cutoffTs)
          .orderBy("start", "asc")
          .limit(20)
          .get();

        let nextEarliest = null;
        for (const docSnap of qSnap.docs) {
          const d = docSnap.data();
          if (d.status === "open") {
            nextEarliest = d.start;
            break;
          }
        }
        await db.doc(`mentors/${mentorId}`).set(
          {
            nextAvailableStart:
              nextEarliest ?? admin.firestore.FieldValue.delete(),
          },
          { merge: true }
        );
      } catch (err) {
        logger.warn("nextAvailableStart recompute after booking failed", err);
      }

      // ---- Email notifications (awaited)
      try {
        const TZ = "Asia/Yerevan";

        // mentee info
        let menteeEmail = null;
        let menteeName = "Unknown";
        try {
          const userRec = await admin.auth().getUser(uid);
          menteeEmail = userRec.email || null;
          menteeName =
            userRec.displayName ||
            (menteeEmail ? menteeEmail.split("@")[0] : "Unknown");
        } catch {
          logger.warn("getUser failed; no mentee email/name", { uid });
        }

        // mentor info: prefer client-provided (from mentors.json), then Firestore
        let mentorName = mentorNameIn || mentorId;
        let mentorEmail = mentorEmailIn || null;

        if (!mentorEmail) {
          try {
            const mDoc = await db.doc(`mentors/${mentorId}`).get();
            const md = mDoc.exists ? mDoc.data() : null;
            if (md?.name && !mentorNameIn) mentorName = md.name;
            mentorEmail = md?.email || md?.contactEmail || mentorEmail;
            if (!mentorEmail) {
              const pm = await db
                .collection("portalMentors")
                .where("mentorId", "==", mentorId)
                .limit(1)
                .get();
              if (!pm.empty) {
                const doc0 = pm.docs[0];
                mentorEmail = doc0.data()?.email || null;
                if (!mentorEmail && (doc0.id || "").includes("@"))
                  mentorEmail = doc0.id;
              }
            }
          } catch {
            logger.warn("mentor lookup failed", { mentorId });
          }
        }

        const { date, time, tz } = formatLocalRange(startISO, endISO, TZ);
        const humanWhen = `${date}, ${time} (${tz})`;

        // 1) Mentee confirmation (no links)
        if (menteeEmail) {
          await sendMail({
            to: menteeEmail,
            subject: `You've successfully booked with ${mentorName}!`,
            text:
              `You've successfully booked with ${mentorName}!\n` +
              `When: ${humanWhen}\n` +
              `Check your email for an invitation to a video meeting from your mentor!\n\n` +
              `Best regards,\n` +
              `HayBridge Team`,
            html:
              `<p>You've successfully booked with <b>${mentorName}</b>!</p>` +
              `<p><b>When:</b> ${humanWhen}</p>` +
              `<p>Check your email for an invitation to a video meeting from your mentor!</p>` +
              `<p>Best regards,<br>HayBridge Team</p>`,
          });
        }

        // 2) Mentor notification (simple; no links)
        if (mentorEmail) {
          await sendMail({
            to: mentorEmail,
            subject: `New booking — ${humanWhen}`,
            text:
              `You have a new booking.\n` +
              `When: ${humanWhen}\n` +
              `Mentee: ${menteeName}${menteeEmail ? ` (${menteeEmail})` : ""}`,
            html:
              `<p>You have a new booking.</p>` +
              `<p><b>When:</b> ${humanWhen}</p>` +
              `<p><b>Mentee:</b> ${menteeName}${
                menteeEmail ? ` (${menteeEmail})` : ""
              }</p>`,
          });
        }

        // 3) Admin log (no links)
        if (ADMIN_EMAIL_FIXED) {
          await sendMail({
            to: ADMIN_EMAIL_FIXED,
            subject: `Booking log — ${mentorName} / ${humanWhen}`,
            text:
              `Booking logged:\n` +
              `Mentor: ${mentorName}\n` +
              `Mentor email: ${mentorEmail || "N/A"}\n` +
              `Mentee UID: ${uid}\n` +
              `Mentee name: ${menteeName}\n` +
              `Mentee email: ${menteeEmail || "N/A"}\n` +
              `When: ${humanWhen}\n` +
              `Purchase ID used: ${consumedPaymentId}`,
            html:
              `<p><b>Booking logged</b></p>` +
              `<ul>` +
              `<li><b>Mentor:</b> ${mentorName}</li>` +
              `<li><b>Mentor email:</b> ${mentorEmail || "N/A"}</li>` +
              `<li><b>Mentee UID:</b> ${uid}</li>` +
              `<li><b>Mentee name:</b> ${menteeName}</li>` +
              `<li><b>Mentee email:</b> ${menteeEmail || "N/A"}</li>` +
              `<li><b>When:</b> ${humanWhen}</li>` +
              `<li><b>Purchase ID used:</b> ${consumedPaymentId}</li>` +
              `</ul>`,
          });
        }
      } catch (e) {
        logger.error("email notifications failed", e);
        // don’t fail the booking because of email
      }

      return res.json({ ok: true, startISO, endISO, consumedPaymentId });
    } catch (e) {
      logger.error("confirmSlot error", e);
      return res.status(400).json({ error: e.message || "failed" });
    }
  }
);
