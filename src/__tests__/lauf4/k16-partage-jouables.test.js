// ============================================================
//  LAUF 4 · K16 · LE BANC DE L'OUTIL DE PARTAGE (13.10.2026).
//
//  POURQUOI CE BANC EXISTE. L'outil `partage-jouables.mjs` est né pour qu'un
//  compte qui descend ne se lise pas comme un gain. Il est né AVEUGLE AU
//  CATALOGUE DES GABARITS : son entrée appelait le juge sans catalogue, et
//  rendait donc, sur la même tête, 3 183 jouables là où le juge en rend 3 450.
//  Un paquet de gabarits n'y aurait montré AUCUN gain — le défaut exact que
//  l'outil était censé rendre impossible. Il a pu partir ainsi parce qu'il
//  n'avait pas de banc. Celui-ci est ce banc.
//
//  ① L'ENTRÉE EST CELLE DU JUGE : l'instantané ne porte pas un chiffre
//    ressemblant, il porte LE chiffre du juge, mesuré dans le même tour.
//    Et l'écart avec le chiffre aveugle est mesuré ici, pour que la cécité
//    ne puisse pas revenir en silence.
//  ② LE MODE SE COMPARE, LE CONTENU SE MESURE. Un avant aveugle et un après
//    chargé annonceraient des centaines de gains qui ne sont que la bascule du
//    MODE : le bilan le refuse. Mais un paquet de gabarits ne fait QUE changer
//    le CONTENU du catalogue, et son gain est vrai : le bilan le mesure et
//    NOMME les familles entrées, pour qu'un gain du catalogue ne passe jamais
//    pour un gain du code. (Première écriture de cette garde : elle refusait
//    aussi le changement de contenu, donc elle aurait refusé le témoin du
//    paquet 19 de CET, le cas même qu'elle devait mesurer.)
//  ③ MÊME RÉGIME, FAUX GAIN FABRIQUÉ : des gestes quittent le compte des
//    fautifs sans que les jouables montent ; l'outil les dit RECLASSÉS.
//  ④ UN INSTANTANÉ DIT SON RÉGIME — aveugle, chargé, ou d'avant cette garde.
// ============================================================
import { describe, expect, it } from "vitest";
import { schnappschuss, vergleichen, katalogWort, katalogModus, familienDelta } from "../../../scripts/v10/lauf4/ecran/partage-jouables.mjs";
import { pruefeFenster } from "../../../scripts/v10/lauf4/ecran/pruefen.mjs";
import { katalogLesen } from "../../../scripts/v10/lauf4/ecran/rezepte.mjs";
import { DREHBUCH_DIR } from "../../../scripts/v10/lauf4/geste-schema.mjs";

describe("K16 ① · l'entrée de l'outil est celle du juge, catalogue compris", () => {
  it("l'instantané porte LE chiffre du juge chargé du catalogue, pas un chiffre voisin", () => {
    const kat = katalogLesen();
    expect(kat.rezepte.size, "le dossier des gabarits bénis est vide : le banc ne prouve plus rien").toBeGreaterThan(0);
    const richter = pruefeFenster(DREHBUCH_DIR, { katalog: kat.rezepte });
    const s = schnappschuss();
    expect(s.summe.anzahl).toBe(richter.anzahl);
    expect(s.summe.spielbar, "l'outil ne rend plus le chiffre du juge : son entrée a dérivé").toBe(richter.spielbar);
    expect(s.summe.nurTrocken).toBe(richter.nurTrocken);
  });
  it("et l'instantané nomme le catalogue qu'il a chargé, famille par famille", () => {
    const s = schnappschuss();
    expect(s.katalog.geladen).toBe(true);
    expect(s.katalog.familien).toEqual([...katalogLesen().rezepte.keys()].sort());
    expect(s.katalog.fehler, "un gabarit refusé passe en silence").toEqual([]);
  });
  it("le chiffre AVEUGLE est plus bas, et l'écart est le défaut du 13.10 mesuré ici", () => {
    const avec = schnappschuss();
    const sans = schnappschuss({ ohneKatalog: true });
    expect(sans.summe.anzahl).toBe(avec.summe.anzahl);                       // le même disque
    expect(sans.katalog.geladen).toBe(false);
    // Si l'entrée redevenait aveugle, les deux seraient ÉGAUX et ce banc crierait.
    expect(avec.summe.spielbar, "catalogue chargé ou non, même chiffre : l'entrée est redevenue aveugle").toBeGreaterThan(sans.summe.spielbar);
    expect(avec.summe.fehlerhaft).toBeLessThan(sans.summe.fehlerhaft);
  });
});

/** Deux instantanés de poche, même régime par défaut. */
const regime = { geladen: true, ort: "rezepte", familien: ["a", "b"], fehler: [] };
const schnapp = (spielbar, gesten, { katalog = regime, nurTrocken = 0, uebersprungen = 0 } = {}) => ({
  erzeugt: "2026-10-13T00:00:00.000Z", katalog,
  summe: { tage: 1, anzahl: 10, spielbar, nurTrocken, uebersprungen, fehlerhaft: Object.keys(gesten).length },
  gesten,
});
const fautif = (...ids) => Object.fromEntries(ids.map((id) => [id, { stand: "fehlerhaft", erste: "pas de porte" }]));

describe("K16 ② · deux régimes de catalogue ne se comparent pas", () => {
  it("un avant aveugle et un après chargé : le bilan REFUSE de partager, et nomme les deux régimes", () => {
    const p = vergleichen(
      schnapp(3183, fautif("g1", "g2", "g3"), { katalog: { geladen: false, ort: null, familien: [], fehler: [] } }),
      schnapp(3450, fautif("g1")),
    );
    expect(p.bilanz.katalogVergleichbar).toBe(false);
    expect(p.bilanz.davonEchteGewinne, "un gain chiffré alors que le régime a basculé").toBeNull();
    expect(p.bilanz.davonNurReklassiert).toBeNull();
    expect(p.katalog.vorher).toBe("SANS CATALOGUE");
    expect(p.katalog.nachher).toMatch(/avec catalogue/);
    // Les faits bruts restent lisibles : c'est le PARTAGE qui est refusé, pas la mesure.
    expect(p.bilanz.verlassen).toBe(2);
    expect(p.bilanz.spielbarMehr).toBe(267);
  });
  it("un instantané d'avant cette garde (sans bloc de régime) ne se compare pas non plus", () => {
    const vieux = schnapp(3183, fautif("g1", "g2"));
    delete vieux.katalog;
    const p = vergleichen(vieux, schnapp(3450, fautif("g1")));
    expect(p.bilanz.katalogVergleichbar).toBe(false);
    expect(p.katalog.vorher).toMatch(/INCONNU/);
  });
  it("même mode, mêmes familles : le partage se fait, et le gain est dit DU CODE", () => {
    const p = vergleichen(schnapp(100, fautif("g1")), schnapp(101, {}));
    expect(p.bilanz.katalogVergleichbar).toBe(true);
    expect(p.bilanz.gewinnVomCode, "familles inchangées : le gain appartient au code").toBe(true);
    expect(p.katalog.familienNeu).toEqual([]);
    expect(katalogModus(regime)).toBe("mit");
    expect(katalogModus({ ...regime, ort: "ailleurs" })).toBe("mit");       // le dossier ne fait pas le mode
    expect(katalogModus({ geladen: false, familien: [] })).toBe("ohne");
    expect(katalogModus(null)).toBe("unbekannt");
  });
  it("LE TÉMOIN DU PAQUET 19, en miniature : cinq familles entrent, le gain est MESURÉ et ATTRIBUÉ au catalogue", () => {
    // Le cas réel : arbre 124018431 de CET, catalogue 60 -> 65 familles,
    // 3 450 -> 3 476 jouables, 26 gagnés, 0 reclassé. L'outil aveugle rendait 0.
    // La PREMIÈRE écriture de cette garde aurait REFUSÉ ce partage, parce que la
    // liste des familles avait changé. Cet essai interdit ce retour.
    const familles = (n) => Array.from({ length: n }, (_, i) => `f${i + 1}`);
    const p = vergleichen(
      schnapp(3450, fautif("g1", "g2", "g3"), { katalog: { geladen: true, ort: "rezepte", familien: familles(60), fehler: [] } }),
      schnapp(3476, {}, { katalog: { geladen: true, ort: "rezepte", familien: familles(65), fehler: [] } }),
    );
    expect(p.bilanz.katalogVergleichbar, "le mode est le même : ce partage doit se faire").toBe(true);
    expect(p.bilanz.spielbarMehr).toBe(26);
    expect(p.bilanz.davonEchteGewinne).toBe(3);                              // les trois nommés ; les 23 autres n'étaient pas fautifs
    expect(p.bilanz.davonNurReklassiert).toBe(0);
    expect(p.bilanz.katalogFamilienMehr).toBe(5);
    expect(p.katalog.familienNeu).toEqual(["f61", "f62", "f63", "f64", "f65"]);
    expect(p.bilanz.gewinnVomCode, "le catalogue a bougé : ce gain n'est pas celui du code").toBe(false);
  });
  it("et le delta des familles se lit dans les deux sens", () => {
    expect(familienDelta({ familien: ["a", "b"] }, { familien: ["b", "c"] })).toEqual({ neu: ["c"], weg: ["a"] });
    expect(familienDelta(null, null)).toEqual({ neu: [], weg: [] });
  });
});

describe("K16 ③ · même régime : un faux gain fabriqué se dit RECLASSÉ", () => {
  it("trois gestes quittent le compte, un seul devient jouable : deux reclassés", () => {
    const p = vergleichen(
      schnapp(100, fautif("g1", "g2", "g3", "g4")),
      schnapp(101, fautif("g4"), { uebersprungen: 2 }),
    );
    expect(p.bilanz.verlassen).toBe(3);
    expect(p.bilanz.spielbarMehr).toBe(1);
    expect(p.bilanz.davonEchteGewinne).toBe(1);
    expect(p.bilanz.davonNurReklassiert, "le faux gain n'est plus nommé").toBe(2);
    expect(p.bilanz.uebersprungenMehr, "la porte de sortie qui n'est pas un gain : écarté avec motif").toBe(2);
    expect(p.verlassenDasKonto.sort()).toEqual(["g1", "g2", "g3"]);
  });
  it("une régression et un changement de cause se disent aussi", () => {
    const avant = schnapp(100, fautif("g1"));
    const apres = schnapp(99, { g1: { stand: "fehlerhaft", erste: "ancre absente" }, g9: { stand: "fehlerhaft", erste: "pas de porte" } });
    const p = vergleichen(avant, apres);
    expect(p.bilanz.neuFehlerhaft).toBe(1);
    expect(p.bilanz.andereUrsache).toBe(1);
    expect(p.andereUrsache[0]).toMatchObject({ id: "g1", vorher: "pas de porte", nachher: "ancre absente" });
    expect(p.bilanz.davonEchteGewinne, "un total de jouables qui BAISSE ne contient aucun gain").toBe(0);
  });
  it("et un geste qui n'a pas bougé ne compte pour rien", () => {
    expect(vergleichen(schnapp(100, fautif("g1")), schnapp(100, fautif("g1"))).unveraendert).toBe(1);
  });
});

describe("K16 ④ · chaque instantané dit son régime en toutes lettres", () => {
  it("les trois mots existent, et ils se lisent", () => {
    expect(katalogWort(null)).toMatch(/INCONNU/);
    expect(katalogWort({ geladen: false, familien: [] })).toBe("SANS CATALOGUE");
    expect(katalogWort({ geladen: true, familien: ["a", "b", "c"] })).toBe("avec catalogue : 3 famille(s)");
  });
});
