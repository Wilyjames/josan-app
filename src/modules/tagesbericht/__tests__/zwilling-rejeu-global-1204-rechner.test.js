// ============================================================
//  ZWILLING · REJEU GLOBAL — LE PILOTE ET SON WORKER (M10-A2, 04.12 ; lot G1-bis, clé zwilling:rejeu_global_1204).
//  Le VRAI code du Worker (rejeuGlobalRechner.worker.js) tourne ici derrière un faux `Worker` de Node : chaque message passe par
//  structuredClone (la copie structurée du navigateur) et arrive à la tâche suivante.
//  ① le résultat du Worker = celui du fil, à l'octet (Frist, Stufe, Stufe d'un signal, paliers) — donc = l'ancien jumeau (banc -gleich) ;
//  ② le verlauf part PAR MORCEAUX (≤ SENDE_ZEILEN lignes par message, jamais d'un bloc), une fois par lecture ; l'ordre des champs revient ;
//  ③ 2e « Simulieren » : rien n'est renvoyé, « avant » vient de la mémoire du Worker (un seul rejeu) ; autre verlauf : Worker neuf ;
//  ④ « Abbrechen » (pendant l'envoi, pendant le calcul) : Worker tué, { abgebrochen } ; ⑤ Worker absent, refusé, en panne, Änderung
//     non copiable : le même calcul sur le fil ; ⑥ relecture M3 : une erreur de `fortschritt` ne casse ni ne fausse le calcul ;
//  ⑦ sur le fil, un morceau annoncé (« yield 0 ») ne part plus en fin de tranche ; ⑧ relecture M3 : UNE règle pour l'en-tête
//     « Nebenwirkungen … in N Abläufen » et les listes (`andere`, `direkte`) — Stufe d'un signal comprise.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { aenderungAus } from "../rejeuReglage.js";
import { rejeuGlobalSchritte, rejeuGlobalErgebnisSchritte, rejeuGlobal, globalEinheiten, globalZeilen, _bancGlobalSpeicherLeeren } from "../rejeuGlobal.js";
import { globalRechnen, globalRechnenNetz, globalRechnerSchliessen, _bancGlobalWorkerSetzen, SENDE_ZEILEN } from "../../zwillingRechner/rejeuGlobalRechner.js";
import { regelVolumen } from "./browser/_regel-volumen.js";
import { VERLAUF } from "./_rejeu-global-daten.js";

const teil = (g, n) => { const ids = new Set(g.ablaeufe.slice(0, n).map((x) => x.id)); const f = (l) => l.filter((x) => x.ablauf_id == null || ids.has(x.ablauf_id));
  return { ...g, ablaeufe: g.ablaeufe.filter((x) => ids.has(x.id)), vorgaenge: f(g.vorgaenge), aktionen: f(g.aktionen), vorschlaege: f(g.vorschlaege || []) }; };
const GROSS = teil(regelVolumen(VERLAUF), 8);
const frisch = () => ({ ...GROSS });   // un verlauf « lu » neuf (un autre objet : une autre session)

/** Le faux Worker : le vrai module du Worker dans une portée `self` à lui ; messages copiés (structuredClone), remis à la tâche suivante. */
let geboren; let journal; let naechsterStirbt; let nr = 0;
async function fabrik() {
  const zu = { tot: false };
  const w = { onmessage: null, onerror: null, onmessageerror: null, gesendet: [], zu,
    postMessage(m) { const k = structuredClone(m); w.gesendet.push(k); journal.push(k); setTimeout(() => { if (!zu.tot && scope.onmessage) scope.onmessage({ data: k }); }, 0); },
    terminate() { zu.tot = true; } };
  const scope = { onmessage: null, postMessage(m) { const k = structuredClone(m); setTimeout(() => { if (!zu.tot && w.onmessage) w.onmessage({ data: k }); }, 0); } };
  const vorher = globalThis.self;
  globalThis.self = scope;
  nr += 1;
  await import(/* @vite-ignore */ `../../zwillingRechner/rejeuGlobalRechner.worker.js?n=${nr}`);   // une instance du module par Worker
  globalThis.self = vorher;
  return w;
}
let vorrat = [];
const werkstatt = () => { const w = vorrat.shift(); if (!w) throw new Error("kein Worker"); geboren.push(w); if (naechsterStirbt) { naechsterStirbt = false; const echt = w.postMessage; w.postMessage = (m) => { if (m.typ === "rechnen") setTimeout(() => w.onerror({ preventDefault() {} }), 0); else echt(m); }; } return w; };
const A = (e, v) => aenderungAus(e, v);
const FRIST = { art: "frist", ablaufId: "urlaubsantrag", nr: 2, wert: 20 };
const STUFE = { art: "stufe", ablaufId: "krankmeldung", nr: null, wert: 3 };
const PALIERS = { art: "eskalation", ablaufId: "urlaubsantrag", nr: 2, wert: ["erinnerung:2", "vertretung:3", "leitung:5"] };
const lauf = (v, a, opts = {}) => globalRechnenNetz(v, a, { gesamt: globalEinheiten(v), faden: () => rejeuGlobalSchritte(v, a), ...opts });
const amFaden = (v, a) => { _bancGlobalSpeicherLeeren(); return JSON.stringify(rejeuGlobal(v, a, { speicher: false })); };

beforeEach(async () => { geboren = []; journal = []; naechsterStirbt = false; vorrat = []; for (let i = 0; i < 3; i += 1) vorrat.push(await fabrik()); _bancGlobalWorkerSetzen(werkstatt); _bancGlobalSpeicherLeeren(); });
afterEach(() => { globalRechnerSchliessen(); _bancGlobalWorkerSetzen(null); });

describe("ZWILLING · rejeu global — le pilote et son Worker (G1-bis)", () => {
  it("① ② le Worker rend le résultat du fil à l'octet ; le verlauf part par morceaux, dans l'ordre des champs", async () => {
    const v = frisch();
    for (const e of [FRIST, STUFE, PALIERS]) {
      const a = A(e, v);
      expect(a.fehler, JSON.stringify(e)).toBeFalsy();
      const prozent = [];
      const x = await lauf(v, a, { fortschritt: (f, g) => prozent.push([f, g]) }).ergebnis;
      expect(x.worker).toBe(true);
      expect(JSON.stringify(x.wert)).toBe(amFaden(v, a));
      expect(x.wert.global).toBe(true);
      expect(prozent[prozent.length - 1]).toEqual([globalEinheiten(v), globalEinheiten(v)]);
    }
    expect(geboren.length).toBe(1);   // un seul Worker pour ce verlauf
    const teile = journal.filter((m) => m.typ === "teil");
    expect(journal[0].typ).toBe("kopf");
    expect(teile.length).toBeGreaterThan(5);
    expect(Math.max(...teile.map((m) => m.zeilen.length))).toBeLessThanOrEqual(SENDE_ZEILEN);
    for (const k of ["vorgaenge", "aktionen"]) expect(k in journal[0].kopf, k).toBe(false);   // jamais d'un bloc
    expect(teile.filter((m) => m.feld === "vorgaenge").reduce((n, m) => n + m.zeilen.length, 0)).toBe(v.vorgaenge.length);
    expect(journal.filter((m) => m.typ === "fertig").map((m) => m.reihe)).toEqual([Object.keys(v)]);
    expect(journal.filter((m) => m.typ === "kopf").length).toBe(1);   // ③ envoyé UNE fois pour trois « Simulieren »
    expect(journal.filter((m) => m.typ === "rechnen").length).toBe(3);
  }, 120000);

  it("③ un autre verlauf lu : l'ancien Worker est tué, un neuf naît ; globalRechnerSchliessen le tue", async () => {
    const v1 = frisch(); const v2 = frisch();
    await lauf(v1, A(STUFE, v1)).ergebnis;
    await lauf(v2, A(STUFE, v2)).ergebnis;
    expect(geboren.length).toBe(2);
    expect(geboren[0].zu.tot).toBe(true);
    expect(geboren[1].zu.tot).toBe(false);
    globalRechnerSchliessen();
    expect(geboren[1].zu.tot).toBe(true);
  }, 120000);

  it("④ « Abbrechen » pendant l'envoi puis pendant le calcul : { abgebrochen }, Worker tué, rien n'est rendu ; le clic suivant repart", async () => {
    const v = frisch(); const a = A(FRIST, v);
    const l1 = lauf(v, a, { ruhe: () => new Promise((r) => { setTimeout(r, 0); }) });
    setTimeout(() => l1.abbrechen(), 0);
    await expect(l1.ergebnis).rejects.toEqual({ abgebrochen: true });
    const l2 = lauf(v, a);
    const warten = async () => { while (!journal.some((m) => m.typ === "rechnen")) await new Promise((r) => { setTimeout(r, 0); }); };
    await warten();
    l2.abbrechen();
    await expect(l2.ergebnis).rejects.toEqual({ abgebrochen: true });
    expect(geboren.every((w) => w.zu.tot)).toBe(true);
    const x = await lauf(v, a).ergebnis;
    expect(x.worker).toBe(true);
    expect(JSON.stringify(x.wert)).toBe(amFaden(v, a));
  }, 120000);

  it("⑤ sans Worker, Worker refusé, en panne, Änderung non copiable : le même calcul sur le fil", async () => {
    const v = frisch(); const a = A(FRIST, v); const soll = amFaden(v, a);
    _bancGlobalWorkerSetzen(null);
    let x = await lauf(v, a).ergebnis;
    expect([x.worker, JSON.stringify(x.wert)]).toEqual([false, soll]);
    _bancGlobalWorkerSetzen(() => { throw new Error("CSP"); });
    _bancGlobalSpeicherLeeren();
    x = await lauf(v, a).ergebnis;
    expect([x.worker, JSON.stringify(x.wert)]).toEqual([false, soll]);
    _bancGlobalWorkerSetzen(werkstatt);
    naechsterStirbt = true; _bancGlobalSpeicherLeeren();
    x = await lauf(v, a).ergebnis;
    expect([x.worker, JSON.stringify(x.wert)]).toEqual([false, soll]);
    expect(geboren[0].zu.tot).toBe(true);
    _bancGlobalSpeicherLeeren();
    x = await lauf(v, { ...a, nichtKopierbar: () => {} }).ergebnis;   // DataCloneError à l'envoi
    expect(x.worker).toBe(false);
    expect(x.wert.global).toBe(true);
    x = await lauf(v, a, { mitWorker: false }).ergebnis;
    expect(x.worker).toBe(false);
  }, 120000);

  it("⑥ une erreur de fortschritt ne casse ni ne fausse le calcul (fil et Worker)", async () => {
    const v = frisch(); const a = A(STUFE, v); const soll = amFaden(v, a);
    const kaputt = () => { throw new Error("affichage"); };
    _bancGlobalSpeicherLeeren();
    const f = await globalRechnen(rejeuGlobalSchritte(v, a, { speicher: false }), { gesamt: globalEinheiten(v), fortschritt: kaputt }).ergebnis;
    expect(JSON.stringify(f.wert)).toBe(soll);
    const w = await lauf(v, a, { fortschritt: kaputt }).ergebnis;
    expect([w.worker, JSON.stringify(w.wert)]).toEqual([true, soll]);
    // une erreur DU CALCUL reste { fehler: true } (jamais confondue avec la barre)
    const boese = (function* g() { yield 1; throw new Error("calcul"); })();
    await expect(globalRechnen(boese, {}).ergebnis).rejects.toEqual({ fehler: true });
  }, 120000);

  it("⑦ sur le fil : un morceau annoncé par « yield 0 » ne part pas en fin de tranche (hier : après 12 ms pleins)", async () => {
    let uhr = 0; const vorher = performance.now; performance.now = () => uhr;
    try {
      const starts = [];   // pour chaque morceau lourd : le temps déjà passé dans sa tranche
      let tranche = 0;
      const gen = (function* g() {
        for (let i = 0; i < 5; i += 1) { uhr += 5; yield 1; }                 // des passages de 5 ms : le morceau lourd arrive 10 ms après le début de sa tranche
        yield 0; starts.push(uhr - tranche); uhr += 40;                        // un morceau lourd annoncé
        yield 0; starts.push(uhr - tranche); uhr += 40; yield 0;
        return "fin";
      })();
      const x = await globalRechnen(gen, { ruhe: async () => { tranche = uhr; }, budgetMs: 12 }).ergebnis;
      expect(x.wert).toBe("fin");
      expect(Math.max(...starts)).toBeLessThan(12 / 3 + 0.001);   // hier : jusqu'à 12 ms avant le morceau
    } finally { performance.now = vorher; }
  });

  it("⑧ UNE règle : l'en-tête « Nebenwirkungen … in N Abläufen » compte les Abläufe de la liste `andere` ; Stufe d'un signal : effets directs à part", () => {
    const leer = { summe: null, bericht: null };
    const g = (ablauf, signal, schluessel, zustand) => ({ ablauf_id: ablauf, signal, schluessel, aktion: schluessel.split(":")[0], zustand, stufe: 2 });
    const plan = (a) => ({ a, stichtag: "2026-12-02", von: "2026-11-04", ein: {} });
    const hv = { verspaetung: null, last: [], gekappt: false };
    const fertig = (gen) => { let x = gen.next(); while (!x.done) x = gen.next(); return x.value; };
    // Stufe du signal S : dans B, seul un rappel DE CE SIGNAL avance (effet direct, un retard évité) ; dans C, un geste d'un autre signal change (effet de bord)
    const a = { art: "stufe", stufeArt: "signal", signal: "glocke:s", ablaufId: null };
    const ra = { ...leer, aktionen: [g("b", "glocke:s", "erinnern:b1:1", "wartet"), g("c", "glocke:x", "weitergeben:c1", "wartet")] };
    const rn = { ...leer, aktionen: [g("c", "glocke:x", "weitergeben:c1", "ausgefuehrt")] };
    const r = fertig(rejeuGlobalErgebnisSchritte(plan(a), ra, rn, hv));
    expect(r.andere.map((x) => x.ablauf_id)).toEqual(["c"]);
    expect(r.direkte.map((x) => x.ablauf_id)).toEqual(["b"]);          // hier : B listé sous « Nebenwirkungen » avec un en-tête à 0
    expect(r.nebenwirkung).toEqual({ ablaeufe: r.andere.length, gesten: 1 });
    expect(globalZeilen(r).find((z) => z.key === "neben").text).toBe("Nebenwirkungen in anderen Abläufen: 1 Geste in 1 Ablauf");
    // Stufe d'un Ablauf : l'Ablauf touché dans `direkte`, les autres dans `andere` — chaque Ablauf qui change une seule fois
    const a2 = { art: "stufe", stufeArt: "ablauf", ablaufId: "b" };
    const r2 = fertig(rejeuGlobalErgebnisSchritte(plan(a2), ra, rn, hv));
    expect(r2.direkte.map((x) => x.ablauf_id)).toEqual(["b"]);
    expect(r2.andere.map((x) => x.ablauf_id)).toEqual(["c"]);
    expect(r2.nebenwirkung.ablaeufe).toBe(r2.andere.length);
    for (const x of [r, r2]) expect([...x.direkte, ...x.andere].map((y) => y.ablauf_id).sort()).toEqual(x.ablaeufe.map((y) => y.ablauf_id).sort());
  });
});
