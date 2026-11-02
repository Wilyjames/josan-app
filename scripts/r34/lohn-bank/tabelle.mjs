#!/usr/bin/env node
// R3.4 · Lohn-Perf — VORHER/NACHHER je Ansicht und Rolle, aus zwei --json-Läufen
// der Lohn-Bank (gleiche Welt, gleiche Uhr, gleiche RTT/CPU).
//   node scripts/r34/lohn-bank/tabelle.mjs <vorher.json> <nachher.json>
// Spalten: erst (erstes Zeichnen) · bereit (Daten da, Schirm ruhig) · lt (längste
// Aufgabe) · klick (Fokus einer Eingabezelle bis zum nächsten Bild) · req.
import fs from "node:fs";
const [A, B] = process.argv.slice(2).map((f) => JSON.parse(fs.readFileSync(f, "utf8")));
const w = (z, k) => (z && z[k] != null ? String(z[k]) : z && z.fehlt ? "FEHLT" : "–");
const zeile = (...c) => "| " + c.join(" | ") + " |";
console.log(`RTT ${B.rtt} ms · CPU×${B.cpu} · Uhr ${B.uhr}\n`);
console.log(zeile("Rolle", "Ansicht", "erst vor→nach", "bereit vor→nach", "lt vor→nach", "klick vor→nach", "req", "schreib"));
console.log(zeile(...Array(8).fill("---")));
for (const r of Object.keys(B.alle)) {
  const vor = new Map((A.alle[r] || []).map((z) => [z.ansicht, z]));
  for (const z of B.alle[r]) {
    const v = vor.get(z.ansicht);
    console.log(zeile(r, z.ansicht, `${w(v, "erst_ms")} → ${w(z, "erst_ms")}`, `${w(v, "bereit_ms")} → ${w(z, "bereit_ms")}`,
      `${w(v, "lt_max")} → ${w(z, "lt_max")}`, `${w(v, "klick_ms")} → ${w(z, "klick_ms")}`, `${w(v, "req")} → ${w(z, "req")}`,
      String((z.schreib || []).length)));
  }
}
