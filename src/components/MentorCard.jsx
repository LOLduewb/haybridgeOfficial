import React from "react";
import styled, { keyframes } from "styled-components";
import { motion } from "framer-motion";
import "@fontsource/lora/400.css";
import "@fontsource/lora/700.css";
import { useNavigate } from "react-router-dom";

/* ───────── Anim for hover sheen ───────── */
const sweep = keyframes`
  0%   { transform: translateX(-120%) rotate(15deg); opacity: 0; }
  60%  { opacity: .25; }
  100% { transform: translateX(120%) rotate(15deg); opacity: 0; }
`;

/* ───────── Card shell ───────── */
const Card = styled(motion.div)`
  width: ${({ $width }) => $width || "clamp(135px, 32vw, 185px)"};
  min-height: ${({ $height }) => $height || "clamp(300px, 39vw, 250px)"};
  height: auto;

  border-radius: 28px;
  display: flex;
  flex-direction: column;
  align-items: center;
  position: relative;
  padding-top: calc(var(--sizeH) * 0.11);
  background: rgba(255, 255, 255, 0.74);
  backdrop-filter: blur(26px) saturate(190%);
  overflow: hidden;
  font-family: "Inter", sans-serif;
  border: 1.5px solid rgba(255, 255, 255, 0.35);
  box-shadow: 0 8px 36px rgba(27, 34, 59, 0.18),
    0 1.5px 3.5px rgba(30, 30, 60, 0.11);

  &::before {
    content: "";
    position: absolute;
    inset: -2px;
    z-index: -1;
    border-radius: inherit;
    background: #e8eaf1;
    -webkit-mask: linear-gradient(#000 0 0) content-box,
      linear-gradient(#000 0 0);
    mask-composite: exclude;
    -webkit-mask-composite: xor;
  }

  &:hover .sheen {
    animation: ${sweep} 0.9s forwards;
  }
`;

const Sheen = styled.div`
  pointer-events: none;
  position: absolute;
  top: 0;
  left: 0;
  width: 120%;
  height: 100%;
  background: linear-gradient(
    75deg,
    rgba(255, 255, 255, 0) 0%,
    rgba(255, 255, 255, 0.35) 50%,
    rgba(255, 255, 255, 0) 100%
  );
  opacity: 0;
  transform: translateX(-120%) rotate(15deg);
`;

/* helper to scale numbers */
const mul = (val, m) => (Math.round(val * m * 100) / 100).toFixed(2);

/* ───────── Inner elements ───────── */
const Avatar = styled.img`
  width: ${({ $big }) =>
    $big
      ? `clamp(${mul(62, 1.27)}px, calc(19vw * 1.27), ${mul(90, 1.27)}px)`
      : "clamp(62px, 19vw, 90px)"};
  aspect-ratio: 1 / 1;
  margin-top: ${({ $big }) => ($big ? "2.5rem" : "0.9rem")};
  border-radius: 50%;
  object-fit: cover;
  border: 2.5px solid rgba(255, 255, 255, 0.45);
  box-shadow: 0 3px 11px rgba(0, 0, 0, 0.19);
`;

const MentorName = styled.div`
  margin-top: 0.6rem;
  font-size: ${({ $big }) => ($big ? "1.14rem" : "0.9rem")};
  font-weight: 700;
  color: #000;
  text-align: center;
  line-height: 1.11;
  font-family: "Lora", serif;
`;

const Meta = styled.div`
  margin-top: ${({ $big }) => ($big ? "2.2rem" : "1.7rem")};
  font-family: "Lora", serif;
  text-align: center;
  color: #111;
  padding-inline: 0.6rem;

  h3 {
    margin: 0 0 ${({ $big }) => ($big ? "0.3rem" : "0.17rem")};
    font-size: ${({ $big }) => ($big ? "1.14rem" : "0.9rem")};
    font-weight: 600;
    color: #262d3d;
  }
  p {
    margin-top: ${({ $big }) => ($big ? "0.9rem" : "0.23rem")};
    font-size: ${({ $big }) => ($big ? "0.9rem" : "0.6rem")};
    opacity: 0.92;
    font-style: italic;
    color: #2a2a2a;
  }
`;

/* ───────── University logo (REPLACE the old version with this) ───────── */
/* ───────── University logo – final responsive version ───────── */
const UniversityLogo = styled.img`
  /* desktop / large tablet (≥ 901 px) — current sizes */
  width: ${({ $big }) => ($big ? "89px" : "70px")};
  height: ${({ $big }) => ($big ? "89px" : "70px")};
  object-fit: contain;
  margin-top: ${({ $big }) => ($big ? "2rem" : "0.3rem")};
  margin-bottom: 0.3rem;
  filter: drop-shadow(0 1px 6px #fff9);
  transform: ${({ $mode }) => ($mode === "B" ? "scale(1.6)" : "scale(1)")};

  /* medium devices: iPad Mini/Air, small laptops (481 – 900 px) */
  @media (max-width: 900px) and (min-width: 481px) {
    width: ${({ $big }) => ($big ? "78px" : "60px")};
    height: ${({ $big }) => ($big ? "78px" : "60px")};
    transform: ${({ $mode }) => ($mode === "B" ? "scale(1.35)" : "scale(1)")};
  }

  /* phones (≤ 480 px) — already had this */
  @media (max-width: 480px) {
    width: ${({ $big }) => ($big ? "68px" : "54px")};
    height: ${({ $big }) => ($big ? "68px" : "54px")};
    transform: ${({ $mode }) => ($mode === "B" ? "scale(1.25)" : "scale(1)")};
  }
`;



const UNI_MODE = {
  "New York University": "B",
  "NYU Shanghai & Stern School of Business": "B",
  "University of California, Berkeley": "B",
  "Sorbonne Université": "B",
  "New York University Shanghai": "B"
};


/* ───────── Component ───────── */
export default function MentorCard({ mentor, big = false, ...rest }) {

  const navigate = useNavigate(); 
  return (
    <Card
      onClick={() => navigate(`/mentor/${mentor.id}`)}
      whileHover={{ scale: 1.05, rotateX: 6, rotateY: -6 }}
      whileTap={{ scale: 0.98 }}
      transition={{ type: "spring", stiffness: 220, damping: 18 }}
      {...rest}
    >
      <Sheen className="sheen" />

      <Avatar
        $big={big}
        src={mentor.photoURL}
        alt={`${mentor.name} headshot`}
      />

      <MentorName $big={big}>{mentor.name}</MentorName>

      <Meta $big={big}>
        <h3>{mentor.university}</h3>
      </Meta>

      {mentor.universityLogoURL && (
        <UniversityLogo
          $big={big}
          $mode={UNI_MODE[mentor.university] || "A"}
          src={mentor.universityLogoURL}
          alt={`${mentor.university} logo`}
        />
      )}
    </Card>
  );
}
