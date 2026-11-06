// SONDE relecture T9 (adverse) — données inventées.
process.env.TZ = "Europe/Berlin";
import { describe, it, expect } from "vitest";
const vorher = { window: globalThis.window, document: globalThis.document };
globalThis.window = globalThis.window || { addEventListener() {}, removeEventListener() {}, location: { href: "http://localhost/", search: "" } };
globalThis.document = globalThis.document || { addEventListener() {}, removeEventListener() {}, hidden: false, documentElement: { style: {}, classList: { add() {}, remove() {} } } };
globalThis.localStorage = globalThis.localStorage || { getItem: () => null, setItem() {}, removeItem() {}, key: () => null, length: 0 };
const PS = await import("../../modules/einsatzsteuerung/planSenden.js");
const UM = await import("../../lib/bugs947/umbenennen.js");
if (!vorher.window) delete globalThis.window;
if (!vorher.document) delete globalThis.document;
const TAG = "09.11-15.11.26"; const MON = "2026-11-08T23:00:00.000Z";
const tp = () => ({ uhrzeit: "07:00-15:00", kunde: "K", status: "" });
const z = (gm, maId) => ({ funktion: "SAKRA", gemeldet: gm, ...(maId ? { maId } : {}) });
const leer = () => [{}, {}, {}, {}, {}, {}, {}];
const welt = (zeilen) => ({ tag: TAG, monday: MON, blocks: [{ addr: "S", titles: ["B","B","B","B","B","B","B"],
  days: [tp(), tp(), tp(), tp(), tp(), tp(), tp()], pers: zeilen.map((p) => ({ perDay: p })) }] });
async function klick(Wt, S, st) {
  const lage = PS.planSendenLage({ week: Wt, waState: PS.waSicht(st.wa, st.ohne), stammdaten: S });
  let wa = st.wa; let ohne = st.ohne; let msgs = [];
  if (lage.zuSenden.length) await PS.planAnAlleSenden({ week: Wt, wi: 0, hinweise: {}, stammdaten: S, wochen: [Wt], eins: lage.einsaetze,
    nurNeue: true, waState: PS.waSicht(st.wa, st.ohne), setMsgs: (f) => { msgs = f([]); return true; },
    setWaState: (f) => { wa = f(st.wa); return true; }, setWaOhne: (f) => { ohne = f(st.ohne); return true; },
    toast: () => {}, bestaetigen: async () => true, meldeAlle: async () => {}, antraege: [], freigaben: {}, statusMap: new Map() });
  return { an: msgs.map((m) => `${m.name}->${m.maId}`), wa, ohne };
}
const SD1 = { mitarbeiter: [{ id: "ma-7", name: "John Doe" }, { id: "ma-1", name: "Ali" }] };
const SD2 = { mitarbeiter: [...SD1.mitarbeiter, { id: "ma-9", name: "Jon Doe" }] };
const SD3 = { mitarbeiter: [...SD1.mitarbeiter, { id: "ma-9", name: "Jonathan Doe" }] };
const john = () => { const p = leer(); p[0] = z("Jon Doe", "ma-7"); p[1] = z("John Doe", "ma-7"); return p; };
const orph = () => { const q = leer(); q[2] = z("Jon Doe"); return q; };
const ali = () => { const r = leer(); r[0] = z("Ali", "ma-1"); return r; };
const out = (k, v) => console.log(`PROBE9 ${k} ${JSON.stringify(v)}`);

describe("R · renommage de la fiche après l'Akte (liste dans state:wa_ohne)", () => {
  it("R1", async () => {
    const W1 = welt([john(), orph()]);
    const r1 = await klick(W1, SD1, { wa: {}, ohne: {} });
    const avant = PS.planSendenLage({ week: W1, waState: PS.waSicht(r1.wa, r1.ohne), stammdaten: SD2 }).zuSenden;
    // renommage ma-9 « Jon Doe » → « Jonathan Doe » (chemin App.jsx:3050 = umbenennenPlan + wocheUmbenennen)
    const p = UM.umbenennenPlan({ mitarbeiter: SD2.mitarbeiter, weeks: [W1], conf: {}, wa: r1.wa, durchfuehrung: {}, antraege: [], id: "ma-9", alt: "Jon Doe", neu: "Jonathan Doe" });
    const W2 = JSON.parse(JSON.stringify(W1)); UM.wocheUmbenennen(W2, "Jon Doe", "Jonathan Doe", "ma-9");
    const t9 = PS.planSendenLage({ week: W2, waState: PS.waSicht(p.wa, r1.ohne), stammdaten: SD3 });
    const c2 = await klick(W2, SD3, { wa: p.wa, ohne: r1.ohne });
    // témoin T8 : la liste dans state:wa (ohne:<clé>) suit le renommage
    const vT8 = PS.waSicht(r1.wa, r1.ohne);
    const p8 = UM.umbenennenPlan({ mitarbeiter: SD2.mitarbeiter, weeks: [W1], conf: {}, wa: { ...vT8 }, durchfuehrung: {}, antraege: [], id: "ma-9", alt: "Jon Doe", neu: "Jonathan Doe" });
    const t8 = PS.planSendenLage({ week: W2, waState: p8.wa, stammdaten: SD3 });
    out("R1", { liste: r1.ohne, avantRenommage: avant, cellesW2: W2.blocks[0].pers.map((x) => x.perDay.map((c) => c.gemeldet || "").join("|")),
      waApres: Object.keys(p.wa), zuSendenT9: t9.zuSenden, clic2: c2.an, zuSendenT8: t8.zuSenden,
      jonathanGesendet: PS.waPersonGesendet(W2, t9.einsaetze, "Jonathan Doe", PS.waSicht(p.wa, r1.ohne), SD3) });
    expect(avant).toContain("Jon Doe");
  });
});

describe("L · clic avant que state:wa_ohne soit lue (useWaOhne pas encore résolu)", () => {
  it("L1 wa.me de John alors que la liste n'est pas chargée", async () => {
    const W1 = welt([john(), orph()]);
    const r1 = await klick(W1, SD1, { wa: {}, ohne: {} });
    const eins = PS.personenKanon(PS.planSendenLage({ week: W1, waState: PS.waSicht(r1.wa, r1.ohne), stammdaten: SD2 }).einsaetze, SD2).eins;
    const essai = async (charge) => {
      PS.waOhneMerken(charge ? r1.ohne : {});
      let wa = r1.wa; let ohne = r1.ohne;   // le magasin, lui, a la liste
      const ok = await PS.waGesendet({ week: W1, eins, name: "John Doe", stammdaten: SD2, waState: r1.wa,
        setWaOhne: async (f) => { ohne = f(ohne); return true; }, setWaState: (f) => { wa = f(wa); return true; } });
      const lage = PS.planSendenLage({ week: W1, waState: PS.waSicht(wa, ohne), stammdaten: SD2 });
      return { ok, ohne, zuSenden: lage.zuSenden };
    };
    const charge = await essai(true); const nonCharge = await essai(false);
    PS.waOhneMerken({});
    out("L1", { charge, nonCharge });
  });
  it("L2 in-app (Plan senden) avant chargement : vue sans liste", async () => {
    const W1 = welt([john(), orph()]);
    const r1 = await klick(W1, SD1, { wa: {}, ohne: {} });
    const lageVue = PS.planSendenLage({ week: W1, waState: PS.waSicht(r1.wa, {}), stammdaten: SD2 });
    out("L2", { zuSendenSansListe: lageVue.zuSenden, zuSendenAvecListe: PS.planSendenLage({ week: W1, waState: PS.waSicht(r1.wa, r1.ohne), stammdaten: SD2 }).zuSenden });
  });
});

describe("D · JS relocalise, SQL déclare périmé (même monde que la sonde SQL D)", () => {
  it("D1", async () => {
    const jo = () => { const p = leer(); p[0] = z("Jon Doe", "ma-7"); return p; };
    const or0 = () => { const q = leer(); q[0] = z("Jon Doe"); return q; };
    const r1 = await klick(welt([jo(), or0()]), SD1, { wa: {}, ohne: {} });
    const W2 = welt([ali(), jo(), or0()]);
    const r2 = await klick(W2, SD1, r1);
    const v = PS.waSicht(r2.wa, r2.ohne);
    const e = PS.planSendenLage({ week: W2, waState: v, stammdaten: SD1 }).einsaetze;
    const jonJohn = e.find((x) => x.maId === "ma-7" && x.name === "Jon Doe") || e.find((x) => x.maId === "ma-7");
    out("D1", { liste1: r1.ohne, clic2: r2.an, liste2: r2.ohne, zelleJohnGesendet: PS.waZelleGesendet(v, W2, jonJohn, SD1, e) });
  });
});

describe("C · deux onglets", () => {
  it("C1 onglet A périmé (sans fiche ma-9) et onglet B frais, entrelacés", async () => {
    const W1 = welt([john(), orph()]);
    const r1 = await klick(W1, SD1, { wa: {}, ohne: {} });
    const res = {};
    for (const ordre of [["A", "B"], ["B", "A"]]) {
      let wa = r1.wa; let ohne = r1.ohne;
      const S = { A: SD1, B: SD2 };
      const vue = PS.waSicht(r1.wa, r1.ohne);
      const plans = {};
      for (const t of ["A", "B"]) {
        const eins = PS.personenKanon(PS.planSendenLage({ week: W1, waState: vue, stammdaten: S[t] }).einsaetze, S[t]).eins;
        plans[t] = { o: PS.waOhneEintraege(W1, eins, t === "A" ? "John Doe" : "Jon Doe", S[t], vue), e: PS.waEintraege(W1, eins, t === "A" ? "John Doe" : "Jon Doe", S[t], `T${t}`, vue) };
      }
      for (const t of ordre) ohne = { ...ohne, ...plans[t].o };
      for (const t of ordre) wa = { ...wa, ...plans[t].e };
      res[ordre.join("")] = { plans, ohne, zuSenden: PS.planSendenLage({ week: W1, waState: PS.waSicht(wa, ohne), stammdaten: SD2 }).zuSenden };
    }
    out("C1", res);
  });
});

describe("R' · T10 : renommage par la porte waOhneUmhaengen", () => {
  it("R1' ma-9 renommé reçoit son mercredi", async () => {
    const W1 = welt([john(), orph()]);
    const r1 = await klick(W1, SD1, { wa: {}, ohne: {} });
    const p = UM.umbenennenPlan({ mitarbeiter: SD2.mitarbeiter, weeks: [W1], conf: {}, wa: r1.wa, durchfuehrung: {}, antraege: [], id: "ma-9", alt: "Jon Doe", neu: "Jonathan Doe" });
    let ohne = r1.ohne;
    const n = await PS.waOhneUmhaengen("Jon Doe", "Jonathan Doe", "ma-9", { lesen: async () => ohne, schreiben: async (_k, v) => { ohne = v; } });
    const W2 = JSON.parse(JSON.stringify(W1)); UM.wocheUmbenennen(W2, "Jon Doe", "Jonathan Doe", "ma-9");
    const t10 = PS.planSendenLage({ week: W2, waState: PS.waSicht(p.wa, ohne), stammdaten: SD3 });
    const c2 = await klick(W2, SD3, { wa: p.wa, ohne });
    const pj = UM.umbenennenPlan({ mitarbeiter: SD2.mitarbeiter, weeks: [W1], conf: {}, wa: r1.wa, waOhne: r1.ohne, durchfuehrung: {}, antraege: [], id: "ma-9", alt: "Jon Doe", neu: "Jonathan Doe" });
    // frisch faux : rien ne bouge
    let o2 = r1.ohne; const nf = await PS.waOhneUmhaengen("Jon Doe", "Jonathan Doe", "ma-9", { lesen: async () => o2, schreiben: async (_k, v) => { o2 = v; }, frisch: () => false });
    out("R1'", { n, ohne, zuSendenT10: t10.zuSenden, clic2: c2.an, planWaOhne: pj.waOhne, nichtFrisch: nf, o2 });
    expect(t10.zuSenden).toContain("Jonathan Doe");
    expect(t10.zuSenden).not.toContain("John Doe");
    expect(nf).toBe(null);
  });
});
