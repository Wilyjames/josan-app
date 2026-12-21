-- =============================================================================
-- 20261219506206_zwilling_ereignis_frist_vorwaerts (compte 2, C2-PATCHS-SQL, 19.12.2026) — CORRECTIF F44 (deux appareils).
-- Relecture : C2-ZWEI-TABS-C2 (F44), banc src/modules/v2/kanal/__tests__/zwei-tabs-c2-server-1219-pglite.test.js (2 it.fails,
--   branche reprise/c2-zwei-tabs-c2-1219) ; le correctif client (Web Locks, sous sa propre clé V2) ne couvre qu'UN navigateur.
-- Bug : 20261213730700 — zwilling_ereignis_melden fait `frist = excluded.frist` et rouvre le fait dès que la frist CHANGE : un second
--   appareil qui envoie une frist PLUS ANCIENNE (sans relire) la fait reculer et rouvre un fait déjà fermé.
-- Correctif : CREATE OR REPLACE du corps de 20261213730700 À L'OCTET (gardes, santé jamais par cette porte, objets, N3 start, mêmes
--   revoke/grant), sauf la clause ON CONFLICT :
--   · frist = greatest(z.frist, excluded.frist) (greatest ignore NULL : une frist ne s'efface pas non plus) ;
--   · titel : celui de la frist retenue (le titre d'une sorte datée porte la date ; il ne recule pas avec elle) ;
--   · offen / geschlossen_am : un fait fermé ne se rouvre que si la frist AVANCE (ou passe de NULL à une date). Même frist ou frist
--     plus ancienne : il reste fermé. Un fait ouvert reste ouvert (inchangé).
--   Conséquence voulue : corriger une frist vers une date plus ancienne ne passe plus par cette porte (un humain ferme le fait).
-- Aucune table, aucune colonne, aucune donnée touchée, aucune porte de droits, aucune lecture de paie.
-- Inverse : supabase/rollback/20261219506206_zwilling_ereignis_frist_vorwaerts_inverse.sql (le corps de 20261213730700).
-- =============================================================================

create or replace function public.zwilling_ereignis_melden(p_art text, p_objekt_art text, p_objekt_ref text, p_titel text, p_frist date default null)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid;
  v_prof text[];
  v_id text;
  v_titel text;
begin
  ich := public.zwilling_zustand_garde();
  if p_art in ('krankmeldung', 'arbeitsunfall', 'ausfall') then
    -- santé : jamais par cette porte (ni type, ni motif) ; une Schicht découverte passe par zwilling_ausfall_melden
    raise exception 'Dieses Ereignis läuft über die Ausfallmeldung' using errcode = '42501';
  end if;
  v_prof := public.zwilling_ereignis_profile(p_art);
  v_titel := public.zwilling_ereignis_titel(p_art, p_frist);
  if v_prof is null or v_titel is null then raise exception 'Unbekanntes Ereignis' using errcode = '22023'; end if;
  if coalesce(p_objekt_ref, '') !~ '^[A-Za-z0-9_:.#|-]{1,120}$'
     or (p_objekt_art not in ('person', 'schicht', 'baustelle', 'lv_position', 'fahrzeug', 'unterkunft', 'ln', 'dokument', 'projekt')
         and not (p_objekt_art = 'material' and public.zwilling_material_objekt_an())) then
    raise exception 'Ungültiges Ereignis' using errcode = '22023';
  end if;
  v_id := lower('ereignis:' || p_art || ':' || p_objekt_art || ':' || p_objekt_ref);
  if v_id !~ '^[a-z0-9_:.#|-]{3,200}$' then raise exception 'Ungültiges Ereignis' using errcode = '22023'; end if;
  insert into public.zwilling_fakten as z (id, quelle, herkunft, regel, objekt_art, objekt_ref, titel, frist, schwere, inhaber, geschuetzt, melder)
  values (v_id, 'ereignis', p_art, p_art, p_objekt_art, p_objekt_ref, v_titel, p_frist, 'orange', v_prof, false, array[ich])
  -- correctif compte 2 (20261219506206, F44) : deux appareils — la frist ne RECULE jamais (greatest) ; le titre (qui porte la date)
  -- suit la frist retenue ; un fait fermé ne se rouvre que si la frist AVANCE (ou naît : null → une date). Même frist : rien ne bouge.
  on conflict (id) do update
    set titel = case when greatest(z.frist, excluded.frist) is distinct from excluded.frist then z.titel else excluded.titel end,
        frist = greatest(z.frist, excluded.frist), letzte_am = now(),
        offen = z.offen or (excluded.frist is not null and (z.frist is null or excluded.frist > z.frist)),
        geschlossen_am = case when z.offen or (excluded.frist is not null and (z.frist is null or excluded.frist > z.frist)) then null else z.geschlossen_am end;
  perform public.n3_ereignis_start(v_id);   -- N3 A5 : clé n3:q2_reste_1213 AN — l'événement démarre l'Ablauf qui lui correspond (AUS : rien)
  return jsonb_build_object('id', v_id, 'profile', to_jsonb(v_prof));
end;
$$;
revoke all on function public.zwilling_ereignis_melden(text, text, text, text, date) from public, anon;
grant execute on function public.zwilling_ereignis_melden(text, text, text, text, date) to authenticated, service_role;
