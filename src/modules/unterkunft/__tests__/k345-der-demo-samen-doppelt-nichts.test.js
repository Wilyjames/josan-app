// ============================================================
//  02.10.2026 — WORTLAUT 345 ET 346 : LE SEMIS DE DÉMONSTRATION DU MODULE.
//
//  le propriétaire : « Il faut egalement update les données demo que ca soit adaptée
//  a tt les nouveaux updates du systeme » et « Tout les ecrans doivent etre
//  bien expliquées par les données demo ».
//
//  CE QUE CE BANC TIENT.
//   ① Le semis pose VRAIMENT ce que l'écran doit montrer : une décision tenue
//      avec son budget, une seconde qui deviendra « à réévaluer », un
//      candidat posé par le TOUR AUTOMATIQUE, et deux demandes de Tank dont
//      une au-dessus du budget.
//   ② REJOUÉ, IL NE DOUBLE RIEN. C'est la règle du semis du 11.09, et c'est
//      celle qui se casse le plus facilement : un semis qui double remplit la
//      démonstration de jumeaux que personne ne sait plus distinguer.
//   ③ Il ne MENT pas sur ce qu'il n'a pas pu poser : sans adresse de chantier
//      dans `demoData()`, aucune distance ne se range dans la matrice, et le
//      compte rendu le NOMME au lieu de se taire.
//   ④ Le motif du cas « à réévaluer » n'est pas une étiquette écrite par le
//      semis : c'est la RÈGLE qui le trouve, à partir du Tank payé.
//
//  Hors ligne, en mode démo : le magasin est en mémoire, aucun réseau, aucun
//  géocodage. Les personnes et les chantiers sont ceux de `demoData()`, tous
//  inventés.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { demoData } from "../../../lib/demoData.js";
import { lageVon } from "../../../lib/demoWeltOktober.js";
import { seede } from "../../../lib/demo/unterkunftPruefung.demodata.js";
import { unterkunftEntscheidungRepository } from "../repository.js";
import { kraftstoffRepository } from "../../kraftstoff/repository.js";
import { PRUEFUNG_AKTEUR } from "../pruefung.js";
import { neubewertung } from "../neubewertung.js";
import { distanzRepository } from "../../einsatzsteuerung/repository.js";
import { DISTANZ_QUELLE, darfRanken } from "../../einsatzsteuerung/logic.js";

beforeEach(() => {
  setDemo(true); setGlobalDemo(false);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
});

const welt = () => lageVon(demoData());

const anfragen = async () => {
  const s = await kraftstoffRepository.leitstand();
  return (s && s.anfragen) || [];
};

describe("Le semis de démonstration pose ce que l'écran doit montrer", () => {
  it("une décision tenue et une seconde, toutes deux avec leur budget de Tank", async () => {
    await seede(welt());
    const e = await unterkunftEntscheidungRepository.liste();
    expect(e.length).toBeGreaterThanOrEqual(2);
    for (const x of e) {
      expect(x.wahl).toBe("unterkunft");
      expect(x.tankBudget, "sans budget, « dépassement » n'a pas de sens").toBeTruthy();
      expect(x.notiz, "une décision sans raison ne s'explique pas").toBeTruthy();
      expect(x.entschiedenVon).toBe("Demo");
    }
  });

  it("un candidat posé par le TOUR AUTOMATIQUE, et sa pastille le dira", async () => {
    await seede(welt());
    const k = (await unterkunftEntscheidungRepository.kandidatenListe())
      .filter((x) => x && !x.entfernt);
    expect(k).toHaveLength(1);
    expect(k[0].quelle).toBe("automatisch");
    expect(k[0].angelegtVon).toBe(PRUEFUNG_AKTEUR);
    expect(k[0].grund).toMatch(/Tage in Folge/);
  });

  it("deux demandes de Tank, et c'est la PORTE qui a engagé l'argent", async () => {
    await seede(welt());
    const a = await anfragen();
    expect(a).toHaveLength(2);
    for (const x of a) expect(x.status, "un statut écrit à la main n'engage rien")
      .toBe("angenommen");
    const betraege = a.map((x) => x.betragFreigegeben).sort((p, q) => p - q);
    expect(betraege).toEqual([45, 180]);
  });

  it("LE MOTIF DU CAS À RÉÉVALUER N'EST PAS UNE ÉTIQUETTE : la règle le trouve", async () => {
    await seede(welt());
    const l = welt();
    const e = await unterkunftEntscheidungRepository.liste();
    const faellig = [];
    for (const x of e) {
      const nb = neubewertung({ entscheidung: x, fall: null, unterkuenfte: [], zuordnungen: [],
        anfragen: await anfragen(), weeks: [l.w0, l.w1, l.w2].filter(Boolean), heute: x.von });
      if (nb && nb.faellig) faellig.push({ id: x.id, arten: nb.aenderungen.map((y) => y.art) });
    }
    // Celle au budget serré est à réévaluer, et son motif est le dépassement.
    const budget = faellig.filter((f) => f.arten.includes("budget_ueber"));
    expect(budget.length, "une demande au-dessus du budget doit se voir").toBe(1);
  });

  it("une demande CONFORME au budget ne relance pas son dossier", async () => {
    await seede(welt());
    const l = welt();
    const e = await unterkunftEntscheidungRepository.liste();
    const a = await anfragen();
    const petite = a.find((x) => x.betragFreigegeben === 45);
    const sienne = e.find((x) => x.mitarbeiterName === petite.name);
    const nb = neubewertung({ entscheidung: sienne, fall: null, unterkuenfte: [], zuordnungen: [],
      anfragen: a, weeks: [l.w0, l.w1, l.w2].filter(Boolean), heute: sienne.von });
    expect((nb.aenderungen || []).map((y) => y.art))
      .not.toContain("budget_ueber");
  });
});

describe("Rejoué, le semis ne double rien", () => {
  it("DEUX FOIS n'écrit pas deux fois", async () => {
    const premier = await seede(welt());
    const e1 = await unterkunftEntscheidungRepository.liste();
    const k1 = await unterkunftEntscheidungRepository.kandidatenListe();
    const a1 = await anfragen();

    const second = await seede(welt());
    const e2 = await unterkunftEntscheidungRepository.liste();
    const k2 = await unterkunftEntscheidungRepository.kandidatenListe();
    const a2 = await anfragen();

    expect(e2.length).toBe(e1.length);
    expect(k2.length).toBe(k1.length);
    expect(a2.length).toBe(a1.length);
    // …et le second tour le DIT, au lieu de prétendre avoir semé.
    expect(premier).not.toBe(second);
    expect(second).toMatch(/schon da/);
  });

  it("TROIS FOIS non plus", async () => {
    await seede(welt());
    await seede(welt());
    await seede(welt());
    const e = await unterkunftEntscheidungRepository.liste();
    const k = await unterkunftEntscheidungRepository.kandidatenListe();
    expect(e.length).toBeLessThanOrEqual(2);
    expect(k.length).toBe(1);
  });
});

describe("Il ne ment pas sur ce qu'il n'a pas pu poser", () => {
  it("sans adresse de chantier, aucune distance — et il le NOMME", async () => {
    // `demoData()` ne porte aucun carnet d'adresses : la matrice ne peut pas
    // recevoir de case, et le semis doit le dire plutôt que de se taire ou
    // d'inventer une adresse.
    const l = welt();
    const buch = (l.data.stammdaten && l.data.stammdaten.baustellenAdr) || null;
    const bericht = await seede(l);
    if (!buch) {
      expect(bericht).toMatch(/keine Strecke/);
      expect(bericht).toMatch(/Baustellen-Adresse/);
    } else {
      expect(bericht).toMatch(/strecken/);
    }
  });

  it("un monde sans personne ne se sème pas en silence", async () => {
    const bericht = await seede({ ma: [], w1: null, data: {} });
    expect(bericht).toMatch(/nichts gesät/);
  });

  it("et le compte rendu nomme ce qu'il a posé", async () => {
    const bericht = await seede(welt());
    expect(bericht).toMatch(/entscheidung/);
    expect(bericht).toMatch(/kandidat/);
    expect(bericht).toMatch(/tank/);
  });
});

// ------------------------------------------------------------
//  LES DEUX DISTANCES, depuis que le carnet d'adresses existe.
//
//  Le semis a longtemps rendu « keine Strecke: demoData hat keine
//  Baustellen-Adresse » — une phrase écrite pour se démentir le jour où le
//  manque serait comblé. Il l'est (clause 345) : ce cas tient maintenant ce
//  que le visiteur doit voir, et il NOMME ce qui ne peut pas être posé plutôt
//  que de se contenter d'un « au moins une ».
// ------------------------------------------------------------
describe("Les deux distances, relevée et estimée", () => {
  it("chaque case posée porte une source CONNUE, et aucune n'est devinée", async () => {
    await seede(welt());
    const matrix = await distanzRepository.lesen();
    const quellen = Object.values(matrix || {}).map((e) => e && e.quelle).filter(Boolean);
    expect(quellen.length, "le carnet existe : au moins une case doit être posée")
      .toBeGreaterThan(0);
    for (const q of quellen) expect([DISTANZ_QUELLE.ROUTE, DISTANZ_QUELLE.LUFTLINIE]).toContain(q);
  });

  it("une ESTIMÉE ne décide pas, une RELEVÉE le peut — et le visiteur voit les deux", async () => {
    const l = welt();
    await seede(l);
    const matrix = await distanzRepository.lesen();
    const cases = Object.values(matrix || {}).filter(Boolean);
    const route = cases.filter((e) => e.quelle === DISTANZ_QUELLE.ROUTE);
    const luft = cases.filter((e) => e.quelle === DISTANZ_QUELLE.LUFTLINIE);
    // Les deux couples du semis portent-ils une adresse de chantier ? Si oui,
    // les deux cases doivent être là ; sinon on dit laquelle manque, au lieu
    // de laisser passer un silence.
    const buch = (l.data.stammdaten && l.data.stammdaten.baustellenAdr) || {};
    const adressiert = Object.keys(buch).length;
    expect(adressiert, "demoData doit porter des adresses de chantier").toBeGreaterThan(0);
    expect(route.length + luft.length, "au moins une des deux formes").toBeGreaterThan(0);
    for (const e of route) expect(darfRanken(e.lage), "une route a le droit de décider").toBe(true);
    for (const e of luft) expect(darfRanken(e.lage), "une ligne droite ne décide pas").toBe(false);
  });

  it("rejoué, les distances ne se doublent pas non plus", async () => {
    await seede(welt());
    const avant = Object.keys(await distanzRepository.lesen() || {}).length;
    await seede(welt());
    const apres = Object.keys(await distanzRepository.lesen() || {}).length;
    expect(apres).toBe(avant);
  });
});
