-- =============================================================================
-- 20261112420100 · SMART CH3 — LE LIVRE DES ORDRES ET LES « SPÄTER » SUR LE COMPTE
-- (PLAN-SMART-1112 §2 CH3 ; V5 §7.2 règle 5 « sans rien perdre »). Numéro PROVISOIRE,
-- à confirmer par A.mig (plage M2 420000–429999).
-- =============================================================================
-- CONSTAT : l'Auftragsbuch (josan:assistent:auftraege, src/lib/assistent/auftraege.js:32)
-- et les reports du Kompass (josan:smart:aufschuebe, src/lib/smart/aufschub.js:35) vivent
-- dans le localStorage de l'appareil. Changer de poste ou de téléphone = ordres perdus.
--
-- INTERRUPTEUR NEUF : app_config.read_from["smart.auftragsbuch_server"] = 'ein'.
-- Absent / toute autre valeur (AUS, défaut) : les deux portes refusent (42501) et le
-- client garde le localStorage, MOT POUR MOT comme aujourd'hui.
-- EIN : chaque compte range SES deux listes ; la même liste se relit depuis tout appareil
-- du même compte, jamais depuis un autre compte.
--
-- ① table public.smart_konto_ablage { profil, art, wert, stand, geaendert_am } :
--    UNE ligne par (compte, liste). RLS active, AUCUN droit direct (ni authenticated ni anon).
-- ② smart_konto_lesen(p_art) : MA liste ({ wert, stand }) ; jamais écrite → { wert: [], stand: 0 }.
-- ③ smart_konto_schreiben(p_art, p_wert, p_stand) : remplace MA liste si p_stand = stand
--    courant (sinon 40001 : un autre appareil a écrit entre-temps, le client relit et fusionne).
--    p_wert : tableau JSON d'objets, 200 entrées et 256 Kio au plus, sinon 22023.
-- Gardes : anon → aucun droit ; compte sans profil ou inactif → 42501 ; art inconnue → 22023.
-- Additive : aucune table existante, aucun droit existant, aucune donnée touchés. Jamais DELETE
-- (seule la clé étrangère suit un profil supprimé : ON DELETE CASCADE, remarque A.mig 08:00Z — donnée personnelle).
-- Idempotente.
-- ROLLBACK : retirer la clé (AUS) — le client retombe sur le localStorage de l'appareil.
-- Fiche : docs/schalter/smart-auftragsbuch-server.md
-- =============================================================================

create or replace function public.smart_auftragsbuch_server_an()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((select c.value ->> 'smart.auftragsbuch_server' from public.app_config c where c.key = 'read_from'), '') = 'ein'
$$;
revoke all on function public.smart_auftragsbuch_server_an() from public, anon;
grant execute on function public.smart_auftragsbuch_server_an() to authenticated, service_role;

create table if not exists public.smart_konto_ablage (
  profil       uuid        not null references public.profiles (id) on delete cascade,
  art          text        not null check (art in ('auftraege', 'aufschuebe')),
  wert         jsonb       not null default '[]'::jsonb check (jsonb_typeof(wert) = 'array'),
  stand        integer     not null default 0,
  geaendert_am timestamptz not null default now(),
  primary key (profil, art)
);
alter table public.smart_konto_ablage enable row level security;
revoke all on table public.smart_konto_ablage from public, anon, authenticated;
grant all on table public.smart_konto_ablage to service_role;

comment on table public.smart_konto_ablage is
  'SMART CH3 (12.11.2026) : le livre des ordres de l''assistant et les reports du Kompass, PAR COMPTE (une ligne par compte et par liste). Lu et écrit seulement par smart_konto_lesen / smart_konto_schreiben, derrière read_from[smart.auftragsbuch_server].';

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
  ('smart_konto_ablage', 'betrieb',
   'SMART CH3 (12.11.2026) : les ordres donnés à l''assistant et les « Später » du Kompass, rangés sur le compte au lieu de l''appareil. '
   'Réglage personnel du quotidien, sans effet sur la paie ni sur le plan.',
   null, 1)
on conflict (tabelle) do update set klasse = excluded.klasse, begruendung = excluded.begruendung,
  quelle_key = excluded.quelle_key, ordnung = excluded.ordnung, geaendert_am = now();

-- La garde commune : interrupteur EIN, compte connu et actif, art connue.
create or replace function public.smart_konto_garde(p_art text)
returns uuid
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
begin
  if not public.smart_auftragsbuch_server_an() then
    raise exception 'smart.auftragsbuch_server ist aus' using errcode = '42501';
  end if;
  if ich is null or not exists (select 1 from public.profiles p where p.id = ich and coalesce(p.aktiv, false)) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  if coalesce(p_art, '') not in ('auftraege', 'aufschuebe') then
    raise exception 'Unbekannte Liste' using errcode = '22023';
  end if;
  return ich;
end
$$;
revoke all on function public.smart_konto_garde(text) from public, anon, authenticated;

create or replace function public.smart_konto_lesen(p_art text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  ich uuid := public.smart_konto_garde(p_art);
begin
  return coalesce(
    (select jsonb_build_object('wert', a.wert, 'stand', a.stand) from public.smart_konto_ablage a where a.profil = ich and a.art = p_art),
    jsonb_build_object('wert', '[]'::jsonb, 'stand', 0));
end
$$;
revoke all on function public.smart_konto_lesen(text) from public, anon;
grant execute on function public.smart_konto_lesen(text) to authenticated;

create or replace function public.smart_konto_schreiben(p_art text, p_wert jsonb, p_stand integer)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := public.smart_konto_garde(p_art);
  jetzt integer;
begin
  if p_wert is null or jsonb_typeof(p_wert) <> 'array' or jsonb_array_length(p_wert) > 200
     or octet_length(p_wert::text) > 262144
     or exists (select 1 from jsonb_array_elements(p_wert) e where jsonb_typeof(e) <> 'object') then
    raise exception 'Ungültige Liste' using errcode = '22023';
  end if;
  insert into public.smart_konto_ablage (profil, art) values (ich, p_art) on conflict (profil, art) do nothing;
  select a.stand into jetzt from public.smart_konto_ablage a where a.profil = ich and a.art = p_art for update;
  if p_stand is distinct from jetzt then
    raise exception 'Stand veraltet' using errcode = '40001';
  end if;
  update public.smart_konto_ablage a set wert = p_wert, stand = jetzt + 1, geaendert_am = now()
   where a.profil = ich and a.art = p_art;
  return jsonb_build_object('stand', jetzt + 1);
end
$$;
revoke all on function public.smart_konto_schreiben(text, jsonb, integer) from public, anon;
grant execute on function public.smart_konto_schreiben(text, jsonb, integer) to authenticated;
