// ============================================================
//  L'INTERRUPTEUR DES STUNDENLÖHNE (Wortlaut 532, étape d'après les fiches)
//  — LE FRÈRE DE stammdaten-lesequelle.mjs, MÊME GARDE.
//
//  Il pose `app_config.read_from.lohn` et relit ce que le monde porte.
//    « kv »     : le bloc `state:lohnsaetze` seul (état d'avant, et le retour) ;
//    « tables » : chaque taux s'écrit d'abord dans sa ligne
//                 (`lohnsatz_schreiben`), le bloc suit en copie.
//  Les Zuschläge et la VMA restent au bloc : ils ne sont pas de cette étape.
//
//  VERS « tables », LA REPRISE FAIT PARTIE DU GESTE (mesure du 10.10 : les
//  deux tables vides dans les deux mondes). Dans l'ordre :
//  `lohnsaetze_uebernehmen()`, l'interrupteur, puis la même reprise.
//
//  NE RIEN FAIRE EST LE DÉFAUT : sans `--anwenden`, l'outil compte. La
//  production exige `--produktion-bestaetigt` pour aller VERS les tables ; le
//  retour « kv » n'est jamais bloqué.
//
//  Usage :
//    node scripts/v10/balayage/lohn-lesequelle.mjs staging tables
//    node scripts/v10/balayage/lohn-lesequelle.mjs staging tables --anwenden
//    node scripts/v10/balayage/lohn-lesequelle.mjs staging kv --anwenden      (retour)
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
  (select value::jsonb ->> 'lohn' from public.app_config where key = 'read_from') as lohn,
  (select count(*) from pg_proc where proname in ('lohnsatz_schreiben', 'lohnsaetze_uebernehmen')) as funktionen,
  (select count(*) from public.lohnsaetze_aus_bloc(coalesce((select value::jsonb from public.app_state where key = 'state:lohnsaetze'), '{}'::jsonb))) as saetze_im_bloc,
  (select count(*) from public.lohn_stundensaetze where gueltig_ab = date '1970-01-01') as satz_zeilen,
  (select count(*) from public.lohn_funktionszusaetze where gueltig_ab = date '1970-01-01') as zusatz_zeilen`;
const ZUSTAND_OHNE = `select
  (select value::jsonb ->> 'lohn' from public.app_config where key = 'read_from') as lohn,
  (select count(*) from pg_proc where proname in ('lohnsatz_schreiben', 'lohnsaetze_uebernehmen')) as funktionen`;

const zeigen = (titel, z) => console.log(`${titel} : lohn=${z.lohn ?? "kv (absent)"} · fonctions ${z.funktionen}/2`
  + (z.saetze_im_bloc === undefined ? "" : ` · ${z.saetze_im_bloc} taux au bloc · ${z.satz_zeilen} lignes de taux, ${z.zusatz_zeilen} de Funktionszusatz`));

async function zustand(welt) {
  const kurz = (await sql(welt, ZUSTAND_OHNE))[0] || {};
  if (Number(kurz.funktionen) !== 2) return kurz;
  return (await sql(welt, ZUSTAND))[0] || kurz;
}

async function uebernahme(welt) {
  const r = await sql(welt, "select * from public.lohnsaetze_uebernehmen()");
  return r.map((x) => `${x.tabelle} : ${x.gesetzt} posées ou mises à jour, ${x.entfernt} retirées`).join(" · ");
}

async function main() {
  const [welt, wert] = process.argv.slice(2);
  const anwenden = process.argv.includes("--anwenden");
  const produktionBestaetigt = process.argv.includes("--produktion-bestaetigt");
  const nein = argumenteFehler({ welt, wert, anwenden, produktionBestaetigt });
  if (nein) { console.error(`REFUS : ${nein}`); process.exit(2); }

  const vorher = await zustand(welt);
  console.log(`Monde    : ${welt}`);
  zeigen("Avant   ", vorher);
  if (Number(vorher.funktionen) !== 2 && wert !== "kv") {
    console.error("REFUS : la migration 20261010150000 n'est pas posée dans ce monde (lohnsatz_schreiben ou lohnsaetze_uebernehmen absentes).");
    process.exitCode = 2; return;
  }
  if (!anwenden) {
    if (wert === "tables") console.log("\nLa bascule commencera par la reprise : chaque taux du bloc reçoit sa ligne, au mot près.");
    console.log(`\nRIEN N'A ÉTÉ ÉCRIT. Pour poser lohn=${wert}, réécrire la même ligne en ajoutant  --anwenden`);
    return;
  }
  if (wert === "tables") console.log(`Reprise ① : ${await uebernahme(welt)}`);
  await sql(welt, `insert into public.app_config as c (key, value)
    values ('read_from', jsonb_build_object('lohn', '${wert}'))
    on conflict (key) do update
      set value = coalesce(c.value::jsonb, '{}'::jsonb) || jsonb_build_object('lohn', '${wert}'),
          geaendert_am = now()`);
  const nachher = await zustand(welt);
  if (nachher.lohn !== wert) { console.error("ÉCHEC : la relecture ne porte pas la valeur demandée."); process.exitCode = 1; return; }
  if (wert === "tables") console.log(`Reprise ② : ${await uebernahme(welt)}`);
  zeigen("Après   ", await zustand(welt));
  console.log(`Retour   : node scripts/v10/balayage/lohn-lesequelle.mjs ${welt} kv --anwenden`);
  console.log("Les navigateurs déjà ouverts lisent l'interrupteur au chargement : recharger la page.");
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
  main().catch((e) => { console.error(String((e && e.message) || e)); process.exitCode = 1; });
}
