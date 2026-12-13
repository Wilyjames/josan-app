// ============================================================
//  Z1 · C16 + C-reste (13.12.2026) — SCÈNE « Rest des Konzepts » (captures). DONNÉES INVENTÉES (fixtures), aucun réseau.
//  Les VRAIES vues sous la VRAIE feuille de l'app, dans la coque, clé zwilling:concept_reste_1213 allumée.
//  ?t=band | kette | premium | regelkreis | regler | netz   ?dark=1   ?an=0 (clé éteinte : la vue d'hier)
//  t=premium : la vue premium (zwilling:kette_premium_1213 + fix:stundenkette_wahrheit_1213) sur le monde de HF1 (inventé).
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../../styles.js";
import { setDemo } from "../../../../lib/storage.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import ZwillingModulBand from "../../etape5/ZwillingModulBand.jsx";
import { StundenKetteAnsicht } from "../../components/StundenKette.jsx";
import ProfilRegelkreis from "../../etape4/ProfilRegelkreis.jsx";
import { ReglerPanel } from "../../etape7/ReglerSeite.jsx";
import KetteReste from "../../conceptReste/KetteReste.jsx";
import { sollJeGlieder } from "../../components/StundenKette.jsx";
import { planSchichten } from "../../conceptReste/plan.js";
import { _conceptPlanSetzen } from "../../conceptReste/laden.js";
import { WEEKS, LN_STATE, DURCH_STATE, FAELLE, FAKTEN, JETZT, HEUTE } from "../fixtures/conceptReste.js";
import { zustandSetzen } from "../../../zwillingZustand/zustand.js";
import { setDurchfuehrung, setBestaetigungsTor } from "../../../../lib/woche.js";
import * as HW from "../hotfix-kette-1213.welt.js";
import { _titulareSetzen } from "../../conceptReste/reglerReste.js";
import { Dossier } from "../../conceptReste/ReglerReste.jsx";

const q = new URLSearchParams(location.search);
setDemo(true);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
const karte = { "zwilling:stundenkette_1213": "an", "zwilling:profil_regelkreis_1213": "an", "zwilling:modul_band_1213": "an", "zwilling:regler_1213": "an",
  ...(q.get("an") === "0" ? {} : { "zwilling:concept_reste_1213": "an" }),
  ...(q.get("t") === "premium" ? { "zwilling:kette_premium_1213": "an", ...(q.get("wahr") === "0" ? {} : { "fix:stundenkette_wahrheit_1213": "an" }) } : {}) };
schalterLeserSetzen(() => karte); _readFromFuerBank(karte);
const s = document.createElement("style"); s.textContent = css; document.head.appendChild(s);
_conceptPlanSetzen({ weeks: WEEKS, lnState: LN_STATE, durchState: DURCH_STATE, schichten: planSchichten(WEEKS, { lnState: LN_STATE, durchState: DURCH_STATE }) });

zustandSetzen(FAKTEN); setDurchfuehrung(DURCH_STATE);   // le magasin des constats, tel que l'app le charge   // la file du serveur, telle que la coque la tient (inventée)
const t = q.get("t") || "band";
const MATRIX = [["lnb", 2, "teamleiter", 111], ["einsatzleiter", 3, "chefin", 264], ["lohn", 0, null, 190], ["projektmanager", 1, "chefin", 142], ["qm", 1, "verwaltung", 88],
  ["fuhrpark", 1, "einsatzleiter", 73], ["verwaltung", 2, "qm", 120], ["material", 1, "fuhrpark", 61]];
_titulareSetzen([["lnb", ["Konto A (erfunden)"], ["Konto B (erfunden)"]], ["einsatzleiter", ["Konto C (erfunden)", "Konto D (erfunden)", "Konto E (erfunden)"], []], ["lohn", [], []],
  ["projektmanager", ["Konto F (erfunden)"], []], ["qm", [], ["Konto G (erfunden)"]], ["fuhrpark", ["Konto H (erfunden)"], []], ["verwaltung", ["Konto I (erfunden)", "Konto J (erfunden)"], []], ["material", ["Konto K (erfunden)"], []]]
  .map(([profil, da, weg]) => ({ profil, titulare: [...da.map((name) => ({ name, abwesend: false })), ...weg.map((name) => ({ name, abwesend: true }))] })));
if (t === "premium") { setBestaetigungsTor(HW.bestaetigungsTor()); setDurchfuehrung({}); }
const daten = { weeks: WEEKS, lnState: LN_STATE, soll: { soll: [], darf_regeln: true }, stand: "2026-12-13T07:40:00.000Z" };
function Szene() {
  if (t === "band") return <ZwillingModulBand view="plan" drole="chefin" an faelle={FAELLE.map((f) => ({ ...f, ziel: "plan" }))} jetzt={JETZT} listeOffen go={() => {}} />;
  if (t === "kette") return <>
    <StundenKetteAnsicht daten={daten} faelle={FAELLE} heute={HEUTE} jetzt={new Date(JETZT)} darf setzen={async () => ({})} durchState={DURCH_STATE} onGehZu={() => {}} />
    <div className="tb-modul zsk" data-design="ja" style={{ marginTop: 16 }}><KetteReste daten={daten} faelle={FAELLE} heute={HEUTE} jetzt={new Date(JETZT)} offen={4} soll={sollJeGlieder([])} durchState={DURCH_STATE} projektStart="Baustelle Nord (erfunden)" onGehZu={() => {}} /></div>
  </>;
  if (t === "premium") return <StundenKetteAnsicht daten={{ weeks: HW.wochen(), lnState: HW.lnState(), soll: { soll: [], darf_regeln: true }, stand: HW.JETZT, ...HW.erfasst(), zukunft: HW.zukunft() }}
    faelle={HW.faelle()} heute={HW.HEUTE} jetzt={new Date(HW.JETZT)} darf setzen={async () => ({})} onGehZu={() => {}} />;
  if (t === "dossier") return <div className="tb-modul" data-design="ja" style={{ padding: 24 }}><Dossier start={{ eintraege: [
    { quelle: "kette", art: "soll", ziel: "glied:3", vorher: { wert: 0.97, art: "bestaetigt", aktiv: true }, nachher: { geste: "ersetzen", wert: 0.93, einheit: "anteil" }, von_profil: "chefin", am: "2026-12-13T08:00:00Z" },
    { quelle: "regler", art: "frist", ziel: "ln:pruefen", vorher: { wert: 5, einheit: "werktage" }, nachher: { wert: 3, einheit: "werktage" }, grund: "Regler · Fristen", von_profil: "master", am: "2026-12-12T15:00:00Z" },
    { quelle: "regler", art: "autonomie", ziel: "75626bf8d8", vorher: { stufe: 1 }, nachher: { stufe: 2 }, grund: "Zehn Mal ohne Korrektur", von_profil: "chefin", am: "2026-12-12T09:10:00Z" },
    { quelle: "kette", art: "soll", ziel: "glied:5", vorher: { wert: 0.95, art: "ersetzt", aktiv: true }, nachher: { geste: "zuruecksetzen", wert: null, einheit: null }, von_profil: "chefin", am: "2026-12-11T10:00:00Z" },
    { quelle: "regler", art: "szenario", ziel: "s-1", vorher: null, nachher: { titel: "Abwesend: LN-Management" }, von_profil: "chefin", am: "2026-12-10T16:40:00Z" },
  ] }} /></div>;
  if (t === "regelkreis") return <ProfilRegelkreis drole="einsatzleiter" kompass={{ gelesen: true, aufgaben: FAELLE, stumm: [{ regel: "schicht_unbestaetigt" }] }} onGehZu={() => {}} />;
  if (t === "regler") return <ReglerPanel porten={{}} seite tabStart="uebersicht" start={{ ziele: [], fristen: [], szenarien: [], verlauf: [], darf_regeln: true, darf_autonomie: true,
    matrix: MATRIX.map(([profil, konten, vertretung, zeilen]) => ({ profil, konten, abwesend: false, vertretung, fristen: 0, zeilen, stufen: { 1: zeilen - 10, 2: 10 } })) }} />;
  return null;
}
createRoot(document.getElementById("root")).render(
  <div className="shell"><aside className="side no-print" /><main className="main"><div className="content"><Szene /></div></main></div>,
);
