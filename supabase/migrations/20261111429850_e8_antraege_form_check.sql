-- =============================================================================
-- M2 · zéro E8 (audit-komm 11.11.2026, docs/AUDIT-1111/komm.md:184, PRÉSENTE)
-- — « state:antraege sans CHECK », reporté exprès par E8 (« à mesurer d'abord »,
-- docs/BUSINESS-AUDIT-20261104-E8/README.md, « Bornée à moitié » ; commentaires
-- de 20261105070000 sur antraege_kv_eintraege_status_liste / _typ_liste :
-- « state:antraege non borné (à mesurer) »).
--
-- CE QUE E8 VISAIT : le statut et le typ de state:antraege (Urlaub/Krank et les
-- anciens dépôts du formulaire) bornés à leur liste, comme sonstige_antraege.
-- Ici, la forme minimale d'une entrée, sur les règles que TOUS les écrivains du
-- client respectent déjà (vérifié écrivain par écrivain, banc ③) :
--   liste           la valeur de la clé est un tableau JSON
--   eintrag_objekt  chaque entrée est un objet
--   id_pflicht      id présent (texte non vide ou nombre)
--   id_eindeutig    une id ne figure qu'une fois
--   name_pflicht    name texte non vide
--   typ_bekannt     typ ∈ urlaub, krank, gespraech, sonstige, sonst, tausch, vorschuss
--   status_bekannt  status ∈ eingereicht, in_pruefung, pruefung, beantragt, kollege,
--                   rueckfrage, genehmigt, abgelehnt, storniert, abgezogen, umgesetzt,
--                   entfallen, zurueckgezogen
--   von_datum       urlaub/krank : von est un jour AAAA-MM-JJ valide (istTagesDatum)
--   bis_datum       urlaub/krank : bis absent/vide, ou un jour valide
--   bis_vor_von     urlaub/krank : bis >= von (abwesenheitDatumFehler, BIS_VOR_VON)
--
-- ÉQUIVALENT DE NOT VALID (rien d'ancien n'est jugé) :
--   · une entrée IDENTIQUE à une entrée de l'ancienne valeur passe toujours ;
--   · une entrée CHANGÉE (même id) n'est jugée que sur les règles dont un champ
--     lu a changé (typ, status, name, von, bis) : archiver (deletedAt), décider,
--     restaurer une entrée ancienne déjà hors liste reste possible ;
--   · une entrée NEUVE (id inconnue de l'ancienne valeur) est jugée en entier ;
--   · id_eindeutig : refusé seulement si une id apparaît PLUS de fois qu'avant.
--
-- POURQUOI UN DÉCLENCHEUR ET PAS UN CHECK : app_state est clé/valeur texte ; un
-- CHECK de table ne voit pas l'ancienne valeur (il ne peut donc pas laisser passer
-- l'ancien inchangé : un CHECK NOT VALID juge TOUTE la valeur à chaque UPDATE de la
-- ligne, donc toute entrée ancienne invalide bloquerait la clé entière), et il
-- ne se lit pas derrière un interrupteur. Le CHECK sur antraege_kv_eintraege (miroir
-- KV4) ne refuserait rien : le miroir avale le refus dans kv_spiegel_fehler (E8,
-- « Ce que NOT VALID veut dire ici »). D'où un BEFORE INSERT/UPDATE limité à la clé.
--
-- INTERRUPTEUR NEUF : read_from["antraege.form_check"] = 'ein'. AUS (défaut,
-- absent ou toute autre valeur) : la fonction rend NEW en première ligne, mot pour
-- mot comme aujourd'hui.
-- PASSENT toujours : service_role, écritures sans claims (migrations, tâches),
-- écritures serveur marquées josan.intern = 'on' ; valeur illisible (pas du JSON) :
-- les autres gardes en jugent.
-- ERREUR : 23514 (check_violation), CONSTRAINT antraege_form_<regel>, message
-- « Ungültiger Antrag in state:antraege — Regel <regel>: … (Antrag <id>). Nichts
-- wurde gespeichert. »
--
-- MÉCANISME : garde SŒUR neuve, aucune greffe. Ne touche ni c15_e21_garde
-- (trg_17_c15_e21_entscheiden), ni app_state_vorschuss_garde (20261111429100),
-- ni app_state_tausch_entscheiden_garde (20261111429840, autre clé :
-- state:sonstige_antraege), ni app_state_ma_tausch_garde. Elle ne juge que la
-- FORME ; les droits restent aux autres.
-- Déclencheur NEUF trg_17_app_state_antraege_form (BEFORE INSERT OR UPDATE, ligne,
-- WHEN key state:antraege / demo:state:antraege, sans table de transition) ; son
-- jumeau probe_* par dokumente_probe_wachen_angleichen().
-- Linéaire : jointures par id (hachage), sortie immédiate si la valeur n'a pas changé.
-- REJOUABLE : create or replace ; drop trigger if exists.
-- FICHE : docs/schalter/antraege-form-check.md (requête de comptage lecture seule)
-- Banc : src/__tests__/zero-e8-1111/e8-antraege-form-pglite.test.js
-- ROLLBACK : interrupteur AUS (immédiat) ; complet :
--   drop trigger if exists trg_17_app_state_antraege_form on public.app_state;
--   select public.dokumente_probe_wachen_angleichen();
--   drop function if exists public.app_state_antraege_form_garde(),
--     public.antraege_form_verstoesse(jsonb, jsonb), public.antraege_form_tag_ok(text),
--     public.antraege_form_check_an();
-- =============================================================================

create or replace function public.antraege_form_check_an()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((select c.value ->> 'antraege.form_check' = 'ein'
                     from public.app_config c where c.key = 'read_from'), false);
$$;
revoke all on function public.antraege_form_check_an() from public, anon, authenticated;

-- Un jour AAAA-MM-JJ que lib/dates.js#istTagesDatum accepte (année >= 100 :
-- new Date(j, …) lit 0..99 comme 1900+j). Sans cast : jamais d'erreur.
create or replace function public.antraege_form_tag_ok(p text)
returns boolean
language sql
immutable
set search_path = public, pg_temp
as $$
  select case
           when p is null or btrim(p) !~ '^[0-9]{4}-(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$' then false
           when substr(btrim(p), 1, 4)::int < 100 then false
           else substr(btrim(p), 9, 2)::int
                <= extract(day from (make_date(substr(btrim(p), 1, 4)::int, substr(btrim(p), 6, 2)::int, 1)
                                     + interval '1 month - 1 day'))::int
         end;
$$;
revoke all on function public.antraege_form_tag_ok(text) from public, anon, authenticated;

-- Les infractions NEUVES de p_neu par rapport à p_alt (voir l'en-tête). Pure.
-- p_alt = '[]' : juge tout (c'est la requête de comptage de la fiche).
create or replace function public.antraege_form_verstoesse(p_neu jsonb, p_alt jsonb)
returns table (regel text, eintrag_id text, wert text)
language sql
immutable
set search_path = public, pg_temp
as $$
  with
  alt_alle as (
    select x e, coalesce(case when jsonb_typeof(x) = 'object' then x ->> 'id' end, '') k
      from jsonb_array_elements(case when jsonb_typeof(p_alt) = 'array' then p_alt else '[]'::jsonb end) x
  ),
  alt as (
    select distinct on (k) k id, e from alt_alle where k <> '' order by k
  ),
  neu as (
    select x e, o ord, coalesce(case when jsonb_typeof(x) = 'object' then x ->> 'id' end, '') k
      from jsonb_array_elements(case when jsonb_typeof(p_neu) = 'array' then p_neu else '[]'::jsonb end)
           with ordinality t(x, o)
  ),
  -- changées ou neuves : aucune entrée ancienne identique (même clé, même contenu)
  g as (
    select n.e, n.ord, n.k, a.e a
      from neu n left join alt a on a.id = n.k and n.k <> ''
     where not exists (select 1 from alt_alle y where y.k = n.k and y.e = n.e)
  ),
  ob as (select * from g where jsonb_typeof(e) = 'object'),
  v as (
    select 'liste'::text regel, ''::text eintrag_id, left(p_neu::text, 60) wert, 0::bigint ord
     where jsonb_typeof(p_neu) is distinct from 'array'
    union all
    select 'eintrag_objekt', '#' || ord, left(e::text, 60), ord from g where jsonb_typeof(e) <> 'object'
    union all
    select 'id_pflicht', '#' || ord, coalesce(e ->> 'id', ''), ord from ob
     where a is null and (jsonb_typeof(e -> 'id') is null
                          or jsonb_typeof(e -> 'id') not in ('string', 'number')
                          or btrim(e ->> 'id') = '')
    union all
    select 'id_eindeutig', n.k, n.k, min(n.ord) from neu n
     where n.k <> ''
     group by n.k
    having count(*) > 1
       and count(*) > (select count(*) from alt_alle y where y.k = n.k)
    union all
    select 'name_pflicht', k, coalesce(e ->> 'name', ''), ord from ob
     where (a is null or (a -> 'name') is distinct from (e -> 'name'))
       and (jsonb_typeof(e -> 'name') is distinct from 'string' or btrim(e ->> 'name') = '')
    union all
    select 'typ_bekannt', k, coalesce(e ->> 'typ', ''), ord from ob
     where (a is null or (a -> 'typ') is distinct from (e -> 'typ'))
       and coalesce(e ->> 'typ', '') not in ('urlaub', 'krank', 'gespraech', 'sonstige', 'sonst', 'tausch', 'vorschuss')
    union all
    select 'status_bekannt', k, coalesce(e ->> 'status', ''), ord from ob
     where (a is null or (a -> 'status') is distinct from (e -> 'status'))
       and coalesce(e ->> 'status', '') not in ('eingereicht', 'in_pruefung', 'pruefung', 'beantragt', 'kollege',
             'rueckfrage', 'genehmigt', 'abgelehnt', 'storniert', 'abgezogen', 'umgesetzt', 'entfallen', 'zurueckgezogen')
    union all
    select 'von_datum', k, coalesce(e ->> 'von', ''), ord from ob
     where e ->> 'typ' in ('urlaub', 'krank')
       and (a is null or (a -> 'typ') is distinct from (e -> 'typ') or (a -> 'von') is distinct from (e -> 'von'))
       and not public.antraege_form_tag_ok(e ->> 'von')
    union all
    select 'bis_datum', k, coalesce(e ->> 'bis', ''), ord from ob
     where e ->> 'typ' in ('urlaub', 'krank')
       and (a is null or (a -> 'typ') is distinct from (e -> 'typ') or (a -> 'bis') is distinct from (e -> 'bis'))
       and coalesce(btrim(e ->> 'bis'), '') <> ''
       and not public.antraege_form_tag_ok(e ->> 'bis')
    union all
    select 'bis_vor_von', k, (e ->> 'von') || ' > ' || (e ->> 'bis'), ord from ob
     where e ->> 'typ' in ('urlaub', 'krank')
       and (a is null or (a -> 'typ') is distinct from (e -> 'typ') or (a -> 'von') is distinct from (e -> 'von')
            or (a -> 'bis') is distinct from (e -> 'bis'))
       and public.antraege_form_tag_ok(e ->> 'von') and public.antraege_form_tag_ok(e ->> 'bis')
       and btrim(e ->> 'bis') < btrim(e ->> 'von')
  )
  select regel, eintrag_id, wert from v order by ord, regel;
$$;
revoke all on function public.antraege_form_verstoesse(jsonb, jsonb) from public, anon, authenticated;

create or replace function public.app_state_antraege_form_garde()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_claims text;
  v_alt    jsonb;
  v_neu    jsonb;
  r        record;
begin
  if not public.antraege_form_check_an() then return new; end if;   -- AUS : comme aujourd'hui
  v_claims := coalesce(current_setting('request.jwt.claims', true), '');
  begin
    if v_claims = '' or coalesce(v_claims::jsonb ->> 'role', '') = 'service_role' then return new; end if;
  exception when others then return new;   -- claims illisibles : les autres gardes en jugent
  end;
  if coalesce(current_setting('josan.intern', true), '') = 'on' then return new; end if;
  if public.app_state_grundschluessel(new.key) is distinct from 'state:antraege' then return new; end if;
  begin
    v_neu := new.value::jsonb;
    v_alt := case when tg_op = 'UPDATE' then old.value::jsonb
                  else (select s.value::jsonb from public.app_state s where s.key = new.key) end;
  exception when others then return new;   -- illisible : les autres gardes en jugent
  end;
  if v_neu is null or v_neu = v_alt then return new; end if;
  if jsonb_typeof(v_alt) is distinct from 'array' then v_alt := '[]'::jsonb; end if;
  select * into r from public.antraege_form_verstoesse(v_neu, v_alt) limit 1;
  if found then
    raise exception 'Ungültiger Antrag in state:antraege — Regel %: % (Antrag %). Nichts wurde gespeichert.',
      r.regel,
      case r.regel
        when 'liste'          then 'der Wert ist keine Liste'
        when 'eintrag_objekt' then 'der Eintrag ist kein Objekt'
        when 'id_pflicht'     then 'die Kennung (id) fehlt'
        when 'id_eindeutig'   then 'die Kennung (id) ist doppelt vergeben'
        when 'name_pflicht'   then 'der Name fehlt'
        when 'typ_bekannt'    then format('unbekannter Typ „%s“', r.wert)
        when 'status_bekannt' then format('unbekannter Status „%s“', r.wert)
        when 'von_datum'      then format('Von-Datum fehlt oder ist kein gültiges Datum („%s“)', r.wert)
        when 'bis_datum'      then format('Bis-Datum ist kein gültiges Datum („%s“)', r.wert)
        when 'bis_vor_von'    then format('Bis-Datum liegt vor Von-Datum (%s)', r.wert)
        else r.wert
      end,
      coalesce(nullif(r.eintrag_id, ''), '—')
      using errcode = '23514', constraint = 'antraege_form_' || r.regel;
  end if;
  return new;
end;
$$;
revoke all on function public.app_state_antraege_form_garde() from public, anon, authenticated;

drop trigger if exists trg_17_app_state_antraege_form on public.app_state;
create trigger trg_17_app_state_antraege_form
  before insert or update on public.app_state
  for each row when (new.key in ('state:antraege', 'demo:state:antraege'))
  execute function public.app_state_antraege_form_garde();

-- Sonde : jeder BEFORE-INSERT/UPDATE-Wächter von app_state hat seinen Zwilling auf
-- dokumente_wache_probe (dokumente_probe_paritaet) — Muster 20261111429840.
do $probe$
begin
  if to_regprocedure('public.dokumente_probe_wachen_angleichen()') is not null then
    perform public.dokumente_probe_wachen_angleichen();
  end if;
end
$probe$;
