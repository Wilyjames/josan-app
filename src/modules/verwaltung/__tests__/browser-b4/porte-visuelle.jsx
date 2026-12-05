// ============================================================
//  M40-BV2 (04.12) · SCÈNE DE LA PORTE VISUELLE du lot B4 (personal-rechte) — les écrans que le lot touche, sous la
//  VRAIE feuille de l'app et la carte des clés de PROD (ui:entete_alle_1123, ui:entete_modell_1123, ln:struktur_1203,
//  ui:zentrale_kopf = an), plus les clés du lot (rechte:rt_wieder_lesen_1204, verwaltung:nicht_planbar_rueckzug_1204 :
//  aucune des deux n'a d'écran) et celles des écrans (plansperre.je_funktion, abwesenheit:aenderung_nach_genehmigung).
//  DONNÉES INVENTÉES, aucun réseau, rien n'est écrit (dépôts simulés).
//  ?s=plansperre | dokumente | urlaub   ?dark=1 : html[data-theme=dark]   ?offline=1 : poste hors ligne (Plansperre).
//  Les toasts sont rendus avec le balisage de l'app (.toasts > .toast.<type>, App.jsx).
// ============================================================
/* eslint-disable react-refresh/only-export-components -- scène de banc construite une fois par vite, jamais rechargée à chaud */
import { createRoot } from "react-dom/client";
import { useEffect, useState } from "react";
import { css } from "../../../../styles.js";
import { setDemo } from "../../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../../lib/verlauf.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import PlansperreJeFunktion from "../../components/PlansperreJeFunktion.jsx";
import { MaDokumente } from "../../components/VerwaltungBereich.jsx";
import UrlaubAenderungen from "../../../abwesenheit/components/UrlaubAenderungen.jsx";

const KARTE = { "ui:entete_alle_1123": "an", "ui:entete_modell_1123": "an", "ln:struktur_1203": "an", "ui:zentrale_kopf": "an",
  "rechte:rt_wieder_lesen_1204": "an", "verwaltung:nicht_planbar_rueckzug_1204": "an",
  "plansperre.je_funktion": "ein", "abwesenheit:aenderung_nach_genehmigung": "an" };
const q = new URLSearchParams(location.search);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
if (q.get("offline") === "1") Object.defineProperty(window.navigator, "onLine", { configurable: true, get: () => false });
try { localStorage.clear(); } catch { /* */ }
setDemo(true); schalterLeserSetzen(() => KARTE); _readFromFuerBank(KARTE);
setVerlaufAkteur({ name: "V", rolle: "verwaltung", drole: "verwaltung" });
const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

function Toasts() {   // les toasts arrivent par un évènement (pas de variable réassignée pendant le rendu)
  const [t, setT] = useState([]);
  useEffect(() => { const h = (e) => setT((a) => [...a, { id: a.length + 1, msg: e.detail.msg, type: e.detail.type || "ok" }]);
    window.addEventListener("b4-toast", h); return () => window.removeEventListener("b4-toast", h); }, []);
  return <div className="toasts" role="status" aria-live="polite" data-testid="toasts">{t.map((x) => <div key={x.id} className={"toast " + x.type} data-testid="toast" data-typ={x.type}>{x.msg}</div>)}</div>;
}
const toast = (msg, type) => window.dispatchEvent(new CustomEvent("b4-toast", { detail: { msg, type } }));
window.__geschrieben = [];

const TYPEN = [
  { id: "t-sipo", name: "Prüfungsschein Sicherungsposten", kategorie: "pruefung", pflicht: true, voraussetzungFuerFunktionen: ["100"], warnungTage: [30, 7] },
  { id: "t-unterw", name: "Unterweisung Gleisbau (fiktiv)", kategorie: "schein", pflicht: false, voraussetzungFuerFunktionen: [] },
  { id: "t-psa", name: "PSA-Übergabe (fiktiv)", kategorie: "schein", pflicht: false, voraussetzungFuerFunktionen: ["100"] },
];
const LEUTE = [{ id: "ma-a", name: "Mara Beispiel (erfunden)" }, { id: "ma-b", name: "Tom Muster (erfunden)" }, { id: "ma-c", name: "Ilka Probe (erfunden)" }];
const DOKS = [
  { id: "d1", mitarbeiterId: "ma-a", typId: "t-sipo", createdAt: "2026-01-15T08:00:00.000Z", ausgestelltAm: "2025-05-01", ablaufAm: "2027-05-01", pruefung: { status: "geprueft", wer: "VW", am: "2026-01-16T08:00:00.000Z" } },
  { id: "d2", mitarbeiterId: "ma-a", typId: "t-unterw", createdAt: "2026-03-02T08:00:00.000Z", ausgestelltAm: "2026-03-01", ablaufAm: "2026-12-20" },
  { id: "d3", mitarbeiterId: "ma-c", typId: "t-sipo", createdAt: "2026-02-01T08:00:00.000Z", ausgestelltAm: "2024-02-01", ablaufAm: "2026-11-30", pruefung: { status: "geprueft", wer: "VW", am: "2026-02-02T08:00:00.000Z" } },
];
const vw = { dokumentTypen: TYPEN, maDokumente: DOKS, maFunktionen: { "ma-a": ["100"], "ma-b": [], "ma-c": ["100"] }, schulungen: [], psaArtikel: [], psaBestellungen: [],
  dokumentTypSpeichern: async (t) => { window.__geschrieben.push(t.id); },
  dokumentSpeichern: async (d) => { window.__geschrieben.push(d.id || "neu"); }, funktionenSetzen: async () => {} };

function Personalakte() {
  const [maId, setMaId] = useState("ma-a");
  return <section className="sec"><div className="sec-b">
    <div className="reihe fp-typ" style={{ flexWrap: "wrap", marginBottom: "var(--sp-3)" }}>
      {LEUTE.map((m) => <button key={m.id} type="button" data-wahl={m.id} className={"btn-ghost sm" + (m.id === maId ? " fp-typ-on" : "")} onClick={() => setMaId(m.id)}>{m.name}</button>)}
    </div>
    <MaDokumente vw={vw} maId={maId} mitarbeiter={LEUTE} toast={toast} akteur="VW" rolle="verwaltung" />
  </div></section>;
}

const ANTRAEGE = [
  { id: "u1", typ: "urlaub", status: "genehmigt", name: "Mara Beispiel (erfunden)", maId: "ma-a", von: "2026-12-21", bis: "2027-01-08",
    aenderung: { art: "verkuerzen", von: "2026-12-21", bis: "2026-12-31", grund: "Projektstart vorgezogen (erfunden)", status: "offen", ts: "2026-12-01T09:00:00.000Z" } },
  { id: "u2", typ: "urlaub", status: "genehmigt", name: "Tom Muster (erfunden)", maId: "ma-b", von: "2027-02-15", bis: "2027-02-19",
    aenderung: { art: "storno", grund: "Familienfeier verschoben (erfunden)", status: "offen", ts: "2026-12-02T09:00:00.000Z" } },
];

const s = q.get("s") || "plansperre";
const rahmen = (kind) => <div className="app-bg"><main className="content"><div className="kf-lt stk" data-b4-szene={s}>{kind}</div></main><Toasts /></div>;   // .app-bg : la police de l'app (Inter, /fonts/inter.css) comme en prod
let inhalt = null;
if (s === "plansperre") inhalt = rahmen(<PlansperreJeFunktion vw={vw} mitarbeiter={LEUTE} toast={toast} einstellungen={null} akteur="VW" />);
if (s === "dokumente") inhalt = rahmen(<Personalakte />);
if (s === "urlaub") inhalt = rahmen(<UrlaubAenderungen antraege={ANTRAEGE} data={null} akteur="VW" toast={toast} schalter={true} />);
createRoot(document.getElementById("root")).render(inhalt);
window.__bereit = true;
