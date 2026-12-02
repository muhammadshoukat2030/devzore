import React from "react";
import HireRolePageTemplate from "../components/HireRolePageTemplate";
import { growthHirePages } from "../data/growthHirePages";

export default function HireSaasDevelopers() {
  return <HireRolePageTemplate data={growthHirePages[1]} />;
}
