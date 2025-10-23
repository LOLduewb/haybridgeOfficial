// src/pages/PaymentFailed.jsx
import React from "react";
import styled from "styled-components";

const Wrap = styled.div`
  min-height: 70vh;
  display: grid;
  place-items: center;
  text-align: center;
  padding: 2rem;
`;

const Message = styled.h2`
  color: #ef4444; /* bright red */
  font-size: clamp(2rem, 4vw, 2.6rem);
  margin: 0;
`;

export default function PaymentFailed() {
  return (
    <Wrap>
      <Message>Payment Failed</Message>
    </Wrap>
  );
}
