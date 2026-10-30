-- =============================================================================
-- LÜCKE G20 (Business-Audit 30.10.2026, Bereich 24 #1) — DIE ZWEITE MELDUNG
-- ERGÄNZT DEN FALL, AUCH AM SERVER.
-- =============================================================================
-- BEFUND : src/lib/audit/nichtkonformitaeten.js (erfassen, herkunft « meldung »,
-- ein offener Zwilling) hängt an den FREMDEN Eintrag an :
--   ergaenzungen: [...alt, { von, rolle, am, beschreibung, ref }]
-- (Inhaber-Entscheid R3.3, Punkt 5). Keine Teilregel von state:nichtkonformitaeten
-- (20261027050000 : nichtkonformitaet, _melden, _massnahme, _abschluss) und nicht
-- die Regel des Mitarbeiters (app_state_ma_schreibregel) erlaubt den Teil
-- `ergaenzungen` : « dieser Teil wird hier nicht verändert ». Nur `sicherung`
-- (config.write) kam durch.
--
-- GESTE : `ergaenzungen` wird unter `fremd.teile` erlaubt, NUR ANHÄNGEN :
--   · kein Eintrag wird entfernt oder geändert (`kein_weg`; ein Eintrag ohne id
--     wird über seinen Inhalt erkannt, eine Änderung ist also Entfernen +
--     Neu und wird abgelehnt) ;
--   · der neue Eintrag trägt `von` und `am` ; beim Mitarbeiter ist `von` der
--     EIGENE Name (name:von), wie `erfasstVon` beim Erfassen.
-- Alles andere am fremden Fall bleibt « gleich ». Die Teilregel gehört dem
-- Bereich nichtkonformitaet_melden (wer erfassen darf, darf ergänzen).
-- KEIN Recht wird vergeben, entzogen oder zurückgesetzt ; kein Rollenname.
--
-- ROLLBACK :
--   update public.app_state_teilrecht set regel = regel #- '{fremd,teile,ergaenzungen}'
--    where grundschluessel = 'state:nichtkonformitaeten' and bereich = 'nichtkonformitaet_melden';
--   update public.app_state_ma_schreibregel set regel = regel #- '{fremd,teile,ergaenzungen}'
--    where muster = 'state:nichtkonformitaeten';
-- =============================================================================

update public.app_state_teilrecht
   set regel = jsonb_set(regel, '{fremd,teile,ergaenzungen}',
         '{"form":"liste","kein_weg":true,"neu":["hat:von","hat:am"]}'::jsonb, true),
       notiz = 'Signaler (erfassen) ; completer un dossier ouvert (zweite Meldung : ergaenzungen, nur anhaengen) ; repondre a une explication demandee (erklaerungAbgeben).'
 where grundschluessel = 'state:nichtkonformitaeten' and bereich = 'nichtkonformitaet_melden'
   and regel #> '{fremd,teile}' is not null;

update public.app_state_ma_schreibregel
   set regel = jsonb_set(regel, '{fremd,teile,ergaenzungen}',
         '{"form":"liste","kein_weg":true,"neu":["name:von","hat:am"]}'::jsonb, true)
 where muster = 'state:nichtkonformitaeten'
   and regel #> '{fremd,teile}' is not null;
