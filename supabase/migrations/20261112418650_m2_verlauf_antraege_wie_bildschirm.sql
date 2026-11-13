-- =============================================================================
-- 20261112418650 · M2.s-sicht02 — FAUTE-SICHT-02 (données de santé, art. 9) — numéro réservé par A.mig.
-- LE DÉFAUT (audit M1.ba-14, bancs rouges m1/audit-ba14-1112 @480509c9af) : au Verlauf, le QM lit les
-- Anträge d'autrui de 8 types que l'écran des Anträge lui refuse (sichtbarTyp("qm", typ) = false) :
-- urlaub, krank, tausch, vorschuss, gespraech, sonst, sonstige, sonderurlaub (urlaub, art=sonderurlaub).
-- Pour krank : la Krankmeldung (nom, dates, motif, pièce). La ligne est écrite par App.jsx (decision
-- d'un Antrag) au domaine « antraege », ref_text = JSON {antragId, typ, art?, name, von, bis}.
--
-- LA RÈGLE (celle de l'écran, ENTIÈRE — src/modules/antraege/logic.js, sichtbarTyp / kannBearbeiten) :
--   un profil lit au Verlauf une ligne d'Antrag d'autrui seulement si
--     sonder.antraege_alle_sehen
--     OU le droit de décision du type (ENTSCHEID_RECHT) :
--          urlaub → sonder.antrag_urlaub ; krank → sonder.antrag_krank ;
--          sonstige, gespraech → sonder.antrag_sonstige ; vorschuss → antraege.vorschuss_entscheiden ;
--          tausch → sonder.antrag_tausch ;
--          tout autre type (ex. « sonst ») → sonder.antrag_sonstige (train 37 : le repli « profil einsatzleiter »
--          de l'écran, zustaendigFuer, n'est PAS recopié : un droit ne dépend pas d'un nom de rôle ; en prod
--          l'Einsatzleitung porte sonder.antraege_alle_sehen, elle voit donc tout, rien ne change pour elle).
--   PORTE (train 37, chef-serveur-2 03:30Z) : le masque n'agit que si SA porte C15 e21_02 est scharf
--          (c15_tuer_zu('e21_02')) ET l'interrupteur AN. Porte À PART de e21 (e21 peut retirer des gestes ; SICHT-02
--          ferme une fuite de lecture : deux risques opposés ne partagent pas un interrupteur). Nom e21_02 : la table
--          impose ^e[0-9]{2}(_[0-9]{2})?$ (contrainte inchangée). Le Rechte-Editor lit son état (c15_tuer_zu) et marque
--          ces droits « Server prüft » seulement quand elle est scharf (banc c15-e21). Allumage : porte e21_02 scharf,
--          PUIS read_from an ; retour dans l'ordre inverse.
--   Les droits sont lus dans role_permissions (public.authorize), comme l'écran les lit (table du serveur ;
--   les 6 droits sont au catalogue, donc l'écran n'utilise jamais son standard du code pour eux).
--   Restent lisibles : les lignes hors domaine « antraege » ; les lignes SANS « typ » dans la ref (rien à
--   juger) ; MES lignes (akteur = moi, ou le nom de la ref = mon nom : la règle « la mienne » quand la ref
--   ne porte pas de maId) ; toute ligne pour une session Mitarbeiter (inchangé : elle ne lit que le sien).
--
-- AUS = LES CORPS D'APRÈS 431350, MOT POUR MOT. Cette migration ne réécrit AUCUN objet existant : elle pose
-- 5 fonctions neuves et appelle `verlauf_antraege_anwenden()`, qui, l'interrupteur absent, ne change rien.
-- Avec read_from["verlauf:antraege_wie_bildschirm"] = "an", le déployeur appelle
-- `select public.verlauf_antraege_anwenden()` : elle pose
--   · une policy RESTRICTIVE `event_log_antraege` sur event_log et chacune de ses partitions
--     (event_log_select et event_log_lohn de 431350 restent intactes) ;
--   · une ligne dans event_log_partition_anlegen (après « enable row level security »), pour les
--     partitions à venir — ailleurs que la ligne de 431350, pour que les deux greffes ne se gênent pas ;
--   · une clause dans les 4 RPC (verlauf_seite, verlauf_zu_refs, verlauf_richtigstellungen,
--     verlauf_nutzung), à chaque lecture « x.quelle_key = 'verlauf' ».
--   Rappelée interrupteur retiré, elle ôte EXACTEMENT ce qu'elle a posé (même texte).
--   La greffe de 431350 (verlauf:lohn_verdeckt) se pose et s'ôte à côté, par son propre texte : les deux
--   masques sont indépendants, dans les deux ordres.
-- COÛT : les droits sont lus UNE fois par requête (`(select public.verlauf_antraege_sicht())`, initplan) ;
--   par ligne, aucune fonction : le prédicat est EN LIGNE (comme 431350), des extractions de texte seulement.
-- Aucun droit retiré (role_permissions intact), aucune donnée écrite (ni UPDATE ni DELETE), aucune
-- migration réécrite. Ne touche ni à 431350, ni aux masques santé (verlauf_med_verdeckt) et de paie.
--
-- RETOUR : update public.app_config set value = value - 'verlauf:antraege_wie_bildschirm' where key = 'read_from';
--          select public.verlauf_antraege_anwenden();
--   (sans le second appel, la clause reste mais laisse tout passer : verlauf_antraege_sicht() vaut null.)
-- Fiche : docs/schalter/verlauf-antraege-wie-bildschirm.md. Banc : src/__tests__/m2-sicht02-1112/.
-- =============================================================================

-- ⓪ la porte C15 propre à SICHT-02 (train 37) : une ligne neuve, AUS ; aucune ligne existante touchée -------
insert into public.app_state_c15_schalter (tuer, scharf, notiz) values
  ('e21_02', false, 'SICHT-02 (418650) : masque des Anträge au Verlauf (comme l''écran). Standard AUS. Allumage : scharf, PUIS read_from verlauf:antraege_wie_bildschirm = an. Fiche docs/schalter/verlauf-antraege-wie-bildschirm.md.')
on conflict (tuer) do nothing;

-- ① l'interrupteur ---------------------------------------------------------------
create or replace function public.verlauf_antraege_an()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((select c.value ->> 'verlauf:antraege_wie_bildschirm' from public.app_config c where c.key = 'read_from'), '') = 'an'
$$;
revoke all on function public.verlauf_antraege_an() from public, anon;
grant execute on function public.verlauf_antraege_an() to authenticated, service_role;

-- ② ce que l'écran des Anträge montre à la session : null = tout (interrupteur absent,
--    sonder.antraege_alle_sehen, ou session Mitarbeiter) ; sinon la liste des types lisibles,
--    plus « * » si les types inconnus le sont. Appelée UNE fois par requête, jamais par ligne.
create or replace function public.verlauf_antraege_sicht()
returns text[]
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_typen text[] := '{}';
begin
  if not public.c15_tuer_zu('e21_02') then return null; end if;   -- train 37 : derrière SA porte C15 e21_02 (chef-serveur-2 03:30Z)
  if not public.verlauf_antraege_an()
     or public.authorize('sonder.antraege_alle_sehen')
     or public.app_state_ma_sitzung() then
    return null;
  end if;
  if public.authorize('sonder.antrag_urlaub') then v_typen := v_typen || 'urlaub'::text; end if;
  if public.authorize('sonder.antrag_krank') then v_typen := v_typen || 'krank'::text; end if;
  if public.authorize('sonder.antrag_sonstige') then v_typen := v_typen || array['sonstige', 'gespraech']; end if;
  if public.authorize('antraege.vorschuss_entscheiden') then v_typen := v_typen || 'vorschuss'::text; end if;
  if public.authorize('sonder.antrag_tausch') then v_typen := v_typen || 'tausch'::text; end if;
  if public.authorize('sonder.antrag_sonstige') then   -- train 37 : plus de nom de rôle (rollen-inventar-wache) ; un droit seulement
    v_typen := v_typen || '*'::text;
  end if;
  return v_typen;
end
$$;
revoke all on function public.verlauf_antraege_sicht() from public, anon;
grant execute on function public.verlauf_antraege_sicht() to authenticated, service_role;

-- ③ le prédicat EN LIGNE (aucune fonction appelée par ligne ; relecture chef-serveur-2 22:22Z), en texte,
--    pour un alias ('' = colonnes nues, pour la policy). La même chaîne sert à poser ET à retirer.
--    Lisible si : interrupteur absent / tout voir / session MA (sicht null) ; hors domaine antraege ;
--    akteur = moi ; ref sans « typ » (ou pas un objet JSON) ; typ lisible ; type inconnu et « * » ;
--    nom de la ref = mon nom. Droits et nom : initplans, lus une fois par requête.
create or replace function public.verlauf_antraege_bedingung(p_alias text)
returns text
language sql
immutable
set search_path = public, pg_temp
as $$
  select format(
    '((select public.verlauf_antraege_sicht()) is null'
    || ' or (coalesce(%1$sdomaene, '''') <> ''antraege'' and coalesce(%1$spayload ->> ''domaene_roh'', '''') <> ''antraege'')'
    || ' or %1$sakteur = (select auth.uid())'
    || ' or btrim(coalesce(%1$sref_text, '''')) not like ''{%%'''
    || ' or substring(%1$sref_text from ''"typ"\s*:\s*"([^"\\]*)"'') is null'
    || ' or substring(%1$sref_text from ''"typ"\s*:\s*"([^"\\]*)"'') = any ((select public.verlauf_antraege_sicht())::text[])'
    || ' or (''*'' = any ((select public.verlauf_antraege_sicht())::text[])'
    || ' and not (substring(%1$sref_text from ''"typ"\s*:\s*"([^"\\]*)"'') = any (array[''urlaub'', ''krank'', ''sonstige'', ''gespraech'', ''vorschuss'', ''tausch''])))'
    || ' or lower(btrim(substring(%1$sref_text from ''"name"\s*:\s*"([^"\\]*)"''))) = (select public.app_state_eigener_name()))',
    case when coalesce(p_alias, '') = '' then '' else p_alias || '.' end)
$$;
revoke all on function public.verlauf_antraege_bedingung(text) from public, anon;
grant execute on function public.verlauf_antraege_bedingung(text) to authenticated, service_role;

-- ④ la policy d'une partition à venir (appelée par la ligne greffée dans event_log_partition_anlegen).
create or replace function public.verlauf_antraege_partition(p_name text)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if public.verlauf_antraege_an() and not exists (
       select 1 from pg_policies where schemaname = 'public' and tablename = p_name and policyname = 'event_log_antraege') then
    execute format('create policy event_log_antraege on public.%I as restrictive for select to authenticated using (%s)',
                   p_name, public.verlauf_antraege_bedingung(''));
  end if;
end
$$;
revoke all on function public.verlauf_antraege_partition(text) from public, anon, authenticated;
grant execute on function public.verlauf_antraege_partition(text) to service_role;

-- ⑤ poser / retirer, selon l'interrupteur. Idempotente. Rend ce qu'elle a changé.
create or replace function public.verlauf_antraege_anwenden()
returns text
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_an     boolean := public.verlauf_antraege_an();
  r        record;
  v_def    text;
  v_neu    text;
  v_n      int;
  v_m      int;
  v_klausel text;
  a        text;
  v_anker  text;
  v_aus    text[] := '{}';
  v_rls    constant text := E'execute format(''alter table public.%I enable row level security'', v_name);';
  v_part   constant text := E'\n  perform public.verlauf_antraege_partition(v_name); -- verlauf:antraege_wie_bildschirm';
begin
  -- la policy restrictive, sur le parent et chaque partition
  for r in select c.relname from pg_class c join pg_namespace s on s.oid = c.relnamespace
            where s.nspname = 'public' and (c.relname = 'event_log' or c.oid in (
                    select i.inhrelid from pg_inherits i where i.inhparent = 'public.event_log'::regclass)) loop
    if exists (select 1 from pg_policies where schemaname = 'public' and tablename = r.relname and policyname = 'event_log_antraege') then
      if not v_an then
        execute format('drop policy event_log_antraege on public.%I', r.relname);
        v_aus := v_aus || ('-policy ' || r.relname);
      end if;
    elsif v_an then
      execute format('create policy event_log_antraege on public.%I as restrictive for select to authenticated using (%s)',
                     r.relname, public.verlauf_antraege_bedingung(''));
      v_aus := v_aus || ('+policy ' || r.relname);
    end if;
  end loop;

  -- les partitions à venir
  v_def := pg_get_functiondef('public.event_log_partition_anlegen(date)'::regprocedure);
  v_neu := replace(v_def, v_part, '');
  if v_an then
    if (length(v_neu) - length(replace(v_neu, v_rls, ''))) / length(v_rls) <> 1 then
      raise exception 'verlauf-antraege : event_log_partition_anlegen — ancre introuvable ou multiple' using errcode = 'P0001';
    end if;
    v_neu := replace(v_neu, v_rls, v_rls || v_part);
  end if;
  if v_neu <> v_def then execute v_neu; v_aus := v_aus || (case when v_an then '+' else '-' end || 'event_log_partition_anlegen'); end if;

  -- les 4 RPC de lecture
  for r in select p.oid, p.proname from pg_proc p join pg_namespace s on s.oid = p.pronamespace
            where s.nspname = 'public'
              and p.proname in ('verlauf_seite', 'verlauf_zu_refs', 'verlauf_richtigstellungen', 'verlauf_nutzung')
            order by p.proname, p.oid loop
    v_def := pg_get_functiondef(r.oid);
    v_neu := v_def;
    v_n := 0;   -- lectures du Verlauf (ancres)
    v_m := 0;   -- notre clause, déjà posée
    foreach a in array array['l', 'r'] loop
      v_anker := a || '.quelle_key = ''verlauf''';
      v_klausel := ' and ' || public.verlauf_antraege_bedingung(a);
      v_n := v_n + (length(v_def) - length(replace(v_def, v_anker, ''))) / length(v_anker);
      v_m := v_m + (length(v_def) - length(replace(v_def, v_klausel, ''))) / length(v_klausel);
      v_neu := replace(v_neu, v_klausel, '');
    end loop;
    if v_an then
      if v_n = 0 then
        raise exception 'verlauf-antraege : % — aucune lecture du Verlauf trouvée', r.proname using errcode = 'P0001';
      end if;
      if v_m = v_n then
        -- déjà posée à chaque lecture : rien ne bouge (la greffe de 431350, posée après la nôtre,
        -- s'est glissée entre l'ancre et notre clause : on ne réordonne pas)
        v_neu := v_def;
      else
        foreach a in array array['l', 'r'] loop
          v_anker := a || '.quelle_key = ''verlauf''';
          v_neu := replace(v_neu, v_anker, v_anker || ' and ' || public.verlauf_antraege_bedingung(a));
        end loop;
      end if;
    end if;
    if v_neu <> v_def then execute v_neu; v_aus := v_aus || (case when v_an then '+' else '-' end || r.proname); end if;
  end loop;

  -- train 37 (condition ① de chef-serveur-2) : interrupteur AN mais porte e21_02 fermée = masque INACTIF, on le DIT.
  if v_an and not public.c15_tuer_zu('e21_02') then
    raise notice 'verlauf-antraege : interrupteur an, mais porte C15 e21_02 fermée — masque inactif (ouvrir e21_02 d''abord)';
    return 'an (e21_02 zu : masque inactif) : ' || coalesce(array_to_string(v_aus, ', '), '');
  end if;
  return case when v_an then 'an' else 'aus' end || ' : ' || coalesce(array_to_string(v_aus, ', '), '');
end
$$;
revoke all on function public.verlauf_antraege_anwenden() from public, anon, authenticated;
grant execute on function public.verlauf_antraege_anwenden() to service_role;

-- Interrupteur absent : ne change rien (aucun objet existant touché).
select public.verlauf_antraege_anwenden();
