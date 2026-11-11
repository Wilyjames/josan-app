// Repris du parcours 002 (a/parcours-002-1111 @c1b97df843) pour la revue ma-design.
// Parcours 002 — montage dans Chromium (servi par un vite local que lance _browser.js) des VRAIS
// composants Plan et Stunden, sur les palettes de la maquette (données inventées). Pas un banc :
// les bancs *.rouge.test.js le pilotent. Le magasin est en mémoire (setDemo) : aucun réseau.
import { createElement } from "react";
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { setDemo } from "../../lib/storage.js";
import { weekEinsaetze } from "../../lib/woche.js";
import { Plan } from "../../modules/maDesign2/plan/Plan.jsx";
import { Stunden } from "../../modules/maDesign2/stunden/Stunden.jsx";
import { planPalette, PALETTE_ICH } from "../../modules/maDesign2/seedPalette.plan.js";
import { stundenPalette } from "../../modules/maDesign2/seedPalette.stunden.js";

setDemo(true);
const spur = (window.__p002 = window.__p002 || { saveIst: [], toasts: [], zuSchicht: [] });
let root = null;
function zeigen(el) {
  let host = document.getElementById("p002");
  if (!host) { host = document.createElement("div"); host.id = "p002"; document.body.appendChild(host); }
  if (root) root.unmount();
  root = createRoot(host);
  root.render(createElement(QueryClientProvider, { client: new QueryClient() }, el));
}

/** Le Plan d'une semaine (`week`), feuille ouverte sur `schichtZiel`. `saveIst` imite la porte d'App.jsx :
 *  heure illisible → toast « Zeiten im Format HH:MM » et refus (false) ; sinon écrit (true). */
export function planZeigen({ week = planPalette().week, name = PALETTE_ICH, schichtZiel = null } = {}) {
  const alle = weekEinsaetze(week);
  const eins = alle.filter((e) => e.name === name);
  const toast = (t) => spur.toasts.push(String(t));
  const k = { data: { weeks: [week], stammdaten: { mitarbeiter: [] } }, name, me: {}, week, wi: 0, abs: new Map(), toast,
    nurLesen: false, wocheFreigegeben: true, eins, all: alle,
    best: { statusVon: () => ({ st: "bestaetigt" }), neueSeit: () => ({ neue: [] }), faellige: [], refresh: () => {} },
    bstBusy: false, karten: eins, nurUnbest: false, setNurUnbest: () => {}, antworte: () => {}, wocheOk: true, total: 0,
    notif: "", askNotif: () => {}, zuWoche: () => {}, hinweise: {}, schichtZiel, ist: {}, lnState: {}, setLnState: () => {},
    setLnForm: () => {}, anwesen: {}, mutiereAnwesen: () => {}, psaq: {}, setPsaq: () => {}, setMsgs: () => {},
    setProb: () => {}, setPtxt: () => {}, lnMonatZu: {},
    saveIst: async (e, dd, von, bis) => {
      spur.saveIst.push({ id: e.id, von, bis });
      if (!/^\d{1,2}:\d{2}$/.test(String(von || "")) || !/^\d{1,2}:\d{2}$/.test(String(bis || ""))) { toast("Zeiten im Format HH:MM"); return false; }
      return true;
    } };
  zeigen(createElement(Plan, { k }));
  return { tag: week.tag, eins: eins.map((e) => ({ id: e.id, block: e.block, tag: e.tag, von: e.von })) };
}

/** Stunden sur la palette ; `onZuSchicht` est enregistré, puis le Plan de la même semaine s'ouvre sur la cible. */
export function stundenZeigen() {
  const w = stundenPalette();
  const data = { weeks: w.weeks, stammdaten: { mitarbeiter: [w.mitarbeiter] } };
  zeigen(createElement(Stunden, { data, name: "MA-13", befund: null, onUrlaub: () => {},
    onZuSchicht: (ziel) => { spur.zuSchicht.push(ziel); const week = w.weeks[ziel.wi]; planZeigen({ week, name: "MA-13", schichtZiel: { ...ziel, t: 1 } }); } }));
  return { wochen: w.weeks.length };
}
