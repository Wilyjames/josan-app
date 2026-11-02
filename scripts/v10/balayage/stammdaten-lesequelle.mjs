// ============================================================
//  L'INTERRUPTEUR DES FICHES (Wortlaut 532, domaine 3) — LE FRÈRE DE
//  planung-lesequelle.mjs ET glocke-lesequelle.mjs, MÊME GARDE.
//
//  Il pose `app_config.read_from.verwaltung` et relit ce que le monde porte.
//    « kv »     : le bloc `app:stammdaten` seul (état d'avant, et le retour) ;
//    « tables » : chaque fiche s'écrit d'abord dans sa ligne `mitarbeiter`
//                 (stammdaten_fiche_schreiben), le bloc suit en copie.
//  `read_from.lohn` (les Stundenlöhne) n'est PAS touché : décision du 10.10,
//  les taux viennent à part.
//
//  VERS « tables », LA REPRISE FAIT PARTIE DU GESTE (mesure du staging du
//  10.10 : 104 fiches sur 120 sans ligne). Dans l'ordre :
//  `uebernahme_stammdaten()`, l'interrupteur, puis la même reprise pour ce qui
//  est né entre les deux. Elle met à jour, elle ne double jamais.
//
//  NE RIEN FAIRE EST LE DÉFAUT : sans `--anwenden`, l'outil compte. La
//  production exige `--produktion-bestaetigt` pour aller VERS les tables ; le
//  retour « kv » n'est jamais bloqué.
//
//  Usage :
//    node scripts/v10/balayage/stammdaten-lesequelle.mjs staging tables
//    node scripts/v10/balayage/stammdaten-lesequelle.mjs staging tables --anwenden
//    node scripts/v10/balayage/stammdaten-lesequelle.mjs staging kv --anwenden      (retour)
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

const ZUSTAND = `with blob as (
    select e as f from public.app_state,
      jsonb_array_elements(case when jsonb_typeof(value::jsonb -> 'mitarbeiter') = 'array' then value::jsonb -> 'mitarbeiter' else '[]'::jsonb end) e
    where key = 'app:stammdaten')
  select
  (select value::jsonb ->> 'verwaltung' from public.app_config where key = 'read_from') as verwaltung,
  (select count(*) from pg_proc where proname in ('stammdaten_fiche_schreiben', 'stammdaten_fichen_lesen')) as funktion,
  (select count(*) from information_schema.columns where table_schema = 'public' and table_name = 'mitarbeiter' and column_name = 'fiche_version') as spalte_version,
  (select count(*) from blob) as fiches_im_bloc,
  (select count(*) from blob where coalesce(f ->> 'id', '') <> '' and coalesce(f ->> 'name', '') <> ''
     and not exists (select 1 from public.mitarbeiter m where m.source_key = f ->> 'id')) as fiches_ohne_zeile,
  (select count(*) from public.mitarbeiter where source_key is not null) as zeilen`;

const zeigen = (titel, z) => console.log(`${titel} : verwaltung=${z.verwaltung ?? "kv (absent)"} · fonctions 532 ${z.funktion}/2 · colonne fiche_version ${z.spalte_version}/1 · `
  + `${z.fiches_im_bloc} fiches au bloc, ${z.fiches_ohne_zeile} sans ligne · ${z.zeilen} lignes`);

async function uebernahme(welt) {
  const r = (await sql(welt, "select * from public.uebernahme_stammdaten()"))[0] || {};
  return `${r.eingefuegt} lignes neuves, ${r.aktualisiert} mises à jour, ${r.ausgetreten} départs`;
}

async function main() {
  const [welt, wert] = process.argv.slice(2);
  const anwenden = process.argv.includes("--anwenden");
  const produktionBestaetigt = process.argv.includes("--produktion-bestaetigt");
  const nein = argumenteFehler({ welt, wert, anwenden, produktionBestaetigt });
  if (nein) { console.error(`REFUS : ${nein}`); process.exit(2); }

  const vorher = (await sql(welt, ZUSTAND))[0] || {};
  console.log(`Monde    : ${welt}`);
  zeigen("Avant   ", vorher);
  if ((Number(vorher.funktion) !== 2 || Number(vorher.spalte_version) !== 1) && wert !== "kv") {
    console.error("REFUS : les migrations 20261010130000 et 20261010140000 ne sont pas posées toutes les deux dans ce monde "
      + "(stammdaten_fiche_schreiben, stammdaten_fichen_lesen ou fiche_version absentes). Sans la lecture, l'application ne relit pas une fiche entière.");
    process.exitCode = 2; return;
  }
  if (!anwenden) {
    if (wert === "tables") console.log(`\nLa bascule commencera par la reprise : ${vorher.fiches_ohne_zeile} fiches recevront leur ligne, les autres seront remises au mot près.`);
    console.log(`\nRIEN N'A ÉTÉ ÉCRIT. Pour poser verwaltung=${wert}, réécrire la même ligne en ajoutant  --anwenden`);
    return;
  }
  if (wert === "tables") console.log(`Reprise ① : ${await uebernahme(welt)}`);
  await sql(welt, `insert into public.app_config as c (key, value)
    values ('read_from', jsonb_build_object('verwaltung', '${wert}'))
    on conflict (key) do update
      set value = coalesce(c.value::jsonb, '{}'::jsonb) || jsonb_build_object('verwaltung', '${wert}'),
          geaendert_am = now()`);
  const nachher = (await sql(welt, ZUSTAND))[0] || {};
  if (nachher.verwaltung !== wert) { console.error("ÉCHEC : la relecture ne porte pas la valeur demandée."); process.exitCode = 1; return; }
  if (wert === "tables") console.log(`Reprise ② : ${await uebernahme(welt)}`);
  zeigen("Après   ", (await sql(welt, ZUSTAND))[0] || {});
  console.log(`Retour   : node scripts/v10/balayage/stammdaten-lesequelle.mjs ${welt} kv --anwenden`);
  console.log("Les navigateurs déjà ouverts lisent l'interrupteur au chargement : recharger la page.");
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
  main().catch((e) => { console.error(String((e && e.message) || e)); process.exitCode = 1; });
}
