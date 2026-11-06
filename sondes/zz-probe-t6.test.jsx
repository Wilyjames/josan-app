// SONDE adverse T6 (relecture de 12226e080) — DONNÉES INVENTÉES, aucun réseau.
process.env.TZ = "Europe/Berlin";
import { describe, it, expect, afterEach } from "vitest";

globalThis.window = globalThis.window || { addEventListener() {}, removeEventListener() {}, location: { href: "http://localhost/", search: "" } };
globalThis.document = globalThis.document
  || { addEventListener() {}, removeEventListener() {}, hidden: false, documentElement: { style: {}, classList: { add() {}, remove() {} } } };
globalThis.localStorage = globalThis.localStorage || { getItem: () => null, setItem() {}, removeItem() {}, key: () => null, length: 0 };

const PS = await import("../../modules/einsatzsteuerung/planSenden.js");
const { wKey } = await import("../../modules/bestaetigung/logic.js");
const { gleicherName, namensSchluessel } = await import("../../lib/format.js");
const { planModell } = await import("../../lib/planNachricht.js");
const { urlaubFreigabenLesen } = await import("../../modules/verwaltung/urlaubFreigabenLesen.js");
const { leseFehlerMelden, leseFehlerFrei, leseFehlerFuer } = await import("../../lib/leseFehler.js");
const ST = await import("../../lib/sitzung-tot.js");

const tp = () => ({ uhrzeit: "07:00-15:00", kunde: "K", status: "" });
const z = (gm, maId) => ({ funktion: "SAKRA", gemeldet: gm, ...(maId ? { maId } : {}) });
const leer = () => [{}, {}, {}, {}, {}, {}, {}];
const T = "2026-11-05T10:00:00Z";
const log = (k, v) => console.log(`PROBE6 ${k} ${JSON.stringify(v)}`);
const schreib = PS.waSchluesselZuSchreiben || PS.waSchluesselImText;

const welt = (TAG, MON, zeilen) => ({ tag: TAG, monday: MON, blocks: [{ addr: "S", titles: ["B", "B", "B", "B", "B", "B", "B"],
  days: [tp(), tp(), tp(), tp(), tp(), tp(), tp()], pers: zeilen.map((p) => ({ perDay: p })) }] });
const klick = async (W, SD, ws, extra = {}) => {
  let msgs = []; let neu = { ...ws };
  await PS.planAnAlleSenden({ week: W, wi: 0, hinweise: {}, stammdaten: SD, wochen: [W], eins: PS.planSendenEinsaetze(W), nurNeue: true, waState: ws,
    setMsgs: (f) => { msgs = f([]); return true; }, setWaState: (f) => { neu = f(neu); return true; }, toast: () => {},
    bestaetigen: async () => true, meldeAlle: async () => {}, antraege: [], freigaben: {}, statusMap: new Map(), ...extra });
  return { msgs, ws: neu };
};

for (const [TAG, MON] of [["09.11-15.11.26", "2026-11-08T23:00:00.000Z"], ["30.11-06.12.26", "2026-11-29T23:00:00.000Z"]]) {
  describe(`faux négatifs (${TAG})`, () => {
    it("A · homonymes Max/Maxi, deux fiches : les deux wa.me partis, `max muster` jamais écrit", async () => {
      const SD = { mitarbeiter: [{ id: "ma-1", name: "Maxi Muster" }, { id: "ma-2", name: "Max Muster" }] };
      const p1 = leer(); p1[2] = z("Max Muster", "ma-1"); p1[3] = z("Maxi Muster", "ma-1");
      const p2 = leer(); p2[4] = z("Max Muster", "ma-2");
      const W = welt(TAG, MON, [p1, p2]);
      const eins = PS.personenKanon(PS.planSendenEinsaetze(W), SD).eins;
      const names = [...new Set(eins.map((e) => e.name))].sort();
      let ws = {};
      for (const n of names) for (const k of schreib(W, eins, n)) ws[k] = T;   // chaque destinataire reçoit son wa.me
      const lage = PS.planSendenLage({ week: W, waState: ws, stammdaten: SD });
      const nSent = names.filter((n) => PS.waSchluesselImText(W, eins, n).every((k) => !!ws[k]));
      const r = await klick(W, SD, ws);
      const lage2 = PS.planSendenLage({ week: W, waState: r.ws, stammdaten: SD });
      log("A", { names, keys: Object.keys(ws), zuSenden: lage.zuSenden, waGesendet: nSent, inapp: r.msgs.map((m) => m.name), apres: lage2.zuSenden });
      expect(Object.keys(ws)).not.toContain(wKey(TAG, "Max Muster"));
      expect(lage.zuSenden.length).toBe(2);
      expect(lage2.zuSenden).toEqual([]);   // l'in-app (les deux dans le même lot) solde
    });
    it("B · cellule « Jon Doe » sans maId ET sans fiche : John Doe reste « à envoyer » à chaque clic", async () => {
      const SD = { mitarbeiter: [{ id: "ma-7", name: "John Doe" }] };
      const p = leer(); p[0] = z("Jon Doe", "ma-7"); p[1] = z("John Doe", "ma-7");
      const q = leer(); q[2] = z("Jon Doe");
      const W = welt(TAG, MON, [p, q]);
      let ws = {}; const envois = [];
      for (let i = 0; i < 3; i++) { const r = await klick(W, SD, ws); ws = r.ws; envois.push(r.msgs.map((m) => m.name)); }
      const lage = PS.planSendenLage({ week: W, waState: ws, stammdaten: SD });
      log("B", { envois, keys: Object.keys(ws), zuSenden: lage.zuSenden, ohneAkte: lage.alle.filter((x) => !lage.mitFiche.includes(x)) });
      expect(envois).toEqual([["John Doe"], ["John Doe"], ["John Doe"]]);
      expect(lage.zuSenden).toEqual(["John Doe"]);
    });
    it("C · semaine suivante, même nom : les clés ne se croisent pas", () => {
      const SD = { mitarbeiter: [{ id: "ma-1", name: "Ali" }] };
      const a = leer(); a[0] = z("Ali", "ma-1");
      const W1 = welt(TAG, MON, [a]);
      const W2 = welt("16.11-22.11.26", "2026-11-15T23:00:00.000Z", [a]);
      const k1 = schreib(W1, PS.personenKanon(PS.planSendenEinsaetze(W1), SD).eins, "Ali");
      log("C", { k1 });
      expect(k1).toEqual([wKey(TAG, "Ali")]);
      expect(PS.planSendenLage({ week: W2, waState: Object.fromEntries(k1.map((k) => [k, T])), stammdaten: SD }).zuSenden).toEqual(["Ali"]);
    });
  });
}

//  D · fuzz : une clé écrite ⇒ TOUTES les cellules de ce nom sont dans un texte parti
describe("D · fuzz : aucune clé écrite pour une cellule hors texte", () => {
  const POOL = ["Ali", "Alina", "ali", "José  Díaz", "Jose Diaz", "josé díaz", "Max Muster", "Maxi Muster", "Max  Muster", "Jon Doe", "John Doe"];
  const IDS = ["ma-1", "ma-2", "ma-3", "ma-4", "", ""];
  let seed = 7; const rnd = (n) => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return (((t ^ (t >>> 14)) >>> 0) % n); };   // mulberry32
  it("1500 mondes, wa.me et in-app", async () => {
    let welten = 0, nNames = 0, nMsgs = 0, toasts = {}, keysWa = 0, keysApp = 0, fpWa = 0, fpApp = 0, textOk = 0, fnWa = 0; const bsp = [];
    for (let w = 0; w < 1500; w++) {
      const rows = [];
      for (let r = 0; r < 2 + rnd(4); r++) { const p = leer(); for (let d = 0; d < 7; d++) if (rnd(3) === 0) p[d] = z(POOL[rnd(POOL.length)], IDS[rnd(IDS.length)]); rows.push(p); }
      const W = welt("09.11-15.11.26", "2026-11-08T23:00:00.000Z", rows);
      const SD = { mitarbeiter: ["ma-1", "ma-2", "ma-3", "ma-4"].filter(() => rnd(4) !== 0).map((id) => ({ id, name: POOL[rnd(POOL.length)] })) };
      const roh = PS.planSendenEinsaetze(W); if (!roh.length) continue; welten++;
      const eins = PS.personenKanon(roh, SD).eins;
      const names = [...new Set(eins.map((e) => namensSchluessel(e.name)))].map((k) => eins.find((e) => namensSchluessel(e.name) === k).name);
      // wa.me : un destinataire à la fois
      const imText = (n) => { const P = planModell(n, W, eins, 0, {}, SD, {}); return P.tage.reduce((s, t) => s + t.einsaetze.length, 0); };
      let alle = {};
      nNames += names.length;
      for (const n of names) {
        const mine = eins.filter((e) => gleicherName(e.name, n));
        if (imText(n) === mine.length) textOk++;
        for (const k of schreib(W, eins, n)) {
          keysWa++; alle[k] = 1;
          const hors = eins.filter((e) => wKey(W.tag, e.zellName || e.name) === k && !gleicherName(e.name, n));
          if (hors.length) { fpWa++; if (bsp.length < 3) bsp.push({ an: n, k, hors: hors.map((e) => [e.name, e.zellName, e.maId]) }); }
        }
      }
      // faux négatif : tout le monde a reçu son wa.me, une clé manque encore
      const fehlt = [...new Set(eins.map((e) => wKey(W.tag, e.zellName || e.name)))].filter((k) => !alle[k]);
      if (fehlt.length) fnWa++;
      // in-app (nurNeue: false, tout le monde avec fiche)
      let msgs = [], ws = {};
      await PS.planAnAlleSenden({ week: W, wi: 0, hinweise: {}, stammdaten: SD, wochen: [W], eins: roh, waState: {}, nurNeue: false,
        setMsgs: (f) => { msgs = f([]); return true; }, setWaState: (f) => { ws = f(ws); return true; }, toast: (t) => { const k = String(t).slice(0, 40); toasts[k] = (toasts[k] || 0) + 1; },
        bestaetigen: async () => true, meldeAlle: async () => {}, antraege: [], freigaben: {}, statusMap: new Map() });
      nMsgs += msgs.length;
      const an = msgs.map((m) => m.name);
      for (const k of Object.keys(ws)) {
        keysApp++;
        const hors = eins.filter((e) => wKey(W.tag, e.zellName || e.name) === k && !an.some((n) => gleicherName(e.name, n)));
        if (hors.length) { fpApp++; if (bsp.length < 6) bsp.push({ inapp: an, k, hors: hors.map((e) => [e.name, e.zellName, e.maId]) }); }
      }
    }
    log("D", { welten, nNames, nMsgs, keysWa, keysApp, fpWa, fpApp, textOk, fnWa, bsp });
    expect(fpWa).toBe(0);
    expect(fpApp).toBe(0);
  });
});

describe("E · M1' — le clic et la ligne", () => {
  const TAG = "09.11-15.11.26", MON = "2026-11-08T23:00:00.000Z";
  const W = welt(TAG, MON, [[z("Anna Muster", "ma-anna"), {}, {}, {}, {}, {}, {}], [z("Bernd B", "ma-b"), {}, {}, {}, {}, {}, {}]]);
  const SD = { mitarbeiter: [{ id: "ma-anna", name: "Anna Muster" }, { id: "ma-b", name: "Bernd B" }] };
  const antraege = [{ id: "u1", typ: "urlaub", name: "Anna Muster", mitarbeiterId: "ma-anna", von: "2026-11-09", bis: "2026-11-09", status: "genehmigt" }];
  const au = [{ id: "a1", typ: "krank", name: "Bernd B", mitarbeiterId: "ma-b", von: "2026-11-09", bis: "2026-11-09", status: "genehmigt" }];
  const FG = { u1: { status: "freigegeben" } };
  const run = async (stand, lesen, ant = antraege) => {
    const fLigne = stand === "gelesen" ? FG : undefined;
    const ausser = PS.planAusschluss({ statusMap: new Map(), antraege: ant, freigaben: fLigne, monday: MON });
    const lage = PS.planSendenLage({ week: W, waState: {}, stammdaten: SD, ausser });
    let msgs = [], gelesen = 0;
    await PS.planAnAlleSenden({ week: W, wi: 0, hinweise: {}, stammdaten: SD, wochen: [W], eins: lage.einsaetze, nurNeue: true, waState: {},
      setMsgs: (f) => { msgs = f([]); return true; }, setWaState: () => true, toast: () => {}, bestaetigen: async () => true,
      meldeAlle: async () => {}, antraege: ant, statusMap: new Map(), freigabenStand: stand,
      freigabenLesen: async () => { gelesen++; return lesen; } });
    return { ligne: lage.zuSenden, clic: msgs.map((m) => m.name), relu: gelesen };
  };
  it("tous les états", async () => {
    const out = {
      gelesen_relu_ok: await run("gelesen", { stand: "gelesen", freigaben: FG }),
      gelesen_relu_fehler: await run("gelesen", { stand: "fehler", freigaben: null }),
      fehler_relu_ok: await run("fehler", { stand: "gelesen", freigaben: FG }),
      laedt_relu_ok: await run("laedt", { stand: "gelesen", freigaben: FG }),
      laedt_relu_fehler: await run("laedt", { stand: "fehler", freigaben: null }),
      undefined_relu_ok: await run(undefined, { stand: "gelesen", freigaben: FG }),
      fehler_AU: await run("fehler", { stand: "gelesen", freigaben: FG }, [...antraege, ...au]),
    };
    log("E", out);
    expect(out.fehler_relu_ok.clic).toEqual(out.fehler_relu_ok.ligne);
    expect(out.gelesen_relu_ok.clic).toEqual(out.gelesen_relu_ok.ligne);
    expect(out.gelesen_relu_fehler.clic).toEqual(out.gelesen_relu_fehler.ligne);   // eins = lage.einsaetze : le clic ⊆ la ligne
    expect(out.fehler_AU.clic).toEqual(["Anna Muster"]);                          // l'AU de Bernd écarte toujours
  });
});

describe("F · m-401", () => {
  const e401 = { status: 401, code: "42501", message: "permission denied for table app_state" };
  //  le chemin exact de storage.js:491 (catch de sGet) : 401 → sitzungTotMelden(), PAS leseFehlerMelden ; repli miroir
  const lesenWie491 = (miroir) => async (key) => { if (ST.istSitzungTot(e401)) ST.sitzungTotMelden(); else leseFehlerMelden(key, e401); return miroir; };
  afterEach(() => { ST.sitzungWiederDa(); leseFehlerFrei("state:verwaltung"); delete globalThis.window.storage; });
  it("garde levé par CETTE lecture → fehler (ce qui est annoncé)", async () => {
    globalThis.window.storage = { sitzungBeenden: () => new Promise(() => {}) };   // refresh en cours
    const r = await urlaubFreigabenLesen({ lesen: lesenWie491({ urlaubFreigaben: { u1: { status: "offen" } } }) });
    log("F1", { stand: r.stand, registre: !!leseFehlerFuer("state:verwaltung") });
    expect(r.stand).toBe("fehler");
  });
  it("401 pendant la Schonfrist (refresh « sans effet » juste avant) : le garde ne se lève pas → « gelesen » sur le miroir", async () => {
    globalThis.window.storage = { sitzungBeenden: () => Promise.resolve(false) };
    ST.sitzungTotMelden(); await new Promise((r) => setTimeout(r, 0));   // 1er 401 → refresh rend false → sperreBis = +5 s, gemeldet = false
    const r = await urlaubFreigabenLesen({ lesen: lesenWie491({ urlaubFreigaben: {} }) });
    log("F2", { stand: r.stand, freigaben: r.freigaben, garde: ST.sitzungTotSchonGemeldet(), registre: !!leseFehlerFuer("state:verwaltung") });
    expect(r.stand).toBe("gelesen");   // CONSTAT : le trou demeure dans la fenêtre de grâce
  });
  it("autres clés : state:antraege et conf2 sur 401 ne s'inscrivent nulle part", async () => {
    globalThis.window.storage = { sitzungBeenden: () => new Promise(() => {}) };
    await lesenWie491([])("state:antraege");
    log("F3", { antraege: !!leseFehlerFuer("state:antraege"), conf2: !!leseFehlerFuer("state:conf2") });
    expect(leseFehlerFuer("state:antraege")).toBeNull();
  });
});
