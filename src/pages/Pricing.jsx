import React from "react";
import { motion } from "framer-motion";
import styled, { createGlobalStyle, keyframes } from "styled-components";
import {
  HiOutlineAcademicCap,
  HiOutlineBookOpen,
  HiOutlineClipboardCheck,
  HiOutlineLightBulb,
  HiOutlinePencilAlt,
  HiOutlineUserGroup,
} from "react-icons/hi";
import Footer from "../components/Footer";
import useLocalData from "../hooks/useLocalData";


/* ─────────────────── GLOBALS ─────────────────── */
const steelGradient = "linear-gradient(to right,#292e49,#536976)";
const GlobalStyle = createGlobalStyle`
  *,*::before,*::after{box-sizing:border-box;}
  body{
    margin:0;
    font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Oxygen,Ubuntu,Cantarell,"Open Sans","Helvetica Neue",sans-serif;
    background:${steelGradient};
    color:#fff;
  }
`;

/* ───────── PALETTE ───────── */
const palette = {
  gradStart: "#26a0da",
  accentCyan: "#38bdf8",
  textSecondary: "#dbeafe",
  cardBg: "rgba(7, 20, 64, 0.69)",
  cardBorder: "rgba(255, 255, 255, 0.18)",
};

/* ───────── TYPOGRAPHY ───────── */
const underlineAnim = keyframes`
  0%{transform:scaleX(0);}85%{transform:scaleX(1);}100%{transform:scaleX(0);}
`;
const SectionTitle = styled.h2`
  font-family: "Sora";
  font-weight: 700;
  font-size: clamp(2rem, 5vw, 3.2rem);
  margin: 0 0 1.6rem;
  position: relative;
  display: inline-block;
  &::after {
    content: "";
    position: absolute;
    left: 0;
    bottom: -10px;
    width: 100%;
    height: 3px;
    background: linear-gradient(90deg, #26a0da, ${palette.accentCyan});
    transform-origin: left;
    animation: ${underlineAnim} 12s cubic-bezier(0.55, 0, 0.1, 1) infinite;
  }
`;
const Tagline = styled.p`
  font-size: clamp(1.05rem, 2.2vw, 1.3rem);
  max-width: clamp(25ch, 80%, 65ch);
  margin: 0 auto 3.5rem;
  text-align: center;
  color: ${palette.textSecondary};
`;


/* ───────── LAYOUT ───────── */
const Page = styled.section`
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  background: ${steelGradient};
  padding: 9rem 1.6rem 0;
`;

/* ───────── PRICING GRID ───────── */
const PricingGrid = styled.ul`
  list-style: none;
  padding: 0;
  margin: 0 auto 6rem;
  width: 100%;
  max-width: 1100px;

  display: grid;
  /* auto‑fit collapses to as many 300‑px cards as space allows,
     and justify‑content:center keeps the last row centred */
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 2rem;
  justify-content: center;
`;

const FeatureList = styled.ul`
  list-style: none;
  padding: 0;
  margin: 0.1rem 0 0;
  font-size: clamp(1rem, 2.3vw, 1.2rem);
  line-height: 1.5;
  color: #fff;
  display: grid;
  gap: 0.45rem;

  li {
    font-weight: 500;
  }
`;


/* ───────── SERVICE LIST ───────── */
const ServiceList = styled.div`
  width: 100%;
  max-width: 1000px;
  display: flex;
  flex-direction: column;
  gap: 4rem;
  margin-bottom: 6rem;
`;
const ServiceItem = styled(motion.div)`
  display: grid;
  grid-template-columns: 90px 1fr;
  gap: 1.6rem;
  background: ${palette.cardBg};
  border: 1px solid ${palette.cardBorder};
  border-radius: 20px;
  padding: 2rem 2rem 2rem 2.4rem;
  backdrop-filter: blur(18px) saturate(180%);
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.28);

  @media (max-width: 640px) {
    grid-template-columns: 1fr;
    text-align: center;
  }
`;
const IconCircle = styled.div`
  display: grid;
  place-items: center;
  width: 90px;
  height: 90px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.12);
  color: ${palette.accentCyan};
  font-size: 2rem;
  justify-self: center;
`;
const iconsMap = {
  HiOutlineBookOpen,
  HiOutlinePencilAlt,
  HiOutlineClipboardCheck,
  HiOutlineLightBulb,
  HiOutlineAcademicCap,
  HiOutlineUserGroup,
};
const ServiceHeading = styled.h3`
  font-family: "Sora";
  font-weight: 600;
  font-size: 1.5rem;
  margin: 0 0 0.4rem;
`;
const ServiceBody = styled.p`
  font-size: 1rem;
  line-height: 1.55;
  color: ${palette.textSecondary};
  margin: 0;
`;

/* ───────── CARDS ───────── */
const Card = styled(motion.li)`
  display: flex;
  flex-direction: column;
  height: 100%; /* ensures all cards match tallest height */
  background: ${palette.cardBg};
  border: 1px solid ${palette.cardBorder};
  border-radius: 20px;
  backdrop-filter: blur(18px) saturate(180%);
  padding: 2.4rem 1.9rem;
  text-align: center;
  gap: 0.9rem;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
  transition: 0.22s;

  &:hover {
    transform: translateY(-6px);
    box-shadow: 0 15px 45px rgba(0, 0, 0, 0.35);
  }
`;
const PackageName = styled.h3`
  font-family: "Sora";
  font-weight: 600;
  font-size: 1.3rem;
  margin: 0;
`;
const Price = styled.div`
  font-weight: 700;
  font-size: 1.8rem;
  margin-top: auto;
`;
const BookBtn = styled.a`
  display: inline-block;
  align-self: center;
  margin-top: 0.6rem;
  padding: 0.85rem 2.2rem;
  font-weight: 700;
  font-size: 0.95rem;
  color: #fff;
  background: linear-gradient(
    135deg,
    ${palette.gradStart},
    ${palette.accentCyan}
  );
  border-radius: 999px;
  text-decoration: none;
  transition: 0.18s;
  box-shadow: 0 4px 18px rgba(232, 232, 232, 0.4);

  &:hover {
    transform: translateY(-2px) scale(1.02);
    box-shadow: 0 6px 24px rgba(224, 224, 224, 0.55);
  }
`;

/* ───────── COMPONENT ───────── */
export default function Pricing() {
    const pricingPackages = useLocalData("pricingPackages.json");
    const services = useLocalData("services.json");

    if (!pricingPackages || !services) return null;
  return (
    <>
      <GlobalStyle />
      <Page>
        <SectionTitle>Pricing Overview</SectionTitle>
        <Tagline>
          Plans for all your ambitions.
        </Tagline>

        <PricingGrid>
          {pricingPackages.map((pkg) => (
            <Card key={pkg.id} whileHover={{ scale: 1.2 }}>
              <PackageName>{pkg.name}</PackageName>
              <p
                style={{
                  margin: 0,
                  color: palette.textSecondary,
                  fontSize: "0.95rem",
                }}
              >
                {pkg.desc}
              </p>
              <p
                style={{
                  fontSize: "0.85rem",
                  opacity: 0.8,
                }}
              >
                {pkg.hours}
              </p>
              <Price>{pkg.price}</Price>

              <FeatureList>
                {pkg.features.map((f, i) => (
                  <li key={i}>• {f}</li>
                ))}
              </FeatureList>
            </Card>
          ))}
        </PricingGrid>

        <SectionTitle id="services">Our Services</SectionTitle>
        <Tagline>Personalized support for every step.</Tagline>

        <ServiceList>
          {services.map((svc) => {
            // 1. look up the real React component
            const Icon = iconsMap[svc.icon] || HiOutlineAcademicCap;

            // 2. return the JSX for this service
            return (
              <ServiceItem key={svc.name} whileHover={{ scale: 1.02 }}>
                <IconCircle>
                  <Icon size={34} />
                </IconCircle>

                <div>
                  <ServiceHeading>{svc.name}</ServiceHeading>
                  <ServiceBody>{svc.desc}</ServiceBody>
                </div>
              </ServiceItem>
            );
          })}
        </ServiceList>

        {/* full-width footer */}
      </Page>
      <Footer />
    </>
  );
}
