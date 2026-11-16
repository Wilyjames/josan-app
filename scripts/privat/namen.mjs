// ============================================================
//  16.11.2026 · NOMS-3e/3f — LES LISTES DE NOMS VIVENT HORS DU DÉPÔT.
//
//  Décision de M4 (rr69 / mtyf / ixs4) : un nom de personne réelle n'est
//  jamais écrit dans un fichier suivi. Les listes qui servent de CLÉ (masque
//  des captures, rapprochement avec Stammdaten, participants d'une
//  Unterweisung, alias d'archive) sont dans `privat/noms/<clé>.json`, à la
//  racine, sur la machine qui lance le script. `privat/` est dans .gitignore
//  et le banc noms-3ef-privat-hors-depot le vérifie.
//
//  Fichier absent : le script s'arrête avec un message clair, SAUF s'il a une
//  donnée fictive de démo (pour les bancs). Le témoin d'une sonde passe par
//  une variable d'environnement, jamais par le code.
//
//  JOSAN_PRIVAT=<dossier> change le dossier (par défaut : <racine>/privat).
// ============================================================
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
export const privatDir = () => process.env.JOSAN_PRIVAT || join(RACINE, "privat");
export const privatPfad = (cle) => join(privatDir(), "noms", `${cle}.json`);
export const privatDa = (cle) => existsSync(privatPfad(cle));

/** La liste `cle`, lue au lancement. `fiktiv` (optionnel) : la donnée de démo
 *  rendue quand le fichier manque — sinon arrêt avec un message clair. */
export function privatLesen(cle, { fiktiv } = {}) {
  const p = privatPfad(cle);
  if (existsSync(p)) return JSON.parse(readFileSync(p, "utf8"));
  if (fiktiv !== undefined) return fiktiv;
  throw new Error(`Liste privée absente : ${p}\n` +
    `Elle vit hors du dépôt (privat/, dans .gitignore — NOMS-3e/3f). Demande le fichier à M4 ;\n` +
    `aucun nom n'est écrit dans le code.`);
}

/** Le témoin d'une sonde : une variable d'environnement, jamais le code. */
export function zeuge(variable) {
  const v = (process.env[variable] || "").trim();
  if (!v) throw new Error(`Témoin absent : lance avec ${variable}="…" (le nom n'est jamais écrit dans le code ; voir privat/noms/zeugen.json).`);
  return v;
}

/** `Mitarbeiter 01` … : la donnée fictive, même nombre d'entrées que la vraie liste. */
export const fiktiveNamen = (n, prefix = "Mitarbeiter") =>
  Array.from({ length: n }, (_, i) => `${prefix} ${String(i + 1).padStart(2, "0")}`);
