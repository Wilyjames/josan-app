-- Inverse de 20261218581000_vernetzung_rueckgaengig_reservieren.sql (RACCORD ZWEI-TABS C1 §2) : un ordre resté
-- « rueckgaengig_laeuft » (retour interrompu) redevient « ausgefuehrt » (défaisable, comme avant la réservation) ; les
-- deux fonctions neuves sont retirées ; le contrôle du statut reprend la liste de 20261217120400.
update public.zwilling_auftraege set status = 'ausgefuehrt' where status = 'rueckgaengig_laeuft';
drop function if exists public.zwilling_auftrag_rueckgaengig_abschliessen(uuid, boolean, text);
drop function if exists public.zwilling_auftrag_rueckgaengig_reservieren(uuid);
alter table public.zwilling_auftraege drop constraint if exists zwilling_auftraege_status_check;
alter table public.zwilling_auftraege add constraint zwilling_auftraege_status_check
  check (status in ('vorschlag', 'wartet_ja', 'einspruch_frist', 'faellig', 'ausgefuehrt', 'fehler',
                    'abgelehnt', 'einspruch', 'rueckgaengig', 'verworfen'));
