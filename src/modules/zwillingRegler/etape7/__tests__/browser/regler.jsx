// ============================================================
//  Z1 · ÉTAPE 7 (13.12.2026) — SCÈNE « Regler & Simulation » (captures). DONNÉES INVENTÉES, aucun réseau.
//  ?s=karte (Mein Zwilling + la carte) | ziele | ziel | ziel-sim | szenarien | autonomie | uebersicht | verlauf
//  ?dark=1 · ?drole=lohn (sans droits de réglage) · ?an=0 (clé éteinte : l'écran d'hier)
//  ?kette=1 : les objectifs de la chaîne de l'heure (clé de l'étape 3) · ?s=seite : la page du menu « Regler »
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../../../styles.js";
import { setDemo } from "../../../../../lib/storage.js";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../../../../data/backendFlag.js";
import MeinZwilling from "../../../../tagesbericht/components/MeinZwilling.jsx";
import { ReglerPanel, ReglerAnsicht } from "../../ReglerSeite.jsx";
import KATALOG from "../../../../../../docs/ZWILLING-1213/KATALOG-1213.json";

const q = new URLSearchParams(location.search);
const AN = q.get("an") !== "0";
const LEITUNG = q.get("drole") !== "lohn";
setDemo(true);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
const karte = { "tagesbericht:modul": "an", "zwilling:mein_zwilling_1205": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an",
  "zwilling:schritt_ende_1204": "an", "ui:mein_zwilling_premium_1205": "an", "zwilling:mein_profil_schritte_1208": "an", "zwilling:mein_fokus_1208": "an",
  "tagesbericht:design": "an", "zwilling:katalog_verteilung_1213": "an", ...(AN ? { "zwilling:regler_1213": "an" } : {}), ...(q.get("kette") === "1" ? { "zwilling:stundenkette_1213": "an" } : {}), ...(q.get("uebung") === "1" ? { "zwilling:leitstand_voll_1213": "an" } : {}) };
if (q.get("uebung") === "1") sessionStorage.setItem("josan_tutorial", JSON.stringify({ profil: "chefin", kapitel: "uebung", von: "echt" }));   // Q10 : l'Übungswelt du tutoriel
schalterLeserSetzen(() => karte);
_readFromFuerBank(karte);
const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

const P = ["master", "chefin", "teamleiter", "einsatzleiter", "statistiker", "kraftstoff", "fuhrpark", "verwaltung", "lohn", "material", "lnb", "projektmanager", "unterkunft", "fahrgemeinschaft", "qm"];
const rj = (n, s) => ({ anzahl: n, spaet: s, quote: Math.round(1000 * (n - s) / n) / 10, tage: 28 });
const LESEN = {
  ziele: [
    { modell: "abwesenheit_ersatz", name: "Abwesenheit · Ersatz finden", ist: rj(42, 5), soll: null },
    { modell: "tankkontrolle", name: "Monatliche Tankkontrolle", ist: rj(18, 6), soll: 95 },
    { modell: "fahrzeug", name: "Fahrzeug: Anmeldung, TÜV, Wartung, Versicherung", ist: rj(11, 1), soll: null },
    { modell: "aufnahme", name: "Aufnahme einer neuen Person", ist: { anzahl: 0, spaet: 0, quote: null }, soll: null },
  ],
  matrix: P.map((p, i) => ({ profil: p, konten: (i % 3) + 1, abwesend: p === "fuhrpark", vertretung: p === "fuhrpark" ? "einsatzleiter" : p === "lohn" ? "verwaltung" : null,
    fristen: i % 4 === 0 ? 2 : 0, zeilen: 40 + i * 13, stufen: { 1: 20 + i * 5, 2: 18 + i * 7, ...(i % 5 === 0 ? { 3: 4 } : {}) } })),
  fristen: [],
  szenarien: [
    { id: "s1", titel: "Abwesend: Fuhrpark, Kraftstoff", art: "vertretung", modus: "entwurf", erstellt_am: "2026-12-13T07:30:00Z", meins: true },
    { id: "s2", titel: "Monatliche Tankkontrolle: Schritt 3 → 4", art: "frist", modus: "training", erstellt_am: "2026-12-12T15:10:00Z", meins: true },
    { id: "s3", titel: "Abwesenheit · Ersatz finden: Schritt 1 → 2", art: "frist", modus: "entwurf", erstellt_am: "2026-12-11T09:00:00Z", angenommen_am: "2026-12-11T09:02:00Z", meins: false },
  ],
  verlauf: [
    { art: "frist", ziel: "schritt:abwesenheit_ersatz#1@firma", vorher: null, nachher: { wert: 2, einheit: "werktage" }, grund: "Szenario: Ersatz schneller", von_profil: "chefin", am: "2026-12-11T09:02:00Z" },
    { art: "autonomie", ziel: "x", vorher: { stufe: 2 }, nachher: { stufe: 3 }, grund: "30 Läufe ohne Korrektur", von_profil: "chefin", am: "2026-12-10T16:40:00Z" },
    { art: "soll", ziel: "ablauf_fristgerecht:tankkontrolle", vorher: null, nachher: { wert: 95 }, von_profil: "master", am: "2026-12-09T08:15:00Z" },
  ],
  darf_regeln: LEITUNG, darf_autonomie: LEITUNG && q.get("drole") !== "master", tag: "2026-12-13",
};
const wochen = Array.from({ length: 12 }, (_, i) => ({ woche: `2026-${String(9 + Math.floor(i / 4)).padStart(2, "0")}-${String(1 + (i % 4) * 7).padStart(2, "0")}`, anzahl: 8 + (i % 3), quote: [78, 84, 91, 88, 95, 82, 90, 93, 86, 89, 92, 88][i] }));
const ZIEL = { objektiv: "ablauf_fristgerecht:abwesenheit_ersatz", modell: "abwesenheit_ersatz", name: "Abwesenheit · Ersatz finden", ist: rj(42, 5), wochen, erreichbar: 92.5,
  soll: { wert: 92.5, herkunft: "verlauf" },
  parameter: [
    { art: "schritt", element: "abwesenheit_ersatz#1", nr: 1, titel: "Ersatz suchen", frist: { wert: 1, herkunft: "leitung" }, varianten: [{ wert: 2, rejeu: rj(20, 1) }, { wert: 3, rejeu: rj(20, 0) }] },
    { art: "schritt", element: "abwesenheit_ersatz#2", nr: 2, titel: "Ersatz bestätigen und Plan anpassen", frist: { wert: 2, herkunft: "abgeleitet" }, varianten: [{ wert: 1, rejeu: rj(14, 6) }, { wert: 3, rejeu: rj(14, 1) }, { wert: 4, rejeu: rj(14, 0) }] },
    { art: "schritt", element: "abwesenheit_ersatz#3", nr: 3, titel: "Betroffene informieren", frist: { wert: 1, herkunft: "abgeleitet" }, varianten: [{ wert: 2, rejeu: rj(8, 0) }, { wert: 3, rejeu: rj(8, 0) }] },
  ] };
const AUTO = { zeilen: KATALOG.map((z, i) => ({ id: z.id, d: z.d, m: z.m, b: z.b, e: z.e, art: z.art, v: z.v,
  stufe: z.m === "lohn" ? 1 : z.art === "aktion" ? (i % 17 === 0 ? 3 : 2) : 1, grenze: z.m === "lohn" ? 1 : z.d === "geld" ? 3 : 4, gesetzt: i % 17 === 0,
  verlauf: { ausgefuehrt: i % 17 === 0 ? 34 : i % 7, korrigiert: i % 11 === 0 ? 1 : 0, fehler: 0, erlaubt: i % 17 === 0 ? 4 : 2 } })), darf_autonomie: LESEN.darf_autonomie };
const VORSCHAU = { art: "vertretung", heute: { je_profil: Object.fromEntries(P.map((p, i) => [p, 40 + i * 13])), ohne_empfaenger: 6 },
  simuliert: { je_profil: Object.fromEntries(P.map((p, i) => [p, p === "fuhrpark" || p === "kraftstoff" ? 0 : p === "einsatzleiter" ? 40 + i * 13 + 61 : 40 + i * 13])), ohne_empfaenger: 0 } };
const porten = {
  lesen: async () => LESEN, ziel: async () => ZIEL, autonomieLesen: async () => AUTO,
  vorschau: async (art) => (art === "frist" ? { modelle: [{ modell: "abwesenheit_ersatz", heute: rj(42, 5), simuliert: rj(42, 2) }] } : VORSCHAU),
  speichern: async () => ({ id: "neu" }), annehmen: async () => ({ angenommen: true }), verwerfen: async () => ({}),
  fristSetzen: async () => ({}), sollSetzen: async () => ({}), autonomieSetzen: async () => ({}),
};
const KETTE_DATEN = (() => {
  const tag = (i, b) => ({ uhrzeit: i < 5 ? "06:00-14:30" : "", kunde: "", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "", pnr: "", shareId: "", sap: "", sid: `sid-${b}-${i}` });
  const pers = (n, b) => Array.from({ length: n }, (_, k) => ({ perDay: Object.fromEntries(Array.from({ length: 5 }, (_, i) => [i, { gemeldet: `Person ${b}${k} (erfunden)`, funktion: "150", ...(k === 0 && i > 2 ? {} : { bestaetigt: true }) }])) }));
  const block = (t, n, b) => ({ titles: Array.from({ length: 7 }, (_, i) => (i < 5 ? t : "")), days: Array.from({ length: 7 }, (_, i) => tag(i, b)), pers: pers(n, b) });
  const woche = { tag: "07.12-13.12.26", monday: "2026-12-07", blocks: [block("Baustelle Nord (erfunden)", 4, "n"), block("Baustelle Süd (erfunden)", 3, "s")] };
  return { weeks: [woche], lnState: {}, stand: "2026-12-13T07:40:00Z",
    soll: { soll: [{ ziel: "glied:5", wert: 0.9, einheit: "anteil", art: "ersetzt", stand: "2026-12-12T10:00:00Z" }], darf_regeln: LEITUNG } };
})();
const kette = { lesen: async () => KETTE_DATEN, heute: "2026-12-11", setzen: async () => ({}) };
const s = q.get("s") || "karte";
const H = "2026-12-13";
if (s === "seite") createRoot(document.getElementById("root")).render(
  <div className="shell"><aside className="side no-print" aria-label="Menü (Attrappe)" /><main className="main"><div className="content">
    <ReglerAnsicht porten={porten} start={LESEN} kette={kette} />
  </div></main></div>,
);
else createRoot(document.getElementById("root")).render(
  <div className="shell"><aside className="side no-print" aria-label="Menü (Attrappe)" /><main className="main"><div className="content">
    <MeinZwilling lesen={async () => ({ heute: H, funktionen: [{ funktion_id: "f", name: "Lager & Fuhrpark", als: "haupt" }], schritte: [], schritte_gelesen: true, auftraege: [], signale: [], vertretung: {} })}
      gesten={{ weitergeben: async () => ({}) }} uebernehmen={async () => ({})} ich={{ kontoId: "k", name: "", drole: q.get("drole") || "chefin" }} heute={H}
      netzLesen={async () => ({ schritte: [] })} katalogLesen={async () => ({ gelesen: true, schritte: [] })} verteilungLesen={async () => ({ fehler: true })} reglerPorten={porten} />
  </div></main></div>,
);
if (s !== "karte" && s !== "seite") {
  const d = document.createElement("div"); document.body.appendChild(d);
  const tab = s.startsWith("ziel") ? "ziele" : s;
  createRoot(d).render(<ReglerPanel porten={porten} start={LESEN} kette={kette} tabStart={tab} zielStart={s.startsWith("ziel") && s !== "ziele" ? ZIEL : null} autonomieStart={AUTO} />);
  if (s === "ziel-sim") setTimeout(() => {
    const c = document.querySelectorAll('[data-parameter="abwesenheit_ersatz#2"] .zrg-chip')[1]; if (c) c.click();
    setTimeout(() => { const b = document.querySelector('[data-geste="simulieren"]'); if (b) b.click(); }, 60);
  }, 150);
  if (s === "szenarien") setTimeout(() => {
    for (const n of ["Fuhrpark", "Kraftstoff"]) [...document.querySelectorAll('[data-anker="zwilling.regler.ersatz"] .zrg-chip')].find((b) => b.textContent === n)?.click();
    setTimeout(() => document.querySelector('[data-geste="ersatz-simulieren"]')?.click(), 60);
  }, 150);
}
