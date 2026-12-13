// ============================================================
//  Z1 · N3 (13.12.2026) — SCÈNE « Verlauf dans le fil de l'objet » (ligne 339, part 1 ; captures). DONNÉES INVENTÉES, aucun réseau.
//  La VRAIE bande du Zwilling (ZwillingModulBand, C16) sous la VRAIE feuille de l'app ; le Verlauf lu est posé d'avance.
//  ?dark=1   ?an=0 (clé n3:q2_reste_1213 éteinte : le fil d'hier)
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../../styles.js";
import { setDemo } from "../../../../lib/storage.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import ZwillingModulBand from "../../etape5/ZwillingModulBand.jsx";
import { planSchichten } from "../../conceptReste/plan.js";
import { _conceptPlanSetzen } from "../../conceptReste/laden.js";
import { WEEKS, LN_STATE, DURCH_STATE, FAELLE, FAKTEN, JETZT } from "../fixtures/conceptReste.js";
import { zustandSetzen } from "../../../zwillingZustand/zustand.js";
import { setDurchfuehrung } from "../../../../lib/woche.js";
import { _verlaufSpurSetzen, _verlaufSpurLeserFuerBank } from "../../q2rest/objektVerlauf.js";

const q = new URLSearchParams(location.search);
setDemo(true);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
const karte = { "zwilling:stundenkette_1213": "an", "zwilling:profil_regelkreis_1213": "an", "zwilling:modul_band_1213": "an", "zwilling:regler_1213": "an",
  "zwilling:concept_reste_1213": "an", ...(q.get("an") === "0" ? {} : { "n3:q2_reste_1213": "an" }) };
schalterLeserSetzen(() => karte); _readFromFuerBank(karte);
const s = document.createElement("style"); s.textContent = css; document.head.appendChild(s);
_conceptPlanSetzen({ weeks: WEEKS, lnState: LN_STATE, durchState: DURCH_STATE, schichten: planSchichten(WEEKS, { lnState: LN_STATE, durchState: DURCH_STATE }) });
zustandSetzen(FAKTEN); setDurchfuehrung(DURCH_STATE);
const SID = { weekTag: "KW51-erf", bi: 1, d: 1 };   // la Schicht de l'Einweisung manquante (Baustelle Süd, mardi)
const A = "Disponent (erfunden)";
const VERLAUF = {
  planung: [
    { domaene: "planung", aktion: "schicht_zugewiesen", ref: SID, akteur: A, ts: "2026-12-12T09:15:00Z" },
    { domaene: "planung", aktion: "plan_kasten_uebernommen", ref: SID, akteur: A, ts: "2026-12-10T14:05:00Z" },
    { domaene: "planung", aktion: "abwesenheit_eingetragen", ref: SID, akteur: A, ts: "2026-12-12T11:00:00Z" },
  ],
  durchfuehrung: [{ domaene: "durchfuehrung", aktion: "durchgefuehrt", ref: { tag: "KW51-erf", bi: 1, d: 1 }, akteur: A, ts: "2026-12-12T16:40:00Z" }],
  ln: [{ domaene: "ln", aktion: "ln_abgelehnt", ref: "KW51-erf|1|1", akteur: A, ts: "2026-12-11T13:00:00Z" }],
};
_verlaufSpurSetzen(VERLAUF); _verlaufSpurLeserFuerBank(async (d) => VERLAUF[d] || []);   // la lecture du journal, inventée
const go = (view) => { window.__go = (window.__go || []).concat(view); };
createRoot(document.getElementById("root")).render(
  <div className="shell"><aside className="side no-print" /><main className="main"><div className="content">
    <ZwillingModulBand view="plan" drole="chefin" an faelle={FAELLE.map((f) => ({ ...f, ziel: "plan" }))} jetzt={JETZT} listeOffen go={go} />
  </div></main></div>,
);
