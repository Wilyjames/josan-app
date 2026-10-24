// ============================================================
//  SIM5-2026-10-21 · LIGNE S2B (re-mesure qm) · LE MASQUE DES PERSONNES RÉELLES.
//
//  Copie à l'identique de scripts/s3/masquer.mjs (ligne S3, 21.10) : même
//  règle, même liste des cinq salariés du jeu, parce que la règle du masque
//  ne dépend d'aucune ligne. Dupliquée ici plutôt qu'importée pour ne
//  JAMAIS écrire dans un dossier d'une autre ligne (scripts/s3/ reste à S3).
//
//  Usage : node scripts/s2b/masquer.mjs <fichier.json> [...]
// ============================================================
import { readFileSync, writeFileSync } from "node:fs";

export const CINQ_DU_JEU = Object.freeze(["Alice Muster", "Benoit Muster", "Cem Muster", "Daria Muster", "Elena Beispiel"]);
export const MASQUE = "«personne masquée»";

const PAIRE = /\p{Lu}\p{Ll}[\p{L}'’-]*(?:\s+\p{Lu}\p{Ll}[\p{L}'’-]*)+/gu;

export function masquerTexte(x) {
  if (typeof x !== "string" || !x) return x;
  return x.replace(PAIRE, (m) => {
    const net = m.replace(/\s+/g, " ").trim();
    if (CINQ_DU_JEU.includes(net)) return m;
    for (const n of CINQ_DU_JEU) if (net.startsWith(n)) return n + MASQUE;
    return MASQUE;
  });
}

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
