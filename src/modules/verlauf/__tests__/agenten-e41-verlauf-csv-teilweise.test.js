// ============================================================
//  06.09.2026 · DÉCISION 41 (S18) — « EXPORT CSV DU VERLAUF FILTRÉ :
//  DÉCISION 27 ÉTENDUE — LE FICHIER PORTE "teilweise — N von M Einträgen"
//  QUAND UN FILTRE EST ACTIF. »
//
//  LE DÉFAUT, TEL QU'IL SE MESURE. L'écran filtre (domaine, personne,
//  période, recherche) et le bouton CSV sort le SOUS-ENSEMBLE affiché. Le
//  fichier s'appelait `Verlauf_<jour>.csv` et commençait par la même ligne
//  d'en-tête que le journal entier : trois lignes sur cent vingt se lisaient
//  comme « voilà tout ce que la maison a écrit ». C'est mot pour mot le
//  défaut que la décision 27 a fermé sur les quatre portes de la paie.
//
//  CE BANC RECOMPTE SUR LE TEXTE DU FICHIER, jamais sur la ligne de code qui
//  compose — c'est la leçon de la confirmation KONF2, qui a refusé de compter
//  « code lu » pour vert. Trois choses s'y recomptent :
//    ① sans filtre, le fichier ne bouge pas d'un OCTET ;
//    ② avec filtre, la mention est la PREMIÈRE ligne, et l'en-tête des dix
//       colonnes la suit intacte ;
//    ③ le NOM du fichier la porte aussi — parce que dans un dossier de
//       téléchargement, dans une pièce jointe, dans une liste, personne
//       n'ouvre le fichier avant de le transmettre.
//
//  ET « TEILWEISE » VEUT DIRE PARTIEL : un filtre qui ne retire rien ne fait
//  pas mentir le fichier dans l'autre sens. Même règle que
//  `lohn/logic.js#freigabeVermerk`, qui se tait quand personne n'est resté
//  dehors (décision 27).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { VERLAUF_CSV_KOPF, VERLAUF_TEILWEISE_MUSTER, teilweiseVermerk,
  verlaufCsvDateiname, verlaufCsvText } from "../csv.js";

/** Une entrée nue — le sol des bancs S18, préfixe P-KETTE. */
const eintrag = (ts, rest = {}) => ({ id: "id-" + ts + "-" + (rest.aktion || "x"), ts,
  domaene: "durchfuehrung", akteur: "Kevin Braun", rolle: "einsatzleiter", ...rest });

/** Les neuf premières colonnes, comme l'écran les rend. */
const spalten = (e) => [e.ts, e.domaene, e.aktion, e.akteur, e.rolle,
  e.vorher || "", e.nachher || "", e.grund || "", (e.ref && e.ref.baustelle) || ""];

const zeilen = (txt) => txt.split("\n");

const DREI = [
  eintrag("2026-09-10T09:00:00.000Z", { aktion: "schicht_bestaetigt" }),
  eintrag("2026-09-10T13:00:00.000Z", { aktion: "ist_akzeptiert", nachher: "akzeptiert" }),
  eintrag("2026-09-10T18:42:00.000Z", { aktion: "eintrag_richtiggestellt" }),
];

// ------------------------------------------------------------
//  ① SANS FILTRE — RIEN NE CHANGE, À L'OCTET PRÈS.
// ------------------------------------------------------------
describe("décision 41 ① le fichier complet est celui d'avant, octet pour octet", () => {
  it("aucun total passé : la PREMIÈRE ligne reste l'en-tête des dix colonnes", () => {
    const txt = verlaufCsvText(DREI, spalten);
    expect(zeilen(txt)[0]).toBe(VERLAUF_CSV_KOPF.map((k) => '"' + k + '"').join(";"));
    expect(zeilen(txt)).toHaveLength(4);
  });

  it("un total ÉGAL au nombre de lignes ne fabrique pas de mention", () => {
    const ohne = verlaufCsvText(DREI, spalten);
    const mit = verlaufCsvText(DREI, spalten, DREI.length);
    expect(mit, "un fichier complet s'est déclaré amputé").toBe(ohne);
  });

  it("le fichier VIDE reste une seule ligne — l'en-tête", () => {
    expect(zeilen(verlaufCsvText([], spalten, 0))).toHaveLength(1);
    expect(zeilen(verlaufCsvText([], spalten))).toHaveLength(1);
  });

  it("le NOM du fichier complet ne bouge pas d'une lettre", () => {
    expect(verlaufCsvDateiname("2026-09-06", 3, 3)).toBe("Verlauf_2026-09-06.csv");
    expect(verlaufCsvDateiname("2026-09-06", 0, 0)).toBe("Verlauf_2026-09-06.csv");
  });
});

// ------------------------------------------------------------
//  ② AVEC FILTRE — LA MENTION EN TÊTE DU FICHIER.
// ------------------------------------------------------------
describe("décision 41 ② un extrait dit qu'il est un extrait", () => {
  it("la PREMIÈRE ligne du fichier porte la mention, et l'en-tête la suit", () => {
    const z = zeilen(verlaufCsvText(DREI, spalten, 120));
    expect(z[0], "la mention n'est pas en tête du fichier")
      .toBe('"teilweise — 3 von 120 Einträgen"');
    expect(z[1], "l'en-tête des dix colonnes a bougé")
      .toBe(VERLAUF_CSV_KOPF.map((k) => '"' + k + '"').join(";"));
    expect(z).toHaveLength(5);
  });

  it("les dix colonnes et l'ordre du temps ne sont pas touchés par la mention", () => {
    const z = zeilen(verlaufCsvText(DREI, spalten, 120));
    expect(z[1].split('";"'), "l'en-tête a perdu une colonne").toHaveLength(10);
    for (const l of z.slice(2)) expect(l.split('";"')).toHaveLength(10);
    const acte = (l) => l.split(";")[2].replace(/^"|"$/g, "");
    expect(z.slice(2).map(acte))
      .toEqual(["schicht_bestaetigt", "ist_akzeptiert", "eintrag_richtiggestellt"]);
  });

  it("la mention est UNE cellule échappée — un tableur ne la coupe pas", () => {
    const z = zeilen(verlaufCsvText(DREI, spalten, 120));
    expect(z[0].startsWith('"') && z[0].endsWith('"')).toBe(true);
    expect(z[0].split(";"), "la mention déborde sur une seconde cellule").toHaveLength(1);
  });

  it("le compte N est celui des lignes RÉELLEMENT écrites, pas une promesse", () => {
    const z = zeilen(verlaufCsvText(DREI.slice(0, 2), spalten, 120));
    expect(z[0]).toBe('"teilweise — 2 von 120 Einträgen"');
    expect(z).toHaveLength(4);            // mention + en-tête + 2 lignes
  });
});

// ------------------------------------------------------------
//  ③ LA MENTION ELLE-MÊME — LE PATRON, LES DEUX NOMBRES, LA LANGUE.
// ------------------------------------------------------------
describe("décision 41 ③ la mention, mot pour mot", () => {
  it("le patron est la clef du dictionnaire, telle que la décision l'écrit", () => {
    expect(VERLAUF_TEILWEISE_MUSTER).toBe("teilweise — {n} von {m} Einträgen");
  });

  it("« teilweise » veut dire PARTIEL : rien retiré, rien dit", () => {
    expect(teilweiseVermerk(120, 120), "un fichier complet se déclare amputé").toBe("");
    expect(teilweiseVermerk(3, 120)).toBe("teilweise — 3 von 120 Einträgen");
  });

  it("un total inconnu ou absurde ne fabrique pas de phrase", () => {
    expect(teilweiseVermerk(3, null)).toBe("");
    expect(teilweiseVermerk(3, 0)).toBe("");
    expect(teilweiseVermerk(0, 0)).toBe("");
    expect(teilweiseVermerk(3, NaN)).toBe("");
  });

  it("le fichier sort en ALLEMAND, la phrase de l'écran passe par tt()", () => {
    // Une fausse traduction : elle prouve que la chaîne EST passée par tt().
    const ttFalsch = (s) => (s ? `[xx]${s}` : s);
    expect(teilweiseVermerk(3, 120)).toBe("teilweise — 3 von 120 Einträgen");
    expect(teilweiseVermerk(3, 120, ttFalsch)).toBe("[xx]teilweise — 3 von 120 Einträgen");
    // les DEUX nombres entrent APRÈS la traduction — une langue qui range le
    // total avant le compte garde son ordre à elle (décision 27, même règle).
    const umgekehrt = () => "{m} · {n}";
    expect(teilweiseVermerk(3, 120, umgekehrt)).toBe("120 · 3");
  });
});

// ------------------------------------------------------------
//  ④ LE NOM DU FICHIER — CE QUI SE LIT SANS OUVRIR.
// ------------------------------------------------------------
describe("décision 41 ④ le nom du fichier porte la mention", () => {
  it("l'extrait se nomme comme il est", () => {
    expect(verlaufCsvDateiname("2026-09-06", 3, 120))
      .toBe("Verlauf_2026-09-06_teilweise-3-von-120.csv");
  });

  it("le nom reste en ASCII — aucun tréma ne traverse un courriel", () => {
    const nom = verlaufCsvDateiname("2026-09-06", 3, 120);
    expect(nom, "un caractère hors [A-Za-z0-9_.-] est entré dans le nom")
      .toMatch(/^[\w.-]+\.csv$/);
    expect(nom).not.toMatch(/[äöüÄÖÜß —]/);
  });

  it("deux extraits différents du MÊME jour ne s'écrasent plus", () => {
    expect(verlaufCsvDateiname("2026-09-06", 3, 120))
      .not.toBe(verlaufCsvDateiname("2026-09-06", 7, 120));
  });

  it("un jour bancal ne fabrique pas de chemin — il est nettoyé comme ailleurs", () => {
    expect(verlaufCsvDateiname("2026/09/06", 3, 120))
      .toBe("Verlauf_2026-09-06_teilweise-3-von-120.csv");
  });
});

// ------------------------------------------------------------
//  ⑤ CE QUE L'ÉCRAN APPELLE VRAIMENT.
//     Une porte juste que l'écran n'appelle pas ne corrige rien — c'est
//     exactement ce que S18 a coûté (lecture de source, comme le banc ③ de
//     KONF2 : la vue ne montre ses données qu'après deux effets asynchrones).
// ------------------------------------------------------------
const VUE = readFileSync(new URL("../components/VerlaufView.jsx", import.meta.url), "utf8");
const CORPS = VUE.slice(VUE.indexOf("const csvExport"), VUE.indexOf("if (laedt)"));

describe("décision 41 ⑤ l'écran passe bien par ces deux portes", () => {
  it("le bouton CSV demande son nom de fichier à `csv.js`", () => {
    expect(VUE).toMatch(/import \{[^}]*verlaufCsvDateiname[^}]*\} from "\.\.\/csv\.js"/);
    expect(CORPS, "l'écran fabrique encore le nom du fichier lui-même")
      .not.toMatch(/`Verlauf_\$\{/);
    expect(CORPS).toContain("verlaufCsvDateiname(heuteIso(), gefiltert.length, quelle.length)");
  });

  it("le TOTAL passé au fichier est ce que l'écran tenait AVANT les filtres", () => {
    // `gefiltert` est le sous-ensemble, `quelle` le journal que l'écran tient
    // (avec l'archive si elle est dépliée) : les deux nombres de la décision.
    expect(CORPS).toContain("verlaufCsvText(gefiltert,");
    expect(CORPS).toMatch(/\],\s*quelle\.length\)\); downloadText\(datei\.name, datei\.inhalt, datei\.typ\);/);   // P100-03 (rev-verlauf) : le total reste le dernier argument ; le fichier part par csv.js#verlaufCsvDatei   // mod-verlauf 11.11 : le total reste le dernier argument de verlaufCsvText ; le téléchargement l'enveloppe du BOM (R34)
  });

  it("l'homme qui clique l'apprend aussi, dans SA langue", () => {
    expect(CORPS).toContain("teilweiseVermerk(gefiltert.length, quelle.length, tt)");
    expect(CORPS).toMatch(/toast\("✓ " \+ tt\("Verlauf exportiert"\)/);
  });
});
