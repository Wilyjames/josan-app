-- =============================================================================
-- 20261202000800 · NETZ — « AUTOMATIK FORTSETZEN » DU COCKPIT : LA DÉCISION DE LA PROPRIÉTAIRE REMISE EN VIGUEUR, EN UN
-- CLIC, PAR LA LEITUNG (lot « m9/netz-cockpit-1202 » r2, M9 ; décision du coordinateur M3 du 02.12).
-- BROUILLON M9 — POSÉ PAR M3 SEULEMENT, après son GO. Prérequis : 20261202000480, 000500, 000510 (posées telles quelles).
-- 20261202000520 (netz_echt_alles) N'EST PAS un prérequis : elle est sondée à l'exécution (to_regclass / to_regprocedure,
-- SQL dynamique) ; ce fichier vaut avec ou sans elle, posée avant ou après lui (bancs : avec la VRAIE 000520).
-- r3 (réserves M3 sur r2) : (2) la décision ne dérive plus — l'ORIGINE (la version écrite par netz_echt_anwenden /
-- netz_echt_alles_anwenden) est gardée dans une table neuve qui ne bouge jamais, seul le pointeur « en vigueur » suit ;
-- (3) fortsetzen SEULEMENT en pause (la version en vigueur a testmodus = true), sinon { schon_aktiv } et rien d'écrit.
--
-- POURQUOI UNE RPC : avec les RPC existantes, le bouton ▶ ne peut pas faire le vrai travail — netz_steuerung_zurueck vers
-- la version de la décision REMONTE (simulation exigée, sinon 55000), puis R5 y ramène le défaut à 1 ; netz_echt_anwenden
-- est service_role seul et idempotent (une seule fois, jamais après un retour).
--
-- UNE CLÉ read_from NEUVE, AUS (absente) : netz:echt_fortsetzen_1202. Garde canonique (T12) :
--   coalesce((select value->>'netz:echt_fortsetzen_1202' from public.app_config where key='read_from'),'') = 'an'
-- AUS = 55000 « … nicht freigeschaltet (netz:echt_fortsetzen_1202) » AVANT toute autre lecture, rien écrit (choix : 55000,
-- le code des clés AUS du réseau — netz_echt_anwenden, netz_steuerung_* ; 42501 reste « pas la Leitung »).
-- Clé client jumelle : la même (schalter.js, netzEchtFortsetzenAn) — AN : le bouton ▶ du Cockpit appelle cette RPC après
-- une confirmation ; AUS : le bouton d'hier (explication + ouverture de la Steuerung), aucun appel neuf.
--
-- public.netz_echt_fortsetzen() — SECURITY DEFINER, search_path '', AUCUN paramètre ; authenticated seul (public, anon,
-- service_role : rien). Elle ne peut QUE remettre l'instantané EXACT de la version de décision :
--   · la Leitung seule : netz_steuerung_leitung() réutilisée (42501 hors Leitung ou moteur éteint ; 55000 Steuerung AUS) ;
--   · les gardes de netz_echt_anwenden (000500 + 000510 R4), mêmes codes, mêmes textes : netz:echt_anwenden_1202 « an »,
--     moteur « an », netz:stufen_1201 « an », netz:testmodus_1201 pas forcé, netz:schutz_erweitert_1202 « an »,
--     netz:echtbetrieb_freigabe « an » ;
--   · SEULEMENT EN PAUSE : la version en vigueur a testmodus = true (netz_motor_werte()). Sinon (réel, que la décision soit
--     en vigueur ou que la Leitung l'ait baissée) : { schon_aktiv: true }, RIEN d'écrit — ni écrasement d'une baisse de la
--     Leitung, ni remise de echt_seit ;
--   · LA VERSION DE DÉCISION D = l'ORIGINE, jamais le pointeur : netz_echt_ursprung (table NEUVE, une ligne par décision,
--     « entscheidung » / « alles », écrite UNE fois — au premier fortsetzen, ou ici à la pose si la décision est déjà
--     appliquée — avant que le pointeur ne bouge ; jamais mise à jour). D = l'origine de netz_echt_entscheidung ; si 000520
--     est posée, appliquée et sa clé netz:echt_alles_1202 « an », la PLUS RÉCENTE des deux origines. Aucune : 55000
--     « Keine Entscheidung der Eigentümerin vorhanden » ; D sans instantané dans netz_steuerung_versionen : idem ;
--   · l'instantané de D (netz_steuerung_versionen.werte / .stufen) est remis tel quel, comme netz_steuerung_zurueck le ferait
--     SANS la ligne R5 : valeurs (clés connues seulement) ; schutz_extra = l'union (un garde-fou ajouté depuis ne tombe
--     jamais) ; chaque ligne de niveau de l'instantané plafonnée par le garde-fou ACTUEL de l'élément (paie 0, §7 1, comme
--     zurueck), le plafond étant celui de la décision remise : sous « alles » (000520) la paie ≤ 1 et un §7 ≤ 3 (le plafond de
--     netz_motor_stufe_setzen sous la décision), sinon paie 0 et §7 1. 000520 n° 6 : un élément NON CLASSÉ (« neu ») reste ≤ 1
--     même sous « alles » (le setter le refuserait au-dessus) ; un élément classé « frei » depuis revient à 3 par le défaut.
--     000520 n° 7 (« neu » par sujet ; un Ablauf neu dès qu'une étape l'est) : une ligne de D à 3 sur un sujet devenu « neu »
--     est remise à 1 et rendue dans nicht_exakt ; une fois le sujet classé, le fortsetzen suivant remet le 3 de D.
--     Une ligne ABSENTE de D prend le niveau qu'elle avait
--     dans la dernière version réelle d'avant la pause (testmodus = false), plafonné à 1 (paie 0), jamais au-dessus de son
--     niveau actuel (rendue dans nicht_exakt) : une baisse de la Leitung tient d'un cycle à l'autre.
--     Aucune valeur au-dessus de la décision ne peut sortir d'ici : l'instantané EST la décision.
--   · UNE version neuve (art « zurueck », zurueck_auf = D, grund « Im Cockpit fortgesetzt », geaendert_von = la Leitung —
--     comme toute version de la Steuerung —, wer nul, simulation_bericht = « ohne neue Simulation : l'instantané de D ») ;
--     l'instantané d'avant gardé (netz_steuerung_ausgangslage), l'ancienne ligne versée dans le verlauf, version + 1.
--
-- « IN KRAFT » (le mécanisme) :
--   · 000500/000510 — netz_echt_standard_frei() NE compare PAS « version en vigueur = D » : il exige la décision appliquée
--     (netz_echt_entscheidung.version non nul) ET que le stufen_standard EFFECTIF soit celui de l'instantané de la version
--     EN VIGUEUR, ET la clé netz:schutz_erweitert_1202. La version neuve porte l'instantané pris APRÈS l'écriture
--     (netz_motor_werte()) : la condition redevient vraie d'elle-même, R5 cède comme juste après netz_echt_anwenden.
--     Le cache de la transaction (netz_echt_frei_tx, 000510 F3) est vidé (et son tampon voit les écritures).
--   · 000520 — netz_echt_alles_frei() s'éteint « pour de bon » dès qu'un zurueck POSTÉRIEUR à netz_echt_alles.version vise
--     une version d'AVANT elle (le pause du Cockpit). Pour que la décision compte de nouveau, le POINTEUR « en vigueur » suit
--     la version qui la porte : netz_echt_alles.version := la version neuve (UPDATE d'une ligne ; vorher_version,
--     angewendet_am inchangés). De même netz_echt_entscheidung.version (la porte de 000520 exige « la décision du 02.12
--     appliquée et pas défaite par un retour d'avant elle »). L'ORIGINE, elle, reste dans netz_echt_ursprung : chaque
--     fortsetzen remet D, jamais la version d'un fortsetzen précédent. Rien n'est effacé (zurueck_auf = D).
--     Cas voulu (M3) : si la Leitung a défait « alles » par un zurueck volontaire (sur la version d'avant elle), puis met en
--     pause et fortsetzt, c'est la décision de la propriétaire (« alles ») qui revient.
--   · IDEMPOTENT : hors pause, { schon_aktiv: true }, AUCUNE version (un double clic : le second voit le réel).
--
-- R3a (pas de rattrapage, pas de salve) : netz_motor_uhr.echt_seit := null. Le premier netz_motor_ticken réel suivant voit
--   un départ réel NEUF, exactement comme après netz_echt_anwenden : l'échelle repart de zéro, les rappels / démarrages en
--   attente d'avant la pause tombent (hinfaellig), l'arriéré part par tranches, plafonds par passage et par personne et jour
--   inchangés. (Sans cela, une pause sans passage intermédiaire garderait echt_seit et rattraperait la pause.)
--
-- UNE table neuve : public.netz_echt_ursprung (art « entscheidung » | « alles », version, festgehalten_am) — RLS sans
--   policy, rien pour public / anon / authenticated, service_role lit ; tabellen_klassen « system ».
-- Aucun droit sur un objet existant. Aucune colonne ajoutée à une table existante. Aucun DELETE, DROP, TRUNCATE de données.
-- PAIE : aucune table de Lohn, Urlaub, Abwesenheit, Zeitbefund, Stundenzettel n'est lue ni écrite.
-- Inverse : supabase/rollback/20261202000800_netz_echt_fortsetzen_inverse.sql (JAMAIS JOUÉ D'OFFICE ; 55000 tant que la
--   clé est « an » ; retire la seule fonction neuve ; la table des origines, versions, pointeurs et réglage restent).
-- Fiche : docs/schalter/netz-cockpit-1202.md (« Fortsetzen in einem Klick »)
-- Banc : src/lib/zwilling/__tests__/netz-echt-fortsetzen-1202-pglite.test.js
-- =============================================================================

-- (2) l'origine des décisions : écrite une fois, jamais mise à jour ---------------------------------------------------
create table if not exists public.netz_echt_ursprung (
  art              text primary key check (art in ('entscheidung', 'alles')),
  version          int not null check (version >= 1),
  festgehalten_am  timestamptz not null default now()
);
alter table public.netz_echt_ursprung enable row level security;
revoke all on public.netz_echt_ursprung from public, anon, authenticated, service_role;
grant select on public.netz_echt_ursprung to service_role;
do $kl$
begin
  if to_regclass('public.tabellen_klassen') is not null then
    insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
      ('netz_echt_ursprung', 'system', 'Netz (02.12) : die Version der ursprünglichen Entscheidung der Eigentümerin, die „Automatik fortsetzen“ wiederherstellt; einmal festgehalten.', null, 0)
    on conflict (tabelle) do update set klasse = excluded.klasse, begruendung = excluded.begruendung,
      quelle_key = excluded.quelle_key, ordnung = excluded.ordnung, geaendert_am = now();
  end if;
end
$kl$;
-- une décision déjà appliquée à la pose : son origine tout de suite (aucun fortsetzen n'a encore bougé un pointeur)
do $ue$
begin
  if to_regclass('public.netz_echt_entscheidung') is not null then
    execute $q$insert into public.netz_echt_ursprung (art, version)
      select 'entscheidung', x.version from public.netz_echt_entscheidung x where x.id = 1 and x.version is not null
      on conflict (art) do nothing$q$;
  end if;
end
$ue$;
do $ur$
begin
  if to_regclass('public.netz_echt_alles') is not null then
    execute $q$insert into public.netz_echt_ursprung (art, version)
      select 'alles', a.version from public.netz_echt_alles a where a.id = 1 and a.version is not null
      on conflict (art) do nothing$q$;
  end if;
end
$ur$;

create or replace function public.netz_echt_fortsetzen()
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  c_grund constant text := 'Im Cockpit fortgesetzt';
  v_wer uuid;
  v_p0 int;          -- le pointeur « en vigueur » de la décision du 02.12 (netz_echt_entscheidung, 000500)
  v_pa int;          -- celui de « alles » (netz_echt_alles, 000520), si posée, appliquée et sa clé « an »
  v_o0 int;          -- l'ORIGINE de la décision du 02.12 (netz_echt_ursprung)
  v_oa int;          -- l'ORIGINE de « alles »
  v_alles boolean := false;   -- la décision remise est « alles » (ses plafonds)
  v_d int;           -- la version de décision restaurée = l'origine la plus récente
  v_vor int;         -- la dernière version réelle d'avant la pause
  t public.netz_steuerung_versionen;
  w public.netz_steuerung_versionen;
  e public.netz_motor_einstellungen;
  v_jetzt jsonb;
  v_ziel jsonb;
  v_extra jsonb;
  x jsonb;
  v_schutz text;
  v_st int;
  v_ist int;
  v_alt int;
  v_plan jsonb := '[]'::jsonb;
  v_nicht jsonb := '[]'::jsonb;
  v_neu int;
begin
  if not (coalesce((select value->>'netz:echt_fortsetzen_1202' from public.app_config where key='read_from'),'') = 'an') then
    raise exception 'Fortsetzen im Cockpit ist nicht freigeschaltet (netz:echt_fortsetzen_1202)' using errcode = '55000';
  end if;
  v_wer := public.netz_steuerung_leitung();   -- 42501 : pas la Leitung (ou moteur éteint) ; 55000 : Steuerung AUS
  -- les gardes de netz_echt_anwenden (000500 + 000510 R4), mêmes codes, mêmes textes
  if not public.netz_echt_anwenden_an() then
    raise exception 'Die Entscheidung vom 02.12 ist nicht freigeschaltet (netz:echt_anwenden_1202)' using errcode = '55000';
  end if;
  select y.version into v_p0 from public.netz_echt_entscheidung y where y.id = 1 for update;
  if to_regclass('public.netz_echt_alles') is not null and to_regprocedure('public.netz_echt_alles_an()') is not null then   -- 000520 posée : sondée, jamais exigée
    execute 'select case when public.netz_echt_alles_an() then (select a.version from public.netz_echt_alles a where a.id = 1) end' into v_pa;
    if v_pa is not null then
      execute 'select 1 from public.netz_echt_alles a where a.id = 1 for update';
    end if;
  end if;
  if v_p0 is null and v_pa is null then
    raise exception 'Keine Entscheidung der Eigentümerin vorhanden' using errcode = '55000';
  end if;
  if not public.netz_motor_an() then
    raise exception 'Der Netz-Motor ist ausgeschaltet (netz:motor_1201)' using errcode = '55000';
  end if;
  if not public.netz_motor_schalter('netz:stufen_1201') then
    raise exception 'Stufen 2/3 nicht freigegeben (netz:stufen_1201): die Entscheidung wird nicht angewendet' using errcode = '55000';
  end if;
  if public.netz_motor_schalter('netz:testmodus_1201') then
    raise exception 'Testmodus erzwungen (netz:testmodus_1201): die Entscheidung wird nicht angewendet' using errcode = '55000';
  end if;
  if not (coalesce((select value->>'netz:schutz_erweitert_1202' from public.app_config where key='read_from'),'') = 'an') then
    raise exception 'Erst netz:schutz_erweitert_1202 einschalten — sonst fielen geschützte Elemente auf Stufe 3' using errcode = '55000';
  end if;
  if not (coalesce((select value->>'netz:echtbetrieb_freigabe' from public.app_config where key='read_from'),'') = 'an') then
    raise exception 'Echtbetrieb nicht freigegeben: testmodus=false erst nach der schriftlichen Entscheidung (netz:echtbetrieb_freigabe)' using errcode = '55000';
  end if;
  select * into e from public.netz_motor_einstellungen where id = 1 for update;
  if e.id is null then
    raise exception 'Einstellungen fehlen' using errcode = '55000';
  end if;
  v_jetzt := public.netz_motor_werte();
  -- (3) SEULEMENT en pause : hors pause, rien d'écrit (ni baisse de la Leitung écrasée, ni echt_seit remis)
  if (v_jetzt -> 'testmodus') is distinct from 'true'::jsonb then
    return jsonb_build_object('schon_aktiv', true, 'version', e.version);
  end if;
  -- (2) l'origine : écrite UNE fois, avant que le pointeur ne bouge ; jamais mise à jour
  if v_p0 is not null then
    insert into public.netz_echt_ursprung (art, version) values ('entscheidung', v_p0) on conflict (art) do nothing;
    select u.version into v_o0 from public.netz_echt_ursprung u where u.art = 'entscheidung';
  end if;
  if v_pa is not null then
    insert into public.netz_echt_ursprung (art, version) values ('alles', v_pa) on conflict (art) do nothing;
    select u.version into v_oa from public.netz_echt_ursprung u where u.art = 'alles';
  end if;
  v_d := greatest(v_o0, v_oa);
  v_alles := v_oa is not null and v_oa = v_d;
  select * into t from public.netz_steuerung_versionen v where v.version = v_d;
  if t.version is null then
    raise exception 'Keine Entscheidung der Eigentümerin vorhanden (keine Momentaufnahme der Version %)', v_d using errcode = '55000';
  end if;
  if t.werte::text ~ '[0-9A-Fa-f]{8}-?[0-9A-Fa-f]{4}-?[0-9A-Fa-f]{4}-?[0-9A-Fa-f]{4}-?[0-9A-Fa-f]{12}' then
    raise exception 'Einstellungen ungültig: keine Kennung (uuid) in den Einstellungen' using errcode = '22023';
  end if;
  v_neu := e.version + 1;
  -- le pointeur « en vigueur » suit la version neuve D'ABORD : les plafonds et le classement de paie de 000520 jugent
  -- sous la décision remise (le cache de la transaction voit l'écriture)
  if v_p0 is not null then
    update public.netz_echt_entscheidung set version = v_neu where id = 1;
  end if;
  if v_pa is not null then
    execute 'update public.netz_echt_alles set version = $1 where id = 1' using v_neu;
  end if;
  perform set_config('netz.echt_frei', '', true);
  perform set_config('netz.echt_alles', '', true);
  -- les valeurs de D (clés connues), schutz_extra = l'union (comme netz_steuerung_zurueck) ; PAS de ligne R5 : c'est la décision
  v_extra := coalesce((select jsonb_agg(distinct y) from (
               select jsonb_array_elements(case when jsonb_typeof(t.werte -> 'schutz_extra') = 'array' then t.werte -> 'schutz_extra' else '[]'::jsonb end) y
               union select jsonb_array_elements(case when jsonb_typeof(v_jetzt -> 'schutz_extra') = 'array' then v_jetzt -> 'schutz_extra' else '[]'::jsonb end)) z), '[]'::jsonb);
  select coalesce(jsonb_object_agg(k.key, k.value), '{}'::jsonb) into v_ziel
    from jsonb_each(t.werte) k where public.netz_motor_standard() ? k.key;
  v_ziel := v_ziel || jsonb_build_object('schutz_extra', v_extra);
  -- les lignes de niveau de D, plafonnées par le garde-fou ACTUEL, au plafond de la décision remise
  for x in select y from jsonb_array_elements(t.stufen) y loop
    v_schutz := public.netz_motor_schutz_element(x ->> 'art', x ->> 'element');
    v_st := least((x ->> 'stufe')::int, case when v_schutz = 'paie' then (case when v_alles then 1 else 0 end)
                                             when v_schutz = 'neu' then 1   -- 000520 n° 6 : non classé ≤ 1, même sous la décision
                                             when v_schutz is not null then (case when v_alles then 3 else 1 end) else 3 end);
    -- 000520 n° 7 : « neu » jugé sujet par sujet (un Ablauf l'est dès qu'une de ses étapes l'est) ; une ligne de D au-dessus
    -- de 1 sur un sujet devenu « neu » est remise à 1 (le setter refuserait plus, la lecture plafonne de toute façon) et
    -- rendue dans nicht_exakt (« fragt weiterhin vorher ») ; classé ensuite, le fortsetzen suivant remet le niveau de D
    if v_schutz = 'neu' and (x ->> 'stufe')::int > 1 then
      v_nicht := v_nicht || jsonb_build_object('art', x ->> 'art', 'element', x ->> 'element', 'aktion', x ->> 'aktion', 'stufe', 1);
    end if;
    v_ist := (select ms.stufe from public.netz_motor_stufen ms where ms.art = x ->> 'art' and ms.element = x ->> 'element' and ms.aktion = x ->> 'aktion');
    if v_ist is distinct from v_st then
      v_plan := v_plan || jsonb_build_object('art', x ->> 'art', 'element', x ->> 'element', 'aktion', x ->> 'aktion', 'stufe', v_st);
    end if;
  end loop;
  -- une ligne ABSENTE de D : le niveau de la dernière version réelle d'avant la pause, ≤ 1 (paie 0), jamais au-dessus d'aujourd'hui
  select max(v.version) into v_vor from public.netz_steuerung_versionen v where v.version < e.version and (v.werte -> 'testmodus') = 'false'::jsonb;
  select * into w from public.netz_steuerung_versionen v where v.version = v_vor;
  for x in select jsonb_build_object('art', ms.art, 'element', ms.element, 'aktion', ms.aktion, 'stufe', ms.stufe) from public.netz_motor_stufen ms
            where not (t.stufen @> jsonb_build_array(jsonb_build_object('art', ms.art, 'element', ms.element, 'aktion', ms.aktion))) loop
    v_schutz := public.netz_motor_schutz_element(x ->> 'art', x ->> 'element');
    v_alt := (select (y ->> 'stufe')::int from jsonb_array_elements(coalesce(w.stufen, '[]'::jsonb)) y
               where y ->> 'art' = x ->> 'art' and y ->> 'element' = x ->> 'element' and y ->> 'aktion' = x ->> 'aktion' limit 1);
    v_st := least(coalesce(v_alt, (x ->> 'stufe')::int), (x ->> 'stufe')::int, case when v_schutz = 'paie' then 0 else 1 end);
    if (x ->> 'stufe')::int is distinct from v_st then
      v_plan := v_plan || jsonb_build_object('art', x ->> 'art', 'element', x ->> 'element', 'aktion', x ->> 'aktion', 'stufe', v_st);
    end if;
    v_nicht := v_nicht || jsonb_build_object('art', x ->> 'art', 'element', x ->> 'element', 'aktion', x ->> 'aktion', 'stufe', v_st);
  end loop;
  -- l'instantané de la version d'avant (le point de retour du ⏸), puis les niveaux, puis les valeurs : UNE version
  perform public.netz_steuerung_ausgangslage();
  for x in select y from jsonb_array_elements(v_plan) y loop
    perform public.netz_steuerung_freigabe_geben('stufe');
    perform public.netz_motor_stufe_setzen(x ->> 'art', x ->> 'element', x ->> 'aktion', (x ->> 'stufe')::int, c_grund);
  end loop;
  insert into public.netz_motor_einstellungen_verlauf (version, werte, geaendert_am, geaendert_von, grund)
  values (e.version, e.werte, e.geaendert_am, e.geaendert_von, e.grund);
  update public.netz_motor_einstellungen
     set werte = e.werte || v_ziel, version = v_neu, geaendert_am = now(), geaendert_von = v_wer, grund = c_grund
   where id = 1;
  insert into public.netz_steuerung_versionen (version, art, werte, stufen, zurueck_auf, grund, geaendert_von, simulation_bericht)
  values (v_neu, 'zurueck', public.netz_motor_werte(), public.netz_steuerung_stufen_jetzt(), v_d, c_grund, v_wer,
          'Ohne neue Simulation: genau die Momentaufnahme der Entscheidung der Eigentümerin (Version ' || v_d::text || ') wiederhergestellt.');
  -- R3a : le prochain passage réel est un départ NEUF (pas de rattrapage de la pause, pas de salve)
  update public.netz_motor_uhr set echt_seit = null where id = 1;
  perform set_config('netz.echt_frei', '', true);
  perform set_config('netz.echt_alles', '', true);
  return jsonb_build_object('schon_aktiv', false, 'version', v_neu, 'entscheidung', v_d, 'nicht_exakt', v_nicht,
    'testmodus', public.netz_motor_testmodus());
end;
$$;
revoke all on function public.netz_echt_fortsetzen() from public, anon, service_role;
grant execute on function public.netz_echt_fortsetzen() to authenticated;
