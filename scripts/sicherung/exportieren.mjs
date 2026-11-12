// =============================================================================
// T18 · export chiffré. Lit sur stdin le paquet JSON que rend
//   psql "$SICHERUNG_DB_URL" -X -At -c "select public.sicherung_export_buendel()"
// et écrit le fichier chiffré. Sort 1 sans clé ou sur un paquet invalide.
//
//   psql … | node scripts/sicherung/exportieren.mjs --aus josan-sicherung-2026-11-12.jsc
//
// Imprime une ligne JSON : fichier, sha256, tables, lignes (le résumé à garder
// avec le fichier ; ni ligne de donnée ni clé n'y figurent).
// =============================================================================
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { schluesselAus, verschluesseln, sha256 } from "./krypto.mjs";

export function buendelPruefen(text) {
  const b = JSON.parse(text);
  if (b?.format !== "josan-sicherung" || b.version !== 1 || !b.tabellen || typeof b.tabellen !== "object") {
    throw new Error("T18: kein josan-sicherung-Bündel v1");
  }
  for (const [t, v] of Object.entries(b.tabellen)) {
    if (!Array.isArray(v.zeilen) || v.zeilen.length !== v.anzahl || !/^[0-9a-f]{32}$/.test(v.md5)) {
      throw new Error(`T18: Tabelle ${t} im Bündel unstimmig (anzahl/zeilen/md5)`);
    }
  }
  return b;
}

export function zusammenfassung(b) {
  const t = Object.values(b.tabellen);
  return { schema: b.schema, erstellt_am: b.erstellt_am, tabellen: t.length, zeilen: t.reduce((s, v) => s + v.anzahl, 0) };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const i = process.argv.indexOf("--aus");
  const aus = i > 0 ? process.argv[i + 1] : null;
  if (!aus) { console.error("Aufruf: … | exportieren.mjs --aus DATEI.jsc"); process.exit(2); }
  const text = readFileSync(0, "utf8").trim();
  const b = buendelPruefen(text);
  const datei = verschluesseln(text, schluesselAus());
  writeFileSync(aus, datei);
  console.log(JSON.stringify({ datei: aus, sha256: sha256(datei), ...zusammenfassung(b) }));
}
