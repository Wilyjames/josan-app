#!/usr/bin/env node
// ============================================================
//  R3.5.5 · K3-MA (28.10.2026, Auftrag Koordinator #20 6481274498) —
//  « ma_schlank AUS = heute » : was der Mitarbeiter bei AUS lädt, ist
//  bytegleich zu vorher.
//
//  Vergleicht zwei fertige Builds (vorher / nachher). Bei AUS lädt der MA den
//  Einstieg (index.html → assets/index-*.js) und den App-Chunk samt ihren
//  STATISCHEN Importen (wie scripts/r355/ma-eingang-brotli.mjs). Jede dieser
//  Dateien muss nachher bytegleich sein — bis auf die Inhalts-Hashes in den
//  Dateinamen : eine Änderung NUR an src/ma/ ändert den Hash von
//  MaSchlank-*.js, und der Einstieg nennt diesen Namen (AuthGate l.97). Die
//  Bank ersetzt darum in beiden Builds jeden Asset-Namen durch seinen Namen
//  ohne Hash und vergleicht dann Byte für Byte (sha256). index.html ebenso.
//
//    node scripts/r355/ma-aus-gleich.mjs --vorher <dist> --nachher <dist>
//  Ausgang 0 = gleich ; 1 = verschieden (rot) ; 2 = Bank kaputt.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const arg = (n) => { const i = process.argv.indexOf("--" + n); return i < 0 ? null : process.argv[i + 1]; };
const kaputt = (w) => { console.error("BANK KAPUTT: " + w); process.exit(2); };
const STATISCH = /\b(?:import|export)\s*(?:[\w$\s{},*]*?\s*from\s*)?"\.\/([\w.-]+\.js)"/g;
const ohneHash = (f) => f.replace(/-[\w-]{8}(\.\w+)$/, "$1");

function aus(dist) {
  const d = path.resolve(dist || kaputt("--vorher/--nachher fehlt"));
  const A = path.join(d, "assets");
  if (!fs.existsSync(path.join(d, "index.html")) || !fs.existsSync(A)) kaputt(`kein Build in ${d}`);
  const namen = fs.readdirSync(A).sort((a, b) => b.length - a.length);
  const norm = (s) => { for (const f of namen) s = s.split(f).join(ohneHash(f)); return s; };
  const html = fs.readFileSync(path.join(d, "index.html"), "utf8");
  const einstieg = /<script[^>]*type="module"[^>]*src="\/assets\/([^"]+\.js)"/.exec(html)?.[1] || kaputt(`kein Einstieg in ${d}/index.html`);
  const app = namen.find((f) => f.startsWith("App-") && f.endsWith(".js")) || kaputt(`kein App-Chunk in ${A}`);
  const r = new Map([["index.html", norm(html)]]);
  const stapel = [einstieg, app];
  while (stapel.length) {
    const f = stapel.pop();
    if (r.has(ohneHash(f))) continue;
    if (!fs.existsSync(path.join(A, f))) kaputt(`Import ${f} fehlt in ${A}`);
    const s = fs.readFileSync(path.join(A, f), "utf8");
    r.set(ohneHash(f), norm(s));
    for (const m of s.matchAll(STATISCH)) stapel.push(m[1]);
  }
  return r;
}

const sha = (s) => crypto.createHash("sha256").update(s).digest("hex").slice(0, 12);
const v = aus(arg("vorher")), n = aus(arg("nachher"));
const rot = [];
for (const k of new Set([...v.keys(), ...n.keys()])) {
  const a = v.has(k) ? sha(v.get(k)) : "—", b = n.has(k) ? sha(n.get(k)) : "—";
  console.log(`  ${a === b ? "=" : "≠"} ${k.padEnd(28)} ${a} ${b}`);
  if (a !== b) rot.push(k);
}
if (rot.length) { console.error(`ROT: ma_schlank AUS lädt ${rot.length} andere Datei(en): ${rot.join(", ")}`); process.exit(1); }
console.log(`GRÜN: ma_schlank AUS = heute (${v.size} Dateien bytegleich, Hash-Namen normiert).`);
