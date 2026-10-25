# Balayage des ancres de recette, base 439002bca

Lecture pure, aucune pose. Ancres littérales du code (`data-anker=`, `data-testid=` dans src/, hors src/diagnose) : 2040. Ancres des deux fiches (seiten-abdeckung.json, abbildung-seiten.json) : 2045.

La loi retenue : une ancre de recette se vérifie contre les ancres LITTÉRALES du code, jamais contre le vocabulaire de la fiche ni contre `ankerVorschlag`.

Gestes qui AVOUENT la fiche dans leur propre `rezept.quelle` : 208.

Écartés volontairement de la famille B : 7 jetons qui sont des sélecteurs CSS et non des ancres (premier segment = nom d'élément HTML), par exemple `button.btn-addp`, `button.kf-beleg-send`, `button.btn-ghost.sm.no-print`.

## FAMILLE A, ancre absente du code mais PRÉSENTE dans la fiche : 132 ancres, 241 gestes

### `mitarbeiter-chat-schicht` (8)
- `2026-11-30|k10-mitarbeiter-refus-chat-chatrepository-nachrichtzuruecknehmen#deckung`
- `2026-12-01|k10-mitarbeiter-refus-chat-chatrepository-senden#deckung`
- `2026-12-10|mitarbeiter|chat-lohn|M06#woche3`
- `2026-12-12|mitarbeiter|chat|B08-M09#woche3`
- `2026-12-13|mitarbeiter|chat-einsatzleitung|B08-anfahrt-M10#woche3`
- `2026-12-14|mitarbeiter|chat-einsatzleitung|M02#woche3`
- `2026-12-15|mitarbeiter|lohn-frage|M03#woche3`
- `2026-12-16|mitarbeiter|chat-lohn|M01#woche3`

### `mitarbeiter-urlaub` (8)
- `2026-12-10|mitarbeiter|urlaub-antrag|M02#woche3`
- `2026-12-11|mitarbeiter|urlaub-antrag|M05-2026-12-21#woche3`
- `2026-12-11|mitarbeiter|urlaub-antrag|M13-2026-12-21#woche3`
- `2026-12-12|mitarbeiter|urlaub-antrag|M04#woche3`
- `2026-12-14|mitarbeiter|urlaub-antrag|M06#woche3`
- `2026-12-15|mitarbeiter|urlaub-antrag|M12#woche3`
- `2026-12-15|mitarbeiter|urlaub-antrag|M07#woche3`
- `2026-12-16|mitarbeiter|urlaub-antrag|M14#woche3`

### `teamleiter-antrag-urlaub` (8)
- `2026-12-10|gf|urlaub-entscheiden|M02#woche3`
- `2026-12-11|gf|urlaub-entscheiden|M05#woche3`
- `2026-12-11|gf|urlaub-entscheiden|M13#woche3`
- `2026-12-14|gf|urlaub-entscheiden|M06#woche3`
- `2026-12-15|gf|urlaub-entscheiden|M12#woche3`
- `2026-12-15|gf|urlaub-entscheiden|M07#woche3`
- `2026-12-16|gf|urlaub-entscheiden|M14#woche3`
- `2026-12-16|gf|urlaub-entscheiden|M04#woche3`

### `einsatzleiter-plan-kasten-poser` (7)
- `2026-11-30|k10-fuhrpark-refus-quartal-planungrepository-writeweek#deckung`
- `2026-12-05|k10-kraftstoff-refus-assistent-planungrepository-writeweekzusammengefue#deckung`
- `2026-12-07|k10-kraftstoff-refus-quartal-planungrepository-writeweek#deckung`
- `2026-12-10|einsatzleiter|zeile-hinzufuegen|B03-1012-M10#stoerung`
- `2026-12-11|einsatzleiter|woche-planen|KW01-2027-B08#woche3`
- `2026-12-13|einsatzleiter|zeile-zuruecknehmen|B08-0401-M16#stoerung`
- `2026-12-14|k10-lohn-refus-assistent-planungrepository-writeweek#deckung`

### `mitarbeiter-schwarzes-brett` (6)
- `2026-12-03|k10-mitarbeiter-refus-chat-anschlaegerepository-alsgelesen#deckung`
- `2026-12-14|mitarbeiter|aushang-gelesen|M01#woche3`
- `2026-12-14|mitarbeiter|aushang-gelesen|M03#woche3`
- `2026-12-15|mitarbeiter|aushang-gelesen|jahresende-M04#woche3`
- `2026-12-15|mitarbeiter|aushang-gelesen|B08-M16#woche3`
- `2026-12-16|mitarbeiter|aushang-gelesen|M07#woche3`

### `teamleiter-aufgabe-zuweisen` (6)
- `2026-12-10|teamleiter|abnahme-aufgaben|sieben#woche3`
- `2026-12-10|teamleiter|onboarding-aufgaben|M16#woche3`
- `2026-12-10|teamleiter|onboarding-aufgabe|M16-lohn#woche3`
- `2026-12-10|teamleiter|onboarding-aufgabe|M16-einsatz#woche3`
- `2026-12-10|teamleiter|onboarding-aufgabe|KA-VT2603#woche3`
- `2026-12-13|teamleiter|aufgabe-unterweisung|M16#stoerung`

### `mitarbeiter-schicht-bestaetigen` (5)
- `2026-11-26|mitarbeiter|schicht-ablehnen|B02-1300-M10#stoerung`
- `2026-12-10|mitarbeiter|schicht-ablehnen|B03-1012-M10#stoerung`
- `2026-12-13|mitarbeiter|schicht-bestaetigen|B08-2027-01-04-M06#woche3`
- `2026-12-15|k10-mitarbeiter-refus-plan-bestaetigungrepository-antwort#deckung`
- `2026-12-15|mitarbeiter|plan-lesen|B08-M16#woche3`

### `fuhrpark-kfzkosten-erfassen` (5)
- `2026-12-06|k10-kraftstoff-refus-fzkosten-fuhrparkrepository-kfzkostenspeichern#deckung`
- `2026-12-07|fuhrpark|kfzkosten-bezeichnung|reifenwechsel#stoerung`
- `2026-12-07|fuhrpark|kfzkosten-doppelklick|reifenwechsel#stoerung`
- `2026-12-07|fuhrpark|kfzkosten-bezeichnung-zurueck|reifenwechsel#stoerung`
- `2026-12-11|fuhrpark|kfz-kosten|KA-VT2603-2026-12-11#woche3`

### `lnb-rechnung-manuel-zeitraum-anr` (5)
- `2026-12-08|lnb|rechnung-doppelklick|RE-9003-N1#stoerung`
- `2026-12-08|lnb|rechnung-november-reklick|RE-9003#stoerung`
- `2026-12-16|lnb|rechnung-zeitraum-ueber-abschluss|B05-RE-9005#woche3`
- `2026-12-16|lnb|rechnung-zuordnung-aufheben|B05-RE-9005#woche3`
- `2026-12-16|lnb|rechnung-zeitraum-tabellen|B05-RE-9005-klasse-c#woche3`

### `fg-fahrt-anlegen` (5)
- `2026-12-12|fahrgemeinschaft|fg-anlegen|B08#woche3`
- `2026-12-12|fahrgemeinschaft|fahrt-anlegen|B08-2027-01-05#woche3`
- `2026-12-12|fahrgemeinschaft|fahrt-anlegen|B08-2027-01-06#woche3`
- `2026-12-12|fahrgemeinschaft|fahrt-anlegen|B08-2027-01-07#woche3`
- `2026-12-12|fahrgemeinschaft|fahrt-anlegen|B08-2027-01-08#woche3`

### `fg-einsteigen` (5)
- `2026-12-12|fahrgemeinschaft|einsteigen|B08-2027-01-04-M06#woche3`
- `2026-12-12|fahrgemeinschaft|einsteigen|B08-2027-01-05-M06#woche3`
- `2026-12-12|fahrgemeinschaft|einsteigen|B08-2027-01-06-M06#woche3`
- `2026-12-12|fahrgemeinschaft|einsteigen|B08-2027-01-07-M06#woche3`
- `2026-12-12|fahrgemeinschaft|einsteigen|B08-2027-01-08-M06#woche3`

### `mitarbeiter-ganze-woche` (5)
- `2026-12-13|mitarbeiter|woche-bestaetigen|KW01-2027-M04#woche3`
- `2026-12-13|mitarbeiter|woche-bestaetigen|KW01-2027-M09#woche3`
- `2026-12-13|mitarbeiter|woche-bestaetigen|KW01-2027-M06#woche3`
- `2026-12-13|mitarbeiter|woche-bestaetigen|KW01-2027-M10#woche3`
- `2026-12-16|k10-mitarbeiter-refus-plan-bestaetigungrepository-wochebestaetigen#deckung`

### `unterkunft-zahlung-erfassen-legacy` (4)
- `2026-12-11|unterkunft|zahlung|U03-2026-12#woche3`
- `2026-12-12|unterkunft|zahlung|U01-2026-12#woche3`
- `2026-12-12|unterkunft|zahlung|U02-2026-12#woche3`
- `2026-12-12|unterkunft|zahlung|U04-2026-12#woche3`

### `einsatzleiter-plan-semaine-copier` (3)
- `2026-11-26|k10-lohn-refus-quartal-planungrepository-writeindex#deckung`
- `2026-12-03|k10-material-refus-quartal-planungrepository-writeindex#deckung`
- `2026-12-06|k10-kraftstoff-refus-quartal-planungrepository-writeindex#deckung`

### `nav-lupe` (3)
- `2026-11-29|einsatzleiter|nav-lupe|sahin#v3`
- `2026-11-29|einsatzleiter|nav-favoriten|unbest#v3`
- `2026-11-29|einsatzleiter|nav-tasten|kurz#v3`

### `fuhrpark-fuehrerschein-datenbank` (3)
- `2026-11-30|fuhrpark|fuehrerschein-kontrolle|M13#stoerung`
- `2026-11-30|fuhrpark|fuehrerschein-korrigieren|M13#stoerung`
- `2026-12-16|k10-kraftstoff-refus-fzzuord-fuhrparkrepository-fuehrerscheinsetzen#deckung`

### `einsatzleiter-plan-material-auto` (3)
- `2026-12-02|k10-material-refus-assistent-planungrepository-writeweekzusammengefue#deckung`
- `2026-12-04|k10-mitarbeiter-refus-material-planungrepository-writeweekzusammengefue#deckung`
- `2026-12-11|einsatzleiter|material-planen|B08#woche3`

### `fuhrpark-panne-schaetzen` (3)
- `2026-12-03|k10-kraftstoff-refus-fzereignis-fuhrparkrepository-pannestatussetzen#deckung`
- `2026-12-12|fuhrpark|panne-schaetzen|KA-VT2603#stoerung`
- `2026-12-12|fuhrpark|panne-an-leitung|KA-VT2603#stoerung`

### `material-woche-position-editer` (3)
- `2026-12-04|k10-material-refus-quartal-planungrepository-writeweek#deckung`
- `2026-12-05|k10-mitarbeiter-refus-material-planungrepository-writeweek#deckung`
- `2026-12-15|material|position-status|B08-2027-01-05#woche3`

### `master-backup-herunterladen` (3)
- `2026-12-05|k10-mitarbeiter-refus-profil-notificationsrepository-sende#deckung`
- `2026-12-12|master|datensicherung|vollbackup#woche3`
- `2026-12-13|master|backup-woche|KW50#woche3`

### `einsatzleiter-plan-schicht-supprimer` (3)
- `2026-12-10|einsatzleiter|zeile-entfernen|B03-1012-M10#stoerung`
- `2026-12-13|einsatzleiter|planen-vor-unterweisung|B08-0401-M16#stoerung`
- `2026-12-14|einsatzleiter|plan-endgueltig|B08-KW01-2027#woche3`

### `teamleiter-ziel-anlegen` (3)
- `2026-12-10|gf|ziele-dezember|2026-12#woche3`
- `2026-12-10|gf|ziel-dezember|B08#woche3`
- `2026-12-10|gf|ziel-dezember|M16#woche3`

### `pm-katalog-preis` (3)
- `2026-12-10|projektmanager|katalog-preis|IGO-150#woche3`
- `2026-12-10|projektmanager|katalog-preis|IGO-175#woche3`
- `2026-12-10|projektmanager|katalog-preis|IGO-200#woche3`

### `mitarbeiter-ln` (3)
- `2026-12-11|k10-mitarbeiter-refus-heute-dokumentablage-unterschreiben#deckung`
- `2026-12-11|mitarbeiter|ln-unterschreiben|B03-dezember-M11#woche3`
- `2026-12-14|k10-mitarbeiter-refus-antr-lnrepository-entfernen#deckung`

### `fg-analyse` (3)
- `2026-12-11|fahrgemeinschaft|analyse|B08-2027-01-04#woche3`
- `2026-12-14|fahrgemeinschaft|analyse|B08-2027-01-05#woche3`
- `2026-12-16|fahrgemeinschaft|analyse|B08-2027-01-07#woche3`

### `lnb-sakra-kanal` (3)
- `2026-12-14|lnb|sakra-kanal|B08-KW01-2027#woche3`
- `2026-12-15|lnb|sakra-kanal|B08#woche3`
- `2026-12-16|lnb|sakra-kanal|B08-M09#woche3`

### `mitarbeiter-checkin` (2)
- `2026-11-26|k10-mitarbeiter-refus-antr-sonstigeantraegerepository-checkinbuchen#deckung`
- `2026-11-29|mitarbeiter|checkin-spaet|B03-M10#stoerung`

### `menue` (2)
- `2026-11-29|mitarbeiter|menue-tiroir|375px#v3`
- `2026-11-29|mitarbeiter|mobbar|375px#v3`

### `mitarbeiter-fahrgemeinschaft` (2)
- `2026-11-30|k10-mitarbeiter-refus-profil-fahrgemeinschaftenrepository-empfangbest#deckung`
- `2026-12-06|mitarbeiter|mitfahrt-absagen|B05-M02#stoerung`

### `fuhrpark-panne-melden-ma` (2)
- `2026-12-01|k10-mitarbeiter-refus-profil-fuhrparkrepository-pannemelden#deckung`
- `2026-12-12|mitarbeiter|panne-melden|KA-VT2603-M11#stoerung`

### `lohn-stundenloehne` (2)
- `2026-12-01|lohn|kondition-doppelklick|M08#stoerung`
- `2026-12-10|lohn|konditionen-setzen|M16#woche3`

### `mitarbeiter-chat-dispo` (2)
- `2026-12-02|k10-mitarbeiter-refus-chat-chatrepository-alsgelesen#deckung`
- `2026-12-13|mitarbeiter|chat-antwort-lesen|B08-anfahrt-M10#woche3`

### `material-nicht-angekommen` (2)
- `2026-12-02|mitarbeiter|material-nicht-erhalten|B07-signal-M04#stoerung`
- `2026-12-14|k10-mitarbeiter-refus-heute-materialrepository-nichterhaltenmelden#deckung`

### `mitarbeiter-push` (2)
- `2026-12-06|k10-mitarbeiter-refus-profil-notificationsrepository-savepushsubscrip#deckung`
- `2026-12-14|mitarbeiter|push-aktivieren|M16#woche3`

### `mitarbeiter-tausch` (2)
- `2026-12-10|k10-mitarbeiter-refus-antr-sonstigeantraegerepository-tauschzurueck#deckung`
- `2026-12-16|k10-mitarbeiter-refus-antr-sonstigeantraegerepository-antragstellen#deckung`

### `fuhrpark-periode-bearbeiten` (2)
- `2026-12-10|fuhrpark|fahrzeug-freigeben|KA-VT2603-B03#woche3`
- `2026-12-14|k10-kraftstoff-refus-fzzuord-fuhrparkrepository-zuordnungperiodebearb#deckung`

### `unterkunft-belegung-datum` (2)
- `2026-12-10|unterkunft|auszug|U02-M08-M11#woche3`
- `2026-12-11|unterkunft|auszug-anreisetag|U01-M10#stoerung`

### `pm-baustellen-uebernehmen` (2)
- `2026-12-11|projektmanager|baustelle-uebernehmen|B08#woche3`
- `2026-12-16|projektmanager|projekt-personal|B08#woche3`

### `fuhrpark-zuordnen-sofort` (2)
- `2026-12-11|fuhrpark|fahrzeuge-freigeben|flotte#woche3`
- `2026-12-12|k10-kraftstoff-refus-fzzuord-fuhrparkrepository-zuordnen#deckung`

### `fuhrpark-zuordnen-periode` (2)
- `2026-12-11|fuhrpark|fahrzeug-behalten|MA-VT2602-B08#woche3`
- `2026-12-13|k10-kraftstoff-refus-fzzuord-fuhrparkrepository-zuordnungperiodespeic#deckung`

### `material-message-equipe-jour` (2)
- `2026-12-11|material|team-mitteilung|B08-2027-01-04#woche3`
- `2026-12-16|material|team-mitteilung|B08-2027-01-08#woche3`

### `statistiker-vorschlag-entscheiden` (2)
- `2026-12-11|statistiker|kostenzuordnung|KA-VT2603-ohne-baustelle#woche3`
- `2026-12-16|statistiker|zuordnung-wiederholt|leasing-KA-VT2603#stoerung`

### `einsatzleiter-msgs-envoyer` (2)
- `2026-12-13|einsatzleiter|chat-antwort|B08-anfahrt-M10#woche3`
- `2026-12-14|einsatzleiter|chat-antwort|M02#woche3`

### `verwaltung-abwesenheit-telefonisch` (2)
- `2026-12-15|k10-mitarbeiter-refus-antr-abwesenheittor-erfassen#deckung`
- `2026-12-15|verwaltung|unterweisung-team|B08#woche3`

### `fuhrpark-postfach-hochladen` (2)
- `2026-12-15|fuhrpark|postfach-rechnung|KA-VT2603#woche3`
- `2026-12-16|fuhrpark|postfach-rechnung|KA-VT2603#woche3`

### `mitarbeiter-sakra-team` (1)
- `2026-11-26|k10-mitarbeiter-refus-plan-zeitbefundrepository-melden#deckung`

### `fuhrpark-qr-selfservice-ma` (1)
- `2026-11-26|k10-kraftstoff-refus-fzzuord-fuhrparkrepository-protokollanlegen#deckung`

### `einsatzleiter-wa-rueckmeldung` (1)
- `2026-11-26|einsatzleiter|zuruecknehmen|M10-KW48#stoerung`

### `kraftstoff-anfrage-motiv` (1)
- `2026-11-26|mitarbeiter|kraftstoff-motiv-lesen|nr1#v3`

### `kraftstoff-meine-woche` (1)
- `2026-11-26|mitarbeiter|meine-woche-lesen|M03#v3`

### `lage` (1)
- `2026-11-26|master|lage-briefing|master#v3`

### `kraftstoff-verbrauch-woche` (1)
- `2026-11-26|kraftstoff|verbrauch-woche-lesen|nr1#v3`

### `nachweis-panel` (1)
- `2026-11-27|einsatzleiter|nachweis-panel-lesen|M04#v3`

### `assistent-heute` (1)
- `2026-11-27|master|assistent-zahlen|10-fragen#v3`

### `unterkunft-uebersicht` (1)
- `2026-11-27|unterkunft|uebersicht-lesen|4-haeuser#v3`

### `buero-kalender` (1)
- `2026-11-27|lohn|buero-kalender-lesen|november#v3`

### `einsatzleiter-durch-nicht-durchgefuehrt` (1)
- `2026-11-28|einsatzleiter|nicht-durchgefuehrt|B05-M01#stoerung`

### `einsatzleiter-durch-zuruecknehmen` (1)
- `2026-11-28|einsatzleiter|feststellung-zuruecknehmen|B05-M01#stoerung`

### `assistent-befehl` (1)
- `2026-11-28|einsatzleiter|assistent-delegation|woche#v3`

### `machbarkeit` (1)
- `2026-11-28|projektmanager|machbarkeit-pruefen|auftrag#v3`

### `navigation` (1)
- `2026-11-28|einsatzleiter|adresse-im-pfad|kasten#v3`

### `fuhrpark-postfach-loeschen` (1)
- `2026-11-30|k10-kraftstoff-refus-fzpostfach-fuhrparkrepository-fahrzeugdokumentloesc#deckung`

### `datencenter-nachweis-paket` (1)
- `2026-11-30|master|nachweis-paket|B01#v3`

### `fuhrpark-ereignis-anlegen` (1)
- `2026-12-01|k10-kraftstoff-refus-fzereignis-fuhrparkrepository-ereignisspeichern#deckung`

### `ma-abweichung` (1)
- `2026-12-01|mitarbeiter|abweichung-melden|M08#v3`

### `nk-register` (1)
- `2026-12-01|qm|abweichung-empfangen|M08#v3`

### `fuhrpark-anfrage-ma` (1)
- `2026-12-02|k10-mitarbeiter-refus-profil-fuhrparkrepository-fahrzeuganfragestelle#deckung`

### `fuhrpark-ereignis-loeschen` (1)
- `2026-12-02|k10-kraftstoff-refus-fzereignis-fuhrparkrepository-ereignisloeschen#deckung`

### `mitarbeiter-fahrzeug` (1)
- `2026-12-03|k10-mitarbeiter-refus-profil-fuhrparkrepository-protokollanlegen#deckung`

### `fg-problem-melden-vorschlaege` (1)
- `2026-12-04|k10-mitarbeiter-refus-profil-fgproblemrepository-melden#deckung`

### `fuhrpark-versicherung-anlegen` (1)
- `2026-12-04|k10-kraftstoff-refus-fzversicherung-fuhrparkrepository-versicherungspeichern#deckung`

### `kraftstoff-erinnern` (1)
- `2026-12-04|kraftstoff|beleg-erinnern|nr22-M07#stoerung`

### `fuhrpark-versicherung-loeschen` (1)
- `2026-12-05|k10-kraftstoff-refus-fzversicherung-fuhrparkrepository-versicherungloeschen#deckung`

### `master-schreibrecht-case` (1)
- `2026-12-05|master|schreibrecht-entziehen|kraftstoff#stoerung`

### `master-schreibrecht-standard` (1)
- `2026-12-05|master|schreibrecht-standard|kraftstoff#stoerung`

### `material-ma-mitnehmen` (1)
- `2026-12-06|k10-mitarbeiter-refus-material-materialrepository-bewegungbuchen#deckung`

### `material-ma-rueckgabe-einreichen` (1)
- `2026-12-07|k10-mitarbeiter-refus-material-materialrepository-rueckgabeeinreichen#deckung`

### `fuhrpark-kfzkosten-loeschen` (1)
- `2026-12-07|k10-kraftstoff-refus-fzkosten-fuhrparkrepository-kfzkostenloeschen#deckung`

### `material-ma-uebergabe-bestaetigen` (1)
- `2026-12-08|k10-mitarbeiter-refus-material-materialrepository-uebergabebestaetigen#deckung`

### `mitarbeiter-tausch-antwort` (1)
- `2026-12-09|k10-mitarbeiter-refus-antr-sonstigeantraegerepository-tauschkollege#deckung`

### `fuhrpark-fahrzeug-anlegen` (1)
- `2026-12-09|k10-kraftstoff-refus-fzliste-fuhrparkrepository-speichern#deckung`

### `fuhrpark-fahrzeug-loeschen` (1)
- `2026-12-10|k10-kraftstoff-refus-fzliste-fuhrparkrepository-loeschen#deckung`

### `pm-projekt-anlegen` (1)
- `2026-12-10|projektmanager|projekt-anlegen|B08#woche3`

### `mitarbeiter-vorschuss` (1)
- `2026-12-10|mitarbeiter|vorschuss-antrag|M09#woche3`

### `mitarbeiter-material-zurueck` (1)
- `2026-12-10|mitarbeiter|rueckgabe-einreichen|B03-funk-M11#woche3`

### `verwaltung-stamm-nouveau-mitarbeiter` (1)
- `2026-12-10|verwaltung|mitarbeiter-anlegen|M16#woche3`

### `material-rueckgabe-freigeben` (1)
- `2026-12-10|material|rueckgabe-entscheiden|B03-funk#woche3`

### `lnb-sakra-anschreiben` (1)
- `2026-12-10|lnb|ln-anfordern|B03#woche3`

### `unterkunft-zuordnung-beenden` (1)
- `2026-12-10|unterkunft|zuordnung-beenden|U02-B03#woche3`

### `fuhrpark-verbrauch-einstellungen` (1)
- `2026-12-11|k10-kraftstoff-refus-fzliste-fuhrparkrepository-einstellungenspeicher#deckung`

### `unterkunft-einquartieren` (1)
- `2026-12-11|unterkunft|bett-doppelt|U01-M16-fuer-M10#stoerung`

### `einsatzleiter-plan-kasten-nommer` (1)
- `2026-12-11|einsatzleiter|baustelle-anlegen|B08#woche3`

### `chefin-vorschuss` (1)
- `2026-12-11|gf|vorschuss-entscheiden|M09#woche3`

### `verwaltung-dokument-pruefen` (1)
- `2026-12-11|verwaltung|dokumente-erfassen|M16#woche3`

### `lnb-klaerung-fragen` (1)
- `2026-12-11|lnb|klaerung-fragen|B03-2026-12-09#woche3`

### `master-ma-konto-einladen` (1)
- `2026-12-11|verwaltung|konto-einladen|M16#woche3`

### `einsatzleiter-durch-klaerung-ln` (1)
- `2026-12-11|einsatzleiter|klaerung-antworten|B03-2026-12-09#woche3`

### `lnb-klaerung-reponse-cloture` (1)
- `2026-12-11|lnb|klaerung-abschliessen|B03-2026-12-09#woche3`

### `lnb-akzeptieren` (1)
- `2026-12-11|lnb|ln-akzeptieren|B03-dezember#woche3`

### `lnb-box-akzeptieren` (1)
- `2026-12-11|lnb|box-akzeptieren|B03-KW50#woche3`

### `unterkunft-zuordnung-anlegen` (1)
- `2026-12-11|unterkunft|zuordnung-anlegen|U01-B08#woche3`

### `einsatzleiter-praesenz-kontrolle` (1)
- `2026-12-11|einsatzleiter|praesenz-abschluss|B03-2026-12-09#woche3`

### `einsatzleiter-todos-ziele-bericht` (1)
- `2026-12-11|einsatzleiter|bericht|B03-abschluss#woche3`

### `teamleiter-berichte-lesen` (1)
- `2026-12-11|teamleiter|bericht-lesen|B03-abschluss#woche3`

### `teamleiter-entscheidung-umsetzen` (1)
- `2026-12-11|teamleiter|wirkung-erfassen|B04#woche3`

### `verwaltung-datencenter-pruefen` (1)
- `2026-12-12|k10-material-refus-datencenter-datencenterrepository-bearbstatussetzen#deckung`

### `mitarbeiter-kraftstoff-anfrage` (1)
- `2026-12-13|k10-mitarbeiter-refus-antr-kraftstoffrepository-einreichen#deckung`

### `einsatzleiter-unbest-board-lecture` (1)
- `2026-12-13|einsatzleiter|unbest-erinnern|KW01-2027-M10#woche3`

### `verwaltung-datencenter-anfordern` (1)
- `2026-12-14|k10-material-refus-datencenter-datencenterrepository-unterlageanfordern#deckung`

### `fuhrpark-panne-erledigt` (1)
- `2026-12-14|fuhrpark|panne-erledigt|KA-VT2603#stoerung`

### `kraftstoff-annehmen` (1)
- `2026-12-14|kraftstoff|anfrage-offen-lesen|B08-M10#woche3`

### `verwaltung-schulung-anlegen` (1)
- `2026-12-14|verwaltung|unterweisung|M16#woche3`

### `fuhrpark-protokoll-unterschreiben` (1)
- `2026-12-14|fuhrpark|uebergabe-protokoll|MA-VT2602-M09#woche3`

### `verwaltung-stamm-mitarbeiter-entfernen` (1)
- `2026-12-14|verwaltung|austritt|U310-B#woche3`

### `mitarbeiter-verfuegbarkeit` (1)
- `2026-12-14|mitarbeiter|verfuegbarkeit|M07#woche3`

### `teamleiter-schwarzes-brett` (1)
- `2026-12-14|gf|aushang|jahresende#woche3`

### `einsatzleiter-unbest-erinnern` (1)
- `2026-12-14|einsatzleiter|erinnern|B08-KW01-2027#woche3`

### `fuhrpark-periode-loeschen` (1)
- `2026-12-15|k10-kraftstoff-refus-fzzuord-fuhrparkrepository-zuordnungperiodeloesc#deckung`

### `mitarbeiter-krank` (1)
- `2026-12-15|mitarbeiter|krankmeldung|1415-M02#stoerung`

### `einsatzleiter-antr-krank-decider` (1)
- `2026-12-15|einsatzleiter|krankmeldung-entscheiden|M02-1415#stoerung`

### `einsatzleiter-freigabe-decider` (1)
- `2026-12-15|einsatzleiter|keine-schicht-betroffen|M02-1415#stoerung`

### `lohn-klaerung-anlegen` (1)
- `2026-12-15|lohn|klaerung-anlegen|M09-2026-12-14#woche3`

### `lohn-klaerung-fragen` (1)
- `2026-12-15|lohn|klaerung-fragen|M09-2026-12-14#woche3`

### `statistiker-leistungszeitraum` (1)
- `2026-12-15|statistiker|zeitraum-uebernehmen|RE-VT2609-9003-N1#woche3`

### `pm-aushang-veroeffentlichen` (1)
- `2026-12-15|projektmanager|aushang|B08#woche3`

### `einsatzleiter-durch-klaerung-lohn` (1)
- `2026-12-15|einsatzleiter|klaerung-antworten|M09-2026-12-14#woche3`

### `lohn-klaerung-geklaert` (1)
- `2026-12-15|lohn|klaerung-geklaert|M09-2026-12-14#woche3`

### `lohn-klaerung-freigeben` (1)
- `2026-12-15|lohn|klaerung-freigeben|M09-2026-12-14#woche3`

### `unterkunft-msgs` (1)
- `2026-12-15|unterkunft|nachricht|U01-M16#woche3`

### `lohn-nachweis-pdf` (1)
- `2026-12-16|lohn|stundenzettel-november|M14#woche3`

### `master-mois-reouvrir` (1)
- `2026-12-16|master|monat-oeffnen|2026-10-befund#woche3`

### `lohn-abzuege-vorschuss` (1)
- `2026-12-16|lohn|vorschuss-abziehen|M09#woche3`


## FAMILLE B, ancre introuvable PARTOUT (ni code ni fiche) : 84 ancres, 111 gestes

### `tutorial` (20)
- `2026-11-29|master|tutorial-start|alle-profile#v3`
- `2026-11-29|master|tutorial-kapitel|adm-konten-rechte#v3`
- `2026-11-29|gf|tutorial-kapitel|gf-stand-des-hauses#v3`
- `2026-11-29|teamleiter|tutorial-kapitel|tl-durchfuehrung-pruefen#v3`
- `2026-11-29|einsatzleiter|tutorial-kapitel|el-wochenplan#v3`
- `2026-11-29|lohn|tutorial-kapitel|lohn-stunden-pruefen#v3`
- `2026-11-29|verwaltung|tutorial-kapitel|vw-wer-ist-planbar#v3`
- `2026-11-29|material|tutorial-kapitel|mat-woche#v3`
- `2026-11-29|fuhrpark|tutorial-kapitel|fp-fahrzeuge#v3`
- `2026-11-29|kraftstoff|tutorial-kapitel|kf-anfrage-entscheiden#v3`
- `2026-11-29|unterkunft|tutorial-kapitel|uk-wer-braucht-ein-bett#v3`
- `2026-11-29|fahrgemeinschaft|tutorial-kapitel|fg-abfahrten#v3`
- `2026-11-29|statistiker|tutorial-kapitel|st-wirtschaft#v3`
- `2026-11-29|lnb|tutorial-kapitel|lnb-postfach-lesen#v3`
- `2026-11-29|projektmanager|tutorial-kapitel|pm-projekt-lesen#v3`
- `2026-11-29|qm|tutorial-kapitel|qm-abweichung#v3`
- `2026-11-29|master|tutorial-null-schreiben|uebungsmodus#v3`
- `2026-11-29|master|demo-daten|showroom#v3`
- `2026-11-29|master|tutorial-telefon|375px#v3`
- `2026-11-29|mitarbeiter|tutorial-kapitel|ma-heute#v3`

### `aufgabe-panel-pruefen` (7)
- `2026-12-10|teamleiter|aufgabe-pruefen|M16-verwaltung#woche3`
- `2026-12-10|teamleiter|aufgabe-pruefen|M16-lohn#woche3`
- `2026-12-11|qm|abnahme-geprueft|sieben#woche3`
- `2026-12-11|teamleiter|aufgabe-pruefen|onboarding-M16#woche3`
- `2026-12-14|teamleiter|aufgabe-pruefen|M16-unterweisung#woche3`
- `2026-12-15|teamleiter|aufgabe-pruefen|M16-onboarding#woche3`
- `2026-12-16|teamleiter|aufgabe-pruefen|M16#woche3`

### `aufgabe-panel-erledigen` (6)
- `2026-12-10|verwaltung|aufgabe-erledigt|M16#woche3`
- `2026-12-10|lohn|aufgabe-erledigt|M16#woche3`
- `2026-12-11|verwaltung|aufgabe-erledigt|onboarding-M16#woche3`
- `2026-12-14|verwaltung|aufgabe-erledigt|M16-unterweisung#woche3`
- `2026-12-15|einsatzleiter|aufgabe-erledigt|M16-onboarding#woche3`
- `2026-12-16|verwaltung|aufgabe-erledigt|M16#woche3`

### `nk.geste.schliessen` (5)
- `2026-11-26|k10-material-refus-abweichungen-nichtkonformitaetenrepository-schliessen#deckung`
- `2026-12-01|k10-lohn-refus-abweichungen-nichtkonformitaetenrepository-schliessen#deckung`
- `2026-12-03|k10-fuhrpark-refus-abweichungen-nichtkonformitaetenrepository-schliessen#deckung`
- `2026-12-06|qm|t7-7-qm-freigabe|nk#v3`
- `2026-12-09|k10-kraftstoff-refus-abweichungen-nichtkonformitaetenrepository-schliessen#deckung`

### `nk.geste.bewerten` (4)
- `2026-12-02|k10-fuhrpark-refus-abweichungen-nichtkonformitaetenrepository-bewerten#deckung`
- `2026-12-08|k10-kraftstoff-refus-abweichungen-nichtkonformitaetenrepository-bewerten#deckung`
- `2026-12-15|qm|nk-bewerten|B03#woche3`
- `2026-12-16|k10-material-refus-abweichungen-nichtkonformitaetenrepository-bewerten#deckung`

### `nk.geste.sofort` (3)
- `2026-12-04|k10-fuhrpark-refus-abweichungen-nichtkonformitaetenrepository-sofortmass#deckung`
- `2026-12-10|k10-kraftstoff-refus-abweichungen-nichtkonformitaetenrepository-sofortmass#deckung`
- `2026-12-15|einsatzleiter|sofortmassnahme|B03#woche3`

### `master-gate-sweep` (2)
- `2026-11-29|teamleiter|falscher-akteur|dokumentation-schwellen#v3`
- `2026-11-29|statistiker|falscher-akteur|datencenter-anfordern#v3`

### `nk.geste.massnahme` (2)
- `2026-11-30|k10-lohn-refus-abweichungen-nichtkonformitaetenrepository-massnahmeh#deckung`
- `2026-12-16|qm|massnahme|B03#woche3`

### `authgate` (1)
- `2026-11-26|mitarbeiter|anmeldung-lesen|M01#v3`

### `material-qr` (1)
- `2026-11-26|material|qr-kamera-erlaubnis|ausgabe#v3`

### `fuhrpark-zuordnung` (1)
- `2026-11-26|fuhrpark|zuordnen|F-VT2601-M03#v3`

### `gf-ziele` (1)
- `2026-11-26|gf|cockpit-lesen|ziele#v3`

### `baustellen-checkliste.material` (1)
- `2026-11-26|einsatzleiter|checkliste-lesen|B01#v3`

### `teamleiter-aufgaben` (1)
- `2026-11-26|teamleiter|aufgaben-lesen|16-konten#v3`

### `planungsassistent` (1)
- `2026-11-26|einsatzleiter|woche-vorschlagen|kw49#v3`

### `planungsassistent.woche` (1)
- `2026-11-26|einsatzleiter|vorschlag-annehmen|kw49#v3`

### `einsatzleiter-durchfuehrung` (1)
- `2026-11-26|einsatzleiter|referenz-durchfuehrung-lesen|M04#v3`

### `zeiterfassung.tabelle` (1)
- `2026-11-26|einsatzleiter|zeiterfassung-lesen|M04#v3`

### `ma-tab.baustellen` (1)
- `2026-11-26|mitarbeiter|ma-tab-lesen|baustellen#v3`

### `ma-tab.bericht` (1)
- `2026-11-26|mitarbeiter|ma-tab-lesen|baustellen#v3`

### `ma-tab.daten` (1)
- `2026-11-26|mitarbeiter|ma-tab-lesen|baustellen#v3`

### `ma-tab.dispo` (1)
- `2026-11-26|mitarbeiter|ma-tab-lesen|baustellen#v3`

### `ma-tab.ma` (1)
- `2026-11-26|mitarbeiter|ma-tab-lesen|baustellen#v3`

### `ma-tab.profil` (1)
- `2026-11-26|mitarbeiter|ma-tab-lesen|baustellen#v3`

### `ma-tab.renta` (1)
- `2026-11-26|mitarbeiter|ma-tab-lesen|baustellen#v3`

### `ma-tab.stunden` (1)
- `2026-11-26|mitarbeiter|ma-tab-lesen|baustellen#v3`

### `fg-startpunkt` (1)
- `2026-11-27|fahrgemeinschaft|startpunkt-unterkunft-lesen|adressen#v3`

### `verwaltung-dokumente` (1)
- `2026-11-27|verwaltung|radar-lesen|M12-M06#v3`

### `wochenplan.zusatz` (1)
- `2026-11-27|einsatzleiter|schicht-zusatz|B01-M04#v3`

### `assistent.stimme` (1)
- `2026-11-27|master|assistent-vorlesen|antwort#v3`

### `verwaltung-pruefungsschein` (1)
- `2026-11-27|verwaltung|pruefungsschein-lesen|funktionen#v3`

### `monatsabschluss.oktober` (1)
- `2026-11-27|lohn|oktober-gesperrt|buero#v3`

### `unterkunft.entfernung` (1)
- `2026-11-27|unterkunft|entfernung-berechnen|U01-B02#v3`

### `lnw-vorbereitung.bemerkung` (1)
- `2026-11-27|lnb|bemerkung-lesen|B03#v3`

### `mitarbeiter-krankmeldung` (1)
- `2026-11-27|mitarbeiter|au-fehlt-lesen|M10#v3`

### `gf-vorschuss` (1)
- `2026-11-27|gf|vorschuss-motiv-lesen|M04#v3`

### `verfall-zurueck-2026` (1)
- `2026-11-27|verwaltung|funktion|verwaltung-verfall-aufheben#v3`

### `schwarzes-brett` (1)
- `2026-11-27|gf|aushang-lesungen-lesen|brett#v3`

### `mitarbeiter-tankbeleg` (1)
- `2026-11-27|mitarbeiter|tankbeleg-lesen|nr1#v3`

### `ma-tab.zeit` (1)
- `2026-11-27|mitarbeiter|ma-tab-lesen|zeit#v3`

### `navigation.link` (1)
- `2026-11-28|einsatzleiter|link-kopieren|kasten#v3`

### `kraftstoff-lohnabzug` (1)
- `2026-11-28|kraftstoff|lohnabzug-bereit-lesen|M03#v3`

### `wochenplan.import` (1)
- `2026-11-28|einsatzleiter|import-kw49|73-zeilen#v3`

### `navg.datencenter` (1)
- `2026-11-28|master|ansicht-oeffnen|datencenter#v3`

### `navg.ueberwachung` (1)
- `2026-11-28|master|ansicht-oeffnen|datencenter#v3`

### `navg.monat` (1)
- `2026-11-28|master|ansicht-oeffnen|datencenter#v3`

### `navg.finanzen` (1)
- `2026-11-28|master|ansicht-oeffnen|datencenter#v3`

### `navg.rentab` (1)
- `2026-11-28|master|ansicht-oeffnen|datencenter#v3`

### `navg.defizit` (1)
- `2026-11-28|master|ansicht-oeffnen|datencenter#v3`

### `navg.plan` (1)
- `2026-11-28|master|ansicht-oeffnen|datencenter#v3`

### `navg.quartal` (1)
- `2026-11-28|master|ansicht-oeffnen|datencenter#v3`

### `mitarbeiter-rueckgabe` (1)
- `2026-11-28|mitarbeiter|rueckgabe-kette|a03#v3`

### `navg.material` (1)
- `2026-11-29|master|vue-oeffnen|material#v3`

### `navg.unbest` (1)
- `2026-11-29|master|vue-oeffnen|unbest#v3`

### `navg.lohnauto` (1)
- `2026-11-29|master|vue-oeffnen|lohnauto#v3`

### `navg.lohn` (1)
- `2026-11-29|master|vue-oeffnen|lohn#v3`

### `navg.loehne` (1)
- `2026-11-29|master|vue-oeffnen|loehne#v3`

### `navg.projekte` (1)
- `2026-11-29|master|vue-oeffnen|projekte#v3`

### `navg.stamm` (1)
- `2026-11-29|master|vue-oeffnen|stamm#v3`

### `navg.bestaetigungen` (1)
- `2026-11-29|master|vue-oeffnen|bestaetigungen#v3`

### `mitarbeiter-au-upload` (1)
- `2026-11-30|mitarbeiter|au-nachreichen|M10#v3`

### `fuhrpark-kosten` (1)
- `2026-11-30|fuhrpark|kfz-kosten-lesen|tag#v3`

### `statistik-zuordnung` (1)
- `2026-11-30|statistiker|kfz-zuordnung-lesen|vague#v3`

### `navg.kosten` (1)
- `2026-11-30|master|ansicht-oeffnen|kosten#v3`

### `unterkunft.waechter` (1)
- `2026-12-01|unterkunft|waechter-lesen|entscheidung#v3`

### `tankgeld.alarm` (1)
- `2026-12-01|mitarbeiter|tankgeld-mehrtaegig|M04#v3`

### `rechte-live` (1)
- `2026-12-01|kraftstoff|annehmen-wieder-erlaubt|nr26#v3`

### `einsatzleiter-antrag-krank` (1)
- `2026-12-01|einsatzleiter|krank-entscheiden|M14#v3`

### `planungsassistent.ersatz` (1)
- `2026-12-01|einsatzleiter|ersatz-vorschlagen|krank#v3`

### `fuhrpark-ereignis` (1)
- `2026-12-01|fuhrpark|panne-stufen-lesen|N-VT2606#v3`

### `unterkunft-vertrag` (1)
- `2026-12-01|unterkunft|vertrag-lesen|U01-dezember#v3`

### `unterkunft-belegung` (1)
- `2026-12-01|einsatzleiter|bett-doppelt|U01#v3`

### `pruefassistent` (1)
- `2026-12-01|lohn|pruefassistent-lesen|tankgeld#v3`

### `dokument-regel` (1)
- `2026-12-02|verwaltung|dokument-regel-lesen|M06#v3`

### `nk-register.schritte` (1)
- `2026-12-02|qm|nk-bewerten|M08#v3`

### `nk-massnahme` (1)
- `2026-12-02|qm|nk-massnahme|M08#v3`

### `kasten.loeschen` (1)
- `2026-12-02|einsatzleiter|zeile-loeschen|B05-M02#v3`

### `wochenplan.refus-dokument` (1)
- `2026-12-02|einsatzleiter|zelle-dokument-refus|M06#v3`

### `cas-zwei-sitzungen` (1)
- `2026-12-02|master|cas-verlauf-lesen|5-module#v3`

### `material-verlust` (1)
- `2026-12-02|material|verlust|a14#v3`

### `material-storno` (1)
- `2026-12-02|material|doppel-ausgabe|scan#v3`

### `material-schaden` (1)
- `2026-12-02|mitarbeiter|schaden-rueckgabe|a07#v3`

### `nk.geste.wirksamkeit` (1)
- `2026-12-06|qm|t7-6-wirksamkeit|nk#v3`

### `machbarkeit.annehmen-0` (1)
- `2026-12-10|gf|variante-annehmen|B08#woche3`


## Listes plates

### Famille A (241 gestes)
```
2026-11-26|einsatzleiter|zuruecknehmen|M10-KW48#stoerung
2026-11-26|k10-kraftstoff-refus-fzzuord-fuhrparkrepository-protokollanlegen#deckung
2026-11-26|k10-lohn-refus-quartal-planungrepository-writeindex#deckung
2026-11-26|k10-mitarbeiter-refus-antr-sonstigeantraegerepository-checkinbuchen#deckung
2026-11-26|k10-mitarbeiter-refus-plan-zeitbefundrepository-melden#deckung
2026-11-26|kraftstoff|verbrauch-woche-lesen|nr1#v3
2026-11-26|master|lage-briefing|master#v3
2026-11-26|mitarbeiter|kraftstoff-motiv-lesen|nr1#v3
2026-11-26|mitarbeiter|meine-woche-lesen|M03#v3
2026-11-26|mitarbeiter|schicht-ablehnen|B02-1300-M10#stoerung
2026-11-27|einsatzleiter|nachweis-panel-lesen|M04#v3
2026-11-27|lohn|buero-kalender-lesen|november#v3
2026-11-27|master|assistent-zahlen|10-fragen#v3
2026-11-27|unterkunft|uebersicht-lesen|4-haeuser#v3
2026-11-28|einsatzleiter|adresse-im-pfad|kasten#v3
2026-11-28|einsatzleiter|assistent-delegation|woche#v3
2026-11-28|einsatzleiter|feststellung-zuruecknehmen|B05-M01#stoerung
2026-11-28|einsatzleiter|nicht-durchgefuehrt|B05-M01#stoerung
2026-11-28|projektmanager|machbarkeit-pruefen|auftrag#v3
2026-11-29|einsatzleiter|nav-favoriten|unbest#v3
2026-11-29|einsatzleiter|nav-lupe|sahin#v3
2026-11-29|einsatzleiter|nav-tasten|kurz#v3
2026-11-29|mitarbeiter|checkin-spaet|B03-M10#stoerung
2026-11-29|mitarbeiter|menue-tiroir|375px#v3
2026-11-29|mitarbeiter|mobbar|375px#v3
2026-11-30|fuhrpark|fuehrerschein-kontrolle|M13#stoerung
2026-11-30|fuhrpark|fuehrerschein-korrigieren|M13#stoerung
2026-11-30|k10-fuhrpark-refus-quartal-planungrepository-writeweek#deckung
2026-11-30|k10-kraftstoff-refus-fzpostfach-fuhrparkrepository-fahrzeugdokumentloesc#deckung
2026-11-30|k10-mitarbeiter-refus-chat-chatrepository-nachrichtzuruecknehmen#deckung
2026-11-30|k10-mitarbeiter-refus-profil-fahrgemeinschaftenrepository-empfangbest#deckung
2026-11-30|master|nachweis-paket|B01#v3
2026-12-01|k10-kraftstoff-refus-fzereignis-fuhrparkrepository-ereignisspeichern#deckung
2026-12-01|k10-mitarbeiter-refus-chat-chatrepository-senden#deckung
2026-12-01|k10-mitarbeiter-refus-profil-fuhrparkrepository-pannemelden#deckung
2026-12-01|lohn|kondition-doppelklick|M08#stoerung
2026-12-01|mitarbeiter|abweichung-melden|M08#v3
2026-12-01|qm|abweichung-empfangen|M08#v3
2026-12-02|k10-kraftstoff-refus-fzereignis-fuhrparkrepository-ereignisloeschen#deckung
2026-12-02|k10-material-refus-assistent-planungrepository-writeweekzusammengefue#deckung
2026-12-02|k10-mitarbeiter-refus-chat-chatrepository-alsgelesen#deckung
2026-12-02|k10-mitarbeiter-refus-profil-fuhrparkrepository-fahrzeuganfragestelle#deckung
2026-12-02|mitarbeiter|material-nicht-erhalten|B07-signal-M04#stoerung
2026-12-03|k10-kraftstoff-refus-fzereignis-fuhrparkrepository-pannestatussetzen#deckung
2026-12-03|k10-material-refus-quartal-planungrepository-writeindex#deckung
2026-12-03|k10-mitarbeiter-refus-chat-anschlaegerepository-alsgelesen#deckung
2026-12-03|k10-mitarbeiter-refus-profil-fuhrparkrepository-protokollanlegen#deckung
2026-12-04|k10-kraftstoff-refus-fzversicherung-fuhrparkrepository-versicherungspeichern#deckung
2026-12-04|k10-material-refus-quartal-planungrepository-writeweek#deckung
2026-12-04|k10-mitarbeiter-refus-material-planungrepository-writeweekzusammengefue#deckung
2026-12-04|k10-mitarbeiter-refus-profil-fgproblemrepository-melden#deckung
2026-12-04|kraftstoff|beleg-erinnern|nr22-M07#stoerung
2026-12-05|k10-kraftstoff-refus-assistent-planungrepository-writeweekzusammengefue#deckung
2026-12-05|k10-kraftstoff-refus-fzversicherung-fuhrparkrepository-versicherungloeschen#deckung
2026-12-05|k10-mitarbeiter-refus-material-planungrepository-writeweek#deckung
2026-12-05|k10-mitarbeiter-refus-profil-notificationsrepository-sende#deckung
2026-12-05|master|schreibrecht-entziehen|kraftstoff#stoerung
2026-12-05|master|schreibrecht-standard|kraftstoff#stoerung
2026-12-06|k10-kraftstoff-refus-fzkosten-fuhrparkrepository-kfzkostenspeichern#deckung
2026-12-06|k10-kraftstoff-refus-quartal-planungrepository-writeindex#deckung
2026-12-06|k10-mitarbeiter-refus-material-materialrepository-bewegungbuchen#deckung
2026-12-06|k10-mitarbeiter-refus-profil-notificationsrepository-savepushsubscrip#deckung
2026-12-06|mitarbeiter|mitfahrt-absagen|B05-M02#stoerung
2026-12-07|fuhrpark|kfzkosten-bezeichnung-zurueck|reifenwechsel#stoerung
2026-12-07|fuhrpark|kfzkosten-bezeichnung|reifenwechsel#stoerung
2026-12-07|fuhrpark|kfzkosten-doppelklick|reifenwechsel#stoerung
2026-12-07|k10-kraftstoff-refus-fzkosten-fuhrparkrepository-kfzkostenloeschen#deckung
2026-12-07|k10-kraftstoff-refus-quartal-planungrepository-writeweek#deckung
2026-12-07|k10-mitarbeiter-refus-material-materialrepository-rueckgabeeinreichen#deckung
2026-12-08|k10-mitarbeiter-refus-material-materialrepository-uebergabebestaetigen#deckung
2026-12-08|lnb|rechnung-doppelklick|RE-9003-N1#stoerung
2026-12-08|lnb|rechnung-november-reklick|RE-9003#stoerung
2026-12-09|k10-kraftstoff-refus-fzliste-fuhrparkrepository-speichern#deckung
2026-12-09|k10-mitarbeiter-refus-antr-sonstigeantraegerepository-tauschkollege#deckung
2026-12-10|einsatzleiter|zeile-entfernen|B03-1012-M10#stoerung
2026-12-10|einsatzleiter|zeile-hinzufuegen|B03-1012-M10#stoerung
2026-12-10|fuhrpark|fahrzeug-freigeben|KA-VT2603-B03#woche3
2026-12-10|gf|urlaub-entscheiden|M02#woche3
2026-12-10|gf|ziel-dezember|B08#woche3
2026-12-10|gf|ziel-dezember|M16#woche3
2026-12-10|gf|ziele-dezember|2026-12#woche3
2026-12-10|k10-kraftstoff-refus-fzliste-fuhrparkrepository-loeschen#deckung
2026-12-10|k10-mitarbeiter-refus-antr-sonstigeantraegerepository-tauschzurueck#deckung
2026-12-10|lnb|ln-anfordern|B03#woche3
2026-12-10|lohn|konditionen-setzen|M16#woche3
2026-12-10|material|rueckgabe-entscheiden|B03-funk#woche3
2026-12-10|mitarbeiter|chat-lohn|M06#woche3
2026-12-10|mitarbeiter|rueckgabe-einreichen|B03-funk-M11#woche3
2026-12-10|mitarbeiter|schicht-ablehnen|B03-1012-M10#stoerung
2026-12-10|mitarbeiter|urlaub-antrag|M02#woche3
2026-12-10|mitarbeiter|vorschuss-antrag|M09#woche3
2026-12-10|projektmanager|katalog-preis|IGO-150#woche3
2026-12-10|projektmanager|katalog-preis|IGO-175#woche3
2026-12-10|projektmanager|katalog-preis|IGO-200#woche3
2026-12-10|projektmanager|projekt-anlegen|B08#woche3
2026-12-10|teamleiter|abnahme-aufgaben|sieben#woche3
2026-12-10|teamleiter|onboarding-aufgaben|M16#woche3
2026-12-10|teamleiter|onboarding-aufgabe|KA-VT2603#woche3
2026-12-10|teamleiter|onboarding-aufgabe|M16-einsatz#woche3
2026-12-10|teamleiter|onboarding-aufgabe|M16-lohn#woche3
2026-12-10|unterkunft|auszug|U02-M08-M11#woche3
2026-12-10|unterkunft|zuordnung-beenden|U02-B03#woche3
2026-12-10|verwaltung|mitarbeiter-anlegen|M16#woche3
2026-12-11|einsatzleiter|baustelle-anlegen|B08#woche3
2026-12-11|einsatzleiter|bericht|B03-abschluss#woche3
2026-12-11|einsatzleiter|klaerung-antworten|B03-2026-12-09#woche3
2026-12-11|einsatzleiter|material-planen|B08#woche3
2026-12-11|einsatzleiter|praesenz-abschluss|B03-2026-12-09#woche3
2026-12-11|einsatzleiter|woche-planen|KW01-2027-B08#woche3
2026-12-11|fahrgemeinschaft|analyse|B08-2027-01-04#woche3
2026-12-11|fuhrpark|fahrzeug-behalten|MA-VT2602-B08#woche3
2026-12-11|fuhrpark|fahrzeuge-freigeben|flotte#woche3
2026-12-11|fuhrpark|kfz-kosten|KA-VT2603-2026-12-11#woche3
2026-12-11|gf|urlaub-entscheiden|M05#woche3
2026-12-11|gf|urlaub-entscheiden|M13#woche3
2026-12-11|gf|vorschuss-entscheiden|M09#woche3
2026-12-11|k10-kraftstoff-refus-fzliste-fuhrparkrepository-einstellungenspeicher#deckung
2026-12-11|k10-mitarbeiter-refus-heute-dokumentablage-unterschreiben#deckung
2026-12-11|lnb|box-akzeptieren|B03-KW50#woche3
2026-12-11|lnb|klaerung-abschliessen|B03-2026-12-09#woche3
2026-12-11|lnb|klaerung-fragen|B03-2026-12-09#woche3
2026-12-11|lnb|ln-akzeptieren|B03-dezember#woche3
2026-12-11|material|team-mitteilung|B08-2027-01-04#woche3
2026-12-11|mitarbeiter|ln-unterschreiben|B03-dezember-M11#woche3
2026-12-11|mitarbeiter|urlaub-antrag|M05-2026-12-21#woche3
2026-12-11|mitarbeiter|urlaub-antrag|M13-2026-12-21#woche3
2026-12-11|projektmanager|baustelle-uebernehmen|B08#woche3
2026-12-11|statistiker|kostenzuordnung|KA-VT2603-ohne-baustelle#woche3
2026-12-11|teamleiter|bericht-lesen|B03-abschluss#woche3
2026-12-11|teamleiter|wirkung-erfassen|B04#woche3
2026-12-11|unterkunft|auszug-anreisetag|U01-M10#stoerung
2026-12-11|unterkunft|bett-doppelt|U01-M16-fuer-M10#stoerung
2026-12-11|unterkunft|zahlung|U03-2026-12#woche3
2026-12-11|unterkunft|zuordnung-anlegen|U01-B08#woche3
2026-12-11|verwaltung|dokumente-erfassen|M16#woche3
2026-12-11|verwaltung|konto-einladen|M16#woche3
2026-12-12|fahrgemeinschaft|einsteigen|B08-2027-01-04-M06#woche3
2026-12-12|fahrgemeinschaft|einsteigen|B08-2027-01-05-M06#woche3
2026-12-12|fahrgemeinschaft|einsteigen|B08-2027-01-06-M06#woche3
2026-12-12|fahrgemeinschaft|einsteigen|B08-2027-01-07-M06#woche3
2026-12-12|fahrgemeinschaft|einsteigen|B08-2027-01-08-M06#woche3
2026-12-12|fahrgemeinschaft|fahrt-anlegen|B08-2027-01-05#woche3
2026-12-12|fahrgemeinschaft|fahrt-anlegen|B08-2027-01-06#woche3
2026-12-12|fahrgemeinschaft|fahrt-anlegen|B08-2027-01-07#woche3
2026-12-12|fahrgemeinschaft|fahrt-anlegen|B08-2027-01-08#woche3
2026-12-12|fahrgemeinschaft|fg-anlegen|B08#woche3
2026-12-12|fuhrpark|panne-an-leitung|KA-VT2603#stoerung
2026-12-12|fuhrpark|panne-schaetzen|KA-VT2603#stoerung
2026-12-12|k10-kraftstoff-refus-fzzuord-fuhrparkrepository-zuordnen#deckung
2026-12-12|k10-material-refus-datencenter-datencenterrepository-bearbstatussetzen#deckung
2026-12-12|master|datensicherung|vollbackup#woche3
2026-12-12|mitarbeiter|chat|B08-M09#woche3
2026-12-12|mitarbeiter|panne-melden|KA-VT2603-M11#stoerung
2026-12-12|mitarbeiter|urlaub-antrag|M04#woche3
2026-12-12|unterkunft|zahlung|U01-2026-12#woche3
2026-12-12|unterkunft|zahlung|U02-2026-12#woche3
2026-12-12|unterkunft|zahlung|U04-2026-12#woche3
2026-12-13|einsatzleiter|chat-antwort|B08-anfahrt-M10#woche3
2026-12-13|einsatzleiter|planen-vor-unterweisung|B08-0401-M16#stoerung
2026-12-13|einsatzleiter|unbest-erinnern|KW01-2027-M10#woche3
2026-12-13|einsatzleiter|zeile-zuruecknehmen|B08-0401-M16#stoerung
2026-12-13|k10-kraftstoff-refus-fzzuord-fuhrparkrepository-zuordnungperiodespeic#deckung
2026-12-13|k10-mitarbeiter-refus-antr-kraftstoffrepository-einreichen#deckung
2026-12-13|master|backup-woche|KW50#woche3
2026-12-13|mitarbeiter|chat-antwort-lesen|B08-anfahrt-M10#woche3
2026-12-13|mitarbeiter|chat-einsatzleitung|B08-anfahrt-M10#woche3
2026-12-13|mitarbeiter|schicht-bestaetigen|B08-2027-01-04-M06#woche3
2026-12-13|mitarbeiter|woche-bestaetigen|KW01-2027-M04#woche3
2026-12-13|mitarbeiter|woche-bestaetigen|KW01-2027-M06#woche3
2026-12-13|mitarbeiter|woche-bestaetigen|KW01-2027-M09#woche3
2026-12-13|mitarbeiter|woche-bestaetigen|KW01-2027-M10#woche3
2026-12-13|teamleiter|aufgabe-unterweisung|M16#stoerung
2026-12-14|einsatzleiter|chat-antwort|M02#woche3
2026-12-14|einsatzleiter|erinnern|B08-KW01-2027#woche3
2026-12-14|einsatzleiter|plan-endgueltig|B08-KW01-2027#woche3
2026-12-14|fahrgemeinschaft|analyse|B08-2027-01-05#woche3
2026-12-14|fuhrpark|panne-erledigt|KA-VT2603#stoerung
2026-12-14|fuhrpark|uebergabe-protokoll|MA-VT2602-M09#woche3
2026-12-14|gf|aushang|jahresende#woche3
2026-12-14|gf|urlaub-entscheiden|M06#woche3
2026-12-14|k10-kraftstoff-refus-fzzuord-fuhrparkrepository-zuordnungperiodebearb#deckung
2026-12-14|k10-lohn-refus-assistent-planungrepository-writeweek#deckung
2026-12-14|k10-material-refus-datencenter-datencenterrepository-unterlageanfordern#deckung
2026-12-14|k10-mitarbeiter-refus-antr-lnrepository-entfernen#deckung
2026-12-14|k10-mitarbeiter-refus-heute-materialrepository-nichterhaltenmelden#deckung
2026-12-14|kraftstoff|anfrage-offen-lesen|B08-M10#woche3
2026-12-14|lnb|sakra-kanal|B08-KW01-2027#woche3
2026-12-14|mitarbeiter|aushang-gelesen|M01#woche3
2026-12-14|mitarbeiter|aushang-gelesen|M03#woche3
2026-12-14|mitarbeiter|chat-einsatzleitung|M02#woche3
2026-12-14|mitarbeiter|push-aktivieren|M16#woche3
2026-12-14|mitarbeiter|urlaub-antrag|M06#woche3
2026-12-14|mitarbeiter|verfuegbarkeit|M07#woche3
2026-12-14|verwaltung|austritt|U310-B#woche3
2026-12-14|verwaltung|unterweisung|M16#woche3
2026-12-15|einsatzleiter|keine-schicht-betroffen|M02-1415#stoerung
2026-12-15|einsatzleiter|klaerung-antworten|M09-2026-12-14#woche3
2026-12-15|einsatzleiter|krankmeldung-entscheiden|M02-1415#stoerung
2026-12-15|fuhrpark|postfach-rechnung|KA-VT2603#woche3
2026-12-15|gf|urlaub-entscheiden|M07#woche3
2026-12-15|gf|urlaub-entscheiden|M12#woche3
2026-12-15|k10-kraftstoff-refus-fzzuord-fuhrparkrepository-zuordnungperiodeloesc#deckung
2026-12-15|k10-mitarbeiter-refus-antr-abwesenheittor-erfassen#deckung
2026-12-15|k10-mitarbeiter-refus-plan-bestaetigungrepository-antwort#deckung
2026-12-15|lnb|sakra-kanal|B08#woche3
2026-12-15|lohn|klaerung-anlegen|M09-2026-12-14#woche3
2026-12-15|lohn|klaerung-fragen|M09-2026-12-14#woche3
2026-12-15|lohn|klaerung-freigeben|M09-2026-12-14#woche3
2026-12-15|lohn|klaerung-geklaert|M09-2026-12-14#woche3
2026-12-15|material|position-status|B08-2027-01-05#woche3
2026-12-15|mitarbeiter|aushang-gelesen|B08-M16#woche3
2026-12-15|mitarbeiter|aushang-gelesen|jahresende-M04#woche3
2026-12-15|mitarbeiter|krankmeldung|1415-M02#stoerung
2026-12-15|mitarbeiter|lohn-frage|M03#woche3
2026-12-15|mitarbeiter|plan-lesen|B08-M16#woche3
2026-12-15|mitarbeiter|urlaub-antrag|M07#woche3
2026-12-15|mitarbeiter|urlaub-antrag|M12#woche3
2026-12-15|projektmanager|aushang|B08#woche3
2026-12-15|statistiker|zeitraum-uebernehmen|RE-VT2609-9003-N1#woche3
2026-12-15|unterkunft|nachricht|U01-M16#woche3
2026-12-15|verwaltung|unterweisung-team|B08#woche3
2026-12-16|fahrgemeinschaft|analyse|B08-2027-01-07#woche3
2026-12-16|fuhrpark|postfach-rechnung|KA-VT2603#woche3
2026-12-16|gf|urlaub-entscheiden|M04#woche3
2026-12-16|gf|urlaub-entscheiden|M14#woche3
2026-12-16|k10-kraftstoff-refus-fzzuord-fuhrparkrepository-fuehrerscheinsetzen#deckung
2026-12-16|k10-mitarbeiter-refus-antr-sonstigeantraegerepository-antragstellen#deckung
2026-12-16|k10-mitarbeiter-refus-plan-bestaetigungrepository-wochebestaetigen#deckung
2026-12-16|lnb|rechnung-zeitraum-tabellen|B05-RE-9005-klasse-c#woche3
2026-12-16|lnb|rechnung-zeitraum-ueber-abschluss|B05-RE-9005#woche3
2026-12-16|lnb|rechnung-zuordnung-aufheben|B05-RE-9005#woche3
2026-12-16|lnb|sakra-kanal|B08-M09#woche3
2026-12-16|lohn|stundenzettel-november|M14#woche3
2026-12-16|lohn|vorschuss-abziehen|M09#woche3
2026-12-16|master|monat-oeffnen|2026-10-befund#woche3
2026-12-16|material|team-mitteilung|B08-2027-01-08#woche3
2026-12-16|mitarbeiter|aushang-gelesen|M07#woche3
2026-12-16|mitarbeiter|chat-lohn|M01#woche3
2026-12-16|mitarbeiter|urlaub-antrag|M14#woche3
2026-12-16|projektmanager|projekt-personal|B08#woche3
2026-12-16|statistiker|zuordnung-wiederholt|leasing-KA-VT2603#stoerung
```

### Famille B (111 gestes)
```
2026-11-26|einsatzleiter|checkliste-lesen|B01#v3
2026-11-26|einsatzleiter|referenz-durchfuehrung-lesen|M04#v3
2026-11-26|einsatzleiter|vorschlag-annehmen|kw49#v3
2026-11-26|einsatzleiter|woche-vorschlagen|kw49#v3
2026-11-26|einsatzleiter|zeiterfassung-lesen|M04#v3
2026-11-26|fuhrpark|zuordnen|F-VT2601-M03#v3
2026-11-26|gf|cockpit-lesen|ziele#v3
2026-11-26|k10-material-refus-abweichungen-nichtkonformitaetenrepository-schliessen#deckung
2026-11-26|material|qr-kamera-erlaubnis|ausgabe#v3
2026-11-26|mitarbeiter|anmeldung-lesen|M01#v3
2026-11-26|mitarbeiter|ma-tab-lesen|baustellen#v3
2026-11-26|teamleiter|aufgaben-lesen|16-konten#v3
2026-11-27|einsatzleiter|schicht-zusatz|B01-M04#v3
2026-11-27|fahrgemeinschaft|startpunkt-unterkunft-lesen|adressen#v3
2026-11-27|gf|aushang-lesungen-lesen|brett#v3
2026-11-27|gf|vorschuss-motiv-lesen|M04#v3
2026-11-27|lnb|bemerkung-lesen|B03#v3
2026-11-27|lohn|oktober-gesperrt|buero#v3
2026-11-27|master|assistent-vorlesen|antwort#v3
2026-11-27|mitarbeiter|au-fehlt-lesen|M10#v3
2026-11-27|mitarbeiter|ma-tab-lesen|zeit#v3
2026-11-27|mitarbeiter|tankbeleg-lesen|nr1#v3
2026-11-27|unterkunft|entfernung-berechnen|U01-B02#v3
2026-11-27|verwaltung|funktion|verwaltung-verfall-aufheben#v3
2026-11-27|verwaltung|pruefungsschein-lesen|funktionen#v3
2026-11-27|verwaltung|radar-lesen|M12-M06#v3
2026-11-28|einsatzleiter|import-kw49|73-zeilen#v3
2026-11-28|einsatzleiter|link-kopieren|kasten#v3
2026-11-28|kraftstoff|lohnabzug-bereit-lesen|M03#v3
2026-11-28|master|ansicht-oeffnen|datencenter#v3
2026-11-28|mitarbeiter|rueckgabe-kette|a03#v3
2026-11-29|einsatzleiter|tutorial-kapitel|el-wochenplan#v3
2026-11-29|fahrgemeinschaft|tutorial-kapitel|fg-abfahrten#v3
2026-11-29|fuhrpark|tutorial-kapitel|fp-fahrzeuge#v3
2026-11-29|gf|tutorial-kapitel|gf-stand-des-hauses#v3
2026-11-29|kraftstoff|tutorial-kapitel|kf-anfrage-entscheiden#v3
2026-11-29|lnb|tutorial-kapitel|lnb-postfach-lesen#v3
2026-11-29|lohn|tutorial-kapitel|lohn-stunden-pruefen#v3
2026-11-29|master|demo-daten|showroom#v3
2026-11-29|master|tutorial-kapitel|adm-konten-rechte#v3
2026-11-29|master|tutorial-null-schreiben|uebungsmodus#v3
2026-11-29|master|tutorial-start|alle-profile#v3
2026-11-29|master|tutorial-telefon|375px#v3
2026-11-29|master|vue-oeffnen|bestaetigungen#v3
2026-11-29|master|vue-oeffnen|loehne#v3
2026-11-29|master|vue-oeffnen|lohn#v3
2026-11-29|master|vue-oeffnen|lohnauto#v3
2026-11-29|master|vue-oeffnen|material#v3
2026-11-29|master|vue-oeffnen|projekte#v3
2026-11-29|master|vue-oeffnen|stamm#v3
2026-11-29|master|vue-oeffnen|unbest#v3
2026-11-29|material|tutorial-kapitel|mat-woche#v3
2026-11-29|mitarbeiter|tutorial-kapitel|ma-heute#v3
2026-11-29|projektmanager|tutorial-kapitel|pm-projekt-lesen#v3
2026-11-29|qm|tutorial-kapitel|qm-abweichung#v3
2026-11-29|statistiker|falscher-akteur|datencenter-anfordern#v3
2026-11-29|statistiker|tutorial-kapitel|st-wirtschaft#v3
2026-11-29|teamleiter|falscher-akteur|dokumentation-schwellen#v3
2026-11-29|teamleiter|tutorial-kapitel|tl-durchfuehrung-pruefen#v3
2026-11-29|unterkunft|tutorial-kapitel|uk-wer-braucht-ein-bett#v3
2026-11-29|verwaltung|tutorial-kapitel|vw-wer-ist-planbar#v3
2026-11-30|fuhrpark|kfz-kosten-lesen|tag#v3
2026-11-30|k10-lohn-refus-abweichungen-nichtkonformitaetenrepository-massnahmeh#deckung
2026-11-30|master|ansicht-oeffnen|kosten#v3
2026-11-30|mitarbeiter|au-nachreichen|M10#v3
2026-11-30|statistiker|kfz-zuordnung-lesen|vague#v3
2026-12-01|einsatzleiter|bett-doppelt|U01#v3
2026-12-01|einsatzleiter|ersatz-vorschlagen|krank#v3
2026-12-01|einsatzleiter|krank-entscheiden|M14#v3
2026-12-01|fuhrpark|panne-stufen-lesen|N-VT2606#v3
2026-12-01|k10-lohn-refus-abweichungen-nichtkonformitaetenrepository-schliessen#deckung
2026-12-01|kraftstoff|annehmen-wieder-erlaubt|nr26#v3
2026-12-01|lohn|pruefassistent-lesen|tankgeld#v3
2026-12-01|mitarbeiter|tankgeld-mehrtaegig|M04#v3
2026-12-01|unterkunft|vertrag-lesen|U01-dezember#v3
2026-12-01|unterkunft|waechter-lesen|entscheidung#v3
2026-12-02|einsatzleiter|zeile-loeschen|B05-M02#v3
2026-12-02|einsatzleiter|zelle-dokument-refus|M06#v3
2026-12-02|k10-fuhrpark-refus-abweichungen-nichtkonformitaetenrepository-bewerten#deckung
2026-12-02|master|cas-verlauf-lesen|5-module#v3
2026-12-02|material|doppel-ausgabe|scan#v3
2026-12-02|material|verlust|a14#v3
2026-12-02|mitarbeiter|schaden-rueckgabe|a07#v3
2026-12-02|qm|nk-bewerten|M08#v3
2026-12-02|qm|nk-massnahme|M08#v3
2026-12-02|verwaltung|dokument-regel-lesen|M06#v3
2026-12-03|k10-fuhrpark-refus-abweichungen-nichtkonformitaetenrepository-schliessen#deckung
2026-12-04|k10-fuhrpark-refus-abweichungen-nichtkonformitaetenrepository-sofortmass#deckung
2026-12-06|qm|t7-6-wirksamkeit|nk#v3
2026-12-06|qm|t7-7-qm-freigabe|nk#v3
2026-12-08|k10-kraftstoff-refus-abweichungen-nichtkonformitaetenrepository-bewerten#deckung
2026-12-09|k10-kraftstoff-refus-abweichungen-nichtkonformitaetenrepository-schliessen#deckung
2026-12-10|gf|variante-annehmen|B08#woche3
2026-12-10|k10-kraftstoff-refus-abweichungen-nichtkonformitaetenrepository-sofortmass#deckung
2026-12-10|lohn|aufgabe-erledigt|M16#woche3
2026-12-10|teamleiter|aufgabe-pruefen|M16-lohn#woche3
2026-12-10|teamleiter|aufgabe-pruefen|M16-verwaltung#woche3
2026-12-10|verwaltung|aufgabe-erledigt|M16#woche3
2026-12-11|qm|abnahme-geprueft|sieben#woche3
2026-12-11|teamleiter|aufgabe-pruefen|onboarding-M16#woche3
2026-12-11|verwaltung|aufgabe-erledigt|onboarding-M16#woche3
2026-12-14|teamleiter|aufgabe-pruefen|M16-unterweisung#woche3
2026-12-14|verwaltung|aufgabe-erledigt|M16-unterweisung#woche3
2026-12-15|einsatzleiter|aufgabe-erledigt|M16-onboarding#woche3
2026-12-15|einsatzleiter|sofortmassnahme|B03#woche3
2026-12-15|qm|nk-bewerten|B03#woche3
2026-12-15|teamleiter|aufgabe-pruefen|M16-onboarding#woche3
2026-12-16|k10-material-refus-abweichungen-nichtkonformitaetenrepository-bewerten#deckung
2026-12-16|qm|massnahme|B03#woche3
2026-12-16|teamleiter|aufgabe-pruefen|M16#woche3
2026-12-16|verwaltung|aufgabe-erledigt|M16#woche3
```

---

## CORRECTION du 13.10 : mon balayage ne voyait qu'UNE des deux formes d'ancre

Le code porte les ancres sous DEUX formes, et le balayage ci-dessus n'en voyait
qu'une. Mesuré sur la tête 3f2d84297, hors bancs : **1 960** ancres littérales
`data-anker="X"`, et **131** ancres passées en PROP `anker="X"` à un composant,
qui la rend ensuite en `data-anker` chez lui. Un `<NamensWahl anker="k2-gemeldet">`
met donc bien cette ancre dans le DOM, et mon grep ne la trouvait pas.

**SIX de mes 216 ancres signalées existent en réalité, sous la forme prop**, et
toutes les six sont de la famille B, celle que j'avais dite introuvable partout :
`aufgabe-panel-pruefen`, `nk.geste.bewerten`, `nk.geste.massnahme`,
`nk.geste.schliessen`, `nk.geste.sofort`, `nk.geste.wirksamkeit`.

**La famille B passe donc de 84 à 78 ancres.** La famille A, celle des ancres
présentes dans la fiche, n'est pas touchée : aucune des six n'y était.

CONSÉQUENCE POUR QUI REQUALIFIE : vérifier une ancre contre le code demande de
chercher les DEUX formes, `data-anker="X"` ET `anker="X"`. Chercher la première
seule fait « corriger » des ancres qui fonctionnent, ce qui est pire que de ne
rien corriger.

C'est la loi des faux négatifs par absence de forme, appliquée à ce rapport même.

### Correction du chiffre des prop-ancres

Un premier relevé avait annoncé **2 067** prop-ancres : c'était FAUX. Le motif
`anker="…"` matche aussi l'intérieur de `data-anker="…"`, et le filtre
`grep -v data-anker` portait sur une SORTIE qui avait déjà perdu son préfixe,
donc il ne filtrait rien. Compte juste, motif refusant le préfixe : **131**
prop-ancres distinctes contre **1 960** littérales, sur 3f2d84297 dans `src/`.

**Un filtre qui s'applique après l'extraction ne voit plus ce qui permettait de**
**filtrer.** La conclusion de fond ne change pas : les six ancres signalées à tort
existent bien en forme prop, et la famille B reste à 78.
