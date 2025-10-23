// src/pages/PaymentPage.jsx
import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import styled, { keyframes } from "styled-components";
import { getAuth } from "firebase/auth";

/* Centered layout */
const Wrap = styled.div`
  min-height: 70vh;
  display: grid;
  place-items: center;
  text-align: center;
  padding: 2rem;
`;

const Heading = styled.h2`
  font-size: clamp(2rem, 4vw, 3rem);
  margin: 0.5rem 0 0.75rem;
`;

/* Animation */
const spin = keyframes`
  0%,100% { box-shadow: .2em 0    0 0 currentColor; }
  12%     { box-shadow: .2em .2em 0 0 currentColor; }
  25%     { box-shadow: 0    .2em 0 0 currentColor; }
  37%     { box-shadow: -.2em .2em 0 0 currentColor; }
  50%     { box-shadow: -.2em 0    0 0 currentColor; }
  62%     { box-shadow: -.2em -.2em 0 0 currentColor; }
  75%     { box-shadow: 0    -.2em 0 0 currentColor; }
  87%     { box-shadow: .2em -.2em 0 0 currentColor; }
`;

const Loader = styled.div`
  position: relative;
  margin: 0.75rem auto 0;
  width: clamp(48px, 12vw, 120px);
  height: clamp(48px, 12vw, 120px);
  transform: rotateZ(45deg);
  perspective: 1000px;
  border-radius: 50%;
  color: #102859;

  &::before,
  &::after {
    content: "";
    position: absolute;
    inset: 0;
    border-radius: 50%;
    transform: rotateX(70deg);
    animation: ${spin} 1s linear infinite;
  }
  &::after {
    color: #38bdf8;
    transform: rotateY(70deg);
    animation-delay: 0.4s;
  }
`;

export default function PaymentPage() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const [error, setError] = useState("");

  useEffect(() => {
    if (!state?.amount || !state?.packageName) {
      setError("Missing payment data.");
      return;
    }

    (async () => {
      try {
        const uid = getAuth().currentUser?.uid || null;

        // Cache meta as a robust fallback for the return page
        const payloadMeta = {
          uid,
          mentorId: state.mentorId,
          packageId: state.packageId,
          sessions: state.sessions,
        };
        try {
          sessionStorage.setItem(
            "lastPaymentMeta",
            JSON.stringify(payloadMeta)
          );
        } catch {}

        const backURL = `${window.location.origin}/payment/return`;
        const r = await fetch("/api/initPayment", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            amount: state.amount,
            description: `${state.mentorName} — ${state.packageName}`,
            currency: state.currency ?? "051",
            backURL,
            opaque: JSON.stringify(payloadMeta),
          }),
        });
        const data = await r.json();
        if (!r.ok) throw new Error(data?.error || "Init failed");

        // DEBUG: see exactly what we’re opening
        console.log("[pay] initPayment OK →", {
          redirectURL: data.redirectURL,
          paymentId: data.paymentId,
        });

        // (Optional while debugging) also open a separate tab so you can *see* if the bank page bounces instantly:
        // window.open(data.redirectURL, "_blank", "noopener,noreferrer");

        // Send to bank
        window.location.href = data.redirectURL;

      } catch (e) {
        setError(e.message || "Could not start payment.");
      }
    })();
  }, [state, navigate]);

  if (error) {
    return (
      <Wrap>
        <div>
          <Heading>Payment Error</Heading>
          <p>{error}</p>
          <button onClick={() => navigate(-1)}>Go Back</button>
        </div>
      </Wrap>
    );
  }

  return (
    <Wrap>
      <div>
        <Heading>Redirecting to secure payment…</Heading>
        <p>Please don’t refresh this page.</p>
        <Loader />
      </div>
    </Wrap>
  );
}
