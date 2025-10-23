/* ────────────────────────────────────────────────────────────
   src/pages/Contact.jsx   –   HayBridge “Contact Us” + Refund Form v4
   ──────────────────────────────────────────────────────────── */

import React, { useState } from "react";
import styled, { createGlobalStyle, keyframes, css } from "styled-components";
import Footer from "../components/Footer";
import { FiMail } from "react-icons/fi";
import { FaWhatsapp, FaInstagram } from "react-icons/fa";

/* ---------- CONTACT DATA ----------------------------------- */
const CONTACT = {
  email: "admin@haybridge.org",
  whatsappDisplay: "Coming soon",
  whatsappLink: "https://wa.me/37411123456",
  instagramHandle: "@haybridge_mentors",
  instagramLink: "https://www.instagram.com/haybridge_mentors?igsh=b2oyOGVzMzlkaGly",
};

/* ---------- GLOBAL STYLES ---------------------------------- */
const steelGradient = "linear-gradient(to right,#292e49,#536976)";
const GlobalStyle = createGlobalStyle`
           *,*::before,*::after{box-sizing:border-box;}
           body{margin:0;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Oxygen,Ubuntu,Cantarella,"Open Sans","Helvetica Neue",sans-serif;background:${steelGradient};color:#fff;-webkit-font-smoothing:antialiased;}
         `;

/* ---------- ANIMATIONS ------------------------------------- */
const rise = keyframes`from{opacity:0;transform:translateY(62px) scale(.97);}to{opacity:1;transform:none;}`;
const sheen = keyframes`from{transform:translateX(-120%) rotate(8deg);}to{transform:translateX(220%) rotate(8deg);}`;

/* ---------- LAYOUT ELEMENTS -------------------------------- */
const Page = styled.section`
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 9rem 1.6rem 0;
  background: ${steelGradient};
`;

const Title = styled.h1`
  font: 800 clamp(2.6rem, 6vw, 4rem) / 1 "Sora", sans-serif;
  margin: 0 0 0.85rem;
  text-align: center;
  animation: ${rise}.9s ease-out both;
`;

const Subtitle = styled.p`
  font-size: clamp(1.05rem, 2.4vw, 1.3rem);
  max-width: 60ch;
  margin: 0 0 3rem;
  text-align: center;
  color: #dbeafe;
  animation: ${rise} 1s 0.12s ease-out both;
`;

/* ---------- RAIL (now vertical) ---------------------------- */
const Rail = styled.div`
  width: clamp(340px, 92%, 640px);
  display: grid;
  grid-template-columns: 1fr;
  gap: 2rem;
  animation: ${rise} 1.05s 0.18s ease-out both;
`;

/* ---------- CAPSULE ---------------------------------------- */
const supportsBackdrop = css`
  @supports not (
    (-webkit-backdrop-filter: blur(0)) or (backdrop-filter: blur(0))
  ) {
    & {
      background: rgba(255, 255, 255, 0.18);
    } /* degrade gracefully */
  }
`;

const Capsule = styled.a`
  position: relative;
  display: grid;
  grid-template-columns: 90px 1fr auto;
  align-items: center;
  gap: 1.2rem;
  padding: 1.6rem;
  border-radius: 24px;
  text-decoration: none;
  color: inherit;
  overflow: hidden;
  isolation: isolate;

  /* glass body */
  background: rgba(60, 100, 180, 0.16);
  -webkit-backdrop-filter: blur(18px) saturate(180%);
  backdrop-filter: blur(18px) saturate(180%);
  box-shadow: 0 16px 52px rgba(0, 0, 0, 0.34);
  transition: transform 0.16s, box-shadow 0.2s;

  ${supportsBackdrop}

  /* conic ring */
        &::before {
    content: "";
    position: absolute;
    inset: 0;
    padding: 3px; /* thicker ring */
    border-radius: inherit;
    background: conic-gradient(from 140deg);
    -webkit-mask: linear-gradient(#000 0 0) content-box,
      linear-gradient(#000 0 0);
    -webkit-mask-composite: xor;
    mask-composite: exclude;
    pointer-events: none;
  }

  /* sheen */
  &::after {
    content: "";
    position: absolute;
    inset: -2px;
    border-radius: inherit;
    background: linear-gradient(
      90deg,
      transparent,
      rgba(255, 255, 255, 0.55),
      transparent
    );
    mix-blend-mode: screen;
    opacity: 0;
    transform: translateX(-120%) rotate(8deg);
    pointer-events: none;
  }

  @media (prefers-reduced-motion: no-preference) {
    &:hover {
      transform: perspective(1000px) rotateX(2deg) translateY(-5px);
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.4);
    }
    &:hover::after {
      opacity: 0.75;
      animation: ${sheen} 1.2s forwards;
    }
  }
`;

/* ---------- INNER PARTS ------------------------------------ */
const Disk = styled.div`
  z-index: 1;
  width: 90px;
  height: 90px;
  display: grid;
  place-items: center;
  border-radius: 20px;
  background: rgba(255, 255, 255, 0.13);
  color: ${({ $color }) => $color};
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.22);
`;

const Body = styled.div`
  z-index: 1;
  display: grid;
  gap: 0.35rem;
`;

const Label = styled.div`
  font: 700 1.2rem/1 "Sora", sans-serif;
`;
const Value = styled.div`
  font-size: 1.02rem;
  color: #e2e8f0;
  word-break: break-word;
`;
const Tiny = styled.div`
  font-size: 0.8rem;
  color: #c8d4ee;
`;

const CopyArea = styled.div`
  z-index: 1;
  display: grid;
  justify-items: end;
`;

const CopyBtn = styled.button`
  all: unset;
  font: 700 0.95rem/1 "Inter", sans-serif;
  padding: 0.55rem 1.15rem;
  border-radius: 999px;
  background: #fff;
  color: #0e1328;
  cursor: pointer;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.28);
  transition: transform 0.12s, box-shadow 0.12s;
  &:hover {
    transform: translateY(-1px);
    box-shadow: 0 10px 28px rgba(0, 0, 0, 0.32);
  }
  &:active {
    transform: none;
    box-shadow: 0 6px 18px rgba(0, 0, 0, 0.24);
  }
`;

/* ---------- TOAST ------------------------------------------ */
const Toast = styled.div`
  position: fixed;
  bottom: 26px;
  left: 50%;
  translate: -50% 0;
  padding: 0.75rem 1.45rem;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.12);
  border: 1px solid rgba(255, 255, 255, 0.26);
  backdrop-filter: blur(16px) saturate(180%);
  font: 600 0.92rem/1 "Inter", sans-serif;
  color: #eaf3ff;
  box-shadow: 0 12px 34px rgba(0, 0, 0, 0.38);
  animation: ${rise} 0.32s both;
  z-index: 9999;
`;

const Spacer = styled.div`
  height: 4rem;
`;

/* ---------- REFUND FORM ------------------------------------ */
const RefundWrapper = styled.div`
  width: clamp(340px, 92%, 640px);
  margin-top: 5rem;
  display: grid;
  gap: 2.2rem;
`;

const RefundTitle = styled.h2`
  font: 800 clamp(2rem, 5vw, 3rem) / 1 "Sora", sans-serif;
  text-align: center;
  margin: 0;
  animation: ${rise} 1s ease-out both;
`;

const FormCard = styled.form`
  display: grid;
  gap: 1.4rem;
  padding: 2.2rem 1.6rem 2.8rem;
  border-radius: 24px;
  background: rgba(60, 100, 180, 0.15);
  -webkit-backdrop-filter: blur(18px) saturate(180%);
  backdrop-filter: blur(18px) saturate(180%);
  box-shadow: 0 16px 52px rgba(255,  255,  255,  0.07);
  animation: ${rise} 1.05s 0.1s ease-out both;
  ${supportsBackdrop}
`;

const Field = styled.div`
  display: grid;
  gap: 0.4rem;
`;

const Input = styled.input`
  padding: 0.7rem 1rem;
  border-radius: 12px;
  border: 2px solid rgba(255, 255, 255, 0.24);
  background: rgba(255, 255, 255, 0.08);
  color: #fff;
  font: 500 1rem/1.2 "Inter", sans-serif;
  &:focus {
    outline: none;
    border-color: #38bdf8;
    background: rgba(56, 189, 248, 0.12);
  }
`;

const LabelSmall = styled.label`
  font-size: 0.9rem;
  color: #cbd5e1;
`;

const SubmitBtn = styled.button`
  all: unset;
  display: inline-block;
  margin: 0.6rem auto 0;
  padding: 0 24px;
  line-height: 42px;
  font-family: "Sora", sans-serif;
  font-weight: 700;
  font-size: 1.06rem;
  color: #fafafa;
  background: rgba(56, 189, 248, 0.16);
  border: 2px solid #facc15;
  border-radius: 32px;
  box-shadow: 0 3px 18px 0 rgba(56, 189, 248, 0.13);
  cursor: pointer;
  transition: background 0.17s, border 0.13s, color 0.13s, transform 0.13s;
  &:hover {
    background: rgba(255, 216, 107, 0.18);
    border-color: #38bdf8;
    color: #facc15;
    transform: translateY(-1.5px) scale(1.03);
  }
`;

/* ---------- COMPONENT -------------------------------------- */
export default function Contact() {
  const [toast, setToast] = useState("");

  const copy = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      show("Copied!");
    } catch {
      show("Couldn’t copy");
    }
  };
  const show = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 1500);
  };

  // refund form state
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    meetingsToRefund: "",
    meetingsBought: "",
    email: "",
  });

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleRefundSubmit = (e) => {
    e.preventDefault();
    // basic validation
    if (!form.firstName || !form.lastName || !form.email) {
      show("Fill required fields");
      return;
    }
    const subject = encodeURIComponent(
      `Refund request – ${form.firstName} ${form.lastName}`
    );

    const body = encodeURIComponent(
      `First name: ${form.firstName}\n` +
        `Last name: ${form.lastName}\n` +
        `Email: ${form.email}\n` +
        `Meetings purchased: ${form.meetingsBought}\n` +
        `Meetings to refund: ${form.meetingsToRefund}`
    );

    window.location.href = `mailto:${CONTACT.email}?subject=${subject}&body=${body}`;
  };

  return (
    <>
      <GlobalStyle />
      <Page>
        <Title>Contact Us</Title>
        <Subtitle>
          Three ways to contact us. Choose your channel — e‑mail, WhatsApp, or
          Instagram — then click the capsule or copy the details.
        </Subtitle>

        <Rail>
          {/* EMAIL */}
          <Capsule href={`mailto:${CONTACT.email}`} aria-label="Send e‑mail">
            <Disk $color="#38bdf8">
              <FiMail size={34} />
            </Disk>
            <Body>
              <Label>Email</Label>
              <Value>{CONTACT.email}</Value>
              <Tiny>Replies within 24 hours</Tiny>
            </Body>
            <CopyArea>
              <CopyBtn
                onClick={(e) => {
                  e.preventDefault();
                  copy(CONTACT.email);
                }}
              >
                Copy
              </CopyBtn>
            </CopyArea>
          </Capsule>

          {/* WHATSAPP */}
          <Capsule
            href={CONTACT.whatsappLink}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Chat on WhatsApp"
          >
            <Disk $color="#25D366">
              <FaWhatsapp size={36} />
            </Disk>
            <Body>
              <Label>WhatsApp</Label>
              <Value>{CONTACT.whatsappDisplay}</Value>
              <Tiny>Fastest for quick replies</Tiny>
            </Body>
            <CopyArea>
              <CopyBtn
                onClick={(e) => {
                  e.preventDefault();
                  copy(CONTACT.whatsappDisplay.replace(/\s+/g, ""));
                }}
              >
                Copy
              </CopyBtn>
            </CopyArea>
          </Capsule>

          {/* INSTAGRAM */}
          <Capsule
            href={CONTACT.instagramLink}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Open Instagram profile"
          >
            <Disk $color="#dd2a7b">
              <FaInstagram size={34} />
            </Disk>
            <Body>
              <Label>Instagram</Label>
              <Value>{CONTACT.instagramHandle}</Value>
              <Tiny>DMs always open</Tiny>
            </Body>
            <CopyArea>
              <CopyBtn
                onClick={(e) => {
                  e.preventDefault();
                  copy(CONTACT.instagramHandle);
                }}
              >
                Copy
              </CopyBtn>
            </CopyArea>
          </Capsule>
        </Rail>

        {/* --------------- Refund Form --------------- */}
        <RefundWrapper>
          <RefundTitle>Request a Refund</RefundTitle>
          <FormCard onSubmit={handleRefundSubmit}>
            <Field>
              <LabelSmall htmlFor="firstName">First Name</LabelSmall>
              <Input
                id="firstName"
                name="firstName"
                value={form.firstName}
                onChange={onChange}
                required
              />
            </Field>
            <Field>
              <LabelSmall htmlFor="lastName">Last Name</LabelSmall>
              <Input
                id="lastName"
                name="lastName"
                value={form.lastName}
                onChange={onChange}
                required
              />
            </Field>
            <Field>
              <LabelSmall htmlFor="email">Email</LabelSmall>
              <Input
                id="email"
                name="email"
                type="email"
                value={form.email}
                onChange={onChange}
                required
              />
            </Field>
            <Field>
              <LabelSmall htmlFor="meetingsBought">
                Meetings purchased
              </LabelSmall>
              <Input
                id="meetingsBought"
                name="meetingsBought"
                type="number"
                min="1"
                value={form.meetingsBought}
                onChange={onChange}
                placeholder="e.g. 3"
              />
            </Field>
            <Field>
              <LabelSmall htmlFor="meetingsToRefund">
                Meetings to refund
              </LabelSmall>
              <Input
                id="meetingsToRefund"
                name="meetingsToRefund"
                type="number"
                min="1"
                value={form.meetingsToRefund}
                onChange={onChange}
                placeholder="e.g. 1"
              />
            </Field>
            <SubmitBtn type="submit">Submit request</SubmitBtn>
          </FormCard>
        </RefundWrapper>

        <Spacer />
      </Page>
      <Footer />
      {toast && <Toast role="status">{toast}</Toast>}
    </>
  );
}
