// =============================================================================
// supabase/nur-produktion/20261026_s0x_korrektur.mjs — S0x (Audit Welle 2)
// =============================================================================
// UNE CORRECTION DE DONNÉES, PAS UNE MIGRATION. Décision de la coordination,
// mandat du Inhaber (26.10.2026) :
//
//  (1) Fiche 661bv01 (champ `start`) et taux 4pu4jhf / eigener_zusatz / 100 :
//      LA VALEUR DU KV FAIT FOI (celle que les écrans et la paie utilisent).
//      La table est alignée sur le KV : un UPDATE d'une ligne chacun, gardé
//      par l'ancienne valeur, après copie dans la table de sauvegarde.
//  (2) Les 14 lignes `mitarbeiter` actives sans fiche ni départ : AUCUNE
//      suppression, AUCUN Austrittsdatum inventé. Elles passent à
//      aktiv = false (= ce que l'application montre aujourd'hui), avec
//      sauvegarde (s0x_sicherung._backup_mitarbeiter_ohne_fiche_20261026),
//      une ligne de journal par ligne (event_log : qui, quand, motif) et le
//      SQL de retour ci-dessous.
//      RÈGLE DE PROTECTION : une ligne citée par le plan de la semaine en
//      cours ou d'une semaine future (zuweisungen ; plan:week:* des mêmes
//      semaines), par la paie du mois courant ou du précédent
//      (lohn_abrechnungen), par un LN ouvert (leistungsnachweise ; state:ln,
//      state:lnanfragen) ou par une absence d'aujourd'hui ou plus tard
//      (presence, urlaub_buchungen ; state:antraege, state:sonstige_antraege,
//      state:verf), ou nommée dans les relevés de la paie (state:lohnklaerung,
//      state:lohnkosten, state:zeitbefunde, state:ist, state:anwesen) n'est
//      PAS désactivée : elle est rendue à part. Dans le KV la recherche est
//      textuelle (id technique ou nom entre guillemets), sans borne de date :
//      elle protège trop plutôt que pas assez.
//
// L'ENSEMBLE EST RECALCULÉ À L'EXÉCUTION, DANS LE MÊME BLOC SQL QUI ÉCRIT : si
// les lignes actives sans fiche ne sont pas EXACTEMENT les 14 mesurées en
// Production le 26.10 (ERWARTET ci-dessous, ids techniques), tout s'arrête
// avant la première écriture. Une seconde exécution s'arrête aussi (la
// sauvegarde existe déjà).
//
//   node supabase/nur-produktion/20261026_s0x_korrektur.mjs --ref <ref>             trockenlauf (lecture seule)
//   node supabase/nur-produktion/20261026_s0x_korrektur.mjs --ref <ref> --mit-namen  idem, noms en sortie LOCALE
//   node supabase/nur-produktion/20261026_s0x_korrektur.mjs --ref <ref> --ja         écrire (Deploy-Agent)
// Staging d'abord (l'ensemble y diffère : le bloc s'arrête, c'est le
// trockenlauf qui compte) ; Production par le Deploy-Agent, au pas Prod de la
// Release 2, après « OK production » du Inhaber. Aucun nom n'entre dans le
// dépôt ; le jeton (SUPABASE_ACCESS_TOKEN) ne s'imprime jamais.
//
// RETOUR EN ARRIÈRE (SQL editor, une transaction) : voir `ROLLBACK_SQL`, aussi
// imprimé par `--rollback`.
// =============================================================================
import process from "node:process";

const PRODUKTION = "uvtruhrykxkvjutbzkup";
const STAGING = "sbiwnyrmfroabvnbjslj";

/** Les 14 lignes actives sans fiche ni départ, mesurées en Production le
 *  26.10.2026 (scripts/audit-w2/zeilen-ohne-fiche.mjs --produktion). Ids
 *  techniques (`mitarbeiter.source_key`), aucun nom. */
export const ERWARTET = Object.freeze([
  "1nap0aq", "4cs5ns3", "6b8fgje", "fffmcpj", "gfc8hpv", "i6p8w1f", "jtjt6sm",
  "k0nod8d", "lt7yre4", "q9555bd", "r3iwvxr", "rbz4cl6", "x08e5p8", "yiix4f4",
]);
export const FICHE_START = "661bv01";
export const LOHNSATZ = Object.freeze({ ref: "4pu4jhf", code: "100",
  source_key: "state:lohnsaetze|loehne|4pu4jhf|eigener_zusatz|100" });
export const GRUND = "S04: Zeile ohne Fiche, App zeigt sie nicht";
export const SCHEMA = "s0x_sicherung";

const lit = (s) => "'" + String(s).replace(/'/g, "''") + "'";
const arr = (xs) => `array[${xs.map(lit).join(", ")}]::text[]`;

/** Les lignes actives sans fiche ni départ, et pour chacune ses protections.
 *  Une requête qui ne fait que LIRE ; le bloc d'écriture la reprend telle
 *  quelle (même texte), c'est ce qui rend le trockenlauf fidèle. */
export const KANDIDATEN_CTE = `
  sd as (select a.value::jsonb v from public.app_state a where a.key = 'app:stammdaten'),
  fichen as (
    select f ->> 'id' id, f from sd, jsonb_array_elements(case when jsonb_typeof(sd.v -> 'mitarbeiter') = 'array' then sd.v -> 'mitarbeiter' else '[]' end) f
     where jsonb_typeof(f -> 'id') in ('string', 'number') and f ->> 'id' <> ''
       and jsonb_typeof(f -> 'name') = 'string' and btrim(f ->> 'name') <> ''),
  register as (
    select jsonb_object_keys(case when jsonb_typeof(sd.v -> 'austritte') = 'object' then sd.v -> 'austritte' else '{}' end) k from sd),
  montag as (select (date_trunc('week', current_date))::date d),
  kandidaten as (
    select m.id, m.source_key, m.name
      from public.mitarbeiter m
     where m.deleted_at is null and m.aktiv is not false and m.source_key is not null
       and not exists (select 1 from fichen f where f.id = m.source_key)
       and not exists (select 1 from register r where r.k = m.source_key)),
  schutz as (
    select k.id, k.source_key, k.name, array_remove(array[
      case when exists (select 1 from public.zuweisungen z join public.schichten s on s.id = z.schicht_id, montag
                         where z.mitarbeiter_id = k.id and s.datum >= montag.d) then 'zuweisung_ab_dieser_woche' end,
      case when exists (select 1 from public.plan_wochen p join public.app_state a on a.key = 'plan:week:' || p.tag, montag
                         where p.deleted_at is null and p.monday >= montag.d
                           and (position(to_json(k.name)::text in a.value) > 0 or position(to_json(k.source_key)::text in a.value) > 0))
           then 'plan_kv_ab_dieser_woche' end,
      case when exists (select 1 from public.lohn_abrechnungen l
                         where (l.mitarbeiter_id = k.id or l.mitarbeiter_ref = k.source_key)
                           and l.monat in (to_char(current_date, 'YYYY-MM'), to_char(current_date - interval '1 month', 'YYYY-MM')))
           then 'lohn_monat_oder_vormonat' end,
      case when exists (select 1 from public.leistungsnachweise n
                         where n.status::text in ('angefordert', 'eingereicht', 'abgelehnt')
                           and (n.sakra_mitarbeiter_id = k.id
                                or exists (select 1 from public.ln_schichten ls join public.zuweisungen z on z.schicht_id = ls.schicht_id
                                            where ls.ln_id = n.id and z.mitarbeiter_id = k.id)))
           then 'ln_offen' end,
      case when exists (select 1 from public.presence pr
                         where pr.mitarbeiter_id = k.id and pr.deleted_at is null and coalesce(pr.bis, pr.von) >= current_date)
             or exists (select 1 from public.urlaub_buchungen u where u.mitarbeiter_id = k.id and u.tag >= current_date)
           then 'abwesenheit_ab_heute' end,
      case when exists (select 1 from public.app_state a
                         where a.key in ('state:ln', 'state:lnanfragen', 'state:antraege', 'state:sonstige_antraege', 'state:verf',
                                         'state:lohnklaerung', 'state:lohnkosten', 'state:zeitbefunde', 'state:ist', 'state:anwesen')
                           and (position(to_json(k.name)::text in a.value) > 0 or position(to_json(k.source_key)::text in a.value) > 0))
           then 'kv_ln_lohn_abwesenheit_erwaehnt' end
    ], null) gruende
      from kandidaten k)`;

/** Le trockenlauf : rien n'est écrit. */
export function trockenSql() {
  return `with ${KANDIDATEN_CTE}
  select s.source_key, s.name, s.gruende,
         (select f ->> 'start' from fichen f where f.id = ${lit(FICHE_START)}) as kv_start,
         (select m.start_adresse from public.mitarbeiter m where m.source_key = ${lit(FICHE_START)}) as tab_start,
         (select (v #>> ${lit(`{loehne,${LOHNSATZ.ref},zusaetze,${LOHNSATZ.code}}`)}) from (select a.value::jsonb v from public.app_state a where a.key = 'state:lohnsaetze') x) as kv_satz,
         (select l.satz::text from public.lohn_stundensaetze l where l.source_key = ${lit(LOHNSATZ.source_key)}) as tab_satz
    from schutz s order by s.source_key`;
}

/** L'écriture : UN bloc, atomique. Il recalcule, compare, sauvegarde, écrit,
 *  journalise — ou s'arrête avant la première écriture. */
export function anwendenSql({ erwartet = ERWARTET, akteur = "Deploy-Agent (Release 2, S0x)" } = {}) {
  const sortiert = [...erwartet].sort();
  return `do $s0x$
declare
  v_ist text[];
  v_frei uuid[];
  v_geschuetzt jsonb;
  v_kv_start text; v_tab_start text;
  v_kv_satz numeric; v_tab_satz numeric;
  v_n int;
  v_zeile record;
begin
  -- ① l'ensemble, recalculé
  with ${KANDIDATEN_CTE}
  select coalesce(array_agg(s.source_key order by s.source_key), '{}'),
         coalesce(array_agg(s.id) filter (where cardinality(s.gruende) = 0), '{}'),
         coalesce(jsonb_agg(jsonb_build_object('source_key', s.source_key, 'gruende', s.gruende))
                  filter (where cardinality(s.gruende) > 0), '[]')
    into v_ist, v_frei, v_geschuetzt
    from schutz s;
  if v_ist is distinct from ${arr(sortiert)} then
    raise exception 'S0x : l''ensemble mesuré (% lignes) n''est plus celui d''aujourd''hui (% lignes : %) — rien n''est écrit',
      ${sortiert.length}, cardinality(v_ist), array_to_string(v_ist, ', ');
  end if;

  -- ② la sauvegarde ; elle existe déjà = déjà exécuté → arrêt
  create schema if not exists ${SCHEMA};
  revoke all on schema ${SCHEMA} from public;
  if to_regclass('${SCHEMA}._backup_mitarbeiter_ohne_fiche_20261026') is not null then
    raise exception 'S0x : la sauvegarde existe déjà — correction déjà passée, rien n''est écrit';
  end if;
  execute 'create table ${SCHEMA}._backup_mitarbeiter_ohne_fiche_20261026 as
           select m.*, now() as gesichert_am from public.mitarbeiter m where m.id = any ($1)' using v_frei;
  execute 'create table ${SCHEMA}._backup_werte_20261026 (tabelle text, source_key text, spalte text, alt text, neu text, gesichert_am timestamptz default now())';

  -- ③ les lignes sans fiche, non protégées : aktiv = false, une ligne de journal chacune
  for v_zeile in select m.id, m.source_key from public.mitarbeiter m where m.id = any (v_frei) loop
    update public.mitarbeiter set aktiv = false where id = v_zeile.id and aktiv is not false;
    insert into public.event_idempotenz (idempotenz_key) values ('s0x:aktiv:' || v_zeile.id) on conflict do nothing;
    insert into public.event_log (am, typ, domaene, aktion, akteur_name, ref_text, ref_id, tabelle, vorher, nachher, grund,
                                  payload, demo, idempotenz_key, quelle_key)
    values (now(), 'stammdaten.zeile_deaktiviert', 'stammdaten', 'zeile_deaktiviert', ${lit(akteur)}, v_zeile.source_key, v_zeile.id,
            'mitarbeiter', 'aktiv', 'inaktiv', ${lit(GRUND)},
            jsonb_build_object('entscheidung', 'Koordinator im Auftrag des Inhabers, 26.10.2026', 'skript', 'supabase/nur-produktion/20261026_s0x_korrektur.mjs'),
            false, 's0x:aktiv:' || v_zeile.id, 's0x_korrektur');
  end loop;

  -- ④ la fiche ${FICHE_START} : le champ start du KV fait foi
  select f ->> 'start' into v_kv_start from (select a.value::jsonb v from public.app_state a where a.key = 'app:stammdaten') sd,
    jsonb_array_elements(sd.v -> 'mitarbeiter') f where f ->> 'id' = ${lit(FICHE_START)} and jsonb_typeof(f -> 'start') = 'string';
  select m.start_adresse into v_tab_start from public.mitarbeiter m where m.source_key = ${lit(FICHE_START)};
  if v_kv_start is not null and v_tab_start is distinct from v_kv_start then
    insert into ${SCHEMA}._backup_werte_20261026 (tabelle, source_key, spalte, alt, neu)
    values ('mitarbeiter', ${lit(FICHE_START)}, 'start_adresse', v_tab_start, v_kv_start);
    update public.mitarbeiter set start_adresse = v_kv_start
     where source_key = ${lit(FICHE_START)} and start_adresse is not distinct from v_tab_start;
    get diagnostics v_n = row_count;
    if v_n <> 1 then raise exception 'S0x : la fiche ${FICHE_START} a bougé pendant la correction'; end if;
  end if;

  -- ⑤ le taux ${LOHNSATZ.source_key} : la valeur du KV fait foi
  select (a.value::jsonb #>> ${lit(`{loehne,${LOHNSATZ.ref},zusaetze,${LOHNSATZ.code}}`)})::numeric into v_kv_satz
    from public.app_state a where a.key = 'state:lohnsaetze'
     and jsonb_typeof(a.value::jsonb #> ${lit(`{loehne,${LOHNSATZ.ref},zusaetze,${LOHNSATZ.code}}`)}) = 'number';
  select l.satz into v_tab_satz from public.lohn_stundensaetze l where l.source_key = ${lit(LOHNSATZ.source_key)};
  if v_kv_satz is not null and v_tab_satz is distinct from v_kv_satz then
    insert into ${SCHEMA}._backup_werte_20261026 (tabelle, source_key, spalte, alt, neu)
    values ('lohn_stundensaetze', ${lit(LOHNSATZ.source_key)}, 'satz', v_tab_satz::text, v_kv_satz::text);
    update public.lohn_stundensaetze set satz = v_kv_satz
     where source_key = ${lit(LOHNSATZ.source_key)} and satz is not distinct from v_tab_satz;
    get diagnostics v_n = row_count;
    if v_n <> 1 then raise exception 'S0x : le taux a bougé pendant la correction'; end if;
  end if;

  raise notice 'S0x : % ligne(s) désactivée(s), % protégée(s) : %', cardinality(v_frei), jsonb_array_length(v_geschuetzt), v_geschuetzt;
end $s0x$;`;
}

/** Retour en arrière, une transaction (SQL editor). */
export const ROLLBACK_SQL = `begin;
update public.mitarbeiter m set aktiv = b.aktiv
  from ${SCHEMA}._backup_mitarbeiter_ohne_fiche_20261026 b where b.id = m.id;
update public.mitarbeiter m set start_adresse = w.alt
  from ${SCHEMA}._backup_werte_20261026 w
 where w.tabelle = 'mitarbeiter' and w.spalte = 'start_adresse' and m.source_key = w.source_key;
update public.lohn_stundensaetze l set satz = w.alt::numeric
  from ${SCHEMA}._backup_werte_20261026 w
 where w.tabelle = 'lohn_stundensaetze' and w.spalte = 'satz' and l.source_key = w.source_key;
-- le journal reste (append-only) ; une ligne dit le retour :
insert into public.event_log (am, typ, domaene, aktion, akteur_name, grund, demo, quelle_key)
values (now(), 'stammdaten.s0x_zurueckgenommen', 'stammdaten', 's0x_zurueckgenommen', 'Deploy-Agent', 'S0x : retour en arrière', false, 's0x_korrektur');
drop table ${SCHEMA}._backup_werte_20261026;
drop table ${SCHEMA}._backup_mitarbeiter_ohne_fiche_20261026;
commit;`;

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
  if (argv.includes("--rollback")) { console.log(ROLLBACK_SQL); return; }
  const i = argv.indexOf("--ref");
  const ref = i >= 0 ? argv[i + 1] : null;
  if (![PRODUKTION, STAGING].includes(ref)) {
    console.error("--ref <référence du projet> obligatoire (staging ou production, en toutes lettres).");
    process.exit(2);
  }
  if (!process.env.SUPABASE_ACCESS_TOKEN) { console.error("SUPABASE_ACCESS_TOKEN fehlt."); process.exit(2); }
  const zeilen = await sql(ref, trockenSql());
  const mitNamen = argv.includes("--mit-namen");
  const ist = zeilen.map((z) => z.source_key).sort();
  const gleich = JSON.stringify(ist) === JSON.stringify([...ERWARTET].sort());
  console.log(`Trockenlauf ${ref === PRODUKTION ? "PRODUKTION" : "STAGING"} : ${ist.length} aktive Zeilen ohne Fiche — `
    + (gleich ? "= gemessene Menge" : `≠ gemessene Menge (${ERWARTET.length}) : der Lauf bricht ab`));
  for (const z of zeilen) {
    console.log(`  ${z.source_key}${mitNamen ? "  " + z.name : ""}  →  ${z.gruende.length ? "GESCHÜTZT: " + z.gruende.join(", ") : "aktiv=false"}`);
  }
  const w = zeilen[0] || {};
  console.log(`  ${FICHE_START}.start : ${w.kv_start === w.tab_start ? "gleich" : "KV ≠ Tabelle → Tabelle übernimmt den KV-Wert"}`);
  console.log(`  ${LOHNSATZ.source_key} : KV ${w.kv_satz ?? "—"} / Tabelle ${w.tab_satz ?? "—"}`);
  if (!argv.includes("--ja")) { console.log("Nichts geschrieben (ohne --ja)."); return; }
  if (!gleich) { console.error("Abbruch : die Menge weicht ab, es wird nichts geschrieben."); process.exit(3); }
  await sql(ref, anwendenSql());
  console.log("S0x angewendet. Rückweg : node supabase/nur-produktion/20261026_s0x_korrektur.mjs --rollback");
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((e) => { console.error(String((e && e.message) || e)); process.exit(1); });
}
