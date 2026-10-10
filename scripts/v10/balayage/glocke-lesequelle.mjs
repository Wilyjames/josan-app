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
  (select count(*) from public.notifications) as zeilen`;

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
    process.exit(2);
  }
  if (!anwenden) {
    console.log(`\nRIEN N'A ÉTÉ ÉCRIT. Pour poser notifications=${wert}, réécrire la même ligne en ajoutant  --anwenden`);
    return;
  }
  await sql(welt, `insert into public.app_config as c (key, value)
    values ('read_from', jsonb_build_object('notifications', '${wert}'))
    on conflict (key) do update
      set value = coalesce(c.value::jsonb, '{}'::jsonb) || jsonb_build_object('notifications', '${wert}'),
          geaendert_am = now()`);
  const nachher = (await sql(welt, ZUSTAND))[0] || {};
  console.log(`Après    : notifications=${nachher.notifications}`);
  if (nachher.notifications !== wert) { console.error("ÉCHEC : la relecture ne porte pas la valeur demandée."); process.exit(1); }
  console.log(`Retour   : node scripts/v10/balayage/glocke-lesequelle.mjs ${welt} kv --anwenden`);
  console.log("Les navigateurs déjà ouverts lisent l'interrupteur au chargement : recharger la page.");
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
  main().catch((e) => { console.error(String((e && e.message) || e)); process.exit(1); });
}
