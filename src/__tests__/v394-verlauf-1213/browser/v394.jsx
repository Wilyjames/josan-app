// ============================================================
//  Z1 · V394 (13.12.2026) — SCÈNE du banc navigateur v394-verlauf-ehrlich-1213-browser : les VRAIS écrans « Einstellung testen »,
//  « Steuerung des Netzes » (Verlauf de 1 semaine, ?fall=kein|eine|voll) et le Tracker Projekte (Los à 2 LN payés), sous la
//  VRAIE feuille de l'app. DONNÉES INVENTÉES, aucun réseau. ?an=1 : clé zwilling:verlauf_ehrlich_1213 « an » · ?dark=1.
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../styles.js";
import { setDemo } from "../../../lib/storage.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { STANDARD } from "../../../lib/zwilling/reglerSimulation.js";
import NetzRegelTest from "../../../modules/tagesbericht/components/NetzRegelTest.jsx";
import NetzSteuerung from "../../../modules/tagesbericht/components/NetzSteuerung.jsx";
import TrackerLos from "../../../modules/projekte/components/TrackerLos.jsx";
import TrackerAlarm from "../../../modules/projekte/components/TrackerAlarm.jsx";
import { projektTracker } from "../../../modules/projekte/tracker.js";
import { PARAM, projekt, REGISTER, LOS } from "../../t51-w2calc-1112/_welt.js";

const q = new URLSearchParams(location.search);
const an = q.get("an") === "1";
const fall = q.get("fall") || "eine";
setDemo(true);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
const karte = { "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an", "zwilling:steuerung_1201": "an", "zwilling:rejeu_reglage_1203": "an",
  "projekte:tracker": "an", ...(an ? { "zwilling:verlauf_ehrlich_1213": "an" } : {}) };
schalterLeserSetzen(() => karte); _readFromFuerBank(karte);
const s = document.createElement("style"); s.textContent = css; document.head.appendChild(s);

const F = [{ id: "einsatzleitung", name: "Einsatzleitung" }, { id: "verwaltung", name: "Verwaltung" }];
const M = [{ id: "baustelle", name: "Baustelle", version: 3, schritte: [{ nr: 1, funktion_id: "einsatzleitung", titel: "Absicherung prüfen", frist_werktage: 2 },
  { nr: 2, funktion_id: "verwaltung", titel: "Melden", frist_werktage: 1 }] }];
const uhr = { kein: null, eine: { an_seit: "2026-12-04T07:00:00Z", echt_seit: null }, voll: { an_seit: "2026-10-01T07:00:00Z", echt_seit: null } }[fall];
const verlauf = { format: 2, stichtag: "2026-12-13", von: "2026-11-15", tage: 28, schalter: { stufen_an: true, testmodus: false },
  einstellungen: { version: 2, werte: { ...STANDARD } }, stufen: [], uhr,
  ablaeufe: M.map((m) => ({ id: m.id, schritte: m.schritte.map((x) => ({ nr: x.nr, funktion_id: x.funktion_id, frist_werktage: x.frist_werktage })) })),
  schutz: { "ablauf:baustelle": null, "schritt:baustelle#1": null, "schritt:baustelle#2": null }, stand: "0123456789abcdef0123456789abcdef", feiertage: [],
  funktionen: F.map((f) => ({ id: f.id, ohne_traeger: [], ohne_vertretung: [] })), gf_anzahl: 1, vorschlaege: [], aktionen: [], dossiers: [], vorgaenge: [] };
const VERS = { liste: [], ablaeufe: M.map((m) => ({ id: m.id, version: m.version })) };
const repo = { verlauf: async () => verlauf, versionen: async () => ({ version: 2, liste: [] }), simulationMelden: async () => ({ simulation_id: "s", version: 2 }),
  anwenden: async () => ({ version: 3 }), zurueck: async () => ({ version: 3 }) };
const T = projektTracker(projekt(), { register: REGISTER, param: PARAM, heute: "2026-12-31" });
const P = projekt();

createRoot(document.getElementById("root")).render(
  <div className="shell">
    <main className="content" style={{ gridColumn: "1 / -1" }}>
      <div className="tb-modul" data-design="ja" data-szene="netz">
        <NetzRegelTest modelle={M} funktionen={F} start={{ verlauf, versionen: VERS }} />
        <NetzSteuerung modelle={M} funktionen={F} repo={repo} start={verlauf} startVersionen={{ version: 2, liste: [] }} startOffen schutzListe={false} />
      </div>
      <section data-szene="projekte">
        <TrackerLos los={P.lose[0]} t={T.lose[0]} param={PARAM} />
        <TrackerAlarm projekt={P} daten={{ reg: REGISTER }} heute="2026-12-31" an />
      </section>
    </main>
  </div>,
);
