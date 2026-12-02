import React from "react";
import ComparisonPageTemplate from "../components/ComparisonPageTemplate";
import { growthComparisonPages } from "../data/growthComparisonPages";

export default function CustomSoftwareVsOffTheShelf() {
  return <ComparisonPageTemplate data={growthComparisonPages[0]} />;
}
