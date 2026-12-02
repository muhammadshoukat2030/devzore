import React from "react";
import AiServicePageTemplate from "../components/AiServicePageTemplate";
import { growthAiPages } from "../data/growthAiPages";

export default function AiChatbotDevelopment() {
  return <AiServicePageTemplate data={growthAiPages[0]} />;
}
