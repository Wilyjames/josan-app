// ============================================================
//  11.11.2026 · REVUE MA-DESIGN — parcours 008, P008-1 (part Plan.jsx) : l'en-tête du Plan « N Einsätze » comptait une
//  Schicht PASSÉE jamais confirmée, que Stunden et la paie ne comptent pas (« eine vergangene unbestätigte zählt nie »).
//  Monde : demoData (personne inventée), mardi 10.11 midi, rien de confirmé : lundi fini non confirmé, mardi à venir.
//  Attendu : « 1 Einsatz ». (Les HEURES de l'en-tête viennent de `total`, App.jsx:20765 — lot C, hors périmètre.)
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { weekEinsaetze, geplanteSchicht, setBestaetigungsTor } from "../../lib/woche.js";
import { gleicherName } from "../../lib/format.js";
import { demoData } from "../../lib/demoData.js";
import { Plan } from "../../modules/maDesign2/plan/Plan.jsx";
import { zaehltImKopf } from "../../modules/maDesign2/plan/vorbei.js";

const NAME = "Enno Sandmark";
let welt;
beforeAll(() => {
  vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-11-10T12:00:00+01:00"));
  const d = demoData();
  const week = { ...JSON.parse(JSON.stringify(d.weeks[0])), tag: "09.11-15.11.26", monday: new Date(2026, 10, 9).toISOString() };
  setBestaetigungsTor({ conf: {}, conf2: {} });
  const all = weekEinsaetze(week);
  welt = { d, week, all, eins: all.filter((e) => gleicherName(e.name, NAME)) };
});
afterAll(() => { setBestaetigungsTor(null); vi.useRealTimers(); });

describe("revue 11.11 · P008-1 : l'en-tête du Plan compte comme Stunden", () => {
  it("lundi passé non confirmé : hors du compte ; mardi à confirmer : dedans", () => {
    const { week, eins } = welt;
    const [mo, di] = [0, 1].map((t) => eins.find((e) => e.tag === t && geplanteSchicht(e)));
    expect(zaehltImKopf(mo, week)).toBe(false);
    expect(zaehltImKopf(di, week)).toBe(true);
    expect(zaehltImKopf({ ...mo, wirk: { ...mo.wirk, zaehlt: true } }, week)).toBe(true);   // confirmée : compte
  });
  it("le Plan rendu dit « 1 Einsatz »", () => {
    const { d, week, all, eins } = welt;
    const html = renderToStaticMarkup(createElement(Plan, { k: {
      data: { weeks: [week], stammdaten: d.stammdaten }, name: NAME, me: { id: "enno-sandmark", name: NAME }, week, wi: 0, abs: new Map(),
      eins, all, karten: [], total: 0, hinweise: [], onProfil: () => {}, wocheFreigegeben: true,
      best: { neueSeit: () => ({ neue: [] }), statusVon: () => ({ st: "offen" }), faellige: [] } } }));
    expect(/(\d+)\u00a0(?:Einsatz|Einsätze) · /.exec(html)[1]).toBe("1");
  });
});
