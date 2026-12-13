// ============================================================
//  Z1 · F5b (13.12.2026) — MITTEILUNGEN à l'écran (clé zwilling:modul_verhalten_1213 ; AUS : rien rendu, rien calculé).
//  Règles : msgsZwilling.js. Aucune lecture : messages, registre et plan arrivent de l'écran, avec SA règle de
//  visibilité. Le geste ouvre le fil par les états de l'écran (le geste d'hier).
// ============================================================
import { useMemo, useState } from "react";
import { heuteIso } from "../../../lib/dates.js";
import { modulVerhaltenAn } from "./schalter.js";
import { msgsBefund } from "./msgsZwilling.js";
import ZwillingBefund from "./ZwillingBefund.jsx";

export default function MsgsZwillingPanel({ msgs, mitarbeiter, weeks, sichtbar, oeffnen = null, an = undefined, heute = undefined, jetzt = undefined }) {
  const ein = an === undefined ? modulVerhaltenAn() : !!an;
  const [offen] = useState(() => Date.now());   // l'instant de l'ouverture : le rendu reste pur
  const daten = useMemo(() => (ein && Array.isArray(msgs) ? { msgs, mitarbeiter, weeks, sichtbar: typeof sichtbar === "function" ? sichtbar : () => true, oeffnen, heute: heute || heuteIso(), jetzt: jetzt ?? offen } : null), [ein, msgs, mitarbeiter, weeks, oeffnen, heute, jetzt, offen]);   // eslint-disable-line react-hooks/exhaustive-deps
  if (!daten) return null;
  return <ZwillingBefund an rechne={msgsBefund} daten={daten} ueber="Zwilling · Offene Anfragen" anker="zwilling.msgs" />;
}
