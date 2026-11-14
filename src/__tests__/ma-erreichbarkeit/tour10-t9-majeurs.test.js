// ============================================================
//  LAUF 4 · ma-erreichbarkeit · tour 10 — les majeurs de la relecture T9
//  (PREUVE-T9, coord/preuves-mae-t4 5e213defb). Données inventées.
//   MJ1 : le renommage d'un MA emporte state:wa_ohne (Jon Doe → Jonathan Doe).
//   MJ2 : aucun « reçu » écrit sur une liste non lue (sonde L1 / L2, mutant U9).
//   MJ4 : state:wa_ohne est dans BACKUP_KEYS (banc voisin interaktion.backup-portee).
//  Le monde est celui des sondes du relecteur (zz-probe-t9.test.jsx).
// ============================================================
/* global process */ process.env.TZ = "Europe/Berlin";
import { describe, it, expect, afterEach } from "vitest";
import { vi } from "vitest";
vi.mock("../../modules/bestaetigung/maeClient.js", () => ({ MAE_CLIENT: "mae:client", maeClientAn: () => true }));   // D5 (39) : ce banc juge le lot SOUS la clé mae:client (EIN)
const vorher = { window: globalThis.window, document: globalThis.document };
globalThis.window = globalThis.window || { addEventListener() {}, removeEventListener() {}, location: { href: "http://localhost/", search: "" } };
globalThis.document = globalThis.document || { addEventListener() {}, removeEventListener() {}, hidden: false, documentElement: { style: {}, classList: { add() {}, remove() {} } } };
globalThis.localStorage = globalThis.localStorage || { getItem: () => null, setItem() {}, removeItem() {}, key: () => null, length: 0 };
const PS = await import("../../modules/einsatzsteuerung/planSenden.js");
const UM = await import("../../lib/bugs947/umbenennen.js");
const BK = await import("../../lib/backup.js");
const ST = await import("../../lib/storage.js");
const { umbenennenAmServer } = await import("../../lib/bugs947/umbenennenServer.js");
const APP = (await import("node:fs")).readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
if (!vorher.window) delete globalThis.window;
if (!vorher.document) delete globalThis.document;

const TAG = "09.11-15.11.26"; const MON = "2026-11-08T23:00:00.000Z";
const tp = () => ({ uhrzeit: "07:00-15:00", kunde: "K", status: "" });
const z = (gm, maId) => ({ funktion: "SAKRA", gemeldet: gm, ...(maId ? { maId } : {}) });
const leer = () => [{}, {}, {}, {}, {}, {}, {}];
const welt = (zeilen) => ({ tag: TAG, monday: MON, blocks: [{ addr: "S", titles: ["B", "B", "B", "B", "B", "B", "B"],
  days: [tp(), tp(), tp(), tp(), tp(), tp(), tp()], pers: zeilen.map((p) => ({ perDay: p })) }] });
const SD1 = { mitarbeiter: [{ id: "ma-7", name: "John Doe" }, { id: "ma-1", name: "Ali" }] };
const SD2 = { mitarbeiter: [...SD1.mitarbeiter, { id: "ma-9", name: "Jon Doe" }] };
const SD3 = { mitarbeiter: [...SD1.mitarbeiter, { id: "ma-9", name: "Jonathan Doe" }] };
const john = () => { const p = leer(); p[0] = z("Jon Doe", "ma-7"); p[1] = z("John Doe", "ma-7"); return p; };
const orph = () => { const q = leer(); q[2] = z("Jon Doe"); return q; };
const K = (n) => `${TAG}_${n}`;

//  Le clic « Plan senden » (in-app) sur un magasin { wa, ohne } : la vue passée est celle de
//  l'écran (`ohneVue` : la liste que l'écran connaît), le magasin garde la sienne.
async function klick(Wt, S, st, { ohneVue = st.ohne, nurNeue = true } = {}) {
  const vue = PS.waSicht(st.wa, ohneVue);
  const lage = PS.planSendenLage({ week: Wt, waState: vue, stammdaten: S });
  let wa = st.wa; let ohne = st.ohne; let msgs = [];
  if (lage.zuSenden.length || !nurNeue) await PS.planAnAlleSenden({ week: Wt, wi: 0, hinweise: {}, stammdaten: S, wochen: [Wt], eins: lage.einsaetze,
    nurNeue, waState: vue, setMsgs: (f) => { msgs = f([]); return true; },
    setWaState: (f) => { wa = f(wa); return true; }, setWaOhne: async (f) => { ohne = f(ohne); return true; },
    toast: () => {}, bestaetigen: async () => true, meldeAlle: async () => {}, antraege: [], freigaben: {}, statusMap: new Map() });
  return { an: msgs.map((m) => `${m.name}->${m.maId}`), wa, ohne };
}
const zuSenden = (W, S, st) => PS.planSendenLage({ week: W, waState: PS.waSicht(st.wa, st.ohne), stammdaten: S }).zuSenden;

afterEach(() => PS.waOhneMerken({}));

describe("MJ1 · le renommage emporte state:wa_ohne", () => {
  it("① Jon Doe → Jonathan Doe : zuSenden = [Jonathan Doe], jamais John", async () => {
    const W1 = welt([john(), orph()]);
    const r1 = await klick(W1, SD1, { wa: {}, ohne: {} });
    expect(r1.ohne[K("jon doe")]).toBe("b0:t2:p1@");
    expect(zuSenden(W1, SD2, r1)).toEqual(["Jon Doe"]);
    const p = UM.umbenennenPlan({ mitarbeiter: SD2.mitarbeiter, weeks: [W1], conf: {}, wa: r1.wa, waOhne: r1.ohne,
      durchfuehrung: {}, antraege: [], id: "ma-9", alt: "Jon Doe", neu: "Jonathan Doe" });
    expect(p.waOhne[K("jonathan doe")]).toBe("b0:t2:p1@");
    expect(p.waOhne[K("jon doe")]).toBe("");   // l'entrée suit sa cellule : elle quitte l'ancienne clef
    expect(p.zahlen.waOhne).toBe(1);
    const W2 = JSON.parse(JSON.stringify(W1)); UM.wocheUmbenennen(W2, "Jon Doe", "Jonathan Doe", "ma-9");
    const st2 = { wa: p.wa, ohne: p.waOhne };
    expect(zuSenden(W2, SD3, st2)).toEqual(["Jonathan Doe"]);
    const t9 = PS.planSendenLage({ week: W2, waState: PS.waSicht(st2.wa, st2.ohne), stammdaten: SD3 });
    expect(PS.waPersonGesendet(W2, t9.einsaetze, "Jonathan Doe", PS.waSicht(st2.wa, st2.ohne), SD3)).toBe(false);
    const c2 = await klick(W2, SD3, st2);
    expect(c2.an).toEqual(["Jonathan Doe->ma-9"]);
    expect(zuSenden(W2, SD3, c2)).toEqual([]);
  });
  it("② homonyme : la liste ne bouge pas (même règle que les trois cartes)", () => {
    const ohne = { [K("jon doe")]: "b0:t2:p1@" };
    const p = UM.umbenennenPlan({ mitarbeiter: [...SD2.mitarbeiter, { id: "ma-5", name: "Jonathan Doe" }], weeks: [], conf: {}, wa: {}, waOhne: ohne,
      durchfuehrung: {}, antraege: [], id: "ma-9", alt: "Jon Doe", neu: "Jonathan Doe" });
    expect(p.geteilt).toBe(true);
    expect(p.waOhne).toBe(ohne);
  });
  it("③ la porte client waOhneUmhaengen : fonctionnelle, sur la valeur fraîche, rejouée sans écrire", async () => {
    let mag = { [K("jon doe")]: "b0:t2:p1@", [K("ali")]: "" };
    let n = 0;
    const io = { lesen: async () => mag, schreiben: async (_k, v) => { n++; mag = v; }, frisch: () => true };
    expect(await PS.waOhneUmhaengen("Jon Doe", "Jonathan Doe", "ma-9", io)).toBe(1);
    expect(mag[K("jonathan doe")]).toBe("b0:t2:p1@");
    expect(mag[K("jon doe")]).toBe("");
    expect(await PS.waOhneUmhaengen("Jon Doe", "Jonathan Doe", "ma-9", io)).toBe(0);
    expect(n).toBe(1);
    expect(await PS.waOhneUmhaengen("Jon Doe", "Jonathan Doe", "ma-9", { ...io, frisch: () => false })).toBe(null);
  });
  it("④ la liste se partage par maId : les entrées d'un autre restent, une clef neuve déjà là reçoit l'union", () => {
    const T2 = "16.11-22.11.26";
    const karte = { [K("jon doe")]: "b0:t2:p1@,b0:t0:p0@ma-7,b1:t3:p0@ma-9", [`${T2}_jon doe`]: "b0:t1:p0@", [`${T2}_jonathan doe`]: "b2:t4:p1@ma-9", [K("ali")]: "b0:t0:p3@" };
    const r = UM.waOhneKarteUmhaengen(karte, "Jon Doe", "Jonathan Doe", "ma-9");
    expect(r.zahl).toBe(2);
    expect(r.karte[K("jonathan doe")]).toBe("b0:t2:p1@,b1:t3:p0@ma-9");
    expect(r.karte[K("jon doe")]).toBe("b0:t0:p0@ma-7");
    expect(r.karte[`${T2}_jonathan doe`]).toBe("b2:t4:p1@ma-9,b0:t1:p0@");
    expect(r.karte[`${T2}_jon doe`]).toBe("");
    expect(r.karte[K("ali")]).toBe("b0:t0:p3@");
    expect(UM.waOhneKarteUmhaengen(r.karte, "Jon Doe", "Jonathan Doe", "ma-9").zahl).toBe(0);
    expect(UM.waOhneKarteUmhaengen(karte, "Jon Doe", "jon  doe", "ma-9").karte).toBe(karte);
  });
});

describe("MJ1 · le repli démo / hors ligne du renommage (App.jsx:3050, imClient)", () => {
  const ligne = () => (APP.match(/^.*const mitarbeiterUmbenennen=\(mid,alt,neu\)=>\{.*$/m) || [""])[0];
  // ============================================================
  //  RÉ-ANCRAGE EXPLICITE — P3 P90 m-a (14.11.2026, décision M4 16:54Z).
  //
  //  CE TÉMOIN A CHANGÉ DE TEXTE, PAR DESSEIN. Voici pourquoi, en toutes
  //  lettres, pour que personne n'ait à le deviner.
  //
  //  Ce qu'il protège n'a pas bougé d'un pouce : (a) la liste part AVANT la
  //  clé neuve de state:wa ; (b) la clé ne bouge pas si la liste est refusée ;
  //  (c) la voie AUS reste celle du 38. Ces trois promesses sont toujours
  //  épinglées ci-dessous, et AUCUNE assertion n'a été retirée.
  //
  //  Ce qui a changé, c'est la FORME de l'écriture sous mae:client, et c'est
  //  un correctif : `p.wa` était calculé AVANT l'attente `waOhneUmhaengen` et
  //  écrit APRÈS elle. Une heure d'envoi posée entre-temps — temps réel,
  //  second onglet — n'est pas dans `p.wa`, et l'écrire l'effaçait : la
  //  cellule repassait pour « jamais envoyée », donc un plan renvoyé à
  //  quelqu'un qui l'avait déjà reçu. Le renommage se rejoue donc sur la carte
  //  du MOMENT, par `karteUmhaengen` — la fonction même qu'emploie
  //  `umbenennenPlan` (umbenennen.js:136), pour que la règle reste UNE.
  //
  //  DEUX CHAÎNES ÉPINGLÉES ONT DONC ÉTÉ RÉ-ANCRÉES : la forme de l'écriture
  //  dans la promesse, et le compte des `setWaState(p.wa)` (2 → 1, celui de la
  //  branche AUS). Trois assertions NEUVES prennent la suite, qui tiennent le
  //  COMPORTEMENT plutôt que le texte : l'écriture est fonctionnelle, elle
  //  passe par `karteUmhaengen`, et la voie AUS garde `p.wa`.
  // ============================================================
  it("épingle : la liste part AVANT la clé neuve de state:wa, et la clé ne bouge pas si la liste est refusée", () => {
    const l = ligne();
    const im = l.slice(l.indexOf("const imClient=()=>{"), l.indexOf("umbenennenAmServer(mid,alt,neu)"));
    expect(im).toContain("if(!p.geteilt)waOhneUmhaengen(alt,neu,mid).then(n=>{if(n===null){");
    //  (a)+(b) ré-ancrés : l'ordre et le retour sur refus sont les mêmes ; seule
    //  la forme de l'écriture a changé (voir l'en-tête de ce bloc).
    expect(im).toMatch(/if\(n===null\)\{[^}]*return;\}if\(p\.zahlen\.wa\)setWaState\(\(v\)=>karteUmhaengen\(v,alt,neu\)\.karte\);\}\);/);
    expect(im.split("setWaState(p.wa)").length).toBe(2);   //  ré-ancré (était 3) : UNE seule écriture de `p.wa`, celle de la branche AUS (le 38) ; sous mae:client on écrit désormais sur la carte fraîche
    expect(im).toContain("if(maeClientAn()){if(!p.geteilt)waOhneUmhaengen(alt,neu,mid).then(");   // D5 (39) : la promesse, sous la clé
    expect(im).toContain(";});}else if(p.zahlen.wa)setWaState(p.wa);");   // (c) D5 (39) : AUS = le 38, inchangé
    expect(APP).toMatch(/import \{[^}]*\bwaOhneUmhaengen\b[^}]*\} from "\.\.\/modules\/einsatzsteuerung\/planSenden\.js"/);
  });

  //  Les trois assertions neuves : elles tiennent le COMPORTEMENT, pour que ce
  //  témoin n'ait plus à être ré-ancré la prochaine fois qu'une forme change.
  it("P90 m-a · sous mae:client, on écrit sur la carte du MOMENT, pas sur celle d'avant l'attente", () => {
    const l = ligne();
    const dansLeThen = l.slice(l.indexOf("waOhneUmhaengen(alt,neu,mid)"), l.indexOf("}else", l.indexOf("waOhneUmhaengen(alt,neu,mid)")));
    expect(dansLeThen, "la carte calculée avant l'attente n'est plus écrite telle quelle").not.toMatch(/setWaState\(p\.wa\)/);
    expect(dansLeThen, "forme fonctionnelle : setWaState reçoit une fonction").toMatch(/setWaState\(\s*\(\s*\w+\s*\)\s*=>/);
    expect(dansLeThen, "et la règle du renommage reste UNE : karteUmhaengen").toMatch(/karteUmhaengen\(/);
  });

  it("P90 m-a · la voie SYNCHRONE (hors mae:client) garde p.wa — rien ne s'écrit entre le calcul et l'écriture", () => {
    const l = ligne();
    const sansMae = l.slice(l.indexOf("}else", l.indexOf("waOhneUmhaengen(alt,neu,mid)")));
    expect(sansMae).toMatch(/else if\(p\.zahlen\.wa\)setWaState\(p\.wa\)/);
  });

  it("P90 m-a · karteUmhaengen est importée dans App.jsx", () => {
    expect(APP).toMatch(/import \{[^}]*karteUmhaengen[^}]*\} from "\.\.\/lib\/bugs947\/umbenennen\.js"/);
  });
  it("démo : pas de serveur → imClient ; Jon → Jonathan déplace l'entrée de state:wa_ohne, zuSenden = [Jonathan Doe]", async () => {
    ST.setDemo(true);
    try {
      const W1 = welt([john(), orph()]);
      const r1 = await klick(W1, SD1, { wa: {}, ohne: {} });
      await ST.sSet(PS.WA_OHNE, r1.ohne);
      expect(await umbenennenAmServer("ma-9", "Jon Doe", "Jonathan Doe")).toBe(null);
      //  ce que fait imClient : la liste (porte réelle, magasin de démo), puis la clé de state:wa
      const p = UM.umbenennenPlan({ mitarbeiter: SD2.mitarbeiter, weeks: [W1], conf: {}, wa: r1.wa, durchfuehrung: {}, antraege: [], id: "ma-9", alt: "Jon Doe", neu: "Jonathan Doe" });
      expect(await PS.waOhneUmhaengen("Jon Doe", "Jonathan Doe", "ma-9")).toBe(1);
      const ohne = await ST.sGet(PS.WA_OHNE, {});
      expect(ohne).toEqual({ [K("john doe")]: "", [K("jon doe")]: "", [K("jonathan doe")]: "b0:t2:p1@" });
      const W2 = JSON.parse(JSON.stringify(W1)); UM.wocheUmbenennen(W2, "Jon Doe", "Jonathan Doe", "ma-9");
      expect(zuSenden(W2, SD3, { wa: p.wa, ohne })).toEqual(["Jonathan Doe"]);
    } finally { ST.setDemo(false); }
  });
  it("hors ligne (équipe, lecture tombée) : la liste est refusée → la clé neuve ne s'écrit pas → Jonathan reste « à envoyer »", async () => {
    const vor = { window: globalThis.window, storage: globalThis.window && globalThis.window.storage, nav: globalThis.navigator };
    globalThis.window = globalThis.window || { addEventListener() {}, removeEventListener() {}, location: { href: "http://localhost/", search: "" } };
    const geschrieben = [];
    globalThis.window.storage = { get: async () => { throw new TypeError("fetch failed"); }, set: async (k) => { geschrieben.push(k); } };
    Object.defineProperty(globalThis, "navigator", { value: { onLine: false }, configurable: true });
    try {
      expect(ST.istTeamModus()).toBe(true);
      expect(await umbenennenAmServer("ma-9", "Jon Doe", "Jonathan Doe")).toBe(null);
      expect(await PS.waOhneUmhaengen("Jon Doe", "Jonathan Doe", "ma-9")).toBe(null);
      expect(geschrieben).toEqual([]);
      //  la clé de state:wa n'a pas bougé (imClient ne l'écrit qu'après la liste) : Jonathan n'a rien « reçu »
      const W1 = welt([john(), orph()]);
      const r1 = await klick(W1, SD1, { wa: {}, ohne: {} });
      const W2 = JSON.parse(JSON.stringify(W1)); UM.wocheUmbenennen(W2, "Jon Doe", "Jonathan Doe", "ma-9");
      expect(zuSenden(W2, SD3, { wa: r1.wa, ohne: r1.ohne })).toContain("Jonathan Doe");
    } finally {
      if (!vor.window) delete globalThis.window;
      else if (vor.storage === undefined) delete globalThis.window.storage; else globalThis.window.storage = vor.storage;
      Object.defineProperty(globalThis, "navigator", { value: vor.nav, configurable: true });
    }
  });
});

describe("MJ2 · aucun reçu écrit sur une liste non lue", () => {
  async function monde() {
    const W1 = welt([john(), orph()]);
    const r1 = await klick(W1, SD1, { wa: {}, ohne: {} });
    const eins = PS.personenKanon(PS.planSendenLage({ week: W1, waState: PS.waSicht(r1.wa, r1.ohne), stammdaten: SD2 }).einsaetze, SD2).eins;
    return { W1, r1, eins };
  }
  it("L1 · wa.me de John avant la lecture : le geste relit state:wa_ohne et juge dessus", async () => {
    const { W1, r1, eins } = await monde();
    for (const connue of [r1.ohne, {}]) {
      PS.waOhneMerken(connue);
      let wa = r1.wa; let ohne = r1.ohne;   // le magasin, lui, a la liste
      const ok = await PS.waGesendet({ week: W1, eins, name: "John Doe", stammdaten: SD2, waState: r1.wa,
        setWaOhne: async (f) => { ohne = f(ohne); return true; }, setWaState: (f) => { wa = f(wa); return true; } });
      expect(ok).toBe(true);
      expect(ohne[K("jon doe")]).toBe("b0:t2:p1@");
      expect(zuSenden(W1, SD2, { wa, ohne })).toEqual(["Jon Doe"]);
    }
  });
  it("L1 · par la porte réelle : lecture tombée (non fraîche) → rien n'est écrit, false", async () => {
    const { W1, r1, eins } = await monde();
    PS.waOhneMerken({});
    let geschrieben = 0; let wa = r1.wa;
    const io = { lesen: async () => ({}), schreiben: async () => { geschrieben++; }, frisch: () => false };
    const ok = await PS.waGesendet({ week: W1, eins, name: "John Doe", stammdaten: SD2, waState: r1.wa,
      setWaOhne: (f) => PS.waOhneSchreiben(f, io), setWaState: (f) => { wa = f(wa); return true; } });
    expect(ok).toBe(false);
    expect(geschrieben).toBe(0);
    expect(wa).toBe(r1.wa);
  });
  it("L1 · par la porte réelle : lecture fraîche → la liste du magasin fait foi", async () => {
    const { W1, r1, eins } = await monde();
    PS.waOhneMerken({});
    let mag = r1.ohne; let wa = r1.wa;
    const io = { lesen: async () => mag, schreiben: async (_k, v) => { mag = v; }, frisch: () => true };
    const ok = await PS.waGesendet({ week: W1, eins, name: "John Doe", stammdaten: SD2, waState: r1.wa,
      setWaOhne: (f) => PS.waOhneSchreiben(f, io), setWaState: (f) => { wa = f(wa); return true; } });
    expect(ok).toBe(true);
    expect(zuSenden(W1, SD2, { wa, ohne: mag })).toEqual(["Jon Doe"]);
    expect(PS.waOhneStand()).toBe(mag);   // la lecture du geste devient la liste connue
  });
  it("L2 · Plan senden (in-app) avec une vue sans liste : les clés se jugent sur la liste du magasin", async () => {
    const { W1, r1 } = await monde();
    //  John est « neu » (sa clé de semaine n'est pas là : données inventées), Jon Doe ne l'est pas ;
    //  l'écran n'a pas encore lu state:wa_ohne. John part : son texte porte sa cellule « Jon Doe ».
    const W2 = W1;
    const st = { wa: { ...r1.wa }, ohne: r1.ohne }; delete st.wa[K("john doe")];
    const c = await klick(W2, SD2, st, { ohneVue: {} });
    expect(c.an).toEqual(["John Doe->ma-7"]);
    expect(c.ohne[K("jon doe")]).toBe("b0:t2:p1@");
    expect(zuSenden(W2, SD2, c)).toContain("Jon Doe");
  });
});

describe("mi-1 · la règle « périmée » du JS = celle du SQL (monde T5 du banc lot-d4, tour 10)", () => {
  it("mêmes cellules non « gesendet » que bestaetigung_offen, liste par liste", () => {
    const r = (d) => { const x = leer(); Object.entries(d).forEach(([i, c]) => { x[i] = c; }); return x; };
    const W = welt([r({ 0: z("Ali", "ma-1"), 2: z("Jon Doe") }), r({ 0: z("Jon Doe", "ma-7"), 2: z("Jon Doe") }),
      r({ 0: z("Jon Doe") }), r({ 2: z("Jon Doe", "ma-7") })]);
    const SD = { mitarbeiter: [...SD1.mitarbeiter, { id: "ma-9", name: "Jon Doe" }] };   //  chaque cellule a un destinataire
    const nicht = (liste) => {
      const v = PS.waSicht({ [K("jon doe")]: "2026-11-03T09:00:00.000Z" }, { [K("jon doe")]: liste });
      const e = PS.planSendenLage({ week: W, waState: v, stammdaten: SD }).einsaetze.filter((x) => (x.zellName || x.name) === "Jon Doe");
      return e.filter((x) => PS.waZelleGesendet(v, W, x, SD, e) === null).map((x) => `t${x.tag}p${x.pi}`).sort();
    };
    const ALLE = ["t0p1", "t0p2", "t2p0", "t2p1", "t2p3"];
    expect(nicht("b0:t0:p1@,b0:t2:p0@,b0:t2:p1@")).toEqual(["t0p2", "t2p0", "t2p1"]);
    expect(nicht("b0:t0:p2@,b0:t2:p0@,b0:t2:p1@")).toEqual(["t0p2", "t2p0", "t2p1"]);
    expect(nicht("b0:t0:p1@")).toEqual(["t0p2"]);
    expect(nicht("")).toEqual([]);
    expect(nicht("b0:t2:p7@")).toEqual(ALLE);
    expect(nicht("b0:t2:p7@,b0:t2:p8@")).toEqual(["t2p0", "t2p1"]);
    expect(nicht("b0:t2:p0@,b0:t2:p9@")).toEqual(["t2p0", "t2p1"]);
    expect(nicht("b0:t0:p1@zz")).toEqual(ALLE);
  });
});

describe("MJ4 · la sauvegarde emporte state:wa_ohne", () => {
  it("state:wa_ohne ∈ BACKUP_KEYS", () => {
    expect(BK.BACKUP_KEYS).toContain("state:wa_ohne");
  });
});
