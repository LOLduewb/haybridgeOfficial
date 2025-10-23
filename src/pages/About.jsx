import React from "react";
import styled, { createGlobalStyle, keyframes } from "styled-components";
import Footer from "../components/Footer";

/* ───────────────────────── GLOBAL ───────────────────────── */
const steelGradient = "linear-gradient(to right,#292e49,#536976)";
const GlobalStyle = createGlobalStyle`
  *,*::before,*::after{box-sizing:border-box;}
  body{
    margin:0;
    font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Oxygen,Ubuntu,Cantarell,"Open Sans","Helvetica Neue",sans-serif;
    background:${steelGradient};
    color:#fff;
    -webkit-font-smoothing:antialiased;
  }
`;

/* ───────────────────────── LAYOUT ───────────────────────── */
const drift = keyframes`
  0%  {opacity:0;transform:translateY(60px) scale(.95);}
  60% {opacity:1;transform:translateY(0)    scale(1);}
 100% {opacity:1;transform:translateY(0)    scale(1);}
`;
const Wrapper = styled.section`
  min-height: 100vh;
  padding: 9rem 1.8rem 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  background: ${steelGradient};
`;
const Title = styled.h1`
  font-family: "Sora", sans-serif;
  font-weight: 800;
  font-size: clamp(2.4rem, 6vw, 4rem);
  margin: 0 0 1.2rem;
  text-align: center;
  animation: ${drift} 0.9s ease-out both;
`;
const Subtitle = styled.p`
  font-family: "Sora", sans-serif;
  font-size: clamp(1rem, 2.4vw, 1.3rem);
  margin: 0 0 4rem;
  max-width: 60ch;
  text-align: center;
  color: #dbeafe;
  animation: ${drift} 1.1s 0.15s ease-out both;
`;

/* ───────────────────────── CONTENT ───────────────────────── */
const GlassBox = styled.article`
  width: clamp(300px, 92%, 1000px);
  backdrop-filter: blur(18px) saturate(180%);
  -webkit-backdrop-filter: blur(18px) saturate(180%);
  background: rgba(255, 255, 255, 0.07);
  border: 1px solid rgba(255, 255, 255, 0.22);
  border-radius: 24px;
  padding: 3rem 2.6rem;
  box-shadow: 0 14px 48px rgba(0, 0, 0, 0.35);
  line-height: 1.7;
  animation: ${drift} 1.25s 0.25s ease-out both;
  hyphens: auto;

  @media (max-width: 640px) {
    padding: 2.2rem 1.6rem;
  }
`;
const underlineAnim = keyframes`
  0%   { transform: scaleX(0); }
  100% { transform: scaleX(1); }
`;


const SectionH = styled.h2`
  font-family: "Sora", sans-serif;
  font-weight: 700;
  font-size: clamp(1.6rem, 4.5vw, 2.3rem);
  margin: 0 0 1.2rem;
  position: relative;

  &::after {
    content: "";
    position: absolute;
    left: 0;
    bottom: -8px;
    width: 100%;
    height: 3px;
    background: linear-gradient(90deg, #26a0da, #38bdf8);
    transform-origin: left;
    animation: ${underlineAnim} 7s cubic-bezier(0.55, 0, 0.1, 1) forwards;
  }
`;

const Paragraph = styled.p`
  margin: 0 0 1.4rem;
  color: #e2e8f0;
  font-size: clamp(0.95rem, 2.2vw, 1.05rem);
`;

/* ───────────────────────── COMPONENT ───────────────────────── */
export default function About() {
  return (
    <>
      <GlobalStyle />
      <Wrapper>
        <Title>About Us</Title>

        <GlassBox>
          <SectionH>Why We Started</SectionH>
          <Paragraph>
            HayBridge was created after noticing a gap in how college mentoring
            was done. The traditional process often felt intimidating and
            impersonal - filled with one-size-fits-all advice and distant, formal
            interactions. We realized that the best guidance happens when it’s
            student-to-student: real conversations, relatable experiences, and
            honest answers from people who are just a few steps ahead on the
            same journey.
          </Paragraph>
          <Paragraph>
            Our platform was built for students who want more than generic
            tips—they want genuine insight from mentors who have actually
            navigated the admissions process themselves. We believe that having
            a guide who “gets it” can make the difference between uncertainty
            and confidence. At HayBridge, every applicant gets to connect
            directly with current students at top universities, forming
            relationships that are personal, supportive, and tailored to their
            unique goals.
          </Paragraph>
          <Paragraph>
            The core motivation? To make world-class education feel accessible
            and achievable for anyone, regardless of geography, background, or
            school. We’re here to help you see what’s possible - by showing you
            the people who’ve done it, and are ready to help you do it, too.
          </Paragraph>

          <SectionH>Mission & Values</SectionH>
          <Paragraph>
            Our mission is simple: help more students get into top universities
            with honest advice and practical support.
          </Paragraph>
          <Paragraph>
            We value clear communication, fair access, and real experience.
          </Paragraph>

          <SectionH>The Team</SectionH>
          <Paragraph>
            Our mentor network brings together current Armenian students 
            from many of the world’s top universities. We have mentors from
            across Europe and America - engineers, writers, researchers, and more
             - each bringing their own perspective and experience to help guide
            you. Our mentors are so committed to helping applicants that the majority of them
            are volunteers. 
          </Paragraph>
        </GlassBox>

        <div style={{ height: "4rem", width: "100%" }} />
      </Wrapper>

      <Footer />
    </>
  );
}
