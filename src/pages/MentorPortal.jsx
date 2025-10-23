// src/pages/MentorPortal.jsx
import React, { useEffect, useMemo, useState } from "react";
import styled from "styled-components";
import { addDays, format, startOfDay } from "date-fns";
import { zonedTimeToUtc, utcToZonedTime } from "date-fns-tz";
import TimeZonePill from "../components/TimeZonePill";
import { db, auth } from "../firebase";
import {
  collection,
  query,
  where,
  orderBy,
  onSnapshot,
  limit,
  doc,
  getDoc,
} from "firebase/firestore";
import { onAuthStateChanged, signOut as fbSignOut } from "firebase/auth";


console.log("Auth project:", auth.app.options.projectId);
console.log("DB project:", db.app.options.projectId);

/* ---------- UI ---------- */
const Page = styled.div`
  padding: 8rem 2rem;
  color: #fff;
`;
const Bar = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1rem;
`;
const Arrow = styled.button`
  all: unset;
  cursor: ${({ disabled }) => (disabled ? "not-allowed" : "pointer")};
  opacity: ${({ disabled }) => (disabled ? 0.45 : 1)};
  pointer-events: ${({ disabled }) => (disabled ? "none" : "auto")};
  font-weight: 800;
  font-size: 1.4rem;
  padding: 0.2rem 0.6rem;
  border: 2px solid #1e3a8a;
  border-radius: 10px;
`;
const Grid = styled.div`
  display: grid;
  grid-template-columns: 120px repeat(7, 1fr);
  gap: 6px;
  align-items: stretch;
`;
const ColHead = styled.div`
  text-align: center;
  font-weight: 700;
  padding: 0.5rem;
  background: rgba(255, 255, 255, 0.08);
  border-radius: 12px;
`;
const RowHead = styled.div`
  text-align: right;
  padding: 0.25rem 0.6rem;
  opacity: 0.85;
`;
const Cell = styled.button`
  all: unset;
  height: 40px;
  border-radius: 10px;

  cursor: ${({ $disabled }) => ($disabled ? "not-allowed" : "pointer")};
  opacity: ${({ $disabled }) => ($disabled ? 0.55 : 1)};
  pointer-events: ${({ $disabled }) => ($disabled ? "none" : "auto")};

  background: ${({ $booked, $available }) =>
    $booked
      ? "#4a0f17" /* BOOKED: solid dark red */
      : $available
      ? "#0f1f3f" /* AVAILABLE: deep navy */
      : "rgba(255,255,255,.06)"}; /* UNAVAILABLE: default */

  border: 1px solid
    ${({ $booked, $available }) =>
      $booked
        ? "#ff6b81" /* BOOKED border */
        : $available
        ? "rgba(255,255,255,0.22)"
        : "rgba(255, 255, 255, 0.12)"};

  box-shadow: ${({ $booked }) =>
    $booked
      ? "0 0 0 1px rgba(255,107,129,.25), 0 4px 16px rgba(255,107,129,.18)"
      : "none"};

  &:hover {
    background: ${({ $booked, $available }) =>
      $booked
        ? "#6a1b26" /* BOOKED hover red */
        : $available
        ? "#142a57"
        : "rgba(255, 255, 255, .12)"};
  }

  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.76rem;
  font-weight: 800;
  letter-spacing: 0.02em;
`;

const Badge = styled.span`
  transform: translateY(-1px);
  user-select: none;
  color: #d9f3ff; /* icy white-blue */
  text-shadow: 0 0 6px rgba(56, 189, 248, 0.4);
  opacity: 1;
`;

const ZoneWrap = styled.div`
  margin-left: auto;
  min-width: 260px;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
`;
const ZoneLabel = styled.div`
  font-size: 0.9rem;
  font-weight: 700;
  opacity: 0.9;
  margin-bottom: 0.35rem;
`;
const ZoneNow = styled.div`
  font-size: 0.9rem;
  opacity: 0.9;
  margin-top: 0.35rem;
`;

const Row = styled.div`
  display: flex;
  gap: 0.6rem;
  align-items: center;
  justify-content: space-between;
`;
const Button = styled.button`
  margin-top: 0.6rem;
  padding: 0.75rem 1.3rem;
  border-radius: 999px;
  border: 0;
  font-weight: 700;
  color: #fff;
  cursor: pointer;
  background: linear-gradient(135deg, #26a0da, #38bdf8);
`;
const Toast = styled.div`
  position: fixed;
  left: 50%;
  bottom: 24px;
  transform: translateX(-50%);
  background: rgba(0, 0, 0, 0.8);
  color: #fff;
  padding: 0.75rem 1rem;
  border-radius: 10px;
  opacity: ${({ $show }) => ($show ? 1 : 0)};
  transition: opacity 0.3s;
  pointer-events: none;
`;

/* ---------- Helpers ---------- */
function hours() {
  return Array.from({ length: 24 }, (_, h) => h);
}
function makeLocalToday(tz) {
  const now = new Date();
  const zoned = utcToZonedTime(now, tz);
  return startOfDay(zoned);
}
function msToNextMidnight(tz) {
  const now = new Date();
  const zoned = utcToZonedTime(now, tz);
  const nextLocalMidnight = new Date(zoned);
  nextLocalMidnight.setHours(24, 0, 0, 0);
  const nextUTC = zonedTimeToUtc(nextLocalMidnight, tz);
  return Math.max(1000, nextUTC.getTime() - now.getTime());
}
/** Disable cells strictly before NOW+24h in selected TZ */
function isBlockedCell(localDay, hour, tz) {
  const nowLocal = utcToZonedTime(new Date(), tz);
  const cutoff = new Date(nowLocal.getTime() + 24 * 60 * 60 * 1000);
  const cell = new Date(localDay);
  cell.setHours(hour, 0, 0, 0);
  return cell < cutoff;
}
/** Safe parse for keys like "YYYY-MM-DD-H" */
function parseKey(key) {
  const m = key.match(/^(\d{4})-(\d{2})-(\d{2})-(\d{1,2})$/);
  if (!m) return null;
  const y = +m[1],
    mo = +m[2],
    d = +m[3],
    h = +m[4];
  return new Date(y, mo - 1, d, h, 0, 0, 0);
}

export default function MentorPortal() {


  // auth/allowlist state
  const [authState, setAuthState] = useState("loading"); // 'loading' | 'noaccess' | 'portal'
  const [mentorEmail, setMentorEmail] = useState("");
  const [mentorId, setMentorId] = useState(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      if (!u) {
        setMentorEmail("");
        setMentorId(null);
        setAuthState("noaccess");
        return;
      }

      const email = (u.email || "").toLowerCase().trim();
      setMentorEmail(email);

      try {
        // Try email doc first
        const emailRef = doc(db, "portalMentors", email);
        let snap;
        try {
          snap = await getDoc(emailRef);
        } catch (e) {
          if (e?.code !== "permission-denied") throw e;
        }

        // Fallback to UID doc if email doc missing/blocked
        if (!snap || !snap.exists()) {
          const uidRef = doc(db, "portalMentors", u.uid);
          try {
            snap = await getDoc(uidRef);
          } catch (e) {
            if (e?.code !== "permission-denied") throw e;
          }
        }

        const d = snap && snap.exists() ? snap.data() : null;
        if (d && d.mentorId && d.active !== false) {
          setMentorId(d.mentorId);
          setAuthState("portal");
        } else {
          setMentorId(null);
          setAuthState("noaccess");
        }
      } catch (e) {
        console.error("Allow-list check failed:", e);
        setMentorId(null);
        setAuthState("noaccess");
      }
    });

    return () => unsub();
  }, [auth, db]);
  

  // portal UI state
  const [tz, setTz] = useState("Asia/Yerevan");
  const [, setTick] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setTick((x) => x + 1), 15000);
    return () => clearInterval(id);
  }, [tz]);

  const [baseLocalDay, setBaseLocalDay] = useState(() => makeLocalToday(tz));
  const [offsetDays, setOffsetDays] = useState(0);
  useEffect(() => {
    setBaseLocalDay(makeLocalToday(tz));
    setOffsetDays(0);
    const id = setTimeout(
      () => setBaseLocalDay(makeLocalToday(tz)),
      msToNextMidnight(tz)
    );
    return () => clearTimeout(id);
  }, [tz]);

  const viewStart = useMemo(
    () => addDays(baseLocalDay, offsetDays),
    [baseLocalDay, offsetDays]
  );
  const days = useMemo(
    () => Array.from({ length: 7 }, (_, i) => addDays(viewStart, i)),
    [viewStart]
  );
  const canPrev = offsetDays > 0;
  const canNext = offsetDays < 7;

  // selection & data
  const [on, setOn] = useState({});
  const [publishedOn, setPublishedOn] = useState({});
  const [keyToId, setKeyToId] = useState({});
  const [bookedOn, setBookedOn] = useState({});
  const [toast, setToast] = useState("");

  const toggle = (localDay, hour) => {
    const key = `${format(localDay, "yyyy-MM-dd")}-${hour}`;
    if (bookedOn[key] || isBlockedCell(localDay, hour, tz)) return;
    setOn((m) => ({ ...m, [key]: !m[key] }));
  };

  // Realtime load of future slots for this mentor
  useEffect(() => {
    if (!mentorId) return;
    const col = collection(db, `mentors/${mentorId}/slots`);
    const qy = query(
      col,
      where("start", ">=", new Date()),
      orderBy("start"),
      limit(500)
    );
    const unsub = onSnapshot(qy, (snap) => {
      const nextOpen = {};
      const nextMap = {};
      const nextBooked = {};
      snap.forEach((docSnap) => {
        const d = docSnap.data();
        const startUTC = d.start.toDate ? d.start.toDate() : new Date(d.start);
        const local = utcToZonedTime(startUTC, tz);
        const key = `${format(local, "yyyy-MM-dd")}-${local.getHours()}`;
        if (d.status === "open") {
          nextOpen[key] = true;
          nextMap[key] = docSnap.id;
        } else if (d.status === "booked") {
          nextBooked[key] = true;
        }
      });
      setPublishedOn(nextOpen);
      setKeyToId(nextMap);
      setBookedOn(nextBooked);
      setOn(nextOpen); // start UI from what's already open
    });
    return () => unsub();
  }, [mentorId, tz]);

  const confirmPublish = async () => {
    if (!mentorId) return;

    const toAdd = [];
    const toRemoveIds = [];

    const nowLocal = utcToZonedTime(new Date(), tz);
    const cutoff = new Date(nowLocal.getTime() + 24 * 60 * 60 * 1000);

    // Build adds
    Object.keys(on).forEach((key) => {
      if (on[key] && !publishedOn[key]) {
        const local = parseKey(key);
        if (!local) return;
        if (local <= cutoff) return;
        const start = zonedTimeToUtc(local, tz);
        const end = zonedTimeToUtc(
          new Date(local.getTime() + 60 * 60 * 1000),
          tz
        );
        toAdd.push({
          startISO: start.toISOString(),
          endISO: end.toISOString(),
        });
      }
    });

    // Build removals
    Object.keys(publishedOn).forEach((key) => {
      if (!on[key] && publishedOn[key]) {
        const id = keyToId[key];
        if (id) toRemoveIds.push(id);
      }
    });

    try {
      // ⭐ Send a Firebase ID token to your backend
      const idToken = await auth.currentUser?.getIdToken(true);

      const r = await fetch("/api/publishSlots", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(idToken ? { Authorization: `Bearer ${idToken}` } : {}),
        },
        body: JSON.stringify({
          mentorId,
          slots: toAdd,
          removeIds: toRemoveIds,
        }),
      });

      if (r.status === 401)
        throw new Error("Unauthenticated (401). Please sign in again.");
      const data = await r.json();
      if (!r.ok) throw new Error(data?.error || "Publish failed");

      setToast(
        `Saved! Added ${data.added || 0}, removed ${data.removed || 0}.`
      );
      setTimeout(() => setToast(""), 2200);
    } catch (e) {
      setToast(e.message || "Failed");
      setTimeout(() => setToast(""), 2500);
    }
  };
  

  const nowLabel = format(utcToZonedTime(new Date(), tz), "EEE, MMM d — HH:mm");

  // --- auth gates ---
  if (authState === "loading") {
    return (
      <Page>
        <h2>Loading portal…</h2>
      </Page>
    );
  }

  if (authState === "noaccess") {
    return (
      <Page>
        <h2>Mentor Portal</h2>
        <p style={{ opacity: 0.9 }}>
          {mentorEmail
            ? `You're signed in as ${mentorEmail}, but this account isn't authorized for the mentor portal.`
            : "Please sign in to access the mentor portal."}
        </p>
        {mentorEmail && (
          <Button onClick={() => fbSignOut(auth)}>Sign out</Button>
        )}
      </Page>
    );
  }

  // --- portal ---
  return (
    <Page>
      <Row>
        <h2 style={{ margin: 0 }}>
          Mentor Portal — Publish Availability (rolling 14 days)
        </h2>
        <div style={{ display: "flex", gap: ".5rem", alignItems: "center" }}>
          <div style={{ fontSize: ".9rem", opacity: 0.85 }}>
            {mentorEmail} → <b>{mentorId}</b>
          </div>
          <Button onClick={() => fbSignOut(auth)}>Sign out</Button>
        </div>
      </Row>

      <Bar>
        <Arrow
          disabled={!canPrev}
          onClick={() => canPrev && setOffsetDays((d) => d - 7)}
        >
          ⟵ Prev
        </Arrow>
        <div style={{ fontWeight: 700 }}>
          {format(viewStart, "MMM d")} →{" "}
          {format(addDays(viewStart, 6), "MMM d, yyyy")}
        </div>
        <Arrow
          disabled={!canNext}
          onClick={() => canNext && setOffsetDays((d) => d + 7)}
        >
          Next ⟶
        </Arrow>

        <ZoneWrap>
          <ZoneLabel>Change Time Zone</ZoneLabel>
          <TimeZonePill value={tz} onChange={setTz} />
          <ZoneNow>
            Current time in {tz}: {nowLabel}
          </ZoneNow>
        </ZoneWrap>
      </Bar>

      <Grid>
        <div />
        {days.map((d, i) => (
          <ColHead key={i}>{format(d, "EEE dd")}</ColHead>
        ))}

        {hours().map((h) => (
          <React.Fragment key={h}>
            <RowHead>{String(h).padStart(2, "0")}:00</RowHead>

            {days.map((d, idx) => {
              const key = `${format(d, "yyyy-MM-dd")}-${h}`;
              const isBooked = !!bookedOn[key];

              // Disable if booked OR inside 24h
              const disabled = isBlockedCell(d, h, tz) || isBooked;

              // Only show dark “available” style if selected AND not disabled/booked
              const showAvailable = !!on[key] && !disabled && !isBooked;

              return (
                <Cell
                  key={idx}
                  $booked={isBooked}
                  $available={showAvailable}
                  $disabled={disabled}
                  onClick={() => toggle(d, h)}
                >
                  {isBooked ? (
                    <Badge>BOOKED</Badge>
                  ) : showAvailable ? (
                    <Badge>AVAILABLE</Badge>
                  ) : null}
                </Cell>
              );
            })}
          </React.Fragment>
        ))}
      </Grid>

      <div
        style={{
          marginTop: "1rem",
          display: "flex",
          gap: ".6rem",
          alignItems: "center",
        }}
      >
        <Button onClick={confirmPublish}>Confirm & Publish</Button>
        <div style={{ opacity: 0.85, fontSize: ".95rem" }}>
          Slots within the next <b>24 hours</b> can’t be selected.
        </div>
      </div>

      <Toast $show={!!toast}>{toast}</Toast>
    </Page>
  );
}
