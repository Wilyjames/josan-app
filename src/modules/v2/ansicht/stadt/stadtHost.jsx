// ============================================================
//  V2 · ÉCRANS · stadtHost.jsx — le relais de la couche V2 dans l'hôte du Planspiel (host/PlanspielTor.jsx).
//  Clé concept:v2_ecran_stadt_1217 AUS : null, et la couche n'est même pas chargée (import à la demande) : le morceau de
//  « Mein Zwilling » ne grossit pas. AN : la couche, chargée à la première ouverture de l'onglet Planspiel.
// ============================================================
import { lazy, Suspense } from "react";
import { v2StadtAn } from "../schalter.js";

const Schicht = lazy(() => import("./V2StadtSchicht.jsx").then((m) => ({ default: m.V2StadtSchicht })));

export function V2StadtTor() {
  if (!v2StadtAn()) return null;
  return <Suspense fallback={null}><Schicht /></Suspense>;
}
