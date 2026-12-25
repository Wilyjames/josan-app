# TOUT LE RÉPERTOIRE : LES RATÉS PAR MODULE (S5, 25.12.2026)

Essai : `src/__tests__/wily-1224/repertoire-1225.test.js`, branche `c4/wily-suite-1224` @ 9a2ce41352572c6286fd41088bc636472243ee07 (base zug53). Il lit dans le code chaque phrase que l'app montre elle-même, la dit à Wily pour chaque profil qui a le droit, et rougit si une seule ne donne pas sa carte ou sa réponse.

- Lancer (4 minutes) : `WILY_REPERTOIRE=an BERICHT=/tmp/rates.md npx vitest run src/__tests__/wily-1224/repertoire-1225.test.js`. Avec le lecteur entraîné : `LESER=an` en plus.
- Sans `WILY_REPERTOIRE=an`, il ne juge rien et **n'arrête aucun train**. Il passera dans la chaîne normale quand la liste sera vide.
- Lecteur entraîné éteint pour cette liste. L'essai s'arrête au choix de la carte : il ne la joue pas jusqu'au « Ja ».
- Chaque fenêtre prend sa partie, répare dans son fichier, et efface la ligne ici avec son sha. Une ligne fausse (Wily a raison) : dites-le-moi, je corrige l'essai.

Sätze: 1590, richtig: 1497, falsch: 93. Nicht aus dem Code lesbar: 96.

| Quelle | Sätze | falsch |
|---|---|---|
| Katalog | 361 | 38 |
| Bereich | 71 | 6 |
| Hilfe | 41 | 1 |
| Erste Fragen | 8 | 0 |
| Sauberer Satz | 439 | 38 |
| Tafel | 106 | 10 |
| Tafel Mitarbeiter | 71 | 0 |
| Knopf | 102 | 0 |
| Zum Beispiel | 391 | 0 |

## A1 · Wochenplan, Einsatz, Bestätigung, Anträge, Urlaub: 30

| Auftrag | Satz | was Wily tut | Profil | Quelle |
|---|---|---|---|---|
| plan-f2 | Wer ist an einem bestimmten Tag frei? | andere Antwort: fz-f1 | fuhrpark, unterkunft, fahrgemeinschaft | Katalog |
| plan-f8 | Wer ist in der nächsten Woche abwesend? | andere Antwort: unt-f12 | unterkunft | Katalog |
| plan-f9 | Wie viele Nächte hat eine Person in diesem Monat? | andere Antwort: mat-f9 | material | Katalog |
| plan-f12 | Wie viele Stunden ist eine Person geplant? | andere Antwort: pro-f3 | projektmanager | Katalog |
| plan-f17 | Ist eine Person an einem Tag frei? | andere Antwort: fz-f1 | fuhrpark, unterkunft, fahrgemeinschaft | Katalog |
| plan-f18 | Wer hat die meisten Stunden im Plan? | andere Antwort: fuel-f6 | kraftstoff, material, projektmanager | Katalog |
| plan-f19 | Welcher Kunde und welche A-Nummer gehören zu einer Baustelle? | in zwei Bitten geteilt | alle | Katalog |
| plan-f23 | Welcher Sakra ist frei? | andere Antwort: unt-f2 | unterkunft, fahrgemeinschaft | Katalog |
| plan-f28 | Ist diese Woche alles bereit? | andere Antwort: mat-f3 | material | Katalog |
| bestaetigung | Welche Schichten sind noch nicht bestätigt? | abgelehnt: „Schicht-Bestätigungen“ gehört nicht zu deinem Bereich. Sehen können es: Einsatzleitung od | verwaltung | Bereich |
| abwesenheit | Welche Urlaubsanträge sind offen? | abgelehnt: „Offene Anträge“ gehört nicht zu deinem Bereich. Sehen können es: Verwaltung oder Einsatzl | unterkunft, fahrgemeinschaft | Bereich |
| g:antrag_entscheiden | Entscheide den Antrag von Max Muster | Antwort statt Karte: pers-f6 | alle | Sauberer Satz |
| g:krank_eintragen | Melde Max Muster krank | antwortet: „Max Muster ist heute noch nicht als abwesend eingetragen. / Eingeteilt: 06:00 bis 14:00, Bahnhof Muster. / Sol“ | teamleiter, statistiker, kraftstoff, fuhrpark, material, lnb, projektmanager, qm | Sauberer Satz |
| g:pl_schicht | Lege für Bahnhof Muster in KW 51 eine Nachtschicht an | Antwort statt Karte: wissen:wochenplan | alle | Sauberer Satz |
| g:pl_schicht | Lege für Bahnhof Muster am 18.12.2026 eine Nachtschicht an | Antwort statt Karte: wissen:wochenplan | alle | Sauberer Satz |
| g:pl_schicht | Lege für Bahnhof Muster eine Nachtschicht an | Antwort statt Karte: wissen:wochenplan | alle | Sauberer Satz |
| g:po_dazu | Leg am 18.12.2026 in Bahnhof Muster eine neue Schicht an | Antwort statt Karte: wissen:wochenplan | alle | Sauberer Satz |
| g:po_dazu | Anna Musterfrau braucht am 18.12.2026 noch einen Helfer | Antwort statt Karte: pers-f31 | alle | Sauberer Satz |
| g:po_laufzeit | Verlängere die Baustelle Bahnhof Muster bis 19.12.2026 | andere Karte: g:uk_verlaengern (Aufenthalt verlängern) | alle | Sauberer Satz |
| g:po_person_tag | Verschieb Max Muster von 18.12.2026 auf 19.12.2026 | nicht verstanden | alle | Sauberer Satz |
| g:po_zeit | Setz Max Muster am 18.12.2026 auf 06:00 bis 15:00 Uhr | andere Karte: g:ist-aendern (Arbeitszeit korrigieren) | alle | Sauberer Satz |
| g:po_zeit | Setz Max Muster auf 06:00 bis 15:00 Uhr | nicht verstanden | alle | Sauberer Satz |
| g:po_zeit | Max Muster fängt am 18.12.2026 erst um 06:00 an | andere Karte: g:person_feld (Angabe ändern) | master, chefin | Sauberer Satz |
| g:po_storno | Lass Bahnhof Muster am 18.12.2026 ausfallen | Rückfrage:  | alle | Sauberer Satz |
| g:po_storno | Sag die Schicht in Bahnhof Muster ab | antwortet: „Eine Nachricht an Max Muster. / Was soll ich schreiben?“ | alle | Sauberer Satz |
| g:po_tag | Bahnhof Muster 19.12.2026 statt 18.12.2026 | Rückfrage:  | alle | Sauberer Satz |
| g:po_zusage | Max Muster hat für 19.12.2026 zugesagt | Rückfrage: Das habe ich nicht sicher verstanden. Meinst du das eine oder das andere? / Wer hat seine  | alle | Sauberer Satz |
| ohne:Nach der Verfügbarkeit fragen | Frag Max Muster, ob er am 18.12.2026 arbeiten kann | andere Karte: nachricht-senden (Nachricht senden) | alle | Sauberer Satz |
| plan-tausch | Tausche Max Muster und Anna Musterfrau am 18.12.2026 | andere Karte: g:po_ersatz (Ersatz einplanen) | alle | Tafel |
| po_versatz | Mach die Schicht in Bahnhof Muster am 18.12.2026 30 Minuten später | Antwort statt Karte: wissen:wochenplan | alle | Tafel |

## A4 · Unterkunft, Fahrgemeinschaft, Projekte, Baustellen: 17

| Auftrag | Satz | was Wily tut | Profil | Quelle |
|---|---|---|---|---|
| unt-f2 | Welche Häuser sind frei? | andere Antwort: fg-f5 | fahrgemeinschaft | Katalog |
| fg-f2 | Wer hat keinen Platz im Auto? | andere Antwort: fz-f6 | master, chefin, fuhrpark | Katalog |
| fg-f4 | Wie viele Kilometer spart die Woche? | andere Antwort: fz-f9 | fuhrpark | Katalog |
| fg-f5 | In welchem Auto ist noch ein Platz frei? | andere Antwort: fz-f1 | fuhrpark, unterkunft | Katalog |
| pro-f9 | Welche Projektanfragen sind neu? | andere Antwort: qm-f14 | qm | Katalog |
| unt-f11 | Welche Adresse hat eine Unterkunft? | andere Antwort: plan-f14 | alle | Katalog |
| unt-f10 | Was kosten die Unterkünfte im Monat? | andere Antwort: wi-f35 | master, chefin, qm | Katalog |
| pro-f15 | Welche Aufträge haben wir von einem Kunden? | andere Antwort: frei-f5 | alle | Katalog |
| stamm_funktionen | Wer hat die Funktion Sipo? | abgelehnt: „Wer hat diesen Nachweis“ gehört nicht zu deinem Bereich. Sehen können es: Verwaltung oder | teamleiter, einsatzleiter | Bereich |
| g:fg_adresse | Schicke dem Fahrer von Sprinter die Adresse von Bahnhof Muster | antwortet: „Eine Nachricht an Max Muster. / Was soll ich schreiben?“ | master, chefin, einsatzleiter, fuhrpark | Sauberer Satz |
| g:fg_versatz | Verschiebe die Abfahrt | andere Karte: g:fg_angaben (Abfahrt oder Treffpunkt ändern) | alle | Sauberer Satz |
| g:uk_schluessel | Max Muster hat den Schlüssel bekommen | Antwort statt Karte: unt-f14 | alle | Sauberer Satz |
| g:uk_vertrag_bis | Verlängere den Vertrag von Haus Muster bis 31.03.2027 | andere Karte: g:aufgabe (Aufgabe zuweisen) | alle | Sauberer Satz |
| g:uk_vertrag_bis | Verlängere den Vertrag von Haus Muster | andere Karte: g:aufgabe (Aufgabe zuweisen) | alle | Sauberer Satz |
| fg_angaben | Setz den Treffpunkt von Max Muster am 18.12.2026 auf Bahnhof | andere Karte: ohne:Im Plan schreiben (Im Plan schreiben) | alle | Tafel |
| fg_angaben | Setz den Treffpunkt nach Bahnhof Muster am 18.12.2026 auf Bahnhof | andere Karte: ohne:Im Plan schreiben (Im Plan schreiben) | master, chefin, einsatzleiter | Tafel |
| uk_auszug | Max Muster zieht am 18.12.2026 aus | antwortet: „Das habe ich. / Auf welche Baustelle soll Max Muster?“ | master, chefin, einsatzleiter, verwaltung | Tafel |

## A6 · Lohn, Zeiterfassung, Vorschuss: 3

| Auftrag | Satz | was Wily tut | Profil | Quelle |
|---|---|---|---|---|
| lohn-f1 | Prüfe einen Monat und sag mir, was auffällt. | in zwei Bitten geteilt | alle | Katalog |
| zeitbefund | Welche Ist-Zeiten sind offen? | abgelehnt: Das habe ich nicht sicher verstanden. Sag es mir bitte mit anderen Worten. | teamleiter, einsatzleiter | Bereich |
| zeitmeldung | Welche Stunden-Reklamationen sind offen? | abgelehnt: „Stunden-Reklamationen“ gehört nicht zu deinem Bereich. Sehen können es: Lohnbuchhaltung o | teamleiter, einsatzleiter, verwaltung | Bereich |

## K7 · Personal, Verwaltung, Dokumente, QM, Audit: 13

| Auftrag | Satz | was Wily tut | Profil | Quelle |
|---|---|---|---|---|
| qm-f2 | Welche Maßnahmen sind überfällig? | andere Antwort: mat-f2 | material | Katalog |
| dok-a3 | Zeig mir den Verlauf einer Person in dieser Woche. | Antwort statt Karte: wissen:kf_verlauf | alle | Katalog |
| qm-f8 | Welche Reklamationen sind offen? | andere Antwort: lohn-f18 | lohn | Katalog |
| pers-f14 | Wie viele Personen haben eine Funktion? | andere Antwort: plan-f1 | teamleiter | Katalog |
| qm-f16 | Was fehlt, um eine Abweichung zu schließen? | andere Antwort: mat-f3 | material, projektmanager, qm | Katalog |
| g:bw-loeschen | Lösche den Vorfall in Bahnhof Muster | andere Karte: g:po_frei (Aus dem Plan nehmen) | alle | Sauberer Satz |
| g:dokument_pflicht | Mach den Nachweis zur Pflicht | andere Karte: g:sch-pflicht (Pflicht einer Schulung) | teamleiter, einsatzleiter, statistiker, kraftstoff, fuhrpark, lohn, material, lnb, projektmanager, unterkunft, fahrgemeinschaft, qm | Sauberer Satz |
| g:funktion_aendern | Trag bei Max Muster die Funktion ein | Antwort statt Karte: wissen:stamm_funktionen | teamleiter, einsatzleiter, statistiker, kraftstoff, fuhrpark, lohn, material, lnb, projektmanager, unterkunft, fahrgemeinschaft, qm | Sauberer Satz |
| g:nachweis_eintragen | Trag für Max Muster einen Nachweis ein: Sipo-Schein | andere Karte: ln-vorbereiten (Leistungsnachweise vorbereiten) | alle | Sauberer Satz |
| g:nachweis_eintragen | Trag für Max Muster einen Nachweis ein | andere Karte: ln-vorbereiten (Leistungsnachweise vorbereiten) | alle | Sauberer Satz |
| funktion_aendern | Nimm Max Muster die Funktion SAKRA weg: weil es so ist | Antwort statt Karte: wissen:stamm_funktionen | teamleiter, einsatzleiter, statistiker, kraftstoff, fuhrpark, lohn, material, lnb, projektmanager, unterkunft, fahrgemeinschaft, qm | Tafel |
| funktion_aendern | Trag die Funktion SAKRA bei Max Muster ein | andere Karte: g:po_funktion (Funktion ändern) | teamleiter, einsatzleiter, statistiker, kraftstoff, fuhrpark, lohn, material, lnb, projektmanager, unterkunft, fahrgemeinschaft, qm | Tafel |
| bw-loeschen | Lösche den Vorfall in Bahnhof Muster: weil es so ist | andere Karte: g:po_frei (Aus dem Plan nehmen) | alle | Tafel |

## MA-3 · App Mitarbeiter und Teamleiter: 7

| Auftrag | Satz | was Wily tut | Profil | Quelle |
|---|---|---|---|---|
| ma-f25 | Wo sind meine Leistungsnachweise? | antwortet: „Der Leistungsnachweis von heute lädt gerade nicht. / Das heißt nicht, dass er fehlt.“ | mitarbeiter | Katalog |
| ma-f20 | Wo ist meine Baustelle, und wer ist dort mein Ansprechpartner? | in zwei Bitten geteilt | mitarbeiter | Katalog |
| ma_gesund | Ich bin wieder gesund | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter | Sauberer Satz |
| ma_ist | Ich möchte meine Stunden am 15.12.2026 eintragen | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter | Sauberer Satz |
| ma_ist | Ich möchte meine Stunden eintragen | antwortet: „Deine Zeiten trägst du selbst ein. / Öffne deine Schicht und trag Beginn und Ende ein.“ | mitarbeiter | Sauberer Satz |
| ma_tag_fehlt | In meinen Stunden fehlt der 19.12.2026 | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter | Sauberer Satz |
| ma_psa_neu | Mein Anliegen: Ich brauche neue Schuhe | andere Karte: g:ma_anliegen (Anliegen senden) | mitarbeiter | Sauberer Satz |

## SMART-1 · Zwilling, Koordination, Berichte, Chat, Aufgaben, Einstellungen: 3

| Auftrag | Satz | was Wily tut | Profil | Quelle |
|---|---|---|---|---|
| koo-f3 | Was ist überfällig? | andere Antwort: mat-f2 | material, qm | Katalog |
| zwilling_ketten | Welche Ketten laufen? | abgelehnt: Das habe ich nicht sicher verstanden. Sag es mir bitte mit anderen Worten. | einsatzleiter, kraftstoff, fuhrpark, verwaltung, lohn, material, unterkunft, fahrgemeinschaft | Bereich |
| hilfe | Welche Urlaubsanträge sind offen? | abgelehnt: „Offene Anträge“ gehört nicht zu deinem Bereich. Sehen können es: Verwaltung oder Einsatzl | unterkunft, fahrgemeinschaft | Hilfe |

## Z1 · Fuhrpark, Kraftstoff, Material: 13

| Auftrag | Satz | was Wily tut | Profil | Quelle |
|---|---|---|---|---|
| mat-f2 | Was ist überfällig zurück? | andere Antwort: qm-f2 | qm | Katalog |
| fz-f1 | Welche Fahrzeuge sind an einem Tag frei? | andere Antwort: fg-f5 | fahrgemeinschaft | Katalog |
| fz-f4 | Wessen Führerschein läuft demnächst ab? | andere Antwort: pers-f12 | master, chefin, einsatzleiter | Katalog |
| fz-f6 | Wer fährt in dieser Woche welches Fahrzeug? | andere Antwort: fg-f1 | fahrgemeinschaft | Katalog |
| fuel-f3 | Wer schuldet noch einen Beleg oder einen Betrag? | andere Antwort: fuel-f2 | kraftstoff | Katalog |
| fuel-f6 | Wer hat am meisten getankt? | andere Antwort: qm-f6 | qm | Katalog |
| fuel-f7 | Welche Tankbelege muss ich prüfen? | antwortet: „“ | master, chefin, kraftstoff | Katalog |
| fuel-f10 | Wie viele Tankbelege sind eingegangen? | andere Antwort: fuel-f7 | teamleiter | Katalog |
| g:ausgabe_geben | Gib Max Muster Material aus | Antwort statt Karte: wissen:material_bestand | alle | Sauberer Satz |
| g:fz_notiz | Schreib bei Sprinter die Notiz: Zaun fehlt | Antwort statt Karte: wissen:fuhrpark_fahrzeuge | alle | Sauberer Satz |
| g:fz_schaden | Panne am Sprinter: Zaun fehlt | antwortet: „MU-ST 1 fällt aus. / Zugeordnet ist es Max Muster. / Soll der Fuhrpark ein Ersatzfahrzeug stellen?“ | alle | Sauberer Satz |
| g:mm_verlust | Zwei Helme sind weg, trag den Verlust ein | antwortet: „Verstanden: Helme fehlt. / Soll ich der Materialwirtschaft Bescheid geben?“ | alle | Sauberer Satz |
| g:mm_lieferung | Die Lieferung ist da | Antwort statt Karte: mat-f25 | master, chefin, einsatzleiter | Sauberer Satz |

## Z2 · Finanzen, Rechnungen, Kunden, Leistungsnachweise: 7

| Auftrag | Satz | was Wily tut | Profil | Quelle |
|---|---|---|---|---|
| ln-f3 | Welche Scans sind keiner Baustelle zugeordnet? | andere Antwort: dok-f6 | alle | Katalog |
| ln-f6 | Welche Kunden lehnen am häufigsten ab? | andere Antwort: qm-f6 | qm | Katalog |
| wi-f2 | Woher kommt eine schlechte Marge? | andere Antwort: koo-f7 | alle | Katalog |
| wi-f36 | Wie hoch ist der Krankenstand je Monat? | abgelehnt: „Krankheitstage“ gehört nicht zu deinem Bereich. Sehen können es: Verwaltung oder Geschäft | teamleiter, einsatzleiter, statistiker, kraftstoff, fuhrpark, material, lnb, projektmanager, unterkunft, fahrgemeinschaft, qm | Katalog |
| g:kosten_neu | Trag Kosten ein | nicht verstanden | alle | Sauberer Satz |
| lnmail_adresse | Setz die E-Mail-Adresse von Probe GmbH auf ln@probe.example | andere Karte: g:person_feld (Angabe ändern) | alle | Tafel |
| lnmail_adresse | Setz die E-Mail-Adresse von Projekt Muster-Projekt auf ln@probe.example | andere Karte: ln-vorbereiten (Leistungsnachweise vorbereiten) | alle | Tafel |

## Aufträge ohne eigenen Satz in der App

- A1 · Wochenplan, Einsatz, Bestätigung, Anträge, Urlaub (16): einsatz_freigeben, po_reicht, po_person_zeit, po_posten_weg, po_wieder, po_posten, urlaub_aenderung, urlaub_verfall, urlaub_oeffnen, krank_gesagt, urlaub_vorbereiten, urlaub_kurz, antrag_wieder_pruefen, pl_versetze, pl_raus, planungsfall
- A4 · Unterkunft, Fahrgemeinschaft, Projekte, Baustellen (31): baustelle_adresse, auftrag_projekt, uk_foto, uk_bett_tausch, fg_erinnern, fg_abholen, uk_notiz, pj_baustelle, pj_notiz, fg_gefahren, fg_problem_ok, uk_klaerung, uk_noch_da, uk_problem_ok, uk_einzug, fg_neu, fg_verspaetung, fg_treffpunkt_alle, fg_wagen, fg_voll, fg_mitnehmen, fg_stopp, uk_storno_haus, fg_abfahrt, zp_ziel, zp_nimm, nt_bezahlt, nt_angabe, nt_schritt, var_annehmen, variante
- A6 · Lohn, Zeiterfassung, Vorschuss (18): checkin_korrigieren, bs_monat_auf, pfaendung, klaerung-holen, klaerung-verwerfen, klaerung-geklaert, sonderfall-neu, klaerung-neu, sonderfall-weg, lohn-regel, vma-regel, stunden-abrechnen, abrechnung-weg, praesenz, durchfuehrung, zeit-notiz, abrechnung-gesehen, datev-datei
- K7 · Personal, Verwaltung, Dokumente, QM, Audit (38): person_name, datei_stand_weg, datei_stand, datei_neu, gr_vorarbeiter, verwaltung_zurueckholen, verwaltung_loeschen, psa_artikel_neu, dokumenttyp_neu, psa_bestand, psa_geliefert, nachweis_pruefen, psa_rueckgabe, motiv_eintragen, nk-ursache, nk-ergebnis, nk-m-zurueck, nk-f-zurueck, nk-fragen, sch-hol, sch-weg, sch-pflicht, sch-gilt, sch-bezahlt, bw-vorschlag, bw-schuld, qa-freigabe-weg, qa-freigabe, qa-befund-aufgabe, qa-befund-zu, qa-dossier-loesung, qa-dossier-weiter, qa-dossier-spaeter, kt-zurueck, kt-abbrechen, kt-schritt, person_notfall, konto_passwort
- SMART-1 · Zwilling, Koordination, Berichte, Chat, Aufgaben, Einstellungen (35): regler_frage, regler_setzen, regler_stufe, gibt_nicht, bericht_anhang, erinnerung_absagen, chat_aufgabe, wirkung, vorschlag_neu, schreiben, abteilung-erinnern, frist-das, verlauf-leeren, frage-merken, ki-schalten, wort-merken, lage-spaeter, zwilling-nacht-stoppen, aufgabe-mir, lehre-auf, lehre-zu, regel-standard, regel-note, verlauf-richtig, ablehnung-grund, vorschlag-aufgabe, tb-auftrag, tb-hinweis, tb-vorschlag, tb-schwarz, aufgabe_wort, aufgabe_termin, ziel_stand, bericht_stand, entscheidung_fall
- Z1 · Fuhrpark, Kraftstoff, Material (46): mt_lieferschein, fz_bussgeld, fz_doppelt, mm_alles_lager, fz_behoben, fz_ab, kb_projekt, kb_woche_frei, kb_nachsehen, fz_fahrt, fz_werkstatt, fz_schein, fz_statt, rr_vorschlag, rr_archiv, ke_falsch, ke_eigen, tankbeleg-setzen, kb_karte, kb_papierkorb, kg_fehlgeld, kg_aufrechnung, kg_klasse, kg_woche, mm_miete, mm_neu, mm_meldung, mm_storno, mm_bestand, mm_defekt, mm_weg, mm_verbrauch, mm_art, mm_korr, fz_kennzeichen, fz_tuev_neu, fz_arbeit, fm_neu, fm_tuev, fm_kontrolle, fm_permis, mt_preis, fz_kaputt, kf_lex, mt_defekt, ausgabe
- Z2 · Finanzen, Rechnungen, Kunden, Leistungsnachweise (22): ln_sammel, buero_kondition_weg, buero_kondition, ln_erhalten, dk_senden, dk_fassung, dk_abgelehnt, dk_archiv, dk_feld, dk_korrektur, ln_phase, gr_massnahme, ln_foto, kunde_sperre, kunde_regel, re-zeitraum, ln-erwartung, ln-zeit-um, ln-los, ln-datei, ln-um, re_bezahlt

## Nicht lesbar

- assistent/alltag1224.js: Navigiere nach ${o}
- assistent/alltag1224.js: ${satz} morgen um 8 Uhr
- assistent/alltag1224.js: ${satz} in 1 Stunde
- assistent/alltag1224.js: Frag das Büro nach ${spaet ? "einem späteren Beginn" : "einem früheren Feierabend"} ${w}
- assistent/alltag1224.js: Schreib der Dispo: ${txt(roh).replace(/[.!\s]+$/u, "")}
- assistent/alltag1224.js: Weise der Verwaltung eine Aufgabe zu: Austritt von ${n} zum ${anzeigeTag(iso)} vorbereiten, bis ${anzeigeTag(iso)}
- assistent/alltag1224.js: Erinnere mich am ${anzeigeTag(iso)} um 8 Uhr: Austritt von ${n} eintragen
- assistent/alltag1224.js: Such Ersatz für ${n} am ${anzeigeTag(berlinTagPlus(iso, 1))}
- assistent/aufgabeSache1225.js: ${s}, bis ${t}
- assistent/auftragWeiter1225.js: Erinnere mich morgen um 8 Uhr: ${auftrag}
- assistent/handelnBuero.js: Weise ${p ? p.person.name : `der ${DROLE_LABEL[an]}`} eine Aufgabe zu: ${titel}, bis Freitag
- assistent/handelnBuero.js: Weise ${personen.length === 1 ? personen[0].name : "Max Muster"} das Fahrzeug ${f.length === 1 ? txt(f[0].kennzeichen) // fahrzeugWort(f[0]) : "B-AB 123"} zu, von Montag bis Freitag
- assistent/handelnBueroMehr.js: Fordere ${v.dokumentTypen[0] ? v.dokumentTypen[0].name : "den Personalausweis"} von ${p.person.name} an
- assistent/handelnBueroMehr.js: Lege einen Werkstatt-Termin für ${f ? f.kennzeichen : "B-AB 123"} am 12.01.2027 um 8 Uhr an: Inspektion
- assistent/unterwegs.js: Weise der Verwaltung eine Aufgabe zu: Urlaub von ${x.name} am ${anzeigeTag(T.iso)} prüfen und eintragen, bis ${anzeigeTag(T.iso > heute ? berlinTagPlus(heute, 1) : heute)}
- assistent/unterwegs.js: Schick ${n} eine Nachricht
- assistent/unterwegs.js: ${f.weiter}${satzende(q)}
- assistent/unterwegsMa.js: Problem auf der Baustelle: Beinahe-Unfall. ${txt(q).replace(/[\s,]*\bschreib\S*\s+(?:das/es)\s+auf\b.*$/iu, "").replace(/^(?:Problem auf der Baustelle: )?Beinahe-Unfall\. /iu, "")}
- assistent/unterwegsMa.js: Schreib dem Büro: ${q}
- assistent/unterwegsUnfall.js: Weise der Einsatzleitung eine Aufgabe zu: ${satz}, bis ${heute}
- assistent/unterwegsUnfall.js: Problem auf der Baustelle: ${satz}
- assistent/voll1224/aufgabePerson.js: Schick ${name} eine Nachricht: ${rest.replace(/[\s.!]+$/u, "")}
- assistent/voll1224/bueroSaetze.js: Weise ${SELBST[drole] // "der Verwaltung"} eine Aufgabe zu: Kunden${wer ? ` ${wer}` : ""} Bescheid geben, ${rest}, bis ${bis}
- assistent/voll1224/bueroSaetze.js: Weise ${SELBST[an]} eine Aufgabe zu: ${was}, bis ${bis}
- assistent/voll1224/geldLohnA5.js: Zieh ${p.person.name} ${euro(l[0].s.rest)} ab
- assistent/voll1224/geldLohnA5.js: Zieh ${p.person.name} ${euro(nimm)} ab: in Raten vereinbart
- assistent/voll1224/geldMonat.js: ${bitten.slice(0, 2).join(" · oder: ")}
- assistent/voll1224/geldSystem.js: ${satz(da[0])}
- assistent/voll1224/haus-a5c.js: ${fahrer(wer.find(Boolean))} nimmt am ${anzeigeTag(t)} den ${wagenName(wagen[wer[0] ? 1 : 0])}
- assistent/voll1224/haus-a5e.js: Leg ${(txt(a.b.bett) ? b : a).p.name} in Bett 2
- assistent/voll1224/haus1225.js: ${punkt(o.satz)} für ${FUNKTION[c] // c}
- assistent/voll1224/kartenDeckung1225.js: Erinnere mich ${t ? t[1] : "heute"}${n ? ` um ${n} Uhr` : ""} an ${was}
- assistent/voll1224/kartenDeckung1225.js: Leg den Kunden „${txt(kd[1])}“ an
- assistent/voll1224/kartenDeckung1225.js: Lege einen Werkstatt-Termin für ${x} an${t ? ` am ${t[1]}` : ""}: ${/reifen/u.test(k) ? "Reifen wechseln" : "Werkstatt"}
- assistent/voll1224/kartenDeckung1225.js: Erfasse eine Abweichung in ${o}: ${kern}
- assistent/voll1224/kartenDeckung1225.js: Nimm ${n[0]} am ${tagD} aus dem Plan
- assistent/voll1224/kartenDeckung1225.js: Ersetze ${geht} am ${tagD} durch ${kommt}
- assistent/voll1224/kartenDeckung1225.js: Schreib dem Büro: ${schoen(x)}: ${selbst}
- assistent/voll1224/kartenDeckung1225.js: Weise ${an} eine Aufgabe zu: ${rest}, bis ${anzeigeTag(iso)}
- assistent/voll1224/kartenDeckung1225.js: Weise der Verwaltung eine Aufgabe zu: Urlaub für mich eintragen ${dauer(m[1])}, bis ${anzeigeTag(berlinTagPlus(berlinTag(jetzt), 2))}
- assistent/voll1224/kartenDeckung1225.js: Frag die ${an}: ${was}
- assistent/voll1224/lnMail1225.js: Ersetz ${alle.find((l) => l.length > 1)[0]} durch ${neu} bei ${P.kunde ? `Kunde ${P.kunde}` : projektName(P.l[0])}
- assistent/voll1224/ma.js: Melde eine Abweichung${ort ? "" : " in Hanau"}: Die Absperrung fehlt
- assistent/voll1224/ma4.js: Ich kann ${txt((EIN_TAG.exec(kahl(o.satz)) // [])[1]) // "morgen"} nicht kommen, weil ich einen Arzttermin habe
- assistent/voll1224/ma6.js: Schreib der Disposition: Bitte an ${fremd.join(" und ")} weitergeben: ${a.text}
- assistent/voll1224/ma6.js: Schreib der Disposition: Bitte an ${stumm.join(" und ")} weitergeben: ${a.text}
- assistent/voll1224/maFrage1225.js: Erinnere mich heute um ${h} Uhr: Benachrichtigungen ausschalten
- assistent/voll1224/maFrage1225.js: Schreib ${zweite[2]}: ${gross(zweite[3])}
- assistent/voll1224/maFrage1225.js: Schreib der Disposition: Ich brauche die Nummer von meinem Fahrer${t ? ` (${t})` : ""}
- assistent/voll1224/maFrage1225.js: Wer holt mich ${t ? `${t} ` : ""}ab?
- assistent/voll1224/maFrage1225.js: Melde meine Ist-Zeiten ${w} ${von} bis ${bisU} Uhr
- assistent/voll1224/maFrage1225.js: Melde meine Ist-Zeiten ${w}
- assistent/voll1224/maMeint1225.js: Trag ${d} ${m[2]} Stunden ein
- assistent/voll1224/maMeint1225.js: Schreib der Disposition: Wir sind ${m[1]}, es fehlt jemand
- assistent/voll1224/mundLager1225.js: Leg mir eine Aufgabe an: ${ding(w.s)[2]} prüfen lassen
- assistent/voll1224/mundLager1225.js: Leg mir eine Aufgabe an: ${wem} anrufen, ${was}
- assistent/voll1224/personalAkte.js: Ändere die Telefonnummer von ${x ? x.name : "Max Muster"} auf 0170 1234567
- assistent/voll1224/personalAntrag.js: ${status === "abgelehnt" ? `Lehne ${ARTIKEL[a.typ]} von ${nameVon(a)} ab: zu wenig Leute in dieser Woche` : `Nimm die Entscheidung über ${ARTIKEL[a.typ]} von ${nameVon(a)} zurück: falsche Angabe`}
- assistent/voll1224/planOrdres.js: ${ohne}, ${u} Uhr
- assistent/voll1224/planOrdres.js: Leg in ${ort} ${T.iso.length > 1 ? `vom ${anzeigeTag(T.iso[0])} bis ${anzeigeTag(T.iso.at(-1))}` : `am ${anzeigeTag(T.iso[0])}`} ${n} ${c} als Posten an${zur}
- assistent/voll1224/planOrdres.js: Verschieb die Schicht in ${ort} ${wann(T.iso)} auf ${a} bis ${b} Uhr
- assistent/voll1224/planOrdres.js: Sag die Schicht in ${b} ${wann(T.iso)} ab${grund ? `, ${grund}` : ""}
- assistent/voll1224/planOrdres.js: Ändere die Funktion von ${p.name} in ${w} auf ${neu}
- assistent/voll1224/planOrdres.js: Setz ${n} am ${anzeigeTag(iso)} nach ${O[0]} als ${funktion}
- assistent/voll1224/planOrdres.js: Mach die Schicht in ${b} am ${anzeigeTag(T.iso[0])} ${n} Minuten ${r}
- assistent/voll1224/planOrdres.js: Kopiere ${w.ort} von ${lang(w.von).replace(", ", ", den ")} auf ${lang(w.auf).replace(", ", ", den ")}
- assistent/voll1224/planOrdres.js: Setz ${p.name} am ${anzeigeTag(w.auf)} nach ${ziel}
- assistent/voll1224/planOrdres.js: Nimm ${x} am ${anzeigeTag(iso)} aus dem Plan
- assistent/voll1224/planSatz1225.js: Weise der Verwaltung eine Aufgabe zu: Lege eine Schulung für ${P[0].name} an, ${kurs}${m[3] ? `,${m[3].replace(/\s+/gu, " ")}` : ""}, bis ${anzeigeTag(berlinTagPlus(berlinTag(jetzt), 2))}
- assistent/voll1224/planSatz1225.js: Setz ${P[0].name} ${am(iso)} nach ${O[0]}, ${x} bis ${y} Uhr
- assistent/voll1224/projektNachweis.js: Erstell die Dokumentation ${meine[0] ? meine[0].label : "Fuhrpark"} für November 2026
- assistent/voll1224/qmOrdre1225.js: Erfasse eine Abweichung zu ${wo}: ${was}, Arbeit gestoppt
- assistent/voll1224/qmOrdre1225.js: Frag die Einsatzleitung: Arbeit${wo ? ` in ${wo}` : ""} sofort stoppen, ${was}. Wer ist vor Ort und hält an? Bitte heute, ${heute}, sofort melden.
- assistent/voll1224/rechnen.js: ${o.satz.replace(/^.*?machbarkeit\S*\s+(?:(?:für/von/vom/des/der)\s+)?(?:(?:auftrag\S*/projekt\S*)\s+)?/iu, "Speichere die Variante für ").replace(/[\s.!]+$/u, "")}, weil Machbarkeit geprüft
- assistent/voll1224/regler1225.js: Stell die ${m ? m[1] : `Frist für ${kurzname(r)}`} auf ${text}
- assistent/voll1224/rsFuhrparkMehr.js: ${rein(o.satz)}: ${kurz[0]}
- assistent/voll1224/rsFuhrparkMehr.js: ${rein(o.satz)}: ${k}
- assistent/voll1224/rsFuhrparkMehr.js: Leg einen Werkstatt-Termin an für ${txt(f.kennzeichen)} am ${anzeigeTag(neu)}${/tüv/iu.test(o.satz) ? " TÜV" : ""}
- assistent/voll1224/rsFuhrparkZwilling.js: Tausch ${txt(a.f.kennzeichen) // fahrzeugWort(a.f)} gegen ${w.split(" · ")[0]}
- assistent/voll1224/rsKosten.js: Trag für ${kurzAuto(f)} ${name === "Sonstiges" ? "sonstige Kosten" : name}${am}${betrag} ein
- assistent/voll1224/rsKraftBelege.js: Lehn Teil ${nr} vom Beleg von ${x.wer} ab, unleserlich
- assistent/voll1224/rsKraftBelege.js: Lehn Teil ${n} vom Beleg von ${x.wer}${x.wann} ab${grund ? `, ${grund.kommentar // grund.grund}` : ""}
- assistent/voll1224/rsMaterial.js: Bestell 10 ${a ? txt(a.name) : was} nach
- assistent/voll1224/rsMaterialMehr.js: ${rein(o.satz)}: ${g}
- assistent/voll1224/rsRest1225.js: ${satz(v)}, das Material wird dort noch gebraucht
- assistent/voll1224/rsRest1225.js: ${satz(v)} an ${wer}, holt es für das Team ab
- assistent/voll1224/rsRest1225.js: ${rein(o.satz)}, doppelt hochgeladen
- assistent/voll1224/rsRest1225.js: ${satz(v)}, ${g}
- assistent/voll1224/rsRest1225.js: ${satz(v)} an ${n}
- assistent/voll1224/rsRest1225.js: ${rein(o.satz)}, ${x}
- assistent/voll1224/verwaltungSaetze1225.js: Schreib allen: ${gross(txt(s.replace(/\s*für\s+alle\b/iu, "").replace(/\s*\b(?:ansetzen/anlegen/eintragen/planen)\b/iu, "")))}
- assistent/voll1224/werMacht.js: Weise ${AN[an]} eine Aufgabe zu: ${auftrag}, bis ${anzeigeTag(berlinTagPlus(berlinTag(jetzt), 2))}
- assistent/wissen/fragen/leser/kostenFehlen1224.js: Trag für ${e.kennzeichen} die Versicherung${e.nummer && /\d/.test(e.nummer) ? ` Nummer ${e.nummer}` : ""} ein
- assistent/wissen/fragen/leser/kostenFehlen1224.js: Trag für ${e.kennzeichen} die Reparatur${am} ein
- assistent/wissen/fragen/leser/leitwerk1225.js: 40 Std. im Vertrag, geplant werden dürfen ${zahl(bsp, Number.isInteger(bsp) ? 0 : 1)} Std.
- assistent/wissen/fragen/leser/zwilling.js: Stoppe „${g.thema}“ vom Zwilling heute Nacht
