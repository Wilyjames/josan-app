// ============================================================
//  HF 19.11.2026 · homonym-lesen — LA CLÉ PAR maId S'ÉCRIT, ELLE DOIT AUSSI SE LIRE.
//
//  Constat (essai réel, interrupteur ma:homonym_kein_namensrueckfall sur AN) : un Mitarbeiter
//  confirme, l'entrée est bien en base sous « <tag>_<maId> », mais sa carte reste « offen » et la
//  cloche « Aus Schicht entfernt » ne part pas. Les lecteurs lisaient `conf2[wKey(tag, nom)]`.
//
//  Ce banc ÉCRIT par le vrai magasin (démo), sous AN puis sous AUS, et LIT par les vrais lecteurs :
//  la carte MA (wochenStatus), la porte de la paie (lib/woche.js), la protection
//  (bestaetigteSchichtSchutz), la cloche (planZuruecknehmenTuer → hatteBestaetigt), le Zeitbefund,
//  le « neu seit Bestätigung ». Sous AUS, rien ne change. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";

import { setDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
const B = await import("../../data/backendFlag.js");
const { A22_SCHALTER } = await import("../../modules/bestaetigung/homonymSchluessel.js");
const { wKey, sKey, wochenStatus, neueSeitBestaetigung, optimistischeAntwort } = await import("../../modules/bestaetigung/logic.js");
const { bestaetigungRepository } = await import("../../modules/bestaetigung/repository.js");
const { weekEinsaetze, schnappschuss, setBestaetigungsTor } = await import("../../lib/woche.js");
const { eintragDerSchicht, bestaetigteVerlierer, entzogeneSchichten } = await import("../../lib/planung/bestaetigteSchichtSchutz.js");
const { planZuruecknehmenTuer } = await import("../../lib/assistent/planZurueck.js");
const { zeitbefundFuerEinsatz } = await import("../../modules/zeitbefund/adapter.js");

const NAME = "Testperson Eins";
const ID = "ma-t1";
const an = () => B._readFromFuerBank({ [A22_SCHALTER]: "an" });
const aus = () => B._readFromFuerBank({});

const zelle = (o = {}) => ({ funktion: "150 SA", gemeldet: "", abgerechnet: "", auto: "", maId: "", abMaId: "", zweitfunktion: "", ...o });
//  UN TAG PAR CAS : le magasin de démo vit d'un cas à l'autre.
let nr = 0;
const woche = ({ mitId = true } = {}) => {
  nr += 1;
  return {
    tag: `2026-KW4${nr}-hl`, monday: "2026-10-05",
    blocks: [{
      titles: ["Baustelle Test", "Baustelle Test", "", "", "", "", ""],
      days: Array(7).fill(null).map(() => ({ uhrzeit: "06:00-16:00", kunde: "Kunde Test", status: "" })),
      pers: [{ perDay: Array(7).fill(null).map((_, i) => (i === 1
        ? zelle({ gemeldet: NAME, abgerechnet: NAME, ...(mitId ? { maId: ID, abMaId: ID } : {}) })
        : zelle())) }],
      mat: [],
    }],
  };
};
const seine = (w) => weekEinsaetze(w).filter((e) => e.name === NAME);

/** Le geste du Mitarbeiter : « Ganze Woche bestätigen » par le VRAI magasin, maId dans faellige
 *  (befehle.js / hooks.js : `maId: e.maId`), ou passé en tête (mae:client, la session). */
async function bestaetigen(w, { maIdKopf = null } = {}) {
  const eigene = seine(w);
  await bestaetigungRepository.wocheBestaetigen({ tag: w.tag, name: NAME, maId: maIdKopf,
    faellige: eigene.map((e) => ({ schichtKey: sKey(e), snap: schnappschuss(e, w.monday), maId: e.maId || null })),
    alleSchichten: eigene.map((e) => ({ schichtKey: sKey(e), snap: schnappschuss(e, w.monday) })) });
  return bestaetigungRepository.list(w.tag);
}

beforeEach(() => { aus(); setDemo(true); setVerlaufAkteur(null); setBestaetigungsTor(null); });
afterEach(() => { B._readFromFuerBank(null); setVerlaufAkteur(null); setBestaetigungsTor(null); });

describe("AN · le Mitarbeiter avec maId confirme une semaine NEUVE", () => {
  it("l'entrée est écrite sous la clé par maId (le constat de l'essai réel)", async () => {
    an();
    const w = woche();
    const { conf2 } = await bestaetigen(w);
    expect(Object.keys(conf2)).toEqual([`${w.tag}_${ID}`]);
    expect(conf2[`${w.tag}_${ID}`].name).toBe(NAME);
  });

  it("la carte MA (wochenStatus, logic.js) lit « bestaetigt »", async () => {
    an();
    const w = woche();
    const { conf, conf2 } = await bestaetigen(w);
    const map = wochenStatus(w, conf, conf2);
    const [e] = seine(w);
    expect(map.get(e.id).st).toBe("bestaetigt");
  });

  it("cellule SANS maId, maId de la session en tête (mae:client) : la carte lit aussi « bestaetigt » (balayage par le nom inscrit)", async () => {
    an();
    const w = woche({ mitId: false });
    const { conf, conf2 } = await bestaetigen(w, { maIdKopf: ID });
    expect(Object.keys(conf2)).toEqual([`${w.tag}_${ID}`]);
    const [e] = seine(w);
    expect(e.maId || "").toBe("");
    expect(wochenStatus(w, conf, conf2).get(e.id).st).toBe("bestaetigt");
  });

  it("la porte de la paie (lib/woche.js, Bestätigungs-Tor) laisse passer la Schicht confirmée", async () => {
    an();
    const w = woche();
    const { conf, conf2 } = await bestaetigen(w);
    setBestaetigungsTor({ conf, conf2, ab: "2026-08-04" });
    const [e] = seine(w);
    expect(e.unbestaetigt).not.toBe(true);
    expect(e.wirk.zaehlt).toBe(true);
  });

  it("la protection bestaetigteSchichtSchutz voit la confirmation — avec la maId et sans elle", async () => {
    an();
    const w = woche();
    const { conf2 } = await bestaetigen(w);
    expect((eintragDerSchicht(conf2, w.tag, { name: NAME, maId: ID }, 0, 1, 0) || {}).st).toBe("bestaetigt");
    expect((eintragDerSchicht(conf2, w.tag, { name: NAME, maId: "" }, 0, 1, 0) || {}).st).toBe("bestaetigt");
    expect(bestaetigteVerlierer({ entfallen: [{ name: NAME }], conf2, weekTag: w.tag, bi: 0, d: 1, pi: 0 }).map((x) => x.name)).toEqual([NAME]);
    //  le Mitarbeiter retiré de sa case voit « dir abgenommen » (EntzogeneSchichten, maDesign2)
    const leer = JSON.parse(JSON.stringify(w)); leer.blocks[0].pers[0].perDay[1] = zelle();
    expect(entzogeneSchichten({ week: leer, conf2, name: NAME, heute: new Date("2026-10-06T08:00:00Z") }).map((x) => x.key)).toEqual(["0:1"]);
  });

  it("la cloche « Aus Schicht entfernt » part (planZuruecknehmenTuer → hatteBestaetigt)", async () => {
    an();
    const w = woche();
    await bestaetigen(w);
    w.blocks[0].pers[0].perDay[1].gemeldet = NAME;   // la case porte ce que Josan y a écrit
    const sende = [];
    const host = { weeks: () => [w], updateWeek: (i, mut) => mut(w), logEreignis: async () => {}, sende: async (n) => { sende.push(n); } };
    const r = await planZuruecknehmenTuer(host)({ von: "Disposition Test", ergebnis: {
      geschrieben: { woche: w.tag, block: 0, zeile: 0, tag: 1 },
      patch: { gemeldet: NAME, maId: ID },
      vorherFelder: { gemeldet: "", maId: "", abgerechnet: "", abMaId: "" },
      person: NAME, maId: ID, baustelle: "Baustelle Test" } });
    expect(r.ok).toBe(true);
    expect(sende.filter((n) => n.typ === "schicht_entfernt")).toHaveLength(1);
    expect(r.glocke).toBe(true);
  });

  it("le Zeitbefund porte la promesse (versprechen)", async () => {
    an();
    const w = woche();
    const { conf2 } = await bestaetigen(w);
    const [e] = seine(w);
    const zb = zeitbefundFuerEinsatz(e, { weekTag: w.tag, conf: conf2 });
    expect((zb.versprechen || {}).st).toBe("bestaetigt");
  });

  it("« neu seit Bestätigung » (§3.4) lit la couverture sous la clé par maId", async () => {
    an();
    const w = woche();
    const { conf, conf2 } = await bestaetigen(w);
    const map = wochenStatus(w, conf, conf2);
    expect(neueSeitBestaetigung(w, NAME, conf2, map).am).toBeTruthy();
    expect(neueSeitBestaetigung(w, { name: NAME, maId: ID }, conf2, map).am).toBeTruthy();
  });

  it("l'écran optimiste écrit sous la MÊME clé que le magasin, et la carte la lit", async () => {
    an();
    const w = woche();
    const [e] = seine(w);
    const d = optimistischeAntwort({ conf: {}, conf2: {} }, w, e, "bestaetigt");
    expect(Object.keys(d.conf2)).toEqual([`${w.tag}_${ID}`]);
    expect(wochenStatus(w, d.conf, d.conf2).get(e.id).st).toBe("bestaetigt");
  });

  it("homonymes : la réponse de l'une n'est pas lue pour l'autre (A22 tient)", async () => {
    an();
    const w = woche();
    const { conf, conf2 } = await bestaetigen(w);
    const autre = JSON.parse(JSON.stringify(w));
    autre.blocks[0].pers[0].perDay[1] = zelle({ gemeldet: NAME, abgerechnet: NAME, maId: "ma-t2", abMaId: "ma-t2" });
    const [e2] = weekEinsaetze(autre).filter((x) => x.name === NAME);
    expect(wochenStatus(autre, conf, conf2).get(e2.id).st).toBe("offen");
    expect(eintragDerSchicht(conf2, w.tag, { name: NAME, maId: "ma-t2" }, 0, 1, 0)).toBeNull();
  });
});

describe("AUS · rien ne change", () => {
  it("l'entrée s'écrit sous le nom, et chaque lecteur la lit comme hier", async () => {
    const w = woche();
    const { conf, conf2 } = await bestaetigen(w);
    expect(Object.keys(conf2)).toEqual([wKey(w.tag, NAME)]);
    const [e] = seine(w);
    expect(wochenStatus(w, conf, conf2).get(e.id).st).toBe("bestaetigt");
    expect((eintragDerSchicht(conf2, w.tag, { name: NAME, maId: ID }, 0, 1, 0) || {}).st).toBe("bestaetigt");
    expect((zeitbefundFuerEinsatz(e, { weekTag: w.tag, conf: conf2 }).versprechen || {}).st).toBe("bestaetigt");
  });

  it("une entrée laissée sous la clé par maId (écrite sous AN) reste INVISIBLE sous AUS — exactement comme aujourd'hui", () => {
    const w = woche();
    const [e] = seine(w);
    const conf2 = { [`${w.tag}_${ID}`]: { name: NAME, ts: "2026-10-01T10:00:00.000Z",
      schichten: { [sKey(e)]: { st: "bestaetigt", ts: "2026-10-01T10:00:00.000Z", v: null } } } };
    expect(wochenStatus(w, {}, conf2).get(e.id).st).toBe("offen");
    expect(eintragDerSchicht(conf2, w.tag, { name: NAME, maId: "" }, 0, 1, 0)).toBeNull();
    expect(zeitbefundFuerEinsatz(e, { weekTag: w.tag, conf: conf2 }).versprechen).toBeNull();
    setBestaetigungsTor({ conf: {}, conf2, ab: "2026-08-04" });
    expect(seine(w)[0].unbestaetigt).toBe(true);
    expect(neueSeitBestaetigung(w, NAME, conf2, new Map()).am).toBeNull();
  });

  it("l'écran optimiste écrit sous le nom", () => {
    const w = woche();
    const [e] = seine(w);
    const d = optimistischeAntwort({ conf: {}, conf2: {} }, w, e, "bestaetigt");
    expect(Object.keys(d.conf2)).toEqual([wKey(w.tag, NAME)]);
    expect(d.conf2[wKey(w.tag, NAME)].name).toBeUndefined();
  });
});
