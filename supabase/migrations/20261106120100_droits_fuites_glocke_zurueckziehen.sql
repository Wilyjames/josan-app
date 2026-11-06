-- =============================================================================
-- DROITS-FUITES · 3 (06.11.2026) — UN SALARIÉ NE RETIRE PLUS LES CLOCHES DU BUREAU.
-- =============================================================================
-- CONSTAT (audit SQL prod, lecture seule, 06.11.) : glocke_zurueckziehen
-- (20261010110000, SECURITY DEFINER, exécutable par authenticated) ne vérifie
-- que auth.uid() is not null, puis retire chez TOUS les destinataires toute
-- cloche dont on connaît la quelle_id : un Mitarbeiter retire les cloches du
-- bureau.
--
-- LA RÈGLE (celle de l'émetteur, glocke_senden QCM E1 20261031123600 : « pas
-- d'écrasement entre expéditeurs ») :
--  · un compte sans profil actif : refus (42501), comme glocke_senden ;
--  · role = 'mitarbeiter' : il ne retire qu'une ligne qu'il a émise
--    (absender_id = lui), ou SA propre copie (empfaenger_id = lui). Les copies
--    des autres destinataires, émises par un autre, restent. Sa propre copie
--    reste à lui pour les gestes qui résolvent une cloche reçue : le reçu
--    déposé (kraftstoff « beleg-fehlt: »), la réponse à un relais
--    (NotificationBell), le conducteur revenu (fahrgemeinschaft) ;
--  · un profil du bureau : inchangé. Il retire aussi les cloches qu'une MA
--    a émises (une demande traitée : antraege « antrag: ») ; c'est le même
--    sens que glocke_senden, qui ne retient que la MA.
-- Rien d'autre ne change : la valeur rendue (nombre de lignes retirées), un
-- id inconnu ne retire rien et ne lève pas.
--
-- Banc : src/__tests__/droits-fuites/ajouts-3-6-pglite.test.js (rouge sans ce fichier).
-- ROLLBACK : rejouer glocke_zurueckziehen de 20261010110000_w532_glocke_tabellen.sql.
-- =============================================================================

create or replace function public.glocke_zurueckziehen(p_ids text[])
returns int
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v_uid   uuid := auth.uid();
  v_rolle text;
  v_n     int;
begin
  if v_uid is null then
    raise exception 'Nicht angemeldet' using errcode = '28000';
  end if;
  select role into v_rolle from public.profiles where id = v_uid and aktiv;
  if v_rolle is null then
    raise exception 'Kein aktives Profil' using errcode = '42501';
  end if;
  perform set_config('josan.intern', 'on', true);
  update public.notifications n
     set zurueckgezogen_am = now()
   where n.quelle_id = any (coalesce(p_ids, '{}'))
     and n.zurueckgezogen_am is null
     and (v_rolle <> 'mitarbeiter' or n.absender_id = v_uid or n.empfaenger_id = v_uid);
  get diagnostics v_n = row_count;
  perform set_config('josan.intern', '', true);
  return v_n;
end $$;
revoke execute on function public.glocke_zurueckziehen(text[]) from public, anon;
grant execute on function public.glocke_zurueckziehen(text[]) to authenticated, service_role;
comment on function public.glocke_zurueckziehen(text[]) is
  'Wortlaut 532 : retire des avis (par leur id d''émetteur) chez leurs destinataires. DROITS-FUITES 06.11.2026 : un compte Mitarbeiter ne retire que ce qu''il a émis ou sa propre copie ; sans profil actif : 42501.';
