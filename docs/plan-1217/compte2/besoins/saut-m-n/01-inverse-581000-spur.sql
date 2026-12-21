-- Inverse de 20261218581000_vernetzung_rueckgaengig_reservieren.sql (RACCORD ZWEI-TABS C1 §2) : un ordre resté
-- « rueckgaengig_laeuft » (retour interrompu) redevient « ausgefuehrt » (défaisable, comme avant la réservation) ; les
-- deux fonctions neuves sont retirées ; le contrôle du statut reprend la liste de 20261217120400.
-- BESOIN compte 2 (saut-m-n/01, I118, 19.12.2026) : AVANT de rabattre le statut, la liste des ordres « rueckgaengig_laeuft »
-- est gardée dans public.zwilling_auftraege_laeuft_vorher (nie löschen, comme les tables gardées de 540200/550000/590000).
-- Sans elle, un retour interrompu est indiscernable d'un ordre jamais défait (même ligne, à l'octet) : le geste de retour
-- a pu s'écrire déjà ; « Rückgängig » redevient possible dans m et le retour métier peut s'écrire DEUX fois (défaut F48).
-- La table reste après l'inverse ; le re-aller de 581000 passe dessus sans la lire ni la toucher.
create table if not exists public.zwilling_auftraege_laeuft_vorher (
  id           uuid primary key,
  schluessel   text not null,
  status       text not null,
  gesichert_am timestamptz not null default now()
);
comment on table public.zwilling_auftraege_laeuft_vorher is 'Inverse 581000 (besoin saut-m-n/01) : ordres « rueckgaengig_laeuft » rabattus à « ausgefuehrt » par l''inverse — retour peut-être déjà écrit. Nie löschen.';
alter table public.zwilling_auftraege_laeuft_vorher enable row level security;
revoke all on table public.zwilling_auftraege_laeuft_vorher from public, anon, authenticated;
do $kl$
begin
  if to_regclass('public.tabellen_klassen') is null then return; end if;
  insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung)
  values ('zwilling_auftraege_laeuft_vorher', 'system', 'Inverse 581000 (19.12) : Aufträge, deren Rücknahme lief, bevor die Umkehr sie auf ausgeführt setzte.', null, 0)
  on conflict (tabelle) do nothing;
end
$kl$;
insert into public.zwilling_auftraege_laeuft_vorher (id, schluessel, status)
select id, schluessel, status from public.zwilling_auftraege where status = 'rueckgaengig_laeuft'
on conflict (id) do nothing;
update public.zwilling_auftraege set status = 'ausgefuehrt' where status = 'rueckgaengig_laeuft';
drop function if exists public.zwilling_auftrag_rueckgaengig_abschliessen(uuid, boolean, text);
drop function if exists public.zwilling_auftrag_rueckgaengig_reservieren(uuid);
alter table public.zwilling_auftraege drop constraint if exists zwilling_auftraege_status_check;
alter table public.zwilling_auftraege add constraint zwilling_auftraege_status_check
  check (status in ('vorschlag', 'wartet_ja', 'einspruch_frist', 'faellig', 'ausgefuehrt', 'fehler',
                    'abgelehnt', 'einspruch', 'rueckgaengig', 'verworfen'));
