// ============================================================
//  C3 · K-BANCS-ATTRAPE (19.12.2026, ordre n°16 de COORD2 via COORD3) — outils des bancs qui touchaient la paie.
//   · istPaieName : un chemin de paie reconnu par son NOM, AVANT toute lecture : « lohn » n'importe où dans le chemin,
//     casse ignorée (refus A3 12:24Z : le milieu du nom compte), plus AbwesenheitenView.jsx, woche.js, vertretungQuelle.js.
//     Un tel fichier n'est jamais ouvert : ni fs, ni `git show`.
//   · geaendertSeit : les fichiers changés depuis une base, par leur seul NOM (`git diff --name-only <base> HEAD`, arbre contre arbre, sans
//     chemin de paie en argument). « Ce fichier de paie n'a pas changé » se prouve ainsi, sans lire son texte
//     (même méthode que chiffres-einsatz-1215, C8 K3 17.12).
//   · skriptLauf : lance un script de contrôle, SAUF un script interdit (il lit la paie : COORD3 12:00Z, 12:11Z,
//     refus A3 12:24Z). Alors le test ROUGIT avec « NON PROUVÉ … » : jamais un vert sans preuve, jamais un saut silencieux.
// ============================================================
import { execFileSync } from "node:child_process";

export const LOHN_EXAKT = Object.freeze(["src/modules/ln/digitalOhneDokument.js", "src/modules/planspiel1215/lesen/innen/signalOhneAblauf.js"]);   // règle 13:18Z : chemin EXACT, rien d'autre
export const istPaieName = (p) => {
  const r = String(p).split("\\").join("/");
  if (LOHN_EXAKT.includes(r)) return false;
  return /lohn/i.test(r) || /(^|\/)(AbwesenheitenView\.jsx|woche\.js|vertretungQuelle\.js)$/i.test(r);
};

export function geaendertSeit(basisSha, cwd) {
  const out = execFileSync("git", ["diff", "--name-only", basisSha, "HEAD"], { cwd, maxBuffer: 64 * 1024 * 1024 }).toString();
  return new Set(out.split("\n").filter(Boolean));
}

export const SKRIPTE_VERBOTEN = Object.freeze({
  "scripts/messung-schalter-manifest.mjs": "il lit des migrations dont le nom contient « lohn » (COORD3 12:00Z)",
  "scripts/zwilling-fichen-index.mjs": "sa garde /^lohn/i ouvre des fiches « lohn » au milieu du nom (COORD3 12:11Z)",
  "scripts/echtzeit-karte.mjs": "sa garde (scripts/lib/paie-pfad.mjs) ne voit pas « lohn » au milieu du nom (refus A3 12:24Z)",
});

export class NichtBewiesen extends Error {
  constructor(skript, grund) {
    super(`NON PROUVÉ : ${skript} n'est pas lancé — ${grund}. À remettre quand C l'aura gardé (scripts C).`);
    this.name = "NichtBewiesen";
  }
}

export function skriptLauf(skript, args = [], cwd = process.cwd(), opts = {}) {
  const rel = String(skript).replace(/^\.\//, "");
  if (SKRIPTE_VERBOTEN[rel]) throw new NichtBewiesen(rel, SKRIPTE_VERBOTEN[rel]);
  return execFileSync("node", [rel, ...[].concat(args)], { cwd, ...opts });
}
