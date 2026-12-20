#!/usr/bin/env node
// Z1 · Konzept Zeile 7 (13.12.2026) — engendre docs/zwilling/FAEHIGKEITEN-1213.md depuis
// src/modules/zwillingRegler/verhalten/faehigkeiten.js (matrice écran × douze capacités, calculée, jamais à la main).
//   node scripts/zwilling/faehigkeiten-liste.mjs          (écrit le fichier)
//   node scripts/zwilling/faehigkeiten-liste.mjs --check  (code 1 si le fichier est périmé)
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { MODUL_KARTE } from "../../src/modules/zwillingRegler/etape5/modulKarte.js";
import { VERHALTEN } from "../../src/modules/zwillingRegler/verhalten/register.js";
import {
  FAEHIGKEITEN, FAEHIGKEIT_IDS, VERHALTEN_FAEHIGKEITEN, ZUSATZ_JE_VIEW, IMPAKT_JE_VIEW, QUELLE,
  faehigkeitenJeAnsicht, faehigkeitenSummen, verhaltenDerAnsicht,
} from "../../src/modules/zwillingRegler/verhalten/faehigkeiten.js";

export const ZIEL = "docs/zwilling/FAEHIGKEITEN-1213.md";
const wurzel = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const zelle = (s) => String(s).replace(/\|/g, "\\|").replace(/\n/g, " ");

export function text() {
  const matrix = faehigkeitenJeAnsicht();
  const summen = faehigkeitenSummen(matrix);
  const kopf = `| Schirm | ${FAEHIGKEITEN.map((f) => f.nr).join(" | ")} | Σ |`;
  const linie = `|---|${FAEHIGKEITEN.map(() => ":-:").join("|")}|:-:|`;
  const bereiche = [];
  for (const [v, m] of Object.entries(MODUL_KARTE)) {
    let b = bereiche.find((x) => x.name === m.bereich);
    if (!b) { b = { name: m.bereich, zeilen: [] }; bereiche.push(b); }
    const z = matrix[v];
    const marke = m.ohneBand ? " (ohne Bande)" : m.schutz === "lohn" ? " (Lohnschutz)" : "";
    b.zeilen.push(`| \`${v}\` ${zelle(m.modul)}${marke} | ${FAEHIGKEIT_IDS.map((f) => (z[f].da ? "✓" : z[f].halb ? "½" : "·")).join(" | ")} | ${summen.jeAnsicht[v]} |`);
  }
  const tabellen = bereiche.map((b) => `### ${b.name}\n\n${kopf}\n${linie}\n${b.zeilen.join("\n")}`).join("\n\n");

  const summenZeilen = FAEHIGKEITEN.map((f) => `| ${f.nr} | ${f.name} | ${summen.jeFaehigkeit[f.id]} / ${summen.ansichten}${summen.halbJeFaehigkeit[f.id] ? ` (+ ${summen.halbJeFaehigkeit[f.id]} ½)` : ""} |`).join("\n");
  const mitBand = Object.keys(MODUL_KARTE).filter((v) => !MODUL_KARTE[v].ohneBand);
  const min = Math.min(...mitBand.map((v) => summen.jeAnsicht[v]));
  const wenigste = mitBand.filter((v) => summen.jeAnsicht[v] === min).map((v) => `\`${v}\``).join(", ");

  const benutzt = [...new Set(Object.keys(MODUL_KARTE).flatMap((v) => (MODUL_KARTE[v].ohneBand ? [] : verhaltenDerAnsicht(v))))].sort();
  const tagZeilen = benutzt.map((id) => {
    const t = VERHALTEN_FAEHIGKEITEN[id];
    const fs = t.f.length ? t.f.map((f) => FAEHIGKEITEN.find((x) => x.id === f).nr).sort((a, b) => a - b).join(", ") : "—";
    const views = Object.keys(MODUL_KARTE).filter((v) => !MODUL_KARTE[v].ohneBand && verhaltenDerAnsicht(v).includes(id)).map((v) => `\`${v}\``).join(", ");
    return `| \`${id}\` | ${fs} | ${zelle(t.warum)} | \`${VERHALTEN[id].datei}\` | ${views} |`;
  }).join("\n");
  const zusatz = Object.entries(ZUSATZ_JE_VIEW).map(([v, z]) => `\`${v}\`: ${z.ids.map((i) => `\`${i}\``).join(", ")}`).join("; ");
  const impakt = Object.entries(IMPAKT_JE_VIEW).map(([v, i]) => `\`${v}\` (${i.text}, \`${i.datei}\`)`).join(", ");

  return `# Die zwölf Fähigkeiten des Zwillings — Schirm für Schirm, belegt

FICHIER ENGENDRÉ par \`scripts/zwilling/faehigkeiten-liste.mjs\` depuis
\`src/modules/zwillingRegler/verhalten/faehigkeiten.js\` — ne pas éditer à la main (\`--check\` : code 1 si périmé).
Banc : \`src/modules/zwillingRegler/__tests__/faehigkeiten-1213.test.js\` (chaque ✓ est vérifié fichier par fichier).

✓ = belegt (Bande unter \`zwilling:modul_band_1213\`, Verhalten unter \`zwilling:modul_verhalten_1213\`) · \`·\` = geplant
oder nicht anwendbar. Im Zweifel steht \`·\`.

## Die zwölf Fähigkeiten (Konzept § 5)

${FAEHIGKEITEN.map((f) => `${f.nr}. **${f.name}** — ${f.text}`).join("\n")}

## Matrix je Bereich

${tabellen}

## Summen

${summen.ansichten} Schirme mit Bande (die ${Object.keys(MODUL_KARTE).length - summen.ansichten} Zwilling-Ansichten ohne Bande zählen hier nicht), ${summen.gesamt} belegte Felder.

| Nr. | Fähigkeit | Schirme ✓ |
|:-:|---|:-:|
${summenZeilen}

Schirme mit den wenigsten Fähigkeiten (${min}): ${wenigste}.

## Legende und Quellen

- **½** — halb belegt, zählt nicht als ✓: 12 Antworten & Üben — „Frage an Josan“ (AssistentFrage) steht im Josan-Tiroir jedes Schirms
  (\`src/modules/smart/components/JosanTiroir.jsx\`, für Profile mit Assistent); Üben auf einer Kopie ist nicht belegt (Entscheid Z1, 13.12).

- **1 Sehen, 2 Verstehen, 6 Empfehlen** — auf jedem Schirm mit Bande: Stand und „Zuerst“ (\`${QUELLE.band}\`),
  „Warum?“ (\`warumKette\`, \`${QUELLE.gesten}\`). Lohnschirme: nur der Fortschritt, „Warum?“ ohne erstes Ereignis.
- **7 Simulieren** — „Was wäre wenn?“ der Bande, wo \`modulKarte.simulator\` gesetzt ist (Knopf nur, wenn das Profil den
  Simulator erreicht); die Wirkungsvorschau (\`${QUELLE.impakt}\`) auf ${impakt}; dazu Verhalten mit Wirkung vor der Entscheidung.
- **10 Nachvollziehen** — „Verbunden“ der Bande, wo \`modulKarte.faden\` nicht leer ist (nie auf Lohnschirmen); dazu Verhalten
  des Verlaufs und festgehaltene Vorhersagen.
- **11 Lernen** — nur die Lektion aus der Erfahrung in der Wirkungsvorschau (Gedächtnis); dass der Zwilling seine Schwellen
  selbst korrigiert, ist auf keinem Schirm belegt.
- **3, 4, 5, 8** — nur aus Verhalten (\`codiert: true\`, Register \`src/modules/zwillingRegler/verhalten/register.js\`), Tabelle unten.
- **9 Handeln** — nur \`ln\`: „Unterschrift anfordern“ (Regel ln_unterschrift_fehlt, Katalogzeile ebf8ef5cfe, offenes
  LN-Postfach) und „LN anfordern“ — nur die erste Anforderung (Regel ln_fehlt, Katalogzeile ba5bb34441, offener Zeitraum-Schirm)
  laufen selbst ab Stufe 3 der Katalogzeile der Aktion (eine Hand, Anker art='band'), einmal, im Verlauf, mit Rückgängig.
  Sonst geplant: die beste Aktion öffnet nur ihre Stelle (\`verhalten/bandHandeln.js\`, Schalter zwilling:band_handeln_1213).
- **12 Antworten & Üben** — überall geplant: „Frage an Josan“ steht im Josan-Knopf der App-Hülle, Üben auf einer Kopie ist
  nicht belegt.
- Verhalten, die auf einem Schirm montiert sind, ohne dass seine Phrase sie ankündigt: ${zusatz}.

## Verhalten → Fähigkeiten

| Verhalten | Fähigkeiten | Begründung (aus der Regel) | Regel | Schirme |
|---|:-:|---|---|---|
${tagZeilen}
`;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const ziel = join(wurzel, ZIEL);
  const neu = text();
  if (process.argv.includes("--check")) {
    const alt = existsSync(ziel) ? readFileSync(ziel, "utf8") : "";
    if (alt !== neu) { console.error(`${ZIEL} ist veraltet — node scripts/zwilling/faehigkeiten-liste.mjs`); process.exit(1); }
    console.log(`${ZIEL} ist aktuell.`);
  } else {
    writeFileSync(ziel, neu);
    console.log(`${ZIEL} geschrieben.`);
  }
}
