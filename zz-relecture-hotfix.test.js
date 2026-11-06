import { describe, it, expect } from "vitest";
import { weltFuerMa, zelleSichtbar, schichtFreigegeben, planSendenLage } from "../planSenden.js";
import { wKey } from "../../bestaetigung/logic.js";
import { wochenplanListe, wochenplanBestaetigen } from "../../bestaetigung/wochenplanBestaetigen.js";
import { naechsteAktion } from "../../ma/maPlanLogik.js";
import { weekEinsaetze } from "../../../lib/woche.js";
const ANNA = "Anna Muster", BERND = "Bernd Beispiel";
const STAMM = { mitarbeiter: [{ id: "ma-anna", name: ANNA }, { id: "ma-bernd", name: BERND }] };
const woche = (tag, monday, stand = {}) => ({ tag, monday, blocks: [{ titles: Array(7).fill("B"),
  days: Array(7).fill(null).map((_, d) => ({ sid: `s${d}`, uhrzeit: d < 4 ? "07:00-15:00" : "", ...(stand[d] ? { stand: { am: stand[d], von: "dispo" } } : {}) })),
  pers: [{ perDay: Array(7).fill(null).map((_, d) => (d < 4 ? { gemeldet: ANNA } : {})) },
         { perDay: Array(7).fill(null).map((_, d) => (d < 4 ? { gemeldet: BERND } : {})) }] }] });
const TAG = "02.11-08.11.26", MON = "2026-11-01T23:00:00.000Z", HEUTE = "2026-11-04";
const SENT = "2026-11-01T18:00:00.000Z";
const anna = (w) => w.blocks[0].pers[0].perDay;
describe("relecture", () => {
  it("R1 clé « ohne: » n'ouvre rien (visibilité ni freigabe)", () => {
    const ws = { ["ohne:" + wKey(TAG, ANNA)]: "b0:t0:p0" };
    expect(anna(weltFuerMa({ weeks: [woche(TAG, MON)] }, ANNA, ws, HEUTE).weeks[0]).slice(0, 4)).toEqual([{}, {}, {}, {}]);
    expect(schichtFreigegeben({ tag: TAG, monday: MON, name: ANNA, waState: ws })).toBe(false);
    expect(planSendenLage({ week: woche(TAG, MON), waState: ws, stammdaten: STAMM }).offen).toContain(ANNA);
  });
  it("R2 grain bloc-jour : un changement qui ne touche que Bernd aujourd'hui cache AUSSI la Schicht du jour d'Anna", () => {
    const w = woche(TAG, MON, { 2: "2026-11-04T06:30:00.000Z" });
    const ws = { [wKey(TAG, ANNA)]: SENT, [wKey(TAG, BERND)]: SENT };
    const z = anna(weltFuerMa({ weeks: [w] }, ANNA, ws, HEUTE).weeks[0]);
    expect(z[0].gemeldet).toBe(ANNA); expect(z[1].gemeldet).toBe(ANNA);
    expect(z[2]).toEqual({});            // aujourd'hui : disparue
    expect(z[3].gemeldet).toBe(ANNA);
    expect(planSendenLage({ week: w, waState: ws, stammdaten: STAMM }).veraltet).toEqual([ANNA, BERND]);
  });
  it("R3 nom en casse/espaces différents : la clé normalisée suffit", () => {
    const ws = { [wKey(TAG, "  anna MUSTER ")]: SENT };
    expect(anna(weltFuerMa({ weeks: [woche(TAG, MON)] }, ANNA, ws, HEUTE).weeks[0])[0].gemeldet).toBe(ANNA);
  });
  it("R4 envoi daté APRÈS stand.am → visible ; égal → visible", () => {
    const w = woche(TAG, MON, { 3: SENT });
    expect(anna(weltFuerMa({ weeks: [w] }, ANNA, { [wKey(TAG, ANNA)]: SENT }, HEUTE).weeks[0])[3].gemeldet).toBe(ANNA);
  });
  it("R5 stand.am illisible → visible (pas de faux caché)", () => {
    const w = woche(TAG, MON, { 3: "pas-une-date" });
    expect(anna(weltFuerMa({ weeks: [w] }, ANNA, { [wKey(TAG, ANNA)]: SENT }, HEUTE).weeks[0])[3].gemeldet).toBe(ANNA);
  });
  it("R6 la Dispo (monde brut) n'est pas touchée : weltFuerMa ne mute pas", () => {
    const w = woche(TAG, MON); const d = { weeks: [w] }; const snap = JSON.stringify(d);
    weltFuerMa(d, ANNA, {}, HEUTE); expect(JSON.stringify(d)).toBe(snap);
  });
  it("R7 après update, faellige inclut aussi un ancien « pendeln » (pas seulement l'update)", () => {
    const w = woche(TAG, "2026-11-08T23:00:00.000Z");
    const e = weekEinsaetze(w).filter((x) => x.name === ANNA);
    const m = new Map(e.map((x, i) => [x.id, { st: i === 0 ? "pendeln" : i === 1 ? "geaendert" : "bestaetigt" }]));
    const l = wochenplanListe(w, ANNA, m, { now: new Date("2026-11-04T10:00:00Z") });
    expect(l.aktualisiert.length).toBe(1);
    expect(l.faellige.map((x) => x.tag)).toEqual([0]);   // le « pendeln » part avec l'update
  });
  it("R8 bouton : gesperrt couvre aussi un update non freigegeben ; libellé unique", () => {
    expect(naechsteAktion({ schichten: 2, geaenderte: 1, freigegeben: false }).art).toBe("gesperrt");
    expect(naechsteAktion({ schichten: 2, faellige: 3 }).knopf).toBe("Wochenplan bestätigen");
    expect(naechsteAktion({ schichten: 2, geaenderte: 1 }).knopf).toBe("Wochenplan bestätigen");
  });
  it("R9 l'acte : bestätigt jamais réécrite — n = faellige + aktualisiert", async () => {
    const appels = [];
    const n = await wochenplanBestaetigen({ liste: { faellige: [], aktualisiert: [{ id: 1 }, { id: 2 }] },
      woche: async () => appels.push("woche"), einzeln: async (e) => appels.push(e.id) });
    expect(n).toBe(2); expect(appels).toEqual([1, 2]);
  });
});
