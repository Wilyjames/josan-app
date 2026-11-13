-- =============================================================================
-- M2.s-lib37 · 13.11.2026 — FICHIERS ORPHELINS (constat M1.ba-04 …srks, ordre M2 03:12Z (a)) :
-- UN file:* QUE RIEN NE RÉFÉRENCE NE SE LIT PLUS PAR LES 15 PROFILS DISPO.
-- Derrière read_from["app_state.datei_waise_eng"] = 'ein', AUS par défaut.
-- =============================================================================
-- CONSTAT (mesure prod de M2, 13.11 03:15Z, agrégée, orph-mesure-b.sql ea22b98a) :
--  69 file:* ; 13 ne sont référencés par AUCUNE autre valeur app_state (12,2 Mo, 8 à 30 jours),
--  tous listés dans state:fileindex. Aucun juge nommé ne se prononce sur eux
--  (app_state_lese_urteil → datei_urteil / datei_gesundheit / lesematrix : NULL), donc le
--  « true » final de app_state_lesbar (ou la ligne 'file:*' = '*' d'AUS-06) les ouvre aux 15 Dispo.
-- QUOI :
--  ① app_state_datei_waise_urteil(p_key) — NULL (= rien ne change) si : l'interrupteur n'est pas
--     'ein' ; la clé n'est pas un file:* ; la session n'est pas une session Dispo (MA, service,
--     anonyme : inchangés) ; l'id figure dans une AUTRE valeur app_state (hors file:* et
--     state:fileindex) ; l'id est tenu par une COLONNE d'une table public (toute colonne dont le
--     nom contient datei/file/foto/bild/beleg/anhang/scan/pdf/signatur, hors journaux event_log*,
--     lue au catalogue : une table neuve, p. ex. arbeitsunfaelle.foto_datei, est couverte sans
--     retouche). Sinon (orphelin vrai) : auteur (app_state_ma_dateiautor) OU sonder.vollzugriff
--     (Administrator, Geschäftsführung en prod).
--  ② GREFFE dans app_state_lesbar : dans le coalesce générique, juste AVANT
--     app_state_lese_rest_urteil (AUS-06). Les juges nommés passent donc TOUJOURS avant : un
--     fichier jugé (paie, santé, Personalakte, AU d'une Krankmeldung…) garde son verdict. Corps EN
--     VIGUEUR relu (pg_get_functiondef), ancre exacte, greffe une fois ; ancre absente → NOTICE.
-- DROITS : sous AUS, RIEN ne change (① rend NULL). Sous AN, un orphelin vrai est retiré aux
--  profils Dispo qui n'en sont ni l'auteur ni Admin/GF. Aucun droit ajouté.
-- COÛT : ① ne cherche une référence que pour un file:* qu'aucun juge nommé n'a tranché, en
--  session Dispo, sous AN ; recherche « exists … strpos » (arrêt au premier trouvé).
-- VERROU : create function, bref. Aucune donnée touchée. REJOUABLE : oui.
-- FICHE : docs/schalter/app-state-datei-waise-eng.md
-- ROLLBACK : update public.app_config set value = value - 'app_state.datei_waise_eng' where key = 'read_from';
--  (complet) retirer « app_state_datei_waise_urteil(p_key), » du corps de app_state_lesbar
--  (pg_get_functiondef, replace, execute), puis drop function public.app_state_datei_waise_urteil(text).
-- =============================================================================

create or replace function public.app_state_datei_waise_urteil(p_key text)
returns boolean
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_vor   text := case when p_key like 'demo:%' then 'demo:' else '' end;
  v_id    text;
  v_drole text;
  v_spalte record;
  v_treffer boolean;
begin
  if coalesce((select c.value ->> 'app_state.datei_waise_eng' from public.app_config c
                where c.key = 'read_from' and jsonb_typeof(c.value) = 'object'), '') <> 'ein' then
    return null;                                     -- AUS : comme aujourd'hui
  end if;
  if public.app_state_grundschluessel(p_key) not like 'file:%' then return null; end if;
  v_drole := public.app_state_drole();
  if v_drole is null or not exists (select 1 from public.app_state_dispo_profil d where d.drole = v_drole) then
    return null;                                     -- hors session Dispo : inchangé
  end if;
  v_id := substring(public.app_state_grundschluessel(p_key) from 6);
  if v_id = '' then return null; end if;
  -- référencé par une autre valeur app_state (même monde, démo ou non)
  if exists (select 1 from public.app_state a
              where a.key not like 'file:%' and a.key not like 'demo:file:%'
                and a.key not in ('state:fileindex', 'demo:state:fileindex')
                and a.value is not null and strpos(a.value::text, v_id) > 0) then
    return null;
  end if;
  -- référencé par une colonne de table (lue au catalogue)
  for v_spalte in
    select c.table_name, c.column_name
      from information_schema.columns c
      join information_schema.tables t on t.table_schema = c.table_schema and t.table_name = c.table_name
                                      and t.table_type = 'BASE TABLE'
     where c.table_schema = 'public'
       and c.table_name <> 'app_state' and c.table_name not like 'event_log%'
       and c.column_name ~* '(datei|file|foto|bild|beleg|anhang|scan|pdf|signatur)'
       and c.data_type in ('text', 'character varying', 'uuid', 'ARRAY', 'jsonb', 'json')
  loop
    execute format('select exists (select 1 from public.%I where strpos(%I::text, $1) > 0)',
                   v_spalte.table_name, v_spalte.column_name)
      into v_treffer using v_id;
    if v_treffer then return null; end if;
  end loop;
  -- orphelin vrai : l'auteur, ou Administrator / Geschäftsführung
  return exists (select 1 from public.app_state_ma_dateiautor d
                  where d.key = v_vor || 'file:' || v_id and d.profil = auth.uid())
      or public.authorize('sonder.vollzugriff');
end;
$$;
revoke all on function public.app_state_datei_waise_urteil(text) from public, anon, authenticated;
comment on function public.app_state_datei_waise_urteil(text) is
  'Orphelins (13.11.2026, M2.s-lib37) : sous read_from["app_state.datei_waise_eng"] = ein, un file:* que ni une autre valeur app_state ni une colonne de table ne référence se lit par son auteur et sonder.vollzugriff seulement (session Dispo). AUS, fichier référencé ou hors session Dispo : NULL.';

do $greffe$
declare
  v_def   text;
  v_anker text := 'public.app_state_lese_rest_urteil(p_key) /* 20261111429500 AUS-06 */';
begin
  v_def := pg_get_functiondef('public.app_state_lesbar(text)'::regprocedure);
  if position('app_state_datei_waise_urteil' in v_def) > 0 then return; end if;     -- déjà greffée
  if position(v_anker in v_def) = 0 then
    raise notice 'WAISE : ancre AUS-06 absente dans app_state_lesbar, rien greffé';
    return;
  end if;
  execute replace(v_def, v_anker, 'public.app_state_datei_waise_urteil(p_key) /* WAISE 13.11 */, ' || v_anker);
end
$greffe$;
