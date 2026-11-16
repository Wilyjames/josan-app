#!/usr/bin/env node
// ============================================================
//  QCM D13 (30.10.2026) — DIE IDENTITÄT DER PERSONEN, IN ETAPPEN.
//
//  Antwort des Inhabers, wörtlich : « a) Oui, par étapes ».
//
//  Eine Plan-Zelle nennt ihre Person mit einem Text; die Paie findet den
//  Menschen darum PAR SON NOM, und ein Leerzeichen zu viel liess seine
//  Zuschläge fallen (Defekt n°320). Dieses Werkzeug gibt den Zellen ihre
//  Kennung — ETAPPE FÜR ETAPPE, und keine Etappe nimmt die Arbeit der
//  nächsten vorweg :
//    ① ZÄHLEN (der Standard) — nur lesen.
//    ② DIE EINDEUTIGEN — die Kennung der eindeutigen lebenden Fiche, nur in
//      ein LEERES Feld.
//    ③ DIE AUSGESCHIEDENEN — die Kennung aus dem Austritts-Register.
//    ④ FÜR DIE HAND — mehrdeutig oder unbekannt. Diese Etappe SCHREIBT NIE;
//      wer `--anwenden` dazu schreibt, bekommt einen Refus mit Grund. Zwei
//      Fichen mit demselben Namen beantwortet `find` mit der ersten; eine
//      Kennung darauf zu schreiben würde einen Zufall verfestigen. Das ist
//      der Fall, den der Inhaber unter D14 kennt : « Liste chiffrée pour
//      vous (sans noms), puis correction à la main ».
//
//  WAS JEDE SCHREIBENDE ETAPPE EINHÄLT, in dieser Reihenfolge :
//  zählen → Plan → PROBE (`planStimmt`; weicht eine Zahl ab, hält der Lauf
//  an) → SICHERUNG → schreiben → NACHZÄHLEN an der Welt selbst und
//  vergleichen. Eine Kennung, die schon da steht, wird nie überschrieben
//  (dieselbe Grenze wie D12, « sans écraser »).
//
//  DIE NAMEN SIND DATEN, KEINE ANZEIGE. Auf der Konsole stehen Zahlen und
//  Zell-Schlüssel (`b2:t3:p0`). Die Namen stehen nur in `--json`, dem
//  Befund, der neben den Daten liegt, für die Hand, die sie korrigiert.
//
//  DER SCHREIBWEG GEHÖRT DER DEPLOY-SITZUNG. `scripts/qcm/d13-quelle.mjs`
//  liefert `wochen(welt)` und `stammdaten(welt)` (nur lesend) und, für
//  `--anwenden`, `sicherung` und `kennungSetzen`. Fehlt die Datei, gibt es
//  einen Refus mit Grund — dieses Werkzeug hat keinen eigenen Zugang.
//
//  Usage :
//    node scripts/qcm/d13-personen-identitaet.mjs staging
//    node scripts/qcm/d13-personen-identitaet.mjs staging --etappe 4 --json hand.json
//    node scripts/qcm/d13-personen-identitaet.mjs staging --etappe 2 --anwenden
//    node scripts/qcm/d13-personen-identitaet.mjs production --etappe 2 --anwenden --produktion-bestaetigt
//
//  Ausgang 0 = gelesen bzw. geschrieben und die Zahlen stimmen ; 1 = Refus,
//  Probe gescheitert oder Zählung abweichend.
//  Bank : src/__tests__/qcm/d13-personen-identitaet.test.js
// ============================================================
import process from "node:process";
import { writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { ETAPPEN, etappeVon, etappenPlan, planStimmt, ohneNamen }
  from "../../src/lib/planung/personenIdentitaet.js";

export const SCHALTER = Object.freeze(["--etappe", "--anwenden", "--produktion-bestaetigt", "--json"]);

/** Der Refus, oder null. Rein, für die Bank. */
export function argumenteFehler({ welt, etappe = 1, anwenden = false,
  produktionBestaetigt = false, unbekannt = [] } = {}) {
  if (!["staging", "production"].includes(welt)) return "Welt muss staging oder production sein";
  if (unbekannt.length) return `Unbekannte Angabe: ${unbekannt.join(" ")}`;
  const et = etappeVon(etappe);
  if (!et) return `--etappe muss eine von ${ETAPPEN.map((e) => e.nr).join(", ")} sein`;
  if (anwenden && !et.schreibt) {
    return et.nr === 4
      ? "Etappe 4 schreibt nicht. Der Inhaber hat zu D13 « par étapes » entschieden, und diese Etappe "
        + "ist die Liste für die Hand: ein mehrdeutiger Name (zwei Fichen) würde sonst die Kennung der "
        + "ERSTEN bekommen, also einen Zufall. Siehe D14: « Liste chiffrée pour vous, puis correction à la main »."
      : `Etappe ${et.nr} (${et.name}) schreibt nicht — sie zählt. Zum Schreiben: --etappe 2 oder 3.`;
  }
  if (welt === "production" && anwenden && !produktionBestaetigt)
    return "Produktion nur mit --produktion-bestaetigt (nach der Messung im Staging)";
  return null;
}

/** Die Kommandozeile, rein. */
export function argumenteLesen(argv = []) {
  const rest = [...argv];
  const nimm = (name) => { const i = rest.indexOf("--" + name); return i >= 0 ? rest[i + 1] : null; };
  const etRoh = nimm("etappe");
  const anwenden = rest.includes("--anwenden");
  return {
    welt: rest.find((a) => !a.startsWith("--") && a !== etRoh) || "",
    etappe: etRoh == null ? 1 : Number(etRoh),
    anwenden, vorschau: !anwenden,
    produktionBestaetigt: rest.includes("--produktion-bestaetigt"),
    json: nimm("json"),
    unbekannt: rest.filter((a) => a.startsWith("--") && !SCHALTER.includes(a)),
  };
}

/** Der Bericht, rein: aus den Wochen, den Stammdaten und der Etappe. */
export function bericht(wochen, sd, etappe = 1, { jetzt = Date.now() } = {}) {
  const plan = etappenPlan(wochen, sd, etappe);
  return {
    gelesen_am: new Date(jetzt).toISOString(),
    plan, probe: planStimmt(plan), zusammenfassung: ohneNamen(plan),
    sicherung: "Vor jeder Schreibung ein Foto der Zeile, die angefasst wird; der Rückweg setzt sie "
      + "zurück. Eine Kennung, die schon da steht, wird nie überschrieben.",
    naechster_schritt: "Erst Etappe 1 zählen, dann 2, dann 3; Etappe 4 bleibt die Liste für die Hand. "
      + "Die Leser von Namen auf Kennungen umzustellen ist ein eigenes Los (QCM D13).",
  };
}

/** Die Zeilen für die Konsole: Zahlen und Schlüssel, NIE Namen. Rein. */
export function berichtZeilen(b) {
  const z = b.plan.zaehlung, et = b.plan.etappe;
  const out = [];
  out.push(`Etappe ${et ? et.nr + " · " + et.name : "?"} — ${et ? et.was : ""}`);
  out.push(`Zellen mit Namen ${z.mit_name} · schon mit Kennung ${z.hat_schon_kennung}`
    + ` · eindeutig ${z.eindeutig} · ausgeschieden ${z.ausgeschieden}`
    + ` · mehrdeutig ${z.mehrdeutig} · unbekannt ${z.unbekannt} · Fiche ohne Kennung ${z.fiche_ohne_kennung}`);
  out.push(`Befehle ${b.plan.befehle.length} · für die Hand ${b.plan.fuer_die_hand.length}`);
  for (const c of b.zusammenfassung.befehle) out.push(`  SETZT  : ${c.woche} ${c.schluessel} ${c.feld}`);
  for (const h of b.zusammenfassung.fuer_die_hand) out.push(`  HAND   : ${h.woche} ${h.schluessel} ${h.feld} · ${h.grund}`);
  out.push(`Probe : ${b.probe.ok ? "stimmt" : "HÄLT AN — " + b.probe.grund}`);
  return out;
}

async function hauptlauf(argv) {
  const a = argumenteLesen(argv);
  const nein = argumenteFehler(a);
  if (nein) { console.error("REFUS: " + nein); return 1; }

  const quelle = await import("./d13-quelle.mjs").catch(() => ({}));
  if (typeof quelle.wochen !== "function" || typeof quelle.stammdaten !== "function") {
    console.error("REFUS: keine Lesequelle. `scripts/qcm/d13-quelle.mjs` muss `wochen(welt)` "
      + "(die entfalteten Wochen aus `plan:week:*`) und `stammdaten(welt)` (`app:stammdaten`) NUR LESEND "
      + "liefern (für --anwenden ausserdem `sicherung(welt, lauf, befehle)` und "
      + "`kennungSetzen(welt, lauf, befehle)`). Sie gehört in die Deploy-Sitzung, die die Zugänge hat.");
    return 1;
  }
  const wochen = await quelle.wochen(a.welt);
  const sd = await quelle.stammdaten(a.welt);
  const b = bericht(Array.isArray(wochen) ? wochen : [], sd || {}, a.etappe);
  console.log(`QCM D13 · ${a.welt} · ${a.anwenden ? "ANWENDEN" : "Vorschau (nichts geschrieben)"}`);
  for (const z of berichtZeilen(b)) console.log(z);
  if (a.json) { writeFileSync(a.json, JSON.stringify(b, null, 1)); console.log(`  Befund (mit Namen): ${a.json}`); }

  if (!a.anwenden) { console.log("  Nichts geschrieben. " + b.naechster_schritt); return 0; }
  if (!b.probe.ok) { console.error("REFUS: die Probe hält den Lauf an — " + b.probe.grund); return 1; }
  if (typeof quelle.sicherung !== "function" || typeof quelle.kennungSetzen !== "function") {
    console.error("REFUS: --anwenden braucht `sicherung` und `kennungSetzen` in d13-quelle.mjs. "
      + "Ohne Foto wird nichts geschrieben.");
    return 1;
  }
  if (!b.plan.befehle.length) { console.log("  Nichts zu tun. Keine Zelle angefasst."); return 0; }
  const lauf = (quelle.laufId && quelle.laufId()) || new Date().toISOString();
  const fotos = await quelle.sicherung(a.welt, lauf, b.plan.befehle);
  console.log(`  Sicherung: ${fotos} Zeile(n) fotografiert (Lauf ${lauf})`);
  if (!Number(fotos)) { console.error("REFUS: keine Zeile fotografiert. Ohne Foto wird nichts geschrieben."); return 1; }
  const geschrieben = await quelle.kennungSetzen(a.welt, lauf, b.plan.befehle);
  console.log(`  Geschrieben: ${geschrieben} Zelle(n)`);

  // Nachzählen an der Welt selbst, nicht an der eigenen Rechnung.
  const nachWochen = await quelle.wochen(a.welt);
  const nach = bericht(Array.isArray(nachWochen) ? nachWochen : [], sd || {}, a.etappe);
  const fall = a.etappe === 2 ? "eindeutig" : "ausgeschieden";
  const sollKennung = b.plan.zaehlung.hat_schon_kennung + b.plan.befehle.length;
  console.log(`  Zählung nachher: mit Kennung ${nach.plan.zaehlung.hat_schon_kennung} (erwartet ${sollKennung})`
    + ` · ${fall} ${nach.plan.zaehlung[fall]} (erwartet 0)`);
  if (nach.plan.zaehlung.hat_schon_kennung !== sollKennung || nach.plan.zaehlung[fall] !== 0) {
    console.error("REFUS: die Zählung nachher weicht ab. Rückweg: die Fotos des Laufs " + lauf);
    return 1;
  }
  console.log("  Die Zahlen stimmen. " + nach.naechster_schritt);
  return 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  hauptlauf(process.argv.slice(2)).then((c) => process.exit(c), (e) => { console.error(e); process.exit(1); });
}
