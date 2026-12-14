// ============================================================
//  Z1 · F5b (13.12.2026) — FAHRGEMEINSCHAFT à l'écran (clé zwilling:modul_verhalten_1213 ; AUS : rien rendu, rien
//  calculé). Règles : fahrgemeinschaftZwilling.js. L'action ouvre l'onglet « Vorschläge » de l'écran (setSeg).
// ============================================================
import { useMemo } from "react";
import { heuteIso } from "../../../lib/dates.js";
import { modulVerhaltenAn } from "./schalter.js";
import { fahrgemeinschaftBefund } from "./fahrgemeinschaftZwilling.js";
import ZwillingBefund from "./ZwillingBefund.jsx";

export default function FahrgemeinschaftZwillingPanel({ weeks, fahrgemeinschaften, vorschlaege, setSeg = null, an = undefined, heute = undefined }) {
  const ein = an === undefined ? modulVerhaltenAn() : !!an;
  const daten = useMemo(() => (ein ? { weeks: weeks || [], fahrgemeinschaften: fahrgemeinschaften || [], vorschlaege: vorschlaege || [], heute: heute || heuteIso(), zuVorschlaegen: typeof setSeg === "function" ? () => setSeg("vorschlaege") : null } : null), [ein, weeks, fahrgemeinschaften, vorschlaege, heute, setSeg]);
  if (!daten) return null;
  return <ZwillingBefund an rechne={fahrgemeinschaftBefund} daten={daten} ueber="Zwilling · Fahrgemeinschaft" anker="zwilling.fahrgemeinschaft" />;
}
