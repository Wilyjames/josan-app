// ============================================================
//  M3.perf-stamm (11.11.2026) — INTERRUPTEUR read_from["stamm:faul"] (AUS par défaut).
//
//  AUS (tout sauf "an") : le bloc se pose tout de suite, comme avant.
//  EIN : le bloc se pose quand la page l'approche (SichtbarBlock, 600 px
//  d'avance ; impression et saut « Sprungleiste » compris — la section garde
//  son id et son titre, seul le CONTENU attend). Mesuré sur Stammdaten
//  (boot-bank) : ces blocs sont à ≥ 4 500 px sous l'écran à l'ouverture et
//  tiraient chacun leurs lectures (verlauf_seite + eventlog_archiv_stand pour
//  Büro, state:lohnkonditionen pour GF) et leurs nœuds au premier rendu.
//  Fiche : docs/schalter/stamm-faul.md.
// ============================================================
import SichtbarBlock from "../../components/SichtbarBlock.jsx";
import { schalterAn } from "../../data/backendFlag.js";

export const STAMM_FAUL = "stamm:faul";

export default function StammFaulBlock({ hoehe = 200, children }) {
  if (!schalterAn(STAMM_FAUL)) return children;
  return <SichtbarBlock hoehe={hoehe}>{children}</SichtbarBlock>;
}
