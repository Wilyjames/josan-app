// ------------------------------------------------------------------------
//  DÉFAUT n°271 — « le banc mentait sous charge »
//
//  Le constat (quatre courses, 17→19.08) : la suite complète rougissait à
//  chaque fois, sur un jeu de fichiers DIFFÉRENT. 4ᵉ course, la décisive :
//  11 rouges sur 8148, dont DIX « Test timed out in 5000ms » mesurés entre
//  5.3 s et 6.3 s — tous à quelques centaines de ms de la ligne.
//
//  La cause n'était pas dans les bancs : `vite.config.js` n'avait AUCUNE
//  section `test`. Toute la suite courait donc sur le `testTimeout` de 5 s
//  par défaut — une valeur pensée pour un test unitaire, pas pour une suite
//  dont la même course annonce « import 1860.74s » contre 177 s de tests.
//  Le seuil était global, la victime tirée au sort : d'où l'illusion d'une
//  flakiness par fichier.
//
//  Ce banc garde la réparation aux DEUX bouts.
// ------------------------------------------------------------------------
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const lire = (f) => readFileSync(new URL("../../" + f, import.meta.url), "utf8");

//  Le pire cas jamais mesuré sur cette suite est n163 à 12 815 ms (course du
//  tick n270). Toute échéance déclarée doit rester AU-DESSUS de ce plafond,
//  sinon elle rejoue le défaut sous un autre chiffre.
const PIRE_CAS_MESURE_MS = 12815;

// ------------------------------------------------------------------
//  ÉTAGE 1 — UNIT : la suite déclare ses propres échéances.
// ------------------------------------------------------------------
describe("n°271 · UNIT — la suite ne subit plus une échéance qu'elle n'a pas choisie", () => {
  const config = lire("vite.config.js");

  it("① `vite.config.js` porte une section `test` — c'est elle qui manquait", () => {
    expect(config, "aucune section test : la suite retombe sur les 5 s par défaut")
      .toMatch(/\btest\s*:\s*\{/);
  });

  it("② `testTimeout` et `hookTimeout` sont posés, et au-dessus du pire cas mesuré", () => {
    for (const cle of ["testTimeout", "hookTimeout"]) {
      const m = config.match(new RegExp(cle + "\\s*:\\s*(\\d+)"));
      expect(m, `${cle} n'est pas déclaré`).not.toBeNull();
      expect(Number(m[1]), `${cle} retombe sous le pire cas mesuré (${PIRE_CAS_MESURE_MS} ms)`)
        .toBeGreaterThan(PIRE_CAS_MESURE_MS);
    }
  });

  it("③ le défaut par défaut de vitest — 5 s — n'est plus ce qui décide", () => {
    const m = config.match(/testTimeout\s*:\s*(\d+)/);
    expect(Number(m[1])).not.toBe(5000);
  });
});

// ------------------------------------------------------------------
//  ÉTAGE 2 — KETTE : l'échéance déclarée en amont doit couvrir la dépense
//  réellement engagée en aval. Deux sens, deux bouts.
//
//  Sens 1 (config -> bancs) : les victimes existent toujours et engagent
//    toujours la dépense qui les a fait tomber — le garde reste utile.
//  Sens 2 (banc -> sa propre échéance) : un banc qui porte une attente
//    BORNÉE par-dessus un import à froid doit borner cette attente lui-même,
//    car `testTimeout` ne la couvre pas — `vi.waitFor` a son propre délai.
// ------------------------------------------------------------------
describe("n°271 · KETTE — l'échéance d'amont couvre la dépense d'aval", () => {
  //  Les six bancs d'analyse statique tombés le 19.08 : ils lisent l'arbre
  //  des sources, et c'est légitime — c'est leur métier.
  const SCANNERS = [
    "src/components/__tests__/n124-keine-systemfenster.test.js",
    "src/__tests__/n171-belegt-war-kein-gesamt.test.js",
    "src/__tests__/n173-durchgehend-mit-einem-loch.test.js",
    "src/__tests__/design.schrift-einheitlich.test.js",
    "src/__tests__/interaktion.backup-portee.test.js",
    "src/__tests__/interaktion.cloche-tous-profils.test.js",
  ];

  it("④ les six victimes lisent bien l'arbre des sources — la dépense est réelle", () => {
    for (const f of SCANNERS)
      expect(lire(f), `${f} : plus aucune lecture de l'arbre — le garde perdrait son objet`)
        .toMatch(/readFileSync|readdirSync/);
  });

  it("⑤ `interaktion.kollision-cas` transforme un graphe de modules PAR onglet", () => {
    //  C'est ce qui explique que seuls les cas à 5 et 8 onglets tombaient,
    //  jamais ceux à 2 : le coût suit le nombre d'onglets.
    expect(lire("src/__tests__/interaktion.kollision-cas.test.js"))
      .toMatch(/import\(\s*["'`]\.\.\/lib\/storage\.js\?kollision=/);
  });

  it("⑥ `n170` importe bien à froid, horloge feinte posée — le symptôme était un avortement", () => {
    //  « setSystemTime sans effet » n'était pas un démenti de l'horloge :
    //  le test était tué en plein vol pendant ses imports.
    const src = lire("src/__tests__/n170-der-kalender-war-ein-heimlicher-eingang.test.js");
    expect(src).toMatch(/vi\.useFakeTimers\(\)/);
    expect(src).toMatch(/await import\(/);
  });

  it("⑦ l'attente bornée de `planung` porte SON délai — `testTimeout` ne la couvre pas", () => {
    const src = lire("src/data/__tests__/planung.test.js");
    //  Toute attente bornée de ce banc doit nommer son délai : le chemin
    //  d'échec passe par `sb()`, donc par un import() à froid du client
    //  Supabase, qui dépasse à lui seul la seconde par défaut.
    const attentes = [...src.matchAll(/vi\.waitFor\(/g)];
    expect(attentes.length, "plus aucune attente bornée : le garde perdrait son objet")
      .toBeGreaterThan(0);
    for (const m of attentes) {
      const suite = src.slice(m.index, m.index + 600);
      expect(suite, "un vi.waitFor sans délai explicite retombe sur les 1000 ms par défaut")
        .toMatch(/timeout\s*:\s*\d+/);
    }
  });

  it("⑧ et ce délai reste au-dessus du pire cas mesuré", () => {
    const src = lire("src/data/__tests__/planung.test.js");
    for (const m of src.matchAll(/vi\.waitFor\([\s\S]{0,600}?timeout\s*:\s*(\d+)/g))
      expect(Number(m[1]), "délai trop court : le défaut reviendrait sous un autre chiffre")
        .toBeGreaterThan(PIRE_CAS_MESURE_MS);
  });
});
