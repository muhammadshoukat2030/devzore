import React from "react";
import IndustryPageTemplate from "../components/IndustryPageTemplate";
import { growthIndustryPages } from "../data/growthIndustryPages";

export default function IndustryHealthcareDental() {
  return <IndustryPageTemplate data={growthIndustryPages[4]} />;
}
