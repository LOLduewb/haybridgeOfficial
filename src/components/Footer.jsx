import React from "react";
import styled from "styled-components";
import {
  FaLinkedinIn,
  FaXTwitter,
  FaInstagram,
  FaFacebookF,
} from "react-icons/fa6";

/* ─────────────────────────────────  STYLE  ───────────────────────────────── */
const GlassFooter = styled.footer`
  /* full-width even inside a centred flex column */
  width: 100%;
  align-self: stretch;

  backdrop-filter: blur(14px) saturate(180%);
  -webkit-backdrop-filter: blur(14px) saturate(180%);
  background: rgba(255, 255, 255, 0.06);
  border-top: 1px solid rgba(255, 255, 255, 0.12);
  color: #dbe3f4;
  font-family: "Sora", "Inter", sans-serif;
`;

const Inner = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  padding: 2.5rem clamp(1rem, 5vw, 4rem);
  row-gap: 2rem;
`;

const Left = styled.div`
  font-size: 1.25rem;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 0.55rem;

  &::after {
    content: "";
    width: 34px;
    height: 2px;
    background: #38bdf8;
    border-radius: 1px;
  }
`;

const Center = styled.ul`
  display: flex;
  gap: 1.8rem;
  list-style: none;
  margin: 0;
  padding: 0;

  a {
    color: inherit;
    font-size: 1.25rem;
    opacity: 0.8;
    transition: opacity 0.18s;
    &:hover,
    &:focus-visible {
      opacity: 1;
    }
  }
`;

const Right = styled.nav`
  display: flex;
  gap: 1.6rem;
  flex-wrap: wrap;

  a {
    color: inherit;
    text-decoration: none;
    font-size: 0.95rem;
    opacity: 0.8;
    transition: opacity 0.18s;
    &:hover,
    &:focus-visible {
      opacity: 1;
    }
  }
`;

const BottomStrip = styled.div`
  border-top: 1px solid rgba(255, 255, 255, 0.12);
  font-size: 0.8rem;
  text-align: center;
  padding: 1rem 0;
  color: #aab7d4;

  a {
    color: inherit;
    text-decoration: none;
    border-bottom: 1px dotted currentColor;
    transition: color 0.18s;
    &:hover,
    &:focus-visible {
      color: #ffffff;
    }
  }
`;

/* ─────────────────────────────────  COMPONENT  ───────────────────────────────── */
export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <GlassFooter>
      <Inner>
        <Left>HayBridge</Left>

        <Right>
          <a href="/">Home</a>
          <a href="/mentors">Mentors</a>
          <a href="/pricing">Pricing & Services</a>
          <a href="/about">About Us</a>
          <a href="/contact">Contact</a>
        </Right>
      </Inner>

      <BottomStrip>
        © {year} HayBridge. All rights reserved. |
        <a
          href="https://docs.google.com/document/d/199Pxoi5Rt1ams0su4weYjKnapsjiuafgAn3uD-GAepk/edit?tab=t.0"
          target="_blank"
          rel="noopener noreferrer"
        >
          Privacy Policy |
        </a>
        <a
          href="https://docs.google.com/document/u/2/d/1XlGsK5RXKbEQFaCS_3ac-FLl6h-WWHpounW-EmiZKOA/mobilebasic"
          target="_blank"
          rel="noopener noreferrer"
        >
          Terms of Service |
        </a>
        <a
          href="https://docs.google.com/document/d/1VS5oAADm2EWe7TRREn9DMaMsFTpc4bJsNf_Z3z--jRM/edit?tab=t.0"
          target="_blank"
          rel="noopener noreferrer"
        >
          Refund Policy
        </a>
      </BottomStrip>
    </GlassFooter>
  );
}
