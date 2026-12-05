-- =============================================================================
-- 20261205112300 · « MEIN DIGITALER ZWILLING » — la part du jumeau qui concerne la personne connectée (M40-R17, 05.12)
-- Demande de la propriétaire (M10 → M40, 05.12 09:37Z et 09:38Z ; décision du 30.11 « chaque Abteilung voit sa part »),
-- mission M3 → R17 11:25Z. Clé NEUVE read_from["zwilling:mein_zwilling_1205"] (AUS = absente ou ≠ "an").
--
-- UNE fonction neuve, en lecture seule : public.tagesbericht_mein_zwilling_lesen() → jsonb.
--   · Clé AUS → 55000 avant toute lecture (l'app d'hier ne l'appelle pas : la vue n'existe pas sous AUS).
--   · Module éteint, anonyme, profil inconnu ou inactif → 42501 (comme tagesbericht_konto) ; TOUT AUTRE profil actif
--     (Büro, Leitung, Mitarbeiter) est servi : sans fonction ce jour, il reçoit l'état vide propre (listes vides).
--   · LE FILTRE EST ICI, côté serveur, pour auth.uid() et le jour de Berlin (tagesbericht_heute), par les juges
--     existants seulement — aucune règle neuve :
--       - mes fonctions du jour : tagesbericht_auftrag_traeger (titulaire = haupt ; remplaçant DU JOUR = règle D1,
--         zu_vertreten) ; une affectation de remplaçant qui ne porte pas ce jour ne compte pas ;
--       - Meine Schritte : les étapes OUVERTES (tâche posée, ni faite ni annulée, dossier non interrompu ; mêmes états
--         que netz_leitstand) dont la fonction est l'une des miennes, SAUF les étapes classées paie ou geld
--         (netz_schutz_klasse_von : l'Ablauf parent compte aussi) — elles restent au niveau 1, décision de la Leitung ;
--       - Meine Aufträge : tagesbericht_auftrag_sicht (la règle G1 d'aujourd'hui), sous tagesbericht:auftrag ;
--       - Meine Signale : les signaux actifs de mes fonctions, sans ceux de paie (tagesbericht_vorrat_ist_lohn) ni
--         ceux classés paie ou geld ;
--       - Meine Vertretung (sous tagesbericht:vertretung) : qui JE remplace (tagesbericht_zu_vertreten, 14 jours :
--         la fonction, le jour et le NOM AFFICHÉ du titulaire seul — M3 11:40Z ; jamais son uuid ni ses données) et qui ME remplace (les remplaçants affectés à mes fonctions de
--         titulaire : rang et nom, et « heute » pour celui que D1 désigne aujourd'hui).
--   · Ce qui n'est JAMAIS rendu : réglages (Einstellungen, Steuerung, Einstufung), Tagesberichte, données d'autres
--     personnes (hors le nom affiché de mes remplaçants et du titulaire que je remplace), argent, paie. Aucune table de Lohn, Urlaub, Abwesenheit, Zeitbefund ou
--     Stundenzettel n'est lue. Aucun uuid d'une autre personne n'est rendu.
--   · Les ACTIONS restent celles d'aujourd'hui, avec leurs contrôles serveur : tagesbericht_ablauf_weitergabe_eintragen,
--     tagesbericht_auftrag_uebernehmen, statut du todo (garde e18_01). Rien n'est écrit ici.
-- Aucune fonction, table ou droit existant n'est touché. Inverse : supabase/rollback/20261205112300_tagesbericht_mein_zwilling_inverse.sql
-- (55000 tant que la clé est "an" ; retire la seule fonction neuve).
-- Fiche : docs/schalter/zwilling-mein-zwilling-1205.md · Banc : src/__tests__/m10-mein-zwilling-1205/mein-zwilling-pglite.test.js
-- =============================================================================

create or replace function public.tagesbericht_mein_zwilling_lesen()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
  p public.profiles;
  v_heute date;
  v_funk jsonb := '[]'::jsonb;
  v_meine text[] := '{}';
  v_ketten jsonb;
  v_todos jsonb;
  v_roh text;
  v_tmap jsonb := '{}'::jsonb;
  v_ok boolean := true;
  v_d jsonb;
  v_s jsonb;
  v_t jsonb;
  v_id text;
  v_modell text;
  v_nr int;
  v_f text;
  v_anzahl int;
  v_next jsonb;
  v_kl text;
  v_schritte jsonb := '[]'::jsonb;
  v_auftraege jsonb := '[]'::jsonb;
  v_signale jsonb := '[]'::jsonb;
  v_ich_vertrete jsonb := '[]'::jsonb;
  v_mich_vertreten jsonb := '[]'::jsonb;
begin
  if not coalesce((select c.value ->> 'zwilling:mein_zwilling_1205' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    raise exception 'Mein digitaler Zwilling ist ausgeschaltet' using errcode = '55000';
  end if;
  if not public.tagesbericht_an() then
    raise exception 'Tagesbericht ist ausgeschaltet' using errcode = '42501';
  end if;
  if ich is null then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  select * into p from public.profiles x where x.id = ich;
  if not found or not coalesce(p.aktiv, true) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  v_heute := public.tagesbericht_heute();

  -- ① mes fonctions du jour : titulaire, ou remplaçant que D1 désigne ce jour (rien d'autre)
  select coalesce(jsonb_agg(jsonb_build_object('funktion_id', t.funktion_id, 'name', f.name, 'als', t.art)
                            order by f.position nulls last, f.name, t.funktion_id), '[]'::jsonb),
         coalesce(array_agg(t.funktion_id), '{}')
    into v_funk, v_meine
    from public.tagesbericht_auftrag_traeger(ich, v_heute) t
    join public.tagesbericht_funktionen f on f.id = t.funktion_id
   where t.art = 'haupt' or t.zu_vertreten;

  -- ② Meine Schritte : les étapes ouvertes de mes fonctions (états de netz_leitstand), sans paie ni geld
  if cardinality(v_meine) > 0 and public.tagesbericht_ablauf_an() then
    begin
      v_ketten := coalesce(nullif((select a.value from public.app_state a where a.key = 'state:ketten'), ''), '[]')::jsonb;
    exception when others then v_ketten := null;
    end;
    if jsonb_typeof(v_ketten) is distinct from 'array' then v_ketten := '[]'::jsonb; v_ok := false; end if;
    select a.value into v_roh from public.app_state a where a.key = 'state:koordination';
    begin
      v_todos := case when coalesce(v_roh, '') = '' then '[]'::jsonb else (v_roh::jsonb) -> 'todos' end;
    exception when others then v_todos := null;
    end;
    if jsonb_typeof(v_todos) is distinct from 'array' then v_todos := '[]'::jsonb; v_ok := false; end if;
    select coalesce(jsonb_object_agg(t.value ->> 'id', t.value), '{}'::jsonb) into v_tmap
      from (select distinct on (e.value ->> 'id') e.value from jsonb_array_elements(v_todos) e(value)
             where jsonb_typeof(e.value) = 'object' and coalesce(e.value ->> 'id', '') like 'kette:funktion\_folge:%'
             order by e.value ->> 'id') t;
    for v_d in select e.value from jsonb_array_elements(v_ketten) e(value) loop
      continue when jsonb_typeof(v_d) is distinct from 'object' or v_d ->> 'kette' is distinct from 'funktion_folge'
        or coalesce(v_d ->> 'id', '') !~ '^funktion_folge:[a-z0-9_]{2,40}:' or jsonb_typeof(v_d #> '{kontext,folge,schritte}') is distinct from 'array';
      continue when (v_d -> 'abgebrochen') is not null and jsonb_typeof(v_d -> 'abgebrochen') <> 'null';
      v_id := v_d ->> 'id';
      v_modell := coalesce(nullif(v_d #>> '{kontext,folge,modell,id}', ''), split_part(v_id, ':', 2));
      continue when v_modell !~ '^[a-z0-9_]{2,40}$';
      v_anzahl := jsonb_array_length(v_d #> '{kontext,folge,schritte}');
      for v_s in select s.value from jsonb_array_elements(v_d #> '{kontext,folge,schritte}') s(value) loop
        continue when jsonb_typeof(v_s) is distinct from 'object' or jsonb_typeof(v_s -> 'nr') is distinct from 'number'
          or (v_s ->> 'nr') !~ '^[1-8]$';
        v_nr := (v_s ->> 'nr')::int;
        v_f := coalesce(v_s ->> 'funktion_id', '');
        continue when not (v_f = any (v_meine));
        v_t := v_tmap -> ('kette:' || v_id || ':folge_' || v_nr);
        continue when v_t is null or coalesce(v_t ->> 'status', '') in ('erledigt', 'geprueft', 'storniert', 'verworfen');
        v_kl := coalesce(public.netz_schutz_klasse_von(v_modell, v_nr, null), 'neu');
        -- le juge du Netz (ablauf parent compris), ET la classe enregistrée telle quelle (une classe « périmée » que le juge
        -- rendrait « neu » ne fait jamais apparaître une étape de paie ou d'argent)
        continue when v_kl in ('paie', 'geld')
          or exists (select 1 from public.netz_schutz_klassen k where k.kategorie in ('paie', 'geld')
                       and ((k.art = 'ablauf' and k.element = v_modell) or (k.art = 'schritt' and k.element = v_modell || '#' || v_nr)));
        select n.value into v_next from jsonb_array_elements(v_d #> '{kontext,folge,schritte}') n(value)
         where jsonb_typeof(n.value -> 'nr') = 'number' and (n.value ->> 'nr') = (v_nr + 1)::text limit 1;
        v_schritte := v_schritte || jsonb_build_array(jsonb_build_object(
          'kette_id', v_id, 'aufgabe_id', v_t ->> 'id', 'ablauf_id', v_modell,
          'name', coalesce(nullif(v_d #>> '{kontext,folge,modell,name}', ''),
                           (select a.name from public.tagesbericht_ablaeufe a where a.id = v_modell), v_modell),
          'nr', v_nr, 'anzahl', v_anzahl, 'titel', coalesce(v_s ->> 'titel', ''),
          'funktion_id', v_f, 'funktion', (select f.name from public.tagesbericht_funktionen f where f.id = v_f),
          'frist', case when coalesce(v_t ->> 'deadline', '') ~ '^\d{4}-\d{2}-\d{2}' then left(v_t ->> 'deadline', 10) end,
          'naechster', case when v_next is null then null else jsonb_build_object(
                         'nr', v_nr + 1, 'funktion_id', v_next ->> 'funktion_id',
                         'name', (select f.name from public.tagesbericht_funktionen f where f.id = v_next ->> 'funktion_id')) end));
        v_next := null;
      end loop;
    end loop;
  end if;

  -- ③ Meine Aufträge : la règle G1 d'aujourd'hui (tagesbericht_auftrag_sicht), le titre de la tâche du même id
  if cardinality(v_meine) > 0 and public.tagesbericht_auftrag_an() then
    select coalesce(jsonb_agg(public.tagesbericht_auftrag_json(s.auftrag_id, s.als, ich)
                              || jsonb_build_object('titel', coalesce(v_tmap2.titel, ''))
                              order by a.erstellt_am, a.id), '[]'::jsonb)
      into v_auftraege
      from public.tagesbericht_auftrag_sicht(ich, v_heute) s
      join public.tagesbericht_auftraege a on a.id = s.auftrag_id
      left join lateral (select e.value ->> 'titel' as titel
                           from jsonb_array_elements(case when jsonb_typeof(v_todos) = 'array' then v_todos
                                                          else coalesce((select case when coalesce(x.value, '') = '' then null
                                                                                     else (x.value::jsonb) -> 'todos' end
                                                                           from public.app_state x where x.key = 'state:koordination'), '[]'::jsonb) end) e(value)
                          where jsonb_typeof(e.value) = 'object' and e.value ->> 'id' = a.id limit 1) v_tmap2 on true;
  end if;

  -- ④ Meine Signale : les signaux actifs de mes fonctions, sans paie (vorrat_ist_lohn) ni classe paie/geld
  if cardinality(v_meine) > 0 then
    select coalesce(jsonb_agg(jsonb_build_object('typ', g.typ, 'funktion_id', g.funktion_id, 'funktion', f.name)
                              order by f.name, g.typ), '[]'::jsonb)
      into v_signale
      from public.tagesbericht_signale g
      join public.tagesbericht_funktionen f on f.id = g.funktion_id and f.archiviert_am is null
     where g.aktiv and g.funktion_id = any (v_meine)
       and not public.tagesbericht_vorrat_ist_lohn(g.typ)
       and coalesce(public.netz_schutz_klasse_von(null, null, g.typ), 'neu') not in ('paie', 'geld')
       and not exists (select 1 from public.netz_schutz_klassen k where k.art = 'signal' and k.element = g.typ and k.kategorie in ('paie', 'geld'));
  end if;

  -- ⑤ Meine Vertretung : qui je remplace (fonction + jour, jamais le titulaire) ; qui me remplace (rang, nom, heute)
  if public.tagesbericht_vertretung_an() then
    -- M3 (11:40Z) : « qui elle remplace » = la fonction, le jour ET le nom affiché du titulaire — rien d'autre de cette
    -- personne (ni uuid, ni Tagesbericht, ni donnée)
    select coalesce(jsonb_agg(z || jsonb_build_object('funktion', f.name, 'titular', coalesce(
             (select nullif(btrim(pr.name), '') from public.tagesbericht_zuordnungen h
                join public.profiles pr on pr.id = h.profil_id
               where h.funktion_id = z ->> 'funktion_id' and h.art = 'haupt' and h.archiviert_am is null
                 and h.gueltig_ab <= (z ->> 'datum')::date and (h.gueltig_bis is null or h.gueltig_bis >= (z ->> 'datum')::date)
               order by h.gueltig_ab desc, pr.name limit 1), 'Inhaber'))
             order by z ->> 'datum', z ->> 'funktion_id'), '[]'::jsonb)
      into v_ich_vertrete
      from jsonb_array_elements(public.tagesbericht_zu_vertreten(ich, v_heute, v_heute + 13)) z
      join public.tagesbericht_funktionen f on f.id = z ->> 'funktion_id';
    select coalesce(jsonb_agg(jsonb_build_object('funktion_id', v.funktion_id, 'funktion', f.name, 'rang', v.rang,
                                'name', coalesce(nullif(btrim(pr.name), ''), 'Vertretung'),
                                'heute', coalesce(public.tagesbericht_traeger_am(v.funktion_id, v_heute) ->> 'traeger' = v.profil_id::text
                                                  and public.tagesbericht_traeger_am(v.funktion_id, v_heute) ->> 'art' = 'vertretung', false))
                              order by f.name, v.rang nulls last, pr.name), '[]'::jsonb)
      into v_mich_vertreten
      from public.tagesbericht_zuordnungen v
      join public.tagesbericht_funktionen f on f.id = v.funktion_id and f.archiviert_am is null
      left join public.profiles pr on pr.id = v.profil_id
     where v.art = 'vertretung' and v.archiviert_am is null and v.profil_id <> ich
       and v.gueltig_ab <= v_heute and (v.gueltig_bis is null or v.gueltig_bis >= v_heute)
       and v.funktion_id in (select h.funktion_id from public.tagesbericht_zuordnungen h
                              where h.profil_id = ich and h.art = 'haupt' and h.archiviert_am is null
                                and h.gueltig_ab <= v_heute and (h.gueltig_bis is null or h.gueltig_bis >= v_heute));
  end if;

  return jsonb_build_object(
    'heute', v_heute,
    'funktionen', v_funk,
    'schritte', v_schritte,
    'schritte_gelesen', v_ok,
    'auftraege', v_auftraege,
    'signale', v_signale,
    'vertretung', jsonb_build_object('ich_vertrete', v_ich_vertrete, 'mich_vertreten', v_mich_vertreten));
end;
$$;
comment on function public.tagesbericht_mein_zwilling_lesen() is
  'Mein digitaler Zwilling (zwilling:mein_zwilling_1205) : nur was die angemeldete Person über ihre Funktionen des Tages betrifft (Schritte ohne Lohn/Geld, Aufträge, Signale, Vertretung). Nur lesen.';
revoke all on function public.tagesbericht_mein_zwilling_lesen() from public, anon;
grant execute on function public.tagesbericht_mein_zwilling_lesen() to authenticated, service_role;
