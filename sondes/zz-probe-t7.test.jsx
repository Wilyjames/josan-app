// SONDE adverse T7 (relecture de cb83d208b) — DONNÉES INVENTÉES, aucun réseau.
/* global process */
process.env.TZ = "Europe/Berlin";
import { describe, it, expect, afterEach } from "vitest";

globalThis.window = globalThis.window || { addEventListener() {}, removeEventListener() {}, location: { href: "http://localhost/", search: "" } };
globalThis.document = globalThis.document
  || { addEventListener() {}, removeEventListener() {}, hidden: false, documentElement: { style: {}, classList: { add() {}, remove() {} } } };
globalThis.localStorage = globalThis.localStorage || { getItem: () => null, setItem() {}, removeItem() {}, key: () => null, length: 0 };

const PS = await import("../../modules/einsatzsteuerung/planSenden.js");
const { wKey } = await import("../../modules/bestaetigung/logic.js");
const { gleicherName, namensSchluessel } = await import("../../lib/format.js");
const { urlaubFreigabenLesen } = await import("../../modules/verwaltung/urlaubFreigabenLesen.js");
const { leseFehlerMelden, leseFehlerFrei, leseFehlerFuer } = await import("../../lib/leseFehler.js");
const ST = await import("../../lib/sitzung-tot.js");

const tp = () => ({ uhrzeit: "07:00-15:00", kunde: "K", status: "" });
const z = (gm, maId) => ({ funktion: "SAKRA", gemeldet: gm, ...(maId ? { maId } : {}) });
const leer = () => [{}, {}, {}, {}, {}, {}, {}];
const log = (k, v) => console.log(`PROBE7 ${k} ${JSON.stringify(v)}`);
const schreib = (W, eins, n, SD) => (PS.waSchluesselZuSchreiben.length >= 4 ? PS.waSchluesselZuSchreiben(W, eins, n, SD) : PS.waSchluesselZuSchreiben(W, eins, n));

const welt = (TAG, MON, zeilen) => ({ tag: TAG, monday: MON, blocks: [{ addr: "S", titles: ["B", "B", "B", "B", "B", "B", "B"],
  days: [tp(), tp(), tp(), tp(), tp(), tp(), tp()], pers: zeilen.map((p) => ({ perDay: p })) }] });
//  le clic « Nicht gesendete Schichten senden » tel que la ligne le fait (eins = lage.einsaetze, nurNeue)
const klick = async (W, SD, ws) => {
  const lage = PS.planSendenLage({ week: W, waState: ws, stammdaten: SD });
  let msgs = []; let neu = { ...ws };
  await PS.planAnAlleSenden({ week: W, wi: 0, hinweise: {}, stammdaten: SD, wochen: [W], eins: lage.einsaetze, nurNeue: true, waState: ws,
    setMsgs: (f) => { msgs = f([]); return true; }, setWaState: (f) => { neu = f(neu); return true; }, toast: () => {},
    bestaetigen: async () => true, meldeAlle: async () => {}, antraege: [], freigaben: {}, statusMap: new Map() });
  return { envoyes: msgs.map((m) => m.name), ws: neu };
};
const drei = async (W, SD, ws0 = {}) => { let ws = ws0; const envois = []; for (let i = 0; i < 3; i++) { const r = await klick(W, SD, ws); ws = r.ws; envois.push(r.envoyes); } return { envois, ws }; };

for (const [TAG, MON] of [["09.11-15.11.26", "2026-11-08T23:00:00.000Z"], ["30.11-06.12.26", "2026-11-29T23:00:00.000Z"]]) {
  describe(`MJ1 et voisins (${TAG})`, () => {
    it("A · Jon/John Doe, orpheline sans maId : 3 clics", async () => {
      const SD = { mitarbeiter: [{ id: "ma-7", name: "John Doe" }] };
      const p = leer(); p[0] = z("Jon Doe", "ma-7"); p[1] = z("John Doe", "ma-7");
      const q = leer(); q[2] = z("Jon Doe");
      const W = welt(TAG, MON, [p, q]);
      const { envois, ws } = await drei(W, SD);
      const ng = PS.nichtGesendeteSchichten({ week: W, waState: ws, stammdaten: SD });
      log("A", { envois, keys: Object.keys(ws).sort(), zuSenden: PS.planSendenLage({ week: W, waState: ws, stammdaten: SD }).zuSenden, marke: [...ng.entries()] });
      expect(envois).toEqual([["John Doe"], [], []]);
    });
    it("B · même scénario, mais la cellule « Jon Doe » porte le maId d'une fiche PARTIE (ma-alt absent des stammdaten)", async () => {
      const SD = { mitarbeiter: [{ id: "ma-7", name: "John Doe" }] };
      const p = leer(); p[0] = z("Jon Doe", "ma-7"); p[1] = z("John Doe", "ma-7");
      const q = leer(); q[2] = z("Jon Doe", "ma-alt");
      const W = welt(TAG, MON, [p, q]);
      const { envois, ws } = await drei(W, SD);
      const lage = PS.planSendenLage({ week: W, waState: ws, stammdaten: SD });
      const ng = PS.nichtGesendeteSchichten({ week: W, waState: ws, stammdaten: SD });
      const eins = lage.einsaetze;
      log("B", { envois, keys: Object.keys(ws).sort(), zuSenden: lage.zuSenden, ohneAkte: lage.alle.filter((x) => !lage.mitFiche.includes(x)),
        marke: [...ng.entries()], hinweisJon: PS.waSendeHinweis ? PS.waSendeHinweis(W, eins, "Jon Doe", SD) : "-",
        waJohn: schreib(W, eins, "John Doe", SD) });
      expect(envois[0]).toEqual(["John Doe"]);
    });
    it("C · l'orpheline devient « avec fiche » entre deux clics (Akte de Jon Doe créée après l'envoi)", async () => {
      const SD1 = { mitarbeiter: [{ id: "ma-7", name: "John Doe" }] };
      const SD2 = { mitarbeiter: [{ id: "ma-7", name: "John Doe" }, { id: "ma-9", name: "Jon Doe" }] };
      const p = leer(); p[0] = z("Jon Doe", "ma-7"); p[1] = z("John Doe", "ma-7");
      const q = leer(); q[2] = z("Jon Doe");
      const W = welt(TAG, MON, [p, q]);
      const r1 = await klick(W, SD1, {});
      const lage2 = PS.planSendenLage({ week: W, waState: r1.ws, stammdaten: SD2 });
      const r2 = await klick(W, SD2, r1.ws);
      const ng = PS.nichtGesendeteSchichten({ week: W, waState: r2.ws, stammdaten: SD2 });
      const eins2 = lage2.einsaetze;
      log("C", { clic1: r1.envoyes, keys1: Object.keys(r1.ws).sort(), mitFiche2: lage2.mitFiche, zuSenden2: lage2.zuSenden, clic2: r2.envoyes,
        marke2: [...ng.entries()], waJonGesendet: PS.waPersonGesendet ? PS.waPersonGesendet(W, eins2, "Jon Doe", r2.ws, SD2) : "-",
        freigegebenMa9: PS.schichtFreigegeben({ tag: TAG, monday: MON, name: "Jon Doe", waState: r2.ws, heute: "2026-11-05" }) });
    });
    it("D · orpheline sans maId qui EST dans un texte (même nom qu'une cellule à maId non canonisée)", async () => {
      const SD = { mitarbeiter: [{ id: "ma-7", name: "John Doe" }] };
      const p = leer(); p[0] = z("Jon Doe", "ma-7");            // un seul nom pour ma-7 : pas de canon
      const q = leer(); q[2] = z("Jon Doe");
      const W = welt(TAG, MON, [p, q]);
      const r = await klick(W, SD, {});
      const ng = PS.nichtGesendeteSchichten({ week: W, waState: r.ws, stammdaten: SD });
      const lage = PS.planSendenLage({ week: W, waState: {}, stammdaten: SD });
      const { planModell } = await import("../../lib/planNachricht.js");
      const P = planModell("Jon Doe", W, lage.einsaetze, 0, {}, SD, {});
      log("D", { envoyes: r.envoyes, imText: P.tage.reduce((s, t) => s + t.einsaetze.length, 0), marke: [...ng.entries()] });
    });
    it("E · fiche au nom à accents / NBSP / casse : la cellule sans maId est-elle orpheline à tort ?", () => {
      const out = {};
      for (const [zell, fiche] of [["José Díaz", "José Díaz"], ["José Díaz", "Jose Diaz"], ["Jon Doe", "Jon Doe"], ["jon doe", "Jon Doe"], [" Jon  Doe ", "Jon Doe"], ["Jon​Doe", "Jon Doe"]]) {
        const SD = { mitarbeiter: [{ id: "ma-x", name: fiche }] };
        const e = { name: zell };
        const W = welt(TAG, MON, [[z(zell), {}, {}, {}, {}, {}, {}]]);
        const lage = PS.planSendenLage({ week: W, waState: {}, stammdaten: SD });
        out[`${JSON.stringify(zell)}|${fiche}`] = { hatEmpf: PS.zelleHatEmpfaenger(e, SD), mitFiche: lage.mitFiche.length > 0 };
      }
      log("E", out);
      for (const v of Object.values(out)) expect(v.hatEmpf).toBe(v.mitFiche);
    });
  });
}

//  F · fuzz ≥ 1500 mondes. Oracle INDÉPENDANT d'un destinataire : une cellule est livrable ssi un nom de `mitFiche`
//  (ceux qu'une Mitteilung atteint) a le même nom qu'elle (le texte porte les cellules `gleicherName`).
describe("F · fuzz B1' / MJ1", () => {
  const POOL = ["Ali", "Alina", "ali", "José  Díaz", "Jose Diaz", "josé díaz", "Max Muster", "Maxi Muster", "Max  Muster", "Jon Doe", "John Doe", "Jon Doe"];
  const IDS = process.env.DANGLING === "0" ? ["ma-1", "ma-2", "ma-3", "ma-4", "ma-1", "", ""] : ["ma-1", "ma-2", "ma-3", "ma-4", "ma-alt", "", ""];
  let seed = 11; const rnd = (n) => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return (((t ^ (t >>> 14)) >>> 0) % n); };
  it("2000 mondes", async () => {
    const N = Number(process.env.WELTEN || 2000);
    const c = { welten: 0, nNames: 0, keysWa: 0, keysApp: 0, fpWaT6: 0, fpWaReel: 0, fpAppT6: 0, fpAppReel: 0, mj1: 0, mj1Clic3: 0, mj1Dangling: 0, labelFaux: 0, orphNonDites: 0 };
    const bsp = { fpWaReel: [], fpAppReel: [], mj1: [], labelFaux: [] };
    for (let w = 0; w < N; w++) {
      const rows = [];
      for (let r = 0; r < 2 + rnd(4); r++) { const p = leer(); for (let d = 0; d < 7; d++) if (rnd(3) === 0) p[d] = z(POOL[rnd(POOL.length)], IDS[rnd(IDS.length)]); rows.push(p); }
      const W = welt("09.11-15.11.26", "2026-11-08T23:00:00.000Z", rows);
      const SD = { mitarbeiter: ["ma-1", "ma-2", "ma-3", "ma-4"].filter(() => process.env.DANGLING === "0" ? (rnd(4), true) : rnd(4) !== 0).map((id) => ({ id, name: POOL[rnd(POOL.length)] })) };
      const roh = PS.planSendenEinsaetze(W); if (!roh.length) continue; c.welten++;
      const lage0 = PS.planSendenLage({ week: W, waState: {}, stammdaten: SD });
      const eins = lage0.einsaetze;
      const livrable = (e) => lage0.mitFiche.some((n) => gleicherName(e.name, n));
      const names = [...new Set(eins.map((e) => namensSchluessel(e.name)))].map((k) => eins.find((e) => namensSchluessel(e.name) === k).name);
      c.nNames += names.length;
      for (const n of names) {
        for (const k of schreib(W, eins, n, SD)) {
          c.keysWa++;
          const hors = eins.filter((e) => wKey(W.tag, e.zellName || e.name) === k && !gleicherName(e.name, n));
          if (hors.length) c.fpWaT6++;
          const reel = hors.filter(livrable);
          if (reel.length) { c.fpWaReel++; if (bsp.fpWaReel.length < 3) bsp.fpWaReel.push({ an: n, k, hors: reel.map((e) => [e.name, e.zellName, e.maId]), SD: SD.mitarbeiter }); }
        }
      }
      // in-app : 3 clics nurNeue
      let ws = {}; const envois = []; const sentTo = new Set();
      for (let i = 0; i < 3; i++) {
        const r = await klick(W, SD, ws);
        for (const k of Object.keys(r.ws)) if (!ws[k]) {
          c.keysApp++;
          const an = r.envoyes;
          const hors = eins.filter((e) => wKey(W.tag, e.zellName || e.name) === k && !an.some((n) => gleicherName(e.name, n)) && !sentTo.has(namensSchluessel(e.name)));
          if (hors.length) c.fpAppT6++;
          const reel = hors.filter(livrable);
          if (reel.length) { c.fpAppReel++; if (bsp.fpAppReel.length < 3) bsp.fpAppReel.push({ an, k, hors: reel.map((e) => [e.name, e.zellName, e.maId]) }); }
        }
        r.envoyes.forEach((n) => sentTo.add(namensSchluessel(n)));
        ws = r.ws; envois.push(r.envoyes);
      }
      if (envois[1].length) {
        c.mj1++; if (envois[2].length) c.mj1Clic3++;
        const dangling = eins.some((e) => e.maId && !SD.mitarbeiter.some((m) => m.id === e.maId));
        if (dangling) c.mj1Dangling++;
        if (bsp.mj1.length < 3) bsp.mj1.push({ envois, cells: eins.map((e) => [e.name, e.zellName, e.maId]), SD: SD.mitarbeiter });
      }
      // marques : « ohneAkte » posée sur une cellule livrable / cellule non livrable sans aucune marque
      const ng = PS.nichtGesendeteSchichten({ week: W, waState: ws, stammdaten: SD });
      for (const e of eins) {
        const id = `${W.tag}_${e.block}_${e.tag}_${e.pi}`;
        if (ng.get(id) === "ohneAkte" && livrable(e)) { c.labelFaux++; if (bsp.labelFaux.length < 2) bsp.labelFaux.push({ e: [e.name, e.zellName, e.maId], SD: SD.mitarbeiter }); }
        if (!livrable(e) && !ng.has(id) && Object.keys(ws).length) c.orphNonDites++;
      }
    }
    log("F", { ...c, bsp });
    expect(c.fpWaReel).toBe(0);
    expect(c.fpAppReel).toBe(0);
  }, 600000);
});

describe("G · m2 / sitzung-tot", () => {
  const e401 = { status: 401, code: "42501", message: "permission denied for table app_state" };
  const lesenWie491 = (miroir) => async (key) => { if (ST.istSitzungTot(e401)) ST.sitzungTotMelden(); else leseFehlerMelden(key, e401); return miroir; };
  afterEach(() => { ST.sitzungWiederDa(); leseFehlerFrei("state:verwaltung"); delete globalThis.window.storage; });
  it("G1 · 401 pendant la Schonfrist → fehler (sonde F2 du T6)", async () => {
    globalThis.window.storage = { sitzungBeenden: () => Promise.resolve(false) };
    ST.sitzungTotMelden(); await new Promise((r) => setTimeout(r, 0));
    const vor = ST.sitzungTotMeldungen ? ST.sitzungTotMeldungen() : null;
    const r = await urlaubFreigabenLesen({ lesen: lesenWie491({ urlaubFreigaben: {} }) });
    log("G1", { stand: r.stand, garde: ST.sitzungTotSchonGemeldet(), registre: !!leseFehlerFuer("state:verwaltung"), zaehler: [vor, ST.sitzungTotMeldungen && ST.sitzungTotMeldungen()] });
    expect(r.stand).toBe("fehler");
  });
  it("G2 · rendus de sitzungTotMelden inchangés (séquence)", async () => {
    let n = 0; globalThis.window.storage = { sitzungBeenden: () => { n++; return Promise.resolve(false); } };
    const seq = [];
    const t0 = Date.now();
    seq.push(ST.sitzungTotMelden(t0)); await new Promise((r) => setTimeout(r, 0));
    seq.push(ST.sitzungTotMelden(Date.now()));           // grâce
    seq.push(ST.sitzungTotMelden(Date.now() + 6000));    // après la grâce
    seq.push(ST.sitzungTotMelden(Date.now() + 6000));    // garde levé
    log("G2", { seq, refresh: n, erzwungen: ST.sitzungErzwungen() });
    expect(seq).toEqual([true, false, true, false]);
  });
  it("G3 · un 401 d'une AUTRE requête pendant une lecture réussie → fehler (conservateur)", async () => {
    globalThis.window.storage = { sitzungBeenden: () => new Promise(() => {}) };
    const r = await urlaubFreigabenLesen({ lesen: async () => { ST.sitzungTotMelden(); ST.sitzungWiederDa(); return { urlaubFreigaben: { u1: { status: "offen" } } }; } });
    log("G3", r);
  });
});
