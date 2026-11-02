// =============================================================================
// supabase/nur-produktion/20261028_tankbeleg_sha256_nachtragen.mjs — R3.2, suite
// =============================================================================
// UNE CORRECTION DE DONNÉES, PAS UNE MIGRATION. Décision du Inhaber (27.10.2026),
// transmise par la coordination : les Tankbelege d'AVANT R3.2 reçoivent leurs
// empreintes `dateienSha256`, pour qu'un même ticket renvoyé plus tard soit
// reconnu (client : doppelbeleg.js `einreichDoppel` ; serveur :
// trg_11_tankbeleg_doppel, migration 20261027120000).
//
//  · L'EMPREINTE = celle du client et du déclencheur : sha256 hexadécimal des
//    OCTETS du fichier 'file:<id>' (data URL base64), recalculée ici par
//    `tankbeleg_doppel_sha` (la fonction même du déclencheur). Si les octets ne
//    se lisent pas, le champ `sha256` que `saveFile` a posé dans le fichier
//    (lib/files.js, sha256 des octets aussi) est repris.
//  · kv_dateien_stand.sha256 N'EST PAS repris : il hache la VALEUR TEXTE de la
//    clé (JSON compris, migration 20261027104400), pas les octets du fichier ;
//    il ne serait égal à aucune empreinte du client. Storage dual ne change
//    rien : le KV garde les octets (W4 n'efface aucun file:).
//  · CE QUI CHANGE : seulement `dateienSha256` des Belege qui ont un fichier
//    lisible dont l'empreinte manque — les empreintes déjà là gardent leur
//    ordre, les nouvelles s'ajoutent. Rien n'est effacé, aucun autre champ ne
//    bouge, aucun `doppelVersuche` n'est écrit.
//  · AUCUNE SPERRE RÉTROACTIVE : deux anciens Belege portant le même fichier
//    (un doublon d'avant R3.2) recevraient la même empreinte dans la même
//    écriture, et trg_11 refuserait tout. Le déclencheur est donc coupé le
//    temps de CETTE transaction seulement (`alter table … disable trigger`,
//    transactionnel : une erreur le rallume avec le reste). Verrou exclusif
//    sur app_state pendant la transaction (secondes) ; lock_timeout 5 s.
//    Ensuite, un Beleg inchangé n'est jamais rejugé : le doublon d'avant reste
//    affiché tel quel, seul un TROISIÈME envoi serait refusé.
//  · L'ÉCRITURE : CAS sur la version de 'state:fuelreq' (version + 1), comme
//    l'application. Avant : la valeur entière est sauvegardée
//    (s0x_sicherung._backup_fuelreq_sha256_20261028, une ligne par passage) ;
//    une ligne de journal par Beleg (table _journal_… : avant/après ; et
//    event_log).
//  · IDEMPOTENT : un second passage ne trouve plus rien (`neu` = 0) et
//    n'écrit rien. `--erwartet N` arrête tout si le compte `neu` n'est pas N.
//  · RETOUR : chaque Beleg du journal dont `dateienSha256` est encore celui
//    posé ici reprend sa valeur d'avant ; un Beleg changé depuis (Nachreichen)
//    est laissé et compté. Les tables restent (lignes marquées `zurueck_am`).
//
//   node supabase/nur-produktion/20261028_tankbeleg_sha256_nachtragen.mjs --ref <ref>                    trockenlauf (lecture seule)
//   node supabase/nur-produktion/20261028_tankbeleg_sha256_nachtragen.mjs --ref <ref> --ja --erwartet N  écrire (Deploy-Agent)
//   node supabase/nur-produktion/20261028_tankbeleg_sha256_nachtragen.mjs --ref <ref> --rollback --ja
//   node supabase/nur-produktion/20261028_tankbeleg_sha256_nachtragen.mjs --rollback                     imprime le SQL du retour
// Ordre en Production : APRÈS la migration R3.2 (20261027120000). Aucun nom
// n'est lu ni imprimé ; le jeton (SUPABASE_ACCESS_TOKEN) ne s'imprime jamais.
// =============================================================================
import process from "node:process";

const PRODUKTION = "uvtruhrykxkvjutbzkup";
const STAGING = "sbiwnyrmfroabvnbjslj";

export const KEY = "state:fuelreq";
export const GRUND = "R3.2: Empreinten der Alt-Belege nachgetragen, Entscheidung Inhaber 27.10.";
export const SCHEMA = "s0x_sicherung";
export const SICHERUNG = `${SCHEMA}._backup_fuelreq_sha256_20261028`;
export const JOURNAL = `${SCHEMA}._journal_tankbeleg_sha256_20261028`;
export const ARTEN = Object.freeze(["neu", "schon_da", "datei_fehlt", "ohne_datei", "ohne_id"]);

const lit = (s) => "'" + String(s).replace(/'/g, "''") + "'";
const arrAus = (x) => `case when jsonb_typeof(${x}) = 'array' then ${x} else '[]'::jsonb end`;

/** La situation de chaque Beleg — lecture seule. Le bloc d'écriture reprend
 *  la même requête. `o` = position dans `belege` (les éléments qui ne sont pas
 *  des objets restent à leur place). */
export const LAGE_CTE = `
  fr as (select a.value::jsonb v, a.version from public.app_state a where a.key = ${lit(KEY)}),
  alle as (select x.b, x.o from fr, jsonb_array_elements(${arrAus("fr.v -> 'belege'")}) with ordinality x(b, o)),
  belege as (select b, o from alle where jsonb_typeof(b) = 'object'),
  dateien as (
    select bl.o, d.id from belege bl,
      lateral (select jsonb_array_elements_text(${arrAus("bl.b -> 'dateien'")}) id union select bl.b ->> 'dateiId') d
     where coalesce(d.id, '') <> ''),
  gerechnet as (
    select dt.o, dt.id, public.tankbeleg_doppel_sha(dt.id) bytes,
      (select lower(a.value::jsonb ->> 'sha256') from public.app_state a
        where a.key = 'file:' || dt.id and left(ltrim(a.value), 1) = '{') feld
      from dateien dt),
  dh as (
    select o, id, coalesce(bytes, case when feld ~ '^[0-9a-f]{64}$' then feld end) h,
      case when bytes is not null then 'bytes' when feld ~ '^[0-9a-f]{64}$' then 'feld' end quelle
      from gerechnet),
  lage as (
    select bl.o, bl.b ->> 'id' id, bl.b,
      coalesce((bl.b -> 'geloescht') = 'true'::jsonb, false) as geloescht,
      case when jsonb_typeof(bl.b -> 'dateienSha256') = 'array' then bl.b -> 'dateienSha256' end as vorher,
      (select count(*) from dateien d where d.o = bl.o) as n_dateien,
      coalesce((select array_agg(distinct dh.h order by dh.h) from dh where dh.o = bl.o and dh.h is not null), '{}') as gefunden,
      coalesce((select array_agg(distinct lower(x)) from jsonb_array_elements_text(${arrAus("bl.b -> 'dateienSha256'")}) x), '{}') as alt_set,
      (select count(*) from dh where dh.o = bl.o and dh.quelle = 'feld') as n_feld
    from belege bl),
  urteil as (
    select l.*,
      array(select g from unnest(l.gefunden) g where not (g = any (l.alt_set)) order by g) as fehlend,
      case
        when coalesce(l.id, '') = '' then 'ohne_id'
        when l.n_dateien = 0 then 'ohne_datei'
        when cardinality(array(select g from unnest(l.gefunden) g where not (g = any (l.alt_set)))) > 0 then 'neu'
        when cardinality(l.alt_set) > 0 then 'schon_da'
        else 'datei_fehlt'
      end as art
    from lage l),
  nachher as (
    select u.*, coalesce(u.vorher, '[]'::jsonb) || to_jsonb(u.fehlend) as neu_sha from urteil u)`;

/** `journal` : le journal existe déjà (Postgres résout une table à l'analyse,
 *  même sous un `case` — le script le demande d'abord). */
export function trockenSql({ journal = false } = {}) {
  return `with ${LAGE_CTE}
  select
    (select version from fr) as version,
    (select count(*) from alle) as belege,
    ${ARTEN.map((a) => `(select count(*) from urteil where art = ${lit(a)}) as ${a}`).join(",\n    ")},
    (select coalesce(sum(cardinality(fehlend)), 0) from urteil where art = 'neu') as empreinten_neu,
    (select coalesce(sum(n_feld), 0) from urteil where art = 'neu') as aus_dateifeld,
    (select count(*) from (select h from nachher n, jsonb_array_elements_text(n.neu_sha) h
        where not n.geloescht and n.art <> 'ohne_id' group by h having count(distinct n.id) > 1) z) as alte_doppel_empreinten,
    (to_regprocedure('public.tankbeleg_doppel_sha(text)') is not null) as r32_da,
    exists (select 1 from pg_trigger where tgname = 'trg_11_tankbeleg_doppel' and tgrelid = 'public.app_state'::regclass) as sperre_da,
    ${journal ? `(select count(distinct lauf) from ${JOURNAL})` : "0"} as laeufe_vorher`;
}

export function anwendenSql({ erwartet, akteur = "Deploy-Agent (Release 3.2, Tankbeleg-Empreinten)" } = {}) {
  if (!Number.isInteger(erwartet) || erwartet < 0) throw new Error("erwartet (nombre entier) obligatoire");
  return `do $ts$
declare
  v_n int; v_neu int; v_ver bigint; v_wert jsonb; v_belege jsonb; v_lauf int; v_z record;
begin
  if to_regprocedure('public.tankbeleg_doppel_sha(text)') is null
     or not exists (select 1 from pg_trigger where tgname = 'trg_11_tankbeleg_doppel' and tgrelid = 'public.app_state'::regclass) then
    raise exception 'Empreinten : la migration R3.2 (20261027120000) n''est pas passée — rien n''est écrit';
  end if;
  perform set_config('lock_timeout', '5s', true);

  -- ① la valeur, lue avec sa version (verrou de ligne jusqu'à la fin du bloc)
  select a.value::jsonb, a.version into v_wert, v_ver from public.app_state a where a.key = ${lit(KEY)} for update;
  if v_wert is null or jsonb_typeof(v_wert) <> 'object' then
    raise exception 'Empreinten : ${KEY} illisible — rien n''est écrit';
  end if;

  -- ② le compte attendu
  with ${LAGE_CTE}
  select count(*) into v_neu from urteil where art = 'neu';
  if v_neu <> ${erwartet} then
    raise exception 'Empreinten : % Beleg(e) à compléter, ${erwartet} attendu(s) — rien n''est écrit', v_neu;
  end if;
  if v_neu = 0 then
    raise notice 'Empreinten : rien à compléter, rien n''est écrit';
    return;
  end if;

  -- ③ la sauvegarde de la valeur d'avant, et le journal
  create schema if not exists ${SCHEMA};
  revoke all on schema ${SCHEMA} from public;
  create table if not exists ${SICHERUNG} (lauf int, key text, value text, version bigint, updated_at timestamptz, gesichert_am timestamptz);
  create table if not exists ${JOURNAL} (lauf int, beleg_id text, vorher jsonb, nachher jsonb, quelle_feld int,
                                         am timestamptz, zurueck_am timestamptz);
  select coalesce(max(lauf), 0) + 1 into v_lauf from ${SICHERUNG};
  insert into ${SICHERUNG} select v_lauf, a.key, a.value, a.version, a.updated_at, now()
    from public.app_state a where a.key = ${lit(KEY)};

  -- ④ les empreintes complétées, rien d'autre ; CAS sur la version lue
  with ${LAGE_CTE}
  select coalesce(jsonb_agg(case when n.art = 'neu' then a.b || jsonb_build_object('dateienSha256', n.neu_sha) else a.b end
                            order by a.o), '[]'::jsonb)
    into v_belege from alle a left join nachher n on n.o = a.o;
  with ${LAGE_CTE}
  insert into ${JOURNAL} (lauf, beleg_id, vorher, nachher, quelle_feld, am)
  select v_lauf, n.id, n.vorher, n.neu_sha, n.n_feld, now() from nachher n where n.art = 'neu';

  -- trg_11 ne rejuge pas les doublons d'avant : coupé pour CETTE transaction
  alter table public.app_state disable trigger trg_11_tankbeleg_doppel;
  update public.app_state set value = jsonb_set(v_wert, '{belege}', v_belege)::text, version = v_ver + 1, updated_at = now()
   where key = ${lit(KEY)} and version is not distinct from v_ver;
  get diagnostics v_n = row_count;
  alter table public.app_state enable trigger trg_11_tankbeleg_doppel;
  if v_n <> 1 then raise exception 'Empreinten : ${KEY} a bougé pendant la correction — rien n''est écrit'; end if;

  -- ⑤ une ligne de journal par Beleg
  for v_z in select j.beleg_id, j.vorher, j.nachher from ${JOURNAL} j where j.lauf = v_lauf loop
    insert into public.event_idempotenz (idempotenz_key) values ('r32-sha:' || v_lauf || ':' || v_z.beleg_id) on conflict do nothing;
    insert into public.event_log (am, typ, domaene, aktion, akteur_name, ref_text, ref_id, tabelle, vorher, nachher, grund,
                                  payload, demo, idempotenz_key, quelle_key)
    values (now(), 'kraftstoff.tankbeleg_empreinten_nachgetragen', 'kraftstoff', 'tankbeleg_empreinten_nachgetragen', ${lit(akteur)},
            v_z.beleg_id, null, 'app_state',
            coalesce(jsonb_array_length(v_z.vorher), 0)::text || ' Empreinte(n)', jsonb_array_length(v_z.nachher)::text || ' Empreinte(n)',
            ${lit(GRUND)},
            jsonb_build_object('entscheidung', 'Inhaber, 27.10.2026', 'lauf', v_lauf, 'version_vorher', v_ver,
                               'skript', 'supabase/nur-produktion/20261028_tankbeleg_sha256_nachtragen.mjs'),
            false, 'r32-sha:' || v_lauf || ':' || v_z.beleg_id, 'r32_tankbeleg_sha256');
  end loop;
  raise notice 'Empreinten : % Beleg(e) complété(s), ${KEY} version % → %', v_neu, v_ver, v_ver + 1;
end $ts$;`;
}

/** Retour : chaque Beleg du journal (non encore rendu) dont `dateienSha256`
 *  est toujours celui posé ici reprend sa valeur d'avant (sans le champ s'il
 *  n'en avait pas). Un Beleg changé depuis est laissé. Version + 1. */
export const ROLLBACK_SQL = `do $tsr$
declare v_wert jsonb; v_ver bigint; v_belege jsonb; v_zurueck int; v_gelassen int;
begin
  if to_regclass(${lit(JOURNAL)}) is null then
    raise exception 'Empreinten-Rückweg : aucun journal — la correction n''est pas passée';
  end if;
  select a.value::jsonb, a.version into v_wert, v_ver from public.app_state a where a.key = ${lit(KEY)} for update;
  if v_wert is null then raise exception 'Empreinten-Rückweg : ${KEY} manque'; end if;
  create temp table _r on commit drop as
    select distinct on (j.beleg_id) j.beleg_id, j.vorher, j.nachher, j.lauf
      from ${JOURNAL} j where j.zurueck_am is null order by j.beleg_id, j.lauf desc;
  select coalesce(jsonb_agg(
           case when r.beleg_id is not null and (x.b -> 'dateienSha256') = r.nachher
                then case when r.vorher is null then x.b - 'dateienSha256' else x.b || jsonb_build_object('dateienSha256', r.vorher) end
                else x.b end order by x.o), '[]'::jsonb),
         count(*) filter (where r.beleg_id is not null and (x.b -> 'dateienSha256') = r.nachher),
         count(*) filter (where r.beleg_id is not null and (x.b -> 'dateienSha256') is distinct from r.nachher)
    into v_belege, v_zurueck, v_gelassen
    from jsonb_array_elements(${arrAus("v_wert -> 'belege'")}) with ordinality x(b, o)
    left join _r r on jsonb_typeof(x.b) = 'object' and r.beleg_id = x.b ->> 'id';
  update public.app_state set value = jsonb_set(v_wert, '{belege}', v_belege)::text, version = v_ver + 1, updated_at = now()
   where key = ${lit(KEY)};
  update ${JOURNAL} set zurueck_am = now() where zurueck_am is null;
  insert into public.event_log (am, typ, domaene, aktion, akteur_name, grund, payload, demo, quelle_key)
  values (now(), 'kraftstoff.tankbeleg_empreinten_zurueckgenommen', 'kraftstoff', 'tankbeleg_empreinten_zurueckgenommen', 'Deploy-Agent',
          'R3.2-Empreinten : retour en arrière', jsonb_build_object('zurueck', v_zurueck, 'gelassen', v_gelassen), false, 'r32_tankbeleg_sha256');
  raise notice 'Empreinten-Rückweg : % Beleg(e) rendu(s), % changé(s) depuis et laissé(s)', v_zurueck, v_gelassen;
end $tsr$;`;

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
  const ref = i >= 0 ? argv[i + 1] : null;
  if (argv.includes("--rollback") && !ref) { console.log(ROLLBACK_SQL); return; }
  if (![PRODUKTION, STAGING].includes(ref)) {
    console.error("--ref <référence du projet> obligatoire (staging ou production, en toutes lettres).");
    process.exit(2);
  }
  if (!process.env.SUPABASE_ACCESS_TOKEN) { console.error("SUPABASE_ACCESS_TOKEN fehlt."); process.exit(2); }
  if (argv.includes("--rollback")) {
    if (!argv.includes("--ja")) { console.log(ROLLBACK_SQL); console.log("Nichts geschrieben (ohne --ja)."); return; }
    await sql(ref, ROLLBACK_SQL);
    console.log("Empreinten zurückgenommen.");
    return;
  }
  const [stand] = await sql(ref, `select to_regclass(${lit(JOURNAL)}) is not null as journal,
    to_regprocedure('public.tankbeleg_doppel_sha(text)') is not null as r32`);
  if (!stand || !stand.r32) {
    console.error("R3.2 (Migration 20261027120000) ist auf diesem Projekt nicht eingespielt — Trockenlauf erst danach."); process.exit(3);
  }
  const [w] = await sql(ref, trockenSql({ journal: !!stand.journal }));
  console.log(`Trockenlauf ${ref === PRODUKTION ? "PRODUKTION" : "STAGING"} : ${KEY} v${w.version ?? "—"} · `
    + `R3.2: ${w.r32_da && w.sperre_da ? "ja" : "NEIN"} · frühere Läufe: ${w.laeufe_vorher}`);
  console.log(`  Belege ${w.belege} : neu ${w.neu} · schon_da ${w.schon_da} · datei_fehlt ${w.datei_fehlt}`
    + ` · ohne_datei ${w.ohne_datei} · ohne_id ${w.ohne_id}`);
  console.log(`  Empreinten neu ${w.empreinten_neu} (davon aus dem Dateifeld ${w.aus_dateifeld}) · `
    + `alte Doppel (gleiche Empreinte, ≥ 2 Belege, keine Sperre) ${w.alte_doppel_empreinten}`);
  const j = argv.indexOf("--erwartet");
  const erwartet = j >= 0 ? Number(argv[j + 1]) : NaN;
  if (!argv.includes("--ja")) { console.log(`Nichts geschrieben (ohne --ja). Schreiben : --ja --erwartet ${w.neu}`); return; }
  if (!Number.isInteger(erwartet)) { console.error("--erwartet N obligatoire mit --ja."); process.exit(2); }
  if (!(w.r32_da && w.sperre_da) || Number(w.neu) !== erwartet) {
    console.error("Abbruch : Bedingungen nicht erfüllt, es wird nichts geschrieben."); process.exit(3);
  }
  await sql(ref, anwendenSql({ erwartet }));
  console.log("Empreinten nachgetragen. Rückweg : --ref <ref> --rollback --ja");
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((e) => { console.error(String((e && e.message) || e)); process.exit(1); });
}
