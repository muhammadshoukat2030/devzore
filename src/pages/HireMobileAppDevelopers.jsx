import React from "react";
import HireRolePageTemplate from "../components/HireRolePageTemplate";
import { growthHirePages } from "../data/growthHirePages";

export default function HireMobileAppDevelopers() {
  return <HireRolePageTemplate data={growthHirePages[2]} />;
}
