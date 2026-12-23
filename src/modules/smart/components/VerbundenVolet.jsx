// S4-VERBUNDEN · 23.12.2026 — la porte du volet neuf : son morceau ne se charge qu'au premier « Verbunden » ouvert.
import { lazy, Suspense } from "react";
import { tt } from "../../../i18n.js";
const Volet = lazy(() => import("./VerbundenEins.jsx"));
export default function VerbundenVolet(props) {
  return <Suspense fallback={<p role="status">{tt("Wird gelesen")} …</p>}><Volet {...props} /></Suspense>;
}
