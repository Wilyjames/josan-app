// SONDE adverse T8 (relecture de 1b37d2c48) — DONNÉES INVENTÉES, aucun réseau.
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
const log = (k, v) => console.log(`PROBE8 ${k} ${JSON.stringify(v)}`);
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

const klickM = async (W, SD, ws, extra = {}) => {
  const lage = PS.planSendenLage({ week: W, waState: ws, stammdaten: SD, ausser: extra.ausser || null });
  let msgs = []; let neu = { ...ws };
  await PS.planAnAlleSenden({ week: W, wi: 0, hinweise: {}, stammdaten: SD, wochen: [W], eins: lage.einsaetze, nurNeue: true, waState: ws,
    setMsgs: (f) => { msgs = f([]); return true; }, setWaState: (f) => { neu = f(neu); return true; }, toast: () => {},
    bestaetigen: async () => true, meldeAlle: async () => {}, antraege: extra.antraege || [], freigaben: {}, statusMap: new Map() });
  return { an: msgs.map((m) => `${m.name}->${m.maId}`), msgs, ws: neu, lage };
};
const TAG = "09.11-15.11.26", MON = "2026-11-08T23:00:00.000Z";
describe("T8 adverses", () => {
  it("H1 · fiche supprimée entre deux clics, puis l'autre aussi", async () => {
    const SD1 = { mitarbeiter: [{ id: "ma-7", name: "John Doe" }, { id: "ma-9", name: "Jon Doe" }] };
    const SD2 = { mitarbeiter: [{ id: "ma-7", name: "John Doe" }] };
    const p = leer(); p[0] = z("Jon Doe", "ma-7"); p[1] = z("John Doe", "ma-7");
    const q = leer(); q[2] = z("Jon Doe", "ma-9");
    const W = welt(TAG, MON, [p, q]);
    const r1 = await klickM(W, SD1, {});
    const r2 = await klickM(W, SD2, r1.ws); const r3 = await klickM(W, SD2, r2.ws);
    const r4 = await klickM(W, { mitarbeiter: [] }, r3.ws);
    log("H1", { c1: r1.an, c2: r2.an, c3: r3.an, c4: r4.an, ng: [...PS.nichtGesendeteSchichten({ week: W, waState: r3.ws, stammdaten: SD2 }).entries()] });
    expect([r2.an, r3.an, r4.an]).toEqual([[], [], []]);
  });
  it("H2 · homonymes de fiche (deux « Jon Doe », ma-9 et ma-10)", async () => {
    const SD = { mitarbeiter: [{ id: "ma-9", name: "Jon Doe" }, { id: "ma-10", name: "Jon Doe" }] };
    const p = leer(); p[0] = z("Jon Doe", "ma-9"); const q = leer(); q[1] = z("Jon Doe", "ma-10");
    const W = welt(TAG, MON, [p, q]);
    const r1 = await klickM(W, SD, {}); const r2 = await klickM(W, SD, r1.ws); const r3 = await klickM(W, SD, r2.ws);
    log("H2", { c1: r1.an, c2: r2.an, c3: r3.an, ng: [...PS.nichtGesendeteSchichten({ week: W, waState: r3.ws, stammdaten: SD }).entries()],
      wa10: PS.waPersonGesendet(W, r3.lage.einsaetze, "Jon Doe", r3.ws, SD) });
  });
  it("H3 · m1 et identité de cellule : deux lignes échangées après l'envoi", async () => {
    const SD1 = { mitarbeiter: [{ id: "ma-7", name: "John Doe" }] };
    const SD2 = { mitarbeiter: [{ id: "ma-7", name: "John Doe" }, { id: "ma-9", name: "Jon Doe" }] };
    const p = leer(); p[0] = z("John Doe", "ma-7"); p[2] = z("Jon Doe", "ma-7");
    const q = leer(); q[2] = z("Jon Doe");
    const W1 = welt(TAG, MON, [p, q]);
    const r1 = await klickM(W1, SD1, {});
    const W2 = welt(TAG, MON, [q, p]);   //  même plan, lignes échangées (aucun stand.am)
    const r2 = await klickM(W2, SD1, r1.ws); const r3 = await klickM(W2, SD1, r2.ws);
    const r4 = await klickM(W2, SD2, r3.ws);   //  l'orpheline (désormais p0) reçoit une Akte
    log("H3", { c1: r1.an, ohne: r1.ws[`ohne:${TAG}_jon doe`], c2: r2.an, c3: r3.an, c4: r4.an,
      lage4: PS.planSendenLage({ week: W2, waState: r3.ws, stammdaten: SD2 }).zuSenden,
      ng4: [...PS.nichtGesendeteSchichten({ week: W2, waState: r3.ws, stammdaten: SD2 }).entries()] });
  });
  it("H3b · m1 et identité de cellule : une ligne insérée AU-DESSUS après l'envoi, puis l'Akte de l'orpheline", async () => {
    const SD1 = { mitarbeiter: [{ id: "ma-7", name: "John Doe" }, { id: "ma-1", name: "Ali" }] };
    const SD2 = { mitarbeiter: [...SD1.mitarbeiter, { id: "ma-9", name: "Jon Doe" }] };
    const p = leer(); p[0] = z("John Doe", "ma-7"); p[1] = z("Jon Doe", "ma-7");
    const q = leer(); q[2] = z("Jon Doe");
    const W1 = welt(TAG, MON, [p, q]);
    const r1 = await klickM(W1, SD1, {});
    const r0 = leer(); r0[0] = z("Ali", "ma-1");
    const W2 = welt(TAG, MON, [r0, p, q]);   //  ligne insérée en tête : l'orpheline passe de p1 à p2
    const r2 = await klickM(W2, SD1, r1.ws);
    const r3 = await klickM(W2, SD2, r2.ws);   //  l'orpheline reçoit une Akte (ma-9)
    const r4 = await klickM(W2, SD2, r3.ws);
    log("H3b", { c1: r1.an, ohne: r1.ws[`ohne:${TAG}_jon doe`], c2: r2.an, c3: r3.an, c4: r4.an,
      lage3: PS.planSendenLage({ week: W2, waState: r2.ws, stammdaten: SD2 }).zuSenden,
      ng3: [...PS.nichtGesendeteSchichten({ week: W2, waState: r2.ws, stammdaten: SD2 }).entries()],
      waJon: PS.waPersonGesendet(W2, r3.lage.einsaetze, "Jon Doe", r3.ws, SD2),
      freiMa9: PS.schichtFreigegeben({ tag: TAG, monday: MON, name: "Jon Doe", waState: r3.ws, heute: "2026-11-05" }) });
  });
  it("H4 · m1 et absence accordée : l'orpheline devenue livrable est écartée, puis John Doe renvoyé", async () => {
    const SD1 = { mitarbeiter: [{ id: "ma-7", name: "John Doe" }] };
    const SD2 = { mitarbeiter: [{ id: "ma-7", name: "John Doe" }, { id: "ma-9", name: "Jon Doe" }] };
    const p = leer(); p[0] = z("John Doe", "ma-7"); p[1] = z("Jon Doe", "ma-7");
    const q = leer(); q[2] = z("Jon Doe");
    const W = welt(TAG, MON, [p, q]);
    const r1 = await klickM(W, SD1, {});
    const antraege = [{ id: "k9", typ: "krank", status: "genehmigt", mitarbeiterId: "ma-9", name: "Jon Doe", von: "2026-11-11", bis: "2026-11-11" }];
    const W2 = JSON.parse(JSON.stringify(W)); W2.blocks[0].days[0].stand = { am: new Date(Date.now() + 1000).toISOString() };   //  le lundi de John Doe change
    const r2 = await klickM(W2, SD2, r1.ws, { antraege });
    const r3 = await klickM(W2, SD2, r2.ws, { antraege: [] });   //  l'absence est retirée
    log("H4", { c1: r1.an, c2: r2.an, ohne2: r2.ws[`ohne:${TAG}_jon doe`], c3: r3.an,
      lage3: PS.planSendenLage({ week: W2, waState: r2.ws, stammdaten: SD2 }).zuSenden });
  });
  it("H5 · WhatsApp : orpheline devenue livrable, wa.me de John puis de Jon", () => {
    const SD1 = { mitarbeiter: [{ id: "ma-7", name: "John Doe" }] };
    const SD2 = { mitarbeiter: [{ id: "ma-7", name: "John Doe" }, { id: "ma-9", name: "Jon Doe" }] };
    const p = leer(); p[0] = z("John Doe", "ma-7"); p[1] = z("Jon Doe", "ma-7");
    const q = leer(); q[2] = z("Jon Doe");
    const W = welt(TAG, MON, [p, q]);
    const e1 = PS.planSendenLage({ week: W, waState: {}, stammdaten: SD1 }).einsaetze;
    let ws = { ...PS.waEintraege(W, e1, "John Doe", SD1, "T1", {}) };
    const e2 = PS.planSendenLage({ week: W, waState: ws, stammdaten: SD2 }).einsaetze;
    const avant = { jon: PS.waPersonGesendet(W, e2, "Jon Doe", ws, SD2), john: PS.waPersonGesendet(W, e2, "John Doe", ws, SD2) };
    ws = { ...ws, ...PS.waEintraege(W, e2, "John Doe", SD2, "T2", ws) };
    const mid = { jon: PS.waPersonGesendet(W, e2, "Jon Doe", ws, SD2), ohne: ws[`ohne:${TAG}_jon doe`] };
    ws = { ...ws, ...PS.waEintraege(W, e2, "Jon Doe", SD2, "T3", ws) };
    log("H5", { ws1: Object.keys(ws).length, avant, mid, apres: { jon: PS.waPersonGesendet(W, e2, "Jon Doe", ws, SD2), ohne: ws[`ohne:${TAG}_jon doe`], k: ws[`${TAG}_jon doe`] } });
    expect(avant.jon).toBe(false); expect(mid.jon).toBe(false);
  });
  it("H6 · m1/aktuell : la Schicht déjà reçue puis CHANGÉE ne laisse pas un wa.me voisin réécrire la clé partagée", async () => {
    const SD = { mitarbeiter: [{ id: "ma-7", name: "John Doe" }, { id: "ma-9", name: "Jon Doe" }] };
    const p = leer(); p[0] = z("Jon Doe", "ma-7"); p[1] = z("John Doe", "ma-7");
    const q = leer(); q[2] = z("Jon Doe", "ma-9");
    const W = welt(TAG, MON, [p, q]);
    const r1 = await klickM(W, SD, {});
    const W2 = JSON.parse(JSON.stringify(W)); W2.blocks[0].days[0].stand = { am: new Date(Date.now() + 1000).toISOString() };   //  le lundi de ma-7 change
    const e2 = PS.planSendenLage({ week: W2, waState: r1.ws, stammdaten: SD }).einsaetze;
    const neu = PS.waEintraege(W2, e2, "Jon Doe", SD, new Date(Date.now() + 2000).toISOString(), r1.ws);
    const ws = { ...r1.ws, ...neu };
    const lage = PS.planSendenLage({ week: W2, waState: ws, stammdaten: SD });
    log("H6", { c1: r1.an, ecrit: Object.keys(neu), zuSenden: lage.zuSenden, ng: [...PS.nichtGesendeteSchichten({ week: W2, waState: ws, stammdaten: SD }).entries()] });
    expect(lage.zuSenden).toContain("John Doe");
  });
  //  Fuzz m1 : monde, clic avec SD1, puis SD2 (fiches ajoutées/retirées), 3 clics.
  //  manqué = cellule livrable sous SD2, jamais dans un texte parti, ni offen ni marquée ;
  //  sansFin = le 3e clic sous SD2 envoie encore ; doublon = un envoi à une personne dont toutes les cellules étaient déjà parties.
  it("F8 · fuzz m1", async () => {
    const POOL = ["Ali", "ali", "José Díaz", "Jose Diaz", "Max Muster", "Max  Muster", "Jon Doe", "John Doe", "Jon Doe"];
    const IDS = ["ma-1", "ma-2", "ma-3", "ma-alt", "", ""];
    let seed = 7; const rnd = (n) => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return (((t ^ (t >>> 14)) >>> 0) % n); };
    const sd = () => ({ mitarbeiter: ["ma-1", "ma-2", "ma-3", "ma-4"].filter(() => rnd(3) !== 0).map((id) => ({ id, name: POOL[rnd(POOL.length)] })) });
    const N = Number(process.env.WELTEN || 1500);
    const c = { welten: 0, manque: 0, sansFin: 0, doublon: 0, envois: 0 }; const bsp = { manque: [], sansFin: [], doublon: [] };
    for (let w = 0; w < N; w++) {
      const rows = [];
      for (let r = 0; r < 2 + rnd(3); r++) { const p = leer(); for (let d = 0; d < 7; d++) if (rnd(3) === 0) p[d] = z(POOL[rnd(POOL.length)], IDS[rnd(IDS.length)]); rows.push(p); }
      const W = welt(TAG, MON, rows); if (!PS.planSendenEinsaetze(W).length) continue; c.welten++;
      const SD1 = sd(); const SD2 = rnd(2) ? { mitarbeiter: [...SD1.mitarbeiter, ...sd().mitarbeiter.filter((m) => !SD1.mitarbeiter.some((x) => x.id === m.id))] } : sd();
      const recu = new Set();   //  zellId reçues
      const mark = (r) => { for (const n of r.msgs.map((m) => m.name)) for (const e of r.lage.einsaetze) if (gleicherName(e.name, n)) recu.add(`${e.block}:${e.tag}:${e.pi}`); };
      let ws = {}; const r0 = await klickM(W, SD1, ws); mark(r0); ws = r0.ws;
      const an = [];
      for (let i = 0; i < 3; i++) {
        const lage = PS.planSendenLage({ week: W, waState: ws, stammdaten: SD2 });
        const r = await klickM(W, SD2, ws);
        for (const m of r.msgs) { c.envois++; const ihre = lage.einsaetze.filter((e) => gleicherName(e.name, m.name));
          if (ihre.length && ihre.every((e) => recu.has(`${e.block}:${e.tag}:${e.pi}`))) { c.doublon++; if (bsp.doublon.length < 3) bsp.doublon.push({ i, m: m.name, rows: rows.map((p) => p.map((x) => x.gemeldet ? `${x.gemeldet}|${x.maId || ""}` : "")), SD1: SD1.mitarbeiter, SD2: SD2.mitarbeiter }); } }
        mark(r); ws = r.ws; an.push(r.an);
      }
      if (an[2].length) { c.sansFin++; if (bsp.sansFin.length < 3) bsp.sansFin.push({ an, rows: rows.map((p) => p.map((x) => x.gemeldet ? `${x.gemeldet}|${x.maId || ""}` : "")), SD1: SD1.mitarbeiter, SD2: SD2.mitarbeiter }); }
      const lage = PS.planSendenLage({ week: W, waState: ws, stammdaten: SD2 });
      const ng = PS.nichtGesendeteSchichten({ week: W, waState: ws, stammdaten: SD2 });
      for (const e of lage.einsaetze) {
        const livr = lage.mitFiche.some((n) => gleicherName(e.name, n));
        const id = `${e.block}:${e.tag}:${e.pi}`;
        if (livr && !recu.has(id) && !lage.zuSenden.some((n) => gleicherName(e.name, n)) && !ng.has(`${TAG}_${e.block}_${e.tag}_${e.pi}`)) {
          c.manque++; if (bsp.manque.length < 3) bsp.manque.push({ e: [e.name, e.zellName, e.maId, id], rows: rows.map((p) => p.map((x) => x.gemeldet ? `${x.gemeldet}|${x.maId || ""}` : "")), SD1: SD1.mitarbeiter, SD2: SD2.mitarbeiter });
        }
      }
    }
    log("F8", { ...c, bsp });
  }, 900000);
});
