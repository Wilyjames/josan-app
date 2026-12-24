-- =============================================================================
-- 20261224000600 · 24.12.2026 (C4-LOTS-VILLE) : le lot du 13.11.2026 (c447b3e2617), sorti du train 37 et jamais repris, sous un numéro neuf.
-- « Kontrolle jetzt machen » du Quality Manager en a besoin : sans lui, l'app lui montre le bouton et refuse le Bogen.
-- FAUTE-A2-partiels-06 : LE DROIT C9 « sonder.kontrolle_vorbereiten » ÉCRIT SON KONTROLLBOGEN.
-- =============================================================================
-- DÉCISION couverte : QCM C9 (migration 20261031137000 : administrator, einsatzleiter,
--  qualitaetsmanagement, projektmanager) ; rechteKatalog.js:158 « Bereitet den Kontrollbogen
--  einer Baustelle aus dem aktuellen Plan vor und legt ihn ab, auch ohne das Schreibrecht
--  „Dateien & Postfach“ ». Mesuré (audit 13.11) : la part « dateien » de state:dokumente
--  (030200) tient à la matrice schreiben.dateien ; QM et PM ne l'ont pas → 42501. Le droit
--  C9 était mort au serveur (et au client : porte nachfuehren sous torWache("dateien")).
-- CE QUE POSE CE FICHIER : UNE ligne app_state_teilrecht ('state:dokumente',
--  'kontrolle_vorbereiten', recht 'sonder.kontrolle_vorbereiten'), sous la forme « schalter »
--  (429305) : read_from["dokumente:kontrolle_vorbereiten"] = "ein" → règle « ein » ; sinon
--  « aus » = gleich (ne laisse RIEN passer de plus : le jugement de state:dokumente est
--  inchangé tant que l'interrupteur est AUS).
--  Règle « ein » (liste par id) : poser un document NEUF seulement si vorlage = Kontrollbogen
--  (JOS-QM-FB-IBK-001) ; changer un document existant seulement si c'est un Kontrollbogen NON
--  gelé des deux côtés (v_offen de 030200) ; ne jamais retirer un document.
-- Aucune fonction neuve (donc aucun GRANT), aucune table, aucun trigger, aucune donnée touchée.
-- Rejouable (on conflict do update). Moteur ou forme « schalter » absents : NOTICE, rien.
-- ROLLBACK :
-- RB| delete from public.app_state_teilrecht where grundschluessel = 'state:dokumente' and bereich = 'kontrolle_vorbereiten';
-- BANC : src/__tests__/audit-a2-partiels-1113/dokumente-kontrolle-vorbereiten-pglite.test.js
-- Fiche : docs/schalter/dokumente-kontrolle-vorbereiten.md
-- =============================================================================
do $a2k$
declare
  v_kontrolle text := 'wert:vorlage=JOS-QM-FB-IBK-001';
  v_offen     text := 'in:zustand=Entwurf,zu ergänzen,gesendet,zurück erhalten,abgelehnt||ohne:zustand';
begin
  if to_regclass('public.app_state_teilrecht') is null
     or position('20261111429300 C1' in coalesce(pg_get_functiondef(
          to_regprocedure('public.app_state_ma_pruefen(jsonb, jsonb, jsonb, text, text, jsonb)')), '')) = 0 then
    raise notice '000600 : moteur ou forme « schalter » absents — rien';
    return;
  end if;
  if not exists (select 1 from public.app_state_teilrecht where grundschluessel = 'state:dokumente' and bereich = 'dateien') then
    raise notice '000600 : state:dokumente sans part dateien (030200 absente) — rien';
    return;
  end if;
  insert into public.app_state_teilrecht (grundschluessel, bereich, recht, regel, notiz) values
  ('state:dokumente', 'kontrolle_vorbereiten', 'sonder.kontrolle_vorbereiten',
   jsonb_build_object('form', 'schalter', 'schalter', 'dokumente:kontrolle_vorbereiten',
     'ein', jsonb_build_object('form', 'liste', 'id', 'id', 'neu', v_kontrolle, 'kein_weg', true,
              'fremd_wenn', jsonb_build_array(v_kontrolle, v_offen), 'fremd', '{"form":"frei"}'::jsonb),
     'aus', '{"form":"gleich"}'::jsonb),
   '000600 FAUTE-A2-partiels-06 : C9 sonder.kontrolle_vorbereiten — poser / mettre à jour un Kontrollbogen non gelé (Schalter dokumente:kontrolle_vorbereiten).')
  on conflict (grundschluessel, bereich) do update
    set recht = excluded.recht, regel = excluded.regel, notiz = excluded.notiz;
end
$a2k$;
