-- =============================================================================
-- 20261218580000 · RACCORD ZWEI-TABS C1 (§1, 19.12.2026) — « Rückgängig » d'un Stopp Selbstständigkeit, VERSIONNÉ.
-- Défaut prouvé (compte 2, F48, src/__tests__/zwei-tabs-c1/selbst-stopp-zwei-tabs.test.js ①) : un vieux « Rückgängig »
-- (onglet B, écran d'avant) écrivait la valeur ABSOLUE d'avant par zwilling_selbststaendigkeit_setzen, sans comparer la
-- version lue : le Stopp plus récent de l'onglet A était défait en silence.
--  · public.zwilling_selbststaendigkeit_zuruecknehmen(p_stufe, p_domaene, p_version_erwartet) — fonction NEUVE :
--    mêmes gardes que la porte (Geschäftsführung seule 42501, puis la porte elle-même) ; verrou du Bereich
--    (pg_advisory_xact_lock) ; si la dernière version du Bereich n'est plus p_version_erwartet (celle que le Stopp a
--    écrite) → 40001 « Inzwischen geändert », rien d'écrit ; sinon elle appelle zwilling_selbststaendigkeit_setzen
--    telle quelle (même ligne versionnée, même Verlauf).
--  · zwilling_selbststaendigkeit_setzen n'est PAS redéfinie (signature, corps et droits inchangés).
-- Clé client fix:selbst_rueckgaengig_1218 (AUS par défaut) : AUS, l'écran n'appelle jamais cette fonction (app d'hier à
-- l'octet). Aucune clé read_from lue ici. Droits : authenticated (comme la porte qu'elle enveloppe), aucun droit élargi.
-- Paie : le Bereich « lohn » reste refusé par la porte (22023). Inverse :
-- supabase/rollback/20261218580000_selbst_rueckgaengig_version_inverse.sql (drop de la fonction neuve).
-- =============================================================================

create or replace function public.zwilling_selbststaendigkeit_zuruecknehmen(p_stufe int, p_domaene text, p_version_erwartet int)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  v_b text := coalesce(nullif(btrim(coalesce(p_domaene, '')), ''), 'global');
  v_ist int;
begin
  if public.zwilling_regler_leitung(public.zwilling_regler_garde()) is distinct from 'chefin' then
    raise exception 'Nur die Geschäftsführung stellt die Selbstständigkeit ein' using errcode = '42501';
  end if;
  if p_version_erwartet is null or p_version_erwartet < 1 then
    raise exception 'Version fehlt' using errcode = '22023';
  end if;
  perform pg_advisory_xact_lock(hashtext('zwilling_selbststaendigkeit:' || v_b));
  select coalesce(max(s.version), 0) into v_ist from public.zwilling_selbststaendigkeit s where s.bereich = v_b;
  if v_ist is distinct from p_version_erwartet then
    raise exception 'Inzwischen geändert' using errcode = '40001';
  end if;
  return public.zwilling_selbststaendigkeit_setzen(p_stufe, p_domaene, null);
end;
$$;

revoke all on function public.zwilling_selbststaendigkeit_zuruecknehmen(integer, text, integer) from public, anon;
grant execute on function public.zwilling_selbststaendigkeit_zuruecknehmen(integer, text, integer) to authenticated, service_role;
