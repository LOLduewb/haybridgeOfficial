// src/pages/MentorDetails.jsx
import React, { useEffect, useMemo, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import styled, { createGlobalStyle, keyframes } from "styled-components";
import Footer from "../components/Footer";
import useLocalData from "../hooks/useLocalData";
import {
  getFirestore,
  collection,
  query,
  where,
  getDocs,
  orderBy,
  limit,
} from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { format } from "date-fns";
import { utcToZonedTime } from "date-fns-tz";

/* ─────────────────── GLOBALS ─────────────────── */
const steelGradient = "linear-gradient(to right,#292e49,#536976)";
const GlobalStyle = createGlobalStyle`
  *,*::before,*::after{box-sizing:border-box;}
  body{margin:0;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Oxygen,Ubuntu,Cantarell,"Open Sans","Helvetica Neue",sans-serif;background:${steelGradient};color:#fff;}
`;

/* ───────── PALETTE ───────── */
const palette = {
  gradStart: "#26a0da",
  accentCyan: "#38bdf8",
  textSecondary: "#dbeafe",
  cardBg: "rgba(7, 20, 64, 0.69)",
  cardBorder: "rgba(255,255,255,0.18)",
};
const fadeInUp = keyframes`
  from { opacity: 0; transform: translateY(36px);}
  to   { opacity: 1; transform: none;}
`;
/* ───────── LAYOUT ───────── */
const Page = styled.section`
  min-height: 100vh;
  padding: 9rem 1.8rem 4rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  background: ${steelGradient};
`;

const BackLink = styled(Link)`
  align-self: flex-start;
  margin-bottom: 3.5rem;
  font-weight: 600;
  color: ${palette.accentCyan};
  text-decoration: none;
  &:hover {
    text-decoration: underline;
  }
`;

const HeaderStatic = styled.article`
  max-width: 900px;
  width: 100%;
  text-align: center;
`;

const Avatar = styled.img`
  width: clamp(160px, 22vw, 260px);
  height: clamp(160px, 22vw, 260px);
  object-fit: cover;
  border-radius: 16px;
  box-shadow: 0 4px 22px rgba(0, 0, 0, 0.35);
  display: block;
  margin: 0 auto 1.8rem;

  opacity: 0;
  animation: ${fadeInUp} 1.1s 0.05s forwards; /* fade in first */
`;

const Name = styled.h1`
  font-family: "Sora";
  font-weight: 700;
  font-size: clamp(2.4rem, 5.5vw, 3.4rem);
  margin: 0;

  opacity: 0;
  animation: ${fadeInUp} 1.1s 0.12s forwards; /* fade in second */

  @media (max-width: 600px) {
    font-size: clamp(1.6rem, 6vw, 2.2rem);
  }
`;

const Uni = styled.h2`
  font-family: "Sora";
  font-weight: 600;
  font-size: clamp(2.2rem, 5vw, 3.1rem);
  margin: 0.25rem 0 2.2rem;
  color: ${palette.textSecondary};

  opacity: 0;
  animation: ${fadeInUp} 1.1s 0.19s forwards; /* fade in third */

  @media (max-width: 600px) {
    font-size: clamp(1.6rem, 6vw, 2.2rem);
  }
`;


const AnimatedSection = styled.section`
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
`;

const InfoGrid = styled.div`
  display: grid;
  grid-template-columns: auto 1fr; /* label + value */
  gap: 0.6rem 1rem;
  font-size: clamp(1rem, 2.6vw, 1.3rem);
  margin-bottom: 0.5rem;
  opacity: 0;
  animation: ${fadeInUp} 1.1s 0.26s forwards;
  max-width: 90%; /* prevent too wide on phones */
`;

const InfoRow = styled.div`
  display: contents; /* let label + value flow into grid slots */
`;

const Label = styled.span`
  font-weight: 600;
  color: ${palette.accentCyan};
  text-align: right;
`;

const Value = styled.span`
  text-align: left;
  word-break: break-word; /* handles long content gracefully */
`;


/* ───────── Packages ───────── */
const CardGrid = styled.ul`
  list-style: none;
  padding: 0;
  margin: 0 auto;
  width: 100%;
  max-width: 1100px;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 2rem;
  opacity: 0;
  animation: ${fadeInUp} 1.1s 1.05s forwards;
`;

const Card = styled.li`
  display: flex;
  flex-direction: column;
  background: ${palette.cardBg};
  border: 1px solid ${palette.cardBorder};
  border-radius: 20px;
  backdrop-filter: blur(18px) saturate(180%);
  padding: 2.4rem 1.9rem;
  text-align: center;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
  transition: 0.22s;
  &:hover {
    transform: translateY(-6px);
    box-shadow: 0 15px 45px rgba(0, 0, 0, 0.35);
  }
`;

const PkgName = styled.h3`
  font-family: "Sora";
  font-size: 1.25rem;
  font-weight: 600;
  margin: 0 0 0.4rem;
`;

const Hours = styled.p`
  margin: 0.3rem 0 0.8rem;
  font-size: 0.9rem;
  opacity: 0.8;
`;

const Price = styled.div`
  font-weight: 700;
  font-size: 1.7rem;
  margin-top: auto;
`;

const BookBtn = styled.a`
  display: inline-block;
  margin-top: 0.9rem;
  padding: 0.85rem 2.2rem;
  border-radius: 999px;
  font-weight: 700;
  font-size: 0.95rem;
  color: #fff;
  text-decoration: none;
  background: linear-gradient(
    135deg,
    ${palette.gradStart},
    ${palette.accentCyan}
  );
  box-shadow: 0 4px 18px rgba(232, 232, 232, 0.4);
  transition: 0.18s;
  &:hover {
    transform: translateY(-2px) scale(1.02);
    box-shadow: 0 6px 24px rgba(224, 224, 224, 0.55);
  }
`;

const SocialLink = styled.a`
  display: flex;
  flex-direction: column;
  align-items: center;
  margin: 0.7rem 0 2.4rem;
  text-decoration: none;
  color: ${palette.accentCyan};
  font-weight: 600;
`;

const LinkedInIcon = styled.img`
  width: clamp(6rem, 18vw, 9.5rem);
  height: clamp(3rem, 9vw, 4.75rem);
  margin-bottom: 0rem;
  object-fit: contain;
`;

/* ───────── Availability (next N only) ───────── */
const AvailCard = styled.div`
  width: min(98%, 1125px);
  margin: 0.7rem auto 2.2rem;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 18px;
  backdrop-filter: blur(22px) saturate(170%);
  padding: 1.2rem 1.1rem 1.2rem;
`;

const AvailHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 0.6rem;
  justify-content: space-between;
  margin-bottom: 0.8rem;
  flex-wrap: wrap;
`;

const AvailTitle = styled.h3`
  margin: 0;
  font-size: 1.15rem;
  font-weight: 800;
  letter-spacing: 0.02em;
`;

const AvailNote = styled.div`
  font-size: 0.9rem;
  opacity: 0.9;
`;

const ChipsRail = styled.div`
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: max-content;
  gap: 0.5rem;
  overflow-x: auto;
  padding-bottom: 0.25rem;
  scrollbar-width: thin;

  /* soft edge fade at left/right to hint scroll */
  -webkit-mask-image: linear-gradient(
    to right,
    transparent 0,
    black 24px,
    black calc(100% - 24px),
    transparent 100%
  );
  mask-image: linear-gradient(
    to right,
    transparent 0,
    black 24px,
    black calc(100% - 24px),
    transparent 100%
  );
`;

const Chip = styled.span`
  user-select: none;
  padding: 0.5rem 0.8rem;
  border-radius: 999px;
  font-weight: 700;
  font-size: 0.92rem;
  color: #fff;
  white-space: nowrap;
  background: linear-gradient(135deg, #1c2f4c, #223e66); /* solid brightness */
  border: 1px solid rgba(255, 255, 255, 0.15);
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.22);
  opacity: 1; /* prevent subtle fading across chips */
`;

const OpenSched = styled(Link)`
  display: inline-block;
  margin-top: 0.75rem;
  font-weight: 800;
  color: ${palette.accentCyan};
  text-decoration: none;
  &:hover {
    text-decoration: underline;
  }
`;

/* ───────── Bio (collapsed by default) ───────── */
const BioWrap = styled.div`
  width: min(98%, 1125px);
  margin: 0.7rem auto 2.2rem;
  background: rgba(255, 255, 255, 0.13);
  border-radius: 22px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  backdrop-filter: blur(36px) saturate(180%);
`;

const BioHeaderRow = styled.div`
  padding: 0.9rem 1rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.8rem;
  flex-wrap: wrap;
`;

const BioHeading = styled.h3`
  margin: 0;
  font-family: "Sora";
  font-style: italic;
  font-weight: 700;
  font-size: 1.1rem;
  color: ${palette.textSecondary};
`;

const Chevron = styled.span`
  display: inline-block;
  transform: rotate(${({ $open }) => ($open ? 180 : 0)}deg);
  transition: transform 0.25s ease;
`;

const BioToggleBtn = styled.button`
  border: 0;
  cursor: pointer;
  border-radius: 999px;
  padding: 0.55rem 1rem;
  font-weight: 800;
  color: #fff;
  font-size: 0.95rem;
  background: linear-gradient(
    135deg,
    ${palette.gradStart},
    ${palette.accentCyan}
  );
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.22);
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  &:hover {
    transform: translateY(-1px);
  }
`;

const BioCollapse = styled.div`
  display: grid;
  grid-template-rows: ${({ $open }) => ($open ? "1fr" : "0fr")};
  transition: grid-template-rows 0.55s cubic-bezier(0.22, 1, 0.36, 1);
`;
const BioViewport = styled.div`
  overflow: hidden;
`;
const BioContent = styled.div`
  padding: 0 1rem 1rem;
  clip-path: ${({ $open }) =>
    $open ? "inset(0 0 0 0 round 18px)" : "inset(0 0 100% 0 round 18px)"};
  transition: clip-path 0.55s cubic-bezier(0.22, 1, 0.36, 1);
`;
const BioText = styled.p`
  line-height: 1.63;
  font-size: clamp(1.05rem, 2.5vw, 1.35rem);
  margin: 0;
  text-align: left;
  font-weight: 400;
`;

/* ───────────────────────────────────────────────────────────── */

export default function MentorDetails() {
  const navigate = useNavigate();
  const { id } = useParams();

  // Load BOTH datasets (college + SAT)
  const college = useLocalData("mentors.json");
  const sat = useLocalData("satMentors.json");

  const db = getFirestore();
  const [remaining, setRemaining] = useState(0);

  const loading = !college && !sat;
  const allMentors = useMemo(
    () => [...(college || []), ...(sat || [])],
    [college, sat]
  );

  const mentor = useMemo(
    () => allMentors.find((m) => m.id === id) || null,
    [allMentors, id]
  );

  const calId = mentor?.calendarId || mentor?.id;

  /* ---------- Availability (next N only) ---------- */
  const tz = "Asia/Yerevan";
  const N_NEXT = 7; // ← change to 10 if you prefer
  const [slots, setSlots] = useState([]); // [{id,start,end}]

  // ⬇️ REPLACE your current availability useEffect with this one
  useEffect(() => {
    (async () => {
      if (!calId) {
        setSlots([]);
        return;
      }

      try {
        const colRef = collection(db, `mentors/${calId}/slots`);
        const cutoff = new Date(Date.now() + 24 * 60 * 60 * 1000); // now + 24h

        // Query only by `start` so it's always indexed.
        // Overfetch a bit, then filter `status` on the client.
        const qy = query(
          colRef,
          where("start", ">=", cutoff),
          orderBy("start", "asc"),
          limit(N_NEXT * 8) // overfetch to allow filtering
        );

        const snap = await getDocs(qy);

        const filtered = [];
        snap.forEach((docSnap) => {
          const d = docSnap.data();
          const isOpen =
            String(d.status || "")
              .trim()
              .toLowerCase() === "open";
          if (!isOpen) return;

          const start = d.start?.toDate ? d.start.toDate() : new Date(d.start);
          const end =
            d.end?.toDate?.() ??
            (d.end
              ? new Date(d.end)
              : new Date(start.getTime() + 60 * 60 * 1000));

          filtered.push({ id: docSnap.id, start, end });
        });

        // Already sorted by start ASC; keep only the earliest N_NEXT hours
        setSlots(filtered.slice(0, N_NEXT));
      } catch (e) {
        console.error("Availability query failed:", e);
        setSlots([]);
      }
    })();
  }, [db, calId, N_NEXT]);

  const chipTimes = useMemo(() => {
    return slots.map((s) => {
      const ls = utcToZonedTime(s.start, tz);
      const le = utcToZonedTime(s.end, tz);
      return {
        id: s.id,
        label: `${format(ls, "EEE, MMM d • HH:mm")}–${format(le, "HH:mm")}`,
      };
    });
  }, [slots, tz]);

  /* ---------- Credits (unchanged) ---------- */
  useEffect(() => {
    (async () => {
      try {
        const auth = getAuth();
        if (!auth.currentUser || !calId) {
          setRemaining(0);
          return;
        }
        const pq = query(
          collection(db, "purchases"),
          where("uid", "==", auth.currentUser.uid),
          where("mentorId", "==", calId)
        );
        const ps = await getDocs(pq);
        let total = 0,
          used = 0;
        ps.forEach((docSnap) => {
          const p = docSnap.data();
          total += p.totalSessions || 0;
          used += p.sessionsUsed || 0;
        });
        setRemaining(Math.max(0, total - used));
      } catch {
        setRemaining(0);
      }
    })();
  }, [db, calId]);

  /* ---------- Bio toggle ---------- */
  const [bioOpen, setBioOpen] = useState(false);

  if (loading) {
    return (
      <>
        <GlobalStyle />
        <Page>Loading mentor...</Page>
      </>
    );
  }

  if (!mentor) {
    return (
      <>
        <GlobalStyle />
        <Page>
          <BackLink to="/mentors">&larr; Back to Mentors</BackLink>
          <h2 style={{ textAlign: "center" }}>Mentor not found</h2>
          <p style={{ textAlign: "center", opacity: 0.9 }}>
            The profile you tried to open doesn’t exist. Please choose a mentor
            again.
          </p>
        </Page>
        <Footer />
      </>
    );
  }

  return (
    <>
      <GlobalStyle />
      <Page>
        <BackLink to="/mentors">&larr; All Mentors</BackLink>

        <HeaderStatic>
          <Avatar src={mentor.photoURL} alt={`${mentor.name} headshot`} />
          <Name>{mentor.name}</Name>
          <Uni>
            {mentor.university} &nbsp;({mentor.gradYear})
          </Uni>
        </HeaderStatic>

        <AnimatedSection>
          <InfoGrid>
            <InfoRow>
              <Label>Languages:</Label>
              <Value>{(mentor.languages || []).join(", ")}</Value>
            </InfoRow>
            <InfoRow>
              <Label>Major:</Label>
              <Value>{mentor.major}</Value>
            </InfoRow>
            <InfoRow>
              <Label>High&nbsp;School:</Label>
              <Value>{mentor.highSchool}</Value>
            </InfoRow>
          </InfoGrid>

          {mentor.linkedin && (
            <SocialLink
              href={mentor.linkedin}
              target="_blank"
              rel="noopener noreferrer"
            >
              <LinkedInIcon src="/logos/linkedin.png" alt="LinkedIn logo" />
            </SocialLink>
          )}

          {/* ───── Bio (collapsed by default) ───── */}
          <BioWrap>
            <BioHeaderRow>
              <BioHeading>Bio</BioHeading>
              <BioToggleBtn onClick={() => setBioOpen((v) => !v)}>
                {bioOpen ? "Hide Bio" : "Read Bio"}{" "}
                <Chevron $open={bioOpen}>▾</Chevron>
              </BioToggleBtn>
            </BioHeaderRow>

            <BioCollapse $open={bioOpen}>
              <BioViewport>
                <BioContent $open={bioOpen}>
                  <BioText>{mentor.bio}</BioText>
                </BioContent>
              </BioViewport>
            </BioCollapse>
          </BioWrap>

          {/* ───── Availability: next N only ───── */}
          <AvailCard>
            <AvailHeader>
              <AvailTitle>
                Earliest Available Times
                {chipTimes.length ? ` (${chipTimes.length})` : ""}, Book a
                Session to View Full Calendar
              </AvailTitle>
              <AvailNote> Times shown in {tz}</AvailNote>
            </AvailHeader>

            {chipTimes.length === 0 ? (
              <div style={{ opacity: 0.9 }}>
                This mentor currently has no available times. Check back later.
              </div>
            ) : (
              <>
                <ChipsRail aria-label="Next available times">
                  {chipTimes.map((c) => (
                    <Chip key={c.id} title={c.label}>
                      {c.label}
                    </Chip>
                  ))}
                </ChipsRail>
              </>
            )}
          </AvailCard>

          {/* Packages / payment */}
          <CardGrid>
            {mentor.packages.map((p) => (
              <Card key={p.id || p.name}>
                <PkgName>{p.name}</PkgName>
                <Hours>{p.hours}</Hours>
                <Price>{p.price}</Price>
                <BookBtn
                  as="button"
                  onClick={() => {
                    const sessions =
                      parseInt(String(p.hours).match(/\d+/)?.[0], 10) || 1;
                    const amount = (() => {
                      const left = String(p.price).split("|")[0];
                      const digits = left.replace(/[^\d]/g, "");
                      return Number(digits || 0);
                    })();
                    navigate("/pay", {
                      state: {
                        mentorId: calId,
                        mentorName: mentor.name,
                        packageId: p.id || p.name,
                        packageName: p.name,
                        sessions,
                        amount,
                        currency: "051",
                      },
                    });
                  }}
                >
                  Book&nbsp;Now
                </BookBtn>
              </Card>
            ))}
          </CardGrid>

          {remaining > 0 && (
            <div style={{ textAlign: "center", marginTop: "1rem" }}>
              <BookBtn
                as={Link}
                to={`/mentor/${encodeURIComponent(mentor.id)}/schedule`}
              >
                Schedule Remaining Meetings
              </BookBtn>
            </div>
          )}
        </AnimatedSection>
      </Page>
      <Footer />
    </>
  );
}
