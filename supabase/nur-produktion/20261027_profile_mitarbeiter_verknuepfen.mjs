// =============================================================================
// supabase/nur-produktion/20261027_profile_mitarbeiter_verknuepfen.mjs — P1
// =============================================================================
// UNE CORRECTION DE DONNÉES, PAS UNE MIGRATION. Mesuré en Production
// (27.10.2026, lecture seule) : profiles.mitarbeiter_uuid = 0 sur 98 ;
// eigene_mitarbeiter_id() rend donc null pour chaque Mitarbeiter, et les RPC
// et policies qui en dépendent (confirmation de Schicht, heures, absences…)
// ne trouvent personne. Le lien manquant se pose ici, UNE fois, pour les
// comptes existants ; les comptes à venir sont liés par la migration
// 20261027001100_profil_mitarbeiter_verknuepfung.sql (déclencheurs).
//
//  · LA RÈGLE (celle de l'Edge Function backfill, et de
//    profil_mitarbeiter_ziel) : profiles.mitarbeiter_id → mitarbeiter par
//    ma_von_source, fiche vivante, et AUCUN autre compte sur la même fiche.
//  · DEUX COMPTES SUR UNE FICHE (décision du propriétaire, 27.10) : si un seul
//    des deux s'est déjà connecté (auth.users.last_sign_in_at), c'est lui qui
//    est lié ; l'autre, jamais utilisé, reste sans lien (« doppel_ungenutzt »,
//    nommé, jamais écrit, jamais supprimé). Les deux connectés, ou aucun :
//    « mehrdeutig », rien n'est écrit.
//  · NE S'ÉCRIT QUE le lien manquant d'une cible unique. Un lien déjà posé
//    et différent, une fiche visée par deux comptes, un id sans fiche : NOMMÉS
//    (compte et id KV — un id KV peut être un slug de nom : sortie LOCALE
//    seulement, jamais dans un message), jamais écrits.
//  · `--erwartet <n>` : le nombre que le trockenlauf a compté ; si la base a
//    bougé entre-temps, rien n'est écrit.
//  · AVANT d'écrire : sauvegarde (s0x_sicherung._backup_profiles_link_20261027 :
//    id, uuid d'avant, uuid posé) ; une ligne de journal par compte.
//
//   node supabase/nur-produktion/20261027_profile_mitarbeiter_verknuepfen.mjs --ref <ref>                    trockenlauf
//   node supabase/nur-produktion/20261027_profile_mitarbeiter_verknuepfen.mjs --ref <ref> --ja --erwartet <n> écrire (Deploy-Agent)
//   node supabase/nur-produktion/20261027_profile_mitarbeiter_verknuepfen.mjs --ref <ref> --rollback --ja
//   node supabase/nur-produktion/20261027_profile_mitarbeiter_verknuepfen.mjs --rollback                     imprime le SQL du retour
//   … --nachtrag : second passage après le premier (sa propre sauvegarde, son propre retour) — le doublon.
// Aucun nom n'est lu ni imprimé ; le jeton (SUPABASE_ACCESS_TOKEN) ne s'imprime jamais.
// =============================================================================
import process from "node:process";

const PRODUKTION = "uvtruhrykxkvjutbzkup";
const STAGING = "sbiwnyrmfroabvnbjslj";

export const SCHEMA = "s0x_sicherung";
export const SICHERUNG = `${SCHEMA}._backup_profiles_link_20261027`;
/** Le second passage (le compte du doublon, après le premier passage) a sa propre sauvegarde. */
export const SICHERUNG_NACHTRAG = `${SCHEMA}._backup_profiles_link_20261027_nachtrag`;
export const GRUND = "P1: Konto mit seiner Mitarbeiter-Zeile verknüpft (profiles.mitarbeiter_uuid), Regel des Backfills.";

const lit = (s) => "'" + String(s).replace(/'/g, "''") + "'";

/** Chaque compte, sa cible selon la règle, et sa case. Lecture seule. */
export const LAGE_CTE = `
  p as (select pr.id, nullif(btrim(coalesce(pr.mitarbeiter_id, '')), '') ref, pr.mitarbeiter_uuid alt, pr.rolle::text rolle,
                exists (select 1 from auth.users u where u.id = pr.id and u.last_sign_in_at is not null) aktiv
           from public.profiles pr),
  k as (select p.*, case when p.ref is null then null else public.ma_von_source(p.ref) end kand from p),
  kn as (select kand, count(*) n, count(*) filter (where aktiv) n_aktiv from k where kand is not null group by kand),
  lage as (
    select k.id, k.ref, k.alt, k.rolle, k.kand,
           (m.id is not null and m.deleted_at is null) as fiche_lebt,
           coalesce(kn.n, 0) as konten_auf_fiche,
           exists (select 1 from k o where o.id <> k.id and o.alt = k.kand) as fiche_schon_vergeben,
           case
             when k.ref is null then 'ohne_ref'
             when k.kand is null or m.id is null or m.deleted_at is not null then 'ohne_treffer'
             when coalesce(kn.n, 0) > 1 and kn.n_aktiv = 1 and not k.aktiv then 'doppel_ungenutzt'
             when coalesce(kn.n, 0) > 1 and not (kn.n_aktiv = 1 and k.aktiv) then 'mehrdeutig'
             when exists (select 1 from k o where o.id <> k.id and o.alt = k.kand) then 'fiche_vergeben'
             when k.alt = k.kand then 'schon_richtig'
             when k.alt is not null then 'abweichend'
             else 'verknuepfen'
           end as fall
      from k
      left join public.mitarbeiter m on m.id = k.kand
      left join kn on kn.kand = k.kand)`;

export function trockenSql() {
  return `with ${LAGE_CTE}
  select fall, count(*)::int n, count(*) filter (where rolle = 'mitarbeiter')::int n_mitarbeiter,
         case when fall in ('mehrdeutig', 'doppel_ungenutzt', 'ohne_treffer', 'abweichend', 'fiche_vergeben')
              then array_agg(coalesce(ref, '—') || ' · ' || id::text order by ref) end as faelle,
         (to_regclass(${lit(SICHERUNG)}) is not null) as schon_gelaufen
    from lage group by fall order by fall`;
}

export function anwendenSql({ erwartet, akteur = "Deploy-Agent (P1, Konto↔Mitarbeiter)", sicherung = SICHERUNG }) {
  if (!Number.isInteger(erwartet) || erwartet < 0) throw new Error("erwartet : nombre entier attendu");
  return `do $pv$
declare v_n int; v_z record;
begin
  if to_regclass(${lit(sicherung)}) is not null then
    raise exception 'Verknüpfung : la sauvegarde existe déjà — correction déjà passée, rien n''est écrit';
  end if;
  lock table public.profiles in share row exclusive mode;
  create temp table _pv_ziel on commit drop as
    with ${LAGE_CTE} select id, alt, kand as neu from lage where fall = 'verknuepfen';
  select count(*) into v_n from _pv_ziel;
  if v_n <> ${erwartet} then
    raise exception 'Verknüpfung : % compte(s) à lier, le trockenlauf en comptait ${erwartet} — rien n''est écrit', v_n;
  end if;
  create schema if not exists ${SCHEMA};
  revoke all on schema ${SCHEMA} from public;
  execute 'create table ${sicherung} as select id, alt, neu, now() as gesichert_am from _pv_ziel';
  update public.profiles p set mitarbeiter_uuid = z.neu
    from _pv_ziel z where p.id = z.id and p.mitarbeiter_uuid is null;
  get diagnostics v_n = row_count;
  if v_n <> ${erwartet} then raise exception 'Verknüpfung : % ligne(s) écrites sur ${erwartet} — annulé', v_n; end if;
  for v_z in select id, neu from _pv_ziel loop
    insert into public.event_idempotenz (idempotenz_key) values ('p1-link:' || v_z.id) on conflict do nothing;
    insert into public.event_log (am, typ, domaene, aktion, akteur_name, ref_id, tabelle, vorher, nachher, grund,
                                  payload, demo, idempotenz_key, quelle_key)
    values (now(), 'konto.mitarbeiter_verknuepft', 'rechte', 'mitarbeiter_verknuepft', ${lit(akteur)},
            v_z.id, 'profiles', 'mitarbeiter_uuid leer', v_z.neu::text, ${lit(GRUND)},
            jsonb_build_object('skript', 'supabase/nur-produktion/20261027_profile_mitarbeiter_verknuepfen.mjs'),
            false, 'p1-link:' || v_z.id, 'p1_profile_mitarbeiter_verknuepfen');
  end loop;
  raise notice 'Verknüpfung : % compte(s) liés', ${erwartet};
end $pv$;`;
}

/** Retour : les liens posés par CE passage, et seulement ceux qui n'ont pas
 *  changé depuis, reviennent à leur valeur d'avant (null). */
export function rollbackSql(sicherung = SICHERUNG) {
  return `do $pvr$
declare v_n int;
begin
  if to_regclass(${lit(sicherung)}) is null then
    raise exception 'Verknüpfung-Rückweg : aucune sauvegarde — la correction n''est pas passée';
  end if;
  execute 'update public.profiles p set mitarbeiter_uuid = s.alt from ${sicherung} s
            where p.id = s.id and p.mitarbeiter_uuid is not distinct from s.neu';
  get diagnostics v_n = row_count;
  insert into public.event_log (am, typ, domaene, aktion, akteur_name, grund, payload, demo, quelle_key)
  values (now(), 'konto.mitarbeiter_verknuepfung_zurueckgenommen', 'rechte', 'mitarbeiter_verknuepfung_zurueckgenommen',
          'Deploy-Agent', 'P1 : retour en arrière', jsonb_build_object('zurueckgesetzt', v_n), false,
          'p1_profile_mitarbeiter_verknuepfen');
  execute 'drop table ${sicherung}';
  raise notice 'Verknüpfung-Rückweg : % lien(s) retirés', v_n;
end $pvr$;`;
}
export const ROLLBACK_SQL = rollbackSql(SICHERUNG);

async function sql(ref, query) {
  const r = await fetch(`https://api.supabase.com/v1/projects/${ref}/database/query`, {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.SUPABASE_ACCESS_TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query }),
    signal: AbortSignal.timeout(300_000),
  });
  const t = await r.text();
  if (!r.ok) throw new Error(`API ${r.status} : ${t.slice(0, 400)}`);
  return JSON.parse(t);
}

async function main() {
  const argv = process.argv.slice(2);
  const i = argv.indexOf("--ref");
  const sicherung = argv.includes("--nachtrag") ? SICHERUNG_NACHTRAG : SICHERUNG;
  const ref = i >= 0 ? argv[i + 1] : null;
  if (argv.includes("--rollback") && !ref) { console.log(rollbackSql(sicherung)); return; }
  if (![PRODUKTION, STAGING].includes(ref)) {
    console.error("--ref <référence du projet> obligatoire (staging ou production, en toutes lettres).");
    process.exit(2);
  }
  if (!process.env.SUPABASE_ACCESS_TOKEN) { console.error("SUPABASE_ACCESS_TOKEN fehlt."); process.exit(2); }
  if (argv.includes("--rollback")) {
    if (!argv.includes("--ja")) { console.log(rollbackSql(sicherung)); console.log("Nichts geschrieben (ohne --ja)."); return; }
    await sql(ref, rollbackSql(sicherung));
    console.log("Verknüpfung zurückgenommen.");
    return;
  }
  const zeilen = await sql(ref, trockenSql());
  console.log(`Trockenlauf ${ref === PRODUKTION ? "PRODUKTION" : "STAGING"} · schon gelaufen: ${zeilen.some((z) => z.schon_gelaufen) ? "JA" : "nein"}`);
  for (const z of zeilen) {
    console.log(`  ${z.fall.padEnd(15)} ${String(z.n).padStart(3)} (davon Rolle mitarbeiter: ${z.n_mitarbeiter})`);
    for (const f of z.faelle || []) console.log(`      ${f}`);
  }
  const zuVerknuepfen = (zeilen.find((z) => z.fall === "verknuepfen") || {}).n || 0;
  if (!argv.includes("--ja")) { console.log(`Nichts geschrieben (ohne --ja). Zum Schreiben : --ja --erwartet ${zuVerknuepfen}`); return; }
  const j = argv.indexOf("--erwartet");
  const erwartet = j >= 0 ? Number(argv[j + 1]) : NaN;
  if (!Number.isInteger(erwartet)) { console.error("--erwartet <n> obligatoire (la zahl du trockenlauf)."); process.exit(2); }
  if (erwartet !== zuVerknuepfen) { console.error(`Abbruch : trockenlauf ${zuVerknuepfen}, erwartet ${erwartet} — nichts geschrieben.`); process.exit(3); }
  await sql(ref, anwendenSql({ erwartet, sicherung }));
  console.log(`${erwartet} Konten verknüpft. Rückweg : --ref <ref>${sicherung === SICHERUNG ? "" : " --nachtrag"} --rollback --ja`);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((e) => { console.error(String((e && e.message) || e)); process.exit(1); });
}
