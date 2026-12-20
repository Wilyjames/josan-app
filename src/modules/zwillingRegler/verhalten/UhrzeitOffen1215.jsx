// ============================================================
//  HOTFIX 15.12 — `hotfix:uhrzeit_lesen_1215` (fiche docs/schalter/hotfix-uhrzeit-lesen-1215.md).
//  La ligne « n Schichten ohne vollständige Uhrzeit (Ende fehlt) — zählen 0 Std., auch im Lohn: bitte im Wochenplan
//  ergänzen » au-dessus du Wochenplan, sous l'Abdeckung et ses Ausfälle. Monté SEULEMENT clé AN (AppZwilling) ; rien à dire → rien rendu.
//  Le panneau commun (ZwillingBefund) et sa ligne compacte (EinsatzRuhig1215) : mêmes jetons, même grammaire, liste
//  KW / date / Baustelle / texte de l'heure derrière « Details ». Aucune lecture : le plan que l'écran a déjà.
// ============================================================
import { useMemo } from "react";
import { heuteIso } from "../../../lib/dates.js";
import ZwillingBefund from "./ZwillingBefund.jsx";
import { uhrzeitOffen, uhrzeitOffenBefund } from "./uhrzeitOffen1215.js";

/** `heute` : bancs et scènes (sinon le jour de Berlin). `waehlen(i)` : la semaine du plan (setWi). */
export default function UhrzeitOffen({ weeks, waehlen, heute = undefined }) {
  const tag = heute || heuteIso();
  const liste = useMemo(() => uhrzeitOffen(weeks, tag), [weeks, tag]);
  const daten = useMemo(() => ({ liste, heute: tag, oeffnen: typeof waehlen === "function" ? (i) => waehlen(i) : null }), [liste, tag, waehlen]);
  if (!liste.length) return null;
  return <ZwillingBefund an rechne={uhrzeitOffenBefund} daten={daten} ueber="Zwilling · Uhrzeit fehlt" anker="zwilling.uhrzeit-offen" />;
}
