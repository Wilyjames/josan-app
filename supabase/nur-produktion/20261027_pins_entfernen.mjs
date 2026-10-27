// =============================================================================
// supabase/nur-produktion/20261027_pins_entfernen.mjs — les PIN quittent le serveur
// =============================================================================
// UNE CORRECTION DE DONNÉES, PAS UNE MIGRATION. Décision du Inhaber (27.10.2026,
// Release 3.2), transmise par la coordination : la connexion PIN est morte
// (Befund 1 : l'app ne rend Login que sans compte ; Release 3.2 l'éteint dans
// le client), les PIN n'ont plus de raison d'être stockés.
// EXÉCUTÉ PAR LE DEPLOY-AGENT SEUL, APRÈS Release 3.2 (client sans porte PIN).
//
// CE QUI EST RETIRÉ (le Demo — clés demo:* et demoData.js — n'est pas touché) :
//   app:stammdaten.dispoPin                 la clé disparaît
//   app:stammdaten.rollen{rôle: PIN}        chaque PIN devient "" (= rôle sans PIN,
//                                           la forme de ROLLEN_DEF)
//   app:stammdaten.mitarbeiter[].pin        le champ disparaît
//   public.mitarbeiter.pin                  null (mode tables)
//
// L'ORDRE, ET AUCUN RACCOURCI :
//  ① trockenlauf : un NOMBRE par catégorie, jamais une valeur ;
//  ② `--ja --erwartet <n>` : n = le total du trockenlauf ; si la base a bougé,
//     rien n'est écrit ;
//  ③ AVANT d'écrire : sauvegarde s0x_sicherung._backup_pins_20261027 (art, ref,
//     wert) — schéma fermé à public, service_role seul ; elle existe déjà →
//     correction déjà passée, rien n'est écrit (idempotent) ;
//  ④ un bloc SQL atomique : table d'abord, puis la clé (nouvelle version) ;
//     chaque nombre est revérifié ; une ligne de journal (nombres seulement).
// RETOUR : `--rollback --ja` remet chaque PIN sauvegardé là où il manque encore
// (un PIN posé depuis n'est pas écrasé), journalise, et retire la sauvegarde.
//
//   node supabase/nur-produktion/20261027_pins_entfernen.mjs --ref <ref>                     trockenlauf
//   node supabase/nur-produktion/20261027_pins_entfernen.mjs --ref <ref> --ja --erwartet <n> écrire (Deploy-Agent)
//   node supabase/nur-produktion/20261027_pins_entfernen.mjs --ref <ref> --rollback --ja
//   node supabase/nur-produktion/20261027_pins_entfernen.mjs --rollback                      imprime le SQL du retour
// Aucune valeur de PIN n'est lue hors SQL ni imprimée ; le jeton
// (SUPABASE_ACCESS_TOKEN) ne s'imprime jamais.
// =============================================================================
import process from "node:process";

const PRODUKTION = "uvtruhrykxkvjutbzkup";
const STAGING = "sbiwnyrmfroabvnbjslj";

export const SCHEMA = "s0x_sicherung";
export const SICHERUNG = `${SCHEMA}._backup_pins_20261027`;
export const SCHLUESSEL = "app:stammdaten";
export const GRUND = "Inhaber 27.10.2026 (Release 3.2) : PIN-Anmeldung abgeschaltet, PINs vom Server entfernt (dispoPin, Rollen-PINs, Fichen-PINs).";

const lit = (s) => "'" + String(s).replace(/'/g, "''") + "'";

/** Ce qui porte un PIN, une ligne par PIN (art, ref, wert). Lecture seule. */
export const PINS_CTE = `
  sd as (select a.value::jsonb v from public.app_state a where a.key = ${lit(SCHLUESSEL)}),
  pins as (
    select 'dispoPin'::text art, ''::text ref, sd.v ->> 'dispoPin' wert from sd
     where nullif(sd.v ->> 'dispoPin', '') is not null
    union all
    select 'rolle', r.key, r.value #>> '{}' from sd, jsonb_each(case when jsonb_typeof(sd.v -> 'rollen') = 'object' then sd.v -> 'rollen' else '{}' end) r
     where nullif(r.value #>> '{}', '') is not null
    union all
    select 'fiche_kv', coalesce(nullif(e.x ->> 'id', ''), '#' || (e.n - 1)), e.x ->> 'pin'
      from sd, jsonb_array_elements(case when jsonb_typeof(sd.v -> 'mitarbeiter') = 'array' then sd.v -> 'mitarbeiter' else '[]' end)
           with ordinality e(x, n)
     where jsonb_typeof(e.x) = 'object' and nullif(e.x ->> 'pin', '') is not null
    union all
    select 'fiche_tabelle', m.id::text, m.pin from public.mitarbeiter m where nullif(m.pin, '') is not null)`;

export function trockenSql() {
  return `with ${PINS_CTE}
  select k.art, coalesce(c.n, 0)::int n, (to_regclass(${lit(SICHERUNG)}) is not null) as schon_gelaufen
    from (values ('dispoPin'), ('rolle'), ('fiche_kv'), ('fiche_tabelle')) k(art)
    left join (select art, count(*) n from pins group by art) c on c.art = k.art
   order by k.art`;
}

export function anwendenSql({ erwartet, akteur = "Deploy-Agent (Release 3.2, PINs)" }) {
  if (!Number.isInteger(erwartet) || erwartet < 0) throw new Error("erwartet : nombre entier attendu");
  return `do $pe$
declare v_n int; v_tab int; v_kv int; v_v jsonb; v_neu jsonb;
begin
  if to_regclass(${lit(SICHERUNG)}) is not null then
    raise exception 'PINs : la sauvegarde existe déjà — correction déjà passée, rien n''est écrit';
  end if;
  lock table public.app_state in share row exclusive mode;
  lock table public.mitarbeiter in share row exclusive mode;
  create temp table _pe_pins on commit drop as with ${PINS_CTE} select art, ref, wert from pins;
  select count(*) into v_n from _pe_pins;
  if v_n <> ${erwartet} then
    raise exception 'PINs : % PIN(s) en base, le trockenlauf en comptait ${erwartet} — rien n''est écrit', v_n;
  end if;
  create schema if not exists ${SCHEMA};
  revoke all on schema ${SCHEMA} from public;
  execute 'create table ${SICHERUNG} as select art, ref, wert, now() as gesichert_am from _pe_pins';
  execute 'revoke all on table ${SICHERUNG} from public';

  -- ① la table (mode tables)
  update public.mitarbeiter m set pin = null
    from _pe_pins p where p.art = 'fiche_tabelle' and m.id::text = p.ref and m.pin is not distinct from p.wert;
  get diagnostics v_tab = row_count;
  if v_tab <> (select count(*) from _pe_pins where art = 'fiche_tabelle') then
    raise exception 'PINs : % fiche(s) de table vidée(s) au lieu de % — annulé', v_tab, (select count(*) from _pe_pins where art = 'fiche_tabelle');
  end if;

  -- ② la clé : sans dispoPin, rollen à "", fiches sans pin ; une version de plus
  select a.value::jsonb into v_v from public.app_state a where a.key = ${lit(SCHLUESSEL)};
  v_kv := (select count(*) from _pe_pins where art <> 'fiche_tabelle');
  if v_v is not null and v_kv > 0 then
    v_neu := v_v - 'dispoPin';
    if jsonb_typeof(v_v -> 'rollen') = 'object' then
      v_neu := jsonb_set(v_neu, '{rollen}', coalesce((select jsonb_object_agg(r.key, '') from jsonb_each(v_v -> 'rollen') r), '{}'));
    end if;
    if jsonb_typeof(v_v -> 'mitarbeiter') = 'array' then
      v_neu := jsonb_set(v_neu, '{mitarbeiter}', coalesce((select jsonb_agg(case when jsonb_typeof(x) = 'object' then x - 'pin' else x end order by n)
                                                             from jsonb_array_elements(v_v -> 'mitarbeiter') with ordinality t(x, n)), '[]'));
    end if;
    update public.app_state set value = v_neu::text, version = coalesce(version, 0) + 1, updated_at = now()
     where key = ${lit(SCHLUESSEL)};
  end if;
  if exists (with ${PINS_CTE} select 1 from pins) then
    raise exception 'PINs : il en reste après l''écriture — annulé';
  end if;

  insert into public.event_log (am, typ, domaene, aktion, akteur_name, grund, payload, demo, quelle_key)
  values (now(), 'sicherung.pins_entfernt', 'rechte', 'pins_entfernt', ${lit(akteur)}, ${lit(GRUND)},
          (select jsonb_build_object('gesamt', count(*),
                                     'dispoPin', count(*) filter (where art = 'dispoPin'),
                                     'rollen', count(*) filter (where art = 'rolle'),
                                     'fichen_kv', count(*) filter (where art = 'fiche_kv'),
                                     'fichen_tabelle', count(*) filter (where art = 'fiche_tabelle'),
                                     'sicherung', ${lit(SICHERUNG)},
                                     'skript', 'supabase/nur-produktion/20261027_pins_entfernen.mjs') from _pe_pins),
          false, 'r32_pins_entfernen');
  raise notice 'PINs : % retiré(s)', ${erwartet};
end $pe$;`;
}

/** Retour : chaque PIN sauvegardé revient là où il manque encore ; un PIN
 *  posé depuis reste. La sauvegarde est retirée ensuite. */
export function rollbackSql() {
  return `do $per$
declare v_v jsonb; v_n_tab int; v_n_kv int := 0; r record; i int;
begin
  if to_regclass(${lit(SICHERUNG)}) is null then
    raise exception 'PINs-Rückweg : aucune sauvegarde — la correction n''est pas passée';
  end if;
  select a.value::jsonb into v_v from public.app_state a where a.key = ${lit(SCHLUESSEL)} for update;
  if v_v is not null then
    for r in execute 'select art, ref, wert from ${SICHERUNG} where art <> ''fiche_tabelle''' loop
      if r.art = 'dispoPin' and nullif(v_v ->> 'dispoPin', '') is null then
        v_v := v_v || jsonb_build_object('dispoPin', r.wert); v_n_kv := v_n_kv + 1;
      elsif r.art = 'rolle' and jsonb_typeof(v_v -> 'rollen') = 'object' and nullif(v_v -> 'rollen' ->> r.ref, '') is null then
        v_v := jsonb_set(v_v, array['rollen', r.ref], to_jsonb(r.wert)); v_n_kv := v_n_kv + 1;
      elsif r.art = 'fiche_kv' and jsonb_typeof(v_v -> 'mitarbeiter') = 'array' then
        select (n - 1)::int into i from jsonb_array_elements(v_v -> 'mitarbeiter') with ordinality t(x, n)
         where (case when left(r.ref, 1) = '#' then (n - 1)::text = substr(r.ref, 2) else x ->> 'id' = r.ref end)
           and nullif(x ->> 'pin', '') is null
         limit 1;
        if i is not null then
          v_v := jsonb_set(v_v, array['mitarbeiter', i::text, 'pin'], to_jsonb(r.wert)); v_n_kv := v_n_kv + 1;
        end if;
      end if;
    end loop;
    if v_n_kv > 0 then
      update public.app_state set value = v_v::text, version = coalesce(version, 0) + 1, updated_at = now()
       where key = ${lit(SCHLUESSEL)};
    end if;
  end if;
  execute 'update public.mitarbeiter m set pin = s.wert from ${SICHERUNG} s
            where s.art = ''fiche_tabelle'' and m.id::text = s.ref and m.pin is null';
  get diagnostics v_n_tab = row_count;
  insert into public.event_log (am, typ, domaene, aktion, akteur_name, grund, payload, demo, quelle_key)
  values (now(), 'sicherung.pins_zurueck', 'rechte', 'pins_zurueck', 'Deploy-Agent', 'PINs : retour en arrière',
          jsonb_build_object('kv', v_n_kv, 'tabelle', v_n_tab), false, 'r32_pins_entfernen');
  execute 'drop table ${SICHERUNG}';
  raise notice 'PINs-Rückweg : % dans la clé, % dans la table', v_n_kv, v_n_tab;
end $per$;`;
}
export const ROLLBACK_SQL = rollbackSql();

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
  if (argv.includes("--rollback") && !ref) { console.log(rollbackSql()); return; }
  if (![PRODUKTION, STAGING].includes(ref)) {
    console.error("--ref <référence du projet> obligatoire (staging ou production, en toutes lettres).");
    process.exit(2);
  }
  if (!process.env.SUPABASE_ACCESS_TOKEN) { console.error("SUPABASE_ACCESS_TOKEN fehlt."); process.exit(2); }
  if (argv.includes("--rollback")) {
    if (!argv.includes("--ja")) { console.log(rollbackSql()); console.log("Nichts geschrieben (ohne --ja)."); return; }
    await sql(ref, rollbackSql());
    console.log("PINs zurückgesetzt.");
    return;
  }
  const zeilen = await sql(ref, trockenSql());
  console.log(`Trockenlauf ${ref === PRODUKTION ? "PRODUKTION" : "STAGING"} · schon gelaufen: ${zeilen.some((z) => z.schon_gelaufen) ? "JA" : "nein"}`);
  for (const z of zeilen) console.log(`  ${z.art.padEnd(14)} ${String(z.n).padStart(4)}`);
  const gesamt = zeilen.reduce((s, z) => s + Number(z.n || 0), 0);
  console.log(`  gesamt         ${String(gesamt).padStart(4)}`);
  if (!argv.includes("--ja")) { console.log(`Nichts geschrieben (ohne --ja). Zum Schreiben : --ja --erwartet ${gesamt}`); return; }
  const j = argv.indexOf("--erwartet");
  const erwartet = j >= 0 ? Number(argv[j + 1]) : NaN;
  if (!Number.isInteger(erwartet)) { console.error("--erwartet <n> obligatoire (la zahl du trockenlauf)."); process.exit(2); }
  if (erwartet !== gesamt) { console.error(`Abbruch : trockenlauf ${gesamt}, erwartet ${erwartet} — nichts geschrieben.`); process.exit(3); }
  await sql(ref, anwendenSql({ erwartet }));
  console.log(`${erwartet} PINs entfernt. Rückweg : --ref <ref> --rollback --ja`);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((e) => { console.error(String((e && e.message) || e)); process.exit(1); });
}
