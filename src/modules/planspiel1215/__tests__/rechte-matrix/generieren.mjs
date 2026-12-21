// Planspiel 1215 · O10 — écrit docs/planspiel-1215/RECHTE-MATRIX.md depuis serverRechte.json (node seul, aucun réseau).
// Usage : node src/modules/planspiel1215/__tests__/rechte-matrix/generieren.mjs
import { writeFileSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { markdown } from "./matrix.js";

const ZIEL = fileURLToPath(new URL("../../../../../docs/planspiel-1215/RECHTE-MATRIX.md", import.meta.url));
mkdirSync(fileURLToPath(new URL("../../../../../docs/planspiel-1215/", import.meta.url)), { recursive: true });
writeFileSync(ZIEL, markdown());
console.log("geschrieben:", ZIEL);
