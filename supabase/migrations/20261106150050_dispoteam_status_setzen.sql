-- ============================================================
--  20261106150050 · DISPO-TEAM — LE STATUT : « SEULEMENT MON ENTRÉE », CÔTÉ SERVEUR.
--
--  Relecture P4 (M4) : le client posait son statut en réécrivant TOUT
--  state:dispoprofiles (setDispoProfiles). La règle « personne ne pose le
--  statut d'un autre » n'était vraie que dans le client.
--
--  WAS :
--   public.dispo_status_setzen(p_text text, p_emoji text default '', p_bis timestamptz default null)
--     · SECURITY DEFINER, search_path = '' ;
--     · l'appelant = auth.uid() : un compte de dispo_team_konten (rôle
--       disposition, actif), jamais un compte test (public.ist_testkonto,
--       20261106140000), jamais un Mitarbeiter → sinon refus ;
--     · écrit UNIQUEMENT `status` de l'entrée de l'appelant (clé = e-mail
--       minuscule) dans state:dispoprofiles, sous verrou de ligne ; texte
--       tronqué à 80, emoji à 16 ; texte ET emoji vides → statut retiré ;
--     · rien d'autre de l'entrée, aucune autre entrée ne bouge ; version + 1.
--  NICHT GEÄNDERT : la lecture de la clé, les policies, le trigger
--  dispo_verzeichnis_folgen.
--
--  Banc : src/__tests__/dispoteam-status-setzen-pglite.test.js (moi oui,
--  l'autre non, MA non, test non, désactivé non, 80).
--  Ordre de pose : 140000, 140100, 150050, 150100.
--  ROLLBACK : drop function public.dispo_status_setzen(text, text, timestamptz);
-- ============================================================

create or replace function public.dispo_status_setzen(p_text text, p_emoji text default '', p_bis timestamptz default null)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_mail text;
  v_wert jsonb;
  v_eintrag jsonb;
  v_status jsonb;
  v_text text := left(btrim(coalesce(p_text, '')), 80);
  v_emoji text := left(btrim(coalesce(p_emoji, '')), 16);
begin
  select lower(btrim(p.email)) into v_mail
    from public.profiles p
   where p.id = auth.uid() and p.role = 'disposition' and coalesce(p.aktiv, false)
     and coalesce(btrim(p.email), '') <> '' and not public.ist_testkonto(p.email);
  if v_mail is null then
    raise exception 'Nur ein aktives Konto der Disposition setzt seinen Status' using errcode = '42501';
  end if;

  insert into public.app_state (key, value, version) values ('state:dispoprofiles', '{}', 1)
    on conflict (key) do nothing;
  select coalesce(nullif(btrim(value), ''), '{}')::jsonb into v_wert
    from public.app_state where key = 'state:dispoprofiles' for update;
  if jsonb_typeof(v_wert) <> 'object' then v_wert := '{}'::jsonb; end if;

  v_eintrag := coalesce(v_wert -> v_mail, jsonb_build_object('email', v_mail, 'id', auth.uid()));
  if v_text = '' and v_emoji = '' then
    v_eintrag := v_eintrag - 'status';
    v_status := null;
  else
    v_status := jsonb_build_object('text', v_text, 'emoji', v_emoji,
      'bis', case when p_bis is null then null else to_jsonb(p_bis) end);
    v_eintrag := jsonb_set(v_eintrag, '{status}', v_status, true);
  end if;

  update public.app_state
     set value = jsonb_set(v_wert, array[v_mail], v_eintrag, true)::text, version = version + 1
   where key = 'state:dispoprofiles';
  return v_status;
end;
$$;
revoke execute on function public.dispo_status_setzen(text, text, timestamptz) from public, anon;
grant execute on function public.dispo_status_setzen(text, text, timestamptz) to authenticated, service_role;
comment on function public.dispo_status_setzen(text, text, timestamptz) is
  '06.11.2026 · Dispo-Team (relecture P4, M4) : pose le statut de l''appelant SEULEMENT dans state:dispoprofiles (80 car.), refusé aux comptes test, inactifs et Mitarbeiter.';
