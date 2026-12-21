#!/usr/bin/env node
// ============================================================
//  scripts/v2-mess/messen.mjs (plan 1217, V2-RACCORD LOT 7) — CONCEPT 16.4 : médiane et 95e percentile du calcul V2
//  sur des états RÉALISTES et INVENTÉS (src/modules/v2/anschluss/mess/grosseWelt.js), par le chemin des écrans
//  (rechnen.js `rechnenSchrittweise` : premier résultat, puis Doppelbelegungen, Vergleich, Krise).
//  Écrit docs/v2-1217/perf/MESSUNG-16-4.md (GÉNÉRÉ : ne pas éditer à la main).
//  Usage : node scripts/v2-mess/messen.mjs [--n 20] [--aus <fichier>] [--an <clé>[,<clé>…]]
//  Mesuré dans Node (le conteneur), pas dans un navigateur : ordre de grandeur, à confirmer sur l'appareil.
// ============================================================
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { grosseWelt } from "../../src/modules/v2/anschluss/mess/grosseWelt.js";
import { _laufLeeren, echteVerdikte } from "../../src/modules/v2/anschluss/echt.js";
import { rechnenSchrittweise } from "../../src/modules/v2/anschluss/rechnen.js";
import { schalterLeserSetzen } from "../../src/lib/schalterKarte.js";

const R = join(dirname(fileURLToPath(import.meta.url)), "../..");
const arg = (n, d) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : d; };
const N = Number(arg("--n", 20));
const AUS = arg("--aus", join(R, "docs/v2-1217/perf/MESSUNG-16-4.md"));
// C2-PERF (lot 28) : `--an <clé>[,<clé>…]` mesure avec ces clés « an » (carte posée pour la mesure seulement) ; sans : carte vide = tout AUS, comme avant.
const AN = String(arg("--an", "") || "").split(",").map((x) => x.trim()).filter(Boolean);
if (AN.length) schalterLeserSetzen(() => Object.fromEntries(AN.map((k) => [k, "an"])));
const HEUTE = "2026-12-15";
const GROESSEN = [
  { id: "klein", name: "klein (Übung Kap. 09)", kaesten: 4, personen: 12 },
  { id: "realistisch", name: "realistisch (volle Woche)", kaesten: 30, personen: 90 },
  { id: "gross", name: "groß (doppelte Woche)", kaesten: 60, personen: 180 },
];
const ZIEL_INTERAKTION = 300, ZIEL_ERSTES = 5000;

const quantil = (xs, q) => { const s = [...xs].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.ceil(q * s.length) - 1)]; };
const ms = (x) => `${Math.round(x)} ms`;
const sofort = () => Promise.resolve();

async function einmal(g, seed) {
  _laufLeeren();
  const stand = grosseWelt({ kaesten: g.kaesten, personen: g.personen, seed });
  const t0 = performance.now();
  const e = await rechnenSchrittweise(stand, { heute: HEUTE, pause: sofort });
  const gesamt = performance.now() - t0;
  const t1 = performance.now(); echteVerdikte(stand, { heute: HEUTE }); const warm = performance.now() - t1;
  const bloecke = Object.values(e.dauer);
  return { erstes: e.dauer.lage, gesamt, block: Math.max(...bloecke), warm, schritte: bloecke.length, masse: stand.masse, status: e.status,
    verdikte: e.lage.summe.schichten, doppelt: e.doppelt.gesamt };
}

const zeilen = [];
for (const g of GROESSEN) {
  await einmal(g, 1);   // échauffement (JIT), non compté
  const runs = [];
  for (let i = 0; i < N; i += 1) runs.push(await einmal(g, 1217 + i));
  const m = (k) => runs.map((r) => r[k]);
  zeilen.push({ g, runs, p: Object.fromEntries(["erstes", "gesamt", "block", "warm"].map((k) => [k, { p50: quantil(m(k), 0.5), p95: quantil(m(k), 0.95) }])) });
  process.stdout.write(`${g.id}: ${N} Läufe\n`);
}

const urteil = (x, ziel) => (x <= ziel ? "erreicht" : "nicht erreicht");
const md = [
  "# V2 · Messung Rechenzeit (Konzept 16.4)",
  "",
  "> GÉNÉRÉ par `node scripts/v2-mess/messen.mjs` — ne pas éditer à la main.",
  `> Gemessen: ${new Date().toISOString()} · Node ${process.version} · ${N} Läufe je Größe (+1 Aufwärmlauf, nicht gezählt) · erfundene Zustände (grosseWelt.js, Saat 1217…).`,
  "> Gemessen im Container (Node), nicht im Browser: Größenordnung, auf dem Gerät zu bestätigen.",
  ...(AN.length ? [`> Schalter für die Messung auf „an“: ${AN.map((k) => `\`${k}\``).join(", ")} (sonst alle AUS).`] : []),
  "",
  "Weg der Bildschirme: `rechnenSchrittweise` — (1) Plan lesen und prüfen = erstes nutzbares Ergebnis (Lage), (2) jede Doppelbelegung einzeln, (3) Vergleich P0/P1, (4) Krise. Zwischen zwei Schritten wird die Hand zurückgegeben; „Abbrechen“ greift zwischen zwei Schritten.",
  "",
  "| Größe | Baustellen | Schichten | Posten | Personen | Doppelbelegungen (Median) | erstes Ergebnis p50 / p95 | alles p50 / p95 | längster Block p50 / p95 | erneut lesen (Cache) p50 / p95 |",
  "|---|---|---|---|---|---|---|---|---|---|",
  ...zeilen.map(({ g, runs, p }) => {
    const mm = runs[0].masse;
    return `| ${g.name} | ${mm.kaesten} | ${quantil(runs.map((r) => r.masse.schichten), 0.5)} | ${quantil(runs.map((r) => r.masse.posten), 0.5)} | ${mm.personen} | ${quantil(runs.map((r) => r.doppelt), 0.5)} | ${ms(p.erstes.p50)} / ${ms(p.erstes.p95)} | ${ms(p.gesamt.p50)} / ${ms(p.gesamt.p95)} | ${ms(p.block.p50)} / ${ms(p.block.p95)} | ${ms(p.warm.p50)} / ${ms(p.warm.p95)} |`;
  }),
  "",
  "## Gegen die Entwurfsziele (16.4: nicht gemessene Hypothesen)",
  "",
  `| Größe | erstes nutzbares Ergebnis < 5 s (p95) | lokale Interaktion < 300 ms (Cache, p95) | längster Block < 300 ms (p95) |`,
  "|---|---|---|---|",
  ...zeilen.map(({ g, p }) => `| ${g.name} | ${urteil(p.erstes.p95, ZIEL_ERSTES)} (${ms(p.erstes.p95)}) | ${urteil(p.warm.p95, ZIEL_INTERAKTION)} (${ms(p.warm.p95)}) | ${urteil(p.block.p95, ZIEL_INTERAKTION)} (${ms(p.block.p95)}) |`),
  "",
  "## Lesart",
  "",
  "- Ein Rechenschritt läuft am Stück: der längste Block ist die Zeit, in der die Seite nicht reagiert, und die Zeit bis „Abbrechen“ greift.",
  "- Über 300 ms: der Schritt „Plan prüfen“ (gemeinsame Besetzung aller Schichten) ist der Engpass; nächster Hebel: diesen Schritt in einen Worker verlegen oder nur die geänderten Objekte neu rechnen (16.8, `neuberechnen.js`).",
  "- „erneut lesen“: derselbe Zustand, derselbe Tag → derselbe Rechenlauf aus dem Cache (kein zweiter Rechenlauf, LOT 6).",
  "",
];
mkdirSync(dirname(AUS), { recursive: true });
writeFileSync(AUS, md.join("\n"));
process.stdout.write(`${AUS}\n`);
