// ============================================================
//  ON N'APPELLE QUE DES MÉTHODES QUI EXISTENT (06.08.2026).
//
//  Défaut trouvé au navigateur (JOSAN-P0-002, clauses n°114/115) :
//  `LohnabzuegeTab.jsx` appelait `sonstigeAntraegeRepository.liste()`.
//  Cette méthode n'a jamais existé — le repository expose `uebersicht()`.
//
//  Pourquoi personne ne l'a vu : l'appel levait, `useQuery` avalait l'erreur,
//  et l'écran lisait `(((vq.data || {}).antraege) || [])`. Le `|| {}` changeait
//  un échec dur en LISTE VIDE. Le Lohn-Manager voyait donc « VORSCHÜSSE (0) —
//  Keine Vorschuss-Anträge », ce qui ressemble à « rien à traiter » et se lit
//  comme une information, pas comme une panne.
//
//  Conséquence métier : aucun Vorschuss n'était jamais visible chez le Lohn,
//  donc la coupe au salaire du 15 (n°115) ne pouvait jamais être faite.
//
//  Ce test lit les sources et vérifie que chaque `xxxRepository.methode()`
//  appelée existe bien sur le repository correspondant. Une méthode renommée
//  ou mal orthographiée devient une erreur de test, pas une liste vide.
// ============================================================
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const fs = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import path from "node:path";
import process from "node:process";
import { describe, expect, it } from "vitest";

const SRC = path.resolve(process.cwd(), "src");

function fichiers(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return e.name === "__tests__" ? [] : fichiers(p);
    return /\.jsx?$/.test(e.name) ? [p] : [];
  });
}

const TOUS = fichiers(SRC).map((f) => ({ f, s: fs.readFileSync(f, "utf8") }));

/** 01.10.2026 — LE BANC RELISAIT TOUTE LA MAISON À CHAQUE APPEL. La recherche
 *  du fichier qui définit un repository parcourt toutes les sources (dont les
 *  3,8 Mo de `i18n.auto.js`), et elle était refaite pour CHACUN des appels
 *  trouvés : des milliers de passes pour quelques dizaines de repositories. Le
 *  banc tournait à 27 s sur la tête, à trois secondes de sa limite, et la
 *  moindre charge le faisait échouer au hasard. Le résultat se garde donc par
 *  repository : même réponse, calculée une fois. Rien de ce qui est vérifié
 *  ne change. */
const DECLAREES = new Map();
function methodesDeclarees(nomRepo) {
  if (!DECLAREES.has(nomRepo)) DECLAREES.set(nomRepo, methodesDeclareesLues(nomRepo));
  return DECLAREES.get(nomRepo);
}

/** Méthodes déclarées sur un repository : `async nom(` dans le fichier qui le
 *  définit, plus les délégations `async nom(...)` du backend tables. */
function methodesDeclareesLues(nomRepo) {
  const def = TOUS.find(({ s }) => new RegExp(`export const ${nomRepo}\\s*=`).test(s));
  if (!def) return null;
  return methodenAusQuelle(def.s, nomRepo);
}

/** La lecture elle-même, sur une source donnée : pure, pour qu un mutant puisse la rejouer. */
function methodenAusQuelle(src, nomRepo) {
  const def = { s: src };
  const noms = new Set();
  for (const m of def.s.matchAll(/^\s*async\s+(\w+)\s*\(/gm)) noms.add(m[1]);
  // 15.11.2026 (gel 41, M4 jvsx, au 42) — LA MÉTHODE SUR LA LIGNE D OUVERTURE. GF-21 (ee0ba7a072) pose
  // `const _koordinationRepositoryRoh = {   async faktenGesehen(a) { … },` : la méthode suit `= {` sur la
  // MÊME ligne, et la passe ancrée en début de ligne ne la voyait pas (fantôme à tort ; le même défaut que
  // g8 methodenVonObjekt, corrigé par kopfRest). Seul le premier membre après `= {` est lu, sync ou async.
  for (const m of def.s.matchAll(/=\s*\{\s*(?:async\s+)?(\w+)\s*\([^()]*\)\s*\{/g))
    if (!["if", "for", "while", "switch", "catch", "function", "return"].includes(m[1])) noms.add(m[1]);
  for (const m of def.s.matchAll(/\}\s*,\s*(?:\/\*(?:(?!\*\/)[\s\S])*\*\/\s*)?async\s+(\w+)\s*\(/g)) noms.add(m[1]);   // M9 (01.12) : la méthode async qui suit `},` (et sa doc /** … */) sur la MÊME ligne — af0bb2a3a2 pose `}, /** L3 v2 (C12) … */ async bezahltSetzen({…})` dans ln/rechnungRepository.js l.408 ; fantôme à tort (hier : seule la passe ancrée en début de ligne)
  for (const m of def.s.matchAll(/^\s*(\w+)\s*:\s*async\s*\(/gm)) noms.add(m[1]);
  for (const m of def.s.matchAll(/^\s*(\w+)\s*:\s*\(/gm)) noms.add(m[1]);
  // PROPRIÉTÉS ABRÉGÉES. Un repository peut exposer une fonction importée
  // d'ailleurs par simple `{ …, verlaufListe, … }` — c'est le cas de
  // lnManagementRepository. Sans cette passe, le test criait au fantôme sur une
  // méthode parfaitement valable : l'outil se trompait, pas le code.
  // Une ligne faite UNIQUEMENT d'identifiants séparés par des virgules —
  // `logEreignis, verlaufListe,` — en déclare autant qu'elle en porte.
  for (const m of def.s.matchAll(/^\s*((?:\w+\s*,\s*)+)(?:\/\/.*)?$/gm))
    for (const nom of m[1].split(",")) { const n = nom.trim(); if (n) noms.add(n); }
  // 05.11.2026 (AUD-D14-005) — une porte AJOUTÉE après coup en fin de fichier,
  // `projekteRepository.nachtragAendern = mitWache(…)` : elle existe bel et bien.
  for (const m of def.s.matchAll(new RegExp(`^${nomRepo}\\.(\\w+)\\s*=`, "gm"))) noms.add(m[1]);
  // `seriellesRepository(KEY, objetBrut)` réexpose les clés de l'objet brut,
  // toutes couvertes par les passes ci-dessus.
  //
  // 06.09.2026 — LA MÉTHODE ABRÉGÉE **SYNCHRONE** ÉTAIT UN ANGLE MORT.
  // Les quatre passes ci-dessus lisent `async nom(`, `nom: async (`, `nom: (`
  // et les lignes d'identifiants. Aucune ne lit `nom(a, b) {` — la forme d'une
  // méthode qui doit rester SYNCHRONE. `planungRepository.vormerkenWeek` en
  // est une, et elle est synchrone À DESSEIN : c'est le dernier souffle de la
  // page, où une écriture différée n'atterrit jamais. Le banc criait donc au
  // fantôme sur une méthode parfaitement valable — l'outil se trompait, pas le
  // code, exactement comme pour les propriétés abrégées juste au-dessus.
  //
  // Ce n'est pas un assouplissement, c'est le contraire : jusqu'ici TOUTE
  // méthode synchrone abrégée était hors du périmètre, donc une faute de
  // frappe sur l'une d'elles passait sans un mot. Elles y entrent. Les
  // mots-clés du langage sont écartés nommément : `if (…) {` a la même forme
  // qu'une méthode et n'en est pas une.
  const MOTS_CLES = new Set(["if", "for", "while", "switch", "catch", "function",
    "return", "do", "else", "try", "with"]);
  for (const m of def.s.matchAll(/^\s*(\w+)\s*\([^()]*\)\s*\{/gm))
    if (!MOTS_CLES.has(m[1])) noms.add(m[1]);
  return noms;
}

describe("aucune méthode de repository n'est appelée dans le vide", () => {
  // Tous les appels `<qqch>Repository.methode(` du code applicatif.
  const appels = [];
  for (const { f, s } of TOUS)
    for (const m of s.matchAll(/\b(\w*[Rr]epository)\.(\w+)\s*\(/g))
      appels.push({ fichier: path.relative(SRC, f), repo: m[1], methode: m[2] });

  it("le banc trouve bien des appels de repository", () => {
    expect(appels.length).toBeGreaterThan(20);
  });

  it("chaque méthode appelée existe sur son repository", () => {
    const fantomes = [];
    for (const a of appels) {
      const dispo = methodesDeclarees(a.repo);
      if (!dispo) continue;                    // repository défini ailleurs : hors portée
      if (!dispo.has(a.methode))
        fantomes.push(`${a.repo}.${a.methode}() — appelé dans ${a.fichier}`);
    }
    expect([...new Set(fantomes)],
      "ces appels lèvent à l'exécution et se transforment en liste vide").toEqual([]);
    // Ce banc relit TOUT le code source : sous charge (suite complète, 197
    // fichiers en parallèle) il dépassait les 5 s par défaut et échouait au
    // hasard. Un banc qui clignote finit par masquer un vrai défaut.
  }, 30000);

  // 06.09.2026 — LA PASSE NEUVE A DES DENTS, ET ON LE MESURE.
  // 15.11.2026 (M4 jvsx) — LA PASSE DE LA LIGNE D OUVERTURE A DES DENTS : vue quand elle existe, fantôme quand
  // on l ôte (mutant : les deux déclarations de repository.js:206 et :1991 renommées).
  it("le cas nommé : une méthode posée sur la ligne d ouverture est vue ; ôtée, elle redevient un fantôme", () => {
    expect(methodesDeclarees("koordinationRepository")).toContain("faktenGesehen");
    const quelle = TOUS.find(({ s }) => /export const koordinationRepository\s*=/.test(s)).s;
    const mutant = quelle.replace(/async faktenGesehen\(/g, "async faktenGesehenWeg(");
    expect(mutant).not.toBe(quelle);
    expect(methodenAusQuelle(mutant, "koordinationRepository")).not.toContain("faktenGesehen");
  });

  it("le cas nommé : une méthode SYNCHRONE abrégée est vue, une inventée reste un fantôme", () => {
    const vues = methodesDeclarees("planungRepository");
    // `vormerkenWeek(tag, week) {` — synchrone à dessein (dernier souffle de
    // la page). Elle EXISTE et l'écran l'appelle : elle doit être vue.
    expect(vues, "la forme `nom(a, b) {` doit entrer dans le périmètre mesuré")
      .toContain("vormerkenWeek");
    // Et une voisine `async`, pour prouver qu'on n'a rien perdu en chemin.
    expect(vues).toContain("listWeeks");
    // Le garde n'est pas devenu complaisant : un nom qui n'existe nulle part
    // dans le fichier du repository reste un fantôme.
    expect(vues).not.toContain("vormerkenWoche");
  });

  it("le cas nommé : le Lohn lit bien les Anträge (n°114)", () => {
    const tab = TOUS.find(({ f }) => f.endsWith("LohnabzuegeTab.jsx"));
    expect(tab.s, "l'onglet Abzüge doit appeler uebersicht()")
      .toMatch(/sonstigeAntraegeRepository\.uebersicht\(\)/);
    expect(tab.s, "liste() n'existe pas sur ce repository")
      .not.toMatch(/sonstigeAntraegeRepository\.liste\(/);
  });
});
