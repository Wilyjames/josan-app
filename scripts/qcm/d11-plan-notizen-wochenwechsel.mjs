#!/usr/bin/env node
// ============================================================
//  QCM D11 (30.10.2026) — DIE NOTIZEN DER PLAN-ZELLEN, DIE DIE WOCHE
//  WECHSELN. VORSCHAU, SICHERUNG, PROBE, ZÄHLUNG VORHER/NACHHER.
//
//  Antwort des Inhabers, wörtlich : « a) Oui, avec sauvegarde, essai et
//  comptage avant/après ». Drei Worte, drei Pflichten, und dieses Werkzeug
//  hält sie in dieser Reihenfolge :
//    ① LESEN UND ZÄHLEN (`--vorschau`, der Standard) — nichts geschrieben.
//    ② PROBE : `planStimmt` rechnet nach, ob der Plan keine einzige Notiz
//      verlieren kann. Weicht eine Zahl ab, HÄLT DER LAUF AN, statt
//      weiterzuschreiben. Keine Probe, kein Schreiben.
//    ③ SICHERUNG : jede Zeile, die angefasst wird, wird VORHER fotografiert
//      — in `backfill_sicherungen` (Migration 20261031099400, « photo ligne
//      à ligne »), nicht in `sicherungen` : eine Teilaufnahme dort wäre
//      einen Klick davon entfernt, die ganze Datenbank durch eine Woche zu
//      ersetzen. Der Rückweg ist `jsonb_populate_record`, Zeile für Zeile.
//    ④ SCHREIBEN, dann NACHZÄHLEN und vergleichen.
//
//  WAS GESCHRIEBEN WIRD, UND WAS NIE :
//   · VERWAIST (die Notiz steht nur in der alten Woche) → sie zieht mit.
//   · DOPPELT (am Ziel steht Abdruck für Abdruck dieselbe Notiz) → die
//     Kopie in der alten Woche geht, nach der Sicherung.
//   · ABWEICHEND (am Ziel steht eine ANDERE Notiz) → NICHTS. Zwei
//     verschiedene Notizen sind zwei Aussagen von Menschen; dieser Lauf
//     überschreibt keine davon (« sans écraser », Entscheid D12). Sie
//     stehen auf der Liste für die Hand.
//  Die Gespenster-ZEILE selbst bleibt stehen: ob sie weg soll, ist die
//  Frage des Backfills (`p_loeschen`), nicht diese.
//
//  DER SCHREIBWEG GEHÖRT DER DEPLOY-SITZUNG. `scripts/qcm/d11-quelle.mjs`
//  liefert `zellen(welt)` (nur lesend) und, für `--anwenden`, `sicherung`
//  und `notizSetzen`. Fehlt die Datei, bekommt man einen Refus mit Grund —
//  dieses Werkzeug hat keinen eigenen Zugang zu einer Welt.
//
//  Usage :
//    node scripts/qcm/d11-plan-notizen-wochenwechsel.mjs staging
//    node scripts/qcm/d11-plan-notizen-wochenwechsel.mjs staging --json befund.json
//    node scripts/qcm/d11-plan-notizen-wochenwechsel.mjs staging --anwenden
//    node scripts/qcm/d11-plan-notizen-wochenwechsel.mjs production --anwenden --produktion-bestaetigt
//
//  Ausgang 0 = gelesen bzw. geschrieben und die Zahlen stimmen ; 1 = Refus,
//  Probe gescheitert oder Zählung abweichend. Eine nicht leere Liste ist
//  KEIN Fehler : sie ist das Ergebnis.
//  Bank : src/__tests__/qcm/d11-plan-notizen-wochenwechsel.test.js
// ============================================================
import process from "node:process";
import { writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { umzugsPlan, planStimmt, notizZaehlung, zelleLesen } from "../../src/lib/planung/notizenWochenwechsel.js";

export const SCHALTER = Object.freeze(["--vorschau", "--anwenden", "--produktion-bestaetigt", "--json"]);

/** Der Refus, oder null. Rein, für die Bank. */
export function argumenteFehler({ welt, anwenden = false, produktionBestaetigt = false, unbekannt = [] } = {}) {
  if (!["staging", "production"].includes(welt)) return "Welt muss staging oder production sein";
  if (unbekannt.length) return `Unbekannte Angabe: ${unbekannt.join(" ")}`;
  if (welt === "production" && anwenden && !produktionBestaetigt)
    return "Produktion nur mit --produktion-bestaetigt (nach der Messung im Staging)";
  return null;
}

/** Die Kommandozeile, rein. Ohne `--anwenden` ist es eine Vorschau. */
export function argumenteLesen(argv = []) {
  const rest = [...argv];
  const welt = rest.find((a) => !a.startsWith("--")) || "";
  const i = rest.indexOf("--json");
  const anwenden = rest.includes("--anwenden");
  return {
    welt, anwenden, vorschau: !anwenden,
    produktionBestaetigt: rest.includes("--produktion-bestaetigt"),
    json: i >= 0 ? rest[i + 1] : null,
    unbekannt: rest.filter((a) => a.startsWith("--") && !SCHALTER.includes(a)),
  };
}

/** Der Bericht, rein: aus den Zeilen und der Uhr, ohne I/O. */
export function bericht(rows, { jetzt = Date.now() } = {}) {
  const plan = umzugsPlan(rows);
  return {
    gelesen_am: new Date(jetzt).toISOString(),
    plan,
    probe: planStimmt(plan),
    sicherung: "backfill_sicherungen (Migration 20261031099400) — Foto Zeile für Zeile VOR dem Schreiben; "
      + "Rückweg: jsonb_populate_record aus `zeile`, Zeile für Zeile.",
    naechster_schritt: "Erst Staging, Zahlen vergleichen, dann Produktion mit --produktion-bestaetigt (QCM D11).",
  };
}

/** Die Zeilen in lesbaren Zeilen. Rein. */
export function berichtZeilen(b) {
  const p = b.plan, v = p.zaehlung.vorher, n = p.zaehlung.nachher;
  const out = [];
  out.push(`Zellen ${p.zellen} · davon mit Notiz ${v.mitNotiz} · Wochenwechsel ${p.gewechselt}`
    + ` (ohne Notiz ${p.gewechselt_ohne_notiz}) · fremde Zeilen ${p.fremde_zeilen} · ohne Beifahrer ${p.ohne_sidecar}`);
  out.push(`Notizen vorher ${v.notizen} (Hinweise ${v.hinweise} · Bemerkungen ${v.bemerkungen} · Kontakte ${v.kontakte})`);
  out.push(`Notizen nachher ${n.notizen} (Hinweise ${n.hinweise} · Bemerkungen ${n.bemerkungen} · Kontakte ${n.kontakte})`
    + ` · verloren ${p.zaehlung.verloren.length}`);
  for (const u of p.umzuege) out.push(`  ZIEHT MIT : ${u.key} → ${u.zielKey} (${u.datum}, ${u.notizen} Notiz(en))`);
  for (const d of p.doppel) out.push(`  KOPIE     : ${d.key} = ${d.zielKey} (${d.datum}) — die alte Notiz geht nach der Sicherung`);
  for (const a of p.abweichend) out.push(`  GELASSEN  : ${a.key} → ${a.zielKey} · ${a.grund} — für die Hand, nichts überschrieben`);
  for (const k of p.beifahrer_abweichend) out.push(`  BEFUND    : ${k} — der Beifahrer nennt eine andere Woche als der Schlüssel`);
  out.push(`Probe : ${b.probe.ok ? "stimmt" : "HÄLT AN — " + b.probe.grund}`);
  return out;
}

async function hauptlauf(argv) {
  const a = argumenteLesen(argv);
  const nein = argumenteFehler(a);
  if (nein) { console.error("REFUS: " + nein); return 1; }

  // Die Tür zur Welt öffnet sich NACH den Argumenten: ein falsch geschriebener
  // Aufruf erreicht keine Welt.
  const quelle = await import("./d11-quelle.mjs").catch(() => ({}));
  if (typeof quelle.zellen !== "function") {
    console.error("REFUS: keine Lesequelle. `scripts/qcm/d11-quelle.mjs` muss `zellen(welt)` ausführen und "
      + "die Zeilen { source_key, datum, notiz } aus `public.schichten` NUR LESEND liefern "
      + "(für --anwenden ausserdem `sicherung(welt, lauf, zeilen)` und `notizSetzen(welt, lauf, befehle)`). "
      + "Sie gehört in die Deploy-Sitzung, die die Zugänge hat.");
    return 1;
  }
  const rows = await quelle.zellen(a.welt);
  const b = bericht(Array.isArray(rows) ? rows : []);
  console.log(`QCM D11 · ${a.welt} · ${a.anwenden ? "ANWENDEN" : "Vorschau (nichts geschrieben)"}`);
  for (const z of berichtZeilen(b)) console.log(z);
  if (a.json) { writeFileSync(a.json, JSON.stringify(b, null, 1)); console.log(`  Befund: ${a.json}`); }

  if (!a.anwenden) { console.log("  Nichts geschrieben. " + b.naechster_schritt); return 0; }
  if (!b.probe.ok) { console.error("REFUS: die Probe hält den Lauf an — " + b.probe.grund); return 1; }
  if (typeof quelle.sicherung !== "function" || typeof quelle.notizSetzen !== "function") {
    console.error("REFUS: --anwenden braucht `sicherung` und `notizSetzen` in d11-quelle.mjs. "
      + "Ohne Foto wird nichts geschrieben.");
    return 1;
  }
  const lauf = (quelle.laufId && quelle.laufId()) || new Date().toISOString();
  const angefasst = [...b.plan.umzuege, ...b.plan.doppel];
  if (!angefasst.length) { console.log("  Nichts zu tun. Keine Zeile angefasst."); return 0; }
  const fotos = await quelle.sicherung(a.welt, lauf, angefasst.map((x) => x.key).concat(b.plan.umzuege.map((x) => x.zielKey)));
  console.log(`  Sicherung: ${fotos} Zeile(n) fotografiert (Lauf ${lauf})`);
  if (!Number(fotos)) { console.error("REFUS: keine Zeile fotografiert. Ohne Foto wird nichts geschrieben."); return 1; }
  const befehle = [
    ...b.plan.umzuege.map((u) => ({ tun: "umziehen", von: u.key, nach: u.zielKey })),
    ...b.plan.doppel.map((d) => ({ tun: "kopie_entfernen", von: d.key })),
  ];
  const geschrieben = await quelle.notizSetzen(a.welt, lauf, befehle);
  console.log(`  Geschrieben: ${geschrieben} Zeile(n)`);

  // Nachzählen an der Welt selbst, nicht an der eigenen Rechnung.
  const nachRows = await quelle.zellen(a.welt);
  const nachher = notizZaehlung((Array.isArray(nachRows) ? nachRows : []).map(zelleLesen).filter(Boolean));
  const soll = b.plan.zaehlung.nachher;
  console.log(`  Zählung nachher: Notizen ${nachher.notizen} (erwartet ${soll.notizen}) · `
    + `Zellen mit Notiz ${nachher.mitNotiz} (erwartet ${soll.mitNotiz})`);
  if (nachher.notizen !== soll.notizen || nachher.mitNotiz !== soll.mitNotiz) {
    console.error("REFUS: die Zählung nachher weicht ab. Rückweg: backfill_sicherungen, Lauf " + lauf);
    return 1;
  }
  console.log("  Die Zahlen stimmen. " + b.naechster_schritt);
  return 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  hauptlauf(process.argv.slice(2)).then((c) => process.exit(c), (e) => { console.error(e); process.exit(1); });
}
