// Z1 · F5b (13.12.2026) — Monat / Quartal : gemessen und vorhergesagt (heures, aucun montant). Clé zwilling:modul_verhalten_1213 ;
// AUS : null, rien calculé. Les semaines viennent de l'hôte (data.weeks, déjà lues) : aucune lecture neuve.
import { useMemo } from "react";
import { heuteIso } from "../../../lib/dates.js";
import { modulVerhaltenAn } from "./schalter.js";
import { periodeBefund } from "./periodeZwilling.js";
import ZwillingBefund from "./ZwillingBefund.jsx";

function Innen({ weeks, art, oeffnen, heute }) {
  const daten = useMemo(() => ({ weeks: weeks || [], art, oeffnen, heute: heute || heuteIso() }), [weeks, art, oeffnen, heute]);
  return <ZwillingBefund an rechne={periodeBefund} daten={daten} ueber={art === "quartal" ? "Zwilling · Quartal" : "Zwilling · Monat"} anker={`zwilling.${art}`} />;
}

export default function PeriodeZwillingPanel({ weeks, art = "monat", oeffnen = null, heute = null, an = undefined }) {
  const ein = an === undefined ? modulVerhaltenAn() : !!an;
  if (!ein) return null;
  return <Innen weeks={weeks} art={art} oeffnen={oeffnen} heute={heute} />;
}
