#!/usr/bin/env node
// ============================================================
//  EXT-26 · 28.10.2026 — RETEST-354d · WELCHE WOCHEN TRAGEN FALSCH
//  ZUGEORDNETE LN / DURCHFÜHRUNGEN NACH „DUPLIZIEREN (DANEBEN)“?
//
//  NUR LESEN, NUR ZAHLEN. Läuft gegen eine LOKALE Welt, nie gegen Staging
//  oder Prod:
//    node scripts/r3541/duplizieren-betroffen.mjs --json welt.json
//        welt.json = { "<app_state.key>": <Wert>, … } (wie ein KV-Abzug)
//    node scripts/r3541/duplizieren-betroffen.mjs --pglite <PGlite-Datenverzeichnis>
//        liest public.app_state (nur SELECT)
//  Ausgabe: JSON, je Woche nur Zahlen — keine Namen, keine Inhalte.
//
//  DER MECHANISMUS (bis zum Fix in planMerge.js) : `dupB` mit ansEnde:false
//  zieht die positionsgeführten Magazine ab `quelleBlock+1` um einen Kasten
//  nach (state:ln `<woche>|<bi>|…`, state:durchfuehrung `b<bi>:t<d>`, …);
//  das Speichern der Woche (writeWeekZusammengefuehrt) legte die Kopie aber
//  ans ENDE — die Kästen rückten nicht. Danach zeigt jeder verschobene
//  Eintrag auf den Kasten rechts von seinem eigenen.
//
//  ERKENNUNG, zwei Stufen:
//   ① Kandidat : ein Eintrag `kasten_dupliziert` (eventlog, alle Scheiben)
//      mit `ansEnde:false` und `zielBlock` < letzter Index der Woche.
//      `kopieAmEnde` : der letzte Kasten trägt heute den Titel der Quelle
//      (die Kopie liegt am Ende, nicht bei zielBlock) — die Bestätigung.
//   ② Beleg aus dem Inhalt : ein LN-Eintrag (state:ln) nennt seit A10
//      (03.09.2026) seine Baustelle (`baustelle`). Steht er unter einem
//      Index, dessen Kasten heute anders heißt → `ln_falsch`. Ohne
//      `baustelle` → `ln_unbelegt` (verschoben, aber nicht beweisbar).
//      Durchführungen tragen keinen Titel : gezählt werden die Einträge der
//      Woche ab zielBlock (`df_verdacht`).
//  Spätere Gesten (Löschen, weitere Duplikate) können die Lage überlagern ;
//  das Skript sagt, was es SIEHT, und repariert nichts (Inhaber-Entscheid).
// ============================================================
import fs from "node:fs";
import process from "node:process";
import { unpackWeek } from "../../src/lib/woche.js";

const arg = (n) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : null; };
const clean = (v) => String(v == null ? "" : v).trim();
const parse = (v) => { if (typeof v !== "string") return v; try { return JSON.parse(v); } catch { return null; } };

async function weltLesen() {
  if (arg("--json")) return JSON.parse(fs.readFileSync(arg("--json"), "utf8"));
  if (arg("--pglite")) {
    const { PGlite } = await import("@electric-sql/pglite");
    const db = new PGlite(arg("--pglite"));
    const r = await db.query(`select key, value from public.app_state
      where key like 'state:eventlog%' or key like 'plan:week:%' or key in ('state:ln', 'state:durchfuehrung')`);
    await db.close();
    return Object.fromEntries(r.rows.map((z) => [z.key, z.value]));
  }
  console.error("Aufruf: --json <welt.json> | --pglite <verzeichnis>");
  process.exit(2);
}

export function betroffen(welt) {
  const w = Object.fromEntries(Object.entries(welt || {}).map(([k, v]) => [k, parse(v)]));
  const ereignisse = [];
  for (const [k, v] of Object.entries(w)) {
    if (!k.startsWith("state:eventlog") || k.endsWith("_stand")) continue;
    for (const e of Array.isArray(v) ? v : []) if (e && e.aktion === "kasten_dupliziert") ereignisse.push(e);
  }
  const ln = (w["state:ln"] && typeof w["state:ln"] === "object") ? w["state:ln"] : {};
  const df = (w["state:durchfuehrung"] && typeof w["state:durchfuehrung"] === "object") ? w["state:durchfuehrung"] : {};
  const wochen = new Map();
  for (const e of ereignisse) {
    const d = e.details || {};
    if (d.ansEnde !== false || !Number.isInteger(d.quelleBlock)) continue;
    const tag = clean(d.woche || e.ref);
    const roh = w["plan:week:" + tag];
    const woche = roh && Array.isArray(roh.blocks) ? unpackWeek(roh) : null;
    const n = woche ? woche.blocks.length : null;
    const ziel = Number.isInteger(d.zielBlock) ? d.zielBlock : d.quelleBlock + 1;
    if (n != null && ziel >= n - 1) continue;   // Kopie war ohnehin die letzte : nichts rückt
    const z = wochen.get(tag) || { woche: tag, ereignisse: 0, kopieAmEnde: false, zielMin: ziel, ln_hinter_ziel: 0, ln_falsch: 0, ln_unbelegt: 0, df_verdacht: 0, wochenstand: !!woche };
    z.ereignisse += 1;
    z.zielMin = Math.min(z.zielMin, ziel);
    if (woche) {
      const titel = (b) => clean(((b && b.titles) || []).find(Boolean)).toLowerCase();
      const quelle = clean(e.nachher).toLowerCase();
      if (quelle && titel(woche.blocks[n - 1]) === quelle) z.kopieAmEnde = true;
    }
    wochen.set(tag, z);
  }
  for (const z of wochen.values()) {
    const roh = w["plan:week:" + z.woche];
    const woche = roh && Array.isArray(roh.blocks) ? unpackWeek(roh) : null;
    for (const [k, rec] of Object.entries(ln)) {
      const m = String(k).match(/^(.+?)\|(\d+)\|/);
      if (!m || m[1] !== z.woche || Number(m[2]) < z.zielMin) continue;
      z.ln_hinter_ziel += 1;
      const soll = clean(rec && rec.baustelle).toLowerCase();
      if (!soll || !woche) { z.ln_unbelegt += 1; continue; }
      const ist = clean(((woche.blocks[Number(m[2])] || {}).titles || []).find(Boolean)).toLowerCase();
      if (ist !== soll) z.ln_falsch += 1;
    }
    for (const [wk, v] of Object.entries(df)) {
      if (!String(wk).startsWith(z.woche + "_") || !v || typeof v !== "object") continue;
      for (const sk of Object.keys(v.schichten || {})) {
        const m = sk.match(/^b(\d+):/);
        if (m && Number(m[1]) >= z.zielMin) z.df_verdacht += 1;
      }
    }
  }
  const liste = [...wochen.values()].sort((a, b) => a.woche.localeCompare(b.woche));
  return { ereignisse_gesamt: ereignisse.length, wochen: liste,
    betroffen: liste.filter((z) => z.kopieAmEnde || z.ln_falsch > 0).length };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const welt = await weltLesen();
  console.log(JSON.stringify(betroffen(welt), null, 2));
}
