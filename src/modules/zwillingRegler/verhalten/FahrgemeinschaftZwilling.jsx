// ============================================================
//  Z1 · F5b (13.12.2026) — FAHRGEMEINSCHAFT à l'écran (clé zwilling:modul_verhalten_1213 ; AUS : rien rendu, rien
//  calculé). Règles : fahrgemeinschaftZwilling.js. L'action ouvre l'onglet « Vorschläge » de l'écran (setSeg).
// ============================================================
import { useMemo } from "react";
import { heuteIso } from "../../../lib/dates.js";
import { modulVerhaltenAn } from "./schalter.js";
import { fahrgemeinschaftBefund } from "./fahrgemeinschaftZwilling.js";
import ZwillingBefund from "./ZwillingBefund.jsx"; import { useLeseFehler } from "../../../lib/leseFehlerHook.js"; import { FAHRGN_KEY } from "../../fahrgemeinschaft/repository.js";

export default function FahrgemeinschaftZwillingPanel({ weeks, fahrgemeinschaften, vorschlaege, probleme = null, setSeg = null, an = undefined, heute = undefined }) {
  const ein = an === undefined ? modulVerhaltenAn() : !!an;
  const daten = useMemo(() => (ein ? { weeks: weeks || [], fahrgemeinschaften: fahrgemeinschaften || [], vorschlaege: vorschlaege || [], probleme, zuSeg: typeof setSeg === "function" ? setSeg : null, heute: heute || heuteIso(), zuVorschlaegen: typeof setSeg === "function" ? () => setSeg("vorschlaege") : null } : null), [ein, weeks, fahrgemeinschaften, vorschlaege, probleme, heute, setSeg]);
  const lf = useLeseFehler(FAHRGN_KEY); if (!daten || (lf && !daten.fahrgemeinschaften.length)) return null;   // A4 (23.12) : nicht gelesen ≠ « alle passen »
  return <ZwillingBefund an rechne={fahrgemeinschaftBefund} daten={daten} ueber="Zwilling · Fahrgemeinschaft" anker="zwilling.fahrgemeinschaft" />;
}
