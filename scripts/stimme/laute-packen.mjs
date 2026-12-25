// scripts/stimme/laute-packen.mjs (25.12.2026) — espeak-ng.js, SANS CHANGEMENT, plus notre Start (laute-arbeiter.js) à sa suite, en UN fichier : un Worker né de l'appareil
// ne peut rien importer (politique de sécurité de l'app). Les deux restent sous GPL-3.0-or-later, dans le même dossier. Rejouable : mêmes entrées, mêmes octets.
import fs from "node:fs";
import { createHash } from "node:crypto";
const ZIEL = "public/stimme/espeak-ng-1.0.2/", text = fs.readFileSync(ZIEL + "espeak-ng.js", "utf8") + "\n" + fs.readFileSync("scripts/stimme/laute-arbeiter.js", "utf8").replace(/\r\n/g, "\n");
const sha = createHash("sha256").update(text).digest("hex"), datei = `espeak-lager-${sha.slice(0, 12)}.js`;
for (const f of fs.readdirSync(ZIEL)) if (/^espeak-lager-/.test(f) && f !== datei) fs.unlinkSync(ZIEL + f);
fs.writeFileSync(ZIEL + datei, text); console.log(JSON.stringify({ datei, bytes: Buffer.byteLength(text), sha }));
