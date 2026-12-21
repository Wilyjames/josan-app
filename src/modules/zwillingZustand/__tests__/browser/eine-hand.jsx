// ============================================================
//  Z1 · FIX 4 — SCÈNE « une seule main » (captures) : l'aperçu d'une Kette (étapes qui attendent leur oui, et pourquoi)
//  et une préparation de Dauerauftrag « wartet auf Ja ». DONNÉES INVENTÉES, aucun réseau, sous la VRAIE feuille de l'app.
//  ?dark=1
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../../styles.js";
import { setDemo } from "../../../../lib/storage.js";
import ErsatzVorbereiten from "../../../ketten/components/ErsatzVorbereiten.jsx";
import { VorbereitungenListe } from "../../../assistent/components/VorbereitungenServer.jsx";
import { ABWESENHEIT_KETTE } from "../../../../lib/ketten/abwesenheit.js";
import { kettenVorschau } from "../../../../lib/ketten/kette.js";
import { dauerauftragHand } from "../../../../lib/ketten/eineHand.js";

const q = new URLSearchParams(location.search);
setDemo(true);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
const s = document.createElement("style"); s.textContent = css; document.head.appendChild(s);

const kette = Object.fromEntries(ABWESENHEIT_KETTE.schritte.map((x, i) => [`abwesenheit#${x.nr}`, { stufe: i === 1 ? 3 : 2, katalog_id: "0000000000" }]));
const VORSCHAU = kettenVorschau(ABWESENHEIT_KETTE, { darfBereich: () => true, hand: { an: true, kette } });
const KONTEXT = { abwesender: "Erika Erfunden", ersatz: "Max Erfunden", baustelle: "Musterstadt (erfunden)", datum: "2026-12-15", funktion: "150 SA" };
const VB = [{ dauerauftragId: "d1", faelligAm: "2026-12-18", stand: "wartet_auf_ja", satz: "Jeden Freitag um 15 Uhr: bereite die LN der Woche vor",
  hand: dauerauftragHand({ an: true, dauerauftrag: { stufe: 1 } }) }];

createRoot(document.getElementById("root")).render(
  <div className="shell"><aside className="side no-print" aria-label="Menü (Attrappe)" /><main className="main"><div className="content">
    <section className="sx" data-szene="kette" style={{ maxWidth: 760 }}><ErsatzVorbereiten kontext={KONTEXT} vorschau={VORSCHAU} onStart={() => {}} /></section>
    <section className="sx" data-szene="dauer" style={{ maxWidth: 760, marginTop: 24 }}><VorbereitungenListe vorbereitungen={VB} onJa={() => {}} onNein={() => {}} /></section>
  </div></main></div>,
);
