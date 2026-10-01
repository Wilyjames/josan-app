// ============================================================
//  QM1 · LE MASQUE DU MÉDICAL — CE QU'IL CACHE, CE QU'IL GARDE.
//
//  CE QUE CE BANC MESURE, ET POURQUOI CHAQUE POINT.
//
//   ① LE MASQUE GARDE LA DATE. C'est tout l'objet : sans la date, le
//      Qualitätsmanagement signalerait un prérequis ouvert qu'il ne peut pas
//      situer dans le temps, et l'exemple de son Aufgabe 2 est justement « le
//      justificatif expire le 6 octobre ».
//
//   ② LE MASQUE CACHE LE NOM DE LA VISITE, et il retire aussi l'identifiant du
//      document : un masque qui laisse la clé sous le paillasson n'est pas un
//      masque, puisque l'identifiant permet d'aller chercher le nom ailleurs.
//
//   ③ UNE CATÉGORIE INCONNUE EST MASQUÉE, pas laissée en clair. La leçon de la
//      fiche condamnée par une catégorie inconnue vaut ici dans l'autre sens :
//      se tromper coûte une donnée de santé, pas un affichage.
//
//   ④ SANS MASQUE, RIEN NE CHANGE. Les profils qui tiennent le dossier du
//      personnel ne doivent voir aucune différence, et le motif revient
//      IDENTIQUE, pas une copie remaniée.
//
//   ⑤ UNE PIÈCE NON MÉDICALE N'EST JAMAIS MASQUÉE, même sous masque : cacher
//      un Führerschein n'aurait aucun fondement et ferait perdre un fait utile.
//
//   ⑥ LA LISTE DES PROFILS MASQUÉS EST UNE DONNÉE, et elle ne nomme que le
//      Qualitätsmanagement (Wortlaut 286, réponse 9). Personne ne s'y ajoute
//      par déduction.
//
//   ⑦ LES TÉMOINS POSITIFS pour chaque garde.
//
//  CONTRE-ESSAI : ① tombe si le masque emporte la date ; ② tombe s'il laisse
//  `dokumentId` ; ③ tombe si une catégorie inconnue passe en clair ; ④ tombe si
//  le motif revient recopié au lieu d'identique.
// ============================================================
import { describe, it, expect } from "vitest";
import { maPlanbar, istMedizinisch } from "../logic.js";
import {
  grundKategorie, grundMaskiert, sperrGruendeMaskiert, maskeFuer,
  MEDIZIN_MASKE_TEXT, MEDIZIN_MASKE_HINWEIS, MEDIZIN_MASKE_FUER,
} from "../medizinmaske.js";

const JETZT = new Date("2026-10-01T09:00:00");

const T_MED = { id: "p-qm-t-med", name: "Bahnarzt-Untersuchung", kategorie: "medizinisch", pflicht: true };
const T_SCHEIN = { id: "p-qm-t-schein", name: "BÜP-Ausweis", kategorie: "schein", pflicht: true };
const T_RAETSEL = { id: "p-qm-t-raetsel", name: "Unbekannte Art", kategorie: "gibtsnicht", pflicht: true };
const TYPEN = [T_MED, T_SCHEIN, T_RAETSEL];

const dok = (typId, ablaufAm) => ({
  id: `p-qm-d-${typId}`, mitarbeiterId: "p-qm-ma", typId, ablaufAm,
  pruefung: { status: "geprueft" },
});
const DOKUMENTE = [
  dok(T_MED.id, "2026-09-01"),      // périmée : elle bloque
  dok(T_SCHEIN.id, "2026-09-02"),   // périmée aussi
  dok(T_RAETSEL.id, "2026-09-03"),  // périmée, catégorie inconnue
];

/** Les motifs réels, tels que `maPlanbar` les rend. */
const gruende = () => maPlanbar(DOKUMENTE, TYPEN, ["100"], JETZT, null).gruende;
const quelle = { maDokumente: DOKUMENTE, dokumentTypen: TYPEN };
const von = (g, nom) => g.find((x) => x.typName === nom);

describe("QM1 · le sol dit bien ce qu'il doit dire", () => {
  it("les trois pièces périmées bloquent, et chaque motif nomme son type et sa date", () => {
    const g = gruende();
    expect(g).toHaveLength(3);
    for (const x of g) {
      expect(x.typName, "le type est nommé").toBeTruthy();
      expect(x.ablaufAm, "et la date de péremption aussi").toBeTruthy();
    }
    expect(von(g, "Bahnarzt-Untersuchung"), "la visite médicale est nommée EN CLAIR").toBeTruthy();
  });

  it("la catégorie se résout par le document puis par son type", () => {
    const g = gruende();
    expect(grundKategorie(von(g, "Bahnarzt-Untersuchung"), quelle)).toBe("medizinisch");
    expect(grundKategorie(von(g, "BÜP-Ausweis"), quelle)).toBe("schein");
    expect(istMedizinisch("medizinisch")).toBe(true);
  });

  it("sans les sources, la catégorie n'est pas devinée : elle rend null", () => {
    const g = gruende();
    expect(grundKategorie(von(g, "BÜP-Ausweis"), {})).toBe(null);
    expect(grundKategorie(von(g, "BÜP-Ausweis"), { maDokumente: DOKUMENTE })).toBe(null);
    expect(grundKategorie(null, quelle)).toBe(null);
  });
});

describe("QM1 ① et ② le masque garde la date et cache le nom", () => {
  it("la visite médicale perd son nom, garde sa date, et dit qu'elle est masquée", () => {
    const m = grundMaskiert(von(gruende(), "Bahnarzt-Untersuchung"), { maskieren: true, ...quelle });
    expect(m.typName).toBe(MEDIZIN_MASKE_TEXT);
    expect(m.typName, "le nom de la visite ne passe pas").not.toContain("Bahnarzt");
    expect(m.ablaufAm, "LA DATE RESTE : c'est tout l'objet du masque").toBe("2026-09-01");
    expect(m.maskiert).toBe(true);
    expect(m.hinweis).toBe(MEDIZIN_MASKE_HINWEIS);
  });

  it("et l'identifiant du document part avec le nom", () => {
    const avant = von(gruende(), "Bahnarzt-Untersuchung");
    expect(avant.dokumentId, "il existait avant le masque").toBeTruthy();
    const m = grundMaskiert(avant, { maskieren: true, ...quelle });
    expect("dokumentId" in m, "un masque qui laisse la clé n'est pas un masque").toBe(false);
  });

  it("les fonctions fermées restent : elles ne disent rien de la santé", () => {
    const avant = von(gruende(), "Bahnarzt-Untersuchung");
    const m = grundMaskiert(avant, { maskieren: true, ...quelle });
    expect(m.funktionen).toEqual(avant.funktionen);
  });
});

describe("QM1 ③ une catégorie inconnue est masquée", () => {
  it("elle ne passe pas en clair, parce que se tromper coûte une donnée de santé", () => {
    const m = grundMaskiert(von(gruende(), "Unbekannte Art"), { maskieren: true, ...quelle });
    expect(m.typName).toBe(MEDIZIN_MASKE_TEXT);
    expect(m.maskiert).toBe(true);
  });

  it("et un motif dont la chaîne ne peut pas être suivie est masqué aussi", () => {
    const m = grundMaskiert(von(gruende(), "BÜP-Ausweis"), { maskieren: true });
    expect(m.typName, "sans les sources, on masque au lieu de supposer").toBe(MEDIZIN_MASKE_TEXT);
  });
});

describe("QM1 ④ et ⑤ sans masque rien ne change, et un Schein n'est jamais masqué", () => {
  it("sans masque, le motif revient IDENTIQUE et non recopié", () => {
    const g = gruende();
    const x = von(g, "Bahnarzt-Untersuchung");
    expect(grundMaskiert(x, { maskieren: false, ...quelle }), "le même objet").toBe(x);
    expect(grundMaskiert(x, quelle)).toBe(x);
  });

  it("témoin positif : sous masque, une pièce non médicale garde son nom", () => {
    const m = grundMaskiert(von(gruende(), "BÜP-Ausweis"), { maskieren: true, ...quelle });
    expect(m.typName, "cacher un BÜP n'aurait aucun fondement").toBe("BÜP-Ausweis");
    expect(m.maskiert).toBeUndefined();
    expect(m.ablaufAm).toBe("2026-09-02");
  });

  it("la liste entière se masque d'un geste, et garde son ordre", () => {
    const g = gruende();
    const l = sperrGruendeMaskiert(g, { maskieren: true, ...quelle });
    expect(l).toHaveLength(g.length);
    expect(l.map((x) => x.typName))
      .toEqual([MEDIZIN_MASKE_TEXT, "BÜP-Ausweis", MEDIZIN_MASKE_TEXT]);
  });

  it("une entrée qui n'est pas une liste rend null, et non une liste vide", () => {
    for (const v of [null, undefined, "x", {}]) {
      expect(sperrGruendeMaskiert(v, { maskieren: true }), JSON.stringify(v)).toBe(null);
    }
    expect(sperrGruendeMaskiert([], { maskieren: true }), "aucun motif est un fait").toEqual([]);
  });
});

describe("QM1 ⑥ la liste des profils masqués est une donnée", () => {
  it("elle ne nomme que le Qualitätsmanagement", () => {
    expect(MEDIZIN_MASKE_FUER).toEqual(["qm"]);
    expect(maskeFuer("qm")).toBe(true);
  });

  it("et personne d'autre, pas même par héritage d'Object", () => {
    for (const d of ["verwaltung", "chefin", "master", "teamleiter", "", null, "toString"]) {
      expect(maskeFuer(d), String(d)).toBe(false);
    }
  });

  it("le mot du masque est traduisible : aucun chiffre dedans", () => {
    expect(MEDIZIN_MASKE_TEXT).not.toMatch(/\d/);
    expect(MEDIZIN_MASKE_HINWEIS).not.toMatch(/\d/);
  });
});
