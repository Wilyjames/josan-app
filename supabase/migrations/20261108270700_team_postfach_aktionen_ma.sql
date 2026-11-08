-- 08.11.2026 · LAUF 4 · B.ks2-r — lot komm-serveur-2 (A p9g3, pour KOMM-9) — 20261108270700 (DÉFINITIF).
--
-- Surcharges des RPC de 270100 qui prennent un profil : p_ma text au format « ma:<mitarbeiter_id> »,
-- la convention de team_anforderung_stellen p_an (un uuid de profil y est aussi accepté).
-- Le profil est résolu CÔTÉ SERVEUR, puis la fonction uuid EXISTANTE est appelée telle quelle :
-- mêmes gardes (bureau, Prüfer, quatre yeux, schulungen.write en OU), mêmes refus (42501, 22023), même rendu.
--
-- Aucun résolveur ma → uuid n'est exposé au client (il donnerait la carte des profils) :
-- team_postfach_ma_ref est réservé à service_role, comme team_postfach_ma.
-- Un ma inconnu ou mal formé n'est PAS refusé ici : la fonction uuid reçoit un profil qui n'existe pas,
-- et ses gardes parlent dans leur ordre (42501 pour qui n'a pas le droit, puis 22023 « Kein Mitarbeiter »).
-- Ainsi, qui n'a pas le droit n'apprend rien de l'existence d'un mitarbeiter_id.
-- p_ma null : null est transmis (MA : « moi », comme la fonction uuid).
--
-- 270100 et 270600 ne bougent pas. Rien de nouveau en lecture. SECURITY DEFINER, search_path '',
-- EXECUTE identique aux fonctions uuid (anon et public non ; authenticated et service_role oui).

create or replace function public.team_postfach_ma_ref(p_ma text)
returns uuid
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  r text := btrim(coalesce(p_ma, ''));
  wer uuid;
begin
  if p_ma is null then return null; end if;
  if r ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then
    wer := r::uuid;
  elsif r ~ '^ma:[A-Za-z0-9_.:-]{1,80}$' then
    select p.id into wer from public.profiles p
     where p.mitarbeiter_id = substr(r, 4) and public.team_postfach_ma(p.id)
     order by p.created_at, p.id limit 1;
  end if;
  -- inconnu ou mal formé : un profil qui n'existe pas (le nil uuid), jamais null (null voudrait dire « moi »)
  return coalesce(wer, '00000000-0000-0000-0000-000000000000'::uuid);
end $$;
revoke execute on function public.team_postfach_ma_ref(text) from public, anon, authenticated;
grant execute on function public.team_postfach_ma_ref(text) to service_role;

create or replace function public.team_checkin_protokoll(p_ma text, p_seit date default null)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select public.team_checkin_protokoll(public.team_postfach_ma_ref(p_ma), p_seit);
$$;
revoke execute on function public.team_checkin_protokoll(text, date) from public, anon;
grant execute on function public.team_checkin_protokoll(text, date) to authenticated, service_role;

create or replace function public.team_checkin_korrigieren(p_id text, p_ma text, p_ref text, p_feld text, p_neu timestamptz, p_grund text)
returns jsonb
language sql
volatile
security definer
set search_path = ''
as $$
  select public.team_checkin_korrigieren(p_id, public.team_postfach_ma_ref(p_ma), p_ref, p_feld, p_neu, p_grund);
$$;
revoke execute on function public.team_checkin_korrigieren(text, text, text, text, timestamptz, text) from public, anon;
grant execute on function public.team_checkin_korrigieren(text, text, text, text, timestamptz, text) to authenticated, service_role;

create or replace function public.team_abwesenheit_erfassen(p_id text, p_ma text, p_typ text, p_von date, p_bis date default null, p_notiz text default null)
returns jsonb
language sql
volatile
security definer
set search_path = ''
as $$
  select public.team_abwesenheit_erfassen(p_id, public.team_postfach_ma_ref(p_ma), p_typ, p_von, p_bis, p_notiz);
$$;
revoke execute on function public.team_abwesenheit_erfassen(text, text, text, date, date, text) from public, anon;
grant execute on function public.team_abwesenheit_erfassen(text, text, text, date, date, text) to authenticated, service_role;

create or replace function public.team_schulung_zuweisen(p_id text, p_ma text, p_thema text, p_datum date default null, p_notiz text default null)
returns jsonb
language sql
volatile
security definer
set search_path = ''
as $$
  select public.team_schulung_zuweisen(p_id, public.team_postfach_ma_ref(p_ma), p_thema, p_datum, p_notiz);
$$;
revoke execute on function public.team_schulung_zuweisen(text, text, text, date, text) from public, anon;
grant execute on function public.team_schulung_zuweisen(text, text, text, date, text) to authenticated, service_role;

create or replace function public.team_schulungen_lesen(p_ma text)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select public.team_schulungen_lesen(public.team_postfach_ma_ref(p_ma));
$$;
revoke execute on function public.team_schulungen_lesen(text) from public, anon;
grant execute on function public.team_schulungen_lesen(text) to authenticated, service_role;
