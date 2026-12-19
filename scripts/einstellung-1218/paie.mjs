// ============================================================
//  EINSTELLUNG 1218 · GARDE DE PAIE DANS LE CODE (C3, 19.12.2026, ordre COORD3).
//  Avant CHAQUE lecture (fichier du dépôt, migration, `git show`), le chemin est testé : PAIE_NAME (règle de C,
//  scripts/paie-garde.mjs, /i) || /lohn/i (n’importe où, milieu de nom compris). Un chemin de paie n'est jamais lu, jamais parcouru.
//  Les migrations *lohn* sont exclues par leur NOM avant la lecture ; la liste d'exclusion est vérifiée NON VIDE au
//  chargement (une exclusion vide ne doit jamais passer en silence).
// ============================================================
import path from "node:path";
import { PAIE_REGEL, MIGRATION_PAIE } from "../paie-garde.mjs";

export const PAIE_NAME = new RegExp(PAIE_REGEL.source, "i");
export const LOHN_SEGMENT = /lohn/i; // REFUS A3 12:24Z : « lohn » n’importe où dans le chemin (milieu de nom compris)
const norm = (p) => String(p ?? "").split("\\").join("/");
export const istPaieWeg = (p) => PAIE_NAME.test(norm(p)) || LOHN_SEGMENT.test(norm(p));

/** Migrations exclues par le NOM (sous-chaîne, insensible à la casse). */
export const MIG_AUSSCHLUSS = Object.freeze(["lohn"]);
export function ausschlussPruefen(liste = MIG_AUSSCHLUSS) {
  if (!Array.isArray(liste) || liste.length === 0 || liste.some((x) => typeof x !== "string" || x.trim() === ""))
    throw new Error("EINSTELLUNG 1218 : liste d'exclusion de paie vide ou invalide — refus de lire");
  return liste;
}
ausschlussPruefen();
export const migrationPaie = (name) => {
  const n = norm(name).toLowerCase();
  return ausschlussPruefen().some((m) => n.split("/").pop().includes(m)) || MIGRATION_PAIE.test(n.includes("/") ? n : `supabase/migrations/${n}`) || istPaieWeg(n);
};

export class PaieRefus extends Error { constructor() { super("EINSTELLUNG 1218 : lecture d'un chemin de paie refusée (chemin non affiché)"); } }

/** Lit un fichier après la garde ; `wurzel` sert à tester aussi le chemin relatif. */
export function sicherLesen(fs, abs, wurzel = process.cwd()) {
  const rel = path.relative(wurzel, abs);
  if (istPaieWeg(abs) || istPaieWeg(rel)) throw new PaieRefus();
  return fs.readFileSync(abs, "utf8");
}
