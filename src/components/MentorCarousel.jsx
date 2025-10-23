import React from "react";
import styled, { keyframes } from "styled-components";
import MentorCard from "./MentorCard";

/* continuous Y-axis spin, fixed X tilt */
const spin = keyframes`
  from { transform: perspective(1000px) rotateX(2.5deg) rotateY(0deg); }
  to   { transform: perspective(1000px) rotateX(2.5deg) rotateY(360deg); }
`;

/* ── The slider is now horizontally centered with margin-auto and resizes fluidly ── */
const Slider = styled.div`
  position: relative;
  width: clamp(240px, 40vw, 300px);
  height: clamp(340px, 55vw, 400px);
  margin: 0 auto;
  transform-style: preserve-3d;
  animation: ${spin} 30s linear infinite;
`;

const Item = styled.div`
  position: absolute;
  inset: 0;
  transform: rotateY(calc((var(--position) - 1) * (360deg / var(--quantity))))
    translateZ(460px);

  @media (max-width: 1023px) {
    transform: rotateY(calc((var(--position) - 1) * (360deg / var(--quantity))))
      translateZ(300px);
  }
  @media (max-width: 767px) {
    transform: rotateY(calc((var(--position) - 1) * (360deg / var(--quantity))))
      translateZ(180px);
  }
`;

export default function MentorCarousel({ mentors }) {
  const total = mentors.length;

  return (
    <Slider>
      {mentors.map((m, idx) => (
        <Item key={m.id} style={{ "--position": idx + 1, "--quantity": total }}>
          <MentorCard mentor={m} size="small" />
        </Item>
      ))}
    </Slider>
  );
}
