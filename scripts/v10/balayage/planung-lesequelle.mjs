// ============================================================
//  L'INTERRUPTEUR DU PLANNING (Wortlaut 532, domaine 1) — EN UNE LIGNE, ET
//  JAMAIS PAR ERREUR.
//
//  Il appelle `public.planung_lesequelle(<valeur>)` (migration M1,
//  20260912140000 : service_role seul) et relit ce que le monde porte.
//    « kv »     : le magasin (état d'avant, et le retour arrière) ;
//    « dual »   : le magasin fait foi, les tables reçoivent une copie ;
//    « tables » : les tables font foi, le magasin reçoit une copie.
//
//  NE RIEN FAIRE EST LE DÉFAUT : sans `--anwenden`, l'outil lit l'état et dit
//  ce qu'il ferait. La production exige en plus `--produktion-bestaetigt` :
//  la bascule de la production suit la semaine de mesure du staging
//  (concept docs/KONZEPT-TABELLEN-MIGRATION-2026-10-10.md §3.3).
//
//  Usage :
//    node scripts/v10/balayage/planung-lesequelle.mjs staging tables
//    node scripts/v10/balayage/planung-lesequelle.mjs staging tables --anwenden
//    node scripts/v10/balayage/planung-lesequelle.mjs staging kv --anwenden      (retour)
// ============================================================
import process from "node:process";
import { pathToFileURL } from "node:url";
import { sql } from "./sql-mondes.mjs";

export const WERTE = Object.freeze(["kv", "dual", "tables"]);

/** Le refus, ou null. Pur, pour le banc. */
export function argumenteFehler({ welt, wert, anwenden, produktionBestaetigt }) {
  if (!["staging", "production"].includes(welt)) return "Welt muss staging oder production sein";
  if (!WERTE.includes(wert)) return `Wert muss ${WERTE.join(", ")} sein`;
  // LE RETOUR ARRIÈRE N'EST JAMAIS BLOQUÉ (10.10.2026 : la première version
  // exigeait la confirmation aussi pour « kv », et le retour d'urgence de la
  // production a été refusé). Seule la bascule VERS les tables se confirme.
  if (welt === "production" && anwenden && wert !== "kv" && !produktionBestaetigt) {
    return "Produktion nur mit --produktion-bestaetigt (nach der Messwoche im Staging)";
  }
  return null;
}

const ZUSTAND = `select
  (select value::jsonb ->> 'planung' from public.app_config where key = 'read_from') as planung,
  (select count(*) from pg_proc where proname in ('plan_woche_schreiben','plan_woche_lesen')) as funktionen_von_2,
  (select count(*) from public.plan_wochen where kopf is not null) as wochen_in_tabellen`;

async function main() {
  const [welt, wert] = process.argv.slice(2);
  const anwenden = process.argv.includes("--anwenden");
  const produktionBestaetigt = process.argv.includes("--produktion-bestaetigt");
  const nein = argumenteFehler({ welt, wert, anwenden, produktionBestaetigt });
  if (nein) { console.error(`REFUS : ${nein}`); process.exit(2); }

  const vorher = (await sql(welt, ZUSTAND))[0] || {};
  console.log(`Monde    : ${welt}`);
  console.log(`Avant    : planung=${vorher.planung} · fonctions 532 ${vorher.funktionen_von_2}/2 · semaines dans les tables ${vorher.wochen_in_tabellen}`);
  if (Number(vorher.funktionen_von_2) !== 2 && wert !== "kv") {
    console.error("REFUS : la migration 532 n'est pas posée dans ce monde (plan_woche_schreiben / plan_woche_lesen absentes).");
    process.exit(2);
  }
  if (!anwenden) {
    console.log(`\nRIEN N'A ÉTÉ ÉCRIT. Pour poser planung=${wert}, réécrire la même ligne en ajoutant  --anwenden`);
    return;
  }
  await sql(welt, `select public.planung_lesequelle('${wert}')`);
  const nachher = (await sql(welt, ZUSTAND))[0] || {};
  console.log(`Après    : planung=${nachher.planung}`);
  if (nachher.planung !== wert) { console.error("ÉCHEC : la relecture ne porte pas la valeur demandée."); process.exit(1); }
  console.log(`Retour   : node scripts/v10/balayage/planung-lesequelle.mjs ${welt} kv --anwenden`);
  console.log("Les navigateurs déjà ouverts lisent l'interrupteur au chargement : recharger la page.");
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
  main().catch((e) => { console.error(String((e && e.message) || e)); process.exit(1); });
}
