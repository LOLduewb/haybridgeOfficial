// src/components/TimeZonePill.jsx
import React from "react";
import styled from "styled-components";

export const TZ_OPTS = [
  { key: "EU", label: "CET", tz: "Europe/Berlin" }, // DST aware
  { key: "EVN", label: "EVN", tz: "Asia/Yerevan" }, // no DST
  { key: "ET", label: "ET", tz: "America/New_York" }, // DST aware
];

const Pill = styled.div`
  display: inline-grid;
  grid-template-columns: repeat(3, 1fr);
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.18);
  border-radius: 999px;
  overflow: hidden;
`;

const Btn = styled.button`
  all: unset;
  cursor: pointer;
  text-align: center;
  padding: 0.45rem 0.9rem;
  font-weight: 700;
  font-family: "Sora", "Lora", serif;
  color: ${({ $active }) => ($active ? "#fff" : "#dbeafe")};
  background: ${({ $active }) =>
    $active ? "linear-gradient(135deg,#1e3a8a,#38bdf8)" : "transparent"};
  transition: background 0.15s ease, color 0.15s ease;
`;

export default function TimeZonePill({ value, onChange }) {
  return (
    <Pill role="tablist" aria-label="Select time zone">
      {TZ_OPTS.map((opt) => (
        <Btn
          key={opt.key}
          $active={value === opt.tz}
          onClick={() => onChange(opt.tz)}
          role="tab"
          aria-selected={value === opt.tz}
        >
          {opt.label}
        </Btn>
      ))}
    </Pill>
  );
}
