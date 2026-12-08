-- =============================================================================
-- M3 konto-fix 1208 (B1) — RÉPARATION : LE COMPTE DE L'ADRESSE CORRIGÉE RETROUVE SA FICHE.
-- =============================================================================
-- CAUSE (admin-accounts `invite`, corrigée dans la même branche) : le profil du
-- compte neuf s'écrivait AVANT le retrait de l'ancien compte jamais ouvert
-- (`ersetzt`). trg_06_mitarbeiter_link (profil_mitarbeiter_ziel, 20261027001100)
-- voyait encore l'ancien compte sur la fiche et laissait mitarbeiter_uuid NULL ;
-- supprimer l'ancien profil ne relance rien. Le compte restait à jamais non
-- relié côté serveur (eigene_mitarbeiter_id() null, cloches ma:, paie, RPC).
--
-- CE QUE FAIT CETTE MIGRATION — UPDATE SEULEMENT, aucune suppression :
--   pour chaque profil role = 'mitarbeiter', mitarbeiter_uuid NULL, dont
--   mitarbeiter_id désigne une fiche vivante, pose
--   mitarbeiter_uuid := profil_mitarbeiter_ziel(id, mitarbeiter_id)
--   quand la règle rend une fiche — c.-à-d. AUCUN autre profil (actif ou non)
--   ne vise cette fiche. On ne devine jamais : deux comptes sur une fiche → rien.
--   La garde G38 (trg_08, si allumée) juge l'écriture comme toute autre.
-- TRACE : une ligne event_log (quelle_key m3_konto_fix_1208_reparatur) avec les
--   paires { profil, akte } posées — l'inverse ne défait QUE celles-ci.
-- IDEMPOTENTE : un second passage ne trouve plus rien (uuid posés) et n'écrit
--   aucune ligne de journal.
-- INVERSE : supabase/rollback/20261208026000_konto_verknuepfung_reparieren_inverse.sql
-- Banc : src/__tests__/m3-konto-fix-1208/konto-verknuepfung-reparieren-pglite.test.js
-- =============================================================================
do $rep$
declare
  v_paare jsonb;
begin
  with kandidat as (
    select p.id, public.profil_mitarbeiter_ziel(p.id, p.mitarbeiter_id) as akte
      from public.profiles p
     where p.role = 'mitarbeiter'
       and p.mitarbeiter_uuid is null
       and nullif(btrim(coalesce(p.mitarbeiter_id, '')), '') is not null
  ), gesetzt as (
    update public.profiles p
       set mitarbeiter_uuid = k.akte
      from kandidat k
     where p.id = k.id
       and k.akte is not null
       and p.mitarbeiter_uuid is null
    returning p.id, p.mitarbeiter_uuid
  )
  select coalesce(jsonb_agg(jsonb_build_object('profil', g.id, 'akte', g.mitarbeiter_uuid) order by g.id), '[]'::jsonb)
    into v_paare from gesetzt g;

  if jsonb_array_length(v_paare) > 0 then
    insert into public.event_log (am, typ, domaene, aktion, akteur_name, grund, payload, demo, quelle_key)
    values (now(), 'sicherheit.konto_verknuepft', 'zugaenge', 'konto_verknuepft', 'Server (M3 konto-fix 1208)',
            'Konto ohne Verknüpfung (Einladung an korrigierte Adresse) : mitarbeiter_uuid nach profil_mitarbeiter_ziel gesetzt.',
            jsonb_build_object('anzahl', jsonb_array_length(v_paare), 'paare', v_paare),
            false, 'm3_konto_fix_1208_reparatur');
  end if;
  raise notice 'M3 konto-fix 1208 : % Konto/Konten verknüpft', jsonb_array_length(v_paare);
end
$rep$;
