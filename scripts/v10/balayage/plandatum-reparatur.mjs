// ============================================================
//  LA RÉPARATION DES DATES DU PLAN (Wortlaut 532, LAUF 4, lot K14).
//
//  plan_woche_schreiben (20261010100000) datait les semaines et les Schichten
//  de la VEILLE : le lundi arrivait comme un instant (minuit à Berlin) et se
//  lisait en UTC. La migration 20261011140000 corrige l'écrivain et pose
//  plan_datum_reparieren ; cet outil la joue, monde par monde.
//
//  NE RIEN FAIRE EST LE DÉFAUT : sans `--anwenden`, l'outil appelle la
//  réparation À BLANC et dit ce qu'elle toucherait (semaines, Schichten,
//  demandes de Kraftstoff à recompter) et ce qu'elle laisse (écarts d'un autre
//  genre). La production exige en plus `--produktion-bestaetigt`, après la
//  mesure du staging. `--zurueck` joue le chemin de retour (à blanc d'abord,
//  lui aussi).
//
//  L'outil REFUSE de réparer un monde où l'écrivain n'est pas corrigé : la
//  semaine réécrite le lendemain retomberait sur la veille.
//
//  Usage :
//    node scripts/v10/balayage/plandatum-reparatur.mjs staging
//    node scripts/v10/balayage/plandatum-reparatur.mjs staging --anwenden
//    node scripts/v10/balayage/plandatum-reparatur.mjs production
//    node scripts/v10/balayage/plandatum-reparatur.mjs production --anwenden --produktion-bestaetigt
//    node scripts/v10/balayage/plandatum-reparatur.mjs staging --zurueck            (retour, à blanc)
//    node scripts/v10/balayage/plandatum-reparatur.mjs staging --zurueck --anwenden
// ============================================================
import process from "node:process";
import { pathToFileURL } from "node:url";

/** Le refus, ou null. Pur, pour le banc. */
export function argumenteFehler({ welt, anwenden, produktionBestaetigt, unbekannt = [] }) {
  if (!["staging", "production"].includes(welt)) return "Welt muss staging oder production sein";
  if (unbekannt.length) return `Unbekannte Angabe: ${unbekannt.join(" ")}`;
  if (welt === "production" && anwenden && !produktionBestaetigt) {
    return "Produktion nur mit --produktion-bestaetigt (nach der Messung im Staging)";
  }
  return null;
}

export const SCHALTER = Object.freeze(["--anwenden", "--produktion-bestaetigt", "--zurueck"]);

const ZUSTAND = `select
  (select count(*) from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname in ('plan_montag', 'plan_datum_reparieren', 'plan_datum_reparatur_zurueck')) as funktionen_von_3,
  (select count(*) from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname = 'plan_woche_schreiben'
      and p.prosrc like '%plan_montag(%' and p.prosrc not like '%::timestamptz::date%') as schreiber_korrigiert,
  (select value::jsonb ->> 'planung' from public.app_config where key = 'read_from') as planung`;

const alsObjekt = (v) => (typeof v === "string" ? JSON.parse(v) : v) || {};
const zeile = (titel, o) => console.log(`${titel.padEnd(12)}: ` + Object.entries(o || {}).map(([k, v]) => `${k} ${v}`).join(" · "));

/** Ce que rend plan_datum_reparieren, dit en lignes lisibles. */
export function berichtZeilen(r) {
  const out = [];
  const z = (titel, o) => out.push(`${titel.padEnd(12)}: ` + Object.entries(o || {}).map(([k, v]) => `${k} ${v}`).join(" · "));
  z("Semaines", r.wochen);
  z("Schichten", r.schichten);
  out.push(`Kraftstoff  : ${r.kraftstoff_neu_zu_verbuchen ?? 0} demande(s) comptabilisée(s) à recompter`);
  for (const b of r.beispiele || []) out.push(`  exemple   : ${b.tabelle} ${b.tag}${b.wochentag == null ? "" : " t" + b.wochentag} ${b.ist} → ${b.soll}`);
  for (const b of r.nicht_angefasst || []) out.push(`  LAISSÉ    : ${b.befund} ${b.tabelle} ${b.tag}${b.wochentag == null ? "" : " t" + b.wochentag} porte ${b.ist}, voulu ${b.soll}`);
  return out;
}

async function main() {
  const args = process.argv.slice(2);
  const welt = args[0];
  const anwenden = args.includes("--anwenden");
  const produktionBestaetigt = args.includes("--produktion-bestaetigt");
  const zurueckWeg = args.includes("--zurueck");
  const unbekannt = args.slice(1).filter((a) => !SCHALTER.includes(a));
  const nein = argumenteFehler({ welt, anwenden, produktionBestaetigt, unbekannt });
  if (nein) { console.error(`REFUS : ${nein}`); process.exitCode = 2; return; }

  // La porte SQL ne s'ouvre qu'après les arguments : un appel mal formé ne
  // touche aucun monde.
  const { sql } = await import("./sql-mondes.mjs");
  const vorher = (await sql(welt, ZUSTAND))[0] || {};
  console.log(`Monde       : ${welt} · planung=${vorher.planung ?? "kv (absent)"}`);
  if (Number(vorher.funktionen_von_3) !== 3 || Number(vorher.schreiber_korrigiert) !== 1) {
    console.error("REFUS : la migration 20261011140000 n'est pas posée dans ce monde (plan_montag, la réparation ou l'écrivain corrigé manquent).");
    process.exitCode = 2; return;
  }

  if (zurueckWeg) {
    const r = alsObjekt((await sql(welt, `select public.plan_datum_reparatur_zurueck(${anwenden ? "true" : "false"}) as r`))[0]?.r);
    if (r.code === "nichts_zurueckzunehmen") { console.log("Rien à reprendre : aucun passage de la réparation n'est ouvert."); return; }
    zeile("Retour", { lauf: r.lauf, wochen: r.wochen_zuruecknehmbar, schichten: r.schichten_zuruecknehmbar,
      "changées depuis": `${r.wochen_seither_geaendert}+${r.schichten_seither_geaendert}` });
    if (!r.angewendet) { console.log(`\nRIEN N'A ÉTÉ ÉCRIT. Pour reprendre ce passage, réécrire la même ligne en ajoutant  --anwenden`); return; }
    zeile("Repris", r.zurueckgenommen);
    console.log("Les dates d'avant la réparation sont revenues (la veille). L'écrivain, lui, reste corrigé.");
    return;
  }

  const r = alsObjekt((await sql(welt, `select public.plan_datum_reparieren(${anwenden ? "true" : "false"}) as r`))[0]?.r);
  const vorschau = r.angewendet ? r.vorher : r;
  for (const l of berichtZeilen(vorschau)) console.log(l);
  if (r.code === "bereits_angewendet") {
    console.error(`REFUS : une réparation est déjà passée (lauf ${r.bereits_angewendet}). Une seconde est refusée ; le retour est  --zurueck`);
    process.exitCode = 2; return;
  }
  if (!r.angewendet) {
    if (r.bereits_angewendet) console.log(`(passage déjà fait : lauf ${r.bereits_angewendet})`);
    console.log(`\nRIEN N'A ÉTÉ ÉCRIT. Pour corriger, réécrire la même ligne en ajoutant  --anwenden${welt === "production" ? " --produktion-bestaetigt" : ""}`);
    return;
  }
  zeile("Corrigé", r.geaendert);
  zeile("Après", { "semaines la veille": r.nachher.wochen.einen_tag_frueh, "Schichten la veille": r.nachher.schichten.einen_tag_frueh });
  console.log(`Passage     : ${r.lauf}`);
  if (r.nachher.wochen.einen_tag_frueh || r.nachher.schichten.einen_tag_frueh) {
    console.error("ÉCHEC : il reste des lignes datées de la veille après la réparation."); process.exitCode = 1; return;
  }
  console.log(`Retour      : node scripts/v10/balayage/plandatum-reparatur.mjs ${welt} --zurueck`);
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
  main().catch((e) => { console.error(String((e && e.message) || e)); process.exitCode = 1; });
}
