// ROUGE VOULU : après minuit, la Schicht de NUIT encore en cours (sa. 21:00–05:00, vue di. 01:00) est dite
// « vorbei » sur le Plan du Mitarbeiter : les boutons de réponse disparaissent (alors que la règle de la maison,
// selbstAntwortErlaubt, permet de répondre jusqu'à 05:00 et que le bandeau dit encore « 1 Schicht wartet »), la
// carte réclame « Ist-Zeit » et LN, et le panneau perd « unterwegs / vor Ort / feierabend » (le 🏁 de 05:00 ne
// peut plus être donné) — à verdir par la correction dans src/modules/maDesign2/plan/Plan.jsx
// (l.275 `vorbei={iso < heuteIso}`, l.531-532 et l.665 `heute`, jour de calendrier au lieu de la fin de Schicht).
//
// PARCOURS 001 (Mitarbeiter, Plan) — vu à l'écran (build local, monde de banc, 390×844, horloge réelle puis simulée) :
//   di. 10.11 23:30 : « DI 10 · 20:00 – 04:30 · Nacht · offen · ✕ Ablehnen ⏳ Noch unsicher Bestätigen » ;
//   me. 11.11 00:30 : « DI 10 · 20:00 – 04:30 · Nacht · vorbei · Ist-Zeit fehlt · LN: fehlt hochladen », plus aucun
//   bouton ; le panneau n'a plus la section « Heute · unterwegs / vor Ort / feierabend ».
// Rendu du VRAI composant (SSR), monde palette de la maison (seedPalette.plan.js, noms inventés), horloge simulée.
import { describe, it, expect, afterEach, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Plan } from "../../modules/maDesign2/plan/Plan.jsx";
import { planPalette, PALETTE_ICH } from "../../modules/maDesign2/seedPalette.plan.js";
import { weekEinsaetze } from "../../lib/woche.js";
import { wochenStatus, selbstAntwortErlaubt } from "../../modules/bestaetigung/logic.js";

const MONTAG = new Date("2026-11-09T00:00:00");

function rendern(jetzt) {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(jetzt);
  const { week, conf2 } = planPalette(MONTAG, jetzt);
  const all = weekEinsaetze(week);
  const eins = all.filter((e) => e.name === PALETTE_ICH);
  const status = wochenStatus(week, {}, conf2);
  const best = { statusVon: (e) => status.get(e.id) || { st: "offen" }, neueSeit: () => ({ neue: [] }), faellige: [] };
  const k = { data: { weeks: [week], stammdaten: { mitarbeiter: [{ id: "ma-13", name: PALETTE_ICH }] } }, name: PALETTE_ICH,
    me: { id: "ma-13", name: PALETTE_ICH }, week, wi: 0, abs: new Map(), toast: () => {}, nurLesen: false, wocheFreigegeben: true,
    eins, all, best, bstBusy: false, karten: eins, nurUnbest: false, setNurUnbest: () => {}, antworte: () => {}, wocheOk: () => {},
    total: 0, notif: "inaktiv", askNotif: () => {}, zuWoche: () => {}, hinweise: {}, schichtZiel: null,
    ist: {}, lnState: {}, setLnState: () => {}, setLnForm: () => {}, anwesen: {}, mutiereAnwesen: async () => {}, psaq: {}, setPsaq: () => {},
    lnMonatZu: {}, setMsgs: () => {}, setProb: () => {}, setPtxt: () => {}, saveIst: () => {} };
  const html = renderToStaticMarkup(createElement(QueryClientProvider, { client: new QueryClient() }, createElement(Plan, { k })));
  const sa = eins.find((e) => e.tag === 5);
  // la carte du samedi : du <div id="mcard-B-5"> jusqu'à la carte suivante
  const a = html.indexOf(`id="mcard-${sa.block}-5"`);
  const karte = html.slice(a, html.indexOf('id="mcard-', a + 10) > 0 ? html.indexOf('id="mcard-', a + 10) : html.indexOf("mx-pl-foot", a));
  return { html, karte, sa, week };
}

afterEach(() => { vi.useRealTimers(); });

describe("Plan (MA) : une Schicht de nuit n'est pas « vorbei » à minuit", () => {
  it("garde-fou : sa. 23:00, la Schicht de nuit (21:00–05:00) est ouverte, avec ses boutons", () => {
    const { karte, sa } = rendern(new Date("2026-11-14T23:00:00"));
    expect(sa.uhrzeit).toBe("21:00-05:00");
    expect(karte).toContain("Bestätigen");
    expect(karte).not.toContain(">vorbei<");
  });

  it("di. 01:00, Schicht en cours jusqu'à 05:00 : la maison permet de répondre — la carte doit l'offrir", () => {
    const jetzt = new Date("2026-11-15T01:00:00");
    const { karte, sa, week } = rendern(jetzt);
    expect(selbstAntwortErlaubt(sa, week.monday, jetzt)).toBe(true);   // la règle (bestaetigung/logic.js) : jusqu'à la fin
    expect(karte, "la carte se dit « vorbei » alors que la Schicht court encore").not.toContain(">vorbei<");
    expect(karte).toContain("Bestätigen");
  });

  it("di. 01:00 : la carte ne réclame ni Ist-Zeit ni LN pour une Schicht qui n'est pas finie", () => {
    const { karte } = rendern(new Date("2026-11-15T01:00:00"));
    expect(karte).not.toContain("Ist-Zeit fehlt");
    expect(karte).not.toMatch(/LN: fehlt|Leistungsnachweis fehlt/);
  });
});
