// =============================================================================
//  scripts/stimme/vosk-sprachen.mjs <dossier>        (FONCTIONS-2, 24.12.2026)
//  Prépare UNE FOIS les modèles des AUTRES langues du Mitarbeiter, comme vosk-packen.mjs prépare l'allemand : chaque fichier en gzip, le tout en morceaux de 4 Mio, chacun avec son
//  empreinte. Le moteur est le même programme : celui de vosk-de-015-1, il n'est pas copié. <dossier> contient x-fr-0.22/, x-en-us-0.15/, x-tr-0.3/, x-pl-0.22/, x-it/ (italien, pour le roumain) dépliés
//  (https://alphacephei.com/vosk/models, tous Apache 2.0). Écrit public/stimme/vosk-<langue>-1/ et src/lib/stimme/geraet-sprachen.js. Rejouable : mêmes entrées, mêmes octets.
// =============================================================================
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import process from "node:process";
import { createHash } from "node:crypto";
import { LISTE as DE } from "../../src/lib/stimme/geraet-liste.js";

const VON = process.argv[2], TEIL = 4 * 1024 * 1024, sha = (b) => createHash("sha256").update(b).digest("hex");
const MODELLE = { fr: ["x-fr-0.22", "vosk-model-small-fr-0.22"], en: ["x-en-us-0.15", "vosk-model-small-en-us-0.15"], tr: ["x-tr-0.3", "vosk-model-small-tr-0.3"], pl: ["x-pl-0.22", "vosk-model-small-pl-0.22"], ro: ["x-it", "vosk-model-small-it-0.22"] /* italienisch : src/lib/stimme/rumaenisch.js */ };
const lizenz = fs.readFileSync(path.join("public", "stimme", DE.version, "LIZENZ.txt"), "utf8"), apache = lizenz.slice(lizenz.indexOf("\n\n") + 2), listen = {};
for (const [sprache, [a, name]] of Object.entries(MODELLE)) {
  const modell = path.join(VON, a, name), version = `vosk-${sprache}-1`, ziel = path.join("public", "stimme", version), dateien = [], packen = [];
  const lauf = (d) => { for (const n of fs.readdirSync(path.join(modell, d)).sort()) { const p = path.posix.join(d, n); if (fs.statSync(path.join(modell, p)).isDirectory()) lauf(p); else if (!/^(README|COPYING)/.test(n)) dateien.push(p); } };
  lauf(""); let ab = 0;
  const liste = dateien.map((pfad) => { const roh = fs.readFileSync(path.join(modell, pfad)), gz = zlib.gzipSync(roh, { level: 9 }); gz[9] = 3; packen.push(gz); const e = [pfad, ab, gz.length, roh.length]; ab += gz.length; return e; });
  const alles = Buffer.concat(packen), teile = []; fs.rmSync(ziel, { recursive: true, force: true }); fs.mkdirSync(ziel, { recursive: true });
  for (let i = 0; i * TEIL < alles.length; i++) { const b = alles.subarray(i * TEIL, (i + 1) * TEIL), h = sha(b); fs.writeFileSync(path.join(ziel, `teil-${String(i).padStart(2, "0")}-${h.slice(0, 12)}.bin`), b); teile.push(h); }
  fs.writeFileSync(path.join(ziel, "LIZENZ.txt"), `Spracherkennung auf dem Gerät\nModell: ${name}, Copyright Alpha Cephei Inc, Apache License 2.0 (https://alphacephei.com/vosk/models)\nIn Teile geschnitten von scripts/stimme/vosk-sprachen.mjs, sonst unverändert.\n\n${apache}`);
  listen[sprache] = { version, bytes: alles.length, teile, dateien: liste }; console.log(sprache, teile.length, "Teile", alles.length, "Bytes");
}
fs.writeFileSync(path.join("src", "lib", "stimme", "geraet-sprachen.js"), `// Écrit par scripts/stimme/vosk-sprachen.mjs : ne pas changer à la main. Kurz : je Sprache die Länge, die Empfindung jedes Teils (SHA-256) und [Datei, ab, gepackt, roh].
import { LISTE as DE } from "./geraet-liste.js";
const T = ${TEIL}, KURZ = ${JSON.stringify(listen, null, 1).replace(/\[\n\s+("[^"]+"),\n\s+(\d+),\n\s+(\d+),\n\s+(\d+)\n\s+\]/g, "[$1, $2, $3, $4]")};
/** Dieselbe Form wie LISTE in geraet-liste.js ; das Programm ist das deutsche, es liegt nur einmal auf der Seite. */
export const SPRACH_LISTEN = Object.freeze(Object.fromEntries(Object.entries(KURZ).map(([s, k]) => [s, Object.freeze({
  version: k.version, basis: \`/stimme/\${k.version}/\`, teilGroesse: T, motor: { ...DE.motor, datei: \`../\${DE.version}/\${DE.motor.datei}\` },
  teile: k.teile.map((sha, i) => ({ datei: \`teil-\${String(i).padStart(2, "0")}-\${sha.slice(0, 12)}.bin\`, bytes: Math.min(T, k.bytes - i * T), sha })),
  dateien: k.dateien.map(([pfad, ab, gz, roh]) => ({ pfad, ab, gz, roh })),
})])));
`.replace("Empfindung", "Prüfsumme"));
