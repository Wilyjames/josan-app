// ============================================================
//  Z1 · F5b (13.12.2026) — PROJEKTE et PROJEKTIERUNG à l'écran (clé zwilling:modul_verhalten_1213 ; AUS : rien rendu,
//  rien calculé). Règles : projekteZwilling.js. L'action ouvre le projet par la porte de l'écran (setOffenId).
// ============================================================
import { useMemo } from "react";
import { berlinTag } from "../../../lib/dates.js";
import { modulVerhaltenAn } from "./schalter.js";
import { projekteBefund, projektierungBefund } from "./projekteZwilling.js";
import ZwillingBefund from "./ZwillingBefund.jsx";

export function ProjekteZwillingPanel({ projekte, nachtraege, weeks, kataloge, oeffnen = null, an = undefined, heute = undefined }) {
  const ein = an === undefined ? modulVerhaltenAn() : !!an;
  const daten = useMemo(() => (ein && Array.isArray(projekte) ? { projekte, nachtraege: nachtraege || [], weeks: weeks || [], kataloge: kataloge || {}, heute: heute || berlinTag(new Date()), oeffnen } : null), [ein, projekte, nachtraege, weeks, kataloge, heute, oeffnen]);
  if (!daten) return null;
  return <ZwillingBefund an rechne={projekteBefund} daten={daten} ueber="Zwilling · Projekte" anker="zwilling.projekte" />;
}

export function ProjektierungZwillingPanel({ bedarf, schichten, titel = "", an = undefined }) {
  const ein = an === undefined ? modulVerhaltenAn() : !!an;
  const daten = useMemo(() => (ein ? { bedarf, schichten: schichten || [], titel } : null), [ein, bedarf, schichten, titel]);
  if (!daten) return null;
  return <ZwillingBefund an rechne={projektierungBefund} daten={daten} ueber="Zwilling · Projektierung" anker="zwilling.projektierung" />;
}
