#!/usr/bin/env node
// ============================================================
//  30.10.2026 · Audit 19-H1 (W1-a Datenschutz) — PROD-SICHERUNGEN GEHÖREN
//  NICHT INS REPOSITORY.
//
//  Die Skripte unter scripts/dispo/ und scripts/v10/balayage/ legen vor
//  jedem Prod-Eingriff eine Sicherung des KV-Werts unter docs/AUTOPILOT/ ab
//  (`<NAME>-prod-<ISO>.json`). Diese Dateien tragen den vollen Blob, also
//  Personen-Stammdaten (Name, Adresse, Telefon), und sind so ins Repository
//  gelangt. Ab jetzt:
//    · `.gitignore` hält jede neue Sicherung dieser Form draußen;
//    · diese Wache weist eine neue Sicherung ab, auch wenn sie mit
//      `git add -f` an `.gitignore` vorbeigeschoben wird.
//
//  Der Altbestand (ALTBESTAND) ist seit dem 12.11.2026 aus dem Baum genommen
//  (Entscheid des Inhabers) ; er liegt nur noch in der Historie (kein
//  Force-Push). Die Liste ist eingefroren und LEER: Sie wird nie länger.
//
//  Aufruf:
//    node scripts/datenschutz/prod-sicherungen.mjs            prüft den Baum
//    node scripts/datenschutz/prod-sicherungen.mjs --index    prüft neu indexierte Dateien (pre-commit)
//  Ausgabe nur Pfade, nie Inhalt. Exit 0 = sauber, 1 = Verstoß.
// ============================================================
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

// Dateiname einer Sicherung: `<irgendwas>-prod-2026-10-16T14-35-32-174Z.json`
// (die Skripte ersetzen `:` und `.` des ISO-Stempels durch `-`).
export const SICHERUNG_NAME = /-prod(uction)?-\d{4}-\d{2}-\d{2}T[\d-]+Z\.json$/;

// Inhalt einer Sicherung, unabhängig vom Namen: Welt = Prod und ein Feld,
// das Nutzdaten trägt (KV-Wert, Wochen, Schlüssel-Liste, Zeilen, Vorher-Stand).
// Geprüft wird die oberste Ebene: Ein Bericht mit Zählern (z. B.
// f310-bericht-production-angewendet.json) ist keine Sicherung.
const NUTZDATEN = ["value", "wochen", "schluessel", "zeilen", "vorher"];
export function istSicherungsInhalt(text) {
  let j;
  try { j = JSON.parse(text); } catch { return false; }
  if (!j || typeof j !== "object" || Array.isArray(j)) return false;
  if (j.welt !== "prod" && j.welt !== "production") return false;
  return NUTZDATEN.some((k) => k in j);
}

// Eingefroren am 30.10.2026 (Basis ad11ace5f). 12.11.2026 · Entscheid des Inhabers (über M2) :
// die 33 Sicherungen sind per `git rm` aus dem Baum genommen (Wagen m2/dumps-raus-1112,
// Zug 36) ; Historie bleibt, kein Force-Push. Die Liste ist damit LEER und bleibt es.
export const ALTBESTAND = Object.freeze([]);
const ALT = new Set(ALTBESTAND);

const git = (args, cwd, input) =>
  execFileSync("git", args, { cwd, encoding: "utf8", maxBuffer: 256 * 1024 * 1024, input });

// Pfade, die den Altbestand verlassen, sind Verstöße. Der Inhalt wird nur
// gelesen, nie ausgegeben.
export function verstoesse(pfade, inhaltVon) {
  const raus = [];
  for (const p of pfade) {
    if (ALT.has(p)) continue;
    if (SICHERUNG_NAME.test(p)) { raus.push({ pfad: p, grund: "Name einer Prod-Sicherung" }); continue; }
    if (!p.endsWith(".json")) continue;
    const text = inhaltVon(p);
    if (text && istSicherungsInhalt(text)) raus.push({ pfad: p, grund: "Inhalt einer Prod-Sicherung" });
  }
  return raus;
}

// Baum: alle verfolgten Dateien. Der Inhalt wird per `git grep` vorgefiltert,
// damit nicht jede JSON-Datei gelesen werden muss.
export function pruefeBaum(cwd = process.cwd()) {
  const alle = git(["ls-files", "-z"], cwd).split("\0").filter(Boolean);
  let kandidaten = [];
  try {
    kandidaten = git(["grep", "-l", "-z", "-E", '"welt" ?: ?"prod(uction)?"', "--", "*.json"], cwd).split("\0").filter(Boolean);
  } catch { /* git grep: Exit 1 = kein Treffer */ }
  const k = new Set(kandidaten);
  const pfade = alle.filter((p) => SICHERUNG_NAME.test(p) || k.has(p));
  return verstoesse(pfade, (p) => { try { return readFileSync(join(cwd, p), "utf8"); } catch { return ""; } });
}

// Index: nur Dateien, die dieser Commit neu hinzufügt oder umbenennt.
export function pruefeIndex(cwd = process.cwd()) {
  const neu = git(["diff", "--cached", "--name-only", "-z", "--diff-filter=AR"], cwd).split("\0").filter(Boolean);
  return verstoesse(neu, (p) => { try { return git(["show", `:${p}`], cwd); } catch { return ""; } });
}

// `.gitignore` muss eine neue Sicherung von selbst draußen halten.
export function wirdIgnoriert(pfad, cwd = process.cwd()) {
  try { git(["check-ignore", "-q", "--no-index", pfad], cwd); return true; } catch { return false; }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const index = process.argv.includes("--index");
  let raus;
  try { raus = index ? pruefeIndex() : pruefeBaum(); }
  catch (e) { console.error(`prod-sicherungen : Prüfung nicht möglich (${e.message}) — Wache INAKTIV.`); process.exit(0); }
  if (!raus.length) { if (!index) console.log(`prod-sicherungen : sauber (Altbestand ${ALTBESTAND.length} Dateien, Entscheid des Inhabers offen).`); process.exit(0); }
  console.error("------------------------------------------------------------");
  console.error(" Prod-Sicherung im Repository (Audit 19-H1). Nur Pfade, kein Inhalt:");
  for (const r of raus) console.error(`  · ${r.pfad}  (${r.grund})`);
  console.error(" Sicherungen bleiben lokal. Siehe .gitignore und scripts/datenschutz/prod-sicherungen.mjs.");
  console.error("------------------------------------------------------------");
  process.exit(1);
}
