#!/usr/bin/env node
// ============================================================
//  04.11.2026 · LN-ABGLEICH — VORHER / NACHHER JE PERSON UND MONAT, AUS EINER SICHERUNG.
//
//  Liest eine Sicherung der App (Datei aus « Sicherung herunterladen », lib/backup.js : { typ: "backup",
//  keys: {...} }) und rechnet jeden Monat zweimal : « alt » (Regeln vor dem Abgleich) und « neu »
//  (Regeln der Lohnnachweise ab 01.09.2026). Schreibt NICHTS in die App : nur eine CSV-Datei und eine
//  Zusammenfassung auf der Konsole. Rechnung : src/modules/lohn/lnAbgleichVergleich.js (dieselben
//  Türen wie der Lohn-Schirm).
//
//  MODE D'EMPLOI
//   1. In der App (staging, dann prod) : Sicherung herunterladen (Verwaltung › Sicherung) — vor jeder Korrektur.
//   2. node scripts/ln-abgleich-vergleich.mjs <sicherung.json> [--monate 2026-09,2026-10,2026-11] [--csv aus.csv] [--bis 2026-11-30]
//        [--bezahlt-alt 2026-09,2026-10 | aus]   (Monate, die nach der ALTEN Regel ausgezahlt sind, aber in der App keine
//        Abschluss-Photo haben ; ohne Angabe : wie die App — Stammdaten `bereitsAusgezahltAlt`, sonst LN_BEREITS_AUSGEZAHLT_ALT
//        = KEINE (05.11.2026, Inhaber : « rien n'a encore été versé de l'application » ; lib/lnAbgleich.js) ; « aus » : keine). Für einen solchen Monat ist « bereits ausgezahlt » = Brutto alt,
//        je Zeile (Baustelle UND Büro) und in der Summe ; --monate muss den ersten Monat der Liste enthalten (die Kette).
//   3. Die CSV (Semikolon, deutsches Komma) dem Inhaber zeigen : je Person × Monat × Bereich Brutto alt/neu, Differenz, VMA,
//      « bereitsAusgezahlt » (Abschluss-Photo, sonst « alt » für --bezahlt-alt), « ausgleichFolgemonat » (neu − bereits
//      ausgezahlt, im Folgemonat verrechnet), « azkBereitsAusgezahltStunden », « ausgleichAusVormonat » (im Brutto neu
//      enthalten), « ausgleichOffen » (nicht verrechnet, weil das Brutto nie < 0 wird).
//   4. Erst nach seinem Ja : je betroffenem, geschlossenem Monat in der App « Monat wieder öffnen » (Grund Pflicht,
//      Verlauf), Lohn-Monat prüfen, neu schließen (die Photo erbt « bereits ausgezahlt », der Verlauf nennt den
//      Ausgleich) ; der Folgemonat zeigt und exportiert ihn (Lohnarten 1012/1013) ; offene Monate rechnen schon neu.
//   5. Die Datei mit Personendaten danach löschen.
// ============================================================
import { readFileSync, writeFileSync } from "node:fs";
import { lnAbgleichVergleich, lnAbgleichVergleichCsv } from "../src/modules/lohn/lnAbgleichVergleich.js";

const args = process.argv.slice(2);
const datei = args.find((a) => !a.startsWith("--"));
const opt = (n, std) => { const i = args.indexOf(n); return i >= 0 && args[i + 1] ? args[i + 1] : std; };
if (!datei) {
  console.error("Aufruf : node scripts/ln-abgleich-vergleich.mjs <sicherung.json> [--monate 2026-09,2026-10,2026-11] [--csv aus.csv] [--bis JJJJ-MM-TT]");
  process.exit(2);
}
const roh = JSON.parse(readFileSync(datei, "utf8"));
const keys = roh && roh.keys ? roh.keys : roh;
const monate = String(opt("--monate", "2026-09,2026-10,2026-11")).split(",").map((s) => s.trim()).filter(Boolean);
const csvDatei = opt("--csv", "ln-abgleich-vergleich.csv");
const heute = opt("--bis", null);
const bezahltRoh = opt("--bezahlt-alt", null);
const bezahltAlt = bezahltRoh == null ? undefined : String(bezahltRoh).trim().toLowerCase() === "aus" ? "aus" : String(bezahltRoh).split(",").map((s) => s.trim()).filter(Boolean);

const erg = lnAbgleichVergleich({ keys, monate, heute, bezahltAlt });
writeFileSync(csvDatei, "﻿" + lnAbgleichVergleichCsv(erg));
const eur = (x) => (+x || 0).toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " €";
for (const m of monate) {
  const s = erg.summe[m];
  const bewegt = erg.zeilen.filter((z) => z.monat === m && (z.differenzBrutto || z.vmaNeu !== z.vmaAlt)).length;
  console.log(`${m} : Brutto alt ${eur(s.bruttoAlt)} → neu ${eur(s.bruttoNeu)} (Δ ${eur(s.differenzBrutto)}) · VMA ${eur(s.vmaAlt)} → ${eur(s.vmaNeu)} · ${bewegt} Zeile(n) bewegt`
    + (s.bereitsAusgezahlt != null ? ` · bereits ausgezahlt ${eur(s.bereitsAusgezahlt)} → Ausgleich im Folgemonat ${eur(s.ausgleichFolgemonat)} (davon AZK ${String(s.azkBereitsAusgezahltStunden).replace(".", ",")} h bereits ausgezahlt)` : "")
    + (s.ausgleichAusVormonat ? ` · trägt Ausgleich aus dem Vormonat ${eur(s.ausgleichAusVormonat)} (im Brutto neu)` : ""));
}
console.log(`Nach der alten Regel ausgezahlt (bereits ausgezahlt = Brutto alt) : ${erg.bezahltAlt.length ? erg.bezahltAlt.join(", ") : "keine"}`);
const offen = erg.zeilen.filter((z) => z.ausgleichOffen);
if (offen.length) {
  console.log("Ausgleich offen (nicht verrechenbar, Brutto ≥ 0) :");
  for (const z of offen) console.log(`  ${z.monat} · ${z.name} : ${eur(z.ausgleichOffen)} (Brutto neu ${eur(z.bruttoNeu)})`);
  for (const m of monate) if (erg.summe[m].ausgleichOffen) console.log(`  ${m} gesamt : ${eur(erg.summe[m].ausgleichOffen)}`);
} else console.log("Ausgleich offen (nicht verrechenbar, Brutto ≥ 0) : keiner");
console.log(`CSV : ${csvDatei} (${erg.zeilen.length} Zeilen)`);
