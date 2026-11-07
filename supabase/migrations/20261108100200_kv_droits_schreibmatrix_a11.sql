-- =============================================================================
-- KV-DROITS (LAUF 4, lot « kv-droits », 06.11.2026) — A10 + A11 : TROIS CLÉS QUE
-- LE SERVEUR OUVRE AUX 15 PROFILS DISPO ET QUE LE CLIENT RÉSERVE.
-- =============================================================================
-- CONSTAT (C.aud-droits 20261106T211934Z-C_aud-droits-B-qat0, banc
-- origin/coord/audit-droits:bancs/a11-breite-schreibmatrix-pglite.test.js) : en
-- profil Kraftstoff (aucun droit sur ces domaines), un upsert REST direct
-- réécrit le CONTENU de
--   state:dokumentation_regeln — les seuils de la Dokumentation ; Wortlaut 197 :
--     réglables par la Geschäftsführung ; client : sonder.doku_schwellen
--     (dokumentation/repository.js:958) ;
--   state:smart-bilanz — l'instantané de la Bilanz ; client : sonder.josan_bilanz
--     (smart/bilanzRepository.js:36) ;
--   state:sentinelle — le journal des constats (lib/sentinelle.js konstatiere :
--     TOUT profil Dispo y AJOUTE un constat, la fin de liste glisse à 200) —
--     mais n'importe qui en réécrivait le contenu.
-- Cause : la matrice (schreibmatrix « dokumentation » = schreiben.dokumentation,
-- porté par les 15 profils) ou la Ergänzung S1 (muette tant que
-- schreiben_scharf est AUS) retombent sur la lecture.
--
-- LE GESTE : le mécanisme en place des parts (app_state_teilrecht, trg_16,
-- 20261027050000) — pour une clé qui a des lignes, une session Dispo n'écrit que
-- si UNE ligne qu'elle TIENT laisse passer le changement ; sinon 42501. Aucune
-- fonction, aucun déclencheur, aucun droit changés.
--   state:dokumentation_regeln  part « sonder.doku_schwellen » : frei, tenue par ce seul droit
--   state:smart-bilanz          part « sonder.josan_bilanz »   : frei, tenue par ce seul droit
--   state:sentinelle            parts « meldungen », « nachrichten », « koordination »,
--                               « lesequittung » (les quatre droits que portent les 15
--                               profils, Ergänzung S1 « ALLE ») : AJOUTER un constat ;
--                               en retirer seulement quand le journal reste à 200 (la
--                               fenêtre JOURNAL_MAX de konstatiere) ; le reste inchangé.
--                               part « sonder.werksreset » : frei (Werksreset, restauration).
-- Le Mitarbeiter : trg_16 se tait (trg_15 le juge ; aucune de ces clés n'a de règle MA).
-- Hors session client (service_role, semis) : trg_16 se tait, comme avant.
--
-- Bancs : src/__tests__/kv-droits/kv-droits-a11-pglite.test.js (rouge avec KVD_ROT=1).
-- ROLLBACK : delete from public.app_state_teilrecht where notiz like 'KV-DROITS A11%';
-- =============================================================================

do $do$
begin
  if to_regclass('public.app_state_teilrecht') is null then
    raise notice 'KV-DROITS A11 : app_state_teilrecht absente dans cette base — rien';
    return;
  end if;
  insert into public.app_state_teilrecht (grundschluessel, bereich, recht, regel, scharf, notiz) values
    ('state:dokumentation_regeln', 'sonder.doku_schwellen', 'sonder.doku_schwellen', '{"form":"frei"}', true,
     'KV-DROITS A11 06.11.2026 : les seuils, par la Geschäftsführung (Wortlaut 197, sonder.doku_schwellen).'),
    ('state:smart-bilanz', 'sonder.josan_bilanz', 'sonder.josan_bilanz', '{"form":"frei"}', true,
     'KV-DROITS A11 06.11.2026 (A10) : l''instantané de la Bilanz, par sonder.josan_bilanz.'),
    ('state:sentinelle', 'meldungen', null, '{"form":"objekt","rest":{"form":"gleich"},"teile":{"konstate":{"form":"liste","neu":"immer","eigen":"nie","kappen":200}}}', true,
     'KV-DROITS A11 06.11.2026 : tout profil AJOUTE un constat (lib/sentinelle.js) ; rien d''autre ne change.'),
    ('state:sentinelle', 'nachrichten', null, '{"form":"objekt","rest":{"form":"gleich"},"teile":{"konstate":{"form":"liste","neu":"immer","eigen":"nie","kappen":200}}}', true,
     'KV-DROITS A11 06.11.2026 : idem (Ergänzung S1 « ALLE »).'),
    ('state:sentinelle', 'koordination', null, '{"form":"objekt","rest":{"form":"gleich"},"teile":{"konstate":{"form":"liste","neu":"immer","eigen":"nie","kappen":200}}}', true,
     'KV-DROITS A11 06.11.2026 : idem (Ergänzung S1 « ALLE »).'),
    ('state:sentinelle', 'lesequittung', null, '{"form":"objekt","rest":{"form":"gleich"},"teile":{"konstate":{"form":"liste","neu":"immer","eigen":"nie","kappen":200}}}', true,
     'KV-DROITS A11 06.11.2026 : idem (Ergänzung S1 « ALLE »).'),
    ('state:sentinelle', 'sonder.werksreset', 'sonder.werksreset', '{"form":"frei"}', true,
     'KV-DROITS A11 06.11.2026 : l''administrateur (Werksreset, restauration) écrit le journal entier.')
  on conflict (grundschluessel, bereich) do update
    set recht = excluded.recht, regel = excluded.regel, scharf = excluded.scharf, notiz = excluded.notiz;
end
$do$;
