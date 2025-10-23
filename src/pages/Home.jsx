/* src/pages/Home.jsx */
import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import styled, { createGlobalStyle, keyframes } from "styled-components";
import {
  HiOutlineAcademicCap,
  HiOutlineGlobeAlt,
  HiOutlineUserGroup,
  HiOutlineBookOpen,
  HiOutlineLightBulb,
  HiOutlineClipboardCheck,
  HiOutlinePencilAlt,
} from "react-icons/hi";

import CarouselBand from "../components/CarouselBand";
import Footer from "../components/Footer";
import "@fontsource/sora/700.css";
import "@fontsource/sora/400.css";
import "@fontsource/dancing-script/700.css";


import { Link } from "react-router-dom";
import useLocalData from "../hooks/useLocalData";


const steelGradient = "linear-gradient(to right,#292e49,#536976)";
const GlobalStyle = createGlobalStyle`
  *, *::before, *::after { box-sizing: border-box; }
  html, body {
    margin: 0;
    overflow-x: hidden;               /* ✅ kill horizontal scroll */
    background: ${steelGradient};
    color: #fff;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Oxygen,
                 Ubuntu, Cantarell, "Open Sans", "Helvetica Neue", sans-serif;
  }
`;



const palette = {
  gradStart: "#26a0da",
  accentCyan: "#38bdf8",
  textSecondary: "#dbeafe",
  cardBg: "rgba(7, 20, 64, 0.69)",
  cardBorder: "rgba(255, 255, 255, 0.18)",
  accentGold: "#b38b1a",
};

/* ───────── LAYOUT ───────── */
const Page = styled.div`
  width: 100%;
  min-height: 100vh;
  background: ${steelGradient}; /* guarantee gradient */
  display: flex;
  flex-direction: column;
`;

/* ───────── HERO ───────── */
const Hero = styled.section`
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: 9rem 1.5rem 9rem;

  /* phones: cut the bottom padding in half (feel free to tweak) */
@media (max-width: 640px) {
padding-bottom: 0rem;
}
`;

const ANIM = { baseDelay: 0.25, step: 0.14, wordDur: 0.9, maskDur: 2.5 };


/* ───────── TYPOGRAPHY ───────── */
const Headline = styled.h1`
  font: 800 clamp(2.6rem, 6vw, 4rem) / 1 "Inter", sans-serif;
  max-width: 22ch;
  margin: 0 0 1.2rem;
`;
/* ───────── TYPOGRAPHY (refreshed) ───────── */
const HeroKicker = styled.span`
  display: inline-block;
  font: 700 clamp(0.75rem, 1.4vw, 0.9rem)/1 "Sora", sans-serif;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: rgba(255,255,255,0.72);
  padding: 0.5rem 0.8rem;
  border: 1px solid rgba(255,255,255,0.16);
  border-radius: 999px;
  backdrop-filter: blur(10px) saturate(160%);
  background: rgba(255,255,255,0.06);
  margin-bottom: 1rem;
`;

const HeroTitle = styled.h1`
  margin: 0.35rem 0 0.6rem;
  line-height: 1.05;
  text-wrap: balance;

  /* two lines: base uses Inter/Sora; the script word sits inside */
  font-family: "Inter", "Sora", system-ui, -apple-system, Segoe UI, Roboto, sans-serif;
  font-weight: 800;
  font-size: clamp(2.15rem, 5.6vw, 3.8rem);

  /* gradient ink on the base title */
  background: linear-gradient(135deg, #e8f3ff 0%, #b8e1ff 35%, #6fdcff 70%, #b8e1ff 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;

  position: relative;
  z-index: 1;
`;

const ScriptWord = styled.span`
  /* animated cursive accent */
  display: inline-block;
  font-family: "Dancing Script", cursive;
  font-weight: 700;
  font-size: 1.04em;          /* scales with the base title */
  letter-spacing: 0.5px;
  color: #ffe399;             /* warm, premium “ink” */
  position: relative;

  /* reveal animation (left→right wipe) */
  --clip: inset(0 100% 0 0);
  clip-path: var(--clip);
  animation: scriptReveal 1.2s cubic-bezier(.22,1,.36,1) 0.15s forwards;

  @keyframes scriptReveal {
    to { clip-path: inset(0 0 0 0); }
  }
`;

const ScriptUnderline = styled.svg`
  position: absolute;
  left: 0;
  bottom: -0.28em;  /* hugs the script word nicely; scales with font-size */
  width: 100%;
  height: 0.6em;
  overflow: visible;
  pointer-events: none;

  path {
    fill: none;
    stroke: rgba(255, 227, 153, 0.9);
    stroke-width: 5;
    stroke-linecap: round;
    stroke-linejoin: round;
    /* handwriting draw-on effect */
    stroke-dasharray: 240;
    stroke-dashoffset: 240;
    animation: write 1.2s cubic-bezier(.22,1,.36,1) 0.35s forwards;
  }

  @keyframes write {
    to { stroke-dashoffset: 0; }
  }

  @media (max-width: 640px) {
    path { stroke-width: 4; }
  }
`;

const Tagline = styled.p`
  margin: clamp(0.8rem, 2vw, 1rem) auto 2rem;
  max-width: 60ch;
  line-height: 1.5;
  color: ${palette.textSecondary};

  /* type-in / fade-up combo that’s gentle and fast */
  font-size: clamp(1rem, 2.2vw, 1.15rem);
  opacity: 0;
  transform: translateY(8px);
  animation: taglineIn 450ms ease forwards 260ms;

  @keyframes taglineIn {
    to { opacity: 1; transform: translateY(0); }
  }
`;

const CTA = styled.a`
  display: inline-block;
  padding: 1rem 2.6rem;
  font: 700 1.05rem/1 "Inter";
  border-radius: 999px;
  color: #fff;
  text-decoration: none;
  background: linear-gradient(
    135deg,
    ${palette.gradStart},
    ${palette.accentCyan}
  );
  box-shadow: 0 4px 18px rgba(232, 232, 232, 0.4);
  transition: 0.17s;
  &:hover {
    transform: translateY(-2px) scale(1.02);
    box-shadow: 0 6px 24px rgba(224, 224, 224, 0.55);
  }
`;

/* ───────── HANDWRITTEN (Apple-style) ───────── */

const HandwrittenSVG = styled.svg`
  display: block;
  width: 100%;
  height: auto;

  /* make it responsive but not tiny */
  max-width: 900px;
  margin-inline: auto;

  text {
    font-family: "Dancing Script", cursive;
    font-weight: 700;
    /* responsive font size via viewBox; this is the fallback for engines
       that respect font-size on <text> even with viewBox */
    font-size: 72px;
    letter-spacing: 0.5px;
    dominant-baseline: hanging;
  }

  /* stroke “writes” first */
  .stroke {
    fill: none;
    stroke: rgba(255, 255, 255, 0.95);
    stroke-width: 2.4;
    stroke-linecap: round;
    stroke-linejoin: round;
    stroke-dasharray: var(--dash, 1600);
    stroke-dashoffset: var(--dash, 1600);
    animation: draw 1.6s cubic-bezier(.22,1,.36,1) forwards;
  }

  /* then the fill fades in */
  .fill {
    fill: #ffffff;
    opacity: 0;
    animation: fillIn 0.6s ease forwards;
    animation-delay: 1.05s;
  }

  /* subtle sheen/ink vibe */
  filter: drop-shadow(0 6px 18px rgba(0,0,0,.24));

  @keyframes draw {
    to { stroke-dashoffset: 0; }
  }
  @keyframes fillIn {
    to { opacity: 1; }
  }

  /* Accessibility: honor reduced motion */
  @media (prefers-reduced-motion: reduce) {
    .stroke {
      animation: none;
      stroke-dashoffset: 0;
    }
    .fill {
      animation: none;
      opacity: 1;
    }
  }
`;

/* optional subline below the handwritten title (keeps your style) */
const HeroSubline = styled.p`
  margin: clamp(0.8rem, 2vw, 1rem) auto 2rem;
  max-width: 60ch;
  line-height: 1.5;
  color: ${palette.textSecondary};
  font-size: clamp(1.1rem, 2.6vw, 1.35rem);
  opacity: 0;
  transform: translateY(8px);
  animation: taglineIn 450ms ease forwards 260ms;

  @keyframes taglineIn {
    to { opacity: 1; transform: translateY(0); }
  }
`;


// --- PARTICLE ANIMATION --- //
const rise = keyframes`
  0%   { transform: translateY(0) scale(0.6); opacity: 0; }
  10%  { opacity: 0.35; }
  100% { transform: translateY(-110vh) scale(1); opacity: 0; }
`;

const ParticleField = styled.ul`
  position: fixed;  /* <--- make it fixed so it stays behind everything */
  inset: 0;
  margin: 0;
  padding: 0;
  list-style: none;
  pointer-events: none; /* so it never blocks clicks */
  overflow: hidden;
  z-index: 0;

  li {
    position: absolute;
    bottom: -20px;
    width: 4px;
    height: 4px;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.85);
    animation: ${rise} var(--dur) linear infinite;
    left: var(--left);
    opacity: 0;
  }
`;

const underlineAnim = keyframes`0%{transform:scaleX(0);}85%{transform:scaleX(1);}100%{transform:scaleX(0);}`;

/* ───────── FAQ (accordion) ───────── */
/* ───────── FAQ ───────── */
/* ───────── FAQ (responsive/reactive) ───────── */
const FAQSection = styled.section`
  inline-size: min(1100px, 96%);
  margin: 0 auto clamp(3rem, 7vw, 5rem);
  padding-inline: clamp(0.8rem, 3vw, 1rem);
`;

const FAQTitle = styled.h2`
  font-family: "Sora", sans-serif;
  font-weight: 700;
  letter-spacing: 0.01em;
  margin: 0 0 1.6rem;
  font-size: clamp(1.6rem, 3.6vw, 2.4rem);
  display: inline-block;
  position: relative;
  left: 50%;
  transform: translateX(-50%);
  text-align: center;

  &::after {
    content: "";
    position: absolute;
    left: 0;
    bottom: -10px;
    width: 100%;
    height: 3px;
    background: linear-gradient(90deg, #26a0da, #38bdf8);
    transform: scaleX(0);
    transform-origin: left;
    animation: ${underlineAnim} 12s cubic-bezier(0.55, 0, 0.1, 1) infinite;
  }
`;

const FAQList = styled.ul`
  list-style: none;
  padding: 0;
  margin: 0;
  display: grid;
  gap: clamp(0.6rem, 1.2vw, 0.9rem);
`;

const FaqItem = styled.li`
  border-radius: 18px;
  position: relative;
  background: ${palette.cardBg};
  border: 1px solid ${palette.cardBorder};
  backdrop-filter: blur(18px) saturate(180%);
  transition: box-shadow .25s ease, transform .12s ease, border-color .2s ease;
  overflow: hidden;       /* ⛑ keep inside the card */
  min-width: 0;           /* ⛑ allow children to shrink */
  contain: layout paint;  /* perf + safer layout on mobile */

  &:hover {
    border-color: rgba(56, 189, 248, 0.28);
    box-shadow: 0 14px 38px rgba(0,0,0,.32);
    transform: translateY(-1px);
  }
`;

const FaqQuestion = styled.button`
  all: unset;
  inline-size: 100%;
  cursor: pointer;

  display: block; /* no arrow, so simple block is fine */
  padding: clamp(0.9rem, 1.8vw, 1.15rem) clamp(1rem, 2.4vw, 1.25rem);

  font-weight: 700;
  color: #fff;
  line-height: 1.3;
  font-size: clamp(1rem, 3.6vw, 1.05rem);
  @media (min-width: 641px) {
    font-size: clamp(1.1rem, 1.8vw, 1.35rem);
  }

  /* robust wrapping */
  white-space: normal;
  overflow-wrap: anywhere;
  word-break: break-word;
  hyphens: auto;
`;




const FaqCollapse = styled.div`
  display: grid;
  grid-template-rows: ${({ $open }) => ($open ? "1fr" : "0fr")};
  transition: grid-template-rows .45s cubic-bezier(.22,1,.36,1);
`;

const FaqViewport = styled.div`
  overflow: hidden;
`;

const FaqA = styled.div`
  padding: 0 clamp(1rem, 2.4vw, 1.25rem) clamp(1rem, 2.4vw, 1.25rem);
  color: ${palette.textSecondary};
  line-height: 1.6;

  /* responsive font size */
  font-size: clamp(0.95rem, 3.4vw, 1rem);
  @media (min-width: 641px) {
    font-size: clamp(1rem, 1.6vw, 1.15rem);
  }

  /* ⛑ WRAP INSIDE ANSWERS TOO */
  overflow-wrap: anywhere;
  word-break: break-word;
  hyphens: auto;
  min-width: 0;

  a {
    color: ${palette.accentCyan};
    text-decoration: none;
  }
`;



// Helper: renders 12 slow-moving particles
const Particles = () => (
  <ParticleField aria-hidden="true">
    {Array.from({ length: 12 }).map((_, i) => (
      <li
        key={i}
        style={{
          "--left": `${Math.random() * 100}%`,
          "--dur": `${14 + Math.random() * 10}s`,
        }}
      />
    ))}
  </ParticleField>
);

/* ───────── SCHOOLS ───────── */
const SchoolsWrap = styled.div`
  margin-top: 3.5rem;
  text-align: center;
`;
const SchoolsTitle = styled.h3`
  font-family: "Sora", sans-serif;
  font-weight: 700;
  font-size: clamp(1.6rem, 4.5vw, 2.2rem);
  margin: 0 0 1.4rem;
`;
const LogosRow = styled(motion.div)`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 2.4rem;

  @media (max-width: 640px) {
    /* turn it into an auto-layout grid: 3, then 2 centred */
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    column-gap: 1.8rem;
    row-gap: 2.4rem;
    justify-items: center;
  }
`;

const Logo = styled(motion.img)`
  /* Variant B gets the bigger clamp */
  width: ${({ $mode }) =>
    $mode === "B" ? "clamp(110px, 28vw, 270px)" : "clamp(90px,  22vw, 160px)"};
  height: ${({ $mode }) =>
    $mode === "B" ? "clamp(110px, 28vw, 190px)" : "clamp(90px,  22vw, 160px)"};

  object-fit: contain;
  filter: drop-shadow(0 0 6px rgba(0, 0, 0, 0.15));
`;

/* logo animation variants */
const logoVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } },
};

const ServicesButton = styled.a`
  display: inline-block;
  margin: 1rem auto 0;
  padding: 0 24px;
  line-height: 42px;
  font-family: "Sora", sans-serif;
  font-weight: 700;
  font-size: 1.06rem;
  color: ${palette.textPrimary};
  background: rgba(56, 189, 248, 0.16); /* light cyan glass */
  border: 2px solid ${palette.accentGold}; /* gold border accent */
  border-radius: 32px;
  box-shadow: 0 3px 18px 0 rgba(56, 189, 248, 0.13);
  transition: background 0.17s, border 0.13s, color 0.13s, transform 0.13s;
  cursor: pointer;
  text-decoration: none;

  &:hover,
  &:focus-visible {
    background: rgba(255, 216, 107, 0.18); /* faint gold on hover */
    border-color: ${palette.accentCyan}; /* cyan border on hover */
    color: ${palette.accentGold};
    transform: translateY(-1.5px) scale(1.03);
    outline: none;
  }
`;

/* ───────── VALUE SECTION (unchanged) ───────── */
const ValueSection = styled.section`
  padding: clamp(6rem, 12vw, 8rem) clamp(1.2rem, 5vw, 4rem);
  text-align: center;
`;

const SectionTitle = styled.h2`
  font-family: "Sora";
  font-weight: 700;
  font-size: clamp(2.4rem, 5.2vw, 3.2rem);
  margin-bottom: 4rem;
  position: relative;
  display: inline-block;
  &::after {
    content: "";
    position: absolute;
    left: 0;
    bottom: -10px;
    width: 100%;
    height: 3px;
    background: linear-gradient(90deg, #26a0da, ${palette.accentCyan});
    transform: scaleX(0);
    transform-origin: left;
    animation: ${underlineAnim} 12s cubic-bezier(0.55, 0, 0.1, 1) infinite;
  }
`;
const GroupTitle = styled.h3`
  font-family: "Sora";
  font-size: clamp(1.4rem, 3.8vw, 1.8rem);
  font-weight: 600;
  margin: 0 0 2.2rem;
`;
const CardGrid = styled.ul`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 2rem;
  list-style: none;
  padding: 0;
  margin: 0 auto 5rem;
  max-width: 1200px;
`;
const Card = styled(motion.li)`
  background: ${palette.cardBg};
  border: 1px solid ${palette.cardBorder};
  border-radius: 16px;
  padding: 2.4rem 1.9rem;
  text-align: center;
  backdrop-filter: blur(18px) saturate(180%);
  transition: 0.22s;
  &:hover {
    transform: translateY(-8px);
    box-shadow: 0 16px 42px rgba(0, 0, 0, 0.35);
  }
`;
const IconWrap = styled.div`
  display: grid;
  place-items: center;
  width: 64px;
  height: 64px;
  margin: 0 auto 1.4rem;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.12);
  color: ${palette.accentCyan};
`;
const CardHeading = styled.h4`
  font-family: "Sora";
  font-size: 1.25rem;
  font-weight: 600;
  margin-bottom: 0.4rem;
`;
const CardText = styled.p`
  font-size: 0.95rem;
  color: ${palette.textSecondary};
`;
const cardVariants = {
  offscreen: { opacity: 0, y: 50 },
  onscreen: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

/* ───────── HANDWRITTEN LETTER-BY-LETTER ───────── */
const HandwrittenWrap = styled.div`
  width: min(1100px, 92%);
  margin: 0 auto 0.5rem;
  display: grid;
  place-items: center;
  overflow: visible; /* ✅ let shadows/ink breathe */
`;

const HandwrittenRow = styled.div`
  font-family: "Oooh Baby", cursive;
  font-weight: 700;
  font-size: clamp(3rem, 7vw, 4.8rem);
  line-height: 1.25;
  color: #fff;
  text-align: center;

  /* wrap by words, not letters */
  display: inline-flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.3em; /* natural space between words */
  white-space: normal;
  word-break: normal;

  /* better glyph shaping */
  font-kerning: normal;
  text-rendering: optimizeLegibility;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
`;




/* React component: writes phrase letter-by-letter */
// Per-word masked wipe + fade with constant pixel velocity
const Word = styled.span`
  display: inline-block;
  opacity: 0;
  transform: translateY(0.04em);

  /* per-word timing injected from JS */
  animation:
    wordIn   var(--wordDur, 0.45s) cubic-bezier(.22,1,.36,1) forwards var(--start, 0s),
    wordWipe var(--maskDur, 0.45s) linear                  forwards var(--start, 0s);

  /* the wipe lives on the word itself (so line wraps don’t sync) */
  -webkit-mask-image: linear-gradient(#000, #000);
  mask-image: linear-gradient(#000, #000);
  -webkit-mask-size: 0% 100%;
  mask-size: 0% 100%;
  -webkit-mask-repeat: no-repeat;
  mask-repeat: no-repeat;

  @keyframes wordIn  { to { opacity: 1; transform: none; } }
  @keyframes wordWipe{ to { -webkit-mask-size: 100% 100%; mask-size: 100% 100%; } }
`;

/* Accessibility: honor reduced motion */
const ReduceMotion = createGlobalStyle`
  @media (prefers-reduced-motion: reduce) {
    ${Word} {
      animation: none !important;
      opacity: 1 !important;
      transform: none !important;
      -webkit-mask-size: 100% 100% !important;
      mask-size: 100% 100% !important;
    }
  }
`;

/**
 * HandwrittenTitle
 * - Constant ink speed in px/sec (inkSpeed)
 * - Strictly sequential (each next word starts after previous finishes + stepPause)
 * - Timing is recalculated on mount and on window resize
 */
function HandwrittenTitle({
  phrase = "Guidance from Armenia's Top Students",
  baseDelay = 0.08,   // seconds before first word
  inkSpeed = 360,     // pixels per second for the wipe edge
  minMaskDur = 0.45,  // minimum wipe duration per word (caps very short words)
  wordFadeDur = 0.45, // fade/settle duration per word
  stepPause = 0.04,   // extra pause between words (seconds)
}) {
  const words = phrase.split(" ");
  const refs = React.useRef([]);

  // compute per-word durations & cumulative start times
  const compute = React.useCallback(() => {
    let t = baseDelay; // current start time in seconds
    for (const el of refs.current) {
      if (!el) continue;
      const w = el.offsetWidth || 0;                       // word width in px
      const maskDur = Math.max(minMaskDur, w / inkSpeed);  // seconds
      el.style.setProperty("--start", `${t}s`);
      el.style.setProperty("--maskDur", `${maskDur}s`);
      el.style.setProperty("--wordDur", `${wordFadeDur}s`);
      t += maskDur + stepPause; // next word begins after this one finishes + pause
    }
  }, [baseDelay, inkSpeed, minMaskDur, wordFadeDur, stepPause]);

  // measure on mount (after layout)
  React.useLayoutEffect(() => {
    compute();
    // run once more on next frame to catch late font/layout shifts
    const id = requestAnimationFrame(compute);
    return () => cancelAnimationFrame(id);
  }, [compute, words.length]);

  // recompute on window resize (handles reflow/wrapping)
  React.useEffect(() => {
    const onResize = () => requestAnimationFrame(compute);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [compute]);

  return (
    <HandwrittenWrap aria-label={phrase}>
      <ReduceMotion />
      <HandwrittenRow>
        {words.map((w, i) => (
          <Word
            key={i}
            ref={(el) => (refs.current[i] = el)}
          >
            {w}
          </Word>
        ))}
      </HandwrittenRow>
    </HandwrittenWrap>
  );
}






/* ───────── COMPONENT ───────── */
export default function Home() {

  const mentors = useLocalData("mentors.json");
  const universities = useLocalData("universities.json");
  const [logosReady, setLogosReady] = useState(false);

  const [openFaq, setOpenFaq] = useState(null);

  const MOBILE_MAX = 640;
  const [isMobile, setIsMobile] = useState(
    typeof window !== "undefined" && window.innerWidth <= MOBILE_MAX
  );
  useEffect(() => {
    const handler = () => setIsMobile(window.innerWidth <= MOBILE_MAX);
    window.addEventListener("resize", handler);
    return () => window.removeEventListener("resize", handler);
  }, []);


  /* pick a shorter list for phones */
  const featuredIdsDesktop = [
    "tigran",
    "eric-college",
    "manvel",
    "narek",
    "grigor",
    "karo"
  ];
  const featuredIdsMobile = [
    "tigran",
    "karo",
    "narek", 
    "eric-college",
    "grigor",
  ];

  const featuredIds = isMobile ? featuredIdsMobile : featuredIdsDesktop;

  const featuredMentors = mentors
    ? mentors.filter((m) => featuredIds.includes(m.id))
    : [];

  /* let logos appear ~0.6 s after load (much sooner than before) */
  useEffect(() => {
    const t = setTimeout(() => setLogosReady(true), 800);
    return () => clearTimeout(t);
  }, []);

  const faqs = [
    {
      q: "What is HayBridge?",
      a: "HayBridge is a university application advising platform created for students of Armenian heritage worldwide.",
    },
    {
      q: "Who are the mentors?",
      a: "Our mentors are Armenian students currently studying at top universities around the world. They’ve successfully gone through the application process themselves and are here to guide you.",
    },
    {
      q: "How do I choose the right mentor?",
      a: "Mentors can best support students applying to programs, countries, or regions they know well. For example, if you want to study in the U.S., you can work with any mentor currently studying at a U.S. university. You pick the mentor whose background and story fits your goals.",
    },
    {
      q: "What services do you provide?",
      a: "We offer one-on-one advising, essay feedback, application strategy, university list building, scholarship guidance, and standardized test planning. Mentors also share insider advice about life at their universities.",
    },
    {
      q: "How do I book a mentor?",
      a: (
        <>
          Browse mentor profiles, choose the one that matches your goals, and
          book your session directly through our platform. You’ll receive a
          confirmation email within a few minutes — if you don’t, please check
          your spam folder or contact{" "}
          <a href="mailto:admin@haybridge.org">admin@haybridge.org</a>. Your
          mentor will also reach out to you directly before your meeting.
        </>
      ),
    },
    {
      q: "Can I switch mentors?",
      a: "Yes! If you want to try working with a different mentor, just let us know.",
    },
    {
      q: "How many sessions do I need?",
      a: "It depends on your goals. Some students only need 1–2 meetings to get clarity, while others prefer 5–10 sessions to cover essays, extracurriculars, scholarships, and more.",
    },
    {
      q: "Do you offer discounts or promotions?",
      a: "Yes, we sometimes run special offers. Follow our social media for updates.",
    },
    {
      q: "What is your refund policy?",
      a: "Refunds are possible under certain conditions. Please see our Refund & Cancellation Policy on the website for details.",
    },
    {
      q: "What if I miss a session?",
      a: "You must notify your mentor at least 24 hours in advance to reschedule. Missed sessions without notice may not be refunded.",
    },
    {
      q: "How can I get in touch if I have more questions?",
      a: (
        <>
          You can always reach us at{" "}
          <a href="mailto:admin@haybridge.org">admin@haybridge.org</a> or via
          our social media channels.
        </>
      ),
    },
  ];
  

  if (!mentors || !universities) return null; 

  return (
    <>
      <GlobalStyle />
      <Page>
        <Particles />
        {/* ───────── HERO ───────── */}
        <Hero>
          <HandwrittenTitle />

          <HeroSubline>
            Connect with Armenia’s top university students — your personal
            mentors for every step of the application process and your college
            journey.
          </HeroSubline>
          <CTA as={Link} to="/mentors">
            Get Started
          </CTA>

          {/* ───────── SCHOOLS ───────── */}
          <SchoolsWrap>
            <SchoolsTitle>Schools We Represent</SchoolsTitle>

            {/* Logos cascade in 1 s apart */}
            <LogosRow
              initial="hidden"
              animate={logosReady ? "visible" : "hidden"}
              variants={{
                visible: {
                  transition: { staggerChildren: 1, delayChildren: 0 },
                },
              }}
            >
              {universities
                .filter((u) => u.home) // NEW: keep only “home: true”
                .map((u) => (
                  <Logo
                    key={u.name}
                    src={u.logoURL}
                    alt={`${u.name} logo`}
                    variants={logoVariants}
                    $mode={u.mode || "A"} // already added in the previous step
                  />
                ))}
            </LogosRow>
          </SchoolsWrap>
        </Hero>

        {/* ───────── MAIN CONTENT ───────── */}
        <CarouselBand mentors={featuredMentors} />

        {/* Select-Mentor CTA (same style as Learn More button) */}
        <div style={{ textAlign: "center", margin: "1rem 0 0" }}>
          <ServicesButton as={Link} to="/mentors">
            Select a Mentor
          </ServicesButton>
        </div>

        <ValueSection>
          <SectionTitle>Our Mentors & Services</SectionTitle>

          <GroupTitle>Mentor Qualities</GroupTitle>
          <CardGrid>
            <Card
              variants={cardVariants}
              initial="offscreen"
              whileInView="onscreen"
              viewport={{ once: true, amount: 0.3 }}
            >
              <IconWrap>
                <HiOutlineAcademicCap size={32} />
              </IconWrap>
              <CardHeading>1500+ SAT</CardHeading>
              <CardText>Proven excellence on standardized tests.</CardText>
            </Card>
            <Card
              variants={cardVariants}
              initial="offscreen"
              whileInView="onscreen"
              viewport={{ once: true, amount: 0.3 }}
            >
              <IconWrap>
                <HiOutlineGlobeAlt size={32} />
              </IconWrap>
              <CardHeading>Ivy-League &amp; Top-Tier</CardHeading>
              <CardText>Mentors hail from leading universities.</CardText>
            </Card>
            <Card
              variants={cardVariants}
              initial="offscreen"
              whileInView="onscreen"
              viewport={{ once: true, amount: 0.3 }}
            >
              <IconWrap>
                <HiOutlineUserGroup size={32} />
              </IconWrap>
              <CardHeading>1-on-1 Support</CardHeading>
              <CardText>Tailored guidance for every student.</CardText>
            </Card>
          </CardGrid>

          <GroupTitle>Services We Offer</GroupTitle>
          <CardGrid>
            <Card
              variants={cardVariants}
              initial="offscreen"
              whileInView="onscreen"
              viewport={{ once: true, amount: 0.3 }}
            >
              <IconWrap>
                <HiOutlineClipboardCheck size={30} />
              </IconWrap>
              <CardHeading>Application Strategy</CardHeading>
              <CardText>
                Personalized timelines, school selection, and a roadmap tailored
                to you.
              </CardText>
            </Card>
            <Card
              variants={cardVariants}
              initial="offscreen"
              whileInView="onscreen"
              viewport={{ once: true, amount: 0.3 }}
            >
              <IconWrap>
                <HiOutlinePencilAlt size={30} />
              </IconWrap>
              <CardHeading>Essay &amp; Statement Review</CardHeading>
              <CardText>
                Feedback and edits to help you craft authentic, standout essays.
              </CardText>
            </Card>
            <Card
              variants={cardVariants}
              initial="offscreen"
              whileInView="onscreen"
              viewport={{ once: true, amount: 0.3 }}
            >
              <IconWrap>
                <HiOutlineGlobeAlt size={30} />
              </IconWrap>
              <CardHeading>Life at Top Universities</CardHeading>
              <CardText>
                Get answers about academics, campus life, and what to expect
                abroad.
              </CardText>
            </Card>
            <Card
              variants={cardVariants}
              initial="offscreen"
              whileInView="onscreen"
              viewport={{ once: true, amount: 0.3 }}
            >
              <IconWrap>
                <HiOutlineLightBulb size={30} />
              </IconWrap>
              <CardHeading>
                SAT <br />
                Preparation
              </CardHeading>
              <CardText>
                Learn proven strategies directly from mentors who excelled on
                the SAT.
              </CardText>
            </Card>
          </CardGrid>
          <ServicesButton as={Link} to="/pricing">
            Learn More &rarr;
          </ServicesButton>
        </ValueSection>
        <FAQSection>
          <FAQTitle>Frequently Asked Questions</FAQTitle>
          <FAQList>
            {faqs.map((item, i) => {
              const open = openFaq === i;
              return (
                <FaqItem key={i}>
                  <FaqQuestion
                    onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  >
                    {item.q}
                  </FaqQuestion>

                  <FaqCollapse $open={open}>
                    <FaqViewport>
                      <FaqA id={`faq-panel-${i}`}>{item.a}</FaqA>
                    </FaqViewport>
                  </FaqCollapse>
                </FaqItem>
              );
            })}
          </FAQList>
        </FAQSection>

        <Footer />
      </Page>
    </>
  );
}
