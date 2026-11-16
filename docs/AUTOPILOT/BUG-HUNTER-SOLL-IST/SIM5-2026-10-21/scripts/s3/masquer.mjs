// ============================================================
//  SIM5-2026-10-21 · LIGNE S3 · LE MASQUE DES PERSONNES RÉELLES.
//
//  CONSIGNES-SIM5 § 7 : « Aucune capture ne doit montrer une personne autre
//  que les cinq salariés du jeu — le staging porte des fiches réelles
//  importées. » Cela vaut pour un relevé de TEXTE autant que pour une image :
//  un `innerText` d'écran du staging contient des noms réels (mesuré le
//  21.10 : la Fahrzeugliste et le Datencenter en portent).
//
//  La règle appliquée ici est volontairement LARGE et bête : toute suite de
//  deux mots en Capitale (« Jonas Weber ») est masquée, SAUF les cinq noms du
//  jeu. Masquer un nom commun allemand de trop ne coûte rien ; laisser passer
//  un nom réel coûte la règle. Les nombres, les immatriculations, les
//  libellés en MAJUSCULES et les mots isolés ne sont pas touchés : ce sont eux
//  qui portent la preuve.
//
//  Usage : node scripts/s3/masquer.mjs <fichier.json> [...]
//  (idempotent : repasser sur un fichier déjà masqué ne change rien)
// ============================================================
import { readFileSync, writeFileSync } from "node:fs";

/** Les cinq salariés du jeu : eux seuls restent lisibles. */
export const CINQ_DU_JEU = Object.freeze(["Alice Muster", "Benoit Muster", "Cem Muster", "Daria Muster", "Elena Beispiel"]);
export const MASQUE = "«personne masquée»";

const PAIRE = /\p{Lu}\p{Ll}[\p{L}'’-]*(?:\s+\p{Lu}\p{Ll}[\p{L}'’-]*)+/gu;

/** Masque, dans un texte, toute suite de mots en Capitale qui n'est pas l'un
 *  des cinq noms du jeu. Rend le texte, jamais `null`. */
export function masquerTexte(x) {
  if (typeof x !== "string" || !x) return x;
  return x.replace(PAIRE, (m) => {
    const net = m.replace(/\s+/g, " ").trim();
    if (CINQ_DU_JEU.includes(net)) return m;
    for (const n of CINQ_DU_JEU) if (net.startsWith(n)) return n + MASQUE;
    return MASQUE;
  });
}

/** Masque en profondeur toutes les chaînes d'un objet JSON. */
export function masquerTout(o) {
  if (typeof o === "string") return masquerTexte(o);
  if (Array.isArray(o)) return o.map(masquerTout);
  if (o && typeof o === "object") { const r = {}; for (const [k, v] of Object.entries(o)) r[k] = masquerTout(v); return r; }
  return o;
}

if (process.argv[1] && process.argv[1].endsWith("masquer.mjs")) {
  const fichiers = process.argv.slice(2).filter((a) => !a.startsWith("--"));
  for (const f of fichiers) {
    const avant = readFileSync(f, "utf8");
    const apres = JSON.stringify(masquerTout(JSON.parse(avant)), null, 1);
    writeFileSync(f, apres, "utf8");
    const n = (apres.match(new RegExp(MASQUE, "g")) || []).length;
    console.log(`${f} : ${n} masque(s) posé(s)${avant === apres ? " (inchangé)" : ""}`);
  }
}
