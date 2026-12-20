// ============================================================
//  LES CLÉS DE CACHE DOIVENT SE RÉPONDRE — canal 3 (06.08.2026).
//
//  TanStack Query invalide par PRÉFIXE de clé. Si un module écrit puis invalide
//  ["sonstige_antraege"] pendant qu'un écran interroge ["sonstige","lohn"], la
//  correspondance n'a jamais lieu : l'écran garde éternellement sa copie
//  périmée. Rien ne plante, rien n'avertit — l'écran ment, simplement.
//
//  Défaut trouvé au navigateur le 06.08 (JOSAN-P1-004, clause n°114) :
//  un Vorschuss de 250 € déposé par le Mitarbeiter s'affichait bien chez lui,
//  et l'onglet Abzüge du Lohn-Manager annonçait « VORSCHÜSSE (0) — Keine
//  Vorschuss-Anträge ». Le Lohn ne pouvait donc pas appliquer la coupe du 15
//  (n°115) sur une liste qu'il ne recevait jamais.
//
//  NUANCE, mesurée et non supposée : App.jsx lance aussi un
//  `queryClient.invalidateQueries()` SANS clé toutes les 15 secondes et à
//  chaque événement temps réel. Rien n'est donc éternellement périmé — mais ce
//  balayage aveugle est un FILET, pas le mécanisme. Le n°39 exige qu'« une
//  modification dans un module se reflète immédiatement dans tous les modules
//  concernés » : c'est l'invalidation CIBLÉE qui le réalise, et une racine mal
//  choisie la neutralise en silence. Attendre quinze secondes pour voir une
//  avance à déduire, ce n'est pas « immédiatement ».
//
//  Ce test ne vérifie pas un écran : il vérifie le CONTRAT entre les clés.
//  Il lit les sources et exige que toute requête portant sur un domaine soit
//  couverte par au moins une invalidation de ce domaine. Il attrapera donc
//  aussi les divergences futures, pas seulement celle-ci.
// ============================================================
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const fs = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import path from "node:path";
import process from "node:process";
import { describe, expect, it } from "vitest";

const SRC = path.resolve(process.cwd(), "src");

// Ordre n°18 / règle 13:18Z : /lohn/i sur le chemin ENTIER (relatif au dépôt) écarte AVANT toute lecture ou stat — seules ces 2 exceptions exactes (« digita·lOhne », « signa·lOhne », pas de la paie) sont lues.
const LOHN_EXAKT = new Set(["src/modules/ln/digitalOhneDokument.js", "src/modules/planspiel1215/lesen/innen/signalOhneAblauf.js"]);
const lohnEcarte = (p) => { const r = path.relative(process.cwd(), p).replace(/\\/g, "/"); return /lohn/i.test(r) && !LOHN_EXAKT.has(r); };
function fichiers(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    if (lohnEcarte(p)) return [];
    if (e.isDirectory()) return e.name === "__tests__" ? [] : fichiers(p);
    return /\.jsx?$/.test(e.name) ? [p] : [];
  });
}

/** Première entrée littérale d'un queryKey : ["racine", …] → "racine". */
function racines(source, motif) {
  const out = [];
  const re = new RegExp(motif + String.raw`\s*\{?\s*queryKey:\s*\[\s*"([^"]+)"`, "g");
  let m;
  while ((m = re.exec(source))) out.push(m[1]);
  return out;
}

const TOUS = fichiers(SRC).map((f) => ({ f, s: fs.readFileSync(f, "utf8") }));

/** Racines LUES (useQuery) et racines INVALIDÉES, sur tout le code applicatif. */
function collecte() {
  const lues = new Map();      // racine -> [fichiers]
  const invalidees = new Set();
  for (const { f, s } of TOUS) {
    for (const r of racines(s, "useQuery\\(")) {
      if (!lues.has(r)) lues.set(r, []);
      lues.get(r).push(path.relative(SRC, f));
    }
    for (const r of racines(s, "invalidateQueries\\(")) invalidees.add(r);
  }
  return { lues, invalidees };
}

describe("toute donnée lue par cache doit pouvoir être invalidée", () => {
  const { lues, invalidees } = collecte();

  it("le banc trouve bien des requêtes et des invalidations", () => {
    expect(lues.size, "aucune requête trouvée — le motif de lecture a changé").toBeGreaterThan(3);
    expect(invalidees.size).toBeGreaterThan(3);
  });

  it("chaque racine interrogée a une invalidation CIBLÉE", () => {
    const sansCible = [...lues.entries()]
      .filter(([racine]) => !invalidees.has(racine))
      .map(([racine, fs_]) => `${racine} (lu dans ${fs_.join(", ")})`);
    expect(sansCible,
      "ces écrans n'attendent que le balayage global des 15 s — pas « immédiatement » (n°39)")
      .toEqual([]);
  });

  it("la liste des Anträge du Lohn partage la racine des Anträge (n°114)", () => {
    // Le cas nommé : le Vorschuss doit atteindre l'onglet Abzüge.
    const tab = TOUS.find(({ f }) => f.endsWith("LohnabzuegeTab.jsx"));
    expect(tab, "NON PROUVÉ : la preuve du n°114 vit dans LohnabzuegeTab.jsx (paie), écarté par /lohn/i avant toute lecture — jamais lu").toBeTruthy();
    const luesIci = racines(tab.s, "useQuery\\(");
    expect(luesIci).toContain("sonstige_antraege");
    // et le repository qui écrit doit invalider cette même racine
    const repo = TOUS.find(({ f }) => f.endsWith(path.join("antraege", "repository.js")));
    expect(racines(repo.s, "invalidateQueries\\(")).toContain("sonstige_antraege");
  });
});
