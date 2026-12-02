import React from "react";
import NicheSystemPageTemplate from "../components/NicheSystemPageTemplate";
import { growthNichePages } from "../data/growthNichePages";

export default function FleetManagementSystem() {
  return <NicheSystemPageTemplate data={growthNichePages[2]} />;
}
