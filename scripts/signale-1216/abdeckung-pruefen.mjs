#!/usr/bin/env node
// =============================================================================
// C8 K6 (REPRISE, 17.12.2026) — signaux ↔ catalogue. Contrôle, dans les deux sens :
//  ① chaque signal de signalPlan.js mène à un pas EXISTANT du catalogue posé (katalog-sql.mjs zeilen(), la porte de
//    20261216400000 ; ids moteur, motorId) — ou dit pourquoi il n'en a pas (ohneAblauf) ; « * » : tout pas qui attend ;
//  ② chaque Ablauf DÉCLENCHABLE (1er pas : ereignis, folge, zeitplan) est cité par un signal, ou classé un à un dans
//    abdeckung-1217.json (raison relue dans le code) ; une classe « geschwister » nomme un signal qui existe.
// Écrit docs/plan-1217/K6-abdeckung.md. Usage : node scripts/signale-1216/abdeckung-pruefen.mjs [--check]
// =============================================================================
import fs from "node:fs";
import path from "node:path";
import { SIGNALE } from "../../src/modules/signale1216/signalPlan.js";
import { zeilen } from "../adapt-jumeau-1216/katalog-sql.mjs";
import { motorId } from "../../src/lib/zwilling/motorId1217.js";

const WURZEL = process.cwd();
const ZIEL = path.join(WURZEL, "docs/plan-1217/K6-abdeckung.md");
const KLASSEN = JSON.parse(fs.readFileSync(path.join(WURZEL, "scripts/signale-1216/abdeckung-1217.json"), "utf8"));
const GEN = JSON.parse(fs.readFileSync(path.join(WURZEL, "src/modules/planspiel1215/lesen/ablaeufeV2_1216.gen.json"), "utf8"));
export const AUSLOESBAR = Object.freeze(["ereignis", "folge", "zeitplan"]);
const mSchritt = (ref) => { const [a, n] = String(ref).split("#"); return `${motorId(a)}#${n}`; };

export function pruefen() {
  const kat = zeilen();
  const schritte = new Set(kat.map((r) => `${r.ablauf_id}#${r.nr}`));
  const typen = new Set(SIGNALE.map((s) => s.typ));
  const fehler = [];
  // ①
  const signale = SIGNALE.map((s) => {
    if (s.ablauf === "*") return { typ: s.typ, stand: "stern" };
    if (s.ablauf == null) { if (!String(s.ohneAblauf || "").trim()) fehler.push(`① ${s.typ} : sans pas et sans raison`); return { typ: s.typ, stand: "ohne", grund: s.ohneAblauf }; }
    if (!schritte.has(mSchritt(s.ablauf))) { fehler.push(`① ${s.typ} → ${s.ablauf} : pas absent du catalogue`); return { typ: s.typ, stand: "fehlt" }; }
    return { typ: s.typ, stand: "ok", ablauf: s.ablauf };
  });
  // ②
  const zitiert = new Set(SIGNALE.filter((s) => s.ablauf && s.ablauf !== "*").map((s) => motorId(s.ablauf.split("#")[0])));
  const ausloesbar = GEN.ablaeufe.filter((a) => AUSLOESBAR.includes(a.schritte[0]?.ausloeser?.art));
  const offen = ausloesbar.filter((a) => !zitiert.has(motorId(a.id)));
  for (const a of offen) if (!KLASSEN.ablaeufe[a.id]) fehler.push(`② ${a.id} : déclenchable, sans signal, non classé`);
  const ids = new Set(offen.map((a) => a.id));
  for (const [id, [k, grund]] of Object.entries(KLASSEN.ablaeufe)) {
    if (!ids.has(id)) fehler.push(`② ${id} : classé mais n'est plus un Ablauf déclenchable sans signal`);
    if (!(k in KLASSEN._klassen)) fehler.push(`② ${id} : classe inconnue ${k}`);
    if (!String(grund || "").trim()) fehler.push(`② ${id} : sans raison`);
    if (k === "geschwister" && ![...typen].some((t) => new RegExp(`\\b${t}\\b`).test(grund))) fehler.push(`② ${id} : « geschwister » sans signal existant nommé`);
  }
  return { signale, ausloesbar: ausloesbar.length, zitiert: ausloesbar.length - offen.length, offen, fehler };
}

export function bericht() {
  const r = pruefen();
  const z = (k) => Object.values(KLASSEN.ablaeufe).filter(([x]) => x === k).length;
  const luecken = Object.entries(KLASSEN.ablaeufe).filter(([, [k]]) => k === "luecke");
  return `# K6 · signaux ↔ catalogue (GÉNÉRÉ par node scripts/signale-1216/abdeckung-pruefen.mjs)

## ① chaque signal mène à un pas du catalogue posé
${r.signale.length} signaux : ${r.signale.filter((s) => s.stand === "ok").length} vers un pas existant (ids moteur), ${r.signale.filter((s) => s.stand === "stern").length} « * » (tout pas qui attend), ${r.signale.filter((s) => s.stand === "ohne").length} sans pas avec raison, ${r.signale.filter((s) => s.stand === "fehlt").length} vers un pas absent.
${r.signale.filter((s) => s.stand === "ohne").map((s) => `- ${s.typ} : ${s.grund}`).join("\n")}

## ② chaque Ablauf déclenchable a son signal
${r.ausloesbar} Abläufe déclenchables (1er pas : ${AUSLOESBAR.join(", ")}) ; ${r.zitiert} cités par un signal ; ${r.offen.length} classés :
${Object.entries(KLASSEN._klassen).map(([k, t]) => `- **${k}** (${z(k)}) : ${t}`).join("\n")}

### Trous réels (classe luecke) — décision demandée : il faut un émetteur dans le code
${luecken.map(([id, [, g]]) => `- ${id} : ${g}`).join("\n") || "- aucun"}

## Contrôle
${r.fehler.length ? r.fehler.map((f) => `- ✗ ${f}`).join("\n") : "- aucun écart"}
`;
}

const istHaupt = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname);
if (istHaupt) {
  const r = pruefen();
  const t = bericht();
  if (process.argv.includes("--check")) {
    if (!fs.existsSync(ZIEL) || fs.readFileSync(ZIEL, "utf8") !== t) { console.error("abdeckung : périmé : docs/plan-1217/K6-abdeckung.md"); process.exit(1); }
    if (r.fehler.length) { console.error(r.fehler.join("\n")); process.exit(1); }
    console.log("abdeckung : à jour, aucun écart");
  } else {
    fs.writeFileSync(ZIEL, t);
    console.log(`abdeckung : ${r.signale.length} signaux, ${r.ausloesbar} déclenchables, ${r.offen.length} classés, ${r.fehler.length} écart(s)`);
  }
}
