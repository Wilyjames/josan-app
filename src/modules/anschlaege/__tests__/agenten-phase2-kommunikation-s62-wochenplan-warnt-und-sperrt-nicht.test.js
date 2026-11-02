// ============================================================
//  05.09.2026 — S62 · « DER AUSHANG, DEN DREI NICHT GELESEN HABEN »,
//  LA CELLULE DU WOCHENPLAN.
//
//  CE QUE LE CAHIER DEMANDE (SZENARIEN-100-TERRAIN.md l.2409, et son tableau
//  d'impact) : « 11 h 05 — Jörg planifie Ionuț sur P-4103 le Lu 14.09 : le
//  Wochenplan lui rappelle en bandeau “Unterweisung nicht bestätigt” — mais
//  NE BLOQUE PAS la planification. » · « Wochenplan · bandeau d'avertissement
//  sur Ionuț · avertissement affiché, planification AUTORISÉE ».
//  Et la signature d'échec, mot pour mot : « le bandeau du Wochenplan BLOQUE
//  la planification (nommer n'est pas condamner) ».
//
//  MESURÉ AVANT : le mot « Unterweisung » n'existait NULLE PART dans `src/`.
//  La cellule n'était pas « non lue » — elle était absente. Celui qui
//  planifie ne savait pas, à l'endroit où il planifie, que l'homme n'avait
//  pas signé l'avis obligatoire ; et l'avis, lui, réclamait sa signature.
//
//  CE BANC TIENT LES DEUX MOITIÉS :
//   ① la règle DIT vrai (elle nomme celui qui n'a pas signé, et personne
//      d'autre — pas le signataire, pas celui que l'avis ne vise pas, pas
//      celui dont l'avis est périmé) ;
//   ② et elle ne peut PAS bloquer : c'est une lecture, et le composant qui
//      l'affiche n'a aucune porte d'écriture — ce qui est la seule façon de
//      démontrer une absence de blocage sans ouvrir un navigateur.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it, expect } from "vitest";
import { offeneLesebestaetigungen, baueAnschlag } from "../logic.js";

const HIER = path.dirname(fileURLToPath(import.meta.url));
const lies = (rel) => fs.readFileSync(path.resolve(HIER, rel), "utf8");

// La troupe du cahier.
const IONUT = { id: "ma-p-kette-s62-ionut", name: "Ionuț Marinescu", funktion: "Sicherungsposten" };
const KADIR = { id: "ma-p-kette-s62-kadir", name: "Kadir Yıldız", funktion: "Sicherungsposten" };
const SAKRA = { id: "ma-p-kette-s62-marek", name: "Marek Nowak", funktion: "SAKRA" };

const AUSHANG = "an-kette-s62-unterweisung";
const store = (extra = {}) => ({ items: [baueAnschlag({
  id: AUSHANG, titel: "Pflichtunterweisung Sicherungsposten — 16.09.2026, 07:00",
  zielgruppe: "alle", gueltigBis: "2026-09-16", von: "Nina Brandt", ...extra })] });

const HEUTE = new Date("2026-09-14T11:05:00.000Z");   // le lundi du cahier
const istSakra = (m) => /sakra/i.test(String((m && m.funktion) || ""));

// ---------------------------------------------------------------
//  ÉTAGE 1 — ELLE NOMME CELUI QUI N'A PAS SIGNÉ, ET LUI SEUL.
// ---------------------------------------------------------------
describe("S62 ① — le Wochenplan sait enfin qui n'a pas signé", () => {
  it("LE CAS DU CAHIER : Kadir a signé, Ionuț non — un seul nom remonte", () => {
    const lesungen = { [AUSHANG]: { [KADIR.id]: "2026-09-10T05:47:00.000Z" } };
    const offen = offeneLesebestaetigungen(store(), lesungen, [IONUT, KADIR],
      { istSakra, jetzt: HEUTE });
    expect(offen.map((p) => p.name)).toEqual(["Ionuț Marinescu"]);
    expect(offen[0].anzahl, "un avis en attente").toBe(1);
  });

  it("tout le monde a signé ⇒ RIEN. Un jeton vert sur chaque Kasten est du bruit", () => {
    const lesungen = { [AUSHANG]: {
      [KADIR.id]: "2026-09-10T05:47:00.000Z", [IONUT.id]: "2026-09-11T06:02:00.000Z" } };
    expect(offeneLesebestaetigungen(store(), lesungen, [IONUT, KADIR],
      { istSakra, jetzt: HEUTE })).toEqual([]);
  });

  it("l'avis PÉRIMÉ ne réclame plus rien — il a quitté le Brett le 16.09 à 23 h 59", () => {
    const apres = new Date("2026-09-17T08:00:00.000Z");
    expect(offeneLesebestaetigungen(store(), {}, [IONUT], { istSakra, jetzt: apres }))
      .toEqual([]);
    // …et LE jour même, il le réclame encore (heure locale : `istGueltig`
    // compare des JOURS, pas des instants — « bis » veut dire « fin de ce
    // jour-là », chez celui qui regarde).
    expect(offeneLesebestaetigungen(store(), {}, [IONUT],
      { istSakra, jetzt: new Date("2026-09-16T12:00:00") })).toHaveLength(1);
  });

  it("un avis « Sakras » ne réclame rien à qui n'en est pas un", () => {
    const nurSakra = store({ zielgruppe: "sakra" });
    expect(offeneLesebestaetigungen(nurSakra, {}, [IONUT], { istSakra, jetzt: HEUTE }),
      "Ionuț n'est pas visé — on ne lui reproche pas un avis qui n'est pas pour lui")
      .toEqual([]);
    expect(offeneLesebestaetigungen(nurSakra, {}, [SAKRA], { istSakra, jetzt: HEUTE })
      .map((p) => p.name)).toEqual(["Marek Nowak"]);
  });

  it("S72 — une signature ANTÉRIEURE au dernier changement de fond ne compte plus", () => {
    const geaendert = store({});
    geaendert.items[0].inhaltGeaendertAm = "2026-09-12T09:00:00.000Z";
    const lesungen = { [AUSHANG]: { [IONUT.id]: "2026-09-11T06:02:00.000Z" } };
    expect(offeneLesebestaetigungen(geaendert, lesungen, [IONUT], { istSakra, jetzt: HEUTE }),
      "il a signé un texte que la maison a réécrit depuis").toHaveLength(1);
  });

  it("BORDS : deux fois la même personne = un nom ; une cellule sans id retombe sur son nom", () => {
    const doppelt = offeneLesebestaetigungen(store(), {}, [IONUT, IONUT],
      { istSakra, jetzt: HEUTE });
    expect(doppelt, "la même personne sur trois jours ne fait pas trois alertes")
      .toHaveLength(1);
    // Le plan indexe par NOM (n°196/n°321) : une cellule fraîchement tapée n'a
    // pas encore d'id, et l'avertissement doit quand même la voir.
    const ohneId = offeneLesebestaetigungen(store(), {}, [{ name: "Ionuț Marinescu" }],
      { istSakra, jetzt: HEUTE });
    expect(ohneId.map((p) => p.name)).toEqual(["Ionuț Marinescu"]);
    // Et rien ne casse sur une entrée vide.
    expect(offeneLesebestaetigungen(store(), {}, [null, {}, { name: "" }],
      { istSakra, jetzt: HEUTE })).toEqual([]);
    expect(offeneLesebestaetigungen(null, null, null)).toEqual([]);
  });
});

// ---------------------------------------------------------------
//  ÉTAGE 2 — LA SIGNATURE D'ÉCHEC : IL NE BLOQUE PAS.
// ---------------------------------------------------------------
describe("S62 ② — « avertissement affiché, planification AUTORISÉE »", () => {
  const WARN_ROH = lies("../components/AushangWarnung.jsx");
  /** Le CODE seul : l'en-tête de ce composant CITE ce qu'il refuse (« il ne
   *  bloque pas », « aucun `disabled` », le mot du cahier « Unterweisung »).
   *  Balayer les commentaires ferait rougir l'explication au lieu du câblage. */
  const WARN = WARN_ROH
    .replace(/\/\*[\s\S]*?\*\//g, " ")
    .split("\n").map((l) => l.replace(/(^|[^:"'`\\])\/\/[\s\S]*$/, "$1")).join("\n");
  const APP = fs.readFileSync(path.resolve(HIER, "../../../legacy/App.jsx"), "utf8");

  it("la règle est une LECTURE : elle rend des noms, jamais un verdict", () => {
    const offen = offeneLesebestaetigungen(store(), {}, [IONUT], { istSakra, jetzt: HEUTE });
    // Ni booléen de refus, ni motif d'erreur : rien qui ressemble à une porte.
    expect(Array.isArray(offen)).toBe(true);
    expect(Object.keys(offen[0]).sort()).toEqual(["anzahl", "id", "name"]);
  });

  it("LE COMPOSANT N'A PAS DE QUOI BLOQUER — c'est la preuve, pas la promesse", () => {
    // Un jeton sans porte ne peut pas empêcher : il ne reçoit aucun geste
    // d'écriture, il n'en appelle aucun, et il ne désactive rien.
    expect(WARN, "aucun champ désactivé").not.toMatch(/\bdisabled\b/);
    expect(WARN, "aucune porte d'écriture").not.toMatch(/\bonClick\b|\bonChange\b/);
    expect(WARN, "il ne touche à aucun dépôt d'écriture")
      .not.toMatch(/updateWeek|setStammdaten|mut\(/);
    // Il ne lit que les deux clefs du Brett — donc pas de seconde requête sur
    // un écran qui les a déjà.
    expect(WARN).toContain("ANSCHLAEGE_QK");
    expect(WARN).toContain("LESUNGEN_QK");
  });

  it("le jeton vit dans le Kasten, à côté de « Stellungnahme offen »", () => {
    expect(APP).toContain("<AushangWarnung personen={personen}");
    // Le Kasten passe les gens de SES cellules — pas toute la maison.
    expect(APP).toMatch(/for\(const p of \(b\.pers\|\|\[\]\)\)/);
  });

  it("AUCUNE PHRASE ALLEMANDE NEUVE : le jeton parle avec les mots de la maison", () => {
    // Le cahier dit « Unterweisung nicht bestätigt » ; la maison dit
    // « Lesebestätigung fehlt » — même chose, et déjà traduit dans les cinq
    // autres langues (décision 26 : le vocabulaire du cahier se corrige, la
    // maison garde le sien). Un mot neuf ici, c'est un mot allemand résiduel
    // chez Kadir (tr) et Ionuț (ro) demain.
    for (const cle of ["Lesebestätigung fehlt", "ohne Lesebestätigung", "Betroffen"]) {
      expect(WARN, `« ${cle} » est le mot de la maison`).toContain(`tt("${cle}")`);
    }
    expect(WARN, "et pas le mot du cahier").not.toContain("Unterweisung");
  });
});
