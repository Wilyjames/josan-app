// ============================================================
//  LE BOUTON DE LA BAUSTELLENKONTROLLE EST A TOUT LE MONDE.
//
//  Wortlaut 250 (5), le propriétaire le 29.09 au soir : « 5) tout le monde ». La
//  reponse tranche une question numerotee de l assistant ; la clause l ecrit
//  en toutes lettres : « Le bouton de la Baustellenkontrolle est ouvert a
//  TOUT LE MONDE (tous les profils). »
//
//  POURQUOI UN BANC DE SOURCE, ET PAS UN BANC DE MATRICE. Il n y a rien a
//  mesurer dans la matrice des droits : ouvrir la Baustellenkontrolle n est
//  PAS un domaine (`SCHREIB_BEREICHE` n en porte aucun de ce nom), donc
//  aucune porte ne la juge et il n y a aucun droit a retirer. Ce qui peut
//  revenir, en revanche, c est un `disabled` de plus sur le bouton : la
//  prochaine main qui passe ecrit `disabled={!darfSchreiben}` par reflexe, et
//  la moitie de la maison perd le geste sans qu un seul refus soit dit. Ce
//  banc lit les TROIS boutons a la source et n accepte pour condition que la
//  cle du chantier.
//
//  LES TROIS ENDROITS OU LE GESTE VIT. La Schicht du plan (region de la
//  planification), le Baustellen-Postfach et l Akte. Les trois ouvrent le
//  meme ecran par `phaseCOeffnen`.
//
//  ET LE REFUS GARDE SON MOTIF (S38). Le seul refus qui reste est materiel :
//  sans cle de chantier, l ecran ne sait pas de quel dossier il parle. Il le
//  DIT, avant le clic, dans son `title`.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { SCHREIB_BEREICHE, ALLE_PROFILE } from "../lib/roles.js";

/** La racine se déduit de CE fichier : le dossier d où on lance le banc
 *  n est pas une preuve, et il change d une machine à l autre. */
const WURZEL = join(dirname(fileURLToPath(import.meta.url)), "..", "..");

/** Les trois hotes du geste, par leur fichier. */
const HOTES = [
  ["la Schicht du plan", "src/modules/einsatzsteuerung/components/SchichtDetail.jsx"],
  ["le Baustellen-Postfach", "src/modules/dateien/components/BaustellenPostfach.jsx"],
  ["l Akte", "src/modules/projekte/components/AkteAnsicht.jsx"],
];

/** Les mots par lesquels un droit entre dans du JSX, dans cette maison. */
const RECHT = /\bdarf[A-Z]?\w*|\bkann[A-Z]\w*|\bschreibRechte\b|\bdrole\b|\bnurLesen\b|\bprofil\b/;

const quelle = (p) => readFileSync(join(WURZEL, ...p.split("/")), "utf8");

/** Le `<button …>…</button>` ENTIER qui porte l ouverture de la Kontrolle.
 *  Trouve par son `onClick`, puis borne par son propre element : lire la
 *  ligne seule laisserait passer un `disabled` pose deux lignes plus haut. */
function knopfDerKontrolle(src) {
  const i = src.indexOf("PHASEC_SCHIRME.KONTROLLE");
  if (i < 0) return null;
  const a = src.lastIndexOf("<button", i);
  const b = src.indexOf("</button>", i);
  if (a < 0 || b < 0) return null;
  return src.slice(a, b + "</button>".length);
}

describe("Wortlaut 250 (5) — le bouton de la Baustellenkontrolle est ouvert a tous les profils", () => {
  it("ouvrir la Kontrolle n est PAS un domaine : il n y a aucun droit a retirer", () => {
    // Le temoin de ce cas est l existence meme de la matrice : elle porte des
    // domaines (donc le banc lit bien quelque chose), et aucun ne nomme la
    // Kontrolle. `null` ne serait pas une preuve.
    const noms = Object.keys(SCHREIB_BEREICHE);
    expect(noms.length, "la matrice est bien lue").toBeGreaterThan(30);
    expect(noms.filter((n) => /kontroll/i.test(n)), "aucun domaine de la Kontrolle").toEqual([]);
    // Et la maison compte bien QUINZE profils : « tout le monde » en a un
    // nombre, il n est pas une figure de style. Quatorze jusqu au 01.10.2026 ;
    // le quinzieme est le Qualitatsmanagement, cree par le propriétaire (Wortlaut 286).
    // Ce compte se releve quand la maison change, et il ne se relache pas en
    // `toBeGreaterThan` : un nombre tenu est ce qui fait remarquer un profil
    // ajoute par megarde.
    expect(ALLE_PROFILE.length).toBe(15);
    expect(ALLE_PROFILE, "le quinzieme est nomme").toContain("qm");
  });

  for (const [wo, datei] of HOTES) {
    it(`${wo} : le bouton existe, et sa SEULE condition est la cle du chantier`, () => {
      const src = quelle(datei);
      const k = knopfDerKontrolle(src);
      expect(k, `${datei} porte le geste`).toBeTruthy();
      expect(k, "le bouton dit ce qu il ouvre").toContain("Kontrolle vorbereiten");
      // Aucun mot de droit dans le bouton : ni dans `disabled`, ni dans un
      // rendu conditionnel colle a lui, ni dans son titre.
      const gefunden = k.match(RECHT);
      expect(gefunden && gefunden[0], `${datei} : le bouton ne juge aucun droit`).toBeFalsy();
      // Un `disabled`, s il y en a un, ne parle que de la cle du chantier.
      const d = /disabled=\{([^}]*)\}/.exec(k);
      if (d) expect(d[1], `${datei} : la condition du grisage`).toMatch(/key|kasten|baustelle/i);
    });

    it(`${wo} : le refus qui reste dit son motif AVANT le clic (S38)`, () => {
      const k = knopfDerKontrolle(quelle(datei));
      expect(k, "le bouton porte un titre").toMatch(/title=\{/);
      const d = /disabled=\{([^}]*)\}/.exec(k);
      if (!d) return; // Un bouton jamais grise n a pas de motif a porter.
      // Grise, il dit pourquoi : les deux branches du titre existent.
      expect(k, "le titre a une branche pour le refus").toMatch(/title=\{[^}]*\?[^}]*:/);
      expect(k, "et elle nomme la Baustelle manquante").toMatch(/Ohne Baustelle/);
    });
  }

  it("TEMOIN POSITIF — la meme lecture VOIT un droit quand on en pose un", () => {
    // Sans ce temoin, les cas ci-dessus passeraient aussi si la recherche ne
    // trouvait jamais rien : une lecture aveugle est verte partout (n°450).
    const src = quelle(HOTES[0][1]);
    const k = knopfDerKontrolle(src);
    const gebremst = k.replace("<button", "<button disabled={!darfSchreiben}");
    expect(gebremst.match(RECHT) && gebremst.match(RECHT)[0], "la lecture voit le droit pose")
      .toBe("darfSchreiben");
    // …et elle voit aussi la forme la plus courante du defaut, le rendu
    // conditionnel qui fait disparaitre le bouton.
    expect("{kannSchreiben && <button>Kontrolle vorbereiten</button>}".match(RECHT)[0])
      .toBe("kannSchreiben");
  });

  it("TEMOIN NEGATIF — un fichier sans le geste ne rend pas un bouton par hasard", () => {
    expect(knopfDerKontrolle("const x = 1;")).toBeNull();
  });
});
