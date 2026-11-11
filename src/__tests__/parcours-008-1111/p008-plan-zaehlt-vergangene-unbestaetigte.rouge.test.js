// ROUGE VOULU : le Plan du Mitarbeiter compte dans « N Einsätze · H h » une Schicht PASSÉE jamais confirmée, que Stunden (et la paie) ne compte pas — à verdir par la correction dans src/legacy/App.jsx (l. 20765, `total`) et src/modules/maDesign2/plan/Plan.jsx (l. 159, `geplantN`)
// ============================================================
//  PARCOURS 008 (11.11.2026) · Mitarbeiter · Lohn / Stunden.
//  Geste joué (téléphone 390×844 et bureau 1366×768, monde de banc local) :
//  mardi 10.11, KW 46 ; lundi 09.11 07:00–15:00 fini, jamais confirmé ;
//  mardi 20:00–04:30 à confirmer. Plan : « 09.–15. Nov. · 2 Einsätze · 15:30 h ».
//  Stunden (même compte, même instant) : KW 46 « geplant 8:00 », Netto 0:00,
//  « Geleistet : Noch keine Einsätze ». Deux chiffres pour la même semaine.
//  Règle de la maison (Stunden.jsx l. 150) : « eine vergangene unbestätigte
//  zählt nie ». Le Plan la compte encore, parce que `geplanteSchicht`
//  (woche.js l. 1089) garde `unbestaetigt` sans regarder si la Schicht est finie.
//  Le banc : le VRAI Plan rendu avec le VRAI `total` d'App.jsx, contre le VRAI
//  Stunden rendu sur la même semaine.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { weekEinsaetze, geplanteSchicht, setBestaetigungsTor } from "../../lib/woche.js";
import { gleicherName } from "../../lib/format.js";
import { dayDate } from "../../lib/dates.js";
import { istGeleistet } from "../../modules/zeitbefund/maStundenZeitraum.js";
import { demoData } from "../../lib/demoData.js";
import { Plan } from "../../modules/maDesign2/plan/Plan.jsx";
import { Stunden } from "../../modules/maDesign2/stunden/Stunden.jsx";

const APP = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8").split("\n");
const NAME = "Dorian Hellmann";   // personne INVENTÉE de demoData.js
const hm = (min) => `${Math.floor(min / 60)}:${String(min % 60).padStart(2, "0")}`;

let welt;
beforeAll(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-11-10T12:00:00+01:00"));   // mardi midi
  const d = demoData();
  const week = { ...JSON.parse(JSON.stringify(d.weeks[0])), tag: "09.11-15.11.26", monday: new Date(2026, 10, 9).toISOString() };
  setBestaetigungsTor({ conf: {}, conf2: {} });   // porte branchée, rien de confirmé
  const all = weekEinsaetze(week);
  const eins = all.filter((e) => gleicherName(e.name, NAME));
  welt = { week, all, eins, sd: d.stammdaten };
});
afterAll(() => { setBestaetigungsTor(null); vi.useRealTimers(); });

/** Le `total` d'App.jsx (MaPlan), tel qu'il est écrit — trouvé par son contenu, pas par son numéro.
 *  Portée offerte : ce que MaPlan a sous la main (eins, week, geplanteSchicht, dayDate, istGeleistet). */
function appTotal(eins, week) {
  const z = APP.find((l) => /^\s*const total=eins\.filter\(/.test(l));
  expect(z, "la ligne `const total=eins.filter(` d'App.jsx").toBeTruthy();
  const ausdruck = /const total=(.*?);\s*(\/\*|$)/.exec(z)[1];
  return new Function("eins", "week", "geplanteSchicht", "dayDate", "istGeleistet", `return ${ausdruck};`)(eins, week, geplanteSchicht, dayDate, istGeleistet);
}

describe("PARCOURS 008 · Plan et Stunden disent la même chose d'une semaine", () => {
  it("le monde : lundi fini et non confirmé, mardi à confirmer", () => {
    const [mo, di] = [0, 1].map((t) => welt.eins.find((e) => e.tag === t && geplanteSchicht(e)));
    expect(mo && di).toBeTruthy();
    expect(mo.wirk.zaehlt).toBe(false); expect(mo.unbestaetigt).toBe(true);
    expect(di.unbestaetigt).toBe(true);
  });

  it("les heures de la KW 46 en tête du Plan = les heures de la KW 46 dans Stunden", () => {
    const { week, all, eins, sd } = welt;
    const total = appTotal(eins, week);
    const plan = renderToStaticMarkup(createElement(Plan, { k: {
      data: { weeks: [week], stammdaten: sd }, name: NAME, me: { id: "dorian-hellmann", name: NAME }, week, wi: 0, abs: new Map(),
      eins, all, karten: [], total, hinweise: [], onProfil: () => {}, wocheFreigegeben: true,
      best: { neueSeit: () => ({ neue: [] }), statusVon: () => ({ st: "offen" }), faellige: [] } } }));
    const kopf = /(\d+) (?:Einsatz|Einsätze) · (\d+:\d{2}) h/.exec(plan);
    expect(kopf, "en-tête du Plan").toBeTruthy();

    const stunden = renderToStaticMarkup(createElement(QueryClientProvider, { client: new QueryClient() },
      createElement(Stunden, { data: { weeks: [week], stammdaten: sd }, name: NAME, befund: null, onZuSchicht: () => {} })));
    // Stunden, novembre : Netto (fini et compté) + « geplant +X h » (à venir) — toute la KW 46 est en novembre
    const netto = /NETTO-ARBEITSSTUNDEN|Netto-Arbeitsstunden/i.test(stunden);
    expect(netto).toBe(true);
    const geplant = /geplant \+(\d+:\d{2}) h/.exec(stunden);
    const nettoH = /<b[^>]*>(\d+:\d{2})<[^>]*>\s*<small>h<\/small>|>(\d+:\d{2})<!-- --> ?<small/.exec(stunden);
    const minuten = (s) => { const [h, m] = String(s).split(":").map(Number); return h * 60 + m; };
    // Ce que Stunden compte pour cette semaine (seule semaine du monde) : geleistet + geplant
    const stundenMin = (geplant ? minuten(geplant[1]) : 0) + (nettoH ? minuten(nettoH[1] || nettoH[2]) : 0);
    expect(hm(minuten(kopf[2])), `Plan « ${kopf[0]} » contre Stunden ${hm(stundenMin)}`).toBe(hm(stundenMin));
  });
});
