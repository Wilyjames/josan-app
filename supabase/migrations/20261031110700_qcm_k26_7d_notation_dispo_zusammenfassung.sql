-- ============================================================
--  QCM K26.7d (30.10.2026) — ENTSCHEID DES INHABERS :
--  « Non : leur donner seulement un résumé sans détail par personne
--    (⚠ retrait de vue) »
--
--  LA FRAGE, telle qu'elle a été posée (Cockpit-Test K4, Kapitel 26, F1) :
--  « Sollen die zehn Büroprofile ohne Menü Notation (Unterkunft,
--    Fahrgemeinschaft, Statistik, Kraftstoff, Fuhrpark, Verwaltung, Lohn,
--    Material, LNB, Projektmanager) die Notenpunkte je Person (Mitarbeiter,
--    Quelle, Delta) erhalten ? »
--  MESSUNG (Bank `k4-k26-datenschutz-pglite`, K26.7d) : alle zehn erhielten
--  `bewertungEreignisse` MIT `mitarbeiterId`, `quelle` und `delta`. Die
--  Dispo-Projektion von r35 (20261029180500) nahm nur `notiz` heraus.
--
--  WAS DIESER ENTSCHEID ZURÜCKNIMMT, und was er lässt. « Sans détail par
--  personne » heißt : kein Name, keine Quelle, kein Punktwert, kein Verweis
--  auf die Schicht, aus der sich die Person erschließen ließe. Was BLEIBT,
--  ist die Zusammenfassung, die das Wort verlangt : wie viele
--  Bewertungsereignisse es gibt und wann sie entstanden sind (`id`,
--  `createdAt`). Man kann zählen und datieren ; zuordnen und beziffern
--  nicht mehr.
--
--  WAS DAS AM SCHIRM KOSTET, benannt und nicht verschwiegen. Der Wochenplan
--  zieht den Kandidatenvergleich aus `bewertungEreignisse` (`legacy/App.jsx`,
--  Filter auf `maId`/`mitarbeiterId`). Ohne die Zuordnung findet er für
--  niemanden Ereignisse und schreibt « mit Ereignissen 0/N » mit seiner
--  Warnklasse — also « nicht gemessen », nicht « alle gleich gut ». Das ist
--  genau das « ⚠ retrait de vue », das der Inhaber angekreuzt hat.
--
--  WARUM ADDITIV UND NICHT ERSETZEND. Die Pfadliste wird ERGÄNZT
--  (`jsonb_set` auf `{dispo,ohne,0,pfade}`), nicht neu gesetzt : K26.7c
--  (Zweig `fix/cockpit-k4-k26-notation-projektion`) legt in dieselbe Liste
--  `["stellungnahmen","*","text"]` und die Schuld-Begründung. Ein
--  `spec || jsonb_build_object('dispo', …)` hätte dessen Arbeit gelöscht,
--  je nachdem welcher Zweig zuerst läuft. Doppelte Pfade werden entfernt :
--  derselbe Pfad zweimal entfernt dasselbe zweimal, aber die Liste soll
--  lesbar bleiben.
--
--  NICHT BETROFFEN : wer das Menü Notation hat (`notation.daten_lesen`),
--  liest weiter alles ; die Mitarbeiter-Sicht (`app_state_eigen`) trug
--  ohnehin nie `bewertungEreignisse` (K27.15).
-- ============================================================

update public.app_state_eigen_spec
   set spec = jsonb_set(spec, '{dispo,ohne,0,pfade}', (
         select coalesce(jsonb_agg(distinct p order by p), '[]'::jsonb)
           from (select p from jsonb_array_elements(spec #> '{dispo,ohne,0,pfade}') p
                 union
                 select p from jsonb_array_elements('[
                   ["bewertungEreignisse", "*", "mitarbeiterId"],
                   ["bewertungEreignisse", "*", "maId"],
                   ["bewertungEreignisse", "*", "maName"],
                   ["bewertungEreignisse", "*", "quelle"],
                   ["bewertungEreignisse", "*", "delta"],
                   ["bewertungEreignisse", "*", "refTabelle"],
                   ["bewertungEreignisse", "*", "refId"],
                   ["bewertungEreignisse", "*", "erstelltVon"]]'::jsonb) p) x))
 where grundschluessel = 'state:notation'
   and jsonb_typeof(spec #> '{dispo,ohne,0,pfade}') = 'array';

-- Das Recht sagt jetzt, was die Dispo-Sicht WIRKLICH zeigt. Ein Recht, dessen
-- Erklärung mehr verspricht, als die Projektion hergibt, ist eine zweite
-- Quelle der Wahrheit (und die falsche).
update public.rechte_katalog
   set erklaerung = 'Liest die gesamte Notation (Bewertungen und Stellungnahmen). Geht mit dem Menü „Notation“; ohne es zeigt der Wochenplan die Dispo-Sicht: offene Stellungnahmen und eine ZUSAMMENFASSUNG der Bewertungen (Anzahl und Datum) — keine Notenpunkte je Person, keine Quelle, kein Delta (QCM K26.7d, 30.10.2026). Ganz liest auch, wer Durchführung schreibt (bucht Bewertungen) oder den Monat abschließt (archiviert alle Bücher).'
 where recht = 'notation.daten_lesen';
