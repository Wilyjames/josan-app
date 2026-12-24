// =============================================================================
//  scripts/stimme/wily-packen.mjs <de_DE-thorsten-medium.onnx> <de_DE-thorsten-medium.onnx.json>        (FONCTIONS-2, 24.12.2026)
//  Bereitet EINMAL vor, was die App selbst unter /stimme/ ausliefert : die Männerstimme von Wily (Piper « Thorsten », Daten CC0).
//  Wie vosk-packen.mjs (SRV2) : in Teile von 4 MiB geschnitten (Cloudflare nimmt keine Datei über 25 MiB ; eine Unterbrechung lädt nur
//  den laufenden Teil neu), jeder Teil trägt seinen Fingerabdruck im Namen und in der Liste. Schreibt public/stimme/<Fassung>/ und
//  src/lib/stimme/wily-liste.js. Wiederholbar : gleiche Eingaben, gleiche Bytes.
//  Herkunft : https://huggingface.co/rhasspy/piper-voices/tree/main/de/de_DE/thorsten/medium
// =============================================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { createHash } from "node:crypto";

const [, , ONNX, JSON_DATEI] = process.argv, VERSION = "wily-thorsten-1", ZIEL = path.join("public", "stimme", VERSION), TEIL = 4 * 1024 * 1024;
if (!ONNX || !JSON_DATEI) { console.error("Aufruf : node scripts/stimme/wily-packen.mjs <stimme.onnx> <stimme.onnx.json>"); process.exit(1); }
const sha = (b) => createHash("sha256").update(b).digest("hex");
const stimme = fs.readFileSync(ONNX), karte = JSON.parse(fs.readFileSync(JSON_DATEI, "utf8"));
// Aus der Beschreibung der Stimme nur, was die App braucht : Laut → Nummer, Takt, die drei Regler.
const kurz = Buffer.from(JSON.stringify({ takt: karte.audio.sample_rate, regler: [karte.inference.noise_scale, karte.inference.length_scale, karte.inference.noise_w], espeak: karte.espeak.voice, laute: karte.phoneme_id_map }));

fs.mkdirSync(ZIEL, { recursive: true });
for (const f of fs.readdirSync(ZIEL)) if (/^(teil-\d\d-|laute-)[0-9a-f]{12}\.(bin|json)$/.test(f)) fs.rmSync(path.join(ZIEL, f));
const lege = (name, b) => { fs.writeFileSync(path.join(ZIEL, name), b); return { datei: name, bytes: b.length, sha: sha(b) }; };
const teile = [];
for (let i = 0; i * TEIL < stimme.length; i++) { const b = stimme.subarray(i * TEIL, (i + 1) * TEIL); teile.push(lege(`teil-${String(i).padStart(2, "0")}-${sha(b).slice(0, 12)}.bin`, b)); }
const liste = { version: VERSION, basis: `/stimme/${VERSION}/`, lager: "josan-stimme-wily", teilGroesse: TEIL,
  motor: lege(`laute-${sha(kurz).slice(0, 12)}.json`, kurz),   // « motor » : der Name, den geraet.js für die erste Datei erwartet
  teile, stimmeBytes: stimme.length, stimmeSha: sha(stimme) };
fs.writeFileSync(path.join("src", "lib", "stimme", "wily-liste.js"), "// Geschrieben von scripts/stimme/wily-packen.mjs : nicht von Hand ändern.\nexport const WILY_LISTE = Object.freeze(" + JSON.stringify(liste, null, 1) + ");\n");
console.log(`${teile.length} Teile, ${(stimme.length / 1048576).toFixed(1)} MiB → ${ZIEL}`);
