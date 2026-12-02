import React from "react";
import ComparisonPageTemplate from "../components/ComparisonPageTemplate";
import { growthComparisonPages } from "../data/growthComparisonPages";

export default function MernVsMeanVsLamp() {
  return <ComparisonPageTemplate data={growthComparisonPages[1]} />;
}
