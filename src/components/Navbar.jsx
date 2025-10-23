/* ─────────────────────────  src/components/Navbar.jsx  ───────────────────────── */
import React, { useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import styled from "styled-components";
import { motion } from "framer-motion";
import { signOut } from "firebase/auth";
import { auth } from "../firebase";
import { useAuth } from "../contexts/AuthContext";

/* icons */
import { HiOutlineMenu, HiOutlineX } from "react-icons/hi";
import "@fontsource/inter/600.css";
import "@fontsource/inter/500.css";
import "@fontsource/lora/400.css";
import "@fontsource/lora/700.css";

/* ───────── PALETTE ───────── */
const ui = {
  barBg: "#F8F8FF",
  barBorder: "#e2e8f0",
  blue: "#1e3a8a",
  blueLight: "#f1f5ff",
  blueButton: "#e8efff",
};

/* ───────── BAR ───────── */
const Bar = styled.header`
  position: fixed;
  inset: 0 0 auto 0;
  height: 72px;
  padding: 0 2.4rem;
  display: flex;
  align-items: center;
  z-index: 100;
  background: ${ui.barBg};
  border-bottom: 1px solid ${ui.barBorder};
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
`;

/* ───────── LOGO ───────── */
const LogoBox = styled(Link)`
  display: flex;
  align-items: center;
  height: 4.2rem;
  flex-shrink: 0;
  padding: 0 0.5rem;
  border-radius: 12px;
  background: ${ui.blueLight};
  text-decoration: none;
  user-select: none;

  img {
    height: 100%;
    width: auto;
    object-fit: contain;
    display: block;
  }
`;

/* ───────── BURGER / CLOSE ───────── */
const Burger = styled.button`
  all: unset;
  display: none; /* hidden on desktop */
  cursor: pointer;
  color: ${ui.blue};

  @media (max-width: 1024px) {
    display: block; /* visible on tablet / phone */
    margin-left: auto; /* push to far right */
  }
`;

const CloseBtn = styled.button`
  all: unset;
  align-self: flex-end;
  cursor: pointer;
  color: ${ui.blue}; /* navy blue “X” */
`;

/* ───────── DRAWER ───────── */
const Drawer = styled(motion.nav)`
  position: fixed;
  inset: 0;
  z-index: 150;
  background: rgba(248, 248, 255, 0.94);
  backdrop-filter: blur(16px) saturate(180%);
  display: flex;
  flex-direction: column;
  padding: 5.2rem 2.4rem 3rem;
  overflow-y: auto;
`;

/* ───────── NAV LINKS ───────── */
const NavList = styled.nav`
  display: flex;
  gap: 2.4rem;
  margin-left: 2.4rem;

  @media (max-width: 1024px) {
    display: none; /* hide on small screens */
  }
`;

const NavLink = styled(Link)`
  font-family: "Lora", serif;
  font-weight: 600;
  font-size: 1.05rem;
  padding: 0.35em 1em;
  border-radius: 999px;
  text-decoration: none;
  color: ${({ $active }) => ($active ? "#fff" : ui.blue)};
  background: ${({ $active }) => ($active ? ui.blue : "transparent")};
  transition: background 0.16s, color 0.16s;

  &:hover,
  &:focus-visible {
    background: ${({ $active }) => ($active ? ui.blue : ui.blueLight)};
    color: ${ui.blue};
  }
`;

/* ───────── tiny Ararat scene ───────── */
/* ───────── Newton’s cradle ───────── */
/* ───────── responsive Newton’s cradle 2.0 ───────── */
const StyledCradle = styled.div`
  /* occupies spare vertical space so it is centred between links and buttons */
  margin-block: auto;
  width: 100%;
  display: flex;
  justify-content: center;

  /* ball diameter: 10 vw on tiny phones, grows up to 64 px on tablets */
  --ball: clamp(40px, 10vw, 64px);

  /* ───────── backdrop (dark-blue panel) ───────── */
  .pendulum {
    position: relative;
    width: calc(var(--ball) * 5 + 40px);          /* 5 balls + 20px gutter both sides */
    max-width: 380px;
    height: calc(var(--ball) * 4 + 24px);         /* rope 3×ball + ball + room for top bar */
    background: #102859;                          /* rich brand navy */
    border-radius: 16px;
    border-top: 12px solid #e0e0e0;               /* grey hanger bar */
    display: flex;
    justify-content: center;
    align-items: flex-start;
    overflow: hidden;                             /* keeps balls inside panel */
  }

  /* container that positions the balls */
  .pendulum_box {
    display: flex;
    padding-top: calc(var(--ball) * 3);           /* rope length */
    gap: 0;                                       /* balls touch each other */
  }

  /* ───────── balls ───────── */
  .ball {
    width: var(--ball);
    height: var(--ball);
    border-radius: 50%;
    background: #d3b46e;                          /* outer = soft dark-gold */
    position: relative;
    transform-origin: 50% calc(-1 * var(--ball) * 3);
  }

  .ball.middle { background: #ffffff; }           /* centre balls = white */

  /* rope */
  .ball::before {
    content: '';
    position: absolute;
    top: calc(-1 * var(--ball) * 3);
    left: calc(var(--ball) / 2 - 1px);
    width: 2px;
    height: calc(var(--ball) * 3);
    background: #e0e0e0;
  }

  /* animations */
  .ball.first { animation: first 0.9s alternate ease-in  infinite; }
  .ball.last  { animation: last  0.9s alternate ease-out infinite; }

  @keyframes first { 0% { transform: rotate(35deg); } 50% { transform: rotate(0); } }
  @keyframes last  { 50% { transform: rotate(0); } 100% { transform: rotate(-35deg); } }
`;


function NewtonCradle() {
  return (
    <StyledCradle aria-hidden="true">
      <div className="pendulum">
        <div className="pendulum_box">
          <div className="ball first" />
          <div className="ball middle" />
          <div className="ball middle" />
          <div className="ball middle" />
          <div className="ball last" />
        </div>
      </div>
    </StyledCradle>
  );
}




/* ───────── SHINE STRIPE ───────── */
const Sheen = styled.div`
  pointer-events: none;
  position: absolute;
  inset: 0;

  .shine {
    position: absolute;
    top: 0;
    left: -100px;
    width: 80px;
    height: 100%;
    background: linear-gradient(
      100deg,
      rgba(255, 255, 255, 0) 10%,
      rgba(255, 255, 255, 0.7) 50%,
      rgba(255, 255, 255, 0) 90%
    );
    opacity: 0.8;
    transition: left 1.15s cubic-bezier(0.4, 0.8, 0.44, 1);
  }
`;

/* ───────── AUTH GROUP ───────── */
const AuthGroup = styled.div`
  margin-left: auto;
  display: flex;
  gap: 0.8rem;

  @media (max-width: 1024px) {
    display: none; /* hide on small screens */
  }
`;

const Welcome = styled.span`
  font-family: "Lora", serif;
  font-weight: 600;
  font-size: 1.15rem;
  color: ${ui.blue};
  align-self: center;
`;

const AuthButton = styled.button`
  all: unset;
  box-sizing: border-box;
  font-family: "Lora", serif;
  font-weight: 600;
  font-size: 0.93rem;
  padding: 0 18px;
  line-height: 38px;
  border-radius: 30px;
  cursor: pointer;

  background: ${ui.blueButton};
  border: 2px solid ${ui.blue};
  box-shadow: ${ui.blue} 3px 3px 0 0;
  color: ${ui.blue};

  transition: background 0.13s, box-shadow 0.12s, transform 0.12s;

  &:hover {
    background: ${ui.blueLight};
  }
  &:active {
    box-shadow: ${ui.blue} 1.5px 1.5px 0 0;
    transform: translate(1.5px, 1.5px);
  }
`;

/* ───────── COMPONENT ───────── */
export default function Navbar() {
  const { pathname } = useLocation();
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const stripeRef = useRef();

  /* shine behaviour */
  const triggerShine = () => {
    const s = stripeRef.current;
    if (!s) return;
    s.style.transition = "none";
    s.style.left = "-100px";
    void s.offsetWidth;
    setTimeout(() => {
      s.style.transition = "left 1.15s cubic-bezier(.4,.8,.44,1)";
      s.style.left = "100%";
    }, 10);
    setTimeout(() => {
      s.style.left = "-100px";
      s.style.transition = "none";
    }, 1250);
  };

  const fullName = (user?.displayName?.trim() || "").replace(
    /[^a-zA-Z\s]/g,
    ""
  );

  /* links bundle */
  const Links = ({ onClick }) => (
    <>
      <NavLink to="/" onClick={onClick} $active={pathname === "/"}>
        Home
      </NavLink>
      <NavLink
        to="/mentors"
        onClick={onClick}
        $active={pathname === "/mentors"}
      >
        Mentors
      </NavLink>
      <NavLink
        to="/pricing"
        onClick={onClick}
        $active={pathname === "/pricing"}
      >
        Pricing&nbsp;&amp;&nbsp;Services
      </NavLink>
      <NavLink to="/about" onClick={onClick} $active={pathname === "/about"}>
        About Us
      </NavLink>
      <NavLink
        to="/contact"
        onClick={onClick}
        $active={pathname === "/contact"}
      >
        Contact
      </NavLink>
    </>
  );

  return (
    <>
      <Bar onMouseEnter={triggerShine} onFocus={triggerShine}>
        <Sheen>
          <div className="shine" ref={stripeRef} />
        </Sheen>

        <LogoBox to="/">
          <img src="/logos/HayBridgeLogo.png" alt="HayBridge Logo" />
        </LogoBox>

        <NavList>
          <Links />
        </NavList>

        <AuthGroup>
          {user ? (
            <>
              <Welcome>Welcome,&nbsp;{fullName}!</Welcome>
              <AuthButton onClick={() => signOut(auth)}>
                Log&nbsp;Out
              </AuthButton>
            </>
          ) : (
            <>
              <AuthButton as={Link} to="/login">
                Log&nbsp;In
              </AuthButton>
              <AuthButton
                as={Link}
                to="/signup"
                style={{ background: "#dfe7ff", fontWeight: 700 }}
              >
                Sign&nbsp;Up
              </AuthButton>
            </>
          )}
        </AuthGroup>

        {/* burger sits far right on small screens */}
        <Burger onClick={() => setOpen(true)} aria-label="Open menu">
          <HiOutlineMenu size={30} />
        </Burger>
      </Bar>

      {/* ───── mobile drawer ───── */}
      <Drawer
        initial={{ x: "-100%" }}
        animate={{ x: open ? 0 : "-100%" }}
        transition={{ type: "spring", stiffness: 260, damping: 30 }}
        aria-hidden={!open}
      >
        <CloseBtn onClick={() => setOpen(false)} aria-label="Close menu">
          <HiOutlineX size={32} />
        </CloseBtn>

        <nav
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "2rem",
            marginTop: "2rem",
          }}
        >
          <Links onClick={() => setOpen(false)} />
        </nav>

        <NewtonCradle />

        <div
          style={{
            marginTop: "auto",
            display: "flex",
            flexDirection: "column",
            gap: "1rem",
          }}
        >
          {user ? (
            <>
              <Welcome style={{ fontSize: "1.3rem" }}>
                Welcome, {fullName}!
              </Welcome>
              <AuthButton
                onClick={() => {
                  setOpen(false);
                  signOut(auth);
                }}
              >
                Log&nbsp;Out
              </AuthButton>
            </>
          ) : (
            <>
              <AuthButton as={Link} to="/login" onClick={() => setOpen(false)}>
                Log&nbsp;In
              </AuthButton>
              <AuthButton as={Link} to="/signup" onClick={() => setOpen(false)}>
                Sign&nbsp;Up
              </AuthButton>
            </>
          )}
        </div>
      </Drawer>
    </>
  );
}
