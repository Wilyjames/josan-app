// ============================================================
//  13.10.2026 · QUEL MODÈLE A ÉCRIT QUOI — la mesure des clauses 544, 547
//  et 548, prise dans le journal git et nulle part ailleurs.
//
//  544 : le test se construit et se joue sur le cloud ET sur la machine en
//        même temps, par des agents Sonnet et Opus.
//  547 : le test va au plus vite, avec tous les agents que le cloud et la
//        machine peuvent porter.
//  548 : Sonnet 5 et Opus 5, JAMAIS 5.5 ; et je sais ce que je lance avec
//        chacun.
//
//  CE QUE CETTE MESURE PROUVE, ET CE QU'ELLE NE PROUVE PAS. La ligne
//  « Co-Authored-By » d'un commit nomme le modèle qui a écrit ce commit.
//  C'est une trace, pas une déclaration d'intention : elle dit ce qui a
//  tourné, jamais ce que le propriétaire croyait lancer. Un commit sans la ligne
//  n'est pas une faute, c'est un inconnu, et il se compte comme tel.
//  L'heure retenue est celle de l'AUTEUR (quand le travail a été écrit),
//  pas celle du commit, qu'une fusion réécrit.
//
//  Le seuil de 548 a une DATE : la clause est entrée au Wortlaut le
//  12.10.2026 à 00 h 28 (commit c8b34e8bd). Un 5.5 d'avant cette heure
//  n'est pas une infraction, c'est de l'avant. L'outil cherche cette heure
//  dans le journal au lieu de la porter en dur : une heure de Berlin écrite
//  à la main serait fausse six mois sur douze, et un chiffre recopié vieillit.
// ============================================================
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const repo = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const git = (...a) => execFileSync("git", a, { cwd: repo, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });

/** Les modèles que la clause 548 nomme comme permis. Tout le reste est
 *  rendu à part, par son nom, sans être traité comme une faute : seul
 *  « 5.5 » est interdit par le Wortlaut. */
export const ERLAUBT = Object.freeze(["Claude Sonnet 5", "Claude Opus 5"]);
/** Ce que la clause 548 interdit NOMMÉMENT. */
export const VERBOTEN = /\b5\.5\b/;

/** L'heure où la clause 548 est entrée au Wortlaut, lue dans le journal.
 *  `null` si le commit n'est pas trouvé : l'appelant le dit, il n'invente
 *  pas une date de repli qui ferait passer des infractions pour de l'avant. */
export function schwelle548(ref = "HEAD") {
  const l = git("log", ref, "--format=%H|%aI|%s", "--max-count=400", "--grep=^Wortlaut 548", "--regexp-ignore-case")
    .trim().split("\n").filter(Boolean);
  if (!l.length) return null;
  const [commit, iso] = l[l.length - 1].split("|");
  return { commit: commit.slice(0, 9), iso };
}

/** Un modèle par ligne « Co-Authored-By », ou `null` quand il n'y en a pas. */
export function modellVon(trailer) {
  const m = /Claude\s+([A-Za-z]+(?:\s+\d+(?:\.\d+)?)?)/.exec(trailer || "");
  return m ? ("Claude " + m[1]).replace(/\s+/g, " ").trim() : null;
}

/** Le relevé : un commit par ligne du journal, depuis `seit`. */
export function lies({ ref = "HEAD", seit = "2026-10-11" } = {}) {
  // Une ligne « Co-Authored-By » porte son propre retour à la ligne : le
  // relevé se découpe donc par ENREGISTREMENT (\u0002) et non par ligne,
  // sinon le sujet du commit tombe sur la ligne suivante et se perd.
  const SEP = "\u0001", REC = "\u0002";
  const brut = git("log", ref, `--since=${seit}`, "--no-merges",
    `--format=${REC}%h${SEP}%aI${SEP}%s${SEP}%(trailers:key=Co-Authored-By,valueonly)`, "--");
  return brut.split(REC).filter((r) => r.includes(SEP)).map((r) => {
    const [kurz, iso, betreff, trailer] = r.split(SEP);
    return { commit: kurz, iso, modell: modellVon(trailer), betreff: (betreff || "").trim() };
  });
}

/** Le compte, et les infractions NOMMÉES une à une. */
export function messung(opt = {}) {
  const ref = opt.ref || "HEAD";
  const commits = lies({ ...opt, ref });
  const schwelle = opt.schwelle === undefined ? schwelle548(ref) : opt.schwelle;
  const proModell = {};
  let ohneTrailer = 0;
  const verstoesse = [];
  for (const c of commits) {
    if (!c.modell) { ohneTrailer++; continue; }
    proModell[c.modell] = (proModell[c.modell] || 0) + 1;
    // Une infraction n'existe qu'APRÈS l'entrée de la clause au Wortlaut.
    if (VERBOTEN.test(c.modell) && schwelle && c.iso > schwelle.iso) verstoesse.push(c);
  }
  const fremde = Object.keys(proModell).filter((m) => !ERLAUBT.includes(m) && !VERBOTEN.test(m)).sort();
  return {
    ref, seit: opt.seit || "2026-10-11", schwelle,
    commits: commits.length, ohneTrailer,
    proModell, fremde,
    verstoesse: verstoesse.sort((a, b) => a.iso.localeCompare(b.iso)),
    // 544 et 547 : deux maisons travaillent en même temps. On ne le déduit
    // pas du nombre de modèles (un seul modèle des deux côtés dirait faux) ;
    // on le laisse à l'appelant, qui lit les sessions, et on rend la matière.
    modelleGenutzt: Object.keys(proModell).sort(),
  };
}

if (process.argv[1] && process.argv[1].endsWith("modelle-im-journal.mjs")) {
  const seit = process.argv.find((a) => a.startsWith("--seit="))?.slice(7) || "2026-10-11";
  const r = messung({ seit });
  console.log(`MODÈLES AU JOURNAL depuis ${r.seit} : ${r.commits} commits, ${r.ohneTrailer} sans ligne de modèle.`);
  for (const [m, n] of Object.entries(r.proModell).sort((a, b) => b[1] - a[1])) console.log(`  ${String(n).padStart(4)} ${m}`);
  console.log(r.schwelle ? `Clause 548 entrée au Wortlaut : ${r.schwelle.commit}, ${r.schwelle.iso}.` : "Clause 548 INTROUVABLE au journal : aucune infraction n'est jugée.");
  if (!r.verstoesse.length) console.log("548 : aucun commit en 5.5 après l'entrée de la clause.");
  else {
    console.log(`548 : ${r.verstoesse.length} commit(s) en 5.5 APRÈS l'entrée de la clause :`);
    for (const v of r.verstoesse) console.log(`  ${v.commit} ${v.iso.slice(0, 16).replace("T", " ")} ${v.modell} · ${v.betreff.slice(0, 64)}`);
  }
  if (r.fremde.length) console.log(`Hors des deux modèles nommés par 548 (non interdits pour autant) : ${r.fremde.join(", ")}.`);
}
