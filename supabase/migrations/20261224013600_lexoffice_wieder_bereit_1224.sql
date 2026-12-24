-- =============================================================================
-- 20261224013600 · A4 (24.12.2026) — UNE LIGNE LEXOFFICE ABANDONNÉE PENDANT LE
-- CONTRÔLE REDEVIENT « BEREIT ».
--
-- Le serveur cherche d'abord dans Lexoffice si le Beleg y est déjà. Quand cette
-- recherche échoue pour une cause que la reprise ne connaît pas (« suche:umfang »,
-- « suche:antwort », « suche:4xx »), la ligne finit « aufgegeben » et plus aucun
-- bouton ne la prend.
--
-- Ici : UNE porte, pour UNE personne qui a déjà le droit de libérer
-- (kraftstoff_lexoffice_tor). Elle remet la ligne à « wartet_freigabe ». Elle
-- n'envoie rien : la libération reste un second geste, avec son contrôle.
--   · post_versucht reste tel quel : s'il est posé, le serveur cherche par numéro
--     avant tout envoi, donc jamais de doublon ;
--   · refusé : un voucher déjà connu, plusieurs vouchers trouvés
--     (« suche:mehrdeutig »), une ligne retirée ou tenue par le serveur, et tout
--     abandon que « Erneut an Lexoffice freigeben » sait déjà reprendre.
-- Aucun droit changé, aucune ligne touchée à la pose. Rejouable.
-- Retour : supabase/rollback/20261224013600_lexoffice_wieder_bereit_1224_inverse.sql
-- =============================================================================
create or replace function public.kraftstoff_lexoffice_wieder_bereit(p_beleg_id text, p_teil_id text default null)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_id bigint := public.kraftstoff_lexoffice_tor(p_beleg_id, p_teil_id);
  r public.kraftstoff_lexoffice_belege;
begin
  select * into r from public.kraftstoff_lexoffice_belege b where b.id = v_id for update;
  if r.lease_bis is not null and r.lease_bis > now() then
    raise exception using errcode = '55000', message = 'Wird gerade an Lexoffice gesendet — bitte gleich noch einmal';
  end if;
  -- deux clics, deux personnes : la ligne est déjà prête, rien à refaire
  if r.status = 'wartet_freigabe' then
    return jsonb_build_object('beleg_id', r.beleg_id, 'teil_id', r.teil_id, 'status', r.status, 'schon', true);
  end if;
  if r.zurueckgezogen_am is not null or r.lexoffice_voucher_id is not null or r.status <> 'aufgegeben'
     or public.kraftstoff_lexoffice_erneut_moeglich(r.letzter_fehler)
     or not coalesce(r.letzter_fehler ~ '^suche:(umfang$|antwort$|4[0-9][0-9]:)', false) then
    raise exception using errcode = '55000', message = 'Nur ein bei der Prüfung abgebrochener Beleg wird wieder bereit';
  end if;
  update public.kraftstoff_lexoffice_belege
     set status = 'wartet_freigabe', versuche = 0, naechster_versuch = now(), letzter_fehler = null, lease_bis = null,
         freigegeben_von = null, freigegeben_am = null, abgleich_am = null, aktualisiert_am = now(),
         aenderungen = aenderungen || jsonb_build_array(jsonb_build_object('feld', 'wieder_bereit', 'vorher', r.status,
           'nachher', 'wartet_freigabe', 'von', auth.uid(), 'am', now(), 'grund', r.letzter_fehler))
   where id = v_id;
  return jsonb_build_object('beleg_id', r.beleg_id, 'teil_id', r.teil_id, 'status', 'wartet_freigabe', 'schon', false);
end;
$$;
revoke all on function public.kraftstoff_lexoffice_wieder_bereit(text, text) from public, anon, service_role;
grant execute on function public.kraftstoff_lexoffice_wieder_bereit(text, text) to authenticated;
