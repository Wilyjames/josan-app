// ============================================================
//  LAUF 4 · ma-erreichbarkeit · TOUR 6 (relecture du tour 5, 458f3af59) —
//  preuve : coord/preuves-mae-t4 (PREUVE-T5.md, sondes/zz-probe-t5*).
//
//  B1'  : wa.me vers « Maxi Muster » (ma-1, cellule « Max Muster » le mercredi)
//         écrivait `max muster` : le vendredi de l'homonyme ma-2 passait pour reçu.
//  B1'' : même défaut avec une cellule « Jon Doe » SANS maId.
//         Règle (coordination) : la clé d'un nom de cellule ne s'écrit que si
//         TOUTES les cellules ouvertes de ce nom (tous maId, sans maId compris)
//         sont dans le texte envoyé ; sinon elles restent « à envoyer ».
//  M1'  : le clic suit la source et l'état de la ligne — lecture tombée ⇒ un
//         Urlaub n'écarte personne, ni à l'écran ni à l'envoi.
//  m-401 : une session morte n'est pas une lecture « gelesen ».
//  DONNÉES INVENTÉES.
// ============================================================
/* global process */
process.env.TZ = "Europe/Berlin";
import { describe, it, expect, afterEach } from "vitest";
import { vi } from "vitest";
vi.mock("../../modules/bestaetigung/maeClient.js", () => ({ MAE_CLIENT: "mae:client", maeClientAn: () => true }));   // D5 (39) : ce banc juge le lot SOUS la clé mae:client (EIN)
import { readFileSync } from "node:fs";

globalThis.window = globalThis.window || { addEventListener() {}, removeEventListener() {}, location: { href: "http://localhost/", search: "" } };
globalThis.document = globalThis.document
  || { addEventListener() {}, removeEventListener() {}, hidden: false, documentElement: { style: {}, classList: { add() {}, remove() {} } } };
globalThis.localStorage = globalThis.localStorage || { getItem: () => null, setItem() {}, removeItem() {}, key: () => null, length: 0 };

const PS = await import("../../modules/einsatzsteuerung/planSenden.js");
const { wKey } = await import("../../modules/bestaetigung/logic.js");
const { planNachricht } = await import("../../lib/planNachricht.js");
const { urlaubFreigabenLesen, freigabenSicht } = await import("../../modules/verwaltung/urlaubFreigabenLesen.js");
const { leseFehlerMelden, leseFehlerFrei, leseFehlerFuer } = await import("../../lib/leseFehler.js");
const { sitzungTotMelden, sitzungWiederDa } = await import("../../lib/sitzung-tot.js");
const KNOPF = readFileSync(new URL("../../modules/einsatzsteuerung/components/PlanSendenKnopf.jsx", import.meta.url), "utf8");

//  repli : sur 458f3af59, le lien wa.me écrivait waSchluesselImText — le banc rougit sur le comportement
const schreib = PS.waSchluesselZuSchreiben || PS.waSchluesselImText;
const tp = () => ({ uhrzeit: "07:00-15:00", kunde: "K", status: "" });
const z = (gm, maId) => ({ funktion: "SAKRA", gemeldet: gm, ...(maId ? { maId } : {}) });
const T = "2026-11-05T10:00:00Z";
const leer = () => [{}, {}, {}, {}, {}, {}, {}];
const nachWa = (W, keys) => Object.fromEntries(keys.map((k) => [k, T]));

for (const [TAG, MON] of [
  ["09.11-15.11.26", "2026-11-08T23:00:00.000Z"],
  ["30.11-06.12.26", "2026-11-29T23:00:00.000Z"],   // à cheval sur deux mois
]) {
  //  B1' : ma-1 (fiche « Maxi Muster ») mercredi « Max Muster », jeudi « Maxi Muster » ; ma-2 (« Max Muster ») vendredi
  const stammB1 = { mitarbeiter: [{ id: "ma-1", name: "Maxi Muster" }, { id: "ma-2", name: "Max Muster" }] };
  const wB1 = () => {
    const p1 = leer(); p1[2] = z("Max Muster", "ma-1"); p1[3] = z("Maxi Muster", "ma-1");
    const p2 = leer(); p2[4] = z("Max Muster", "ma-2");
    return { tag: TAG, monday: MON, blocks: [{ addr: "S", titles: ["", "", "B", "B", "B", "", ""],
      days: [{}, {}, tp(), tp(), tp(), {}, {}], pers: [{ perDay: p1 }, { perDay: p2 }] }] };
  };
  //  B1'' : ma-7 (fiche « John Doe ») lundi « Jon Doe », mardi « John Doe » ; mercredi « Jon Doe » sans maId
  const stammB2 = { mitarbeiter: [{ id: "ma-7", name: "John Doe" }, { id: "ma-x", name: "Jon Doe" }] };
  const wB2 = () => {
    const p = leer(); p[0] = z("Jon Doe", "ma-7"); p[1] = z("John Doe", "ma-7");
    const q = leer(); q[2] = z("Jon Doe");
    return { tag: TAG, monday: MON, blocks: [{ addr: "S", titles: ["B", "B", "B", "", "", "", ""],
      days: [tp(), tp(), tp(), {}, {}, {}, {}], pers: [{ perDay: p }, { perDay: q }] }] };
  };

  describe(`B1' · homonyme (${TAG})`, () => {
    it("wa.me vers « Maxi Muster » n'écrit que `maxi muster` ; le vendredi de ma-2 reste à envoyer", () => {
      const W = wB1();
      const eins = PS.personenKanon(PS.planSendenEinsaetze(W), stammB1).eins;
      const text = planNachricht("Maxi Muster", W, eins, 0, {}, stammB1, {});
      expect(text).toMatch(/2 Einsätze/);                      // mercredi + jeudi : la personne a UN message avec ses deux jours
      const keys = schreib(W, eins, "Maxi Muster");
      expect(keys).toEqual([wKey(TAG, "Maxi Muster")]);
      const ws = nachWa(W, keys);
      const marken = PS.nichtGesendeteSchichten({ week: W, waState: ws, stammdaten: stammB1 });
      expect(marken.get(`${TAG}_0_4_1`)).toBe("neu");          // vendredi de ma-2 : jamais parti
      expect(marken.get(`${TAG}_0_2_0`)).toBe("neu");          // mercredi de ma-1 : la clé partagée n'est pas écrite → reste visible
      expect(marken.has(`${TAG}_0_3_0`)).toBe(false);          // jeudi « Maxi Muster » : reçu
      expect(PS.planSendenLage({ week: W, waState: ws, stammdaten: stammB1 }).zuSenden.length).toBeGreaterThan(0);
      // l'écran WhatsApp : « Maxi Muster » n'est pas « gesendet » tant qu'une de ses clés manque
      expect(PS.waSchluesselImText(W, eins, "Maxi Muster").every((k) => !!ws[k])).toBe(false);
    });
    it("les deux envoyés (in-app, un seul lot) : toutes les clés s'écrivent", () => {
      const W = wB1();
      const eins = PS.personenKanon(PS.planSendenEinsaetze(W), stammB1).eins;
      const kand = [wKey(TAG, "Max Muster"), wKey(TAG, "Maxi Muster")];
      expect(PS.waSchluesselSchreibbar(W, eins, ["Maxi Muster"], kand)).toEqual([wKey(TAG, "Maxi Muster")]);
      expect(PS.waSchluesselSchreibbar(W, eins, ["Maxi Muster", "Max Muster"], kand).sort()).toEqual(kand.sort());
    });
    //  Tour 8 (MJ1', décision de la coordination) : ma-2 SANS fiche est « ohne Akte » — sa cellule ne
    //  peut partir vers personne, elle ne bloque plus la clé (elle se dit « nicht zustellbar »). Le tour 6
    //  attendait l'inverse (maId = destinataire) ; la règle a changé, l'attente suit.
    it("in-app : ma-2 sans fiche ne reçoit rien — sa cellule « ohne Akte » ne bloque plus `max muster` (MJ1')", async () => {
      const W = wB1();
      const nurMa1 = { mitarbeiter: [{ id: "ma-1", name: "Maxi Muster" }] };
      let ws = {}; let msgs = [];
      await PS.planAnAlleSenden({ week: W, wi: 0, hinweise: {}, stammdaten: nurMa1, wochen: [W], eins: PS.planSendenEinsaetze(W), waState: {},
        nurNeue: false, setMsgs: (f) => { msgs = f([]); return true; }, setWaState: (f) => { ws = f(ws); return true; }, toast: () => {},
        bestaetigen: async () => true, meldeAlle: async () => {}, antraege: [], freigaben: {}, statusMap: new Map() });
      expect(msgs.map((m) => m.maId)).toEqual(["ma-1"]);
      expect(Object.keys(ws).filter((k) => !k.startsWith("ohne:")).sort()).toEqual([wKey(TAG, "Max Muster"), wKey(TAG, "Maxi Muster")].sort());
      expect(PS.nichtGesendeteSchichten({ week: W, waState: ws, stammdaten: nurMa1 }).get(`${TAG}_0_4_1`)).toBe("ohneAkte");
    });
  });

  describe(`B1'' · cellule sans maId (${TAG})`, () => {
    it("wa.me vers « John Doe » n'écrit pas `jon doe` : le mercredi sans maId reste à envoyer", () => {
      const W = wB2();
      const eins = PS.personenKanon(PS.planSendenEinsaetze(W), stammB2).eins;
      expect(planNachricht("John Doe", W, eins, 0, {}, stammB2, {})).toMatch(/2 Einsätze/);
      const keys = schreib(W, eins, "John Doe");
      expect(keys).toEqual([wKey(TAG, "John Doe")]);
      const ws = nachWa(W, keys);
      const marken = PS.nichtGesendeteSchichten({ week: W, waState: ws, stammdaten: stammB2 });
      expect(marken.get(`${TAG}_0_2_1`)).toBe("neu");
    });
    it("sans la cellule orpheline, la personne à deux noms écrit ses deux clés (ce qui tenait)", () => {
      const W = wB2(); W.blocks[0].pers[1].perDay[2] = {};
      const eins = PS.personenKanon(PS.planSendenEinsaetze(W), stammB2).eins;
      const keys = schreib(W, eins, "John Doe");
      expect(keys.sort()).toEqual([wKey(TAG, "John Doe"), wKey(TAG, "Jon Doe")].sort());
      expect(PS.planSendenLage({ week: W, waState: nachWa(W, keys), stammdaten: stammB2 }).zuSenden).toEqual([]);
    });
  });
}

describe("M1' · le clic suit la ligne", () => {
  const TAG = "09.11-15.11.26", MON = "2026-11-08T23:00:00.000Z";
  const W = { tag: TAG, monday: MON, blocks: [{ addr: "S", titles: ["B", "", "", "", "", "", ""], days: [tp(), {}, {}, {}, {}, {}, {}],
    pers: [{ perDay: [z("Anna Muster", "ma-anna"), {}, {}, {}, {}, {}, {}] }, { perDay: [z("Bernd B", "ma-b"), {}, {}, {}, {}, {}, {}] }] }] };
  const SD = { mitarbeiter: [{ id: "ma-anna", name: "Anna Muster" }, { id: "ma-b", name: "Bernd B" }] };
  const antraege = [{ id: "u1", typ: "urlaub", name: "Anna Muster", mitarbeiterId: "ma-anna", von: "2026-11-09", bis: "2026-11-09", status: "genehmigt" }];
  afterEach(() => leseFehlerFrei("state:verwaltung"));
  const klick = async (extra) => {
    let msgs = []; let boite = null;
    await PS.planAnAlleSenden({ week: W, wi: 0, hinweise: {}, stammdaten: SD, wochen: [W], eins: PS.planSendenEinsaetze(W), nurNeue: true, waState: {},
      setMsgs: (f) => { msgs = f([]); return true; }, setWaState: () => true, toast: () => {}, bestaetigen: async (x) => { boite = x.details; return true; },
      meldeAlle: async () => {}, antraege, statusMap: new Map(), ...extra });
    return { boite, envoyes: msgs.map((m) => m.name) };
  };
  it("lecture tombée : la ligne compte Anna, le clic (état de la ligne) l'envoie aussi", async () => {
    leseFehlerMelden("state:verwaltung", new Error("offline"));
    const sicht = freigabenSicht({ data: await urlaubFreigabenLesen({ lesen: async () => null }) });
    expect(sicht.urlaubFreigabenStand).toBe("fehler");
    const ausser = PS.planAusschluss({ statusMap: new Map(), antraege, freigaben: sicht.urlaubFreigaben, monday: MON });
    const ligne = PS.planSendenLage({ week: W, waState: {}, stammdaten: SD, ausser }).zuSenden;
    expect(ligne).toEqual(["Anna Muster", "Bernd B"]);
    //  une relecture qui aurait « réussi » entre-temps ne change pas l'état que la ligne a montré
    const r = await klick({ freigabenStand: sicht.urlaubFreigabenStand,
      freigabenLesen: async () => ({ stand: "gelesen", freigaben: { u1: { status: "freigegeben" } } }) });
    expect(r.envoyes).toEqual(ligne);
    expect(r.boite).toBe("Anna Muster, Bernd B");
  });
  it("la porte relit par la même source : lecture tombée au clic ⇒ personne n'est écarté par l'Urlaub", async () => {
    const r = await klick({ freigabenLesen: async () => ({ stand: "fehler", freigaben: null }) });
    expect(r.envoyes).toEqual(["Anna Muster", "Bernd B"]);
  });
  it("lecture réussie, Freigabe « freigegeben » : Anna est écartée, comme à la ligne", async () => {
    const r = await klick({ freigabenLesen: async () => ({ stand: "gelesen", freigaben: { u1: { status: "freigegeben" } } }) });
    const ausser = PS.planAusschluss({ statusMap: new Map(), antraege, freigaben: { u1: { status: "freigegeben" } }, monday: MON });
    expect(r.envoyes).toEqual(PS.planSendenLage({ week: W, waState: {}, stammdaten: SD, ausser }).zuSenden);
  });
  it("le bouton passe l'état de la ligne", () => {
    expect(KNOPF).toContain("freigabenStand: pruefung })");
  });
});

describe("m-401 · session morte = lecture tombée", () => {
  afterEach(() => { sitzungWiederDa(); leseFehlerFrei("state:verwaltung"); });
  it("garde levé après la lecture : « fehler », inscrit au registre pour state:verwaltung seulement", async () => {
    sitzungTotMelden();
    const r = await urlaubFreigabenLesen({ lesen: async () => ({ urlaubFreigaben: {} }) });
    expect(r.stand).toBe("fehler");
    expect(freigabenSicht({ data: r }).urlaubFreigabenStand).toBe("fehler");
    expect(leseFehlerFuer("state:verwaltung")).toBeTruthy();
    expect(leseFehlerFuer("state:antraege")).toBeNull();
  });
  it("session vivante : « gelesen »", async () => {
    const r = await urlaubFreigabenLesen({ lesen: async () => ({ urlaubFreigaben: { a: 1 } }) });
    expect(r).toEqual({ stand: "gelesen", freigaben: { a: 1 } });
  });
});
