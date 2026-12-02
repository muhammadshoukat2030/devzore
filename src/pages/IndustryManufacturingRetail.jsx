import React from "react";
import IndustryPageTemplate from "../components/IndustryPageTemplate";
import { growthIndustryPages } from "../data/growthIndustryPages";

export default function IndustryManufacturingRetail() {
  return <IndustryPageTemplate data={growthIndustryPages[0]} />;
}
