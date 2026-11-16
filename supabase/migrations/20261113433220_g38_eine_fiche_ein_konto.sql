-- 20261113433220 · C2 une fiche, un compte · RENUMÉROTÉE par A.mig (14.11.2026, train 41, décision M4 Q1) : ex-20261111429880 (source @aa0d06acb9, corps md5 33bcf685).
-- Corps TEL QUEL ci-dessous, seul cet en-tête est ajouté. Le numéro ancien n'a jamais été posé.
-- =============================================================================
-- G38 (GESAMT-K4, 11.11.2026) — UNE FICHE, UN COMPTE : le second compte d'une
-- fiche ne lit plus la paie de la fiche. DERRIÈRE INTERRUPTEUR (AUS par défaut).
--
-- INTERRUPTEUR : app_config read_from["konto.eine_fiche_ein_konto"] = 'ein'.
-- Absent (AUS) = mot pour mot comme avant cette migration.
--
-- MESURE (banc src/__tests__/zero-g38-1111, chaîne de migrations complète) :
--   · l'edge admin-accounts refuse déjà un 2e compte sur une fiche OUVERTE
--     (invite : A5 ① 06.11 ; kontoUmhaengen : D9 04.11), y compris quand le
--     compte ouvert est désactivé. Restent permis : même adresse, comptes
--     jamais ouverts (remplacés par `ersetzt`). Mais deux invitations
--     simultanées passent toutes deux la vérification, et toute écriture hors
--     edge (service_role, reprise, script) n'a aucune garde : C12
--     (20261031123800) est à l'arrêt et ne juge que le texte mitarbeiter_id,
--     ni l'uuid ni la réactivation (setActive).
--   · en base, le second compte ne reçoit jamais mitarbeiter_uuid
--     (profil_mitarbeiter_ziel) : lohn_abrechnungen et meine_lohnabrechnungen()
--     restent fermés. MAIS app_state_eigene_ids() le résout par le TEXTE
--     mitarbeiter_id, et A5 ② (app_state_profil_akte_belegt) ne l'en empêche
--     que si l'autre compte est ACTIF. Compte d'origine désactivé → le second
--     compte EST le salarié : il lit le PDF de paie (file:* de state:lohn,
--     app_state_datei_urteil) et ses autres parts « à lui ».
--
-- CORRECTION, quand l'interrupteur est EIN :
--   ① trg_08_g38_eine_fiche_ein_konto (BEFORE INSERT OR UPDATE OF
--     mitarbeiter_id, mitarbeiter_uuid, aktiv sur public.profiles, après
--     trg_06 qui résout l'uuid) : refuse (23505) qu'un compte ACTIF se lie à
--     une fiche — par uuid, par ma_von_source ou par le même texte — déjà
--     tenue par un autre compte ACTIF ET OUVERT (auth : e-mail confirmé ou
--     déjà connecté). Les comptes jamais ouverts ne comptent pas : c'est le
--     remplacement d'une adresse mal tapée (invite → `ersetzt`, r33).
--     Juge aussi la réactivation (aktiv false → true).
--   ② greffe dans app_state_profil_akte_belegt : un compte sans uuid ne
--     résout plus une fiche tenue par un autre compte, ACTIF OU NON. La paie
--     de la fiche suit le compte qui porte le lien.
--
-- Rien n'est effacé, aucune ligne existante n'est modifiée. Les doublons
-- existants restent : la requête de comptage (docs/schalter/
-- konto-eine-fiche-ein-konto.md) les chiffre AVANT d'allumer.
--
-- ROLLBACK :
--   update public.app_config set value = value - 'konto.eine_fiche_ein_konto' where key = 'read_from';
--   (immédiat ; la garde et la greffe redeviennent muettes)
--   puis, pour tout retirer : drop trigger if exists trg_08_g38_eine_fiche_ein_konto on public.profiles;
--   drop function if exists public.g38_eine_fiche_ein_konto_trg();
--   et reposer app_state_profil_akte_belegt de 20261107135000 (marque /* 20261111429880 */ à retirer).
-- Idempotente.
-- =============================================================================

-- ─── l'interrupteur ──────────────────────────────────────────────────────────
create or replace function public.g38_eine_fiche_ein_konto_ein()
returns boolean
language sql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
  select coalesce((select c.value ->> 'konto.eine_fiche_ein_konto' from public.app_config c
                    where c.key = 'read_from'), '') = 'ein'
$$;
revoke all on function public.g38_eine_fiche_ein_konto_ein() from public, anon, authenticated;

-- ─── un compte « ouvert » : confirmé ou déjà connecté (règle de l'edge) ─────
-- to_jsonb(u) : auth.users des bancs locaux n'a pas ces colonnes ; sans elles,
-- ou sans ligne auth, le compte compte comme OUVERT (on ne relâche jamais).
create or replace function public.g38_konto_geoeffnet(p_id uuid)
returns boolean
language sql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
  select coalesce((select not (j ? 'email_confirmed_at')
                          or (j ->> 'email_confirmed_at') is not null
                          or (j ->> 'last_sign_in_at') is not null
                     from (select to_jsonb(u) as j from auth.users u where u.id = p_id) x), true)
$$;
revoke all on function public.g38_konto_geoeffnet(uuid) from public, anon, authenticated;

-- ─── ① la garde d'écriture ───────────────────────────────────────────────────
create or replace function public.g38_eine_fiche_ein_konto_trg()
returns trigger
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  v_ref   text;
  v_akte  uuid;
  v_halter uuid;
begin
  if not public.g38_eine_fiche_ein_konto_ein() then
    return new;                                   -- AUS : muet
  end if;
  if not coalesce(new.aktiv, true) then
    return new;                                   -- un compte inactif ne lit rien de « à lui »
  end if;
  v_ref := nullif(btrim(coalesce(new.mitarbeiter_id, '')), '');
  if v_ref is null and new.mitarbeiter_uuid is null then
    return new;                                   -- aucune fiche
  end if;
  if tg_op = 'UPDATE'
     and new.mitarbeiter_id is not distinct from old.mitarbeiter_id
     and new.mitarbeiter_uuid is not distinct from old.mitarbeiter_uuid
     and coalesce(old.aktiv, true) then
    return new;                                   -- ni nouveau lien, ni réactivation
  end if;
  v_akte := coalesce(new.mitarbeiter_uuid, case when v_ref is not null then public.ma_von_source(v_ref) end);
  select o.id into v_halter
    from public.profiles o
   where o.id <> new.id
     and coalesce(o.aktiv, true)
     and ((v_akte is not null and (o.mitarbeiter_uuid = v_akte
                                   or (nullif(btrim(coalesce(o.mitarbeiter_id, '')), '') is not null
                                       and public.ma_von_source(btrim(o.mitarbeiter_id)) = v_akte)))
          or (v_ref is not null and btrim(o.mitarbeiter_id) = v_ref))
     and public.g38_konto_geoeffnet(o.id)
   limit 1;
  if v_halter is not null then
    raise exception 'G38 : diese Personalakte hat bereits ein aktives Konto — erst jenes Konto lösen oder löschen.'
      using errcode = '23505', hint = 'akte_hat_konto';
  end if;
  return new;
end;
$$;
revoke all on function public.g38_eine_fiche_ein_konto_trg() from public, anon, authenticated;

drop trigger if exists trg_08_g38_eine_fiche_ein_konto on public.profiles;
create trigger trg_08_g38_eine_fiche_ein_konto
  before insert or update of mitarbeiter_id, mitarbeiter_uuid, aktiv on public.profiles
  for each row execute function public.g38_eine_fiche_ein_konto_trg();

-- ─── ② la greffe de lecture (app_state_profil_akte_belegt, 20261107135000) ──
do $$
declare
  v_def  text;
  v_alt  constant text := 'on o.id <> p.id and coalesce(o.aktiv, true)';
  v_neu  constant text := 'on o.id <> p.id and (coalesce(o.aktiv, true) /* 20261111429880 G38 */ or public.g38_eine_fiche_ein_konto_ein())';
  v_n    int;
begin
  if to_regprocedure('public.app_state_profil_akte_belegt(uuid)') is null then
    raise notice '20261111429880 : app_state_profil_akte_belegt absente, greffe sautée';
    return;
  end if;
  v_def := pg_get_functiondef('public.app_state_profil_akte_belegt(uuid)'::regprocedure);
  if position('/* 20261111429880' in v_def) > 0 then
    return;                                       -- déjà greffée
  end if;
  v_n := (length(v_def) - length(replace(v_def, v_alt, ''))) / length(v_alt);
  if v_n <> 1 then
    raise exception '20261111429880 : motif de greffe trouvé % fois dans app_state_profil_akte_belegt (attendu 1)', v_n;
  end if;
  execute replace(v_def, v_alt, v_neu);
end $$;
revoke all on function public.app_state_profil_akte_belegt(uuid) from public, anon, authenticated;
