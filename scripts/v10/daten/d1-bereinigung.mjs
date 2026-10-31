#!/usr/bin/env node
// ============================================================
//  QCM LOS-D1 (30.10.2026) — DIE BEREINIGUNG, IN VIER SCHRITTEN.
//
//  DIESES SKRIPT LÄUFT NICHT GEGEN DIE DATENBANK UND SCHREIBT NICHTS DORTHIN.
//  Es liest einen Export und legt Dateien ab. **Den Lauf macht der Deploy**
//  (Auftrag #43 6530666261 : « Für D1 und D2 entsteht nur Skript, Vorschau,
//  Sicherung und Rückweg. Den Lauf macht Deploy. »). Es gibt hier mit Absicht
//  kein `--apply`: dieses Skript kann nichts anwenden, und es braucht kein
//  Token.
//
//  DIE VIER SCHRITTE, IN DIESER REIHENFOLGE:
//    1. liste      → die bezifferte Liste für den Inhaber (OHNE Namen, D14)
//                     und getrennt davon die Schlüsseltabelle fürs Haus.
//    2. vorschau   → was in den Korb wandert, was gesperrt ist (D1.b).
//    3. sicherung  → die vollen Zeilen, vor dem Lauf.
//    4. rueckweg   → wie man es zurückholt (Korb zuerst).
//
//  AUFRUF:
//    node scripts/v10/daten/d1-bereinigung.mjs liste     --export <datei> [--muster +test,probe] [--aus <ordner>]
//      ohne --muster gilt das Standardmuster aus `d15-testkonten-muster.json`
//      (K1E-02, Bauliste B-08) — bauliche Merkmale, keine Namen.
//    node scripts/v10/daten/d1-bereinigung.mjs vorschau  --export <datei> --akten <datei> [--erwartet 6] [--aus <ordner>]
//    node scripts/v10/daten/d1-bereinigung.mjs sicherung --export <datei> --vorschau <datei> [--aus <ordner>]
//    node scripts/v10/daten/d1-bereinigung.mjs rueckweg  --sicherung <datei>
//
//  DER EXPORT ist eine JSON-Datei `{ mitarbeiter: [...], profile: [...],
//  bezug: [...], version: <n> }`. `bezug` sind die Akten-IDs, die anderswo
//  vorkommen (Schichten, Lohn, Dokumente): eine Akte mit Bezug gilt nie als
//  leer. Deploy erzeugt den Export; dieses Skript rührt die Datenbank nicht an.
//  `kontoBezug` (K1E-02) sind die Konto-IDs bzw. E-Mails, die in Schichten,
//  Lohn, Unterschriften, Gesten oder Dokumenten vorkommen. D15: ein Testkonto
//  ist nur Kandidat, wenn das Muster passt UND kein Bezug besteht UND keine
//  Personalakte verknüpft ist. Fehlt `kontoBezug` im Export, bleibt JEDES
//  Testkonto (Grund „Bezug nicht geprüft").
//
//  Die Logik steht in `src/lib/d1Bereinigung.js` und ist dort von der Bank
//  `src/__tests__/qcm-los-d1/d1-bereinigung.test.js` gehalten. Hier ist nur
//  die Hülle.
// ============================================================
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import process from "node:process";
import {
  bezifferteListe, schluesselTabelle, ohneNamen, vorschau, sicherung, rueckwegPlan, testMusterAusKonfig,
} from "../../../src/lib/d1Bereinigung.js";

const argv = process.argv.slice(2);
const befehl = argv[0];
const wert = (name, fallback = null) => {
  const i = argv.indexOf(`--${name}`);
  return i >= 0 && argv[i + 1] && !argv[i + 1].startsWith("--") ? argv[i + 1] : fallback;
};
const lies = (p) => JSON.parse(readFileSync(p, "utf8"));
/** K1E-02 : das Standardmuster der Testkonten steht als Konfiguration im Depot. */
const KONFIG_MUSTER = new URL("./d15-testkonten-muster.json", import.meta.url);
const ausOrdner = wert("aus", "tmp/los-d1");
const schreib = (name, daten) => {
  mkdirSync(ausOrdner, { recursive: true });
  const p = join(ausOrdner, name);
  writeFileSync(p, JSON.stringify(daten, null, 2) + "\n", "utf8");
  return p;
};
const jetzt = () => new Date().toISOString();
const fehler = (text) => { console.error(`LOS-D1 : ${text}`); process.exit(1); };

function exportLesen() {
  const p = wert("export") || fehler("--export <datei> fehlt");
  const e = lies(p);
  return {
    mitarbeiter: Array.isArray(e.mitarbeiter) ? e.mitarbeiter : [],
    profile: Array.isArray(e.profile) ? e.profile : [],
    bezug: new Set((Array.isArray(e.bezug) ? e.bezug : []).map(String)),
    // K1E-02 : ohne Angabe im Export ist der Bezug der Konten UNGEPRÜFT (null).
    kontoBezug: Array.isArray(e.kontoBezug) ? e.kontoBezug.map(String) : null,
    version: e.version == null ? null : e.version,
  };
}

// ─── 1 · DIE BEZIFFERTE LISTE ────────────────────────────────────────────────
function befehlListe() {
  const e = exportLesen();
  const gegeben = String(wert("muster", "")).split(",").map((x) => x.trim()).filter(Boolean);
  const konfig = testMusterAusKonfig(lies(KONFIG_MUSTER));
  if (konfig.verworfen.length) fehler(`d15-testkonten-muster.json trägt Einträge, die kein bauliches Merkmal sind : ${konfig.verworfen.length}`);
  const muster = gegeben.length ? gegeben : konfig.muster;
  const liste = bezifferteListe({ mitarbeiter: e.mitarbeiter, profile: e.profile, bezug: e.bezug,
    testMuster: muster, kontoBezug: e.kontoBezug });

  // Der Wächter zu D14: kein Name, keine E-Mail, keine Klartext-ID darf in der
  // Liste stehen, die das Haus verlässt. Schlägt er an, wird nichts geschrieben.
  const verboten = [
    ...e.mitarbeiter.flatMap((m) => [m && m.name, m && m.id, m && m.email, m && m.tel]),
    ...e.profile.flatMap((p) => [p && p.email, p && p.id, p && p.mitarbeiter_id]),
  ].filter(Boolean).map(String);
  const w = ohneNamen(liste, verboten);
  if (!w.sauber) fehler(`die Liste trägt Klartext und wird NICHT geschrieben : ${w.treffer.slice(0, 5).join(", ")}`);

  const alleIds = [
    ...e.mitarbeiter.map((m) => m && m.id),
    ...e.profile.map((p) => p && p.id),
  ].filter(Boolean).map(String);

  const p1 = schreib("liste-inhaber.json", { erzeugtAm: jetzt(), ohneNamen: true, ...liste });
  const p2 = schreib("schluesseltabelle-haus.json", {
    erzeugtAm: jetzt(),
    hinweis: "BLEIBT IM HAUS. Gegenstück zur Liste des Inhabers, für die Korrektur von Hand (D14).",
    tabelle: schluesselTabelle(alleIds),
  });
  console.log(`LOS-D1 liste : ${p1} (ohne Namen, für den Inhaber)`);
  console.log(`LOS-D1 liste : ${p2} (bleibt im Haus)`);
  for (const [k, v] of Object.entries(liste.zahlen)) console.log(`  ${k.padEnd(26)} ${v}`);
  console.log(`  Testkonto-Muster (${gegeben.length ? "--muster" : "Konfiguration"}) : ${muster.join(", ") || "keins"}`);
  if (e.kontoBezug == null) console.log("  Hinweis : kontoBezug fehlt im Export — jedes Testkonto bleibt (K1E-02)");
}

// ─── 2 · DIE VORSCHAU ────────────────────────────────────────────────────────
function befehlVorschau() {
  const e = exportLesen();
  const aktenDatei = wert("akten") || fehler("--akten <datei> fehlt (die Akten, die in den Korb sollen)");
  const akten = lies(aktenDatei);
  const erwartet = wert("erwartet");
  const v = vorschau({ akten: Array.isArray(akten) ? akten : akten.akten || [], profile: e.profile,
    erwartet: erwartet == null ? null : Number(erwartet) });
  const p = schreib("vorschau.json", { erzeugtAm: jetzt(), ...v });
  console.log(`LOS-D1 vorschau : ${p}`);
  console.log(`  in den Korb ${v.zahlen.inDenKorb}, gesperrt ${v.zahlen.gesperrt} (Konto zuerst regeln), gesamt ${v.zahlen.gesamt}`);
  for (const g of v.gesperrt) console.log(`  gesperrt : ${g.id} — ${g.grund}`);
  if (v.zahlStimmt === false) fehler(`die Zahl weicht ab : erwartet ${v.erwartet}, gefunden ${v.zahlen.inDenKorb} — anhalten (§8)`);
}

// ─── 3 · DIE SICHERUNG ───────────────────────────────────────────────────────
function befehlSicherung() {
  const e = exportLesen();
  const vDatei = wert("vorschau") || fehler("--vorschau <datei> fehlt");
  const v = lies(vDatei);
  const s = sicherung({ mitarbeiter: e.mitarbeiter, vorschau: v, version: e.version });
  s.erzeugtAm = jetzt();
  if (!s.vollstaendig) fehler(`die Sicherung ist unvollständig, es fehlen : ${s.fehlend.join(", ")} — anhalten`);
  const p = schreib("sicherung.json", s);
  console.log(`LOS-D1 sicherung : ${p} — ${s.anzahl} Zeile(n), Version ${s.version == null ? "unbekannt" : s.version}`);
}

// ─── 4 · DER RÜCKWEG ─────────────────────────────────────────────────────────
function befehlRueckweg() {
  const sDatei = wert("sicherung") || fehler("--sicherung <datei> fehlt");
  const r = rueckwegPlan(lies(sDatei));
  const p = schreib("rueckweg.json", { erzeugtAm: jetzt(), ...r });
  console.log(`LOS-D1 rueckweg : ${p}`);
  console.log(`  Weg 1 (Korb)      : ${r.weg1_korb.wie} — ${r.weg1_korb.anzahl} Zeile(n)`);
  console.log(`  Weg 2 (Sicherung) : ${r.weg2_sicherung.wie}`);
  if (!r.vollstaendig) fehler("die Sicherung war unvollständig — Weg 2 trägt nicht alles");
}

const befehle = { liste: befehlListe, vorschau: befehlVorschau, sicherung: befehlSicherung, rueckweg: befehlRueckweg };
if (!befehle[befehl]) {
  console.error("LOS-D1 : liste | vorschau | sicherung | rueckweg");
  console.error("  Dieses Skript wendet nichts an. Den Lauf macht der Deploy.");
  process.exit(2);
}
befehle[befehl]();
