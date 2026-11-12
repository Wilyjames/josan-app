// ============================================================
//  05.09.2026 · BEFUND LNS-007 — LA DEFIZIT-ANALYSE NE NOMMAIT PAS LA
//  POSITION QUI AVAIT CREUSÉ LE TROU.
//
//  Mesuré au banc VT-LNS (docs/AUTOPILOT/VT-LNS/BEFUNDE.jsonl, LNS-007) :
//  3.000,00 € de sous-traitance font basculer un chantier, et le Statistiker
//  lit « Kfz liegt 1300 % über dem Median — Senkung um 3.250,00 € » sur un
//  chantier où pas un euro de véhicule n'existe. `defizitPosten` rendait
//  « kfz » pour tout ce qui n'était ni material, ni kraftstoff, ni unterkunft —
//  celui qui suit le libellé s'adressait à la mauvaise Abteilung. Ni la
//  catégorie de la position, ni son montant n'apparaissaient nulle part dans
//  l'analyse.
//
//  C'est le n°414 (« la source d'un coût était un booléen à deux issues »)
//  transposé au poste : ce qui manquait, c'est le CHEMIN DE RETOUR du poste
//  vers la position qui le remplit.
//
//  DÉCISION DE LE PROPRIÉTAIRE (05.09, 22 h) : « les Eigene Kosten gardent leur
//  catégorie (fremdleistung, verwaltung, ausbildung…) dans l'analyse — cinq
//  postes du cahier S59 + Sonstige nommés par catégorie, jamais fondus dans
//  Kfz. » Les cinq postes de S59 ne perdent rien : « Kfz » se resserre sur le
//  PARC, un sixième poste porte le reste sous son nom, et chaque poste NOMME
//  les catégories qui le remplissent.
//
//  CE QUE CES BANCS TIENNENT : la somme des postes reste `kosten` au centime,
//  la Rentabilität ne bouge pas d'un mot (sa colonne « Sonstige » porte
//  toujours Unterkunft + Kfz + Sonstige), et le levier nomme la catégorie.
// ============================================================
import { describe, it, expect } from "vitest";
import { defizitPosten, kostenSpalte, KFZ_KATEGORIEN, POSTEN,
  rentabilitaetJeBaustelle, defizitAnalyse, EIGEN_KATEGORIEN } from "../logic.js";

const einsatz = (id, baustelle, iso) => ({
  id, baustelle, kunde: "", anr: "", date: new Date(iso + "T12:00:00"),
  wi: 0, tag: +iso.slice(8, 10), wirk: { zaehlt: true },
});
const kp = (id, kategorie, betrag, baustelle) => ({ id, kategorie, betrag,
  bezeichnung: id, datum: "2026-03-10", baustelle, wirkung: "direkt",
  rhythmus: "einmalig", satzModus: "betrag" });

const lauf = (kostenPositionen, erloes = {}) => rentabilitaetJeBaustelle({
  einsaetze: [einsatz("e1", "B01", "2026-03-02"), einsatz("e2", "B02", "2026-03-03")],
  lohnBy: {}, fuelBy: {}, erloes, kostenPositionen, decisions: {},
  periode: "jahr", ankerIso: new Date("2026-06-15T12:00:00"),
});
const zeile = (r, name) => r.zeilen.find((z) => z.baustelle === name);

describe("LNS-007 · le poste « Kfz » ne nomme plus que le PARC", () => {
  it("① les quatre catégories du parc y vont, et elles seules", () => {
    expect(KFZ_KATEGORIEN).toEqual(["steuern", "leasing", "kfz", "fuhrpark"]);
    for (const k of KFZ_KATEGORIEN) expect(defizitPosten(k), k).toBe("kfz");
  });

  it("② les Eigene Kosten gardent leur catégorie : elles tombent sous « Sonstige », pas sous Kfz", () => {
    for (const k of ["fremdleistung", "verwaltung", "ausbildung", "psa_kleidung",
      "verpflegung", "frei"])
      expect(defizitPosten(k), k).toBe("sonstige");
    // Une catégorie inconnue ne s'invente pas un domaine non plus.
    expect(defizitPosten("was-auch-immer")).toBe("sonstige");
    expect(defizitPosten(null)).toBe("sonstige");
  });

  it("③ les trois postes qui ont leur propre colonne gardent leur nom", () => {
    expect(defizitPosten("material")).toBe("material");
    expect(defizitPosten("kraftstoff")).toBe("kraftstoff");
    expect(defizitPosten("unterkunft")).toBe("unterkunft");
  });

  it("④ chaque catégorie choisissable a un poste, et il est dans POSTEN", () => {
    const keys = POSTEN.map((p) => p.key);
    for (const k of [...EIGEN_KATEGORIEN, "kraftstoff", "unterkunft", "fuhrpark"])
      expect(keys, `${k} → ${defizitPosten(k)}`).toContain(defizitPosten(k));
  });

  it("⑤ la RENTABILITÄT ne bouge pas d'un mot : la colonne reste celle d'avant", () => {
    // Le poste change de vocabulaire, la colonne non — c'est la promesse du
    // correctif : un seul écran change de mots, celui que le cahier décrit.
    expect(kostenSpalte("fremdleistung")).toBe("sonstigeCt");
    expect(kostenSpalte("steuern")).toBe("sonstigeCt");
    // R3.4 S2 (28.10.2026, ordre du test d'écran) : l'Unterkunft a SA colonne.
    expect(kostenSpalte("unterkunft")).toBe("unterkunftCt");
    expect(kostenSpalte("material")).toBe("materialCt");
    expect(kostenSpalte("kraftstoff")).toBe("kraftstoffCt");
  });
});

describe("LNS-007 · la ligne de chantier porte le chemin de retour du poste", () => {
  const res = () => lauf([
    kp("k1", "fremdleistung", 3000, "B01"),
    kp("k2", "unterkunft", 200, "B01"),
    kp("k3", "steuern", 150, "B01"),
    kp("k4", "material", 100, "B01"),
    kp("k5", "fremdleistung", 500, "B02"),
  ], { e1: 4000, e2: 400 });

  it("⑥ les sous-totaux de « Sonstige » se recomposent au centime (Unterkunft à part, R3.4 S2)", () => {
    const z = zeile(res(), "B01");
    expect(z.sonstige, "Fremdleistung + Steuern").toBe(3150);
    expect(z.unterkunft, "sa propre colonne").toBe(200);
    expect(z.kfz, "le parc, et lui seul").toBe(150);
    expect(z.sonstigeRest, "la sous-traitance, sous son propre nom").toBe(3000);
    expect(z.kfz + z.sonstigeRest).toBe(z.sonstige);
  });

  it("⑦ la ligne NOMME ses catégories, triées par poids, et sans un nom d'homme", () => {
    const z = zeile(res(), "B01");
    expect(z.kategorien.map((k) => k.kategorie))
      .toEqual(["fremdleistung", "unterkunft", "steuern", "material"]);
    expect(z.kategorien.map((k) => k.betrag)).toEqual([3000, 200, 150, 100]);
    expect(z.kategorien.map((k) => k.posten))
      .toEqual(["sonstige", "unterkunft", "kfz", "material"]);
    // Cahier §13 : la ligne de chantier reste un agrégat anonyme.
    for (const k of z.kategorien) expect(Object.keys(k)).toEqual(["kategorie", "label", "posten", "betrag"]);
  });

  it("⑧ S59 tient : la somme des six postes EST le total des Kosten", () => {
    const r = res();
    for (const name of ["B01", "B02"]) {
      const z = zeile(r, name);
      const somme = POSTEN.reduce((s, p) => s + (+z[p.feld || p.key] || 0), 0);
      expect(Math.round(somme * 100) / 100, name).toBe(z.kosten);
    }
  });
});

describe("LNS-007 · l'analyse s'adresse enfin à la bonne Abteilung", () => {
  const analyse = () => {
    const r = lauf([
      kp("k1", "fremdleistung", 3000, "B01"),
      kp("k2", "unterkunft", 200, "B01"),
      kp("k5", "fremdleistung", 500, "B02"),
    ], { e1: 2000, e2: 4000 });
    return defizitAnalyse(zeile(r, "B01"), r.zeilen);
  };

  it("⑨ le levier le plus lourd porte le poste qui a creusé le trou", () => {
    const a = analyse();
    expect(a.defizit, "2.000 € d'Erlös pour 3.200 € de Kosten").toBe(true);
    expect(a.massnahmen[0].hebel).toBe("posten_sonstige");
    expect(a.massnahmen[0].betrag, "3.000 − 500 de médiane").toBe(2500);
  });

  it("⑩ …et il NOMME la catégorie : le libellé et le champ, pas seulement le poste", () => {
    const a = analyse();
    expect(a.massnahmen[0].quelle).toBe("fremdleistung");
    expect(a.massnahmen[0].text).toMatch(/Fremdleistung/);
    expect(a.massnahmen[0].quellen[0])
      .toMatchObject({ kategorie: "fremdleistung", label: "Fremdleistung", betrag: 3000 });
  });

  it("⑪ le poste Kfz reste vide quand aucun euro de véhicule n'existe", () => {
    const a = analyse();
    const je = Object.fromEntries(a.posten.map((p) => [p.key, p.wert]));
    expect(je.kfz, "pas un euro de parc").toBe(0);
    expect(je.sonstige).toBe(3000);
    expect(je.unterkunft).toBe(200);
    expect(a.posten.find((p) => p.key === "kfz").quellen).toEqual([]);
  });

  it("⑫ un poste sans catégorie remontée ne ment pas : il se tait", () => {
    // Un appelant ancien passe une ligne sans `kategorien` — le poste garde son
    // montant et ne prétend nommer personne.
    const a = defizitAnalyse({ baustelle: "X", kunde: "", kosten: 100, gewinn: -100,
      erloes: 0, marge: null, sonstigeRest: 100 }, []);
    for (const p of a.posten) expect(p.quellen, p.key).toEqual([]);
  });
});
