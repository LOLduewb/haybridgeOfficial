import React, { useState } from "react";
import styled, { createGlobalStyle, keyframes } from "styled-components";
import MentorCard from "../components/MentorCard";
import "@fontsource/sora/700.css";
import "@fontsource/sora/400.css";
import Footer from "../components/Footer";
import useLocalData from "../hooks/useLocalData";

/* ---------- GLOBAL ---------- */
const steelGradient = "linear-gradient(to right,#292e49,#536976)";
const GlobalStyle = createGlobalStyle`
  html, body, #root {
    height: 100%;
    min-height: 100%;
    background:
      url("data:image/svg+xml,%3Csvg width='120' height='120' viewBox='0 0 120 120' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23ffffff' fill-opacity='0.008'%3E%3Cpath d='M60 0l60 60-60 60L0 60z'/%3E%3C/g%3E%3C/svg%3E") repeat,
      linear-gradient(to right,#292e49,#536976);
    color: #fff;
    font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Oxygen,Ubuntu,Cantarell,"Open Sans","Helvetica Neue",sans-serif;
  }
`;

const colors = {
  royal: "#2563eb",
  cyan: "#38bdf8",
  gold: "#c79a34", // dark gold
  goldAlpha: "rgba(199,154,52,0.22)", // very subtle gold glow
  text: "#ffffff",
  textSoft: "#dbeafe",
};


/* ---------- LAYOUT ---------- */
const Page = styled.section`
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 9rem 1.8rem 0;
`;

/* ---------- HEADER ---------- */
const drawBox = keyframes`
  0%   { clip-path: inset(0 100% 100% 0); }
  25%  { clip-path: inset(0 0 100% 0); }
  50%  { clip-path: inset(0 0 0 100%); }
  100% { clip-path: inset(0 0 0 0); }
`;

const Title = styled.h1`
  font-family: "Sora", sans-serif;
  font-weight: 700;
  font-size: clamp(2.2rem, 6.5vw, 4.4rem);
  color: ${colors.text};
  margin: 0 0 1rem;
  position: relative;
  text-align: center;
  padding: 0.6rem 1.2rem;
  display: inline-block;
  &::before,
  &::after {
    content: "";
    position: absolute;
    inset: 0;
    border-radius: 6px;
    clip-path: inset(0 100% 100% 0);
    animation: ${drawBox} 2.2s ease forwards;
    pointer-events: none;
  }
  &::before {
    border: 3px solid ${colors.royal};
  }
  &::after {
    border-right: 3px solid ${colors.cyan};
    border-bottom: 3px solid ${colors.cyan};
    animation-delay: 0.15s;
  }
`;

const Tagline = styled.p`
  font-family: "Sora", sans-serif;
  font-size: clamp(1.2rem, 2.8vw, 1.5rem);
  color: ${colors.textSoft};
  margin: 0 0 1.8rem;
  text-align: center;
  max-width: 780px;
`;

/* ---------- NEW: Segmented pill ---------- */
const SwitchWrap = styled.div`
  display: flex;
  justify-content: center;
  margin: 0 0 2.6rem;
  width: 100%;
`;

const Segmented = styled.div`
  display: inline-flex;
  gap: 6px;
  padding: 6px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.18);
  backdrop-filter: blur(12px) saturate(160%);
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.18),
    inset 0 0 0 1px rgba(255, 255, 255, 0.06);
`;

const SegBtn = styled.button`
  appearance: none;
  border: none;
  border-radius: 999px;
  padding: 0.55rem 1.1rem;
  cursor: pointer;
  font-family: "Sora", sans-serif;
  font-weight: 700;
  letter-spacing: 0.2px;
  font-size: clamp(0.92rem, 2vw, 1rem);
  color: ${({ $active }) => ($active ? "#fff" : "rgba(255,255,255,0.85)")};

  /* mainly blue with a whisper of dark gold in the corner */
  background: ${({ $active }) =>
    $active
      ? `linear-gradient(135deg, ${colors.royal} 0%, ${colors.cyan} 60%, ${colors.royal} 100%),
         radial-gradient(120% 180% at 100% 0%, ${colors.goldAlpha} 0%, transparent 60%)`
      : "transparent"};

  box-shadow: ${({ $active }) =>
    $active ? "0 10px 26px rgba(26, 16, 40, 0.28)" : "none"};
  transform: ${({ $active }) => ($active ? "translateY(-1px)" : "none")};
  transition: all 0.18s ease;
  outline: none;

  &:hover {
    background: ${({ $active }) =>
      $active
        ? `linear-gradient(135deg, ${colors.royal} 0%, ${colors.cyan} 55%, ${colors.royal} 95%),
           radial-gradient(120% 180% at 100% 0%, ${colors.goldAlpha} 0%, transparent 55%)`
        : "rgba(255,255,255,0.2)"};
  }
`;


const Divider = styled.hr`
  width: 100%;
  max-width: 1100px;
  height: 0.2rem;
  border: none;
  margin: 1.2rem 0 3.5rem;
  background: linear-gradient(
    90deg,
    transparent,
    rgba(255, 255, 255, 0.12) 50%,
    transparent
  );
`;

/* ---------- GRID ---------- */
const Grid = styled.ul`
  width: 100%;
  max-width: 1400px;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 3.2rem;
  list-style: none;
  padding: 0;
  margin: 0;

  @media (max-width: 1024px) {
    grid-template-columns: repeat(2, 1fr);
  }
  @media (max-width: 640px) {
    grid-template-columns: 1fr;
  }
`;

const Item = styled.li`
  display: flex;
  justify-content: center;
  perspective: 1200px;
`;

const Empty = styled.p`
  color: ${colors.textSoft};
  font-style: italic;
  text-align: center;
  opacity: 0.9;
`;

/* ---------- FOOTER SPACER ---------- */
const FooterSpacer = styled.div`
  height: 4rem;
  width: 100vw;
  background: transparent;
`;

/* ---------- COMPONENT ---------- */
export default function MentorsPage() {
  // Load both lists; same schema
  const collegeMentors = useLocalData("mentors.json");
  const satMentors = useLocalData("satMentors.json");

  const [track, setTrack] = useState("college"); // 'college' | 'sat'

  // Render once at least one file is available; show empty state for the other
  if (!collegeMentors && !satMentors) return null;

  const list = track === "college" ? collegeMentors || [] : satMentors || [];

  return (
    <>
      <GlobalStyle />
      <Page>
        <Title>Select Your Mentor</Title>
        <Tagline>
          Elite guidance from Armenians who’ve excelled at the world’s best
          universities.
        </Tagline>

        {/* NEW segmented pill (sits between tagline and divider) */}
        <SwitchWrap>
          <Segmented role="tablist" aria-label="Mentor type">
            <SegBtn
              role="tab"
              aria-selected={track === "college"}
              $active={track === "college"}
              onClick={() => setTrack("college")}
            >
              College Advising
            </SegBtn>
            <SegBtn
              role="tab"
              aria-selected={track === "sat"}
              $active={track === "sat"}
              onClick={() => setTrack("sat")}
            >
              SAT Mentoring
            </SegBtn>
          </Segmented>
        </SwitchWrap>

        <Divider />

        {list.length === 0 ? (
          <Empty>Coming soon.</Empty>
        ) : (
          <Grid>
            {list.map((m) => (
              <Item key={m.id}>
                <MentorCard
                  mentor={m}
                  big
                  $width="clamp(250px,19vw,380px)"
                  $height="clamp(380px,44vw,460px)"
                />
              </Item>
            ))}
          </Grid>
        )}
      </Page>

      <FooterSpacer />
      <Footer />
    </>
  );
}
