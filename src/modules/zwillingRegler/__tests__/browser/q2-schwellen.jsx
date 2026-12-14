// ============================================================
//  N3 · Q2 RESTE (13.12.2026), point 3 — SCÈNE « Vorgeschlagene Schwellen » (captures). DONNÉES INVENTÉES, aucun réseau.
//  La page du menu « Regler » (ReglerAnsicht) sur l'onglet « Schwellen », sous la VRAIE feuille de l'app.
//  ?dark=1 · ?drole=lohn (sans droit) · ?aus=1 (clé n3:q2_reste_1213 éteinte) · ?auf=1 (« ohne Vorschlag » déplié)
//  Chaque appel d'une porte d'écriture est noté dans window.__schreib (vérifié par le script de captures).
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../../styles.js";
import { setDemo } from "../../../../lib/storage.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import { ReglerAnsicht } from "../../etape7/ReglerSeite.jsx";
import { ziel, rj, s } from "../../../../__tests__/n3-q2-1213/_3-schwellen-welt.js";

const q = new URLSearchParams(location.search);
setDemo(true);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
const karte = { "zwilling:regler_1213": "an", "tagesbericht:design": "an", "zwilling:regler_premium_1213": "an",
  ...(q.get("aus") === "1" ? {} : { "n3:q2_reste_1213": "an" }) };
schalterLeserSetzen(() => karte); _readFromFuerBank(karte);
const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

const LEITUNG = q.get("drole") !== "lohn";
// un second Ablauf : la Frist de l'étape 1 trop courte (9 étapes : petite stichprobe), l'étape 2 sans assez de mesures
const z2 = {
  objektiv: "ablauf_fristgerecht:nachtrag", modell: "nachtrag", name: "Nachtragsprüfung", ist: rj([s(1, 1, 9, 4), s(2, 4, 3, 0)]),
  wochen: [], erreichbar: null, soll: { wert: 90, herkunft: "ausgangswert" },
  parameter: [
    { art: "schritt", element: "nachtrag#1", nr: 1, titel: "Angebot prüfen", frist: { wert: 1, einheit: "werktage", herkunft: "abgeleitet" },
      varianten: [{ wert: 2, rejeu: rj([s(1, 2, 9, 1)]) }, { wert: 3, rejeu: rj([s(1, 3, 9, 0)]) }] },
    { art: "schritt", element: "nachtrag#2", nr: 2, titel: "Kunde informieren", frist: { wert: 4, einheit: "werktage", herkunft: "abgeleitet" },
      varianten: [{ wert: 3, rejeu: rj([s(2, 3, 3, 1)]) }, { wert: 5, rejeu: rj([s(2, 5, 3, 0)]) }] },
  ],
};
const DETAILS = { aufnahme: ziel(), nachtrag: z2 };
const LESEN = { ziele: [{ modell: "aufnahme", name: "Baustellenaufnahme", ist: ziel().ist, soll: 95 }, { modell: "nachtrag", name: "Nachtragsprüfung", ist: z2.ist, soll: null }],
  matrix: [], fristen: [], szenarien: [], verlauf: [], darf_regeln: LEITUNG, darf_autonomie: LEITUNG, tag: "2026-12-13" };
window.__schreib = [];
const notiere = (port) => async (a) => { window.__schreib.push({ port, a }); return port === "fristSetzen" ? { wert: a.wert, einheit: a.einheit, herkunft: "leitung", portee: "firma" } : { objektiv: a.objektiv, wert: a.wert }; };
const porten = {
  lesen: async () => LESEN, ziel: async (m) => DETAILS[m] || { fehler: true, code: "22023" }, autonomieLesen: async () => ({ zeilen: [] }),
  vorschau: async () => ({}), speichern: async () => ({ id: "neu" }), annehmen: async () => ({}), verwerfen: async () => ({}),
  fristSetzen: notiere("fristSetzen"), sollSetzen: notiere("sollSetzen"), autonomieSetzen: notiere("autonomieSetzen"),
};

createRoot(document.getElementById("root")).render(
  <div className="shell"><aside className="side no-print" aria-label="Menü (Attrappe)" /><main className="main"><div className="content">
    <ReglerAnsicht porten={porten} start={LESEN} tabStart="schwellen" />
  </div></main></div>,
);
if (q.get("auf") === "1") setTimeout(() => { const b = document.querySelector('[data-anker="zwilling.regler.schwellen.ohne"] .zpl-auf'); if (b) b.click(); }, 400);
