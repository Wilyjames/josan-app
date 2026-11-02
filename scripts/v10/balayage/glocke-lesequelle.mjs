// ============================================================
//  L'INTERRUPTEUR DE LA CLOCHE (Wortlaut 532, domaine 2) — LE FRÈRE DE
//  planung-lesequelle.mjs, MÊME GARDE.
//
//  Il pose `app_config.read_from.notifications` et relit ce que le monde porte.
//    « kv »     : le magasin `state:notifv2` (état d'avant, et le retour arrière) ;
//    « tables » : la table `notifications` fait foi (glocke_senden,
//                 glocke_zurueckziehen), le magasin reçoit une copie.
//  Les autres domaines de `read_from` ne sont pas touchés (fusion jsonb).
//
//  VERS « tables », LA REPRISE FAIT PARTIE DU GESTE (mesure du staging du
//  10.10 : 2 208 avis sur 2 307 n'avaient pas de ligne, aucun « lu » n'y
//  était). Dans l'ordre : `glocke_uebernehmen(true, true)` (le magasin fait
//  foi, ce qu'il ne porte plus est retiré), l'interrupteur, puis
//  `glocke_uebernehmen(true, false)` pour ce qui est né entre les deux, sans
//  retrait. À blanc, l'outil montre les comptes de la reprise.
//
//  NE RIEN FAIRE EST LE DÉFAUT : sans `--anwenden`, l'outil lit l'état et dit
//  ce qu'il ferait. La production exige en plus `--produktion-bestaetigt`
//  pour aller VERS la table ; le retour « kv » n'est jamais bloqué.
//
//  Usage :
//    node scripts/v10/balayage/glocke-lesequelle.mjs staging tables
//    node scripts/v10/balayage/glocke-lesequelle.mjs staging tables --anwenden
//    node scripts/v10/balayage/glocke-lesequelle.mjs staging kv --anwenden      (retour)
// ============================================================
import process from "node:process";
import { pathToFileURL } from "node:url";
import { sql } from "./sql-mondes.mjs";

export const WERTE = Object.freeze(["kv", "tables"]);

/** Le refus, ou null. Pur, pour le banc. */
export function argumenteFehler({ welt, wert, anwenden, produktionBestaetigt }) {
  if (!["staging", "production"].includes(welt)) return "Welt muss staging oder production sein";
  if (!WERTE.includes(wert)) return `Wert muss ${WERTE.join(", ")} sein`;
  if (welt === "production" && anwenden && wert !== "kv" && !produktionBestaetigt) {
    return "Produktion nur mit --produktion-bestaetigt (nach der Messung im Staging)";
  }
  return null;
}

const ZUSTAND = `select
  (select value::jsonb ->> 'notifications' from public.app_config where key = 'read_from') as notifications,
  (select count(*) from pg_proc where proname in ('glocke_senden','glocke_zurueckziehen','glocke_empfaenger')) as funktionen_von_3,
  (select count(*) from information_schema.columns
     where table_schema = 'public' and table_name = 'notifications' and column_name = 'daten') as spalte_daten,
  (select count(*) from public.notifications) as zeilen,
  (select count(*) from pg_proc where proname = 'glocke_uebernehmen') as uebernahme`;

const alsObjekt = (v) => (typeof v === "string" ? JSON.parse(v) : v) || {};
async function uebernahme(welt, anwenden, rest) {
  const r = (await sql(welt, `select public.glocke_uebernehmen(${anwenden ? "true" : "false"}, ${rest ? "true" : "false"}) as r`))[0];
  return alsObjekt(r && r.r);
}
const zeigen = (titel, u) => console.log(`${titel} : ${u.avis_im_magasin} avis au magasin (${u.avis_ohne_empfaenger} sans destinataire actif) · `
  + `${u.zeilen_soll} lignes voulues, dont ${u.zeilen_neu} nouvelles et ${u.zeilen_mit_status} avec un « lu »/« accusé » repris · `
  + `${u.zeilen_ohne_magasin} lignes ouvertes absentes du magasin · retirées ${u.zurueckgezogen}`);

async function main() {
  const [welt, wert] = process.argv.slice(2);
  const anwenden = process.argv.includes("--anwenden");
  const produktionBestaetigt = process.argv.includes("--produktion-bestaetigt");
  const nein = argumenteFehler({ welt, wert, anwenden, produktionBestaetigt });
  if (nein) { console.error(`REFUS : ${nein}`); process.exit(2); }

  const vorher = (await sql(welt, ZUSTAND))[0] || {};
  console.log(`Monde    : ${welt}`);
  console.log(`Avant    : notifications=${vorher.notifications ?? "kv (absent)"} · fonctions 532 ${vorher.funktionen_von_3}/3 · colonne daten ${vorher.spalte_daten}/1 · lignes ${vorher.zeilen}`);
  if ((Number(vorher.funktionen_von_3) !== 3 || Number(vorher.spalte_daten) !== 1) && wert !== "kv") {
    console.error("REFUS : la migration 20261010110000 n'est pas posée dans ce monde (glocke_* ou notifications.daten absentes).");
    process.exitCode = 2; return;
  }
  if (Number(vorher.uebernahme) !== 1 && wert !== "kv") {
    console.error("REFUS : la migration 20261010120000 (glocke_uebernehmen) n'est pas posée : basculer sans reprise cacherait les avis du magasin.");
    process.exitCode = 2; return;
  }
  const warKv = (vorher.notifications ?? "kv") !== "tables";
  if (wert === "tables") zeigen("Reprise (à blanc)", await uebernahme(welt, false, warKv));
  if (!anwenden) {
    console.log(`\nRIEN N'A ÉTÉ ÉCRIT. Pour poser notifications=${wert}, réécrire la même ligne en ajoutant  --anwenden`);
    return;
  }
  if (wert === "tables") zeigen("Reprise ①   ", await uebernahme(welt, true, warKv));
  await sql(welt, `insert into public.app_config as c (key, value)
    values ('read_from', jsonb_build_object('notifications', '${wert}'))
    on conflict (key) do update
      set value = coalesce(c.value::jsonb, '{}'::jsonb) || jsonb_build_object('notifications', '${wert}'),
          geaendert_am = now()`);
  const nachher = (await sql(welt, ZUSTAND))[0] || {};
  console.log(`Après    : notifications=${nachher.notifications}`);
  if (nachher.notifications !== wert) { console.error("ÉCHEC : la relecture ne porte pas la valeur demandée."); process.exitCode = 1; return; }
  if (wert === "tables") zeigen("Reprise ②   ", await uebernahme(welt, true, false));
  console.log(`Retour   : node scripts/v10/balayage/glocke-lesequelle.mjs ${welt} kv --anwenden`);
  console.log("Les navigateurs déjà ouverts lisent l'interrupteur au chargement : recharger la page.");
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
  main().catch((e) => { console.error(String((e && e.message) || e)); process.exitCode = 1; });
}
