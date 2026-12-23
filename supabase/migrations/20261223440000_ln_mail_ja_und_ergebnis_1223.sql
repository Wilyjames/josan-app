-- =============================================================================
-- 20261223440000_ln_mail_ja_und_ergebnis_1223.sql — P5-MAIL-LN (23.12.2026).
-- Constat (production) : 12 passages « gelaufen », 0 e-mail. « gelaufen » = le Termin a été regardé, rien de plus.
-- ① ln_mail_einstellungen : bestaetigt_am / bestaetigt_von — LE OUI D'UNE PERSONNE. Tant qu'il manque, le tic n'envoie
--    rien tout seul (jugé par la fonction de bord ; sans ces colonnes elle n'envoie pas non plus). Aucun projet n'est
--    confirmé par ce fichier. Les droits d'écriture de cette table sont donnés PAR COLONNE (20261203001200) : ces
--    colonnes n'y sont pas, donc aucun compte ne peut les écrire directement.
--    bestaetigt_lns : le oui vaut pour ces seuls LN ; bestaetigt_weg : ce qui a fait tomber un oui.
-- ② ln_mail_bestaetigen(projet, personne, empreinte des réglages vus, LN vus ou null)  service seul : la fonction de bord a déjà vérifié le droit
--    sonder.ln_mail_senden et que la liste vue est encore la liste qui attend.
-- ③ ln_mail_uhr : ergebnis / ergebnis_am — ce que le dernier passage a donné (nombres et codes) ;
--    ln_mail_lauf_ergebnis(jsonb) service seul.
-- ④ Déclencheurs (RECETTE 23.12) : destinataires, expéditeur, Termin ou « aktiv » changés, au projet ou dans « Standard »,
--    → le oui tombe. Avant : le oui donné pour l'adresse A valait encore pour l'adresse B.
-- NE TOUCHE PAS : aucune donnée existante, aucun droit, aucune policy, aucune clé. REJOUABLE.
-- INVERSE : supabase/rollback/20261223440000_ln_mail_ja_und_ergebnis_1223_inverse.sql
-- =============================================================================
alter table public.ln_mail_einstellungen
  add column if not exists bestaetigt_am  timestamptz,
  add column if not exists bestaetigt_von uuid,
  add column if not exists bestaetigt_lns text[],   -- null = oui aussi pour les LN suivants ; liste = oui pour ces LN-là seulement
  add column if not exists bestaetigt_weg text[];   -- pourquoi un oui est tombé (an, cc, bcc, absender, termin, aktiv)
alter table public.ln_mail_uhr
  add column if not exists ergebnis    jsonb check (ergebnis is null or jsonb_typeof(ergebnis) = 'object'),
  add column if not exists ergebnis_am timestamptz;

-- Ce qu'un oui couvre pour UN projet : destinataires, expéditeur, Termin, actif. « Standard » compte là où l'envoi le lit
-- (An vide = les trois listes de Standard ; Zuständig / Vertretung vides ; chaque réglage de Termin non posé au projet).
create or replace function public.ln_mail_ja_stand(p jsonb, g jsonb)
returns jsonb
language sql
immutable
set search_path = ''
as $$
  with q as (
    select case when jsonb_array_length(coalesce(p -> 'an', '[]'::jsonb)) > 0 then p else coalesce(g, '{}'::jsonb) end as e,
           coalesce(g -> 'plan', '{}'::jsonb) || coalesce(p -> 'plan', '{}'::jsonb) as t)
  select jsonb_build_object(
    'an',  (select jsonb_agg(distinct lower(x) order by lower(x)) from jsonb_array_elements_text(coalesce(q.e -> 'an',  '[]'::jsonb)) x),
    'cc',  (select jsonb_agg(distinct lower(x) order by lower(x)) from jsonb_array_elements_text(coalesce(q.e -> 'cc',  '[]'::jsonb)) x),
    'bcc', (select jsonb_agg(distinct lower(x) order by lower(x)) from jsonb_array_elements_text(coalesce(q.e -> 'bcc', '[]'::jsonb)) x),
    'absender', jsonb_build_array(coalesce(p ->> 'zustaendig', g ->> 'zustaendig'), coalesce(p ->> 'vertretung', g ->> 'vertretung')),
    'termin', jsonb_build_array(coalesce(q.t ->> 'rhythmus', 'woechentlich'), coalesce(q.t ->> 'wochentag', '1'), coalesce(q.t ->> 'uhrzeit', '08:00'),
                coalesce(q.t ->> 'periode', 'vorwoche'), coalesce(q.t ->> 'pausiert', 'false'), coalesce(q.t ->> 'nachtrag', 'naechster_termin')),
    'aktiv', coalesce(p -> 'aktiv', 'false'::jsonb))
    from q
$$;
revoke all on function public.ln_mail_ja_stand(jsonb, jsonb) from public, anon, authenticated;
grant execute on function public.ln_mail_ja_stand(jsonb, jsonb) to service_role;

-- Les noms de ce qui a changé ('{}' = rien).
create or replace function public.ln_mail_ja_weg(alt jsonb, neu jsonb)
returns text[]
language sql
immutable
set search_path = ''
as $$
  select coalesce(array_agg(k order by k), '{}'::text[]) from jsonb_object_keys(neu) k where (alt -> k) is distinct from (neu -> k)
$$;
revoke all on function public.ln_mail_ja_weg(jsonb, jsonb) from public, anon, authenticated;

-- ④ LE OUI TOMBE dès qu'un de ces réglages change, quel que soit le chemin d'écriture (écran, SQL, autre session). Revenir à
--    l'ancienne valeur ne le rend pas : une personne confirme de nouveau. BEFORE, nommé pour passer avant l'historique.
create or replace function public.ln_mail_ja_entfaellt_projekt()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  g jsonb;
  w text[];
begin
  if new.projekt_key = '*' or (old.bestaetigt_am is null and old.bestaetigt_weg is null) then return new; end if;
  select to_jsonb(e) into g from public.ln_mail_einstellungen e where e.projekt_key = '*';
  w := public.ln_mail_ja_weg(public.ln_mail_ja_stand(to_jsonb(old), g), public.ln_mail_ja_stand(to_jsonb(new), g));
  if cardinality(w) > 0 then
    new.bestaetigt_am := null; new.bestaetigt_von := null; new.bestaetigt_lns := null;
    new.bestaetigt_weg := array(select distinct x from unnest(coalesce(old.bestaetigt_weg, '{}'::text[]) || w) x order by x);
  end if;
  return new;
end;
$$;
revoke all on function public.ln_mail_ja_entfaellt_projekt() from public, anon, authenticated;
drop trigger if exists trg_ln_mail_a_ja_projekt on public.ln_mail_einstellungen;
create trigger trg_ln_mail_a_ja_projekt before update on public.ln_mail_einstellungen
  for each row execute function public.ln_mail_ja_entfaellt_projekt();

create or replace function public.ln_mail_ja_entfaellt_standard()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  alt jsonb := case when tg_op = 'INSERT' then null else to_jsonb(old) end;
  neu jsonb := case when tg_op = 'DELETE' then null else to_jsonb(new) end;
begin
  if coalesce(neu, alt) ->> 'projekt_key' <> '*' then return null; end if;
  update public.ln_mail_einstellungen e
     set bestaetigt_am = null, bestaetigt_von = null, bestaetigt_lns = null,
         bestaetigt_weg = array(select distinct x from unnest(coalesce(e.bestaetigt_weg, '{}'::text[]) || a.w) x order by x)
    from (select p.projekt_key k, public.ln_mail_ja_weg(public.ln_mail_ja_stand(to_jsonb(p), alt), public.ln_mail_ja_stand(to_jsonb(p), neu)) w
            from public.ln_mail_einstellungen p where p.projekt_key <> '*' and (p.bestaetigt_am is not null or p.bestaetigt_weg is not null)) a
   where e.projekt_key = a.k and cardinality(a.w) > 0;
  return null;
end;
$$;
revoke all on function public.ln_mail_ja_entfaellt_standard() from public, anon, authenticated;
drop trigger if exists trg_ln_mail_a_ja_standard on public.ln_mail_einstellungen;
create trigger trg_ln_mail_a_ja_standard after insert or update or delete on public.ln_mail_einstellungen
  for each row execute function public.ln_mail_ja_entfaellt_standard();

-- L'empreinte de ces réglages, par projet : l'écran rend celle qu'il a montrée, le oui n'est écrit que si elle vaut encore.
create or replace function public.ln_mail_ja_staende()
returns table (projekt_key text, stand text)
language sql
stable
security definer
set search_path = ''
as $$
  select p.projekt_key, md5(public.ln_mail_ja_stand(to_jsonb(p), (select to_jsonb(g) from public.ln_mail_einstellungen g where g.projekt_key = '*'))::text)
    from public.ln_mail_einstellungen p where p.projekt_key <> '*'
$$;
revoke all on function public.ln_mail_ja_staende() from public, anon, authenticated;
grant execute on function public.ln_mail_ja_staende() to service_role;

-- p_lns : les LN vus (« id:version ») = oui pour eux seuls ; null = oui, aussi pour les suivants. Rend ok | stand | projekt.
create or replace function public.ln_mail_bestaetigen(p_projekt_key text, p_von uuid, p_stand text, p_lns text[])
returns text
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  g jsonb;
  p jsonb;
begin
  if not public.ln_mail_an() then
    raise exception 'ln_mail_aus' using errcode = '55000';
  end if;
  if p_von is null or p_stand is null or coalesce(p_projekt_key, '*') = '*' or (p_lns is not null and cardinality(p_lns) not between 1 and 1000) then
    raise exception 'form' using errcode = '22023';
  end if;
  -- « Standard » d'abord, comme son déclencheur : aucun réglage ne change entre la comparaison et l'écriture
  select to_jsonb(e) into g from public.ln_mail_einstellungen e where e.projekt_key = '*' for update;
  select to_jsonb(e) into p from public.ln_mail_einstellungen e where e.projekt_key = p_projekt_key and e.aktiv for update;
  if p is null then return 'projekt'; end if;
  if md5(public.ln_mail_ja_stand(p, g)::text) <> p_stand then return 'stand'; end if;
  update public.ln_mail_einstellungen e set bestaetigt_am = pg_catalog.now(), bestaetigt_von = p_von, bestaetigt_lns = p_lns, bestaetigt_weg = null
   where e.projekt_key = p_projekt_key;
  return 'ok';
end;
$$;
revoke all on function public.ln_mail_bestaetigen(text, uuid, text, text[]) from public, anon, authenticated;
grant execute on function public.ln_mail_bestaetigen(text, uuid, text, text[]) to service_role;

create or replace function public.ln_mail_lauf_ergebnis(p_ergebnis jsonb)
returns void
language sql
volatile
security definer
set search_path = ''
as $$
  update public.ln_mail_uhr set ergebnis = p_ergebnis, ergebnis_am = pg_catalog.now() where id = 1;
$$;
revoke all on function public.ln_mail_lauf_ergebnis(jsonb) from public, anon, authenticated;
grant execute on function public.ln_mail_lauf_ergebnis(jsonb) to service_role;
