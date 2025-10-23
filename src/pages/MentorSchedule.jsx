// src/pages/MentorSchedule.jsx
import React, { useEffect, useMemo, useState } from "react";
import styled from "styled-components";
import { useParams } from "react-router-dom";
import { getAuth } from "firebase/auth";
import {
  getFirestore,
  collection,
  query,
  where,
  orderBy,
  limit,
  onSnapshot,
} from "firebase/firestore";
import { addDays, format, startOfDay } from "date-fns";
import { utcToZonedTime } from "date-fns-tz";
import TimeZonePill from "../components/TimeZonePill";
import useLocalData from "../hooks/useLocalData";

const db = getFirestore();

/* ---------- UI ---------- */
const Page = styled.div`
  padding: 8rem 2rem;
  color: #fff;

  /* kill any accidental horizontal scroll (blue gutter on iOS) */
  max-width: 100vw;
  overflow-x: hidden;
`;

const Bar = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1rem;

  /* allow wrapping on phones */
  flex-wrap: wrap;
`;

/* New: groups arrows + range label so we can wrap TZ below on mobile */
const NavGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 0.8rem;
  flex: 1 1 auto;
  min-width: 0;

  /* center the date on desktop; on mobile space the arrows */
  justify-content: center;

  @media (max-width: 640px) {
    width: 100%;
    justify-content: space-between;
  }
`;

const Range = styled.div`
  font-weight: 700;
  text-align: center;
  flex: 0 1 auto;
  min-width: 0;
  white-space: nowrap;

  @media (max-width: 640px) {
    font-size: 0.95rem;
    white-space: normal; /* allow wrap if really tight */
    text-align: center;
    flex: 1 1 auto;
  }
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

  @media (max-width: 640px) {
    font-size: 1.1rem;
    padding: 0.2rem 0.5rem;
  }
`;

const DayCol = styled.div`
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 14px;
  padding: 0.6rem;
`;

const SlotBtn = styled.button`
  width: 100%;
  margin: 0.4rem 0;
  padding: 0.6rem 0.8rem;
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.18);
  background: linear-gradient(135deg, #26a0da, #38bdf8);
  color: #fff;
  font-weight: 700;
  cursor: pointer;
  transition: transform 0.1s;
  &:hover {
    transform: translateY(-1px);
  }
`;

/* Time zone block — desktop on the right, full-width card on phones */
const ZoneWrap = styled.div`
  margin-left: auto;
  min-width: 240px;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;

  /* allow it to shrink a bit on mid screens */
  @media (max-width: 900px) {
    min-width: 200px;
  }

  /* phone layout: full-width below nav, no overflow */
  @media (max-width: 640px) {
    margin-left: 0;
    width: 100%;
    min-width: 0;
    align-items: stretch;
    text-align: left;

    /* make it look like a compact info card */
    border: 1px solid rgba(255, 255, 255, 0.12);
    border-radius: 12px;
    padding: 0.6rem 0.7rem;
    background: rgba(255, 255, 255, 0.06);

    /* whatever TimeZonePill renders, force it to fit */
    & > * {
      width: 100%;
    }
  }
`;

const ZoneLabel = styled.div`
  font-size: 0.9rem;
  font-weight: 700;
  opacity: 0.9;
  margin-bottom: 0.35rem;

  @media (max-width: 640px) {
    font-size: 0.85rem;
    margin-bottom: 0.25rem;
  }
`;

const ZoneNow = styled.div`
  font-size: 0.9rem;
  opacity: 0.9;
  margin-top: 0.35rem;

  @media (max-width: 640px) {
    font-size: 0.85rem;
    margin-top: 0.25rem;
  }
`;

/* Modal */
const ModalBackdrop = styled.div`
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.55);
  display: grid;
  place-items: center;
  z-index: 50;
`;
const ModalCard = styled.div`
  width: min(92vw, 420px);
  background: #0c1733;
  color: #fff;
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 16px;
  padding: 1.2rem 1.3rem;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.35);
`;
const ModalActions = styled.div`
  display: flex;
  gap: 0.6rem;
  justify-content: flex-end;
  margin-top: 1rem;
  & > button {
    padding: 0.6rem 1rem;
    border-radius: 10px;
    font-weight: 700;
    border: 0;
    cursor: pointer;
  }
  & > button:first-child {
    background: linear-gradient(135deg, #26a0da, #38bdf8);
    color: #fff;
  }
  & > button:last-child {
    background: rgba(255, 255, 255, 0.12);
    color: #fff;
  }
`;

const InfoLine = styled.p`
  font-size: 1.25rem;
  font-weight: 800;
  letter-spacing: 0.01em;
  margin: 0.25rem 0 0.75rem;

  & strong {
    font-size: 1.15em;
  }
`;

const StatusLine = styled.p`
  font-size: 1.15rem;
  font-weight: 700;
  opacity: 0.95;
  margin: 0 0 1rem;
`;

/* ---------- Helpers ---------- */
function makeLocalToday(tz) {
  const now = new Date();
  const zoned = utcToZonedTime(now, tz);
  return startOfDay(zoned);
}
function msToNextMidnight(tz) {
  const now = new Date();
  const zoned = utcToZonedTime(now, tz);
  const next = new Date(zoned);
  next.setHours(24, 0, 0, 0);
  const nextUTC = new Date(
    Date.UTC(
      next.getFullYear(),
      next.getMonth(),
      next.getDate(),
      next.getHours(),
      next.getMinutes(),
      next.getSeconds(),
      next.getMilliseconds()
    )
  );
  return Math.max(1000, nextUTC.getTime() - now.getTime());
}

export default function MentorSchedule() {
  const { id: mentorId } = useParams(); // <-- moved up so it exists

  const mentors = useLocalData("mentors.json");
  const mentor = useMemo(
    () => mentors?.find(x => x.id === mentorId) || null,
    [mentors, mentorId]
    );
  const calId = React.useMemo(() => {
    const m = mentors?.find((x) => x.id === mentorId);
    return m?.calendarId || mentorId; // fall back to itself (works for SAT & others)
  }, [mentors, mentorId]);

  // Time zone + week window (rolling 14 days, shown 7 at a time)
  const [tz, setTz] = useState("Asia/Yerevan");

  // small tick so "current time" & filters refresh live
  const [, setTick] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setTick((x) => x + 1), 15000);
    return () => clearInterval(id);
  }, [tz]);

  // rolling baseline = TODAY in selected TZ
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

  const [openSlots, setOpenSlots] = useState([]);
  const [credits, setCredits] = useState({ total: 0, used: 0 });
  const [msg, setMsg] = useState("");
  const [pending, setPending] = useState(null); // { id, label }

  // Realtime future open slots (requires composite index: status asc, start asc)
  useEffect(() => {
    const col = collection(db, `mentors/${calId}/slots`);
    const qy = query(
      col,
      where("status", "==", "open"),
      where("start", ">=", new Date()),
      orderBy("start"),
      limit(400)
    );
    const unsub = onSnapshot(
      qy,
      (snap) => {
        const arr = [];
        snap.forEach((doc) => arr.push({ id: doc.id, ...doc.data() }));
        setOpenSlots(arr);
      },
      (err) => {
        console.error("Schedule listener error:", err);
        setOpenSlots([]);
      }
    );
    return () => unsub();
  }, [calId]);

  // Credits for this mentor
  useEffect(() => {
    const auth = getAuth();
    const uid = auth.currentUser?.uid;
    if (!uid) return;
    const pq = query(
      collection(db, "purchases"),
      where("uid", "==", uid),
      where("mentorId", "==", calId)
    );
    const unsub = onSnapshot(pq, (ps) => {
      let total = 0,
        used = 0;
      ps.forEach((doc) => {
        const p = doc.data();
        total += p.totalSessions || 0;
        used += p.sessionsUsed || 0;
      });
      setCredits({ total, used });
    });
    return () => unsub();
  }, [calId]);

  const remaining = Math.max(0, credits.total - credits.used);

  // Precompute "now" and cutoff in selected TZ for consistent filtering + UI label
  const nowLocal = utcToZonedTime(new Date(), tz);
  const nowLabel = format(nowLocal, "EEE, MMM d — HH:mm");
  const cutoffLocal = new Date(nowLocal.getTime() + 24 * 60 * 60 * 1000); // NOW + 24h

  // Slots for a displayed local day, hide times earlier than cutoff (next 24h)
  const slotsForDay = (localDay) => {
    return openSlots
      .map((s) => {
        const startUTC = s.start.toDate ? s.start.toDate() : new Date(s.start);
        const endUTC = s.end.toDate ? s.end.toDate() : new Date(s.end);
        const localStart = utcToZonedTime(startUTC, tz);
        const localEnd = utcToZonedTime(endUTC, tz);
        return { ...s, localStart, localEnd };
      })
      .filter((s) => {
        const sameDay =
          s.localStart.getFullYear() === localDay.getFullYear() &&
          s.localStart.getMonth() === localDay.getMonth() &&
          s.localStart.getDate() === localDay.getDate();
        if (!sameDay) return false;

        // enforce 24h buffer for users (consistency with mentors)
        return s.localStart > cutoffLocal;
      })
      .sort((a, b) => a.localStart - b.localStart);
  };

  const book = async (slotId) => {
    try {
      if (remaining <= 0)
        return setMsg("No credits left. Purchase more sessions.");
      const uid = getAuth().currentUser?.uid;
      if (!uid) return setMsg("Please sign in.");
      setMsg("Booking…");
      const r = await fetch("/api/confirmSlot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mentorId: calId,
          slotId,
          uid,
          mentorEmail: mentor?.email || undefined, // from mentors.json
          mentorName: mentor?.name || undefined, // from mentors.json
        }),
      });
      const data = await r.json();
      if (!r.ok) throw new Error(data?.error || "Failed");
      setMsg("Booked ✅! Check your email for confirmation.");
      setOpenSlots((prev) => prev.filter((s) => s.id !== slotId));
      setCredits((c) => ({ ...c, used: c.used + 1 }));
    } catch (e) {
      setMsg(e.message);
    }
  };

  return (
    <Page>
      <Bar>
        {/* row 1: arrows + range (desktop: centered, mobile: spaced) */}
        <NavGroup>
          <Arrow
            disabled={!canPrev}
            onClick={() => canPrev && setOffsetDays((d) => d - 7)}
          >
            ⟵ Prev
          </Arrow>

          <Range>
            {format(viewStart, "MMM d")} →{" "}
            {format(addDays(viewStart, 6), "MMM d, yyyy")}
          </Range>

          <Arrow
            disabled={!canNext}
            onClick={() => canNext && setOffsetDays((d) => d + 7)}
          >
            Next ⟶
          </Arrow>
        </NavGroup>

        {/* row 2 on phones: full-width TZ card; desktop: stays at the right */}
        <ZoneWrap>
          <ZoneLabel>Select Time Zone</ZoneLabel>
          <TimeZonePill value={tz} onChange={setTz} />
          <ZoneNow>
            Current time in {tz}: {nowLabel}
          </ZoneNow>
        </ZoneWrap>
      </Bar>

      <InfoLine>
        Credits: <strong>{remaining}</strong> of {credits.total} remaining
      </InfoLine>
      {msg && <StatusLine>{msg}</StatusLine>}

      <div
        style={{
          display: "grid",
          gap: "1rem",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
        }}
      >
        {days.map((d, idx) => {
          const list = slotsForDay(d);
          return (
            <DayCol key={idx}>
              <div style={{ fontWeight: 700, marginBottom: ".4rem" }}>
                {format(d, "EEE dd")}
              </div>
              {list.length === 0 ? (
                <div style={{ opacity: 0.8 }}>No available times</div>
              ) : (
                list.map((s) => (
                  <SlotBtn
                    key={s.id}
                    onClick={() =>
                      setPending({
                        id: s.id,
                        label: `${format(
                          s.localStart,
                          "EEE, MMM d — HH:mm"
                        )}–${format(s.localEnd, "HH:mm")}`,
                      })
                    }
                  >
                    {format(s.localStart, "HH:mm")}–
                    {format(s.localEnd, "HH:mm")}
                  </SlotBtn>
                ))
              )}
            </DayCol>
          );
        })}
      </div>

      {/* Confirm modal */}
      {pending && (
        <ModalBackdrop role="dialog" aria-modal="true">
          <ModalCard>
            <h3 style={{ margin: "0 0 .4rem" }}>Confirm booking</h3>
            <div style={{ opacity: 0.9 }}>
              Are you sure you want to book <b>{pending.label}</b>?
            </div>
            <ModalActions>
              <button
                onClick={async () => {
                  await book(pending.id);
                  setPending(null);
                }}
              >
                Confirm
              </button>
              <button onClick={() => setPending(null)}>Cancel</button>
            </ModalActions>
          </ModalCard>
        </ModalBackdrop>
      )}
    </Page>
  );
}
