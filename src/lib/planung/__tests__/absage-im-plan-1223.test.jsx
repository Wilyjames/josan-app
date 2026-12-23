// Z5 (23.12.2026, planung:absage_im_plan_1223) — le Wochenplan lit « Kann nicht ». DONNÉES INVENTÉES.
import { afterEach, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import { schalterLeserSetzen } from "../../schalterKarte.js";
import { ABSAGE_IM_PLAN, absagePruefer } from "../absageImPlan1223.js";
import { SCHICHT_SCHUTZ_SCHALTER, bestaetigteVerlierer, schutzMengeTor, schutzTor, schutzZusatz } from "../bestaetigteSchichtSchutz.js";
import { DOCH_KOPF } from "../../../modules/maHeute/tagesStand.js";
import KannNichtMarke from "../../../modules/bestaetigung/components/KannNichtMarke1223.jsx";
import { wochenBilanz } from "../../../modules/bestaetigung/logic.js";
import NichtGesendetMarke from "../../../modules/einsatzsteuerung/components/NichtGesendetMarke.jsx";

const TAG = "21.12-27.12.26", A = { name: "Probe Eins", maId: "p1" }, B = { name: "Probe Zwei", maId: "p2" };
const WEEK = { tag: TAG, monday: "2026-12-21", blocks: [{ titles: ["", "", "", "Probe Gbf"], days: [{}, {}, {}, { uhrzeit: "07:00-15:00" }],
  pers: [A, B].map((p) => ({ perDay: [null, null, null, { gemeldet: p.name, maId: p.maId, abgerechnet: p.name, abMaId: p.maId }] })) }] };
const CONF2 = Object.fromEntries([A, B].map((p, i) => [`${TAG}_${p.maId}`, { schichten: { [`b0:t3:p${i}`]: { st: "bestaetigt", ts: "2026-12-23T18:00:00.000Z" } } }]));
const STATUS = (ts = "2026-12-23T18:00:00.000Z") => new Map([[`${TAG}_0_3_0`, { st: "bestaetigt", ts }], [`${TAG}_0_3_1`, { st: "bestaetigt", ts }]]);
const absage = (p, tagText = "24.12.26", ts = "2026-12-24T05:24:00.000Z") => ({ id: "m" + ts, from: "ma", maId: p.maId, name: p.name, text: `✋ ABSAGE · Probe Gbf · Donnerstag ${tagText}: Motif secret`, ts });
const an = (...k) => schalterLeserSetzen(() => Object.fromEntries(k.map((x) => [x, "an"])));
const pr = (msgs, x = {}) => absagePruefer({ msgs, week: WEEK, statusMap: STATUS(), ...x });
afterEach(() => schalterLeserSetzen(null));

describe("le juge", () => {
  it("clé éteinte, messages non lus, aucun message : rien", () => {
    expect(pr([absage(A)])(A, 0, 3, 0)).toBe(null);
    an(ABSAGE_IM_PLAN); expect(pr(null)(A, 0, 3, 0)).toBe(null); expect(pr([])(A, 0, 3, 0)).toBe(null);
  });
  it("sa Schicht, ce jour-là ; l'année courte ou longue ; pas le collègue, pas un autre jour", () => {
    an(ABSAGE_IM_PLAN);
    for (const t of ["24.12.26", "24.12.2026"]) expect(pr([absage(A, t)])(A, 0, 3, 0)).toBeTruthy();
    expect(pr([absage(A)])(B, 0, 3, 1)).toBe(null); expect(pr([absage(A, "25.12.26")])(A, 0, 3, 0)).toBe(null);
    expect(pr([absage(A)], { maIdVon: (n) => (n === A.name ? "p1" : null) })({ name: A.name }, 0, 3, 0)).toBeTruthy();
    expect(pr([absage(A)])({ name: A.name }, 0, 3, 0)).toBe(null);   // sans identifiant sûr : on ne devine pas
  });
  it("« doch kommen » ou une confirmation plus récente l'annule", () => {
    an(ABSAGE_IM_PLAN);
    expect(pr([absage(A), { from: "ma", maId: "p1", text: `${DOCH_KOPF}Probe Gbf · Donnerstag 24.12.26`, ts: "2026-12-24T05:30:00.000Z" }])(A, 0, 3, 0)).toBe(null);
    expect(pr([absage(A)], { statusMap: STATUS("2026-12-24T05:40:00.000Z") })(A, 0, 3, 0)).toBe(null);
  });
});

describe("« Bestätigte Schicht ändern? »", () => {
  const tor = (entfallen, abgesagt) => { const frage = vi.fn(async () => false); return [schutzTor({ durch: { current: false }, conf2: CONF2, week: WEEK, bi: 0, pi: entfallen === A ? 0 : 1, d: 3, entfallen: [entfallen], frage, weiter() {}, abgesagt }), frage.mock.calls.length]; };
  it("après « Kann nicht » : aucune question ; le collègue confirmé : toujours la question ; sans le juge : comme hier", () => {
    an(ABSAGE_IM_PLAN, SCHICHT_SCHUTZ_SCHALTER); const abgesagt = pr([absage(A)]);
    expect(tor(A, abgesagt)).toEqual([false, 0]); expect(tor(B, abgesagt)).toEqual([true, 1]); expect(tor(A)).toEqual([true, 1]);
    expect(bestaetigteVerlierer({ entfallen: [A], conf2: CONF2, weekTag: TAG, bi: 0, d: 3, pi: 0 })).toHaveLength(1);
  });
  it("plusieurs cases d'un coup : seul le collègue confirmé est compté", () => {
    an(ABSAGE_IM_PLAN, SCHICHT_SCHUTZ_SCHALTER); const abgesagt = pr([absage(A)]), ziele = [{ bi: 0, pi: 0, d: 3, person: A }, { bi: 0, pi: 1, d: 3, person: B }];
    const z = schutzZusatz({ conf2: CONF2, week: WEEK, ziele, abgesagt }); expect(z).toContain("Probe Zwei"); expect(z).not.toContain("Probe Eins");
    expect(schutzMengeTor({ durch: {}, conf2: CONF2, week: WEEK, ziele: [ziele[0]], frage: async () => false, weiter() {}, abgesagt })).toBe(false);
  });
});

it("la marque : l'heure, jamais le motif ; sans Absage, rien", () => {
  const h = renderToStaticMarkup(createElement(KannNichtMarke, { absage: absage(A) }));
  expect(h).toContain("kann nicht 06:24"); expect(h).not.toContain("secret");
  expect(renderToStaticMarkup(createElement(KannNichtMarke, {}))).toBe("");
});

it("la carte de la semaine : la case dit qui, sans qu'on la nomme ; une icône, l'heure au survol, jamais le motif ; clé éteinte, rien", () => {
  expect([pr([absage(A)]).gibt, pr([absage(A)]).zelle(0, 3, 0)]).toEqual([false, null]);
  an(ABSAGE_IM_PLAN); const p = pr([absage(A)]);
  expect(p.gibt).toBe(true); expect(p.zelle(0, 3, 0)).toBeTruthy(); expect(p.zelle(0, 3, 1)).toBe(null); expect(p.zelle(0, 2, 0)).toBe(null); expect(p.zelle(7, 3, 0)).toBe(null);
  const h = renderToStaticMarkup(createElement(NichtGesendetMarke, { grund: p.zelle(0, 3, 0) }));
  expect(h).toContain("✋"); expect(h).toContain("kann nicht 06:24"); expect(h).not.toContain("secret");
});

it("« 1/2 Leute bestätigt » et les heures : une Absage n'est pas une confirmation ; la carte d'origine reste intacte", () => {
  const stat = STATUS(), avant = wochenBilanz(WEEK, stat); expect(avant.gruen).toBe(2);
  expect(pr([absage(A)]).statusMap).toBe(null);
  an(ABSAGE_IM_PLAN); const p = pr([absage(A)], { statusMap: stat }), b = wochenBilanz(WEEK, p.statusMap);
  expect([b.gruen, b.gesamt, b.minuten]).toEqual([1, 2, avant.minuten / 2]); expect(wochenBilanz(WEEK, stat)).toEqual(avant);
});
