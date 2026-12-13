# Étape 5 — le Zwilling dans chaque module : la liste (module, phrase, comportement, statut)

FICHIER ENGENDRÉ par `scripts/zwilling/module-liste.mjs` depuis `src/modules/zwillingRegler/etape5/modulKarte.js` et
`src/modules/zwillingRegler/verhalten/register.js` — ne pas éditer à la main.

**Correction du 13.12.2026 (Audit A, point 7).** La version précédente marquait « fait » chaque phrase affichée dans la
bande. C'était faux : la bande montrait la phrase du chapitre 6, pas le comportement. Désormais :

- **geplant** : le comportement n'est pas codé (ou pas encore monté sur cet écran). La bande affiche la phrase avec la
  pastille « geplant » (clé `zwilling:modul_band_1213`, correction sans clé neuve).
- **fait sous zwilling:modul_verhalten_1213** : chaque comportement de la phrase est codé et monté sur l'écran ; la
  pastille disparaît quand la clé `zwilling:modul_verhalten_1213` est allumée (éteinte : « geplant »).
- **fait (bande)** : la phrase ne décrit que ce que la bande fait déjà (écrans de paie : l'avancement seul).

Ce que la bande fait sur tout écran (sous `zwilling:modul_band_1213`) : l'état et les faits de la file dont l'écran est
celui-ci, « Warum? », le tri par effet, le fil (Schicht/Baustelle), « Was wäre wenn? » (si simulateur). « Vérifié » =
banc `modul-band-1213` (et `modul-verhalten-1213` pour les comportements) ; capture = rendu relu à 390/1440 px.

| écran | domaine | module | ce que le Zwilling y fera (ch. 6) | comportement | statut | fil | Was wäre wenn? | vérifié |
|---|---|---|---|---|---|---|---|---|
| plan | Planung | Einsatzsteuerung · Wochenplan | Wirkung jeder Änderung vor dem Speichern, Abdeckung der nächsten Wochen, Ersatz nach Wirkung gereiht. | `plan_wirkung_vor_speichern` (à coder), `plan_abdeckung`, `plan_ersatz_wirkung`, `plan_ablauf`, `plan_auffaellig` | geplant | schicht, baustelle | plan | banc + capture |
| unbest | Planung | Bestätigung | Bestätigungen mit Risiko zuerst; Schichten, die bis Montag nicht halten, werden vorher gemeldet. | `bestaetigung_risiko` | fait sous zwilling:modul_verhalten_1213 | schicht, baustelle | plan | banc + capture |
| bestaetigungen | Planung | Bestätigung | Bestätigungen mit Risiko zuerst; Schichten, die bis Montag nicht halten, werden vorher gemeldet. | `bestaetigung_akte_risiko` | fait sous zwilling:modul_verhalten_1213 | schicht, baustelle | plan | banc |
| durchfuehrung | Planung | Durchführung · Zeitbefund | Nur Widersprüche zwischen Plan und Ist; was übereinstimmt, wird gesammelt zur Feststellung vorgeschlagen. Plan, Präsenz und gemeldete Stunden abgeglichen; die Freigabe wird vorgeschlagen, wenn alles übereinstimmt. | `durchfuehrung_abgleich`, `zeitbefund_abgleich` | fait sous zwilling:modul_verhalten_1213 | schicht, baustelle | — | banc + capture |
| abwesenheiten | Planung | Abwesenheit | Zu jedem Antrag: betroffene Schichten und Stunden, Abdeckung, Optionen. | `urlaub_wirkung` | fait sous zwilling:modul_verhalten_1213 | schicht | plan | banc |
| urlaubverw | Planung | Abwesenheit | Zu jedem Antrag: betroffene Schichten und Stunden, Abdeckung, Optionen. | `urlaub_wirkung` | fait sous zwilling:modul_verhalten_1213 | schicht | plan | banc |
| antr | Planung | Anträge | Tausch: Qualifikation, Einweisung und Wirkung vor der Entscheidung. Vorschuss: nur der Weg zum richtigen Profil, nie die Rechnung. | `antr_tausch_vorschuss` | fait sous zwilling:modul_verhalten_1213 | schicht | — | banc |
| wa | Planung | Bestätigung · Planversand | Erinnerung zum richtigen Zeitpunkt, nach den Antwortgewohnheiten. | `bestaetigung_erinnerung` | fait sous zwilling:modul_verhalten_1213 | schicht, baustelle | — | banc |
| msgs | Planung | Dispoteam | Eine Nachricht wird eine Aufgabe an ihrem Objekt; offene Anfragen nach Wirkung gereiht. | `msgs_anfragen_wirkung`, `nachricht_aufgabe` | fait sous zwilling:modul_verhalten_1213 | schicht, baustelle | — | banc |
| koord | Abläufe & Koordination | Koordination | Aufgaben entstehen aus einer Abweichung und schließen sich zur Abnahme vor, wenn sie verschwunden ist. | `aufgabe_abweichung` | fait sous zwilling:modul_verhalten_1213 | schicht, baustelle | tagesberichte_team | banc |
| todos | Abläufe & Koordination | Aufgaben | Aufgaben entstehen aus einer Abweichung, hängen an ihrem Objekt und werden nach Wirkung gereiht. | `meine_aufgaben_wirkung` | fait sous zwilling:modul_verhalten_1213 | schicht, baustelle | — | banc |
| todosall | Abläufe & Koordination | Aufgaben | Aufgaben entstehen aus einer Abweichung, hängen an ihrem Objekt und werden nach Wirkung gereiht. | `aufgaben_wirkung` | fait sous zwilling:modul_verhalten_1213 | schicht, baustelle | — | banc |
| berichte | Abläufe & Koordination | Berichte | Kritische Berichte mit ihrer Ursachenkette; der Tagesbericht ist mit dem vorbelegt, was wirklich getan wurde. | `berichte_ursachenkette`, `tagesbericht_vorbelegt`, `tagesbericht_ist_checkin` | fait sous zwilling:modul_verhalten_1213 | schicht, baustelle | — | banc |
| ln | LN & Projekte | Leistungsnachweise | LN aus Plan und Durchführung vorbereitet, vor dem Versand geprüft, Rücklauf vorhergesagt. | `ln_vorbereitet_geprueft` | fait sous zwilling:modul_verhalten_1213 | schicht, baustelle | — | banc |
| postfach | LN & Projekte | LN-Postfach | Erwartete LN, die noch nicht da sind, mit dem richtigen Zeitpunkt zum Nachfassen. | `ln_postfach_erwartet` | fait sous zwilling:modul_verhalten_1213 | schicht, baustelle | — | banc |
| projekte | LN & Projekte | Projekte | LV-Hülle bis zum Ende der Baustelle vorhergesagt; Nachtrag rechtzeitig; Funktion außerhalb des LV schon beim Planen. | `projekte_huelle` | fait sous zwilling:modul_verhalten_1213 | baustelle | — | banc |
| fuel | Geld | Kraftstoff | Tankbeleg mit der geplanten Fahrt und dem Fahrzeug abgeglichen; geprüfte Belege gesammelt zum Versand an Lexoffice. | `kraftstoff_plan` | fait sous zwilling:modul_verhalten_1213 | baustelle | — | banc |
| lohn | Geld | Lohn | Nur der Fortschritt: was die Freigabe blockiert. Keine Rechnung, kein Lohnbetrag. **(avancement seul)** | — | fait (bande) | — | — | banc |
| lohnauto | Geld | Lohn | Nur der Fortschritt: was die Freigabe blockiert. Keine Rechnung, kein Lohnbetrag. **(avancement seul)** | — | fait (bande) | — | — | banc |
| lohnmonat | Geld | Lohn | Nur der Fortschritt: was den Monatsabschluss blockiert. Keine Rechnung, kein Lohnbetrag. **(avancement seul)** | — | fait (bande) | — | — | banc + capture |
| loehne | Geld | Lohn | Nur der Fortschritt. Keine Rechnung, kein Lohnbetrag. **(avancement seul)** | — | fait (bande) | — | — | banc |
| finanzen | Geld | Statistik | Wirtschaftlichkeit je Baustelle, gemessen und vorhergesagt. | `finanzen_wirtschaftlichkeit` | fait sous zwilling:modul_verhalten_1213 | baustelle | — | banc |
| rentab | Geld | Statistik | Wirtschaftlichkeit je Baustelle, gemessen und vorhergesagt. | `wirtschaftlichkeit_prognose` | fait sous zwilling:modul_verhalten_1213 | baustelle | — | banc |
| statzuord | Geld | Statistik | Kosten-Zuordnung vorgeschlagen. | `kosten_zuordnung_vorschlag` | fait sous zwilling:modul_verhalten_1213 | baustelle | — | banc |
| statkosten | Geld | Statistik | Kosten je Baustelle, gemessen und vorhergesagt. | `kosten_je_baustelle_prognose` | fait sous zwilling:modul_verhalten_1213 | baustelle | — | banc |
| kosten | Geld | Statistik | Kosten je Baustelle, gemessen und vorhergesagt. | `kosten_je_baustelle_prognose` | fait sous zwilling:modul_verhalten_1213 | baustelle | — | banc |
| defizit | Geld | Statistik | Defizite mit ihrer Ursache in der Kette. | `defizit_ursache_kette` | fait sous zwilling:modul_verhalten_1213 | baustelle | — | banc |
| quartal | Geld | Statistik | Das Quartal, gemessen und vorhergesagt. | `periode_prognose` | fait sous zwilling:modul_verhalten_1213 | — | — | banc |
| monat | Geld | Statistik | Der Monat, gemessen und vorhergesagt. | `periode_prognose` | fait sous zwilling:modul_verhalten_1213 | — | — | banc |
| bilanz | Geld | Bilanz | Was diese Woche verhindert wurde, in Stunden. | `bilanz_verhindert` | fait sous zwilling:modul_verhalten_1213 | — | — | banc |
| fzliste | Ressourcen | Fuhrpark | Fahrzeug aus dem Plan vorgeschlagen; TÜV und Führerschein gegen künftige Schichten geprüft. | `fuhrpark_plan` | fait sous zwilling:modul_verhalten_1213 | schicht, baustelle | — | banc |
| fzzuord | Ressourcen | Fuhrpark | Fahrzeug aus dem Plan vorgeschlagen; ein Schaden macht es unverfügbar und ordnet die Fahrten neu. | `fuhrpark_plan` | fait sous zwilling:modul_verhalten_1213 | schicht, baustelle | — | banc |
| fzprotokoll | Ressourcen | Fuhrpark | Übergaben und Schäden mit ihrer Wirkung auf die Fahrten. | `fuhrpark_plan` | fait sous zwilling:modul_verhalten_1213 | schicht, baustelle | — | banc |
| fzpostfach | Ressourcen | Fuhrpark | Eingänge des Fuhrparks an ihrem Fahrzeug. | `fuhrpark_eingang_fahrzeug` | fait sous zwilling:modul_verhalten_1213 | schicht, baustelle | — | banc |
| fzfuehrerschein | Ressourcen | Fuhrpark | Führerscheine gegen die künftigen Schichten geprüft, bevor sie ablaufen. | `fuhrpark_plan` | fait sous zwilling:modul_verhalten_1213 | schicht, baustelle | — | banc |
| fzadac | Ressourcen | Fuhrpark | Pannen mit ihrer Wirkung auf die Schichten. | `fuhrpark_plan` | fait sous zwilling:modul_verhalten_1213 | schicht, baustelle | — | banc |
| fzwartung | Ressourcen | Fuhrpark | TÜV und Wartung gegen die künftigen Schichten geprüft. | `fuhrpark_plan` | fait sous zwilling:modul_verhalten_1213 | schicht, baustelle | — | banc |
| fzereignis | Ressourcen | Fuhrpark | Ereignisse am Fahrzeug mit ihrer Wirkung auf die Fahrten. | `fuhrpark_plan` | fait sous zwilling:modul_verhalten_1213 | schicht, baustelle | — | banc |
| fzfahrten | Ressourcen | Fuhrpark | Fahrten gegen den Plan abgeglichen. | `fuhrpark_fahrten_plan` | fait sous zwilling:modul_verhalten_1213 | schicht, baustelle | — | banc |
| fzversicherung | Ressourcen | Fuhrpark | Versicherungen vor ihrem Ablauf. | `fuhrpark_plan` | fait sous zwilling:modul_verhalten_1213 | schicht, baustelle | — | banc |
| fzkosten | Ressourcen | Fuhrpark | Kosten je Fahrzeug, gemessen und vorhergesagt. | `fuhrpark_kosten_prognose` | fait sous zwilling:modul_verhalten_1213 | schicht, baustelle | — | banc |
| fahrgemeinschaft | Ressourcen | Fahrgemeinschaft | Gruppen bei jeder Planänderung neu gerechnet, bester Kompromiss der Kilometer. | `fahrgemeinschaft_plan` | fait sous zwilling:modul_verhalten_1213 | schicht, baustelle | plan | banc |
| material | Ressourcen | Material | Bedarf aus Plan und Projektierung; Mindestbestand vorhergesagt; Rückgaben am Baustellenende. | `material_bestand` | fait sous zwilling:modul_verhalten_1213 | baustelle | — | banc + capture |
| matverfolgung | Ressourcen | Material | Rückgaben am Baustellenende ausgelöst, überfällige Rückgaben zuerst. | `material_rueckgaben` | fait sous zwilling:modul_verhalten_1213 | baustelle | — | banc |
| unterkunft | Ressourcen | Unterkunft | Unterkunft oder Tankgeld verglichen; Buchungen folgen dem Plan; bezahltes leeres Bett gemeldet. | `unterkunft_plan` | fait sous zwilling:modul_verhalten_1213 | baustelle | plan | banc + capture |
| stamm | Verwaltung & Konformität | Stammdaten | Nachweise gegen den künftigen Plan; ein Eintritt startet die Aufnahme, ein Austritt listet die neu zu besetzenden Schichten. | `stamm_nachweis_ein_austritt` | fait sous zwilling:modul_verhalten_1213 | — | — | banc |
| dokumente | Verwaltung & Konformität | Pflichten · Nachweise | Nachweise gegen den künftigen Plan geprüft, bevor sie ablaufen. | `nachweis_gegen_plan` | fait sous zwilling:modul_verhalten_1213 | schicht | — | banc |
| schulungen | Verwaltung & Konformität | Schulungen | Fehlende Unterweisungen als rote Bedingung vor der Schicht. | `unterweisung_vor_schicht` | fait sous zwilling:modul_verhalten_1213 | schicht | — | banc |
| psakleidung | Verwaltung & Konformität | PSA | Fehlende Ausrüstung als Bedingung vor der Schicht. | `psa_vor_schicht` | fait sous zwilling:modul_verhalten_1213 | — | — | banc |
| medizinisch | Verwaltung & Konformität | Vorsorge | Fällige Vorsorge vor der Schicht — ohne Gesundheitsangaben in der Bande. | `vorsorge_vor_schicht` | fait sous zwilling:modul_verhalten_1213 | — | — | banc |
| datencenter | Verwaltung & Konformität | Datencenter | Ein eingegangenes Dokument hängt sich an sein Objekt und schließt die passende Anfrage. | `datencenter_eingang_objekt` | fait sous zwilling:modul_verhalten_1213 | — | — | banc |
| auditmappe | Verwaltung & Konformität | Audit | Eine Nichtkonformität ist mit ihrer Ursache in der Kette verbunden. | `mappe_ursache` | fait sous zwilling:modul_verhalten_1213 | baustelle | — | banc |
| abweichungen | Verwaltung & Konformität | Abweichungen | Die Wirksamkeit einer Maßnahme wird gemessen: ist die Abweichung wiedergekommen? | `nk_wirksamkeit` | fait sous zwilling:modul_verhalten_1213 | baustelle | — | banc |
| qmcockpit | Verwaltung & Konformität | QM | Kontrollen dorthin, wo das Risiko am höchsten ist. | `kontrolle_risiko` | fait sous zwilling:modul_verhalten_1213 | baustelle | — | banc |
| ueberwachung | Verwaltung & Konformität | Überwachung | Kontrollen dorthin, wo das Risiko am höchsten ist. | `kontrolle_risiko` | fait sous zwilling:modul_verhalten_1213 | baustelle | — | banc |
| dokumentation | Verwaltung & Konformität | Dokumentation | Nachweise und Leitfäden an ihrem Objekt. | `dokumentation_objekt`, `dokumentation_leitfaeden` (à coder) | geplant | — | — | banc |
| notation | Verwaltung & Konformität | Notation | Objektive Punkte aus den erfassten Fakten vorgeschlagen. | `notation_fakten` | fait sous zwilling:modul_verhalten_1213 | — | — | banc |
| verlauf | Verwaltung & Konformität | Verlauf | Das Gedächtnis des Zwillings: nachspielen, belegen, rückgängig machen. | `verlauf_gedaechtnis`, `verlauf_rueckgaengig` | fait sous zwilling:modul_verhalten_1213 | — | — | banc |
| speicher | Verwaltung & Konformität | Papierkorb | Das Gedächtnis des Zwillings: nachspielen, belegen, rückgängig machen. | `speicher_belege`, `speicher_rueckgaengig` (à coder) | geplant | — | — | banc |
| diagnose | Kommunikation & Smart | Diagnose | Die Gesundheit des Zwillings: Frische der Messungen, Fehler, Vorhersage gegen Ist. | `diagnose_gesundheit`, `diagnose_vorhersage` | fait sous zwilling:modul_verhalten_1213 | — | — | banc |
| cockpit | Leitung | Cockpit | Die Kette der Stunde und ihre Ausnahmen. | `cockpit_stundenkette` | fait sous zwilling:modul_verhalten_1213 | schicht, baustelle | tagesberichte_team | banc |
| gfcockpit | Leitung | Cockpit | Die Kette der Stunde und ihre Ausnahmen. | `gf_kette` | fait sous zwilling:modul_verhalten_1213 et la clé du Leitstand | schicht, baustelle | tagesberichte_team | banc |
| ziele | Leitung | Ziele | Jedes Ziel mit seinem Ist, gemessen, nie erfasst. | `ziele_ist` | fait sous zwilling:modul_verhalten_1213 | — | — | banc |
| lage | Zwilling | Lage | vue du Zwilling elle-même — pas de seconde bande | — | — | — | — | banc |
| entscheidungen | Zwilling | Kompass | vue du Zwilling elle-même — pas de seconde bande | — | — | — | — | banc |
| assistent | Zwilling | Josan | vue du Zwilling elle-même — pas de seconde bande | — | — | — | — | banc |
| konto | Zwilling | Mein Konto | vue du Zwilling elle-même — pas de seconde bande | — | — | — | — | banc |
| showroom | Zwilling | Showroom | vue du Zwilling elle-même — pas de seconde bande | — | — | — | — | banc |
| mein_zwilling | Zwilling | Mein Zwilling | vue du Zwilling elle-même — pas de seconde bande | — | — | — | — | banc |
| tagesbericht | Zwilling | Mein Tagesbericht | vue du Zwilling elle-même — pas de seconde bande | — | — | — | — | banc |
| tagesberichte_team | Zwilling | Digitaler Zwilling | vue du Zwilling elle-même — pas de seconde bande | — | — | — | — | banc |
| tagesbericht_stand | Zwilling | Tagesbericht · Stand | vue du Zwilling elle-même — pas de seconde bande | — | — | — | — | banc |

## Ce qui reste

- Toute ligne « geplant » : comportement à coder, dans l'ordre de la chaîne (voir `docs/schalter/zwilling-modul-verhalten-1213.md`).
- Aperçu d'impact AVANT d'enregistrer : trois formulaires (étape 5b, `IMPAKT-ETAPE5B-1213.md`).
- Heures en jeu : la file ne porte pas encore `stunden` sur ses faits ; la bande ne les estime jamais.
- Le terrain (Mitarbeiter-App) n'a pas de bande : elle est montée dans la coque de la Dispo seulement.
