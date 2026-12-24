// Repris du parcours 008 (a/parcours-008-1111 @eacfcba5d9), VERT dans la revue ma-design — était : après minuit, la Nachtschicht de la veille (20:00–04:30) qui COURT encore est marquée « vorbei » dans le Plan MA (et perd sa barre de réponse) — à verdir par la correction dans src/modules/maDesign2/plan/Plan.jsx (l. 275 et l. 532 : `vorbei = iso < heuteIso`, jour seul)
// ============================================================
//  PARCOURS 008 (11.11.2026, joué à 00:0x, bureau 1366×768, monde de banc).
//  HORS DE MA ZONE (Plan = parcours 001), vu en passant : mercredi 00:30, la
//  Schicht du mardi 20:00–04:30 est affichée « vorbei » (carte et panneau de
//  droite), « Ist-Zeit fehlt », alors que Stunden la tient encore pour
//  « geplant » (maStundenZeitraum.schichtEnde, nuit comprise). Le Plan
//  décide « vorbei » sur la DATE seule.
//  Correction : vorbei = fin réelle passée — `istGeleistet({ ...e, date:
//  dayDate(week.monday, e.tag) }, new Date())` (zeitbefund/maStundenZeitraum.js),
//  aux deux endroits (Karte l. 275, panneau l. 532).
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { alsBerlin } from "../../lib/dates.js";   // h125 : une heure de Schicht est une heure de Berlin, quelle que soit l'horloge de la machine (Z5, 24.12.)
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { weekEinsaetze, setBestaetigungsTor } from "../../lib/woche.js";
import { gleicherName } from "../../lib/format.js";
import { demoData } from "../../lib/demoData.js";
import { Plan } from "../../modules/maDesign2/plan/Plan.jsx";

const NAME = "Enno Sandmark";   // personne INVENTÉE de demoData.js
beforeAll(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-11-11T00:30:00+01:00")); setBestaetigungsTor(null); });
afterAll(() => { vi.useRealTimers(); });

describe("PARCOURS 008 · minuit : une Nachtschicht en cours n'est pas « vorbei »", () => {
  it("mercredi 00:30, la Schicht du mardi 20:00–04:30 n'est pas marquée vorbei", () => {
    const d = demoData();
    const week = { ...JSON.parse(JSON.stringify(d.weeks[0])), tag: "09.11-15.11.26", monday: new Date(2026, 10, 9).toISOString() };
    const all = weekEinsaetze(week);
    const di = all.filter((e) => gleicherName(e.name, NAME) && e.tag === 1);
    expect(di.length).toBe(1); expect(di[0].von).toBe("20:00"); expect(di[0].bis).toBe("04:30");
    const html = renderToStaticMarkup(createElement(Plan, { k: {
      data: { weeks: [week], stammdaten: d.stammdaten }, name: NAME, me: { id: "enno-sandmark", name: NAME }, week, wi: 0, abs: new Map(),
      eins: di, all, karten: di, total: di[0].net, hinweise: [], onProfil: () => {}, wocheFreigegeben: true,
      lnState: {}, ist: {}, anwesen: {}, psaq: {}, slots: {},
      best: { neueSeit: () => ({ neue: [] }), statusVon: () => ({ st: "bestaetigt" }), faellige: [] } } }));
    const karte = html.slice(html.indexOf("20:00"), html.indexOf("20:00") + 1200);
    expect(karte.length).toBeGreaterThan(0);
    expect(karte, "carte du mardi soir, encore en cours à 00:30").not.toMatch(/>vorbei</);
  });
});

// Revue ma-design : les deux bords de la règle (vorbei.js) — Schicht du jour même jamais « vorbei », nuit finie « vorbei ».
import { schichtVorbei } from "../../modules/maDesign2/plan/vorbei.js";
describe("revue 11.11 · schichtVorbei", () => {
  const week = { monday: new Date(2026, 10, 9).toISOString() };
  const nacht = { tag: 1, von: "20:00", bis: "04:30" }, tag = { tag: 1, von: "07:00", bis: "15:00" };
  it("nuit du mardi : en cours à 00:30 et 04:29, vorbei à 04:30", () => {
    expect(schichtVorbei(nacht, week, alsBerlin(new Date(2026, 10, 11, 0, 30)))).toBe(false);
    expect(schichtVorbei(nacht, week, alsBerlin(new Date(2026, 10, 11, 4, 29)))).toBe(false);
    expect(schichtVorbei(nacht, week, alsBerlin(new Date(2026, 10, 11, 4, 30)))).toBe(true);
  });
  it("Schicht de jour : le jour même jamais vorbei (reste « heute »), le lendemain vorbei ; sans semaine : false", () => {
    expect(schichtVorbei(tag, week, alsBerlin(new Date(2026, 10, 10, 18, 0)))).toBe(false);
    expect(schichtVorbei(tag, week, new Date(2026, 10, 11, 0, 1))).toBe(true);   // horloge de l'APPAREIL, exprès : le jour (« heute » / hier) s'y juge encore (signalé le 24.12., Z5)
    expect(schichtVorbei(tag, null)).toBe(false);
  });
});
