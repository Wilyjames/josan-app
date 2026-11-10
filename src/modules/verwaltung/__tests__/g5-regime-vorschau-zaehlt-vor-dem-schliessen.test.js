// ============================================================
//  G5 · COMPTER AVANT DE FERMER — LES DEUX ÉTAGES.
//
//  CE QUI ÉTAIT MESURÉ (01.10.2026). La question posée avant la bascule du
//  régime de blocage avertit qu'elle « sperrt sofort alle Mitarbeiter mit
//  unvollständiger Akte », et ne dit pas COMBIEN. Le compte n'arrive qu'après,
//  par `neuGesperrt` que `dokumentRegelSetzen` rapporte une fois le réglage
//  écrit. Entre les deux, la personne qui confirme ne sait pas ce qu'elle
//  achète, et la bascule peut rendre tout un effectif non planifiable.
//
//  PREMIER ÉTAGE (UNITÉ) — la prévision dit le vrai, dans les deux sens, et
//  se tait quand elle n'a rien lu.
//  SECOND ÉTAGE (CHAÎNE) — la prévision est jouée, PUIS la vraie bascule est
//  jouée sur le même sol, et les deux comptes doivent être identiques. C'est
//  le seul essai qui prouve qu'une prévision ne mente pas : une prévision qui
//  diverge de son geste est pire que pas de prévision, parce qu'on lui fait
//  confiance.
//
//  LE SOL, semé sous préfixe P- et jamais un nom réel : trois hommes, le
//  minimum qui sépare les trois cas. MA1 dossier complet, planifiable sous les
//  deux régimes. MA2 une pièce PÉRIMÉE, bloqué sous les deux. MA3 une pièce
//  qui MANQUE, bloqué sous le seul régime strict. Seul MA3 change d'état, donc
//  seul MA3 doit être compté par la prévision.
//
//  CONTRE-ESSAI (ce banc doit rougir sans le correctif) : ③ et ④ tombent si la
//  prévision rend zéro au lieu de « nicht gemessen » sur un magasin non lu ;
//  ⑥ tombe si la prévision ne regarde qu'un sens de la bascule ; ⑧ tombe si
//  elle compte la liste d'arrivée au lieu de la DIFFÉRENCE, auquel cas MA2,
//  déjà bloqué hier, serait annoncé comme nouvellement bloqué.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sSet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { nichtPlanbar } from "../logic.js";
import { _resetDemo } from "../../notifications/repository.js";
import { dokumentRegelSetzen, VERWALTUNG_KEY } from "../repository.js";
import {
  regimeVorschau, vorschauSatz, registerFortschritt,
  VORSCHAU_UNGEMESSEN, VORSCHAU_NICHT_GEMESSEN, VORSCHAU_SATZ,
} from "../regimeVorschau.js";

const JETZT = new Date("2026-09-27T20:40:00");

const T1 = { id: "P-G5-T1", name: "T1 Sicherheitsunterweisung", pflicht: true };
const T2 = { id: "P-G5-T2", name: "T2 Aufenthaltstitel", pflicht: true }; /* restes 2 A (10.11.2026) : un homme sans fonction se lit Helfer — le décor porte donc un Pflicht NON exempté (le Bahnarzt ne le fermerait plus) */
const T3 = { id: "P-G5-T3", name: "T3 Erste-Hilfe", pflicht: true };
const TYPEN = [T1, T2, T3];

const MA = [
  { id: "p-g5-ma1", name: "P-G5-MA1 Vollstaendig" },
  { id: "p-g5-ma2", name: "P-G5-MA2 Abgelaufen" },
  { id: "p-g5-ma3", name: "P-G5-MA3 Fehlend" },
];

const dok = (maId, typId, ablaufAm) => ({
  id: `P-G5-D-${maId}-${typId}`, mitarbeiterId: maId, typId, ablaufAm,
  pruefung: { status: "geprueft" },
});

const DOKUMENTE = [
  dok("p-g5-ma1", T1.id, "2027-06-30"), dok("p-g5-ma1", T2.id, "2027-06-30"), dok("p-g5-ma1", T3.id, "2027-06-30"),
  dok("p-g5-ma2", T1.id, "2027-06-30"), dok("p-g5-ma2", T2.id, "2026-09-12"), dok("p-g5-ma2", T3.id, "2027-06-30"),
  // MA3 : T3 n'est pas à son dossier. « fehlt », et rien d'autre.
  dok("p-g5-ma3", T1.id, "2027-06-30"), dok("p-g5-ma3", T2.id, "2027-06-30"),
];

const SD = (regel) => ({ mitarbeiter: MA, ...(regel ? { dokumentRegel: regel } : {}) });

/** La prévision complète, sur le sol ci-dessus. */
const vorschau = (regime, regelJetzt = "nur_abgelaufen", opt = {}) => regimeVorschau({
  mitarbeiter: MA, maDokumente: DOKUMENTE, dokumentTypen: TYPEN, maFunktionen: {},
  einstellungen: SD(regelJetzt), regime, jetzt: JETZT, ...opt,
});

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
  setVerlaufAkteur({ name: "P-G5-VW Muster", rolle: "Verwaltung" });
  await sSet(VERWALTUNG_KEY, { dokumentTypen: TYPEN, maDokumente: DOKUMENTE, maFunktionen: {} });
});

describe("G5 · premier étage — la prévision", () => {
  it("le sol dit bien ce qu'il doit dire : SEUL MA3 sépare les deux régimes", () => {
    const sous = (r) => nichtPlanbar(MA, DOKUMENTE, TYPEN, {}, JETZT, SD(r)).map((x) => x.id).sort();
    expect(sous("nur_abgelaufen")).toEqual(["p-g5-ma2"]);
    expect(sous("auch_fehlend")).toEqual(["p-g5-ma2", "p-g5-ma3"]);
  });

  it("① durcir : un seul homme serait nouvellement bloqué, et il est nommé", () => {
    const v = vorschau("auch_fehlend");
    expect(v.gemessen).toBe(true);
    expect(v.anzahlNeuGesperrt).toBe(1);
    expect(v.neuGesperrt.map((x) => x.id)).toEqual(["p-g5-ma3"]);
    expect(v.geaendert).toBe(true);
  });

  it("② et la prévision dit AUSSI sur quoi il serait bloqué", () => {
    const v = vorschau("auch_fehlend");
    const motive = v.neuGesperrt[0].gruende.map((g) => g.typName);
    expect(motive, "la pièce qui manque est nommée").toContain("T3 Erste-Hilfe");
  });

  it("③ un effectif non lu rend « nicht gemessen », JAMAIS zéro", () => {
    const v = regimeVorschau({ mitarbeiter: [], maDokumente: DOKUMENTE, dokumentTypen: TYPEN,
      einstellungen: SD("nur_abgelaufen"), regime: "auch_fehlend", jetzt: JETZT });
    expect(v.gemessen).toBe(false);
    expect(v.anzahlNeuGesperrt, "surtout pas 0").toBe(null);
    expect(v.grund).toBe(VORSCHAU_UNGEMESSEN.kein_personal);
  });

  it("④ un catalogue non lu non plus : sans types, aucune règle ne sperre personne", () => {
    const v = regimeVorschau({ mitarbeiter: MA, maDokumente: DOKUMENTE, dokumentTypen: [],
      einstellungen: SD("nur_abgelaufen"), regime: "auch_fehlend", jetzt: JETZT });
    expect(v.gemessen).toBe(false);
    expect(v.anzahlNeuGesperrt).toBe(null);
    expect(v.grund).toBe(VORSCHAU_UNGEMESSEN.kein_katalog);
  });

  it("⑤ un régime inconnu ne se calcule pas, et le dit", () => {
    const v = vorschau("ganz_streng_vielleicht");
    expect(v.gemessen).toBe(false);
    expect(v.grund).toBe(VORSCHAU_UNGEMESSEN.regel_unbekannt);
    expect(vorschau(null).gemessen).toBe(false);
  });

  it("⑥ assouplir compte dans l'AUTRE sens : qui ne serait plus bloqué", () => {
    const v = vorschau("nur_abgelaufen", "auch_fehlend");
    expect(v.gemessen).toBe(true);
    expect(v.anzahlNeuGesperrt, "personne de plus").toBe(0);
    expect(v.anzahlNeuFrei).toBe(1);
    expect(v.neuFrei.map((x) => x.id)).toEqual(["p-g5-ma3"]);
  });

  it("⑦ le régime déjà actif se dit tel quel, sans faire peur pour rien", () => {
    const v = vorschau("nur_abgelaufen", "nur_abgelaufen");
    expect(v.geaendert).toBe(false);
    expect(v.anzahlNeuGesperrt).toBe(0);
    expect(vorschauSatz(v).code).toBe("bereits_aktiv");
  });

  it("⑧ celui qui était DÉJÀ bloqué n'est pas annoncé comme nouveau", () => {
    const v = vorschau("auch_fehlend");
    expect(v.neuGesperrt.map((x) => x.id)).not.toContain("p-g5-ma2");
    expect(v.schonGesperrt.map((x) => x.id)).toEqual(["p-g5-ma2"]);
  });
});

describe("G5 · ce que la question montre, en morceaux traduisibles", () => {
  it("le compte et les noms voyagent À PART, jamais dans la phrase", () => {
    const s = vorschauSatz(vorschau("auch_fehlend"));
    expect(s.code).toBe("neu_gesperrt");
    expect(s.anzahl).toBe(1);
    expect(s.namen).toEqual(["P-G5-MA3 Fehlend"]);
    // La leçon de la file : aucun chiffre dans une chaîne traduisible.
    expect(s.text).toBe(VORSCHAU_SATZ.neu_gesperrt);
    expect(s.text, "sinon tt() ne trouve pas sa clé").not.toMatch(/\d/);
  });

  it("aucune phrase du catalogue ne porte de chiffre", () => {
    for (const [code, text] of Object.entries(VORSCHAU_SATZ)) {
      expect(text, `${code} doit être traduisible`).not.toMatch(/\d/);
    }
  });

  it("au-delà de la limite, le reste est un nombre à part", () => {
    const viele = { gemessen: true, geaendert: true, anzahlNeuGesperrt: 7, anzahlNeuFrei: 0,
      neuGesperrt: [{ name: "A Muster" }, { name: "B Muster" }, { name: "C Muster" },
        { name: "D Muster" }], neuFrei: [] };
    const s = vorschauSatz(viele, { grenze: 3 });
    expect(s.namen).toEqual(["A Muster", "B Muster", "C Muster"]);
    expect(s.rest).toBe(4);
  });

  it("un compte non mesuré le dit, et ne se présente pas comme zéro", () => {
    const s = vorschauSatz(regimeVorschau({ regime: "auch_fehlend" }));
    expect(s.code).toBe("nicht_gemessen");
    expect(s.text).toBe(VORSCHAU_NICHT_GEMESSEN);
    expect(s.anzahl, "surtout pas 0").toBe(null);
    expect(s.grund).toBe(VORSCHAU_UNGEMESSEN.kein_personal);
  });

  it("une prévision absente ne fabrique pas une phrase rassurante", () => {
    expect(vorschauSatz(null).code).toBe("nicht_gemessen");
    expect(vorschauSatz(undefined).anzahl).toBe(null);
  });

  it("témoin positif : la bascule qui ne change rien se distingue du non mesuré", () => {
    const s = vorschauSatz(vorschau("nur_abgelaufen", "nur_abgelaufen"));
    expect(s.code).toBe("bereits_aktiv");
    expect(s.code).not.toBe("nicht_gemessen");
  });
});

describe("G5 · l'avancement du registre", () => {
  it("il compte les dossiers complets au sens du régime strict, par fonction", () => {
    const f = registerFortschritt({ mitarbeiter: MA, maDokumente: DOKUMENTE,
      dokumentTypen: TYPEN, maFunktionen: { "p-g5-ma1": ["100"], "p-g5-ma2": ["100"], "p-g5-ma3": ["150"] },
      jetzt: JETZT });
    expect(f.gemessen).toBe(true);
    expect(f.vollstaendig, "seul MA1 est complet sous le régime strict").toBe(1);
    expect(f.offen).toBe(2);
    const parFonction = Object.fromEntries(f.jeFunktion.map((x) => [x.funktion, x]));
    expect(parFonction["100"]).toMatchObject({ vollstaendig: 1, offen: 1 });
    expect(parFonction["150"]).toMatchObject({ vollstaendig: 0, offen: 1 });
  });

  it("une personne sans fonction connue n'est pas rangée sous une fonction inventée", () => {
    const f = registerFortschritt({ mitarbeiter: MA, maDokumente: DOKUMENTE,
      dokumentTypen: TYPEN, maFunktionen: {}, jetzt: JETZT });
    expect(f.jeFunktion.map((x) => x.funktion)).toEqual(["ohne_funktion"]);
  });

  it("il nomme la pièce qui manque le plus souvent", () => {
    const f = registerFortschritt({ mitarbeiter: MA, maDokumente: DOKUMENTE,
      dokumentTypen: TYPEN, maFunktionen: {}, jetzt: JETZT });
    expect(f.haeufigsterMangel.typName).toBeTruthy();
    expect(f.haeufigsterMangel.anzahl).toBeGreaterThan(0);
  });

  it("un effectif vide ne rend pas cent pour cent : il rend « non mesuré »", () => {
    const f = registerFortschritt({ mitarbeiter: [], dokumentTypen: TYPEN });
    expect(f.gemessen).toBe(false);
    expect(f.vollstaendig, "surtout pas 0 présenté comme un fait").toBe(null);
    expect(f.jeFunktion).toBe(null);
  });
});

// ============================================================
//  SECOND ÉTAGE — LA CHAÎNE. La prévision, puis la VRAIE bascule, sur le
//  même sol et à la même heure. Les deux comptes doivent coïncider, et c'est
//  tout l'objet de cette mission : une question qui annonce ce que son geste
//  fera.
// ============================================================
describe("G5 · second étage — la prévision ne mente pas à la bascule", () => {
  it("durcir : la prévision annonce EXACTEMENT ce que la bascule rapporte", async () => {
    const v = vorschau("auch_fehlend");
    const r = await dokumentRegelSetzen("auch_fehlend", {
      drole: "verwaltung", stammdaten: SD("nur_abgelaufen"), jetzt: JETZT,
      schreiben: async () => true });
    expect(r.geaendert).toBe(true);
    expect(r.neuGesperrt.map((x) => x.id).sort(),
      "le compte annoncé est celui qui arrive").toEqual(v.neuGesperrt.map((x) => x.id).sort());
    expect(r.neuGesperrt).toHaveLength(v.anzahlNeuGesperrt);
  });

  it("assouplir : la bascule ne compte rien de neuf, et la prévision le disait", async () => {
    const v = vorschau("nur_abgelaufen", "auch_fehlend");
    const r = await dokumentRegelSetzen("nur_abgelaufen", {
      drole: "verwaltung", stammdaten: SD("auch_fehlend"), jetzt: JETZT,
      schreiben: async () => true });
    expect(r.neuGesperrt).toEqual([]);
    expect(v.anzahlNeuGesperrt, "la prévision annonçait zéro dans ce sens").toBe(0);
    expect(v.anzahlNeuFrei, "et un homme libéré, que la bascule ne compte pas").toBe(1);
  });

  it("le régime déjà actif : la bascule ne change rien, et la prévision non plus", async () => {
    const v = vorschau("nur_abgelaufen", "nur_abgelaufen");
    const r = await dokumentRegelSetzen("nur_abgelaufen", {
      drole: "verwaltung", stammdaten: SD("nur_abgelaufen"), jetzt: JETZT,
      schreiben: async () => true });
    expect(r.geaendert).toBe(false);
    expect(v.geaendert).toBe(false);
  });

  it("la prévision n'écrit rien : jouée deux fois, le réglage n'a pas bougé", async () => {
    const avant = JSON.stringify(MEM);
    vorschau("auch_fehlend");
    vorschau("auch_fehlend");
    expect(JSON.stringify(MEM), "une lecture ne laisse pas de trace").toBe(avant);
  });
});
