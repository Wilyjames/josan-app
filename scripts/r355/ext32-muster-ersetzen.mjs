// EXT-32 (28.10.2026) : remplace UNE occurrence exacte dans un fichier (sonde de mutation, scripts/r355/ext32-mutationsprobe.sh).
import { readFileSync, writeFileSync } from "node:fs";
const [file, from, to] = process.argv.slice(2);
const s = readFileSync(file, "utf8");
if (!s.includes(from)) { console.error("MUSTER FEHLT"); process.exit(9); }
writeFileSync(file, s.replace(from, to));
