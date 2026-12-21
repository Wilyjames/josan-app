// ============================================================
//  JOSAN-P0-003 — LA SURFACE RÉELLE D'UN REPOSITORY (06.08.2026).
//
//  Le 06.08 au matin, JOSAN-P0-002 corrigeait la LECTURE des Vorschüsse. Le
//  bouton qui les DÉDUIT, lui, n'a jamais été actionné — et il levait
//  `sonstigeAntraegeRepository.vorschussAbziehen is not a function` à chaque
//  clic. `kv.vorschussAbziehen` existait bien ; c'est la délégation exportée
//  qui l'oubliait, et `seriellesRepository` ne réexpose que les clés de
//  l'objet qu'on lui passe. La coupe du n°115 était donc inapplicable : le
//  Vorschuss ressortait « à déduire » tous les mois, indéfiniment.
//
//  CE QUI A LAISSÉ PASSER LE DÉFAUT, c'est mon propre banc d'essai.
//  `interaktion.repository-methodes.test.js` cherche `^\s*async\s+(\w+)\s*\(`
//  sur le TEXTE ENTIER du fichier. Il trouvait donc le `async vorschussAbziehen(`
//  de l'objet INTERNE `kv` et concluait que la méthode était exposée. Son
//  commentaire disait même l'hypothèse fausse : « seriellesRepository réexpose
//  les clés de l'objet brut, toutes couvertes par les passes ci-dessus ».
//
//  La leçon est celle de toute la session, retournée contre moi : un outil de
//  mesure qui regarde à côté fabrique une certitude, pas une preuve.
//
//  Ce test-ci ne lit plus le texte. Il IMPORTE les modules et interroge les
//  objets réellement exportés. C'est la seule mesure qu'aucune réécriture
//  interne ne peut tromper.
// ============================================================
import { describe, it, expect } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const fs = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import path from "node:path";
import process from "node:process";

import { sonstigeAntraegeRepository } from "../modules/antraege/repository.js";
import { materialRepository } from "../modules/material/repository.js";
import { fuhrparkRepository } from "../modules/fuhrpark/repository.js";
import { verwaltungRepository } from "../modules/verwaltung/repository.js";
import { fahrgemeinschaftRepository } from "../modules/fahrgemeinschaft/repository.js";
import { unterkunftRepository } from "../modules/unterkunft/repository.js";
import { koordinationRepository } from "../modules/koordination/repository.js";
import { notationRepository } from "../modules/notation/repository.js";

/** Les repositories qu'on peut importer sans monter React. Le nom sert à
 *  retrouver les appels `<nom>.methode(` dans les écrans. */
const REPOSITORIES = {
  sonstigeAntraegeRepository,
  materialRepository,
  fuhrparkRepository,
  verwaltungRepository,
  fahrgemeinschaftRepository,
  unterkunftRepository,
  koordinationRepository,
  notationRepository,
};

const RACINE = path.resolve(process.cwd(), "src");
function fichiers(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return e.name === "__tests__" ? [] : fichiers(p);
    return /\.jsx?$/.test(e.name) ? [p] : [];
  });
}
const SOURCES = fichiers(RACINE).map((f) => ({
  chemin: path.relative(RACINE, f).replace(/\\/g, "/"),
  texte: fs.readFileSync(f, "utf8"),
}));

describe("chaque méthode appelée existe VRAIMENT sur l'objet exporté", () => {
  it("le banc trouve bien des appels à surveiller", () => {
    const n = SOURCES.reduce((s, { texte }) => s
      + [...texte.matchAll(/(\w+Repository)\.(\w+)\s*\(/g)].length, 0);
    expect(n, "sans appels, ce test ne prouverait rien").toBeGreaterThan(50);
  });

  it("aucun appel ne tombe dans le vide", () => {
    const fantomes = [];
    for (const { chemin, texte } of SOURCES) {
      for (const m of texte.matchAll(/(\w+Repository)\.(\w+)\s*\(/g)) {
        const [, repo, methode] = m;
        const cible = REPOSITORIES[repo];
        if (!cible) continue;                       // repository non importé ici
        if (typeof cible[methode] !== "function")
          fantomes.push(`${repo}.${methode}() — appelé par ${chemin}`);
      }
    }
    expect([...new Set(fantomes)],
      "une méthode absente de l'objet exporté lève « is not a function » AU CLIC, "
      + "pas au chargement : rien ne la signale avant l'utilisateur").toEqual([]);
  });
});

describe("le cas qui a mordu : la coupe du 15 (n°115)", () => {
  it("vorschussAbziehen est sur l'objet exporté, pas seulement dans le fichier", () => {
    expect(typeof sonstigeAntraegeRepository.vorschussAbziehen,
      "c'était `undefined` — le bouton levait à chaque clic").toBe("function");
  });

  it("et les quatre autres écritures du même magasin aussi", () => {
    for (const m of ["antragStellen", "antragBearbeiten", "antragLoeschen", "checkinBuchen"])
      expect(typeof sonstigeAntraegeRepository[m], m).toBe("function");
  });
});

describe("la règle générale, pour que cela ne se reproduise pas", () => {
  it("toute méthode écrite dans un objet `kv` interne est soit déléguée, soit inutile", () => {
    // On lit le fichier UNIQUEMENT pour lister les candidats ; le verdict, lui,
    // vient de l'objet importé. Le texte propose, l'import dispose.
    const src = SOURCES.find((x) => x.chemin === "modules/antraege/repository.js");
    const dansKv = [...src.texte.matchAll(/^\s{2}async\s+(\w+)\s*\(/gm)].map((m) => m[1]);
    const oubliees = dansKv.filter((n) => typeof sonstigeAntraegeRepository[n] !== "function");
    expect(oubliees,
      "écrite mais jamais exposée : du code mort qui se croit vivant").toEqual([]);
  });
});
