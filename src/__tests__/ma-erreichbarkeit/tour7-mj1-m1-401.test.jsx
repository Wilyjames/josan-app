// ============================================================
//  LAUF 4 · ma-erreichbarkeit · TOUR 7 (relecture du tour 6 et du lot D4 ;
//  preuve coord/preuves-mae-t4 PREUVE-T6.md, sondes zz-probe-t6*).
//
//  MJ1 : une cellule « ohne Akte » (sans maId ni fiche) bloquait pour toujours
//        la clé `jon doe` : 3 clics « Nicht gesendete Schichten senden » = 3
//        envois à John Doe. Elle ne bloque plus ; elle se dit « nicht
//        zustellbar (ohne Akte) ». Le fuzz B1' reste à 0 (mini-fuzz ici).
//  m1  : limite déclarée — wa.me et homonymes de fiche : « per In-App senden ».
//  m2  : 401 pendant la fenêtre de grâce de 5 s → « fehler », jamais « gelesen ».
//  m3  : state:antraege et state:conf2 s'inscrivent à leseFehler sur un 401.
//  m4  : MU1 (draussen sur le nom canonique) et MU3 (garde lu avant la lecture).
//  m10 : « Letzte Erinnerung » rattachée aussi par le nom (cellule sans maId).
//  DONNÉES INVENTÉES.
// ============================================================
/* global process */
process.env.TZ = "Europe/Berlin";
import { describe, it, expect, afterEach } from "vitest";
import { vi } from "vitest";
vi.mock("../../modules/bestaetigung/maeClient.js", () => ({ MAE_CLIENT: "mae:client", maeClientAn: () => true }));   // D5 (39) : ce banc juge le lot SOUS la clé mae:client (EIN)
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

globalThis.window = globalThis.window || { addEventListener() {}, removeEventListener() {}, location: { href: "http://localhost/", search: "" } };
globalThis.document = globalThis.document
  || { addEventListener() {}, removeEventListener() {}, hidden: false, documentElement: { style: {}, classList: { add() {}, remove() {} } } };
globalThis.localStorage = globalThis.localStorage || { getItem: () => null, setItem() {}, removeItem() {}, key: () => null, length: 0 };

const PS = await import("../../modules/einsatzsteuerung/planSenden.js");
const { wKey } = await import("../../modules/bestaetigung/logic.js");
const { planNachricht } = await import("../../lib/planNachricht.js");
const { gleicherName } = await import("../../lib/format.js");
const { urlaubFreigabenLesen, sitzungsLesung } = await import("../../modules/verwaltung/urlaubFreigabenLesen.js");
const { leseFehlerFuer, leseFehlerFrei } = await import("../../lib/leseFehler.js");
const ST = await import("../../lib/sitzung-tot.js");
const EW = await import("../../modules/bestaetigung/erinnerungenWoche.js");
const { default: NichtGesendetMarke } = await import("../../modules/einsatzsteuerung/components/NichtGesendetMarke.jsx");
//  import paresseux : sur 37575e946 le composant n'existe pas, et le banc doit rougir sur le COMPORTEMENT
const zeile = async (props) => renderToStaticMarkup(createElement((await import("../../modules/einsatzsteuerung/components/WaZeileHinweis.jsx")).default, props));

const tp = () => ({ uhrzeit: "07:00-15:00", kunde: "K", status: "" });
const z = (gm, maId) => ({ funktion: "SAKRA", gemeldet: gm, ...(maId ? { maId } : {}) });
const leer = () => [{}, {}, {}, {}, {}, {}, {}];
const T = "2026-11-05T10:00:00Z";

for (const [TAG, MON] of [["09.11-15.11.26", "2026-11-08T23:00:00.000Z"], ["30.11-06.12.26", "2026-11-29T23:00:00.000Z"]]) {
  //  ma-7 (fiche « John Doe ») : lundi « Jon Doe », mardi « John Doe » ; mercredi « Jon Doe » sans maId ni fiche
  const STAMM = { mitarbeiter: [{ id: "ma-7", name: "John Doe" }] };
  const wJ = () => {
    const p = leer(); p[0] = z("Jon Doe", "ma-7"); p[1] = z("John Doe", "ma-7");
    const q = leer(); q[2] = z("Jon Doe");
    return { tag: TAG, monday: MON, blocks: [{ addr: "S", titles: ["B", "B", "B", "", "", "", ""],
      days: [tp(), tp(), tp(), {}, {}, {}, {}], pers: [{ perDay: p }, { perDay: q }] }] };
  };
  const klick = async (W, ws) => {
    const lage = PS.planSendenLage({ week: W, waState: ws, stammdaten: STAMM });
    let msgs = []; let neu = ws;
    if (lage.zuSenden.length) await PS.planAnAlleSenden({ week: W, wi: 0, hinweise: {}, stammdaten: STAMM, wochen: [W], eins: lage.einsaetze,
      nurNeue: true, waState: ws, setMsgs: (f) => { msgs = f([]); return true; }, setWaState: (f) => { neu = f(ws); return true; },
      toast: () => {}, bestaetigen: async () => true, meldeAlle: async () => {}, antraege: [], freigaben: {}, statusMap: new Map() });
    return { envoyes: msgs.map((m) => m.name), ws: neu };
  };

  describe(`MJ1 · cellule « ohne Akte » (${TAG})`, () => {
    it("trois clics : UN envoi, puis l'état est soldé", async () => {
      const W = wJ(); let ws = {}; const envois = [];
      for (let i = 0; i < 3; i++) { const r = await klick(W, ws); envois.push(r.envoyes); ws = r.ws; }
      expect(envois).toEqual([["John Doe"], [], []]);
      expect(PS.planSendenLage({ week: W, waState: ws, stammdaten: STAMM }).zuSenden).toEqual([]);
      expect(Object.keys(ws).filter((k) => !k.startsWith("ohne:")).sort()).toEqual([wKey(TAG, "John Doe"), wKey(TAG, "Jon Doe")].sort());   // tour 8 (m1) : + listes « ohne: »
    });
    it("la grille : le lundi de John Doe n'est plus « neu » ; la cellule orpheline dit « ohneAkte »", async () => {
      const W = wJ(); const { ws } = await klick(W, {});
      const m = PS.nichtGesendeteSchichten({ week: W, waState: ws, stammdaten: STAMM });
      expect(m.get(`${TAG}_0_0_0`)).toBeUndefined();
      expect(m.get(`${TAG}_0_2_1`)).toBe("ohneAkte");
      expect(renderToStaticMarkup(createElement(NichtGesendetMarke, { grund: "ohneAkte" }))).toContain("nicht zustellbar (ohne Akte)");
    });
    it("wa.me vers « John Doe » écrit aussi `jon doe` ; l'orpheline n'est jamais « gesendet » et se dit « ohne Akte »", async () => {
      const W = wJ(); const eins = PS.personenKanon(PS.planSendenEinsaetze(W), STAMM).eins;
      const keys = PS.waSchluesselZuSchreiben(W, eins, "John Doe", STAMM);
      expect(keys.sort()).toEqual([wKey(TAG, "John Doe"), wKey(TAG, "Jon Doe")].sort());
      const ws = Object.fromEntries(keys.map((k) => [k, T]));
      expect(PS.waPersonGesendet(W, eins, "John Doe", ws, STAMM)).toBe(true);
      expect(PS.waPersonGesendet(W, eins, "Jon Doe", ws, STAMM)).toBe(false);
      expect(PS.waSendeHinweis(W, eins, "Jon Doe", STAMM)).toBe("ohneAkte");
      expect(await zeile({ week: W, eins, name: "Jon Doe", stammdaten: STAMM }))
        .toContain("nicht zustellbar (ohne Akte)");
    });
    it("une cellule « Jon Doe » sans maId MAIS avec fiche à ce nom bloque encore (elle a un destinataire)", () => {
      const W = wJ(); const S2 = { mitarbeiter: [...STAMM.mitarbeiter, { id: "ma-x", name: "Jon Doe" }] };
      const eins = PS.personenKanon(PS.planSendenEinsaetze(W), S2).eins;
      expect(PS.waSchluesselZuSchreiben(W, eins, "John Doe", S2)).toEqual([wKey(TAG, "John Doe")]);
    });
  });

  describe(`m1 · limite wa.me et homonymes de fiche, figée (${TAG})`, () => {
    //  ma-1 (fiche « Maxi Muster ») : mercredi « Max Muster », jeudi « Maxi Muster » ; ma-2 (« Max Muster ») : vendredi
    const S = { mitarbeiter: [{ id: "ma-1", name: "Maxi Muster" }, { id: "ma-2", name: "Max Muster" }] };
    const wM = () => {
      const p1 = leer(); p1[2] = z("Max Muster", "ma-1"); p1[3] = z("Maxi Muster", "ma-1");
      const p2 = leer(); p2[4] = z("Max Muster", "ma-2");
      return { tag: TAG, monday: MON, blocks: [{ addr: "S", titles: ["", "", "B", "B", "B", "", ""],
        days: [{}, {}, tp(), tp(), tp(), {}, {}], pers: [{ perDay: p1 }, { perDay: p2 }] }] };
    };
    it("les deux wa.me ne peuvent pas écrire `max muster` (MU1 : la clé de `draussen` est celle de la CELLULE) ; l'écran dit « per In-App senden »", async () => {
      const W = wM(); const eins = PS.personenKanon(PS.planSendenEinsaetze(W), S).eins;
      expect(PS.waSchluesselZuSchreiben(W, eins, "Maxi Muster", S)).toEqual([wKey(TAG, "Maxi Muster")]);
      expect(PS.waSchluesselZuSchreiben(W, eins, "Max Muster", S)).toEqual([]);
      expect(PS.waSendeHinweis(W, eins, "Maxi Muster", S)).toBe("inApp");
      expect(PS.waSendeHinweis(W, eins, "Max Muster", S)).toBe("inApp");
      expect(await zeile({ week: W, eins, name: "Max Muster", stammdaten: S })).toContain("per In-App senden");
    });
    it("l'in-app, qui sert les deux dans un lot, solde le cas", async () => {
      const W = wM(); let ws = {};
      await PS.planAnAlleSenden({ week: W, wi: 0, hinweise: {}, stammdaten: S, wochen: [W], eins: PS.planSendenEinsaetze(W), nurNeue: true, waState: {},
        setMsgs: (f) => { f([]); return true; }, setWaState: (f) => { ws = f(ws); return true; }, toast: () => {},
        bestaetigen: async () => true, meldeAlle: async () => {}, antraege: [], freigaben: {}, statusMap: new Map() });
      expect(PS.planSendenLage({ week: W, waState: ws, stammdaten: S }).zuSenden).toEqual([]);
    });
    it("sans homonyme, aucun hinweis", () => {
      const W = wJ(); W.blocks[0].pers[1].perDay[2] = {};
      const eins = PS.personenKanon(PS.planSendenEinsaetze(W), STAMM).eins;
      expect(PS.waSendeHinweis(W, eins, "John Doe", STAMM)).toBeNull();
    });
  });

  //  L'oracle INDÉPENDANT (mi-4) : une cellule a un destinataire ssi une fiche existe pour elle —
  //  par la maId d'une cellule du MÊME nom (elle-même ou une sœur) qui pointe une fiche vivante,
  //  sinon par une fiche au même nom (règle MJ1' du coordinateur). Écrit ici, sans planSenden.js.
  const mitEmpfaenger = (e, S, eins) => {
    const fiches = (S && S.mitarbeiter) || [];
    const ids = new Set(fiches.map((m) => String(m.id || "").trim()));
    const parMaId = eins.some((x) => x && gleicherName(x.name, e.name) && String(x.maId || "").trim() && ids.has(String(x.maId).trim()));
    return parMaId || fiches.some((m) => m && gleicherName(m.name, e.name));
  };
  describe(`B1' reste fermé : mini-fuzz (${TAG})`, () => {
    it("aucune clé écrite pour un nom dont une cellule À DESTINATAIRE est hors du texte (wa.me)", () => {
      const NAMEN = ["Ali", "Alina", "ali", "Max Muster", "Maxi Muster", "Jon Doe", "John Doe"];
      const IDS = ["", "ma-1", "ma-2", "ma-3"];
      let seed = 7; const rnd = (n) => { seed = (seed * 48271) % 2147483647; return seed % n; };
      let fp = 0;
      for (let w = 0; w < 300; w++) {
        const S = { mitarbeiter: IDS.filter(Boolean).filter(() => rnd(3)).map((id) => ({ id, name: NAMEN[rnd(NAMEN.length)] })) };
        const pers = [0, 1, 2].map(() => ({ perDay: leer().map((_, d) => (d < 5 && rnd(2) ? z(NAMEN[rnd(NAMEN.length)], IDS[rnd(IDS.length)]) : {})) }));
        const W = { tag: TAG, monday: MON, blocks: [{ addr: "S", titles: ["B", "B", "B", "B", "B", "", ""], days: [tp(), tp(), tp(), tp(), tp(), {}, {}], pers }] };
        const eins = PS.personenKanon(PS.planSendenEinsaetze(W), S).eins;
        for (const n of [...new Set(eins.map((e) => e.name))]) {
          const text = planNachricht(n, W, eins, 0, {}, S, {});
          for (const k of PS.waSchluesselZuSchreiben(W, eins, n, S)) {
            //  une cellule est dans le texte de n ssi gleicherName(e.name, n) (planNachricht)
            //  Tour 9 (relecture T8, mi-4) : l'oracle ne passe plus par PS.zelleHatEmpfaenger (la fonction
            //  jugée) ; il écrit la règle du coordinateur lui-même (`mitEmpfaenger`, plus haut).
            const draussen = eins.filter((e) => wKey(TAG, e.zellName || e.name) === k && mitEmpfaenger(e, S, eins) && !gleicherName(e.name, n));
            if (draussen.length) fp++;
          }
          expect(text.length).toBeGreaterThan(0);
        }
      }
      expect(fp).toBe(0);
    });
  });
}

describe("m2 / m3 / MU3 · session morte", () => {
  afterEach(() => { ST.sitzungWiederDa(); for (const k of ["state:verwaltung", "state:antraege", "state:conf2"]) leseFehlerFrei(k); });
  it("MU3 : le garde levé PENDANT la lecture (pas avant) → « fehler »", async () => {
    const r = await urlaubFreigabenLesen({ lesen: async () => { ST.sitzungTotMelden(); return { urlaubFreigaben: {} }; } });
    expect(r.stand).toBe("fehler");
    expect(leseFehlerFuer("state:verwaltung")).toBeTruthy();
  });
  it("MU3 : le garde se lit APRÈS la lecture — une session revenue pendant la lecture (lecture réussie) rend « gelesen »", async () => {
    ST.sitzungTotMelden();                            // morte avant
    const r = await urlaubFreigabenLesen({ zaehler: () => 0,
      lesen: async () => { ST.sitzungWiederDa(); return { urlaubFreigaben: { a: 1 } }; } });
    expect(r).toEqual({ stand: "gelesen", freigaben: { a: 1 } });
  });
  it("m2 : un 401 dans la fenêtre de grâce de 5 s (garde NON levé) → « fehler », jamais « gelesen » sur {}", async () => {
    const r = await urlaubFreigabenLesen({ sitzungTot: () => false,
      lesen: async () => { ST.sitzungTotMelden(Date.now()); return null; } });
    // le garde peut être levé ou non selon la fenêtre : le compteur suffit
    expect(r).toEqual({ stand: "fehler", freigaben: null });
    const zaehler = (() => { let n = 0; return { z: () => n, plus: () => { n += 1; } }; })();
    const r2 = await urlaubFreigabenLesen({ sitzungTot: () => false, zaehler: zaehler.z,
      lesen: async () => { zaehler.plus(); return { urlaubFreigaben: {} }; } });
    expect(r2.stand).toBe("fehler");
  });
  it("sitzungTotMelden compte chaque signalement, grâce comprise, sans changer ce qu'il rend", () => {
    const vor = ST.sitzungTotMeldungen();
    ST.sitzungTotMelden(); const zweite = ST.sitzungTotMelden();
    expect(zweite).toBe(false);                      // déjà signalé : rien de neuf
    expect(ST.sitzungTotMeldungen()).toBe(vor + 2);
  });
  it("m3 : state:antraege (abwesenheitsLeser) et state:conf2 (abgelehntLeser) s'inscrivent sur un 401", async () => {
    const v = await sitzungsLesung("state:antraege", async () => { ST.sitzungTotMelden(); return []; });
    expect(v).toEqual([]);                           // la valeur reste celle de la lecture
    expect(leseFehlerFuer("state:antraege")).toBeTruthy();
    expect(leseFehlerFuer("state:conf2")).toBeNull();
    await sitzungsLesung("state:conf2", async () => { ST.sitzungTotMelden(); return null; });
    expect(leseFehlerFuer("state:conf2")).toBeTruthy();
  });
  it("session vivante : rien n'est inscrit", async () => {
    await sitzungsLesung("state:antraege", async () => []);
    expect(leseFehlerFuer("state:antraege")).toBeNull();
  });
});

describe("m10 · « Letzte Erinnerung » rattachée aussi par le nom", () => {
  it("cellule sans maId, fiche au nom → la cloche de cette fiche", () => {
    const karte = new Map([["ma-x", { stufe: 2, am: new Date("2026-11-06T07:23:00Z") }]]);
    const S = { mitarbeiter: [{ id: "ma-x", name: "Jon Doe" }] };
    expect(EW.erinnerungFuer(karte, [{ name: "Jon Doe" }], "Jon Doe", S).stufe).toBe(2);
    expect(EW.erinnerungFuer(karte, [{ name: "Jon Doe" }], "Jon Doe", null)).toBeNull();
  });
});
