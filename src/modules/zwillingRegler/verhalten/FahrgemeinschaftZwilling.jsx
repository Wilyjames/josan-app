// ============================================================
//  Z1 · F5b (13.12.2026) — FAHRGEMEINSCHAFT à l'écran (clé zwilling:modul_verhalten_1213 ; AUS : rien rendu, rien
//  calculé). Règles : fahrgemeinschaftZwilling.js. L'action ouvre l'onglet « Vorschläge » de l'écran (setSeg).
// ============================================================
import { useMemo } from "react";
import { heuteIso } from "../../../lib/dates.js";
import { modulVerhaltenAn } from "./schalter.js";
import { useAusSpeicher } from "./ausSpeicher1223.js"; import { infoAn } from "./ressourcenInfo1223.js"; import { fahrgemeinschaftBefund } from "./fahrgemeinschaftZwilling.js";
import ZwillingBefund from "./ZwillingBefund.jsx"; import { useLeseFehler } from "../../../lib/leseFehlerHook.js"; import { planZeitraumUngelesen } from "../../../lib/planUngelesen.js"; import { usePlanUngelesen } from "../../../lib/planUngelesenHook.js"; import { FAHRGN_KEY } from "../../fahrgemeinschaft/repository.js"; import { handfahrtenHeuteAn } from "../../fahrgemeinschaft/handfahrtenHeute1223.js";

export default function FahrgemeinschaftZwillingPanel({ weeks, fahrgemeinschaften, vorschlaege, setSeg = null, an = undefined, heute = undefined }) {
  const ein = an === undefined ? modulVerhaltenAn() : !!an;
  const probleme = useAusSpeicher(["fahrgemeinschaft", "probleme"], ein && infoAn());   // ressourcen:info_1223 : la raison déjà connue
  const fpk = useAusSpeicher(["fuhrpark", "uebersicht"], ein), fahrzeuge = fpk ? fpk.fahrzeuge : null;   // A4 23.12 : le TÜV de la voiture, déjà lu par l'écran (null : pas lu, et la carte le dit)
  const handfahrten = useAusSpeicher(["fahrgemeinschaft"], ein && handfahrtenHeuteAn());   // les Fahrten saisies, déjà lues par l'écran
  const daten = useMemo(() => (ein ? { weeks: weeks || [], fahrgemeinschaften: fahrgemeinschaften || [], vorschlaege: vorschlaege || [], probleme, fahrzeuge, handfahrten, zuSeg: typeof setSeg === "function" ? setSeg : null, heute: heute || heuteIso(), zuVorschlaegen: typeof setSeg === "function" ? () => setSeg("vorschlaege") : null } : null), [ein, weeks, fahrgemeinschaften, vorschlaege, probleme, fahrzeuge, handfahrten, heute, setSeg]);
  usePlanUngelesen(); const lf = useLeseFehler(FAHRGN_KEY); if (daten && planZeitraumUngelesen(weeks, new Date(`${daten.heute}T12:00:00`), new Date(Date.parse(`${daten.heute}T12:00:00`) + 13 * 864e5))) return null;   /* A4 23.12 : une semaine non lue ≠ « nicht mehr eingeplant » ; le bandeau du plan le dit */ if (!daten || (lf && !daten.fahrgemeinschaften.length)) return null;   // A4 (23.12) : nicht gelesen ≠ « alle passen »
  return <ZwillingBefund an rechne={fahrgemeinschaftBefund} daten={daten} ueber="Zwilling · Fahrgemeinschaft" anker="zwilling.fahrgemeinschaft" />;
}
