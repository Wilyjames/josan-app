// ============================================================
//  LAUF 4 · ma-erreichbarkeit · TOUR 8 (relecture du tour 7, cb83d208b ;
//  preuve coord/preuves-mae-t4 PREUVE-T7.md).
//  MJ1' : une cellule dont le maId ne pointe vers AUCUNE fiche (« ma-alt »)
//         est « ohne Akte » — le destinataire se résout comme ficheFuer.
//  m2   : une cellule livrée par le maId d'une cellule sœur n'est pas « nicht
//         zustellbar ».
//  m1   : une cellule qui GAGNE un destinataire après l'envoi redevient « à
//         envoyer » (scénario ma-9).
//  m4   : N9/N10 — le câblage de sitzungsLesung dans abwesenheitsLeser et
//         abgelehntLeser.
//  DONNÉES INVENTÉES.
// ============================================================
/* global process */
process.env.TZ = "Europe/Berlin";
import { describe, it, expect, afterEach } from "vitest";
import { vi } from "vitest";
vi.mock("../../modules/bestaetigung/maeClient.js", () => ({ MAE_CLIENT: "mae:client", maeClientAn: () => true }));   // D5 (39) : ce banc juge le lot SOUS la clé mae:client (EIN)

globalThis.window = globalThis.window || { addEventListener() {}, removeEventListener() {}, location: { href: "http://localhost/", search: "" } };
globalThis.document = globalThis.document
  || { addEventListener() {}, removeEventListener() {}, hidden: false, documentElement: { style: {}, classList: { add() {}, remove() {} } } };
globalThis.localStorage = globalThis.localStorage || { getItem: () => null, setItem() {}, removeItem() {}, key: () => null, length: 0 };

const PS = await import("../../modules/einsatzsteuerung/planSenden.js");
const { wKey } = await import("../../modules/bestaetigung/logic.js");
const ST = await import("../../lib/sitzung-tot.js");
const { leseFehlerFuer, leseFehlerFrei } = await import("../../lib/leseFehler.js");

const tp = () => ({ uhrzeit: "07:00-15:00", kunde: "K", status: "" });
const z = (gm, maId) => ({ funktion: "SAKRA", gemeldet: gm, ...(maId ? { maId } : {}) });
const leer = () => [{}, {}, {}, {}, {}, {}, {}];

//  Tour 9 : `ws` est la VUE (PS.waSicht) — state:wa et la liste state:wa_ohne, chacune écrite
//  par son setter ; state:wa ne reçoit jamais de clé « ohne: » (miroir kvs_wa).
async function klick(W, ws, S) {
  const wa = Object.fromEntries(Object.entries(ws).filter(([k]) => !k.startsWith("ohne:")));
  const ohne = Object.fromEntries(Object.entries(ws).filter(([k]) => k.startsWith("ohne:")).map(([k, v]) => [k.slice(5), v]));
  const lage = PS.planSendenLage({ week: W, waState: PS.waSicht(wa, ohne), stammdaten: S });
  let msgs = []; let neu = wa; let neuOhne = ohne;
  if (lage.zuSenden.length) await PS.planAnAlleSenden({ week: W, wi: 0, hinweise: {}, stammdaten: S, wochen: [W], eins: lage.einsaetze,
    nurNeue: true, waState: PS.waSicht(wa, ohne), setMsgs: (f) => { msgs = f([]); return true; }, setWaState: (f) => { neu = f(wa); return true; },
    setWaOhne: (f) => { neuOhne = f(ohne); return true; },
    toast: () => {}, bestaetigen: async () => true, meldeAlle: async () => {}, antraege: [], freigaben: {}, statusMap: new Map() });
  expect(Object.keys(neu).filter((k) => k.startsWith("ohne:"))).toEqual([]);
  return { envoyes: msgs.map((m) => m.name), ws: PS.waSicht(neu, neuOhne) };
}
const drei = async (W, S) => { let ws = {}; const e = []; for (let i = 0; i < 3; i++) { const r = await klick(W, ws, S); e.push(r.envoyes); ws = r.ws; } return { envois: e, ws }; };

for (const [TAG, MON] of [["09.11-15.11.26", "2026-11-08T23:00:00.000Z"], ["30.11-06.12.26", "2026-11-29T23:00:00.000Z"]]) {
  const STAMM = { mitarbeiter: [{ id: "ma-7", name: "John Doe" }] };
  //  ma-7 : lundi « Jon Doe », mardi « John Doe » ; mercredi « Jon Doe » au maId `ma-alt` (fiche absente)
  const wAlt = () => {
    const p = leer(); p[0] = z("Jon Doe", "ma-7"); p[1] = z("John Doe", "ma-7");
    const q = leer(); q[2] = z("Jon Doe", "ma-alt");
    return { tag: TAG, monday: MON, blocks: [{ addr: "S", titles: ["B", "B", "B", "", "", "", ""],
      days: [tp(), tp(), tp(), {}, {}, {}, {}], pers: [{ perDay: p }, { perDay: q }] }] };
  };

  describe(`MJ1' · maId sans fiche (${TAG})`, () => {
    it("3 clics : UN envoi, état soldé", async () => {
      const { envois, ws } = await drei(wAlt(), STAMM);
      expect(envois).toEqual([["John Doe"], [], []]);
      expect(PS.planSendenLage({ week: wAlt(), waState: ws, stammdaten: STAMM }).zuSenden).toEqual([]);
    });
    it("la grille dit « ohneAkte » pour la cellule ma-alt ; le lundi de John n'est plus marqué", async () => {
      const W = wAlt(); const { ws } = await klick(W, {}, STAMM);
      const m = PS.nichtGesendeteSchichten({ week: W, waState: ws, stammdaten: STAMM });
      expect(m.get(`${TAG}_0_2_1`)).toBe("ohneAkte");
      expect(m.get(`${TAG}_0_0_0`)).toBeUndefined();
    });
    it("wa.me vers John écrit `jon doe` ; aucun « per In-App senden » à tort", () => {
      const W = wAlt(); const eins = PS.personenKanon(PS.planSendenEinsaetze(W), STAMM).eins;
      expect(PS.waSchluesselZuSchreiben(W, eins, "John Doe", STAMM).sort()).toEqual([wKey(TAG, "John Doe"), wKey(TAG, "Jon Doe")].sort());
      expect(PS.waSendeHinweis(W, eins, "John Doe", STAMM)).toBeNull();
    });
  });

  describe(`m2 · cellule livrée par sa sœur (${TAG})`, () => {
    it("« Jon Doe » sans maId, à côté de « Jon Doe » + ma-7 : livrée (texte de Jon Doe), jamais « ohneAkte »", () => {
      const p = leer(); p[0] = z("Jon Doe", "ma-7");
      const q = leer(); q[2] = z("Jon Doe");
      const W = { tag: TAG, monday: MON, blocks: [{ addr: "S", titles: ["B", "", "B", "", "", "", ""], days: [tp(), {}, tp(), {}, {}, {}, {}], pers: [{ perDay: p }, { perDay: q }] }] };
      const m = PS.nichtGesendeteSchichten({ week: W, waState: { [wKey(TAG, "X")]: "2026-11-01T00:00:00Z" }, stammdaten: STAMM });
      expect(m.get(`${TAG}_0_2_1`)).toBe("neu");
      const eins = PS.personenKanon(PS.planSendenEinsaetze(W), STAMM).eins;
      expect(eins.every((e) => PS.zelleHatEmpfaenger(e, STAMM, eins))).toBe(true);
    });
  });

  describe(`m1 · l'orpheline qui gagne un destinataire redevient « à envoyer » (${TAG})`, () => {
    //  ma-7 (« John Doe ») : lundi « Jon Doe », mardi « John Doe » ; mercredi « Jon Doe » sans maId ni fiche
    const wJ = () => {
      const p = leer(); p[0] = z("Jon Doe", "ma-7"); p[1] = z("John Doe", "ma-7");
      const q = leer(); q[2] = z("Jon Doe");
      return { tag: TAG, monday: MON, blocks: [{ addr: "S", titles: ["B", "B", "B", "", "", "", ""],
        days: [tp(), tp(), tp(), {}, {}, {}, {}], pers: [{ perDay: p }, { perDay: q }] }] };
    };
    const S9 = { mitarbeiter: [{ id: "ma-7", name: "John Doe" }, { id: "ma-9", name: "Jon Doe" }] };
    it("clic 1 (sans ma-9) ; fiche ma-9 créée → Jon Doe est à envoyer, la grille marque son mercredi ; clic 2 l'envoie ; puis soldé", async () => {
      const W = wJ();
      const c1 = await klick(W, {}, STAMM);
      expect(c1.envoyes).toEqual(["John Doe"]);
      expect(c1.ws[PS.waOhneSchluessel(wKey(TAG, "Jon Doe"))]).toBe("b0:t2:p1@");
      const lage = PS.planSendenLage({ week: W, waState: c1.ws, stammdaten: S9 });
      expect(lage.zuSenden).toEqual(["Jon Doe"]);
      expect(PS.nichtGesendeteSchichten({ week: W, waState: c1.ws, stammdaten: S9 }).get(`${TAG}_0_2_1`)).toBe("neu");
      const eins = PS.personenKanon(PS.planSendenEinsaetze(W), S9).eins;
      expect(PS.waPersonGesendet(W, eins, "Jon Doe", c1.ws, S9)).toBe(false);
      const c2 = await klick(W, c1.ws, S9);
      expect(c2.envoyes).toEqual(["Jon Doe"]);
      expect(c2.ws[PS.waOhneSchluessel(wKey(TAG, "Jon Doe"))]).toBe("");
      expect(PS.planSendenLage({ week: W, waState: c2.ws, stammdaten: S9 }).zuSenden).toEqual([]);
      expect((await klick(W, c2.ws, S9)).envoyes).toEqual([]);
    });
    it("wa.me : waEintraege écrit la clé (state:wa) ; waOhneEintraege la liste des orphelines (state:wa_ohne, tour 9)", () => {
      const W = wJ(); const eins = PS.personenKanon(PS.planSendenEinsaetze(W), STAMM).eins;
      const e = PS.waEintraege(W, eins, "John Doe", STAMM, "T");
      expect(e[wKey(TAG, "Jon Doe")]).toBe("T");
      expect(Object.keys(e).filter((k) => k.startsWith("ohne:"))).toEqual([]);
      const o = PS.waOhneEintraege(W, eins, "John Doe", STAMM);
      expect(o[wKey(TAG, "Jon Doe")]).toBe("b0:t2:p1@");
      expect(o[wKey(TAG, "John Doe")]).toBe("");
    });
  });

  describe(`fuzz MJ1' (${TAG})`, () => {
    it("aucun monde ne renvoie au 3e clic ; aucune cellule livrable dite « ohneAkte »", async () => {
      const NAMEN = ["Jon Doe", "John Doe", "Max Muster", "Maxi Muster", "Ali"];
      const IDS = ["", "ma-1", "ma-2", "ma-alt"];
      let seed = 11; const rnd = (n) => { seed = (seed * 48271) % 2147483647; return seed % n; };
      let renvoie = 0; let faux = 0;
      for (let w = 0; w < 150; w++) {
        const S = { mitarbeiter: ["ma-1", "ma-2"].filter(() => rnd(4)).map((id) => ({ id, name: NAMEN[rnd(NAMEN.length)] })) };
        const pers = [0, 1, 2].map(() => ({ perDay: leer().map((_, d) => (d < 5 && rnd(2) ? z(NAMEN[rnd(NAMEN.length)], IDS[rnd(IDS.length)]) : {})) }));
        const W = { tag: TAG, monday: MON, blocks: [{ addr: "S", titles: ["B", "B", "B", "B", "B", "", ""], days: [tp(), tp(), tp(), tp(), tp(), {}, {}], pers }] };
        const { envois, ws } = await drei(W, S);
        if (envois[2].length) renvoie++;
        //  oracle indépendant : une cellule est livrable si un nom de mitFiche porte son nom (canonique)
        const lage = PS.planSendenLage({ week: W, waState: ws, stammdaten: S });
        const m = PS.nichtGesendeteSchichten({ week: W, waState: ws, stammdaten: S });
        for (const e of lage.einsaetze) {
          const livrable = lage.mitFiche.some((n) => n === e.name);
          if (livrable && m.get(`${TAG}_${e.block}_${e.tag}_${e.pi}`) === "ohneAkte") faux++;
        }
      }
      expect(renvoie).toBe(0);
      expect(faux).toBe(0);
    });
  });
}

describe("m4 · N9/N10 — le câblage de sitzungsLesung dans les lecteurs de la porte", () => {
  afterEach(() => { ST.sitzungWiederDa(); for (const k of ["state:antraege", "state:conf2"]) leseFehlerFrei(k); });
  it("N9 : abwesenheitsLeser lit state:antraege par sitzungsLesung — un 401 pendant la lecture s'inscrit", async () => {
    leseFehlerFrei("state:antraege");
    const vor = ST.sitzungTotMeldungen();
    ST.sitzungTotMelden();                            // session morte : la lecture qui suit n'a pas lieu
    expect(ST.sitzungTotMeldungen()).toBe(vor + 1);
    const p = await PS.abwesenheitsLeser({ freigaben: {}, monday: "2026-11-08T23:00:00.000Z" });
    expect(typeof p).toBe("function");
    expect(leseFehlerFuer("state:antraege")).toBeTruthy();
  });
  it("N10 : abgelehntLeser lit state:conf2 par sitzungsLesung — un 401 pendant la lecture s'inscrit", async () => {
    leseFehlerFrei("state:conf2");
    const p = await PS.abgelehntLeser({ week: { tag: "09.11-15.11.26", blocks: [] }, lesen: async () => { ST.sitzungTotMelden(); return null; } });
    expect(p({ id: "x" })).toBe(false);
    expect(leseFehlerFuer("state:conf2")).toBeTruthy();
  });
});
