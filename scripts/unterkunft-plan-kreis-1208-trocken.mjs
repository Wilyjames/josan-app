#!/usr/bin/env node
// =============================================================================
// 08.12.2026 · M3 · clé unterkunft:plan_kreis_1208 — COMPTAGE À BLANC (lecture seule), avant d'allumer la clé.
// Rien n'est écrit, nulle part ; la sortie ne porte QUE des nombres (aucun nom, aucun identifiant).
//
// Ce qui est compté, avec les fonctions MÊMES du client (pas une copie) :
//  ① D1 · les dossiers de suite que le veilleur poserait au passage à AN
//       (src/modules/unterkunft/planKreis.js#bedarfFolgeDossiers), et le nombre de cases EL qui en produisent ;
//  ② D5 · les dossiers « Unterkunft freigegeben » sans identifiant résolu : tous (ohneKonto), et ceux qui
//       sonneraient chez dispo:unterkunft sous la clé (encore actuels : bis, sinon von, ≥ aujourd'hui Berlin)
//       (src/modules/unterkunft/planFreigabe.js#freigabeGlocken).
//
// USAGE (deux temps, rien n'est lu en base par le script lui-même)
//   node scripts/unterkunft-plan-kreis-1208-trocken.mjs
//       → imprime le SQL d'export, à lancer dans l'éditeur SQL / psql : « begin transaction read only; » …
//         « rollback; ». Il rend UNE ligne JSON { clé : valeur } des clés lues. L'enregistrer dans un fichier
//         LOCAL (il contient des données personnelles : ne pas le committer, l'effacer après).
//   node scripts/unterkunft-plan-kreis-1208-trocken.mjs --export export.json [--heute AAAA-MM-JJ]
//       → compte depuis cet export ; imprime un JSON de nombres seulement.
// =============================================================================
import fs from "node:fs";
import process from "node:process";
import { fileURLToPath } from "node:url";

export const SCHLUESSEL = Object.freeze(["app:stammdaten", "state:unterkunft", "state:unterkunft:elmarke", "state:unterkunft_entscheidungen"]);

export function exportSql() {
  return `begin transaction read only;
select jsonb_object_agg(s.key, to_jsonb(s.value)) as export   -- la valeur en TEXTE : une valeur illisible n'interrompt pas l'export
  from public.app_state s
 where s.key in (${SCHLUESSEL.map((k) => `'${k}'`).join(", ")})
    or s.key like 'plan:week:%';
rollback;
`;
}

/** Le comptage, pur : `roh` = { clé : valeur } (valeurs déjà décodées). */
export async function zaehlen(roh, heute) {
  const { unpackWeek } = await import("../src/lib/woche.js");
  const { bedarfFolgeDossiers } = await import("../src/modules/unterkunft/planKreis.js");
  const { freigabeGlocken, UK_FREIGABE_PRAEFIX } = await import("../src/modules/unterkunft/planFreigabe.js");
  const r = {};
  for (const [k, v] of Object.entries(roh && typeof roh === "object" ? roh : {})) {
    if (typeof v !== "string") { r[k] = v; continue; }
    try { r[k] = JSON.parse(v); } catch { r[k] = null; }   // illisible : comptée comme absente (le meneur sortirait en « illisible »)
  }
  const weeks = Object.entries(r).filter(([k, v]) => k.startsWith("plan:week:") && v && typeof v === "object")
    .map(([, v]) => { try { return unpackWeek(v); } catch { return null; } }).filter(Boolean);
  const sd = r["app:stammdaten"] || {};
  const marken = (r["state:unterkunft:elmarke"] || {}).marken || [];
  const dossiers = (r["state:unterkunft_entscheidungen"] || {}).entscheidungen || [];
  const unterkuenfte = (r["state:unterkunft"] || {}).unterkuenfte || [];
  const folge = bedarfFolgeDossiers({ weeks, marken: marken.filter(Boolean), dossiers: dossiers.filter(Boolean), unterkuenfte, heute });
  const kasten = new Set(folge.map((d) => `${d.mitarbeiterId || d.mitarbeiterName}@${d.baustelle}`));
  const f = freigabeGlocken({ entscheidungen: dossiers.filter(Boolean), mitarbeiter: sd.mitarbeiter || [], kreis: true, heute });
  return {
    heute,
    gelesen: { wochen: weeks.length, el_marken: marken.length, dossiers: dossiers.length, unterkuenfte: unterkuenfte.length },
    d1_folge_dossiers: folge.length,
    d1_el_marken_mit_folge: kasten.size,
    d5_ohne_konto_alle: f.ohneKonto.length,
    d5_glocken_unter_an: f.lot.filter((n) => String(n.id).startsWith(`${UK_FREIGABE_PRAEFIX}ohne-id:`)).length,
  };
}

const istHaupt = process.argv[1] && fileURLToPath(import.meta.url) === fs.realpathSync(process.argv[1]);
if (istHaupt) {
  const a = process.argv.slice(2);
  const i = a.indexOf("--export");
  if (i < 0) { process.stdout.write(exportSql()); process.exit(0); }
  const h = a.indexOf("--heute");
  const heute = h >= 0 ? a[h + 1] : new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
  let roh = JSON.parse(fs.readFileSync(a[i + 1], "utf8"));
  if (Array.isArray(roh)) roh = roh[0];
  if (roh && roh.export) roh = roh.export;
  console.log(JSON.stringify(await zaehlen(roh, heute), null, 1));
}
