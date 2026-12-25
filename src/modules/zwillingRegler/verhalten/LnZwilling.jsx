// ============================================================
//  Z1 · F5b (13.12.2026) — LN-MANAGEMENT et LN-POSTFACH à l'écran (clé zwilling:modul_verhalten_1213 ; AUS : rien
//  rendu, rien calculé). Règles : lnZwilling.js. Le geste de relance est celui de l'écran (mgmt.anmahnen).
// ============================================================
import { useMemo } from "react";
import { heuteIso } from "../../../lib/dates.js";
import { lnManagementListe } from "../../ln/management.js"; import { useLnDokumente } from "../../ln/useLnDokumente1225.js";
import { modulVerhaltenAn } from "./schalter.js";
import { lnBefund } from "./lnZwilling.js"; import { lnJeBaustelle, lnJeBaustelleAn } from "./lnJeBaustelle1223.js"; import "./lnJeBaustelle1223.css";
import ZwillingBefund from "./ZwillingBefund.jsx"; import { useLeseFehler } from "../../../lib/leseFehlerHook.js"; import { LN_DOSSIER_KEY } from "../../ln/dossierRepository.js";

/** 23.12. : die LN nicht gelesen → kein Tag hat einen, und « 137 LN noch nicht da » wäre eine erfundene Mahnliste. Schon Gelesenes bleibt. */
const lnFehlen = (f, liste) => !!f && !liste.some((e) => e && e.rec);

const ueberLn = "Zwilling · Leistungsnachweise";
const ueberPf = "Zwilling · Erwartete Leistungsnachweise";

/** LN-Management : la semaine (`mgmt.liste`) et toutes les semaines (`mgmt.alleWochenListe`) pour les délais. */
export function LnZwillingPanel({ mgmt, darf = true, an = undefined, heute = undefined }) {
  const ein = an === undefined ? modulVerhaltenAn() : !!an;
  const daten = useMemo(() => (ein && mgmt ? { liste: mgmt.liste || [], alle: mgmt.alleWochenListe || mgmt.liste || [], heute: heute || heuteIso(), anmahnen: typeof mgmt.anmahnen === "function" ? () => mgmt.anmahnen() : null, darf } : null), [ein, mgmt, darf, heute]);
  const lf = useLeseFehler(LN_DOSSIER_KEY); if (!daten || lnFehlen(lf, daten.alle)) return null;
  return <ZwillingBefund an rechne={lnBefund} daten={daten} ueber={ueberLn} anker="zwilling.ln" />;
}

const rechnePf = (d) => { const b = lnBefund({ ...d, postfach: true }); return lnJeBaustelleAn() ? lnJeBaustelle(b, { oeffnen: d.oeffnen }) : b; };   // A5 (23.12, clé ln:postfach_je_baustelle_1223) : une ligne par Baustelle
/** LN-Postfach : les six dernières semaines du plan (les LN attendus), toutes semaines pour les délais. */
export function LnPostfachPanel({ data, lnState, an = undefined, heute = undefined, oeffnen = null }) {
  const ein = an === undefined ? modulVerhaltenAn() : !!an, dokumente = useLnDokumente(ein);
  const daten = useMemo(() => {
    if (!ein || !data) return null;
    const h = heute || heuteIso();
    const weeks = Array.isArray(data.weeks) ? data.weeks : [];
    const sd = data.stammdaten || null;
    const alle = weeks.flatMap((w) => { try { return lnManagementListe(w, lnState || {}, sd, dokumente); } catch { return []; } });
    const grenze = Date.parse(`${h}T00:00:00Z`) - 42 * 86400000;
    const liste = alle.filter((e) => e && e.dd instanceof Date && e.dd.getTime() >= grenze);
    return { liste, alle, heute: h, oeffnen };
  }, [ein, data, lnState, dokumente, heute, oeffnen]);
  const lf = useLeseFehler(LN_DOSSIER_KEY); if (!daten || lnFehlen(lf, daten.alle)) return null;
  return <ZwillingBefund an rechne={rechnePf} daten={daten} ueber={ueberPf} anker="zwilling.ln-postfach" />;
}
