// src/pages/PaymentReturn.jsx
import React, { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import styled, { keyframes } from "styled-components";
import { getAuth, onAuthStateChanged } from "firebase/auth";

/* Centered loader layout */
const Wrap = styled.div`
  min-height: 70vh;
  display: grid;
  place-items: center;
  text-align: center;
  padding: 2rem;
`;

/* Spinner (same style as PaymentPage) */
const spin = keyframes`
  0%,100% { box-shadow: .2em 0    0 0 currentColor; }
  12%     { box-shadow: .2em .2em 0 0 currentColor; }
  25%     { box-shadow: 0    .2em 0 0 currentColor; }
  37%     { box-shadow: -.2em .2em 0 0 currentColor; }
  50%     { box-shadow: -.2em 0    0 0 currentColor; }
  62%     { box-shadow: -.2em -.2em 0 0 currentColor; }
  75%     { box-shadow: 0    -.2em 0 0 currentColor; }
  87%     { box-shadow: .2em -.2em 0 0 currentColor; }
`;

const Loader = styled.div`
  position: relative;
  margin: 0.6rem auto 0;
  width: clamp(48px, 12vw, 120px);
  height: clamp(48px, 12vw, 120px);
  transform: rotateZ(45deg);
  perspective: 1000px;
  border-radius: 50%;
  color: #102859;

  &::before,
  &::after {
    content: "";
    position: absolute;
    inset: 0;
    border-radius: 50%;
    transform: rotateX(70deg);
    animation: ${spin} 1s linear infinite;
  }
  &::after {
    color: #38bdf8;
    transform: rotateY(70deg);
    animation-delay: 0.4s;
  }
`;

function safeParse(jsonish) {
  try {
    if (!jsonish) return {};
    return JSON.parse(jsonish);
  } catch {
    return {};
  }
}

function pickPaymentId(details, params) {
  // Be tolerant to various key casings the gateway might use
  const d = details || {};
  return (
    d.PaymentID ||
    d.PaymentId ||
    d.paymentId ||
    d.PaymentGuid ||
    d.PaymentUUID ||
    params.get("PaymentID") ||
    params.get("paymentID") ||
    null
  );
}

export default function PaymentReturn() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [msg, setMsg] = useState("Finalizing your payment…");

  useEffect(() => {
    const waitForUID = () =>
      new Promise((resolve) => {
        const auth = getAuth();
        if (auth.currentUser?.uid) return resolve(auth.currentUser.uid);

        let resolved = false;
        let unsub = () => {};
        const timeout = setTimeout(() => {
          if (!resolved) {
            resolved = true;
            unsub();
            resolve(null);
          }
        }, 2500);

        unsub = onAuthStateChanged(auth, (u) => {
          if (!resolved && u?.uid) {
            resolved = true;
            clearTimeout(timeout);
            unsub();
            resolve(u.uid);
          }
        });
      });

    (async () => {
      try {
        // 1) Always verify with the bank using the PaymentID from the QS
        const paymentIdFromQS =
          params.get("paymentID") || params.get("PaymentID");
        if (!paymentIdFromQS) {
          setMsg("Missing PaymentID. Please contact support.");
          return;
        }

        const verify = await fetch(
          `/api/verifyPayment?paymentId=${encodeURIComponent(paymentIdFromQS)}`
        );
        const verifyJson = await verify.json();

        // 2) Compose meta from multiple sources (priority: bank Opaque → QS → sessionStorage)
        const metaFromVerify = safeParse(verifyJson?.details?.Opaque);
        const metaFromQS = safeParse(params.get("opaque"));
        const metaFromStorage = safeParse(
          typeof sessionStorage !== "undefined"
            ? sessionStorage.getItem("lastPaymentMeta")
            : null
        );
        const meta = { ...metaFromStorage, ...metaFromQS, ...metaFromVerify };

        // 3) Decide final PaymentID (tolerate key variations)
        const paymentId =
          pickPaymentId(verifyJson?.details, params) || paymentIdFromQS;

        if (verifyJson.ok) {
          // 4) Ensure we have uid (wait briefly), then fall back to meta.uid
          const uid = (await waitForUID()) || meta.uid || undefined;

          // 5) Validate required fields before calling the function
          const missing = [];
          if (!paymentId) missing.push("paymentId");
          if (!uid) missing.push("uid");
          if (!meta?.mentorId) missing.push("mentorId");
          if (!meta?.packageId) missing.push("packageId");

          // Debug logs to help if anything still fails
          // (Only visible in DevTools Console)
          console.log("[return] details:", verifyJson?.details);
          console.log("[return] meta:", meta);
          console.log("[return] paymentId:", paymentId, "uid:", uid);

          if (missing.length) {
            setMsg(
              `Payment confirmed but required fields were missing: ${missing.join(
                ", "
              )}. Please contact support.`
            );
            return;
          }

          // 6) Grant credits
          const payload = {
            paymentId,
            uid,
            mentorId: meta.mentorId,
            packageId: meta.packageId,
            sessions: Number(meta.sessions) || undefined,
          };

          console.log("[return] grantCredits payload:", payload);

          const gr = await fetch("/api/grantCredits", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          });
          const gj = await gr.json().catch(() => ({}));
          if (!gr.ok) {
            console.error("grantCredits failed", gj);
            setMsg(
              `We confirmed your payment but couldn’t attach credits: ${
                gj?.error || gr.status
              }`
            );
            return;
          }

          // 7) Cleanup + go to schedule
          try {
            sessionStorage.removeItem("lastPaymentMeta");
          } catch {}
          navigate(`/mentor/${meta.mentorId}/schedule`, {
            replace: true,
            state: { details: verifyJson.details, meta },
          });
        } else {
          // Payment failed → show failure page
          console.error("[return] verify failed", {
            responseCode: verifyJson?.details?.ResponseCode,
            description: verifyJson?.details?.Description,
            merchantId: verifyJson?.details?.MerchantId,
            terminalId: verifyJson?.details?.TerminalId,
            paymentState: verifyJson?.details?.PaymentState,
            paymentId: params.get("paymentID") || params.get("PaymentID"),
            qs: Object.fromEntries(params.entries()),
          });
          navigate("/payment-failed", {
            replace: true,
            state: {
              details: verifyJson.details,
              responseCodeParam:
                params.get("resposneCode") || params.get("responseCode"),
              meta: metaFromVerify || metaFromQS || metaFromStorage || {},
            },
          });
        }
      } catch (e) {
        console.error(e);
        setMsg(
          "Could not verify payment. Please check your email or contact support."
        );
      }
    })();
  }, [params, navigate]);

  return (
    <Wrap role="status" aria-live="polite">
      <div>
        <Loader />
        <div style={{ marginTop: ".75rem", opacity: 0.9 }}>{msg}</div>
      </div>
    </Wrap>
  );
}
