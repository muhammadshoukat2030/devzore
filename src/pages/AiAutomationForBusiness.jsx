import React from "react";
import AiServicePageTemplate from "../components/AiServicePageTemplate";
import { growthAiPages } from "../data/growthAiPages";

export default function AiAutomationForBusiness() {
  return <AiServicePageTemplate data={growthAiPages[2]} />;
}
