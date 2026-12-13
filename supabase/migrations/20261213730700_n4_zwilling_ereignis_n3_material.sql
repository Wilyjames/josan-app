-- =============================================================================
-- 20261213730700 · N4 · ligne 189 (part matériel), CORRECTIF de 20261213730000 (audit t6, Z1 13.12.2026 14:48Z).
--
-- LE DÉFAUT. 20261213730000 a redéfini zwilling_ereignis_melden à partir du corps de 20261213110500. Or
-- 20261213661000 (N3 A5, « l'événement démarre son Ablauf », clé n3:q2_reste_1213) l'avait redéfinie entre-temps, avec
-- une ligne de plus : `perform public.n3_ereignis_start(v_id);`. Posée après 661000, 730000 effaçait ce démarrage.
--
-- LA CORRECTION (fichier NEUF, rien de réécrit) : zwilling_ereignis_melden = le corps de 20261213661000 AU CARACTÈRE
-- PRÈS (ligne « -- N3 A5 » comprise), à la seule différence de la clause « material » de 730000 (clé
-- zwilling:material_objekt_1213 ; AUS : refusé 22023 comme hier). Garde santé (42501) inchangée, search_path vide,
-- mêmes signature et droits. zwilling_fakten_melden et la contrainte ne sont pas touchées (730000 reste juste pour elles).
--
-- ORDRE. 20261213661000 < 20261213730000 < 20261213730700 : sur l'arbre fusionné, ce corps est le dernier posé.
-- Sur une branche qui n'aurait pas 661000, l'appel à n3_ereignis_start n'existe pas encore : la fonction se crée (plpgsql
-- résout à l'appel), et le banc pose une doublure seulement dans ce cas.
--
-- ADDITIF : aucune table, aucune ligne écrite ni effacée, aucune table de paie lue.
-- ROLLBACK : supabase/rollback/20261213730700_n4_zwilling_ereignis_n3_material_inverse.sql (le corps de 730000, tel quel).
-- BANC : src/modules/zwillingZustand/__tests__/material-objekt-730700-pglite.test.js
-- =============================================================================

-- zwilling_ereignis_melden : corps de 20261213661000 À L'OCTET + la clause « material » de 20261213730000 ------------------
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
  on conflict (id) do update
    set titel = excluded.titel, frist = excluded.frist, letzte_am = now(),
        offen = z.offen or excluded.frist is distinct from z.frist,
        geschlossen_am = case when z.offen or excluded.frist is distinct from z.frist then null else z.geschlossen_am end;
  perform public.n3_ereignis_start(v_id);   -- N3 A5 : clé n3:q2_reste_1213 AN — l'événement démarre l'Ablauf qui lui correspond (AUS : rien)
  return jsonb_build_object('id', v_id, 'profile', to_jsonb(v_prof));
end;
$$;
revoke all on function public.zwilling_ereignis_melden(text, text, text, text, date) from public, anon;
grant execute on function public.zwilling_ereignis_melden(text, text, text, text, date) to authenticated, service_role;
