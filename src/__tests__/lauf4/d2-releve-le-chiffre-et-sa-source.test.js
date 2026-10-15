// ============================================================
//  D2 · LAUF 4 — LE CHIFFRE ET SA SOURCE
//
//  LA FAUTE QUE CE BANC EXISTE POUR ATTRAPER, ET ELLE EST À MOI.
//  J'ai publié « `D-MOIS-CLOS-SANS-GARDE` 7 » EN DISANT COMPTER
//  `BEFUNDE-M4-PART-D-APP.jsonl`. Le fichier que je lisais disait **6**. Le 7
//  venait de mon propre tableau de la veille, et je l'ai réécrit sous une
//  source qui disait autre chose, SANS RECOMPTER.
//
//    L'ARBRE PÉRIMÉ EST UN ACCIDENT DE CAMPAGNE ; CELUI-LÀ EST UNE NÉGLIGENCE —
//    ET IL EST INDÉTECTABLE, PARCE QUE LA SOURCE CITÉE EXISTE ET QU'ELLE EST LA
//    BONNE. Ni le texte, ni l'empreinte, ni l'arbre, ni la tête ne l'attrapent :
//    seul un RECOMPTE l'attrape.
//
//  J'ai répondu à la coordination « je recompterai par machine tout chiffre que
//  je réécris d'un de mes propres tableaux ». **UNE PROMESSE N'EST PAS UNE
//  GARDE** — c'est précisément la clause verte qui ne mesure rien, la faute que
//  j'ai nommée deux fois aujourd'hui. Ce fichier est donc la promesse rendue
//  mesurable : chaque chiffre que je porte sur ces deux artefacts est RE-DÉRIVÉ
//  ici, et s'il bouge, ce banc devient rouge et c'est moi qu'il accuse.
//
//  LES TROIS COMPOSANTES DE L'IDENTITÉ DE CETTE MESURE, EN TÊTE ET NON EN NOTE
//  (règle de la coordination, 15.10) :
//   · ARBRE     : `bc1a2bbbe` — NOMMÉ, jamais « mon arbre », jamais HEAD.
//   · SOURCES   : `BEFUNDE-M4-PART-D-APP.jsonl` et `FILE-DES-DEFAUTS.md`,
//                 lues PAR `git show <ref>:<chemin>` et jamais sur le disque.
//   · PRÉDICAT  : `chez === "D2"`, écrit ici et nulle part ailleurs.
//
//  POURQUOI AUCUNE LECTURE DE L'ARBRE DE TRAVAIL. Ces deux fichiers sont des
//  ARTEFACTS FABRIQUÉS : ils se régénèrent à chaque train. Un banc qui les
//  lirait sur le disque deviendrait rouge au prochain train sans qu'aucun
//  chiffre ne soit faux — « un numéro de ligne dans un artefact fabriqué n'est
//  pas une citation, c'est un rendez-vous à une heure ». En nommant le ref, ce
//  banc dit ce qui était vrai À CET ARBRE-LÀ, et il le dira encore demain.
// ============================================================
import { describe, it, expect } from "vitest";
import { execFileSync } from "node:child_process";
import { resolve } from "node:path";

const RACINE = resolve(new URL(".", import.meta.url).pathname, "../../..");
const REF = "bc1a2bbbe";
const DOSSIER = "docs/AUTOPILOT/VT2609/LAUF-4";
const PART_D = `${DOSSIER}/BEFUNDE-M4-PART-D-APP.jsonl`;
const FILE_DEF = `${DOSSIER}/FILE-DES-DEFAUTS.md`;

const memo = new Map();
const auRef = (chemin) => {
  const k = REF + ":" + chemin;
  if (!memo.has(k)) memo.set(k, execFileSync("git", ["show", k],
    { encoding: "utf8", maxBuffer: 1 << 28, cwd: RACINE }));
  return memo.get(k);
};
const lignesJson = (chemin) => auRef(chemin).split("\n").filter(Boolean).map((l) => JSON.parse(l));
const mesLignes = () => lignesJson(PART_D).filter((r) => r.chez === "D2");

describe("D2 · le chiffre et sa source", () => {
  it("① L'ARBRE EXISTE ET IL EST NOMMÉ — sans ça, rien de ce qui suit ne veut dire quelque chose", () => {
    const type = execFileSync("git", ["cat-file", "-t", REF], { encoding: "utf8", cwd: RACINE }).trim();
    expect(type, "le ref nommé est un commit atteignable").toBe("commit");
    // Et il n'est PAS ma tête : c'est tout l'intérêt. Si un jour ils coïncident,
    // cette clause le dira — et il faudra renommer le ref, pas la supprimer.
    const tete = execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8", cwd: RACINE }).trim();
    const plein = execFileSync("git", ["rev-parse", REF], { encoding: "utf8", cwd: RACINE }).trim();
    expect(plein.startsWith(REF)).toBe(true);
    expect(plein, "le ref de mesure n'est pas ma tête de travail").not.toBe(tete);
  });

  it("② MON PLAT, RE-DÉRIVÉ : 7 LIGNES ET 7 GESTES — et je ne l'écris pas, je le compte", () => {
    const mien = mesLignes();
    expect(mien.length, "lignes chez D2").toBe(7);
    expect(mien.reduce((s, r) => s + r.gestes, 0), "somme des gestes").toBe(7);
    // Le total du fichier entier, parce qu'un sous-total sans son tout ne dit
    // pas s'il a été pris dans la bonne population.
    expect(lignesJson(PART_D).length, "lignes du fichier entier").toBe(65);
  });

  it("③ LA RÉPARTITION PAR CLASSE, EXACTE — c'est là que mon 7 avait menti", () => {
    const m = new Map();
    for (const r of mesLignes()) m.set(r.defaut, (m.get(r.defaut) || 0) + 1);
    expect(Object.fromEntries([...m].sort()), "les classes chez D2, au ref nommé").toEqual({
      "D-AVIS-QUI-NE-PART-PAS": 4,
      "D-AVIS-SANS-IDENTITE-AUTRES": 2,
      "D-RUECKWEG-INCOMPLET": 1,
    });
    // LA CLAUSE QUI ATTRAPE MA FAUTE : la famille que j'ai chiffrée à 7 n'a
    // AUCUNE ligne ici. Ni 7, ni 6 — zéro. Si elle revenait, ce banc le dirait.
    expect(m.get("D-MOIS-CLOS-SANS-GARDE"), "la famille que j'avais chiffrée à 7").toBeUndefined();
  });

  it("④ LES SEPT PORTES, NOMMÉES — un total ne prouve pas sa population", () => {
    const portes = mesLignes().map((r) => r.tor).sort();
    expect(portes).toEqual([
      "abschlussRepository.oeffnen",
      "abschlussRepository.schliessen",
      "lnAnfrageRepository.anfordern",
      "lnPostfachRepository.erwartungZuruecknehmen",
      "lnPostfachRepository.kwOeffnen",
      "lohnRepository.vmaRegelSetzen",
      "statistikRepository.rechnungZeitraumZuruecksetzen",
    ]);
    // Et les deux portes que la file N'ACCUSE PLUS, dont mon asymétrie parle :
    // si elles revenaient dans mon plat, mon « entrée neuve » redeviendrait une
    // ligne de file, et je devrais le savoir.
    expect(portes, "sortie de la file").not.toContain("rechnungRepository.bestaetigen");
    expect(portes, "sortie de la file, et c'est la ligne du refus de classificateur")
      .not.toContain("rechnungRepository.zeitraumZuordnen");
  });

  it("⑤ L'ENDROIT DE LA PORTE STATISTIK PORTE LA DISTINCTION FAÇADE/CORPS", () => {
    const r = mesLignes().find((x) => x.tor === "statistikRepository.rechnungZeitraumZuruecksetzen");
    // Ma mesure d'alors (le registre citait la façade, le corps est ailleurs)
    // est entrée dans l'artefact. Si quelqu'un la retirait, ce banc le dirait.
    expect(r.ort).toContain("façade");
    expect(r.ort).toContain("repository.js:895");
    expect(r.ort).toContain("repository.js:494");
  });

  it("⑥ LE DÉSACCORD ENTRE LES DEUX ARTEFACTS EST ÉPINGLÉ, PAS ARBITRÉ", () => {
    // `FILE-DES-DEFAUTS.md` dit « 7 | 9 » pour D2 ; le jsonl au MÊME ref dit
    // 7 lignes et 7 gestes. Je ne choisis pas et je ne moyenne pas : j'épingle
    // les deux.
    //
    // ET CE QUE CETTE CLAUSE NE FAIT PAS, PARCE QUE J'AVAIS ÉCRIT LE CONTRAIRE
    // ICI AVANT DE ME RELIRE : elle ne deviendra JAMAIS rouge quand M4
    // tranchera. La source est GELÉE au ref nommé — un fichier à un commit ne
    // change plus. J'avais écrit « quand il tranchera, cette clause deviendra
    // rouge », et c'était une promesse qu'un ref figé ne peut pas tenir : la
    // fausse garde verte, dans mon propre garde-fou contre les fausses gardes.
    // Ce que cette clause fait vraiment, et c'est déjà quelque chose : elle
    // FIXE le désaccord tel qu'il était à `bc1a2bbbe`, pour que personne —
    // moi le premier — ne puisse plus tard raconter qu'il n'avait pas existé.
    // Constater sa résolution demande une mesure à un ref NOUVEAU : c'est un
    // autre acte, et aucune clause d'ici ne le fera à ma place.
    const ligne = auRef(FILE_DEF).split("\n").find((l) => /^\|\s*\*\*D2\*\*\s*—/.test(l));
    expect(ligne, "la ligne D2 du tableau par lot").toBeTruthy();
    const cases = ligne.split("|").map((c) => c.trim());
    expect(cases[2], "défauts, selon FILE-DES-DEFAUTS").toBe("**7**");
    expect(cases[3], "gestes, selon FILE-DES-DEFAUTS").toBe("9");
    expect(mesLignes().reduce((s, r) => s + r.gestes, 0), "gestes, selon le jsonl").toBe(7);
    expect(+cases[3], "LE DÉSACCORD, 9 contre 7, tant que M4 n'a pas tranché")
      .not.toBe(mesLignes().reduce((s, r) => s + r.gestes, 0));
  });

  it("⑦ ET LA FAMILLE EST BIEN SORTIE DANS L'AUTRE ARTEFACT AUSSI — deux sources, un même ref", () => {
    const txt = auRef(FILE_DEF);
    const l = txt.split("\n").find((x) => x.includes("D-MOIS-CLOS-SANS-GARDE"));
    expect(l, "la famille paraît encore, barrée").toBeTruthy();
    expect(l, "barrée").toContain("~~");
    expect(l, "à zéro").toContain("**0**");
    expect(l).toContain("17 sur 17");
    // Et la ligne 253 de MON arbre portait une AUTRE famille : c'est pour ça
    // qu'on ne cite pas un artefact fabriqué par son numéro.
    expect(txt.split("\n").indexOf(l) + 1, "son numéro à CE ref, et à lui seul").toBe(253);
  });
});
