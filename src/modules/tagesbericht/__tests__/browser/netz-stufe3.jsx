// ============================================================
//  NETZ · SCÈNE DU BANC NAVIGATEUR « Alles auf Stufe 3 außer Lohn und Geld » (netz-paie-schritt-1204-browser.test.js ; M10, 04.12,
//  lot T14). La VRAIE Steuerung (ouverte, verlauf inventé ; clé client AN) qui monte le VRAI bloc NetzStufe3Teil (replié ; le banc
//  l'ouvre) sur une proposition INVENTÉE aux libellés et ids les plus longs (chaque raison : Lohn, Geld, Unterschrift, nicht
//  umkehrbar, extra), sous la VRAIE feuille de l'app ; aucun réseau (client et dépôt du banc).
//   ?dark=1     html[data-theme=dark]
//   ?aktiv=1    une décision en vigueur (Zurücksetzen)
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../../styles.js";
import NetzSteuerung from "../../components/NetzSteuerung.jsx";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { _bancStufe3ClientSetzen } from "../../netzStufe3.js";
import { STANDARD } from "../../../../lib/zwilling/reglerSimulation.js";

const q = new URLSearchParams(location.search);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
window.__rufe = [];
const LANG = "qualitaet_baustelle_mit_einem_sehr_langen_kennzeichen_und_noch_mehr_zeichen";
const M = [{ id: LANG, name: "Qualitätsprüfung und Ecota-Nachweis mit Nachhaltigkeitsbewertung und Ergebnisdokumentationsverantwortlichkeitsübergabe" },
  { id: "austritt", name: "Austritt" }, { id: "strafzettel", name: "Strafzettel" }];
const GRUENDE = ["lohn", "geld", "unterschrift", "irreversibel", "extra"];
const aktiv = q.get("aktiv") === "1";
const P = { an: true, version: 12, stufe_max: 3, stufen_an: true, alles: true, geld_stufe1: true,
  zeilen: [{ art: "schritt", element: `${LANG}#1`, aktion: "alle", stufe: 3 }, { art: "schritt", element: "austritt#7", aktion: "alle", stufe: 1 }],
  anzahl: { schritte: 271, auf_3: 138, steigen: aktiv ? 0 : 17, schon_3: 121, sinken: aktiv ? 0 : 17, auf_1: 17, bleiben: 133, lohn: 39, geld: 77, unterschrift: 7,
    irreversibel: 2, extra: 8, neu: 0, schutz: 0, aus: 0, ablaeufe: 61, ablaeufe_ganz_3: 23, ablaeufe_teil_3: 20, ablaeufe_ohne_3: 18 },
  bleiben: [...GRUENDE.flatMap((g, i) => [1, 2, 3, 4, 5, 6, 7, 8].map((nr) => ({ ablauf_id: i % 2 ? LANG : "austritt", nr, grund: g }))),
    { ablauf_id: "strafzettel", nr: 5, grund: "lohn" }],
  steigen: [], aktiv: aktiv ? { version: 9, vorher_version: 8, schritte: 138, deckel1: 17, angewendet_am: "2026-12-04T10:00:00Z" } : null, versionen: [] };
const VERLAUF = { format: 2, stichtag: "2026-12-03", von: "2026-11-05", tage: 28, schalter: { stufen_an: true, testmodus: false },
  einstellungen: { version: 12, werte: { ...STANDARD, stufe_max: 3 } }, stufen: [], ablaeufe: [], stand: "0".repeat(32), schutz: {}, feiertage: [], funktionen: [],
  gf_anzahl: 1, vorschlaege: [], aktionen: [], dossiers: [], vorgaenge: [] };
const ANTWORT = { netz_stufe3_vorschlag: P, netz_stufe3_uebernehmen: { version: 13 }, netz_stufe3_zurueck: { version: 14 } };
_bancStufe3ClientSetzen({ rpc: async (name) => { window.__rufe.push(name); return { data: ANTWORT[name] ?? null, error: null }; } });
schalterLeserSetzen(() => ({ "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an", "netz:stufe3_vorschlag_1204": "an" }));
const repo = { simulationMelden: async () => { window.__rufe.push("netz_steuerung_simulation_melden"); return { simulation_id: "11111111-1111-4111-8111-111111111111" }; },
  versionen: async () => ({ version: 12, liste: [] }), anwenden: async () => ({}), zurueck: async () => ({}) };

const s = document.createElement("style");
s.textContent = css;
document.head.appendChild(s);
createRoot(document.getElementById("root")).render(
  <main className="content">
    <div className="tb-modul" data-design="ja">
      <section className="tb-ablauf" data-anker="tagesbericht.netz">{/* le conteneur de l'app (NetzVorschlaege) */}
        <NetzSteuerung modelle={M} funktionen={[]} repo={repo} start={VERLAUF} startVersionen={{ version: 12, liste: [] }} startOffen schutzListe={false} />
      </section>
    </div>
  </main>
);
