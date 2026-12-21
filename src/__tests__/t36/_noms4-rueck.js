// NOMS-4 (16.11.2026, M6 pcsc) — LE PRÉNOM DU PROPRIÉTAIRE N'EST PLUS DANS LES COMMENTAIRES.
// Comme P18 / H1115 : E1 ramène ces lignes, et SEULEMENT elles, à leur forme d'avant, puis juge le reste
// octet pour octet contre la fixture de la base (non régénérée). L'ancienne forme n'est PAS écrite ici
// (ce serait réécrire le prénom) : elle est relue dans l'historique, `git diff -U0` contre la base du lot.
// Une ligne n'est ramenée que si elle ne diffère de l'ancienne QUE par le mot « Proprietaire » (toute casse).
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

export const NOMS4_BASIS = "e27d61b295";   // rejeu M3.noms : la base du lot est la prod (fd99c35398 n est pas son ancêtre)
const MOT = /(PROPRIETAIRE|Proprietaire|proprietaire)/;
const echappe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export function noms4Rueck(datei, rev = null) {   // rot-j 10.12 : `rev` = lire le fichier tel qu'il était à ce commit (lignes que des correctifs postérieurs ont ramenées par leur propre liste)
  const diff = execFileSync("git", ["diff", "-U0", NOMS4_BASIS, ...(rev ? [rev] : []), "--", datei], { encoding: "utf8", maxBuffer: 1 << 24 });
  const text = rev ? execFileSync("git", ["show", `${rev}:${datei}`], { encoding: "utf8", maxBuffer: 1 << 26 }) : readFileSync(datei, "utf8");
  const out = []; let minus = [], plus = [];
  const flush = () => {
    if (minus.length === plus.length) for (let i = 0; i < plus.length; i++) {
      const p = plus[i], m = minus[i];
      if (!MOT.test(p)) continue;
      const rx = new RegExp("^" + p.split(MOT).map((t, j) => (j % 2 ? "\\p{L}+" : echappe(t))).join("") + "$", "u");
      if (rx.test(m) && !out.some((e) => e.neu === p)) out.push({ neu: p, alt: m, anzahl: text.split(p).length - 1 });
    }
    minus = []; plus = [];
  };
  for (const l of diff.split("\n")) {
    if (l.startsWith("@@")) flush();
    else if (l.startsWith("-") && !l.startsWith("---")) minus.push(l.slice(1));
    else if (l.startsWith("+") && !l.startsWith("+++")) plus.push(l.slice(1));
  }
  flush();
  return out;
}
