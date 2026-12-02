import React from "react";
import ComparisonPageTemplate from "../components/ComparisonPageTemplate";
import { growthComparisonPages } from "../data/growthComparisonPages";

export default function BuildVsBuySaas() {
  return <ComparisonPageTemplate data={growthComparisonPages[2]} />;
}
