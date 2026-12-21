-- =============================================================================
-- M1.ba-02 · 12.11.2026 — S-CHANTIER dat-04 : TOUT PROFIL DISPO ÉCRASE OU VIDE LE
-- PORTRAIT D'AUTRUI (foto:<maId>, foto:d:<email>) — HINTER DEM SCHALTER
-- read_from["chantier:foto_eigen"] = "an", STANDARD AUS.
-- OUI de M2 (via M1, 14:44Z) ; droit confirmé techniquement par A.mig (…2n9c) :
--  foto:<maId> exige mitarbeiter.write ; foto:d:<email> au titulaire ou à sonder.vollzugriff.
-- =============================================================================
-- CONSTAT (banc dat-storage-bucket-pglite « CONSTAT : les 15 profils Dispo écrasent… ») :
--  app_state_schreibbar ouvre foto:* à tout profil Dispo, et kv_dateien_fremd_urteil ne
--  juge que file: — les 15 profils Dispo réécrivent ou vident le portrait d'un Mitarbeiter
--  et celui d'un autre compte Dispo, au KV (app_state) comme au bucket (storage.objects
--  « kv-dateien »). L'app n'écrit que le portrait du titulaire (ProfilMaquette.jsx:216/223,
--  legacy/App.jsx:17778/17786). Le Mitarbeiter, lui, est déjà tenu à SON portrait
--  (kv_dateien_ma_urteil, trg_15_app_state_ma_eigene).
-- QUOI :
--  ① chantier_foto_eigen_an() : read_from["chantier:foto_eigen"] = "an" (absent = AUS ;
--     rien n'est écrit dans app_config). Motif : chantier_spiegel_fest_an().
--  ② kv_dateien_foto_urteil(p_name) : vrai si la clé n'est pas foto:*, si AUS, hors session
--     client (pas de claims, service_role, auth.uid() nul), en session MA (sa règle propre
--     reste), ou avec sonder.vollzugriff. Sinon :
--       foto:d:<email> → seulement si <email> est l'email du compte (profiles.email, casse ignorée) ;
--       foto:<maId>    → authorize('mitarbeiter.write') (la fiche du Mitarbeiter).
--  ③ BUCKET : kv_dateien_schreibbar (20261107115100) reçoit UNE clause de plus,
--     « and public.kv_dateien_foto_urteil(p_name) ». Le corps en place est VÉRIFIÉ avant
--     (corps attendu de 20261107115100, à l'espace près) : s'il a changé, la migration
--     s'ARRÊTE (une version postérieure ne sera pas écrasée). Déjà posée : sautée.
--  ④ KV : déclencheur trg_15f_app_state_foto_eigen BEFORE INSERT OR UPDATE ON app_state,
--     WHEN la clé est foto:* ou demo:foto:* ; lève 42501 si le juge dit non.
-- DROITS : AUS ne change RIEN. EIN RETIRE aux profils Dispo l'écriture du portrait d'AUTRUI :
--  il reste à chacun SON portrait (foto:d:<son email>), à mitarbeiter.write (administrator,
--  geschaeftsfuehrung, teamleiter, verwaltung) les portraits des Mitarbeiter, et à
--  sonder.vollzugriff (administrator, geschaeftsfuehrung) tout. Lecture : inchangée.
-- c-eventlog ⑤ : +1 déclencheur sur app_state (BEFORE) — acte de registre au montage.
-- SONDE : dokumente_probe_wachen_angleichen() réalignée (déclencheurs BEFORE UPDATE de
--  app_state), comme 20261108250600.
-- SPERRE : create trigger = courte SHARE ROW EXCLUSIVE sur app_state. Aucune donnée.
-- REJOUABLE : create or replace ; drop trigger if exists + create trigger.
-- EINSCHALTEN / ZURÜCK : docs/schalter/chantier-foto-eigen.md
-- ROLLBACK : drop trigger if exists trg_15f_app_state_foto_eigen on public.app_state ;
--  kv_dateien_schreibbar avec le corps de 20261107115100 (sans la clause foto) ;
--  drop function if exists public.app_state_foto_eigen_trg(), public.kv_dateien_foto_urteil(text),
--  public.chantier_foto_eigen_an() ; select public.dokumente_probe_wachen_angleichen().
-- BANC : src/__tests__/m2-s-chantier/foto-eigen-pglite.test.js ; dat-04 ×2 retournés dans
--  dat-storage-bucket-pglite.test.js.
-- =============================================================================
create or replace function public.chantier_foto_eigen_an()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((select c.value ->> 'chantier:foto_eigen' = 'an'
                     from public.app_config c where c.key = 'read_from'), false);
$$;
revoke all on function public.chantier_foto_eigen_an() from public, anon;
grant execute on function public.chantier_foto_eigen_an() to authenticated, service_role;

create or replace function public.kv_dateien_foto_urteil(p_name text)
returns boolean
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_gk     text := coalesce(public.app_state_grundschluessel(p_name), '');
  v_claims text := coalesce(current_setting('request.jwt.claims', true), '');
begin
  if v_gk not like 'foto:%' then return true; end if;
  if not public.chantier_foto_eigen_an() then return true; end if;            -- AUS : aujourd'hui
  if v_claims = '' or coalesce(v_claims::jsonb ->> 'role', '') = 'service_role' or auth.uid() is null then
    return true;                                                               -- hors session client
  end if;
  if public.app_state_ma_sitzung() then return true; end if;                   -- la règle propre du MA
  if public.authorize('sonder.vollzugriff') then return true; end if;
  if v_gk like 'foto:d:%' then
    return lower(substr(v_gk, 8)) = lower(coalesce((select p.email from public.profiles p where p.id = auth.uid()), ''));
  end if;
  return public.authorize('mitarbeiter.write');
end;
$$;
revoke all on function public.kv_dateien_foto_urteil(text) from public, anon;
grant execute on function public.kv_dateien_foto_urteil(text) to authenticated, service_role;
comment on function public.kv_dateien_foto_urteil(text) is
  'S-CHANTIER dat-04 (ba-02, 12.11.2026) : sous read_from["chantier:foto_eigen"] = ''an'', foto:d:<email> au titulaire, foto:<maId> à mitarbeiter.write, tout à sonder.vollzugriff ; AUS = vrai.';

-- ③ le juge du bucket : une clause de plus, sur le corps VÉRIFIÉ de 20261107115100
do $bucket$
declare
  v_def  text;
  v_norm text;
  v_alt  constant text := 'select coalesce(p_name ~ ''^(demo:)?(file|foto):'', false) and public.app_state_schreibbar(p_name) and public.kv_dateien_ma_urteil(p_name) and public.kv_dateien_fremd_urteil(p_name);';
begin
  select pg_get_functiondef('public.kv_dateien_schreibbar(text)'::regprocedure) into v_def;
  if position('kv_dateien_foto_urteil' in v_def) > 0 then
    return;                                                    -- déjà posée : rejouable
  end if;
  v_norm := btrim(regexp_replace(substring(v_def from '\$function\$(.*)\$function\$'), '\s+', ' ', 'g'));
  if v_norm is distinct from v_alt then
    raise exception '418540 : kv_dateien_schreibbar n''a plus le corps de 20261107115100 — rien changé (corps lu : %)', v_norm;
  end if;
  execute $f$
    create or replace function public.kv_dateien_schreibbar(p_name text)
    returns boolean
    language sql
    stable
    security definer
    set search_path = public, pg_temp
    as $b$
      select coalesce(p_name ~ '^(demo:)?(file|foto):', false)
         and public.app_state_schreibbar(p_name)
         and public.kv_dateien_ma_urteil(p_name)
         and public.kv_dateien_fremd_urteil(p_name)
         and public.kv_dateien_foto_urteil(p_name);
    $b$
  $f$;
end
$bucket$;

-- ④ le KV : un déclencheur sur les clés foto:*
create or replace function public.app_state_foto_eigen_trg()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if not public.kv_dateien_foto_urteil(new.key) then
    raise exception 'Keine Berechtigung — ein fremdes Profilbild ändert nur, wer die Mitarbeiter-Akte schreibt (oder Vollzugriff hat).'
      using errcode = '42501', detail = new.key;
  end if;
  return new;
end;
$$;
revoke all on function public.app_state_foto_eigen_trg() from public, anon, authenticated;

drop trigger if exists trg_15f_app_state_foto_eigen on public.app_state;
create trigger trg_15f_app_state_foto_eigen
  before insert or update on public.app_state
  for each row when (new.key like 'foto:%' or new.key like 'demo:foto:%')
  execute function public.app_state_foto_eigen_trg();

-- La sonde (dokumente_wache_probe) recopie les déclencheurs BEFORE UPDATE de app_state :
-- réalignée ici, comme 20261108250600, pour que l'ordre de pose ne change rien.
do $probe$
begin
  if to_regprocedure('public.dokumente_probe_wachen_angleichen()') is not null then
    perform public.dokumente_probe_wachen_angleichen();
  end if;
end
$probe$;
