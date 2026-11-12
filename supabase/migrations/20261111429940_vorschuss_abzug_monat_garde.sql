-- =============================================================================
-- M2 · zéro Lohn serveur · FAUTE a-1 (MAJEURE, 12.11.2026) — la retenue d'un
-- Vorschuss sur un mois de paie CLOS est aussi refusée par le SERVEUR —
-- derrière l'interrupteur read_from["lohn.abzug_vorschuss_monat"] = 'ein'
-- (AUS par défaut : comportement de la prod inchangé).
-- =============================================================================
-- CONSTAT (banc src/__tests__/m2-zero-lohn-srv/a-abzuege-und-rejeu-mois-clos-
-- pglite.test.js) : septembre clos, Lohn / GF / Admin ajoutent, changent,
-- déplacent vers octobre ou retirent une retenue Vorschuss de septembre dans
-- state:sonstige_antraege (abzuege / abzugMonat / abzugBetrag), par update
-- avec version comme par upsert (rejeu hors ligne) : 1 ligne, aucun refus.
-- app_state_vorschuss_garde (trg_17_app_state_vorschuss) rend la main d'emblée
-- à qui porte antraege.vorschuss_entscheiden et ne juge jamais le MOIS. Le
-- client refuse déjà (antraege/repository.js:847, :1187, :1686). Les retenues
-- Kraftstoff ont leur garde (lohndroits_lohnabzug_monat_garde, 20261107152900).
--
-- RÈGLE (EIN ; tout profil sauf service_role et sessions sans claims — même
-- périmètre que la garde Kraftstoff) : pour chaque Antrag (par id) et chaque
-- mois de paie, la somme RETENUE ce mois-là avant et après l'écriture est
-- comparée ; si elle diffère et que ce mois est clos (lohnmonat_geschlossen,
-- même source que la garde Kraftstoff, monde demo: par sa propre clé) →
-- 42501 « Monat … ist abgeschlossen — zuerst den Monat wieder öffnen ».
-- Couvre : retenue neuve sur mois clos ; montant changé ; déplacement depuis
-- OU vers un mois clos ; retrait (entrée vidée, Antrag sorti de la liste,
-- liste entière ôtée, Antrag passé en corbeille ou changé de typ).
-- « Retenu » = ce que la paie lit (LohnBereich.jsx:1513-1517) : typ vorschuss,
-- hors corbeille ; abzuege s'il est non vide, sinon, au statut « abgezogen »,
-- { abzugMonat, abzugBetrag ?? betrag } ; mois = 7 premiers caractères ;
-- montant non numérique = 0 (le +betrag du client).
-- NE JUGE PAS les champs bruts abzugMonat / abzugBetrag quand abzuege porte
-- les coupes : le client les réécrit à CHAQUE coupe (repository.js:887) —
-- les juger refuserait une coupe légitime d'octobre après une coupe de
-- septembre. Ne juge pas non plus le statut seul (décider, genehmigt →
-- abgezogen sans changement de somme) : trg_17 continue d'en juger.
--
-- MÉCANISME (le moins invasif ; aucun trigger ajouté — le compte de
-- c-eventlog ne bouge pas) :
--  ① lohn_abzug_vorschuss_monat_an() : l'interrupteur.
--  ② vorschuss_abzug_summen(jsonb) : (id, monat, somme) d'une liste antraege.
--  ③ vorschuss_abzug_monat_pruefen(key, alt, neu) : le jugement ; rend la
--     main tout de suite si l'interrupteur est AUS.
--  ④ GREFFE de app_state_vorschuss_garde (corps posé par 20261107152800 et
--     greffé par 20261111420500, et par 20261111429100 S2 s'il est posé) : avant la ligne qui rend la main aux
--     porteurs d'antraege.vorschuss_entscheiden, un appel à ③. Motif exact,
--     une seule occurrence (sinon P0001, rien changé) ; sautée si la marque
--     /* 20261111429940 */ est déjà là ; notice si la fonction manque.
--     Mêmes attributs, mêmes droits (create or replace).
--
-- AUS = la prod : ③ sort à la première ligne, aucun refus ne s'ajoute.
-- EIN : Lohn, GF, Admin (antraege.vorschuss_entscheiden) perdent l'écriture
-- REST/hors ligne d'une retenue Vorschuss sur mois clos — l'app la refuse
-- déjà. Fiche : docs/schalter/lohn-abzug-vorschuss-monat.md.
-- Rejouable. Aucune donnée touchée. SPERRE : aucune (pas de DDL sur app_state).
-- ROLLBACK : interrupteur AUS (suffit) ; en entier : rejouer le corps sans la
--   ligne marquée (greffe inverse : replace de la ligne /* 20261111429940 */
--   par rien), puis drop function public.vorschuss_abzug_monat_pruefen(text,
--   text, text), public.vorschuss_abzug_summen(jsonb),
--   public.lohn_abzug_vorschuss_monat_an().
-- DONNÉES INVENTÉES dans les bancs.
-- =============================================================================

create or replace function public.lohn_abzug_vorschuss_monat_an()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((select c.value ->> 'lohn.abzug_vorschuss_monat' = 'ein'
                     from public.app_config c where c.key = 'read_from'), false);
$$;
revoke all on function public.lohn_abzug_vorschuss_monat_an() from public, anon, authenticated;
grant execute on function public.lohn_abzug_vorschuss_monat_an() to service_role;
comment on function public.lohn_abzug_vorschuss_monat_an() is
  '20261111429940 : read_from["lohn.abzug_vorschuss_monat"] = ''ein'' — garde serveur des retenues Vorschuss sur mois de paie clos.';

create or replace function public.vorschuss_abzug_summen(p_liste jsonb)
returns table (id text, monat text, summe numeric)
language sql
immutable
security definer
set search_path = public, pg_temp
as $$
  with e as (
    select x
      from jsonb_array_elements(case when jsonb_typeof(p_liste) = 'array' then p_liste else '[]'::jsonb end) x
     where jsonb_typeof(x) = 'object'
       and x ->> 'typ' = 'vorschuss'
       and coalesce(x ->> 'geloescht', 'false') <> 'true'
  ), c as (
    select coalesce(e.x ->> 'id', '') as id, z ->> 'monat' as monat, z -> 'betrag' as betrag
      from e, jsonb_array_elements(e.x -> 'abzuege') z
     where jsonb_typeof(e.x -> 'abzuege') = 'array' and jsonb_array_length(e.x -> 'abzuege') > 0
       and jsonb_typeof(z) = 'object'
    union all
    select coalesce(e.x ->> 'id', ''), e.x ->> 'abzugMonat',
           case when e.x -> 'abzugBetrag' is null or jsonb_typeof(e.x -> 'abzugBetrag') = 'null'
                then e.x -> 'betrag' else e.x -> 'abzugBetrag' end
      from e
     where not (jsonb_typeof(e.x -> 'abzuege') = 'array' and jsonb_array_length(e.x -> 'abzuege') > 0)
       and e.x ->> 'status' = 'abgezogen'
  )
  select c.id, left(c.monat, 7),
         sum(case when jsonb_typeof(c.betrag) = 'number' then (c.betrag #>> '{}')::numeric
                  when jsonb_typeof(c.betrag) = 'string' and btrim(c.betrag #>> '{}') ~ '^[+-]?([0-9]+\.?[0-9]*|\.[0-9]+)$'
                    then btrim(c.betrag #>> '{}')::numeric
                  else 0 end)
    from c
   where coalesce(c.monat, '') <> ''
   group by c.id, left(c.monat, 7);
$$;
revoke all on function public.vorschuss_abzug_summen(jsonb) from public, anon, authenticated;
grant execute on function public.vorschuss_abzug_summen(jsonb) to service_role;
comment on function public.vorschuss_abzug_summen(jsonb) is
  '20261111429940 : (Antrag-id, mois de paie, somme retenue) d''une liste state:sonstige_antraege.antraege — ce que la paie lit (LohnBereich.jsx:1513).';

create or replace function public.vorschuss_abzug_monat_pruefen(p_key text, p_alt text, p_neu text)
returns void
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_claims text := coalesce(current_setting('request.jwt.claims', true), '');
  v_vor    text := case when p_key like 'demo:%' then 'demo:' else '' end;
  v_alt    jsonb;
  v_neu    jsonb;
  r        record;
begin
  if not public.lohn_abzug_vorschuss_monat_an() then return; end if;
  if v_claims = '' or coalesce(v_claims::jsonb ->> 'role', '') = 'service_role' then return; end if;
  begin
    v_neu := p_neu::jsonb;
    v_alt := case when p_alt is not null then p_alt::jsonb
                  else (select s.value::jsonb from public.app_state s where s.key = p_key) end;
  exception when others then return;   -- illisible : trg_15/trg_16 en jugent
  end;
  for r in
    select coalesce(a.monat, n.monat) as monat
      from (select * from public.vorschuss_abzug_summen(v_alt -> 'antraege')) a
      full join (select * from public.vorschuss_abzug_summen(v_neu -> 'antraege')) n
        on n.id = a.id and n.monat = a.monat
     where a.summe is distinct from n.summe
     order by 1
  loop
    if public.lohnmonat_geschlossen(r.monat, v_vor) then
      raise exception 'Monat % ist abgeschlossen — zuerst den Monat wieder öffnen', r.monat
        using errcode = '42501';
    end if;
  end loop;
end;
$$;
revoke all on function public.vorschuss_abzug_monat_pruefen(text, text, text) from public, anon, authenticated;
grant execute on function public.vorschuss_abzug_monat_pruefen(text, text, text) to service_role;
comment on function public.vorschuss_abzug_monat_pruefen(text, text, text) is
  '20261111429940 : refuse (42501) toute retenue Vorschuss neuve, changée, déplacée ou retirée dont le mois de paie est clos — interrupteur read_from["lohn.abzug_vorschuss_monat"] = ''ein'', sinon sans effet.';

do $do$
declare
  v_oid regprocedure := to_regprocedure('public.app_state_vorschuss_garde()');
  v_def text := case when v_oid is not null then pg_get_functiondef(v_oid) end;
  -- Motif COMMUN aux deux formes du corps (réécriture déclarée, 12.11, 429940 non posée) :
  --  · forme 20261107152800/420500 : « if public.authorize(...) then return new; end if; »
  --  · forme 20261111429100 (S2, posée AVANT 429940) : « if public.authorize(...) then » suivi du bloc v_selbst.
  -- Le début de ligne est le même dans les deux : la garde de mois s'insère avant, quelle que soit la forme.
  v_alt text := $a$  if public.authorize('antraege.vorschuss_entscheiden') then$a$;
  v_neu text := $n$  /* 20261111429940 */ perform public.vorschuss_abzug_monat_pruefen(new.key, case when tg_op = 'UPDATE' then old.value end, new.value);   -- mois de paie clos (interrupteur lohn.abzug_vorschuss_monat), avant tout passe-droit
  if public.authorize('antraege.vorschuss_entscheiden') then$n$;
begin
  if v_def is null then
    raise notice '20261111429940 : greffe sautée — app_state_vorschuss_garde absente de cette base';
    return;
  end if;
  if position('/* 20261111429940 */' in v_def) > 0 then return; end if;   -- déjà greffée
  if (length(v_def) - length(replace(v_def, v_alt, ''))) / length(v_alt) <> 1 then
    raise exception '20261111429940 : app_state_vorschuss_garde — le motif manque ou n''est pas unique ; rien n''est changé'
      using errcode = 'P0001';
  end if;
  execute replace(v_def, v_alt, v_neu);
end
$do$;
-- (create or replace garde les droits de la fonction greffée)
