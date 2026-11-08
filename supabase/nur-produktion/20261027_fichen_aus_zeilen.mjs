// =============================================================================
// supabase/nur-produktion/20261027_fichen_aus_zeilen.mjs — S04, suite de S0x
// =============================================================================
// UNE CORRECTION DE DONNÉES, PAS UNE MIGRATION. Décision du Inhaber (27.10.2026),
// transmise par la coordination : 3 des 4 lignes `mitarbeiter` actives sans fiche
// que S0x PROTÈGE (citées par le KV — LN, paie, absences) reçoivent leur FICHE
// dans app:stammdaten, construite depuis leur ligne ; la quatrième (rbz4cl6) est
// un doublon d'une fiche existante et reste telle quelle (voir ERWARTET).
//
//  · LA FICHE = la règle du client, `ficheAusZeile` (stammdatenTabellen.js) :
//    l'id = source_key ; chaque champ de MA_SPALTEN que la ligne PORTAIT
//    (`getragene_felder` ; sans cette liste : colonne non nulle), sa valeur de
//    colonne ; puis `weitere` (sans `id`). Aucune valeur n'est inventée.
//  · AVANT d'écrire : les 3 lignes existent, sont actives, sans fiche du même
//    id, sans fiche du même nom (namens_schluessel), absentes du registre des
//    départs ; et S0x est passé (sa sauvegarde existe) — ordre en Production :
//    APRÈS 20261026_s0x_korrektur.mjs.
//  · L'ÉCRITURE : un CAS sur la version d'app:stammdaten, comme l'application
//    (`update … set version = v + 1 where version = v`) ; les 3 fiches sont
//    AJOUTÉES en fin de liste (les 3 fiches), rien d'autre ne change dans le bloc. Le bloc
//    d'avant est sauvegardé (s0x_sicherung._backup_stammdaten_block_20261027),
//    une ligne de journal par fiche.
//  · Le bloc est réécrit sous sa forme jsonb (clés réordonnées, espaces) :
//    même contenu, l'application relit par JSON.parse.
//
//   node supabase/nur-produktion/20261027_fichen_aus_zeilen.mjs --ref <ref>              trockenlauf (lecture seule)
//   node supabase/nur-produktion/20261027_fichen_aus_zeilen.mjs --ref <ref> --mit-namen  idem, noms en sortie LOCALE
//   node supabase/nur-produktion/20261027_fichen_aus_zeilen.mjs --ref <ref> --ja         écrire (Deploy-Agent)
//   node supabase/nur-produktion/20261027_fichen_aus_zeilen.mjs --ref <ref> --rollback --ja
//   node supabase/nur-produktion/20261027_fichen_aus_zeilen.mjs --rollback               imprime le SQL du retour
// Aucun nom n'entre dans le dépôt ; le jeton (SUPABASE_ACCESS_TOKEN) ne s'imprime jamais.
// =============================================================================
import process from "node:process";

const PRODUKTION = "uvtruhrykxkvjutbzkup";
const STAGING = "sbiwnyrmfroabvnbjslj";

/** Les lignes protégées par S0x (trockenlauf Production du 26.10.2026) qui
 *  reçoivent leur fiche. rbz4cl6, la quatrième, N'EN REÇOIT PAS : le
 *  trockenlauf Production du 27.10 lui a trouvé une fiche du même nom (mêmes
 *  courriel, téléphone et date de naissance ; l'id de cette fiche porte le nom
 *  de la personne et n'entre donc pas dans le dépôt) — un doublon. Décision de
 *  la coordination (27.10) : rbz4cl6 reste active et inchangée, la fusion est
 *  soumise au Inhaber. */
export const ERWARTET = Object.freeze(["k0nod8d", "q9555bd", "x08e5p8"]);
export const DUBLETTE = "rbz4cl6";
export const GRUND = "S04: Fiche aus Tabellenzeile wiederhergestellt, Entscheidung Inhaber 27.10.";
export const SCHEMA = "s0x_sicherung";
export const SICHERUNG = `${SCHEMA}._backup_stammdaten_block_20261027`;
export const S0X_SICHERUNG = `${SCHEMA}._backup_mitarbeiter_ohne_fiche_20261026`;

/** Copie de MA_SPALTEN (src/data/repositories/stammdatenTabellen.js) : champ
 *  de la fiche → colonne. Le banc vérifie l'égalité des deux. */
export const MA_SPALTEN = Object.freeze({
  name: "name", tel: "tel", email: "email", start: "start_adresse", geo: "geo",
  funktionen: "funktionen", eintritt: "eintritt", austritt: "austritt", aktiv: "aktiv",
  gesperrteFunktionen: "gesperrte_funktionen", personalnr: "personalnr", geburtstag: "geburtstag",
  sprache: "sprache", vertrag: "vertrag", steuerklasse: "steuerklasse", notfallName: "notfall_name",
  notfallTel: "notfall_tel", urlaubTage: "urlaub_tage", pin: "pin", setupOk: "setup_ok",
});

const lit = (s) => "'" + String(s).replace(/'/g, "''") + "'";
const arr = (xs) => `array[${xs.map(lit).join(", ")}]::text[]`;

/** `ficheAusZeile` en SQL, pour la ligne `m`. */
export function ficheSql(m = "m") {
  const teile = Object.entries(MA_SPALTEN).map(([feld, spalte]) =>
    `case when (${m}.getragene_felder is null and ${m}.${spalte} is not null) or ${lit(feld)} = any (${m}.getragene_felder)
          then jsonb_build_object(${lit(feld)}, to_jsonb(${m}.${spalte})) else '{}'::jsonb end`);
  return `(jsonb_build_object('id', ${m}.source_key)\n   || ${teile.join("\n   || ")}\n   || coalesce(case when jsonb_typeof(${m}.weitere) = 'object' then ${m}.weitere - 'id' end, '{}'::jsonb))`;
}

/** Ce que chaque ligne attendue montre aujourd'hui — lecture seule. Le bloc
 *  d'écriture reprend la même requête. */
export const LAGE_CTE = `
  sd as (select a.value::jsonb v, a.version from public.app_state a where a.key = 'app:stammdaten'),
  fichen as (
    select f from sd, jsonb_array_elements(case when jsonb_typeof(sd.v -> 'mitarbeiter') = 'array' then sd.v -> 'mitarbeiter' else '[]' end) f
     where jsonb_typeof(f) = 'object'),
  lage as (
    select e.sk, m.id, m.name,
      (m.id is not null) as zeile_da,
      coalesce(m.aktiv is not false and m.deleted_at is null, false) as aktiv,
      exists (select 1 from fichen where fichen.f ->> 'id' = e.sk) as fiche_gleiche_id,
      exists (select 1 from fichen where m.name is not null and jsonb_typeof(fichen.f -> 'name') = 'string'
                and public.namens_schluessel(fichen.f ->> 'name') = public.namens_schluessel(m.name)) as fiche_gleicher_name,
      exists (select 1 from sd where jsonb_typeof(sd.v -> 'austritte') = 'object' and (sd.v -> 'austritte') ? e.sk) as im_austrittsregister,
      case when m.id is not null then ${ficheSql("m")} end as fiche
    from unnest(${arr(ERWARTET)}) e(sk)
    left join public.mitarbeiter m on m.source_key = e.sk)`;

export function trockenSql() {
  return `with ${LAGE_CTE}
  select l.sk, l.name, l.zeile_da, l.aktiv, l.fiche_gleiche_id, l.fiche_gleicher_name, l.im_austrittsregister,
         (select array_agg(k order by k) from jsonb_object_keys(l.fiche) k) as felder,
         (select version from sd) as block_version,
         (to_regclass(${lit(S0X_SICHERUNG)}) is not null) as s0x_gelaufen,
         (to_regclass(${lit(SICHERUNG)}) is not null) as schon_gelaufen
    from lage l order by l.sk`;
}

export function anwendenSql({ akteur = "Deploy-Agent (Release 2, S04-Fichen)", s0xPflicht = true } = {}) {
  return `do $fz$
declare
  v_ok int; v_n int; v_ver bigint; v_wert jsonb; v_neu jsonb; v_zeile record;
begin
  ${s0xPflicht ? `if to_regclass(${lit(S0X_SICHERUNG)}) is null then
    raise exception 'Fichen : S0x n''est pas passé (sa sauvegarde manque) — ordre : s0x_korrektur d''abord, rien n''est écrit';
  end if;` : "-- banc : l'ordre S0x n'est pas exigé"}
  if to_regclass(${lit(SICHERUNG)}) is not null then
    raise exception 'Fichen : la sauvegarde existe déjà — correction déjà passée, rien n''est écrit';
  end if;

  -- ① les lignes attendues, recalculées
  with ${LAGE_CTE}
  select count(*) filter (where zeile_da and aktiv and not fiche_gleiche_id and not fiche_gleicher_name and not im_austrittsregister)
    into v_ok from lage;
  if v_ok <> ${ERWARTET.length} then
    raise exception 'Fichen : % ligne(s) sur ${ERWARTET.length} remplissent les conditions (ligne active, aucune fiche du même id ni du même nom, hors registre des départs) — rien n''est écrit', v_ok;
  end if;

  -- ② le bloc, lu avec sa version (verrou de ligne jusqu'à la fin du bloc)
  select a.value::jsonb, a.version into v_wert, v_ver from public.app_state a where a.key = 'app:stammdaten' for update;
  if v_wert is null or jsonb_typeof(v_wert -> 'mitarbeiter') <> 'array' then
    raise exception 'Fichen : app:stammdaten illisible — rien n''est écrit';
  end if;

  -- ③ la sauvegarde du bloc d'avant
  create schema if not exists ${SCHEMA};
  revoke all on schema ${SCHEMA} from public;
  execute 'create table ${SICHERUNG} as select a.key, a.value, a.version, a.updated_at, now() as gesichert_am
             from public.app_state a where a.key = ''app:stammdaten''';

  -- ④ les fiches ajoutées en fin de liste, CAS sur la version lue
  with ${LAGE_CTE}
  select jsonb_set(v_wert, '{mitarbeiter}', (v_wert -> 'mitarbeiter') || coalesce(jsonb_agg(l.fiche order by l.sk), '[]'))
    into v_neu from lage l;
  update public.app_state set value = v_neu::text, version = v_ver + 1, updated_at = now()
   where key = 'app:stammdaten' and version is not distinct from v_ver;
  get diagnostics v_n = row_count;
  if v_n <> 1 then raise exception 'Fichen : app:stammdaten a bougé pendant la correction — rien n''est écrit'; end if;

  -- ⑤ une ligne de journal par fiche
  for v_zeile in select m.id, m.source_key from public.mitarbeiter m where m.source_key = any (${arr(ERWARTET)}) loop
    insert into public.event_idempotenz (idempotenz_key) values ('s04-fiche:' || v_zeile.id) on conflict do nothing;
    insert into public.event_log (am, typ, domaene, aktion, akteur_name, ref_text, ref_id, tabelle, vorher, nachher, grund,
                                  payload, demo, idempotenz_key, quelle_key)
    values (now(), 'stammdaten.fiche_wiederhergestellt', 'stammdaten', 'fiche_wiederhergestellt', ${lit(akteur)},
            v_zeile.source_key, v_zeile.id, 'app_state', 'ohne Fiche', 'Fiche aus Zeile', ${lit(GRUND)},
            jsonb_build_object('entscheidung', 'Inhaber, 27.10.2026', 'block_version_vorher', v_ver,
                               'skript', 'supabase/nur-produktion/20261027_fichen_aus_zeilen.mjs'),
            false, 's04-fiche:' || v_zeile.id, 's04_fichen_aus_zeilen');
  end loop;
  raise notice 'Fichen : % fiche(s) ajoutée(s), app:stammdaten version % → %', ${ERWARTET.length}, v_ver, v_ver + 1;
end $fz$;`;
}

/** Retour : les fiches de ERWARTET RETIRÉES du bloc tel qu'il est (les gestes faits
 *  depuis restent), version + 1 ; le bloc d'avant reste dans la sauvegarde
 *  jusqu'à ce retour. */
export const ROLLBACK_SQL = `do $fzr$
declare v_n int;
begin
  if to_regclass(${lit(SICHERUNG)}) is null then
    raise exception 'Fichen-Rückweg : aucune sauvegarde — la correction n''est pas passée';
  end if;
  update public.app_state a
     set value = jsonb_set(a.value::jsonb, '{mitarbeiter}',
                   coalesce((select jsonb_agg(f order by o) from jsonb_array_elements(a.value::jsonb -> 'mitarbeiter') with ordinality x(f, o)
                              where not (f ->> 'id' = any (${arr(ERWARTET)}))), '[]'))::text,
         version = a.version + 1, updated_at = now()
   where a.key = 'app:stammdaten';
  get diagnostics v_n = row_count;
  if v_n <> 1 then raise exception 'Fichen-Rückweg : app:stammdaten manque'; end if;
  insert into public.event_log (am, typ, domaene, aktion, akteur_name, grund, demo, quelle_key)
  values (now(), 'stammdaten.fichen_zurueckgenommen', 'stammdaten', 'fichen_zurueckgenommen', 'Deploy-Agent',
          'S04-Fichen : retour en arrière', false, 's04_fichen_aus_zeilen');
  drop table ${SICHERUNG};
end $fzr$;`;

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
    console.log("Fichen zurückgenommen.");
    return;
  }
  const zeilen = await sql(ref, trockenSql());
  const mitNamen = argv.includes("--mit-namen");
  const w = zeilen[0] || {};
  console.log(`Trockenlauf ${ref === PRODUKTION ? "PRODUKTION" : "STAGING"} : app:stammdaten v${w.block_version ?? "—"} · `
    + `S0x gelaufen: ${w.s0x_gelaufen ? "ja" : "NEIN"} · schon gelaufen: ${w.schon_gelaufen ? "JA" : "nein"}`);
  let ok = 0;
  for (const z of zeilen) {
    const gut = z.zeile_da && z.aktiv && !z.fiche_gleiche_id && !z.fiche_gleicher_name && !z.im_austrittsregister;
    if (gut) ok += 1;
    console.log(`  ${z.sk}${mitNamen && z.name ? "  " + z.name : ""}  →  `
      + (gut ? `Fiche mit ${(z.felder || []).length} Feldern: ${(z.felder || []).join(", ")}`
        : `NICHT: ${[!z.zeile_da && "keine Zeile", z.zeile_da && !z.aktiv && "inaktiv", z.fiche_gleiche_id && "Fiche gleiche id",
          z.fiche_gleicher_name && "Fiche gleicher Name", z.im_austrittsregister && "im Austrittsregister"].filter(Boolean).join(", ")}`));
  }
  if (!argv.includes("--ja")) { console.log("Nichts geschrieben (ohne --ja)."); return; }
  if (ok !== ERWARTET.length || !w.s0x_gelaufen || w.schon_gelaufen) {
    console.error("Abbruch : Bedingungen nicht erfüllt, es wird nichts geschrieben."); process.exit(3);
  }
  await sql(ref, anwendenSql());
  console.log("Fichen angelegt. Rückweg : --ref <ref> --rollback --ja");
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((e) => { console.error(String((e && e.message) || e)); process.exit(1); });
}
