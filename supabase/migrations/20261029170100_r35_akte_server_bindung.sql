-- Freigabe: Koordinator-Auftrag 27.10.2026, R3.5 « Akte anlegen : Variante (1) » (Bindung des bestehenden schreiben.akte, kein neues Recht).
-- r35 · 27.10.2026 — AKTE ANLEGEN : DER SERVER KENNT DEN DOMAINE « akte ».
-- Gemessen auf Staging : lnb (und jeder Halter von `akte` ohne `projekte`)
-- bekam beim Anlegen einer Akte 42501. Die Pforte
-- (aktenRepository.konsolidieren, projekte/repository.js) juge `akte` ;
-- der Server kannte für state:akten nur projekte ∪ checkliste_abzeichnen,
-- für den Zähler in state:dokumentationen nur dokumentation (ohne akte|*)
-- und projekte.
-- Das Recht selbst ändert sich NICHT : role_permissions[schreiben.akte]
-- bleibt, wie es ist (14 Profile, ohne QM — 20261029144000). Neu ist nur,
-- was der Server mit dem Recht schreiben lässt :
--   state:akten           — `akte` : NUR NEUE Einträge (keiner entfernt,
--                           keiner überschrieben) ; projekte behält den
--                           ganzen Schlüssel (frei), wie heute ;
--                           checkliste_abzeichnen : NUR die `pruefungen`
--                           bestehender Einträge (punktGeprueft) — vorher
--                           der ganze Schlüssel : Einsatzleitung, Lagerist
--                           und QM hätten eine fremde Akte löschen können
--                           (Auftrag : « niemand löscht eine fremde Akte ») ;
--   state:dokumentationen — `akte` : NUR die Zähler akte|* (wie projekte).
-- Die Teilrecht-Wache greift für einen Schlüssel erst, wenn er eine Zeile
-- hat : ohne ihre Zeilen verlören projekte und checkliste_abzeichnen
-- state:akten.
-- Grenze (gemeldet) : wächst die Gruppe einer BESTEHENDEN Akte
-- (akteKonsolidieren : schluessel-Vereinigung), ist das eine Änderung — für
-- ein Profil mit akte ohne projekte bleibt sie abgelehnt.
-- Rejouable.
-- ROLLBACK :
--   delete from public.app_state_teilrecht where grundschluessel = 'state:akten'
--     and bereich in ('akte', 'projekte', 'checkliste_abzeichnen');
--   delete from public.app_state_teilrecht where grundschluessel = 'state:dokumentationen' and bereich = 'akte';
--   delete from public.app_state_schreibmatrix where bereich = 'akte'
--     and grundschluessel in ('state:akten', 'state:dokumentationen');
--   delete from public.app_state_bereich_standard where bereich = 'akte';
-- =============================================================================

insert into public.app_state_schreibmatrix (grundschluessel, bereich) values
  ('state:akten', 'akte'),
  ('state:dokumentationen', 'akte')
on conflict do nothing;

insert into public.app_state_bereich_standard (bereich, drole) values
  ('akte', 'master'), ('akte', 'chefin'), ('akte', 'teamleiter'), ('akte', 'einsatzleiter'),
  ('akte', 'unterkunft'), ('akte', 'fahrgemeinschaft'), ('akte', 'statistiker'), ('akte', 'kraftstoff'),
  ('akte', 'fuhrpark'), ('akte', 'verwaltung'), ('akte', 'lohn'), ('akte', 'material'),
  ('akte', 'lnb'), ('akte', 'projektmanager')
on conflict do nothing;

-- La table des parts vient de 20261027050000 ; une base rejouée sans elle
-- (banc ROUGE de cette migration-là) n'a rien à recevoir ici.
do $r35$
begin
if to_regclass('public.app_state_teilrecht') is null then return; end if;
insert into public.app_state_teilrecht (grundschluessel, bereich, recht, regel, notiz) values
('state:akten', 'akte', null,
 '{"form":"objekt","rest":{"form":"weg"},"teile":{
   "eintraege":{"form":"liste","id":"nummer","neu":"immer","nur_neu":true,"kein_weg":true}}}',
 'Akte anlegen (aktenRepository.konsolidieren) : ein neuer Eintrag ; keiner entfernt, keiner geändert.'),
('state:akten', 'projekte', null, '{"form":"frei"}',
 'Das Register ganz (aktenRepository.setzen) : wie vor r35.'),
('state:akten', 'checkliste_abzeichnen', null,
 '{"form":"objekt","rest":{"form":"weg"},"teile":{
   "eintraege":{"form":"liste","id":"nummer","kein_neu":true,"kein_weg":true,
     "fremd":{"form":"objekt","rest":{"form":"gleich"},"teile":{"pruefungen":{"form":"frei"}}}}}}',
 'Abzeichnen (aktenRepository.punktGeprueft) : nur die pruefungen eines bestehenden Eintrags.'),
('state:dokumentationen', 'akte', null,
 '{"form":"objekt","rest":{"form":"weg"},"teile":{
   "eintraege":{"form":"liste","kein_neu":true,"kein_weg":true,"weg":"ohne:id"},
   "zaehler":{"form":"karte","schluessel":"praefix:akte|"}}}',
 'Akte anlegen (akteZaehlerSchreiben) : nur die Zähler akte|*.')
on conflict do nothing;
end $r35$;
