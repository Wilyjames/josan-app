-- =============================================================================
-- 20261214161000_hotfix_lexoffice_vorschau.sql — AUTO-GELD (14.12.2026), HOTFIX, ordre de la propriétaire :
--  « l'envoi à Lexoffice n'est pas parfait. Où sont les détails ? … On doit pouvoir TOUT paramétrer avant l'envoi. »
-- SOUS LA CLÉ SERVEUR read_from["hotfix:lexoffice_vorschau_1214"] (absente = AUS), avec la clé kraftstoff:lexoffice_1201.
-- AUS : rien d'existant n'est redéfini ; la colonne neuve reste vide ; les deux fonctions neuves rendent 55000 / '{}'.
--
-- CE QUE POSE CE FICHIER (ADDITIF) :
--   ① colonne kraftstoff_lexoffice_belege.vorschau jsonb (null = rien réglé) : les surcharges réglées dans la feuille
--      « Vor dem Senden prüfen » — clés permises : datum, leistung_datum (AAAA-MM-JJ), mwst_satz (0, 7, 19),
--      steuer (montant de TVA, 2 décimales), bemerkung (1–250 caractères, une ligne). Lieferant (contactName) et Brutto
--      restent les colonnes d'hier (bezeichnung, betrag_manuell), écrites par kraftstoff_lexoffice_freigeben.
--   ② kraftstoff_lexoffice_vorschau_an() — les deux clés (definer, à personne).
--   ③ kraftstoff_lexoffice_vorschau_senden(beleg, teil, bezeichnung, betrag, werte) — authenticated : la garde de la
--      Freigabe (kraftstoff_lexoffice_tor : clé 1201, compte, kraftstoff.bearbeiten ou sonder.vollzugriff → 55000 / 42501 /
--      22023), unité « wartet_freigabe » seule (55000) ; valeurs jugées (22023) ; la surcharge et la TRACE (journal
--      d'hier `aenderungen` : feld « vorschau.<clé> », vorher, nachher, von, am) écrites, puis kraftstoff_lexoffice_freigeben
--      (Lieferant, Brutto) dans la MÊME transaction : ce qui a été réglé part tel quel, ou rien.
--   ④ kraftstoff_lexoffice_vorschau_werte(ids[]) — service_role : { "<id>": vorschau } pour la fonction de bord (le
--      payload). holen n'est PAS redéfini.
--   ⑤ table kraftstoff_lexoffice_kategorien (cache des catégories d'achat LUES chez Lexoffice, GET /v1/posting-categories,
--      par la fonction de bord une fois par jour ; jamais un id inventé ; aucun DELETE : une catégorie absente du dernier
--      relevé garde sa date et n'est plus proposée) ; kraftstoff_lexoffice_kategorien_melden(liste) et
--      kraftstoff_lexoffice_kategorien_alter() — service_role. Lecture : Kraftstoff-Manager, GF, Admin (RLS).
-- ORDRE D'ALLUMAGE : la fonction de bord lexoffice-tankbeleg (kern.js qui lit vorschau) DÉPLOYÉE AVANT d'allumer la clé.
-- PAIE : aucun lien (ni Kraftstoff-Konto, ni Lohnabzug). Aucun DELETE.
-- Bancs : src/__tests__/hotfix-lexoffice-vorschau-1214/ ; fiche docs/schalter/hotfix-lexoffice-vorschau-1214.md
-- Inverse : supabase/rollback/20261214161000_hotfix_lexoffice_vorschau_inverse.sql (fonctions retirées, colonne gardée).
-- Rejouable.
-- =============================================================================

-- ① ---------------------------------------------------------------------------------
alter table public.kraftstoff_lexoffice_belege add column if not exists vorschau jsonb;
do $$ begin
  alter table public.kraftstoff_lexoffice_belege add constraint kraftstoff_lexoffice_belege_vorschau_form
    check (vorschau is null or jsonb_typeof(vorschau) = 'object');
exception when duplicate_object then null; end $$;

-- ② ---------------------------------------------------------------------------------
create or replace function public.kraftstoff_lexoffice_vorschau_an()
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  return public.kraftstoff_lexoffice_an()
     and coalesce((select value->>'hotfix:lexoffice_vorschau_1214' from public.app_config where key = 'read_from'), '') = 'an';
end;
$$;
revoke all on function public.kraftstoff_lexoffice_vorschau_an() from public, anon, authenticated, service_role;

-- ⑤ (table avant les fonctions qui la lisent) -------------------------------------------------------------------
create table if not exists public.kraftstoff_lexoffice_kategorien (
  id          text primary key check (id ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'),
  name        text not null check (char_length(name) between 1 and 120),
  gruppe      text check (gruppe is null or char_length(gruppe) <= 120),
  gelesen_am  timestamptz not null default now()
);
alter table public.kraftstoff_lexoffice_kategorien enable row level security;
revoke all on table public.kraftstoff_lexoffice_kategorien from public, anon, authenticated;
grant select on table public.kraftstoff_lexoffice_kategorien to authenticated;
drop policy if exists kraftstoff_lexoffice_kategorien_lesen on public.kraftstoff_lexoffice_kategorien;
create policy kraftstoff_lexoffice_kategorien_lesen on public.kraftstoff_lexoffice_kategorien for select to authenticated
  using ((select public.authorize('kraftstoff.bearbeiten') as w) or (select public.authorize('sonder.vollzugriff') as w));
comment on table public.kraftstoff_lexoffice_kategorien is
  'AUTO-GELD (14.12.2026) HOTFIX : aus Lexoffice gelesene Ausgaben-Kategorien (GET /v1/posting-categories), nie erfunden, nie gelöscht.';
do $kl$
begin
  if to_regclass('public.tabellen_klassen') is not null then
    insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
      ('kraftstoff_lexoffice_kategorien', 'betrieb', 'AUTO-GELD (14.12) HOTFIX : Zwischenspeicher der aus Lexoffice gelesenen Ausgaben-Kategorien, nie erfunden, nie gelöscht.', null, 0)
    on conflict (tabelle) do nothing;
  end if;
end
$kl$;

create or replace function public.kraftstoff_lexoffice_kategorien_melden(p_liste jsonb)
returns int
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_n int := 0;
  e jsonb;
begin
  if not public.kraftstoff_lexoffice_vorschau_an() or jsonb_typeof(p_liste) <> 'array' then
    return 0;
  end if;
  for e in select x from jsonb_array_elements(p_liste) x limit 500 loop
    continue when coalesce(jsonb_typeof(e -> 'id'), '') <> 'string' or coalesce(jsonb_typeof(e -> 'name'), '') <> 'string'
      or (e ->> 'id') !~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
      or char_length(btrim(e ->> 'name')) not between 1 and 120;
    insert into public.kraftstoff_lexoffice_kategorien as c (id, name, gruppe, gelesen_am)
    values (e ->> 'id', btrim(e ->> 'name'), nullif(left(btrim(coalesce(e ->> 'gruppe', '')), 120), ''), now())
    on conflict (id) do update set name = excluded.name, gruppe = excluded.gruppe, gelesen_am = excluded.gelesen_am;
    v_n := v_n + 1;
  end loop;
  return v_n;
end;
$$;
revoke all on function public.kraftstoff_lexoffice_kategorien_melden(jsonb) from public, anon, authenticated;
grant execute on function public.kraftstoff_lexoffice_kategorien_melden(jsonb) to service_role;

-- heures depuis le dernier relevé (null = jamais) — la fonction de bord relit une fois par jour
create or replace function public.kraftstoff_lexoffice_kategorien_alter()
returns numeric
language sql
stable
security definer
set search_path = ''
as $$
  select round((extract(epoch from (now() - max(c.gelesen_am))) / 3600)::numeric, 2) from public.kraftstoff_lexoffice_kategorien c;
$$;
revoke all on function public.kraftstoff_lexoffice_kategorien_alter() from public, anon, authenticated;
grant execute on function public.kraftstoff_lexoffice_kategorien_alter() to service_role;

-- ③ ---------------------------------------------------------------------------------
create or replace function public.kraftstoff_lexoffice_vorschau_senden(p_beleg_id text, p_teil_id text default null,
  p_bezeichnung text default null, p_betrag numeric default null, p_werte jsonb default '{}'::jsonb)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_id bigint;
  r public.kraftstoff_lexoffice_belege;
  w jsonb := coalesce(p_werte, '{}'::jsonb);
  k text;
  v_alt jsonb;
  v_neu jsonb := '{}'::jsonb;
  v_log jsonb := '[]'::jsonb;
  v_brutto numeric;
  v_satz numeric;
  v_steuer numeric;
  v_txt text;
  v_tag date;
begin
  if not public.kraftstoff_lexoffice_vorschau_an() then
    raise exception using errcode = '55000', message = 'Die Vorschau vor dem Senden ist nicht eingeschaltet';
  end if;
  v_id := public.kraftstoff_lexoffice_tor(p_beleg_id, p_teil_id);
  select * into r from public.kraftstoff_lexoffice_belege b where b.id = v_id for update;
  if r.status <> 'wartet_freigabe' or r.zurueckgezogen_am is not null then
    raise exception using errcode = '55000', message = 'Nicht mehr änderbar — dieser Tankbeleg wartet nicht mehr auf die Freigabe';
  end if;
  if jsonb_typeof(w) <> 'object' then
    raise exception using errcode = '22023', message = 'Werte: ein Objekt';
  end if;
  for k in select jsonb_object_keys(w) loop
    if k not in ('datum', 'leistung_datum', 'faellig', 'mwst_satz', 'steuer', 'bemerkung', 'kategorie_id') then
      raise exception using errcode = '22023', message = 'Unbekanntes Feld: ' || left(k, 40);
    end if;
  end loop;
  -- dates : AAAA-MM-JJ, une vraie date, à moins d'un an du Belegdatum
  foreach k in array array['datum', 'leistung_datum', 'faellig'] loop
    if w ? k and jsonb_typeof(w -> k) <> 'null' then
      v_txt := w ->> k;
      v_tag := null;
      if jsonb_typeof(w -> k) = 'string' and v_txt ~ '^\d{4}-\d{2}-\d{2}$' then
        begin
          v_tag := v_txt::date;
        exception when others then v_tag := null;
        end;
      end if;
      if v_tag is null or to_char(v_tag, 'YYYY-MM-DD') <> v_txt or abs(v_tag - r.beleg_datum) > 366 then
        raise exception using errcode = '22023', message = case k when 'datum' then 'Belegdatum' when 'faellig' then 'Fälligkeit' else 'Leistungsdatum' end
          || ': ein gültiges Datum (höchstens ein Jahr vom Beleg entfernt)';
      end if;
      if not (k = 'datum' and v_tag = r.beleg_datum) then
        v_neu := v_neu || jsonb_build_object(k, v_txt);
      end if;
    end if;
  end loop;
  v_brutto := coalesce(p_betrag, r.betrag_manuell, r.betrag_aktuell);
  if w ? 'mwst_satz' and jsonb_typeof(w -> 'mwst_satz') <> 'null' then
    if jsonb_typeof(w -> 'mwst_satz') <> 'number' or (w ->> 'mwst_satz')::numeric not in (0, 7, 19) then
      raise exception using errcode = '22023', message = 'MwSt-Satz: 0, 7 oder 19 %';
    end if;
    v_satz := (w ->> 'mwst_satz')::numeric;
    if v_satz <> 19 then v_neu := v_neu || jsonb_build_object('mwst_satz', v_satz::int); end if;
  end if;
  v_satz := coalesce(v_satz, 19);
  if w ? 'steuer' and jsonb_typeof(w -> 'steuer') <> 'null' then
    if jsonb_typeof(w -> 'steuer') <> 'number' then
      raise exception using errcode = '22023', message = 'MwSt-Betrag: eine Zahl';
    end if;
    v_steuer := (w ->> 'steuer')::numeric;
    if v_steuer < 0 or v_steuer <> round(v_steuer, 2) or v_brutto is null or v_steuer >= v_brutto
       or (v_satz = 0 and v_steuer <> 0) then
      raise exception using errcode = '22023', message = 'MwSt-Betrag: mindestens 0, kleiner als der Bruttobetrag, höchstens 2 Nachkommastellen (bei 0 % genau 0)';
    end if;
    -- le montant calculé du taux n'est pas une surcharge : seul un écart est gardé
    if v_brutto is null or v_steuer <> round(v_brutto * v_satz / (100 + v_satz), 2) then
      v_neu := v_neu || jsonb_build_object('steuer', v_steuer);
    end if;
  end if;
  if w ? 'bemerkung' and jsonb_typeof(w -> 'bemerkung') <> 'null' then
    v_txt := btrim(w ->> 'bemerkung');
    if jsonb_typeof(w -> 'bemerkung') <> 'string' or char_length(v_txt) not between 1 and 250 or v_txt ~ '[\r\n\t]' then
      raise exception using errcode = '22023', message = 'Bemerkung: 1 bis 250 Zeichen, eine Zeile';
    end if;
    if v_txt <> 'Tankbeleg ' || r.voucher_nummer then
      v_neu := v_neu || jsonb_build_object('bemerkung', v_txt);
    end if;
  end if;
  if w ? 'kategorie_id' and jsonb_typeof(w -> 'kategorie_id') <> 'null' then
    v_txt := w ->> 'kategorie_id';
    if jsonb_typeof(w -> 'kategorie_id') <> 'string' or not exists (
         select 1 from public.kraftstoff_lexoffice_kategorien c
          where c.id = v_txt and c.gelesen_am >= (select max(x.gelesen_am) from public.kraftstoff_lexoffice_kategorien x) - interval '1 hour') then
      raise exception using errcode = '22023', message = 'Kategorie: nur eine aus Lexoffice gelesene Kategorie';
    end if;
    v_neu := v_neu || jsonb_build_object('kategorie_id', v_txt);
  end if;
  v_alt := coalesce(r.vorschau, '{}'::jsonb);
  for k in select x from unnest(array['datum', 'leistung_datum', 'faellig', 'mwst_satz', 'steuer', 'bemerkung', 'kategorie_id']) x loop
    if (v_alt -> k) is distinct from (v_neu -> k) then
      v_log := v_log || jsonb_build_object('feld', 'vorschau.' || k, 'vorher', v_alt -> k, 'nachher', v_neu -> k,
                                           'von', auth.uid(), 'am', now());
    end if;
  end loop;
  if jsonb_array_length(v_log) > 0 then
    update public.kraftstoff_lexoffice_belege
       set vorschau = case when v_neu = '{}'::jsonb then null else v_neu end,
           aenderungen = aenderungen || v_log, aktualisiert_am = now()
     where id = v_id;
  end if;
  return public.kraftstoff_lexoffice_freigeben(p_beleg_id, p_teil_id, p_bezeichnung, p_betrag)
         || jsonb_build_object('vorschau', case when v_neu = '{}'::jsonb then null else v_neu end);
end;
$$;
revoke all on function public.kraftstoff_lexoffice_vorschau_senden(text, text, text, numeric, jsonb) from public, anon, service_role;
grant execute on function public.kraftstoff_lexoffice_vorschau_senden(text, text, text, numeric, jsonb) to authenticated;

-- ④ ---------------------------------------------------------------------------------
create or replace function public.kraftstoff_lexoffice_vorschau_werte(p_ids bigint[])
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.kraftstoff_lexoffice_vorschau_an() then
    return '{}'::jsonb;
  end if;
  return coalesce((select jsonb_object_agg(b.id::text, b.vorschau) from public.kraftstoff_lexoffice_belege b
                    where b.id = any(coalesce(p_ids, '{}'::bigint[])) and b.vorschau is not null), '{}'::jsonb);
end;
$$;
revoke all on function public.kraftstoff_lexoffice_vorschau_werte(bigint[]) from public, anon, authenticated;
grant execute on function public.kraftstoff_lexoffice_vorschau_werte(bigint[]) to service_role;
