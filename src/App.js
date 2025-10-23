/* ──────────────────  src/App.jsx  ────────────────── */
import React from "react";
import { BrowserRouter as Router, Routes, Route, useLocation } from "react-router-dom";
import styled from "styled-components";
import { useEffect } from "react";

import Navbar from "./components/Navbar";
import ScrollToTop from "./components/ScrollToTop";

import Home from "./pages/Home";
import Mentors from "./pages/Mentors";
import PaymentPage from "./pages/PaymentPage";
import PaymentReturn from "./pages/PaymentReturn";
import About from "./pages/About";
import Contact from "./pages/Contact";
import MentorDetails from "./pages/MentorDetails"; // ← new, protected
import Pricing from "./pages/Pricing";
import Login from "./pages/Login"; // ← new
import Signup from "./pages/Signup"; // ← new
import GlobalStyle from "./GlobalStyle";
import Success from "./pages/Success";
import PaymentFailed from "./pages/PaymentFailed";
import MentorPortal from "./pages/MentorPortal";
import MentorSchedule from "./pages/MentorSchedule";

import { AuthProvider } from "./contexts/AuthContext";
import RequireAuth from "./components/RequireAuth";

/* full-height flex column so footer stays at the bottom */
const Viewport = styled.div`
  width: 100%;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
`;

function FaviconManager() {
  const { pathname } = useLocation();

  useEffect(() => {
    // always force our favicon (cache-busted)
    const iconHref = "/logos/HayBridgeLogo.png?v=7";
    let link = document.querySelector("link[rel='icon']");
    if (!link) {
      link = document.createElement("link");
      link.setAttribute("rel", "icon");
      document.head.appendChild(link);
    }
    link.setAttribute("type", "image/png");
    link.setAttribute("href", iconHref);

    // keep apple touch icon consistent too (optional)
    const appleHref = "/logo192.png?v=7";
    let apple = document.querySelector("link[rel='apple-touch-icon']");
    if (!apple) {
      apple = document.createElement("link");
      apple.setAttribute("rel", "apple-touch-icon");
      document.head.appendChild(apple);
    }
    apple.setAttribute("href", appleHref);
  }, [pathname]); // run on route change

  return null;
}


export default function App() {
  return (
    <AuthProvider>
      <Router>
        <FaviconManager />
        <GlobalStyle />
        <ScrollToTop />
        <Viewport>
          <Navbar />

          <Routes>
            {/* public */}
            <Route path="/" element={<Home />} />
            <Route path="/mentors" element={<Mentors />} />
            <Route path="/pricing" element={<Pricing />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/pay" element={<PaymentPage />} />
            <Route path="/payment/return" element={<PaymentReturn />} />

            <Route path="/payment-failed" element={<PaymentFailed />} />

            {/* auth pages */}
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/success" element={<Success />} />
            <Route
              path="/portal"
              element={
                <RequireAuth>
                  <MentorPortal />
                </RequireAuth>
              }
            />
            <Route
              path="/mentor/:id/schedule"
              element={
                <RequireAuth>
                  <MentorSchedule />
                </RequireAuth>
              }
            />

            {/* protected mentor profile */}
            <Route
              path="/mentor/:id"
              element={
                <RequireAuth>
                  {" "}
                  {/* redirect-to-login if not auth’d */}
                  <MentorDetails />
                </RequireAuth>
              }
            />

            {/* fallback → home */}
            <Route path="*" element={<Home />} />
          </Routes>
        </Viewport>
      </Router>
    </AuthProvider>
  );
}
