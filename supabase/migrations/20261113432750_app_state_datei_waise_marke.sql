-- =============================================================================
-- M2.s-lib37 · 13.11.2026 — FICHIERS ORPHELINS, A2' : UNE MARQUE CALCULÉE HORS LECTURE.
-- Numéro d'A.mig : 20261113431440 (…0dnv). Plan relu OUI par M2.chef-serveur-2 (…tc69) :
-- bus travail/s-lib37/PLAN-A2prime.md (v2). Interrupteur read_from["app_state.datei_waise_eng"] = 'ein',
-- AUS par défaut.
-- =============================================================================
-- CONSTAT (mesure prod de M2, 13.11 03:15Z, agrégée) : 69 file:*, 13 sans référence dans app_state
--  (12,2 Mo, 8 à 30 jours). Aucun juge nommé ne se prononce sur eux : le « true » final de
--  app_state_lesbar (ou la ligne 'file:*' = '*' d'AUS-06) les ouvre aux 15 profils Dispo.
-- QUOI :
--  ① app_state_datei_waise : LA MARQUE (key, waise, seit, geprueft_am, autor, autor_quelle). Classe
--     betrieb. Écrite seulement par ② et ③. JAMAIS de DELETE : une clé démarquée passe à waise = false.
--  ② app_state_datei_waisen_berechnen() : le calcul HORS lecture (service_role seulement). Un file:*
--     de plus d'1 h est RÉFÉRENCÉ si son id figure (strpos sur le texte) dans :
--       a. une autre valeur app_state (hors file:* et state:fileindex) ;
--       b. le REGISTRE kv_lese_quellen : toutes les colonnes jsonb/json/text/array/uuid de chaque table citée
--          (« eigen »), et kv_zeilen.daten (« kv4 ») ;
--       c. dans TOUTES les tables public : les colonnes au nom de fichier (datei, file, foto, bild,
--          beleg, anhang, scan, pdf, signatur), types text/varchar/uuid/array/jsonb/json ;
--       d. en filet : les colonnes jsonb/json/text des tables public au nom en « kv ».
--     Exclus de la recherche : app_state (vu en a), event_log* (un journal ne donne aucun accès),
--     app_state_datei_waise elle-même, app_state_ma_dateiautor (un auteur n'est pas une référence).
--     Une valeur ÉGALE à la clé du fichier lui-même (« file:<id> » : kv_dateien_stand.key,
--     app_state_datei_kopf.key, app_state_signal.key…) décrit le fichier, ce n'est pas une référence.
--     Un faux « référencé » (strpos sur un id court) garde le comportement d'aujourd'hui : sens sûr.
--     Auteur : app_state_ma_dateiautor, sinon (α) storage.objects.owner du bucket kv-dateien
--     (name = la clé), sinon NULL = Admin/GF seulement. (β) event_log.akteur n'est PAS utilisé : sa
--     couverture n'est pas prouvée (relecture …tc69 ④). autor_quelle dit la source.
--     Rend des COMPTEURS agrégés, jamais un id.
--  ③ trg_97_app_state_datei_waise_demarque (AFTER INSERT OR UPDATE OF value ON app_state) : une
--     référence qui arrive dans app_state démarque aussitôt. Première ligne : l'interrupteur — sous AUS
--     il ne fait RIEN. Il ne fait JAMAIS tomber une écriture (exception → NOTICE). SECURITY DEFINER.
--  ④ app_state_datei_waise_urteil(p_key) : la LECTURE, par clé primaire (coût constant). NULL si AUS,
--     pas un file:*, pas une session Dispo, ou pas marqué ; sinon autor = auth.uid() OU sonder.vollzugriff.
--  ⑤ GREFFE dans app_state_lesbar : dans le coalesce générique, juste AVANT app_state_lese_rest_urteil
--     (AUS-06) ; les juges nommés passent avant. Ancre d'UNE ligne. Corps EN VIGUEUR relu
--     (pg_get_functiondef), greffe une fois. ANCRE ABSENTE → NOTICE « WAISE : ancre … absente, rien
--     greffé » : la marque existe alors, mais la lecture ne change pas (à lire au journal de pose).
--     ANCRE EN DOUBLE → EXCEPTION (la pose s'arrête, rien n'est greffé de travers).
-- AVANT LA POSE (A.mig …jj8a) : select md5(prosrc), prosrc like E'%\r%' from pg_proc
--  where oid = 'public.app_state_lesbar(text)'::regprocedure; → attendu 72ecdaf9685a11c83615622047a6b7c2 | f.
--  Sinon : ne pas poser, prévenir A.mig. Déclencheurs d'app_state : 94 → 95 (trg_97).
-- DROITS : sous AUS, RIEN ne change (④ rend NULL, ③ ne fait rien). Sous AN, un orphelin MARQUÉ est
--  retiré aux profils Dispo qui n'en sont ni l'auteur ni Admin/GF. Aucun droit ajouté.
-- LIMITES DÉCLARÉES : (i) un dépôt bureau d'avant le 07.11 sans auteur α : Admin/GF seulement, même
--  pour celui qui l'a déposé (geste perdu, compté par autor null) ; (ii) un fichier déjà marqué, puis
--  re-référencé SEULEMENT dans une table hors app_state, reste fermé jusqu'au calcul suivant
--  (≤ 15 min ; accepté, …tc69 ②).
-- QUAND LANCER ② : pg_cron s'il est déjà présent en prod (A le vérifie : select extname from
--  pg_extension where extname = 'pg_cron' ; on ne l'installe PAS) ; sinon un appel service_role depuis
--  une tâche planifiée existante. Ce fichier ne planifie rien.
-- VERROU : create table / function / trigger, brefs. Aucune donnée métier touchée. REJOUABLE : oui.
-- FICHE : docs/schalter/app-state-datei-waise-eng.md
-- ROLLBACK : update public.app_config set value = value - 'app_state.datei_waise_eng' where key = 'read_from';
--  (on ne vide PAS la table). Complet : retirer « public.app_state_datei_waise_urteil(p_key) /* WAISE 13.11 */, »
--  du corps de app_state_lesbar (pg_get_functiondef, replace, execute) ; drop trigger
--  trg_97_app_state_datei_waise_demarque on public.app_state ; drop function des trois fonctions.
-- =============================================================================

-- ① --------------------------------------------------------------------------
create table if not exists public.app_state_datei_waise (
  key          text primary key,
  waise        boolean not null default true,
  seit         timestamptz not null default now(),
  geprueft_am  timestamptz not null default now(),
  autor        uuid,
  autor_quelle text check (autor_quelle in ('ma_dateiautor', 'storage_owner'))
);
create index if not exists app_state_datei_waise_offen_idx on public.app_state_datei_waise (key) where waise;
insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key) values
  ('app_state_datei_waise', 'betrieb',
   'Orphelins A2'' (13.11.2026) : la marque des file:* que rien ne reference, calculee hors lecture. Suit les fichiers : la sortie d usine les vide ensemble.', null)
on conflict (tabelle) do update set klasse = excluded.klasse, begruendung = excluded.begruendung;
alter table public.app_state_datei_waise enable row level security;
revoke all on table public.app_state_datei_waise from public, anon, authenticated;
grant select, insert, update on table public.app_state_datei_waise to service_role;
comment on table public.app_state_datei_waise is
  'Orphelins A2'' (13.11.2026, M2.s-lib37) : file:* non references (app_state, registre kv_lese_quellen, colonnes de fichier). Ecrite par app_state_datei_waisen_berechnen() et trg_97 ; rien n est jamais efface.';

-- l'interrupteur, lu par ③ et ④ (une seule définition)
create or replace function public.app_state_datei_waise_an()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((select c.value ->> 'app_state.datei_waise_eng' from public.app_config c
                    where c.key = 'read_from' and jsonb_typeof(c.value) = 'object'), '') = 'ein';
$$;
revoke all on function public.app_state_datei_waise_an() from public, anon, authenticated;

-- ② --------------------------------------------------------------------------
create or replace function public.app_state_datei_waisen_berechnen()
returns jsonb
language plpgsql
volatile
security definer
set search_path = public, pg_temp
as $$
declare
  v_offen   text[];        -- ids (sans « file: ») encore sans référence trouvée
  v_quelle  record;
  v_treffer text[];
  v_owner   text;
  v_markiert int := 0; v_neu int := 0; v_demarkiert int := 0; v_ohne_autor int := 0; v_geprueft int := 0;
begin
  -- candidats : file:* (et demo:file:*) non vides, de plus d'1 h
  select coalesce(array_agg(substring(public.app_state_grundschluessel(a.key) from 6)), '{}')
    into v_offen
    from public.app_state a
   where (a.key like 'file:%' or a.key like 'demo:file:%')
     and a.value is not null and a.value::text <> 'null'
     and a.updated_at < now() - interval '1 hour';
  v_geprueft := coalesce(array_length(v_offen, 1), 0);

  -- a. les autres valeurs app_state
  if array_length(v_offen, 1) > 0 then
    select coalesce(array_agg(f.id), '{}') into v_treffer
      from unnest(v_offen) f(id)
     where exists (select 1 from public.app_state a
                    where a.key not like 'file:%' and a.key not like 'demo:file:%'
                      and a.key not in ('state:fileindex', 'demo:state:fileindex')
                      and a.value is not null and strpos(a.value::text, f.id) > 0);
    v_offen := array(select x from unnest(v_offen) x where not (x = any(v_treffer)));
  end if;

  -- b + c + d : les colonnes des tables (registre, colonnes de fichier, filet « kv »)
  for v_quelle in
    select distinct c.table_name, c.column_name
      from information_schema.columns c
      join information_schema.tables t
        on t.table_schema = c.table_schema and t.table_name = c.table_name and t.table_type = 'BASE TABLE'
     where c.table_schema = 'public'
       and c.table_name not in ('app_state', 'app_state_datei_waise', 'app_state_ma_dateiautor')
       and c.table_name not like 'event_log%'
       and (
             -- b. registre : les tables citées par kv_lese_quellen (eigen) et kv_zeilen (kv4)
             --    (une ligne peut citer deux tables : « fuhrpark_kv_eintraege + fahrzeuge »)
             ((c.table_name in (select trim(x) from public.kv_lese_quellen q,
                                       regexp_split_to_table(q.tabelle, '\+') x)
               or c.table_name = 'kv_zeilen')
               and c.data_type in ('jsonb', 'json', 'text', 'character varying', 'ARRAY', 'uuid'))
             -- c. toutes les tables : les colonnes au nom de fichier
          or (c.column_name ~* '(datei|file|foto|bild|beleg|anhang|scan|pdf|signatur)'
               and c.data_type in ('text', 'character varying', 'uuid', 'ARRAY', 'jsonb', 'json'))
             -- d. filet : les tables au nom en « kv »
          or (c.table_name like '%kv%' and c.data_type in ('jsonb', 'json', 'text', 'character varying'))
           )
  loop
    exit when coalesce(array_length(v_offen, 1), 0) = 0;
    execute format(
      'select coalesce(array_agg(f.id), ''{}'') from unnest($1) f(id) where exists (select 1 from public.%I x where strpos(x.%I::text, f.id) > 0 and x.%I::text not in (''file:'' || f.id, ''demo:file:'' || f.id))',
      v_quelle.table_name, v_quelle.column_name, v_quelle.column_name)
      into v_treffer using v_offen;
    if array_length(v_treffer, 1) > 0 then
      v_offen := array(select x from unnest(v_offen) x where not (x = any(v_treffer)));
    end if;
  end loop;

  -- marquer les orphelins (seit gardé s'ils l'étaient déjà)
  for v_quelle in
    select a.key, substring(public.app_state_grundschluessel(a.key) from 6) as id
      from public.app_state a
     where (a.key like 'file:%' or a.key like 'demo:file:%')
       and substring(public.app_state_grundschluessel(a.key) from 6) = any(v_offen)
  loop
    v_owner := null;
    if to_regclass('storage.objects') is not null and exists (
         select 1 from information_schema.columns
          where table_schema = 'storage' and table_name = 'objects' and column_name = 'owner') then
      execute 'select o.owner::text from storage.objects o where o.bucket_id = ''kv-dateien'' and o.name = $1 and o.owner is not null limit 1'
        into v_owner using v_quelle.key;
    end if;
    insert into public.app_state_datei_waise as w (key, waise, seit, geprueft_am, autor, autor_quelle)
    select v_quelle.key, true, now(), now(),
           coalesce(d.profil, v_owner::uuid),
           case when d.profil is not null then 'ma_dateiautor' when v_owner is not null then 'storage_owner' end
      from (select 1) z left join public.app_state_ma_dateiautor d on d.key = v_quelle.key
    on conflict (key) do update
       set seit = case when w.waise then w.seit else now() end,
           waise = true, geprueft_am = now(),
           autor = excluded.autor, autor_quelle = excluded.autor_quelle;
    v_markiert := v_markiert + 1;
  end loop;

  -- démarquer ce qui n'est plus orphelin (UPDATE, jamais DELETE)
  update public.app_state_datei_waise w
     set waise = false, geprueft_am = now()
   where w.waise
     and not (substring(public.app_state_grundschluessel(w.key) from 6) = any(v_offen));
  get diagnostics v_demarkiert = row_count;

  select count(*) filter (where waise and autor is null) into v_ohne_autor from public.app_state_datei_waise;
  return jsonb_build_object('geprueft', v_geprueft, 'markiert', v_markiert, 'demarkiert', v_demarkiert,
                            'markiert_ohne_autor', v_ohne_autor);
end;
$$;
revoke all on function public.app_state_datei_waisen_berechnen() from public, anon, authenticated;
grant execute on function public.app_state_datei_waisen_berechnen() to service_role;
comment on function public.app_state_datei_waisen_berechnen() is
  'Orphelins A2'' (13.11.2026) : calcule hors lecture la marque app_state_datei_waise (app_state + registre kv_lese_quellen + colonnes de fichier ; delai de grace 1 h). Rend des compteurs, jamais un id. service_role seulement. Rien n est efface.';

-- ③ --------------------------------------------------------------------------
create or replace function public.app_state_datei_waise_demarque_trg()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  begin
    -- l'interrupteur se lit DANS le bloc protégé (relecture …rggu) : si app_config ne se lit pas, l'écriture passe
    if not public.app_state_datei_waise_an() then return null; end if;        -- AUS : rien
    if new.key like 'file:%' or new.key like 'demo:file:%'
       or new.key in ('state:fileindex', 'demo:state:fileindex') or new.value is null then
      return null;
    end if;
    update public.app_state_datei_waise w
       set waise = false, geprueft_am = now()
     where w.waise
       and strpos(new.value::text, substring(public.app_state_grundschluessel(w.key) from 6)) > 0;
  exception when others then
    raise notice 'WAISE : démarque sautée (%), l''écriture passe', sqlstate;   -- ne fait JAMAIS tomber l'écriture
  end;
  return null;
end;
$$;
revoke all on function public.app_state_datei_waise_demarque_trg() from public, anon, authenticated;
drop trigger if exists trg_97_app_state_datei_waise_demarque on public.app_state;
create trigger trg_97_app_state_datei_waise_demarque
  after insert or update of value on public.app_state
  for each row execute function public.app_state_datei_waise_demarque_trg();

-- ④ --------------------------------------------------------------------------
create or replace function public.app_state_datei_waise_urteil(p_key text)
returns boolean
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_drole text;
  v_autor uuid;
begin
  if not public.app_state_datei_waise_an() then return null; end if;          -- AUS : comme aujourd'hui
  if public.app_state_grundschluessel(p_key) not like 'file:%' then return null; end if;
  v_drole := public.app_state_drole();
  if v_drole is null or not exists (select 1 from public.app_state_dispo_profil d where d.drole = v_drole) then
    return null;                                                               -- hors session Dispo
  end if;
  select w.autor into v_autor from public.app_state_datei_waise w where w.key = p_key and w.waise;
  if not found then return null; end if;                                       -- pas marqué : inchangé
  return coalesce(v_autor = auth.uid(), false) or public.authorize('sonder.vollzugriff');
end;
$$;
revoke all on function public.app_state_datei_waise_urteil(text) from public, anon, authenticated;
comment on function public.app_state_datei_waise_urteil(text) is
  'Orphelins A2'' (13.11.2026) : sous read_from["app_state.datei_waise_eng"] = ein, un file:* MARQUE (app_state_datei_waise) se lit par son auteur et sonder.vollzugriff seulement (session Dispo). Lecture par cle primaire. AUS, non marque ou hors session Dispo : NULL.';

-- ⑤ --------------------------------------------------------------------------
do $greffe$
declare
  v_def   text;
  v_anker text := 'public.app_state_lese_rest_urteil(p_key) /* 20261111429500 AUS-06 */';
begin
  v_def := pg_get_functiondef('public.app_state_lesbar(text)'::regprocedure);
  if position('app_state_datei_waise_urteil' in v_def) > 0 then return; end if;     -- déjà greffée
  if position(v_anker in v_def) = 0 then
    raise notice 'WAISE : ancre AUS-06 absente dans app_state_lesbar, rien greffé (la marque existe, la lecture ne change pas)';
    return;
  end if;
  if (length(v_def) - length(replace(v_def, v_anker, ''))) / length(v_anker) <> 1 then   -- remarque A.mig …jj8a
    raise exception 'WAISE : ancre AUS-06 présente plusieurs fois dans app_state_lesbar, greffe refusée';
  end if;
  execute replace(v_def, v_anker, 'public.app_state_datei_waise_urteil(p_key) /* WAISE 13.11 */, ' || v_anker);
end
$greffe$;
