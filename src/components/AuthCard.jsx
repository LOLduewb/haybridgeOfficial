import styled from "styled-components";
import { FcGoogle } from "react-icons/fc"; // icon for google button

export const Screen = styled.div`
  min-height: 100vh;
  display: grid;
  place-items: center;
  padding-top: 72px; /* below fixed Navbar */
`;

export const Card = styled.form`
  width: 320px;
  background: rgba(255, 255, 255, 0.09);
  backdrop-filter: blur(22px) saturate(160%);
  border: 1px solid rgba(255, 255, 255, 0.27);
  border-radius: 18px;
  padding: 2.4rem 2rem 2.8rem;
  color: #fff;
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.35);
  h2 {
    margin: 0 0 1.4rem;
    font-family: "Sora", sans-serif;
    font-size: 1.6rem;
    text-align: center;
  }
  input {
    width: 100%;
    padding: 0.65rem 0.9rem;
    margin-bottom: 1.1rem;
    border-radius: 10px;
    border: none;
    background: #fff;
    color: #000; /* <── text now visible */
    font-size: 0.95rem;
  }
  input::placeholder {
    color: #666;
  }
  button[type="submit"] {
    width: 100%;
    padding: 0.75rem;
    border: none;
    border-radius: 999px;
    font-weight: 700;
    font-size: 1rem;
    color: #fff;
    cursor: pointer;
    background: linear-gradient(135deg, #26a0da, #38bdf8);
    box-shadow: 0 4px 18px rgba(232, 232, 232, 0.35);
    transition: transform 0.15s;
  }
  button[type="submit"]:hover {
    transform: translateY(-2px);
  }
  /* ── GOOGLE BUTTON ── */
  .google-btn {
    width: 100%;
    margin: 1rem 0 0.6rem;
    padding: 0.65rem;
    border: 2px solid #fff;
    background: transparent;
    border-radius: 999px;
    color: #fff;
    font-weight: 600;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.6rem;
    cursor: pointer;
    transition: background 0.2s, border 0.2s;
  }
  .google-btn:hover {
    background: rgba(255, 255, 255, 0.12);
    border-color: #bbe1ff;
  }
  p {
    margin-top: 1rem;
    font-size: 0.9rem;
    text-align: center;
  }
  a {
    color: #bbe1ff;
  }
`;
export const GoogleIcon = FcGoogle;
