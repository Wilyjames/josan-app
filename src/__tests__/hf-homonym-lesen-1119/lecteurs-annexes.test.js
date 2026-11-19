// ============================================================
//  HF 19.11.2026 · homonym-lesen — LES AUTRES LECTEURS DE LA CLÉ DE SEMAINE.
//
//  ① lib/wochenEintrag.js lit EXACTEMENT comme eintragLesen (maId connue) et wKeySuchen (maId
//    inconnue) de bestaetigung/homonymSchluessel.js — un seul ordre de lecture dans la maison.
//  ② la marque v1 (state:conf, toujours sous le nom) se déplie encore quand l'entrée conf2 NEUVE
//    prend la clé par maId (repository.antwort) ;
//  ③ le dossier Verwaltung, le Prüfassistent (paie), le livre de l'Einsatzleitung, la chaîne
//    d'absence voient la confirmation écrite sous la maId ;
//  ④ sous AUS, chacun lit comme hier. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { setDemo, sSet } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
const B = await import("../../data/backendFlag.js");
const H = await import("../../modules/bestaetigung/homonymSchluessel.js");
const { wKey, sKey } = await import("../../modules/bestaetigung/logic.js");
const { bestaetigungRepository, CONF_KEY } = await import("../../modules/bestaetigung/repository.js");
const { weekEinsaetze, schnappschuss } = await import("../../lib/woche.js");
const { wochenEintrag, wochenEintragSchluessel, schluesselGehoertZu } = await import("../../lib/wochenEintrag.js");
const { bestaetigungenVon } = await import("../../modules/verwaltung/bestaetigungenAkte.js");
const { fremdeBestaetigungenJeWoche } = await import("../../modules/lohn/logic.js");
const { schichtenDerPeriode } = await import("../../modules/dokumentation/buecher/einsatzleitung.js");

const NAME = "Testperson Zwei";
const ID = "ma-t9";
const an = () => B._readFromFuerBank({ [H.A22_SCHALTER]: "an" });
const aus = () => B._readFromFuerBank({});

const zelle = (o = {}) => ({ funktion: "150 SA", gemeldet: "", abgerechnet: "", auto: "", maId: "", abMaId: "", zweitfunktion: "", ...o });
let nr = 0;
const woche = () => {
  nr += 1;
  return {
    tag: `2026-KW5${nr}-la`, monday: "2026-10-05",
    blocks: [{
      titles: ["Baustelle Test", "Baustelle Test", "Baustelle Test", "", "", "", ""],
      days: Array(7).fill(null).map(() => ({ uhrzeit: "06:00-16:00", kunde: "Kunde Test", status: "" })),
      pers: [{ perDay: Array(7).fill(null).map((_, i) => (i === 1 || i === 2
        ? zelle({ gemeldet: NAME, abgerechnet: NAME, maId: ID, abMaId: ID }) : zelle())) }],
      mat: [],
    }],
  };
};
const seine = (w) => weekEinsaetze(w).filter((e) => e.name === NAME);
const eintrag = (w, e, st = "bestaetigt") => ({ name: NAME, ts: "2026-10-01T10:00:00.000Z",
  schichten: { [sKey(e)]: { st, ts: "2026-10-01T10:00:00.000Z", v: null } } });

beforeEach(() => { aus(); setDemo(true); setVerlaufAkteur(null); });
afterEach(() => { B._readFromFuerBank(null); setVerlaufAkteur(null); });

describe("① une seule règle de lecture : wochenEintrag ≡ eintragLesen / wKeySuchen", () => {
  const T = "12.10-18.10.26";
  const karten = () => [
    {},
    { [wKey(T, NAME)]: { e: "nom" } },
    { [`${T}_${ID}`]: { name: NAME, e: "id" } },
    { [wKey(T, NAME)]: { e: "nom" }, [`${T}_${ID}`]: { name: NAME, e: "id" } },
    { [`${T}_ma-autre`]: { name: NAME, e: "autre" } },
    { [`${T}_ma-autre`]: { name: "Quelqu'un", e: "x" } },
  ];
  for (const zustand of ["AUS", "AN"]) {
    it(`${zustand} : même entrée pour chaque carte, avec et sans maId`, () => {
      if (zustand === "AN") an(); else aus();
      for (const k of karten()) {
        expect(wochenEintrag(k, T, NAME, ID)).toEqual(H.eintragLesen(k, T, NAME, ID));
        const sx = H.wKeySuchen(k, T, NAME, null);
        expect(wochenEintragSchluessel(k, T, NAME, null)).toBe(sx);
        expect(wochenEintrag(k, T, NAME, null)).toEqual(sx == null ? undefined : k[sx]);
      }
    });
  }
  it("AUS : karte[wKey(tag, nom)] octet pour octet, même pour une carte nulle", () => {
    const k = { [wKey(T, NAME)]: { e: 1 }, [`${T}_${ID}`]: { name: NAME, e: 2 } };
    expect(wochenEintrag(k, T, NAME, ID)).toBe(k[wKey(T, NAME)]);
    expect(wochenEintrag({ [`${T}_${ID}`]: { name: NAME } }, T, NAME, ID)).toBeUndefined();
    expect(wochenEintrag(null, T, NAME, ID)).toBeUndefined();
    expect(schluesselGehoertZu(`${T}_${ID}`, { name: NAME }, NAME, ID)).toBe(false);
  });
});

describe("② la marque v1 se déplie encore sous la clé par maId", () => {
  it("AN : semaine marquée v1 (sous le nom), le MA refuse UNE Schicht → l'autre reste « bestaetigt »", async () => {
    an();
    const w = woche();
    const [e1, e2] = seine(w);
    await sSet(CONF_KEY, { [wKey(w.tag, NAME)]: "2026-10-01T09:00:00.000Z" });
    await bestaetigungRepository.antwort({ tag: w.tag, name: NAME, schichtKey: sKey(e2), status: "abgelehnt", grund: "krank",
      snap: schnappschuss(e2, w.monday), maId: ID,
      alleSchichten: seine(w).map((e) => ({ schichtKey: sKey(e), snap: schnappschuss(e, w.monday) })) });
    const { conf2 } = await bestaetigungRepository.list(w.tag);
    const k = `${w.tag}_${ID}`;
    expect(Object.keys(conf2)).toEqual([k]);
    expect(conf2[k].schichten[sKey(e1)].st).toBe("bestaetigt");
    expect(conf2[k].schichten[sKey(e2)].st).toBe("abgelehnt");
  });
  it("AUS : même geste, même dépliage, sous le nom (comme hier)", async () => {
    const w = woche();
    const [e1, e2] = seine(w);
    await sSet(CONF_KEY, { [wKey(w.tag, NAME)]: "2026-10-01T09:00:00.000Z" });
    await bestaetigungRepository.antwort({ tag: w.tag, name: NAME, schichtKey: sKey(e2), status: "abgelehnt", grund: "krank",
      snap: schnappschuss(e2, w.monday), maId: ID,
      alleSchichten: seine(w).map((e) => ({ schichtKey: sKey(e), snap: schnappschuss(e, w.monday) })) });
    const { conf2 } = await bestaetigungRepository.list(w.tag);
    expect(Object.keys(conf2)).toEqual([wKey(w.tag, NAME)]);
    expect(conf2[wKey(w.tag, NAME)].schichten[sKey(e1)].st).toBe("bestaetigt");
  });
});

describe("③ les lecteurs qui parcourent la carte", () => {
  it("dossier Verwaltung (bestaetigungenVon) : AN, la ligne sous la clé par maId apparaît ; AUS, non (comme hier)", () => {
    const w = woche();
    const [e] = seine(w);
    const conf2 = { [`${w.tag}_${ID}`]: eintrag(w, e) };
    expect(bestaetigungenVon(conf2, NAME, { weeks: [w], maId: ID })).toHaveLength(0);
    an();
    const z = bestaetigungenVon(conf2, NAME, { weeks: [w], maId: ID });
    expect(z).toHaveLength(1);
    expect(z[0]).toMatchObject({ tag: w.tag, schichtKey: sKey(e), st: "bestaetigt", geprueft: true });
    expect(bestaetigungenVon(conf2, NAME, { weeks: [w] })).toHaveLength(1);              // sans maId : le nom inscrit
    expect(bestaetigungenVon(conf2, NAME, { weeks: [w], maId: "ma-autre" })).toHaveLength(0);   // une homonyme : rien
  });

  it("Prüfassistent de la paie (fremdeBestaetigungenJeWoche) : AN, la clé par maId n'est pas « fremd » ; AUS, inchangé", () => {
    const w = woche();
    const eins = seine(w).map((e) => ({ ...e, wi: 0 }));
    const conf2 = { [`${w.tag}_${ID}`]: eintrag(w, eins[0]), [`${w.tag}_ma-niemand`]: { name: "Niemand Hier", schichten: {} } };
    expect(fremdeBestaetigungenJeWoche([w], eins, {}, conf2)).toEqual([2]);
    an();
    expect(fremdeBestaetigungenJeWoche([w], eins, {}, conf2)).toEqual([1]);
  });

  it("livre de l'Einsatzleitung (schichtenDerPeriode) : AN, la Zusage sous la clé par maId se lit", () => {
    const w = woche();
    const [e] = seine(w);
    const conf2 = { [`${w.tag}_${ID}`]: eintrag(w, e) };
    const lies = () => schichtenDerPeriode({ weeks: [w], conf2 }, { von: "2026-10-01", bis: "2026-10-31" })
      .filter((x) => x && x.name === NAME);
    const zusage = () => { const x = lies().find((r) => r.schichtKey === sKey(e)); return x ? x.zusage : "fehlt"; };
    expect(zusage()).toBeNull();                       // AUS : comme hier, la clé par le nom seule
    an();
    expect((zusage() || {}).st).toBe("bestaetigt");    // AN : la Zusage sous la clé par maId
  });
});
