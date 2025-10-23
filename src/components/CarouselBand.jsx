/* src/components/CarouselBand.js */
import React from "react";
import styled, { keyframes } from "styled-components";
import MentorCarousel from "./MentorCarousel";

/* ───────────────────────────  Band wrapper  ─────────────────────────── */
export const CarouselSection = styled.section`
  position: relative;
  padding: 16rem 0 2rem;
  display: flex;
  justify-content: center;
  align-items: center;
  overflow: hidden;
`;

/* ───────────────────────────  Particle animation  ─────────────────────────── */


/* ───────────────────────────  Exported band component  ─────────────────────────── */
export default function CarouselBand({ mentors }) {
  return (
    <CarouselSection>
      {/* z-index 1 keeps carousel cards above the particles */}
      <div style={{ zIndex: 1 }}>
        <MentorCarousel mentors={mentors} />
      </div>
    </CarouselSection>
  );
}
