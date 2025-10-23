// src/pages/Success.jsx
import React from "react";
import styled from "styled-components";

const Wrap = styled.div`
  min-height: 70vh;
  display: grid;
  place-items: center;
  text-align: center;
  padding: 2rem;
`;

const Msg = styled.h2`
  color: #3fd97f; /* bright green */
  font-family: "Sora", "Lora", serif;
  font-size: clamp(2rem, 4vw, 2.6rem);
  margin: 0;
`;

export default function Success() {
  return (
    <Wrap>
      <Msg>Payment Successful!</Msg>
    </Wrap>
  );
}
