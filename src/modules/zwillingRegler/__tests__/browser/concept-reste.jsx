// ============================================================
//  Z1 · C16 + C-reste (13.12.2026) — SCÈNE « Rest des Konzepts » (captures). DONNÉES INVENTÉES (fixtures), aucun réseau.
//  Les VRAIES vues sous la VRAIE feuille de l'app, dans la coque, clé zwilling:concept_reste_1213 allumée.
//  ?t=band | kette | premium | regelkreis | regler | netz   ?dark=1   ?an=0 (clé éteinte : la vue d'hier)
//  t=beobachter : Q6 l.168, l'observateur sur des Schichten inventées (une estimation, une borne basse) ; ?q6=1 : le bloc
//  dans la bande (t=kette) et la colonne premium (t=premium).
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
import { schichtLvLeserSetzen } from "../../q3/SchichtLv.jsx";
import { BeobachterBlock } from "../../q6/Beobachter.jsx";

const q = new URLSearchParams(location.search);
setDemo(true);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
const karte = { "zwilling:stundenkette_1213": "an", "zwilling:profil_regelkreis_1213": "an", "zwilling:modul_band_1213": "an", "zwilling:regler_1213": "an",
  ...(q.get("an") === "0" ? {} : { "zwilling:concept_reste_1213": "an" }),
  ...(q.get("q3") === "1" ? { "zwilling:q3_konzept_1213": "an" } : {}),
  ...(q.get("q6") === "1" || q.get("t") === "beobachter" ? { "zwilling:q6_konzept_1213": "an" } : {}),   // Q6 l.168 : l'observateur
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
// Q3 · 167 (?q3=1) : Kunde InfraGO (erfunden) sur la Baustelle Nord — sauf le vendredi (Kunde absent : « Kunde ohne LN-Vorlage ») ;
// Person B en Sipo (100 → A → 01.02.0010, dans le LV) ; Person A en Sakra (150 → C → 01.01.0010, hors du LV du Los).
const W3 = q.get("q3") === "1" ? WEEKS.map((w) => ({ ...w, blocks: w.blocks.map((b) => (b.titles[0] !== "Baustelle Nord (erfunden)" ? b : {
  ...b, days: b.days.map((d, i) => ({ ...d, kunde: i === 4 ? "" : "InfraGO (erfunden)" })),
  pers: b.pers.map((p, pi) => ({ perDay: Object.fromEntries(Object.entries(p.perDay).map(([k, v]) => [k, { ...v, funktion: pi === 1 ? "100" : v.funktion }])) })) })) })) : WEEKS;
schichtLvLeserSetzen(() => (q.get("lv") === "0" ? { projekte: null, sd: null } : { sd: {}, projekte: [{ id: "p-n", titel: "Projekt Nord (erfunden)", baustellen: ["Baustelle Nord (erfunden)"],
  lose: [{ id: "l-1", projektNr: "4711-01", positionen: [{ nr: "01.02.0010." }, { nr: "01.02.0020." }] }] }] }));
const daten = { weeks: W3, lnState: LN_STATE, soll: { soll: [], darf_regeln: true }, stand: "2026-12-13T07:40:00.000Z" };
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
  if (t === "beobachter") {
    const jetzt = Date.parse("2026-12-13T12:00:00.000Z");
    const sch = (i, alterH, o = {}) => { const ende = new Date(jetzt - alterH * 3600000).toISOString();
      return { id: `b${i}`, ende, stunden: 8, geplant: true, bestaetigt: true, weekTag: "2026-12-07", block: i, tag: 0, durchgefuehrt: !!o.durch,
        durchTs: o.durch ? new Date(Date.parse(ende) + 3 * 3600000).toISOString() : null, ln: o.ln ? { st: "eingegangen", ts: new Date(Date.parse(ende) + 30 * 3600000).toISOString() } : null }; };
    const liste = [...Array.from({ length: 30 }, (_, i) => sch(i, 120 + i, { durch: i !== 3, ln: i % 7 !== 0 })), sch(40, 2), sch(41, 1), sch(42, 20, { durch: true }), sch(43, 26, { durch: true })];
    return <div className="tb-modul" data-design="ja" style={{ padding: 16, display: "grid", gap: 16 }}>
      <BeobachterBlock schichten={liste} jetzt={new Date(jetzt)} gelesen={{ durch: true, ln: true }} />
      <BeobachterBlock schichten={liste.slice(0, 12)} jetzt={new Date(jetzt)} gelesen={{ durch: false, ln: true }} />
    </div>;
  }
  if (t === "regelkreis") return <ProfilRegelkreis drole="einsatzleiter" kompass={{ gelesen: true, aufgaben: FAELLE, stumm: [{ regel: "schicht_unbestaetigt" }] }} onGehZu={() => {}} />;
  if (t === "regler") return <ReglerPanel porten={{}} seite tabStart="uebersicht" start={{ ziele: [], fristen: [], szenarien: [], verlauf: [], darf_regeln: true, darf_autonomie: true,
    matrix: MATRIX.map(([profil, konten, vertretung, zeilen]) => ({ profil, konten, abwesend: false, vertretung, fristen: 0, zeilen, stufen: { 1: zeilen - 10, 2: 10 } })) }} />;
  return null;
}
createRoot(document.getElementById("root")).render(
  <div className="shell"><aside className="side no-print" /><main className="main"><div className="content"><Szene /></div></main></div>,
);
