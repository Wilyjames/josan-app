// =============================================================================
// T18 (C) · la paire de clés du PROPRIÉTAIRE (à lancer chez lui, une fois, hors ligne si possible).
//
//   node scripts/sicherung/schluesselpaar.mjs --privat /chemin/hors/du/depot/josan-sicherung-privat.jwk
//
// Écrit la clé PRIVÉE dans ce fichier (droits 600 ; jamais dans le dépôt, jamais dans un message ;
// une copie hors ligne, sinon aucune restauration possible) et imprime la clé PUBLIQUE (JWK sur une
// ligne) : c'est elle, et elle seule, que le Worker reçoit (variable SICHERUNG_OEFFENTLICH).
// Refuse d'écraser un fichier existant, et refuse un chemin dans le dépôt.
// =============================================================================
import { writeFileSync, existsSync } from "node:fs";
import { resolve, relative, isAbsolute } from "node:path";
import { fileURLToPath } from "node:url";
import { schluesselpaarErzeugen } from "./hybrid.mjs";

export function zielPruefen(pfad, depot = resolve(fileURLToPath(new URL("../..", import.meta.url)))) {
  if (!pfad) throw new Error("Aufruf: schluesselpaar.mjs --privat DATEI.jwk (außerhalb des Repos)");
  const ziel = resolve(pfad);
  const rel = relative(depot, ziel);
  if (!rel.startsWith("..") && !isAbsolute(rel)) throw new Error("T18: der private Schlüssel darf nicht im Repo liegen");
  if (existsSync(ziel)) throw new Error("T18: Datei existiert schon — kein Überschreiben eines Schlüssels");
  return ziel;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const i = process.argv.indexOf("--privat");
  try {
    const ziel = zielPruefen(i > 0 ? process.argv[i + 1] : null);
    const { oeffentlich, privat } = await schluesselpaarErzeugen();
    writeFileSync(ziel, JSON.stringify(privat), { mode: 0o600, flag: "wx" });
    console.log(JSON.stringify({ kty: oeffentlich.kty, n: oeffentlich.n, e: oeffentlich.e }));
  } catch (e) { console.error(e.message); process.exit(1); }
}
