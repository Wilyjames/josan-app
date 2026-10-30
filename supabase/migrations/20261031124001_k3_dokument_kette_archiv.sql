-- =============================================================================
-- 20261031124001 · K3-DOK-KETTE (30.10.2026, R3 Leitstand-3, #36) —
-- `dokument_kette_lesen` LIT L'ARCHIVE AVEC. ADDITIF, AUCUN DROIT NE BOUGE.
-- =============================================================================
-- POURQUOI. La bévue D (#43 6534642391) est mesurée, pas supposée : après le
-- passage d'auslagerung de DOK-SCHLANK A (20261031124000), la chaîne `a` de 5
-- versions se lit à **1** par `dokument_kette_lesen`, en mode `kv` COMME en
-- mode `tables` — les 4 autres ont quitté `state:dokumente` pour l'archive
-- `dokumente_versionen`, et cette porte ne la lisait pas. Le miroir
-- `ausgangsdokumente` suit la clé (kvs_dokumente efface ce que la clé ne porte
-- plus : 8 → 2), donc `tables` ne sauve rien : les deux sources sont d'accord
-- et toutes les deux incomplètes. D2 se tait alors — `abweichung: null` —
-- parce que D2 mesure un ÉCART, et il n'y en a pas. Deux gestes chacun
-- inoffensif raccourcissaient la liste des versions d'une Akte à une ligne,
-- SANS avis.
--
-- LA RÈGLE, et elle est déjà écrite une fois. `dokumente_versionen_lesen`
-- (20261031124000 ⑦) rend la chaîne entière — clé + archive — sous le droit
-- du KV (`app_state_lesbar` sur la clé, et rien d'autre). Cette migration pose
-- la MÊME règle là où les écrans la demandent déjà, pour qu'il n'y ait pas
-- deux lectures de la même chaîne : deux lectures seraient deux règles.
--
--   `dokument_kette_archiv(key, wurzel, schon)` — l'archive d'une racine, sous
--   le droit de la clé, moins les ids que l'appelant tient déjà. UN seul
--   endroit porte le droit de la moitié archive, et c'est celui-ci.
--
--   `dokument_kette_lesen(wurzel, demo)` — inchangée dans toutes ses décisions
--   (mode, repli, écart, version, droit), et la chaîne qu'elle rend est
--   complétée par l'archive, à la FIN, dans les trois modes.
--
-- AUCUN DROIT N'EST RELÂCHÉ, AUCUNE VISIBILITÉ N'EST ÉLARGIE.
--   · Le droit est `app_state_lesbar(clé)` — celui que cette porte pose déjà.
--     Qui ne lit pas une Fiche aujourd'hui ne lit pas ses versions archivées.
--   · La part `app_state_eigen_lesen` (MA comprise) ne reçoit RIEN de
--     l'archive : une part est une projection, pas une chaîne entière — c'est
--     le choix de `dokumente_versionen_lesen`, et le même ici. Le crochet du
--     droit est DANS `dokument_kette_archiv` : appelée pour une part, elle
--     rend une chaîne vide, et le résultat de la part est celui d'avant, à
--     l'octet.
--   · `role_permissions`, `rechte_katalog` et toutes les policies sont
--     intouchés. Aucun interrupteur n'est posé ni lu : la chaîne entière ne
--     dépend pas de `read_from["dokumente:archiv"]`, exactement comme
--     `dokumente_versionen_lesen` (RENDU 6534177676 : « la chaîne est lisible
--     même interrupteur éteint »). Sans archive, cette migration ne change
--     RIEN à ce qui se lit.
--
-- L'ILLISIBLE RESTE TRAITÉ COMME DANS LE DELTA (6534568180). Une ligne dont
-- le texte porte `\u0000` est SAUTÉE et COMPTÉE (`unlesbar`), jamais devinée :
-- le texte est recousu puis converti UNE fois, après le filtre, donc aucun
-- opérateur json ne touche une telle ligne. Une telle ligne ne peut pas entrer
-- dans l'archive par le passage (le plan la tient avec `haltegrund` =
-- `unlesbar` et ne l'exporte jamais) ; le filet est là pour ce qu'un import
-- hors app aurait pu laisser, et pour qu'une chaîne ne meure pas d'une ligne.
--
-- CE QUI NE CHANGE PAS, et je le dis pour qu'on ne le cherche pas :
--   · la clé absente (`app_state` sans ligne) rend `da: false` comme avant —
--     une archive sans clé veut dire que la clé a été retirée, et cette porte
--     n'est pas l'endroit où le deviner ;
--   · le tri reste au client (`objekt.js#versionsOrdnung`), comme pour les
--     deux moitiés aujourd'hui ;
--   · `quelle` garde ses valeurs (`kv` | `spiegel` | `eigen` | `verweigert` |
--     `ohne_id`) — les bancs ext28 les lisent, et une porte additive ne
--     renomme pas ce qui existe. Le nombre tiré de l'archive se lit dans la
--     clé NOUVELLE `im_archiv` ;
--   · `abweichung` est calculée AVANT que l'archive soit ajoutée, sur les
--     mêmes deux moitiés qu'avant. L'archive est commune aux deux sources :
--     elle ne peut donc ni créer ni masquer un écart. D2 mesure ce qu'il
--     mesurait.
--
-- REJOUABLE : create or replace, grants idempotents.
-- ROLLBACK : rejouer 20261031021000_ext28_d2_dokument_schalter.sql
--            (il rend `dokument_kette_lesen` dans sa version d'avant), puis
--            drop function if exists public.dokument_kette_archiv(text, text, jsonb);
--            Rien d'autre à défaire : aucune table, aucun droit, aucun interrupteur.
-- BANCS : src/__tests__/w4/k3-dokument-kette-archiv-pglite.test.js
--         (rouge sur 20261031124000 seul, vert ici),
--         src/lib/dokument/__tests__/k3-dok-kette-ansicht.test.js
-- =============================================================================

-- ---------------------------------------------------------------------------
--  L'ARCHIVE D'UNE RACINE, SOUS LE DROIT DE LA CLÉ. Le seul endroit où le
--  droit de la moitié archive est écrit — ôtez-le et la contre-épreuve des
--  droits rougit.
-- ---------------------------------------------------------------------------
create or replace function public.dokument_kette_archiv(
  p_key text, p_wurzel text, p_schon jsonb default '[]'::jsonb
)
returns jsonb
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $function$
declare
  v_key   text := nullif(btrim(coalesce(p_key, '')), '');
  v_w     text := nullif(btrim(coalesce(p_wurzel, '')), '');
  v_schon text[];
  v_txt   text := '';
  v_n     int  := 0;
  v_bad   int  := 0;
begin
  if v_key is null or v_w is null then
    return jsonb_build_object('kette', '[]'::jsonb, 'anzahl', 0, 'unlesbar', 0);
  end if;
  -- LE DROIT, ET C'EST LE SEUL : celui que `dokument_kette_lesen` pose déjà
  -- sur la clé, et que `dokumente_versionen_lesen` pose sur la même chaîne.
  -- Une part (`app_state_eigen_lesen`) ne passe pas ici : elle repart vide.
  if not public.app_state_lesbar(v_key) then
    return jsonb_build_object('kette', '[]'::jsonb, 'anzahl', 0, 'unlesbar', 0);
  end if;

  -- Ce que l'appelant tient déjà ne revient pas une seconde fois : la
  -- première d'un id gagne, comme le miroir et comme `distinct on (id)` de la
  -- moitié KV. Un `rollback` de passage vide l'archive de son lauf, donc le
  -- cas est rare — une version en double dans la liste ne l'est pas moins.
  select coalesce(array_agg(x ->> 'id'), '{}'::text[]) into v_schon
    from jsonb_array_elements(coalesce(p_schon, '[]'::jsonb)) x
   where jsonb_typeof(x) = 'object' and coalesce(btrim(x ->> 'id'), '') <> '';

  -- Recousu en TEXTE, converti UNE fois APRÈS le filtre : une ligne illisible
  -- (`\u0000`) ne rencontre aucun opérateur json. Même idiome que
  -- `dokumente_versionen_lesen`, même ordre (version, puis id en `collate "C"`
  -- parce que `objekt.js#vgl` compare des unités de code, pas une locale).
  select coalesce(string_agg(z.daten_text, ',' order by z.version, z.id collate "C")
                    filter (where not z.unlesbar), ''),
         count(*) filter (where not z.unlesbar),
         count(*) filter (where z.unlesbar)
    into v_txt, v_n, v_bad
    from (select v.daten_text, v.version, v.id,
                 position('\u0000' in v.daten_text) > 0 as unlesbar
            from public.dokumente_versionen v
           where v.key = v_key and v.wurzel = v_w
             and not (v.id = any (coalesce(v_schon, '{}'::text[])))) z;

  return jsonb_build_object(
    'kette',    case when v_txt = '' then '[]'::jsonb else ('[' || v_txt || ']')::jsonb end,
    'anzahl',   v_n,
    'unlesbar', v_bad);
end;
$function$;
comment on function public.dokument_kette_archiv(text, text, jsonb) is
  'K3-DOK-KETTE : die archivierten Versionen einer Wurzel (dokumente_versionen), unter dem Recht der Schluessel-Fiche (app_state_lesbar) -- dasselbe Recht, das dokument_kette_lesen und dokumente_versionen_lesen schon pruefen. Kein neues Recht, keine zweite Matrix. Ids, die der Aufrufer schon haelt, kommen nicht doppelt; eine unlesbare Zeile (\u0000) wird uebersprungen und gezaehlt (20261031124001).';
revoke all on function public.dokument_kette_archiv(text, text, jsonb) from public, anon;
grant execute on function public.dokument_kette_archiv(text, text, jsonb) to authenticated, service_role;

-- ---------------------------------------------------------------------------
--  LA CHAÎNE, ARCHIVE COMPRISE. Le corps est celui de 20261031021000 — mode,
--  repli, écart, version et droit ne bougent pas d'une ligne. Les SEULES
--  additions sont marquées `K3-DOK-KETTE`.
-- ---------------------------------------------------------------------------
create or replace function public.dokument_kette_lesen(p_wurzel text, p_demo boolean default false)
returns jsonb
language plpgsql
volatile
security definer
set search_path to 'public', 'pg_temp'
as $function$
declare
  v_key     text := case when coalesce(p_demo, false) then 'demo:state:dokumente' else 'state:dokumente' end;
  v_w       text := btrim(coalesce(p_wurzel, ''));
  v_version bigint;
  v_kette   jsonb;
  v_spiegel jsonb;
  v_quelle  text;
  v_teil    jsonb;
  v_liste   jsonb;
  v_modus   text := 'kv';
  v_grund   text;
  v_abw     text;
  v_arch    jsonb;   -- K3-DOK-KETTE : ce que l'archive rend pour cette racine
begin
  if v_w = '' then
    return jsonb_build_object('da', false, 'kette', '[]'::jsonb, 'quelle', 'ohne_id');
  end if;

  if public.app_state_lesbar(v_key) then
    select a.version into v_version from public.app_state a where a.key = v_key;
    if not found then return jsonb_build_object('da', false, 'kette', '[]'::jsonb, 'quelle', 'kv'); end if;
    if not coalesce(p_demo, false) then v_modus := public.ext28_dokumente_lesemodus(); end if;
    if v_modus in ('dual', 'tables') then
      v_grund := public.ext28_dokumente_spiegel_grund(v_key);
      if v_grund is null then
        -- l'index (wurzel, version) d'abord, puis la règle exacte du client sur la fiche
        select coalesce(jsonb_agg(d.daten order by d.version, d.id), '[]'::jsonb) into v_spiegel
          from public.ausgangsdokumente d
         where (d.wurzel = v_w or d.id = v_w) and d.daten is not null
           and coalesce(nullif(btrim(d.daten ->> 'wurzel'), ''), btrim(d.daten ->> 'id')) = v_w;
      end if;
    end if;
    -- PRÜFER-4 D2-K1 : une chaîne VIDE au miroir n'affirme rien — repli sur le KV, comme dokument_lesen
    -- K3-DOK-KETTE : la condition reste celle du MIROIR SEUL. Un miroir vide
    -- retombe sur le KV, qui complète ensuite avec la même archive — la
    -- chaîne est entière dans les deux chemins, et le repli garde son sens.
    if v_modus = 'tables' and v_grund is null and jsonb_array_length(v_spiegel) > 0 then
      -- K3-DOK-KETTE : la moitié archive, sous le droit déjà vérifié ci-dessus.
      v_arch := public.dokument_kette_archiv(v_key, v_w, v_spiegel);
      return jsonb_build_object('da', true, 'kette', v_spiegel || (v_arch -> 'kette'), 'version', v_version,
        'quelle', 'spiegel', 'abweichung', null, 'im_archiv', v_arch -> 'anzahl');
    end if;
    v_quelle := 'kv';
    begin
      select a.value::jsonb into v_liste from public.app_state a where a.key = v_key;
    exception when others then v_liste := null;
    end;
  else
    v_teil := public.app_state_eigen_lesen(v_key);
    if v_teil is null then return jsonb_build_object('da', false, 'kette', '[]'::jsonb, 'quelle', 'verweigert'); end if;
    v_quelle := 'eigen';
    v_version := (v_teil ->> 'version')::bigint;
    begin v_liste := (v_teil ->> 'value')::jsonb; exception when others then v_liste := null; end;
  end if;

  v_kette := '[]'::jsonb;
  if jsonb_typeof(v_liste) = 'array' then
    select coalesce(jsonb_agg(z.x order by z.n), '[]'::jsonb) into v_kette
      from (select distinct on (e.x ->> 'id') e.x, e.n
              from jsonb_array_elements(v_liste) with ordinality e(x, n)
             where jsonb_typeof(e.x) = 'object' and coalesce(btrim(e.x ->> 'id'), '') <> ''
               and coalesce(nullif(btrim(e.x ->> 'wurzel'), ''), btrim(e.x ->> 'id')) = v_w
             order by e.x ->> 'id', e.n) z;
  end if;

  -- L'ÉCART SE JUGE AVANT L'ARCHIVE, sur les deux mêmes moitiés qu'avant :
  -- l'archive est commune aux deux sources, elle ne peut ni créer ni masquer
  -- un écart. D2 mesure exactement ce qu'il mesurait (K3-DOK-KETTE).
  if v_quelle = 'kv' and v_modus = 'dual' then
    -- même ensemble de fiches, à l'ordre près (le tri par version est au client)
    v_abw := coalesce(v_grund,
      case when (select coalesce(jsonb_agg(x order by x ->> 'id'), '[]'::jsonb) from jsonb_array_elements(v_kette) x)
                is not distinct from
                (select coalesce(jsonb_agg(x order by x ->> 'id'), '[]'::jsonb) from jsonb_array_elements(v_spiegel) x)
           then 'keine' else 'spiegel' end);
    if v_abw in ('spiegel', 'spiegel_fehler') then
      insert into public.kv_lese_abweichungen (domaene, schluessel, kv_version, art)
      values ('dokumente', v_key || '#kette:' || v_w, v_version, 'spiegel') on conflict do nothing;
    end if;
  elsif v_quelle = 'kv' and v_modus = 'tables' then
    v_abw := coalesce(v_grund, case when jsonb_array_length(v_kette) > 0 then 'fehlt' end);
  end if;

  -- K3-DOK-KETTE : L'ARCHIVE, À LA FIN, DANS TOUS LES MODES. Appelée aussi sur
  -- le chemin de la part : le droit est dans `dokument_kette_archiv`, qui rend
  -- alors une chaîne vide — la part est donc celle d'avant, à l'octet.
  v_arch  := public.dokument_kette_archiv(v_key, v_w, v_kette);
  v_kette := v_kette || (v_arch -> 'kette');

  return jsonb_build_object('da', jsonb_array_length(v_kette) > 0, 'kette', v_kette, 'version', v_version,
    'quelle', v_quelle, 'abweichung', v_abw, 'im_archiv', v_arch -> 'anzahl');
end;
$function$;
comment on function public.dokument_kette_lesen(text, boolean) is
  'EXT-28 D2 + K3-DOK-KETTE : die Versionskette einer Wurzel von state:dokumente, unter dem Recht des KV; Modus read_from["kvs:dokumente"] kv|dual|tables, Rueckfall KV (20261031021000) -- UND die ausgelagerten Versionen aus dokumente_versionen, unter demselben Recht, in jedem Modus (20261031124001). Die Abweichung wird vor dem Archiv gerechnet: das Archiv ist beiden Quellen gemeinsam.';
revoke all on function public.dokument_kette_lesen(text, boolean) from public, anon;
grant execute on function public.dokument_kette_lesen(text, boolean) to authenticated, service_role;
