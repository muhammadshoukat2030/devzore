import React from "react";
import IndustryPageTemplate from "../components/IndustryPageTemplate";
import { growthIndustryPages } from "../data/growthIndustryPages";

export default function IndustryTourismHospitality() {
  return <IndustryPageTemplate data={growthIndustryPages[2]} />;
}
