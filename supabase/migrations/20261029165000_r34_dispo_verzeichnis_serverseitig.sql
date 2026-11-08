-- ============================================================
--  20261029165000 · R3.4 — L'ANNUAIRE DISPO SE TIENT AU SERVEUR.
--
--  MESURÉ (rundgang lesend de la production 3.3, 27.10.2026) : 137 ×
--  `app_state_eigen_schreiben[state:dispoprofiles]` et des PATCH
--  state:dispoprofiles à l'OUVERTURE des vues. C'était l'auto-inscription du
--  client (App.jsx, `dispoEintragFaellig`) : un compte sans entrée s'inscrit
--  au montage — une écriture sans geste, répétée tant qu'elle échoue.
--
--  DÉCISION (coordination, 27.10.2026) : l'entrée naît au SERVEUR, dans la
--  transaction qui crée ou change le profil (invitation, setRole, setDroles).
--  Le client n'écrit plus rien à l'ouverture.
--   · insert d'un profil Dispo (role <> 'mitarbeiter', drole renseigné) →
--     `state:dispoprofiles[<email minuscule>]` = { email, drole } s'il manque ;
--   · update de drole → l'entrée existante prend le nouveau drole (les autres
--     champs — nom, téléphone, anniversaire — restent) ; absente, elle naît ;
--   · rien n'est jamais retiré (un compte désactivé garde sa fiche, comme avant).
--  Version de la clé +1 seulement quand l'annuaire change. Le miroir
--  `dispo_profile` suit par son propre trigger sur app_state.
--  Remplissage une fois, rejouable (« absent » seulement).
--
--  CE QUI NE CHANGE PAS : aucun droit, aucune policy, aucune forme de clé.
--  ROLLBACK : drop trigger if exists trg_96_dispo_verzeichnis on public.profiles;
--             drop function if exists public.dispo_verzeichnis_folgen();
-- ============================================================

create or replace function public.dispo_verzeichnis_folgen()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_em   text := lower(btrim(coalesce(new.email, '')));
  v_alt  jsonb;
  v_neu  jsonb;
begin
  if v_em = '' or coalesce(new.role, '') = 'mitarbeiter' or coalesce(btrim(new.drole), '') = '' then
    return null;
  end if;
  if tg_op = 'UPDATE' and old.drole is not distinct from new.drole and old.email is not distinct from new.email then
    return null;
  end if;
  insert into public.app_state (key, value, version) values ('state:dispoprofiles', '{}', 1)
  on conflict (key) do nothing;
  select case when value ~ '^\s*\{' then value::jsonb else null end into v_alt
    from public.app_state where key = 'state:dispoprofiles' for update;
  if v_alt is null then return null; end if;   -- forme inattendue : on ne touche pas
  if v_alt ? v_em then
    if tg_op = 'INSERT' or (v_alt -> v_em ->> 'drole') is not distinct from new.drole then return null; end if;
    v_neu := jsonb_set(v_alt, array[v_em], (v_alt -> v_em) || jsonb_build_object('drole', new.drole));
  else
    v_neu := v_alt || jsonb_build_object(v_em, jsonb_build_object('email', new.email, 'drole', new.drole));
  end if;
  update public.app_state
     set value = v_neu::text, version = coalesce(version, 0) + 1, updated_at = now()
   where key = 'state:dispoprofiles';
  return null;
end;
$$;
revoke all on function public.dispo_verzeichnis_folgen() from public, anon, authenticated;
comment on function public.dispo_verzeichnis_folgen() is
  'R3.4 : profils Dispo → state:dispoprofiles (entrée absente créée, drole suivi), dans la transaction du profil. Remplace l''auto-inscription du client à l''ouverture.';

drop trigger if exists trg_96_dispo_verzeichnis on public.profiles;
create trigger trg_96_dispo_verzeichnis
  after insert or update of drole, email on public.profiles
  for each row execute function public.dispo_verzeichnis_folgen();

-- Remplissage : les profils Dispo actifs sans entrée, une fois (rejouable).
do $$
declare
  v_alt jsonb;
  v_add jsonb;
begin
  insert into public.app_state (key, value, version) values ('state:dispoprofiles', '{}', 1)
  on conflict (key) do nothing;
  select case when value ~ '^\s*\{' then value::jsonb else null end into v_alt
    from public.app_state where key = 'state:dispoprofiles';
  if v_alt is null then return; end if;
  select coalesce(jsonb_object_agg(lower(btrim(p.email)), jsonb_build_object('email', p.email, 'drole', p.drole)), '{}'::jsonb)
    into v_add
    from public.profiles p
   where coalesce(p.aktiv, true)
     and coalesce(p.role, '') <> 'mitarbeiter'
     and coalesce(btrim(p.drole), '') <> ''
     and coalesce(btrim(p.email), '') <> ''
     and not (v_alt ? lower(btrim(p.email)));
  if v_add <> '{}'::jsonb then
    update public.app_state
       set value = (v_alt || v_add)::text, version = coalesce(version, 0) + 1, updated_at = now()
     where key = 'state:dispoprofiles';
  end if;
end $$;
