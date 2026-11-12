// ============================================================
//  V10 · LES QUESTIONS ARRIVENT CHIFFREES (concept 7.3).
//
//  « Le protocole des questions demeure (clauses verbatim, mesure,
//  branches opposees, aucune preference), et gagne un membre : le
//  prix. » le propriétaire a deja tranche une fois avec un differentiel mesure
//  APRES coup (405 euros ramenes a 165 sur un decembre) ; desormais le
//  chiffre PRECEDE la decision.
//
//  Deux gestes :
//   --neu Q18 --clauses 160,172   fabrique le squelette d'une question,
//        clauses LUES VERBATIM a la source (jamais copiees de memoire) ;
//   --pruefe                      le GARDE : chaque question du dossier
//        FRAGEN/ porte ses membres — clauses verbatim conformes a la
//        source, deux branches au moins, AUCUNE preference, et un prix
//        par branche (mesure, ou l'aveu date qu'il manque et pourquoi).
//
//  Le prix se MESURE (banc, simulation de l'Einsatzsteuerung sur les
//  donnees des derniers mois, differentiel d'ecran) — jamais estime de
//  tete. Le garde ne verifie pas la verite du chiffre (c'est l'affaire
//  de la preuve citee) : il verifie qu'aucune question ne part nue.
// ============================================================

import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { clauseVerbatim } from "../greffier/instruktion.mjs";
import { eintragMarken } from "../../wortlaut-registre.mjs";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const FRAGEN = join(repo, "docs", "AUTOPILOT", "V10", "FRAGEN");

const MITGLIEDER = [
  "## Les clauses, verbatim",
  "## La mesure",
  "## Les branches",
  "## Le prix de chaque branche",
];
// Les mots de la preference, interdits dans une question (le protocole :
// « aucune preference ». Une question qui penche n'est plus une question.)
const VERBOTEN = /\b(je recommande|recommandation|la meilleure branche|il faudrait choisir|preferez|optimal serait)\b/i;

export function neueFrage(id, clauseNummern = []) {
  mkdirSync(FRAGEN, { recursive: true });
  const fichier = join(FRAGEN, `${id}.md`);
  if (existsSync(fichier)) throw new Error(`${id} existe deja — une question ne se reecrit pas, elle se cloture.`);
  const clauses = clauseNummern.map((n) => {
    const t = clauseVerbatim(n);
    if (!t) throw new Error(`Clause ${n} introuvable au Wortlaut.`);
    return t;
  });
  const doc = `# ${id} — (titre de la question)

ETAT : OUVERTE — en attente de la decision de le propriétaire.

## Les clauses, verbatim

${clauses.join("\n\n") || "(citer les clauses concernees — jamais de resume)"}

## La mesure

(ce qui a ete mesure, ou, avec quel instrument, quel jour)

## Les branches

(a) …

(b) …

## Le prix de chaque branche

(a) : A MESURER — instrument prevu : (banc genereatif / simulation
Einsatzsteuerung sur les derniers mois / differentiel d'ecran), motif
du manque si la mesure attend quelque chose.

(b) : A MESURER — idem.
`;
  writeFileSync(fichier, doc, "utf8");
  return { fichier: `docs/AUTOPILOT/V10/FRAGEN/${id}.md` };
}

export function pruefeFragen() {
  if (!existsSync(FRAGEN)) return { fragen: 0, fautes: [] };
  const fautes = [];
  let n = 0;
  for (const f of readdirSync(FRAGEN)) {
    if (!f.endsWith(".md")) continue;
    n++;
    const t = readFileSync(join(FRAGEN, f), "utf8");
    for (const m of MITGLIEDER)
      if (!t.includes(m)) fautes.push(`${f} : membre manquant « ${m} »`);
    if (VERBOTEN.test(t)) fautes.push(`${f} : porte une preference — le protocole l'interdit`);
    const branches = (t.match(/^\((\w)\)/gm) || []).length;
    if (branches < 2) fautes.push(`${f} : moins de deux branches`);
    // Chaque clause citee doit etre VERBATIM : sa tete doit exister telle
    // quelle dans la source (le Wortlaut fait foi, jamais une copie
    // infidele). Les marques viennent de l'AUTORITE du registre (n298 ⑭).
    for (const m of eintragMarken(t)) {
      const source = clauseVerbatim(m.nummer);
      if (!source || !source.startsWith(m.kopf.slice(0, Math.min(60, m.kopf.length))))
        fautes.push(`${f} : la clause (${m.nummer}) ne correspond pas mot pour mot a la source`);
    }
    // Le prix : chaque branche en porte un — un chiffre, ou l'aveu
    // « A MESURER » avec son motif. Jamais le silence.
    const prixTeil = t.split("## Le prix de chaque branche")[1] || "";
    if (!/\d|A MESURER/.test(prixTeil)) fautes.push(`${f} : aucune trace de prix ni d'aveu de mesure manquante`);
  }
  return { fragen: n, fautes };
}

const argv = process.argv.slice(2);
if (argv.includes("--neu")) {
  const id = argv[argv.indexOf("--neu") + 1];
  const cl = (argv[argv.indexOf("--clauses") + 1] || "").split(",").filter(Boolean).map(Number);
  const r = neueFrage(id, cl);
  console.log(`FRAGE: squelette pose → ${r.fichier}`);
} else if (argv.includes("--pruefe")) {
  const r = pruefeFragen();
  for (const f of r.fautes) console.log("  FAUTE " + f);
  console.log(`FRAGEN: ${r.fragen} question(s), ${r.fautes.length} faute(s).`);
  process.exitCode = r.fautes.length ? 1 : 0;
}
