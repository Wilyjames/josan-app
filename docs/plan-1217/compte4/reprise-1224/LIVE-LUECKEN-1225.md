# Le direct : quels gestes laissent une ligne au Verlauf (ZWILLING-SMART-2, 25.12.2026)

Ordre du Chef de 16:17 : l'animation doit correspondre à ce qui se passe vraiment. La ville ne peut jouer que ce qui est écrit au journal (`event_log`). Ce fichier dit ce qui y est, ce qui manquait, et ce qui manque encore.

**En bref**
- Deux relevés, parce que le premier seul se trompait. Vu des écrans, il ne restait presque rien (14 gestes). Vu du serveur, plus de cent portes étaient muettes : le premier relevé ne voit pas les portes écrites sur une seule ligne (groupes, sondages, échanges de Schicht, statut du Mitarbeiter, réglages du Zwilling).
- Le lot 62 donne une ligne à 151 portes (155 avec le lot 66), sous la clé `zwilling:live_1225` (éteinte : rien ne change). La ligne n'est écrite qu'après un oui du serveur ; un « non » sans erreur, ou un geste déjà fait, n'en écrit pas.
- Dans la ligne : qui, quel geste, le numéro de la chose, et parfois un état pris dans une liste (« genehmigt », « Stufe 2 »). Jamais un texte, un motif, un nom, un montant ni la santé. Pour ces portes, il n'y a donc pas de vrai « avant → après ».
- Les sortes de gestes, pour la ville et la maquette : `LIVE-SORTEN-1225.json` (1038 sortes : code, mot affiché, module, maison ; `haus: null` = pas de maison connue).

**Limites, à lire avant de citer un chiffre**
- C'est une lecture du code, pas une mesure dans la vraie base. Les fichiers de paie ne sont jamais ouverts.
- Le relevé vu des écrans suit les appels par leur nom : « a une ligne » peut être trop optimiste. La contre-épreuve vue du serveur est plus sûre pour dire « n'a rien ».
- Les écritures faites par le serveur seul (tâches de nuit, robots) sont chez Z1.

Rejouer : `node scripts/live-1225/luecken.mjs`, `node scripts/live-1225/tueren.mjs`, sortes : `SORTEN=x.json npx vitest run scripts/live-1225/sorten.test.js --config scripts/live-1225/vitest.config.js`.

## 1. Vu des écrans, par module

| Module | Gestes | sans ligne avant | sans ligne après |
|---|---|---|---|
| tagesbericht | 46 | 43 | 3 |
| kraftstoff | 20 | 5 | 0 |
| projekte | 19 | 4 | 0 |
| lib | 40 | 3 | 1 |
| chat | 15 | 2 | 0 |
| einsatzsteuerung | 8 | 2 | 2 |
| ln | 27 | 2 | 2 |
| notifications | 12 | 2 | 2 |
| data | 5 | 1 | 1 |
| dateien | 7 | 1 | 1 |
| dispoteam | 5 | 1 | 1 |
| koordination | 20 | 1 | 1 |
| papierkorb | 1 | 1 | 0 |
| v2 | 1 | 1 | 0 |
| abschluss | 1 | 0 | 0 |
| abwesenheit | 1 | 0 | 0 |
| anschlaege | 5 | 0 | 0 |
| antraege | 11 | 0 | 0 |
| audit | 1 | 0 | 0 |
| bestaetigung | 10 | 0 | 0 |
| datencenter | 7 | 0 | 0 |
| demo | 2 | 0 | 0 |
| dokumentation | 1 | 0 | 0 |
| durchfuehrung | 2 | 0 | 0 |
| fahrgemeinschaft | 21 | 0 | 0 |
| fuhrpark | 22 | 0 | 0 |
| legacy | 14 | 0 | 0 |
| material | 25 | 0 | 0 |
| notation | 12 | 0 | 0 |
| projektierung | 5 | 0 | 0 |
| smart | 11 | 0 | 0 |
| stammdaten | 1 | 0 | 0 |
| statistik | 15 | 0 | 0 |
| unterkunft | 27 | 0 | 0 |
| verwaltung | 35 | 0 | 0 |
| zeitbefund | 2 | 0 | 0 |
| zwillingRegler | 1 | 0 | 0 |
| **tous** | **458** | **69** | **14** |

Ce qui reste ici : données de démonstration, lectures, fonctions d'aide et réglages privés.

| Module | Où |
|---|---|
| data | `data/repositories/planung.js:1687` (an) |
| lib | `lib/files.js:442` (lauf) |
| dateien | `modules/dateien/repository.js:743` (seedeDemoDateien) |
| dispoteam | `modules/dispoteam/komm/chatArchiv.js:24` (setzen) |
| einsatzsteuerung | `modules/einsatzsteuerung/saat.js:626` (personalakteSaen) |
| einsatzsteuerung | `modules/einsatzsteuerung/saat.js:644` (personalaktePurgieren) |
| koordination | `modules/koordination/repository.js:2092` (vor) |
| ln | `modules/ln/managementRepository.js:1511` (t) |
| ln | `modules/ln/repository.js:500` (tagVon) |
| notifications | `modules/notifications/nichtStoeren.js:27` (nichtStoerenSetzen) |
| notifications | `modules/notifications/repository.js:205` (seedeDemoNotifications) |
| tagesbericht | `modules/tagesbericht/dialogRepository.js:101` (punkteOffen) |
| tagesbericht | `modules/tagesbericht/repository.js:264` (zahl) |
| tagesbericht | `modules/tagesbericht/repository.js:327` (meinZwillingProfilLesen) |

## 2. Vu du serveur : les 151 portes qui ont maintenant leur ligne

411 fonctions du serveur qui écrivent sont appelées par l'app.

### kraftstoff

| Porte | Mot affiché |
|---|---|
| `kraftstoff_lexoffice_freigeben` | Für Lexoffice freigegeben |
| `kraftstoff_lexoffice_erneut_freigeben` | Erneut für Lexoffice freigegeben |
| `kraftstoff_lexoffice_wieder_bereit` | Lexoffice: wieder bereit zur Freigabe |
| `kraftstoff_lexoffice_bearbeiten` | Lexoffice: Angaben korrigiert |
| `kraftstoff_lexoffice_vorschau_senden` | Geprüft und an Lexoffice gesendet |
| `geld_lexoffice_einspruch_setzen` | Einspruch gegen Übergabe an Lexoffice |
| `kraftstoff_lexoffice_doch_senden` | Doch an Lexoffice gesendet |
| `kraftstoff_lexoffice_erledigt` | Lexoffice-Beleg erledigt |

### koordination

| Porte | Mot affiché |
|---|---|
| `dispo_chat_termin_anlegen` | Termin vorgeschlagen |
| `tagesbericht_anhang_archivieren` | Anhang archiviert |
| `tagesbericht_frist_erledigen` | Frist bearbeitet |
| `tagesbericht_frist_schreiben` | Frist gespeichert |
| `tagesbericht_netz_vorschlag_entscheiden` | Vorschlag entschieden |
| `netz_leitung_entscheiden` | Entscheidung der Leitung |
| `tagesbericht_auftrag_abteilung_setzen` | Abteilung eines Auftrags festgelegt |
| `tagesbericht_auftrag_anlegen` | Auftrag der Leitung angelegt |
| `tagesbericht_auftrag_uebernehmen` | Auftrag übernommen |
| `tagesbericht_lernen_annehmen` | Vorschlag aus Erfahrung angenommen |
| `tagesbericht_lernen_ablehnen` | Vorschlag aus Erfahrung abgelehnt |
| `tagesbericht_kann_nicht` | Vertretung für eine Funktion nötig |
| `tagesbericht_uebergabe_schreiben` | Übergabe geschrieben |
| `tagesbericht_uebergabe_quittieren` | Übergabe quittiert |
| `tagesbericht_rueckgabe_schreiben` | Rückgabe geschrieben |
| `team_anforderung_stellen` | Anfrage gestellt |
| `team_anforderung_erinnern` | An Anfrage erinnert |
| `team_anforderung_zurueckziehen` | Anfrage zurückgezogen |
| `team_anforderung_antworten` | Anfrage beantwortet |
| `josan_relais_beantworten` | Weitergabe beantwortet |
| `josan_relais_zurueckziehen` | Weitergabe zurückgezogen |
| `tagesbericht_tag_schreiben` | Tagesbericht gespeichert |
| `tagesbericht_erinnern` | An den Tagesbericht erinnert |
| `tagesbericht_rueckmeldung_schreiben` | Rückmeldung geschrieben |
| `tagesbericht_rueckmeldung_korrigieren` | Rückmeldung korrigiert |
| `tagesbericht_rueckmeldung_zuruecknehmen` | Rückmeldung zurückgenommen |
| `tagesbericht_gf_punkt_setzen` | Punkt für die Geschäftsführung gesetzt |
| `tagesbericht_gf_punkt_zurueckziehen` | Punkt für die Geschäftsführung zurückgezogen |
| `tagesbericht_gf_punkt_erledigen` | Punkt der Geschäftsführung erledigt |
| `tagesbericht_weitergabe_anbieten` | Aufgabe weitergegeben |
| `tagesbericht_weitergabe_entscheiden` | Weitergegebene Aufgabe entschieden |
| `tagesbericht_weitergabe_zurueckziehen` | Weitergegebene Aufgabe zurückgezogen |
| `tagesbericht_messpunkt_schreiben` | Messpunkt eingetragen |
| `tagesbericht_ziele_schreiben` | Ziele geändert |
| `tagesbericht_zielgespraech_schreiben` | Zielgespräch eingetragen |
| `netz_schritt_erledigt` | Schritt als erledigt gemeldet |
| `zwilling_fakt_schliessen` | Hinweis des Zwillings geschlossen |
| `zwilling_auftrag_ja` | Vorschlag des Zwillings angenommen |
| `zwilling_auftrag_vorschlag_ja` | Vorschlag des Zwillings angenommen |
| `zwilling_auftrag_nein` | Vorschlag des Zwillings abgelehnt |
| `zwilling_auftrag_rueckgaengig` | Auftrag des Zwillings zurückgenommen |
| `zwilling_auftrag_hebung_halt` | Auftrag des Zwillings angehalten |
| `zwilling_auftrag_unklar_klaeren` | Auftrag des Zwillings geklärt |

### ln

| Porte | Mot affiché |
|---|---|
| `ln_mail_eingang_erledigen` | Eingang zum Leistungsnachweis erledigt |
| `ln_nummer_zuordnen` | LN-Nummer zugeordnet |

### system

| Porte | Mot affiché |
|---|---|
| `tagesbericht_ablauf_schreiben` | Ablauf gespeichert |
| `netz_steuerung_anwenden` | Steuerung des Zwillings geändert |
| `netz_steuerung_zurueck` | Steuerung des Zwillings zurückgesetzt |
| `netz_schutz_einstufen` | Schutz eingestuft |
| `netz_reglage_anwenden` | Einstellung des Zwillings geändert |
| `netz_reglage_zurueck` | Einstellung des Zwillings zurückgesetzt |
| `netz_schritt_steuerung_anwenden` | Steuerung der Schritte geändert |
| `netz_schritt_steuerung_ende` | Ende eines Schritts festgelegt |
| `netz_schritt_steuerung_zurueck` | Steuerung der Schritte zurückgesetzt |
| `netz_stufe3_vorschlag_uebernehmen` | Stufe 3 übernommen |
| `netz_stufe3_vorschlag_zuruecksetzen` | Stufe 3 zurückgesetzt |
| `netz_eskalation_anwenden` | Eskalation geändert |
| `netz_eskalation_zurueck` | Eskalation zurückgesetzt |
| `netz_verantwortung_anwenden` | Verantwortung geändert |
| `netz_verantwortung_zurueck` | Verantwortung zurückgesetzt |
| `netz_funktion_last_anwenden` | Belastung einer Funktion geändert |
| `netz_funktion_last_zurueck` | Belastung einer Funktion zurückgesetzt |
| `netz_signal_kanal_anwenden` | Kanal eines Signals geändert |
| `netz_signal_kanal_zurueck` | Kanal eines Signals zurückgesetzt |
| `netz_signal_regler_anwenden` | Signal eingestellt |
| `netz_signal_regler_zurueck` | Einstellung eines Signals zurückgesetzt |
| `netz_signal_schwelle_anwenden` | Schwelle eines Signals geändert |
| `netz_signal_schwelle_zurueck` | Schwelle eines Signals zurückgesetzt |
| `rechte_je_konto_geben` | Recht für ein Konto gegeben |
| `rechte_je_konto_beenden` | Recht für ein Konto beendet |
| `papierkorb_wiederherstellen` | Aus dem Papierkorb wiederhergestellt |
| `tagesbericht_fenster_schreiben` | Zeitfenster des Tagesberichts geändert |
| `tagesbericht_draht_entscheiden` | Verbindung entschieden |
| `plansperre_haupt_setzen` | Plansperre geschaltet |
| `v2_baustelle_rechte_setzen_1222` | Baustellen eines Kontos geändert |
| `smart_ki_setzen` | Wily-KI geschaltet |
| `betriebswert_setzen` | Betriebswert geändert |
| `standardwert_setzen` | Standardwert geändert |
| `geldwert_setzen` | Standardwert geändert |
| `geldwert_zurueck` | Standardwert zurückgesetzt |
| `planspiel_freigabe_setzen` | Freigabe des Zwillings geändert |
| `zwilling_schwelle_setzen` | Schwelle des Zwillings geändert |
| `zwilling_selbststaendigkeit_setzen` | Stufe des Zwillings geändert |
| `zwilling_selbststaendigkeit_zuruecknehmen` | Stufe des Zwillings zurückgenommen |
| `zwilling_autonomie_setzen` | Stufe des Zwillings geändert |
| `zwilling_stufe_loesen` | Eigene Stufe gelöst |
| `zwilling_kette_stufe_setzen` | Stufe des Zwillings geändert |
| `zwilling_ablauf_stufe_setzen` | Stufe des Zwillings geändert |
| `zwilling_schutz_regler_setzen` | Schutzregler geändert |
| `zwilling_bereich_stopp_setzen` | Bereich des Zwillings gestoppt |
| `zwilling_bereich_stopp_aufheben` | Bereich des Zwillings läuft wieder |
| `netz_echt_fortsetzen` | Netz fortgesetzt |
| `netz_pause_fragt_setzen` | Netz pausiert |
| `netz_pause_fragt_fortsetzen` | Pause des Netzes beendet |
| `netz_profil_verteilung_uebernehmen` | Verteilung auf Profile geändert |
| `netz_profil_verteilung_zurueck` | Verteilung auf Profile zurückgesetzt |
| `netz_verteilung_uebernehmen` | Verteilung geändert |
| `netz_verteilung_zurueck` | Verteilung zurückgesetzt |

### chat

| Porte | Mot affiché |
|---|---|
| `team_alle_entfernen` | Nachricht für alle entfernt |
| `team_gruppe_anlegen` | Gruppe angelegt |
| `team_gruppe_anlegen_einmal` | Gruppe angelegt |
| `team_gruppe_umbenennen` | Gruppe umbenannt |
| `team_gruppe_bild_setzen` | Bild der Gruppe geändert |
| `team_gruppe_mitglieder_setzen` | Mitglieder der Gruppe geändert |
| `team_gruppe_verlassen` | Gruppe verlassen |
| `team_gruppe_senden` | Nachricht an die Gruppe |
| `team_gruppe_zitat_senden` | Nachricht an die Gruppe |
| `team_gruppe_dringend_senden` | Dringende Nachricht an die Gruppe |
| `team_gruppe_zurueckziehen` | Nachricht an die Gruppe zurückgezogen |
| `team_gruppe_bestaetigen` | Nachricht an die Gruppe bestätigt |
| `team_alle_senden` | Nachricht an alle |
| `team_alle_zitat_senden` | Nachricht an alle |
| `team_alle_zurueckziehen` | Nachricht an alle zurückgezogen |
| `alle_kanal_profil_setzen` | Kanal für alle geändert |
| `ma_chat_termin_anlegen` | Termin im Chat angelegt |
| `ma_chat_termin_zusagen` | Termin im Chat beantwortet |
| `ma_chat_termin_absagen` | Termin im Chat abgesagt |
| `ma_chat_umfrage_anlegen` | Umfrage angelegt |
| `ma_chat_umfrage_abstimmen` | In der Umfrage abgestimmt |
| `ma_chat_umfrage_schliessen` | Umfrage geschlossen |
| `dispo_gruppe_senden` | Nachricht im Dispo-Team |
| `dispo_gruppe_zurueckziehen` | Nachricht im Dispo-Team zurückgezogen |
| `dispo_gruppe_profil_setzen` | Dispo-Team-Gruppe geändert |
| `team_nachricht_bearbeiten` | Nachricht im Dispo-Team bearbeitet |
| `dispo_gruppe_anheften` | Nachricht im Dispo-Team angeheftet |
| `dispo_nachricht_anheften` | Nachricht im Dispo-Team angeheftet |
| `dispo_chat_umfrage_anlegen` | Umfrage angelegt |
| `dispo_chat_umfrage_abstimmen` | In der Umfrage abgestimmt |
| `dispo_chat_umfrage_schliessen` | Umfrage geschlossen |
| `dispo_chat_termin_zusagen` | Termin im Chat beantwortet |

### einsatzsteuerung

| Porte | Mot affiché |
|---|---|
| `ma_status_melden` | Status gemeldet |
| `ma_status_nachmelden` | Status nachgemeldet |
| `team_tausch_vorschlagen` | Tausch vorgeschlagen |
| `team_tausch_antworten` | Tausch beantwortet |
| `team_tausch_zurueckziehen` | Tausch zurückgezogen |
| `team_tausch_entscheiden` | Tausch entschieden |

### projekte

| Porte | Mot affiché |
|---|---|
| `projekt_doku_speichern` | Projektdokument gespeichert |
| `projekt_doku_unterschreiben` | Projektdokument unterschrieben |
| `bautagebuch_schreiben_stand` | Bautagebuch gespeichert |
| `bautagebuch_freigeben` | Freigabe im Bautagebuch |

### verwaltung

| Porte | Mot affiché |
|---|---|
| `psa_ausgabe_anlegen` | PSA ausgegeben |
| `psa_ausgabe_unterschreiben` | PSA-Ausgabe unterschrieben |

### zeitbefund

| Porte | Mot affiché |
|---|---|
| `ist_person_zuordnen` | Ist-Stunden einer Person zugeordnet |

Trois écritures directes dans une table ont aussi leur ligne : envoi d'un LN, données d'un contrat, carte « Lernen ».

## 3. Sans ligne, exprès

- **Ce qui ne regarde que la personne** : « Nicht stören », chat archivé, marqué ou muet, lu, statut avec emoji, appareil pour les Push, préférences, rappels et mémoire de Wily.
- **Gespräch-Termine** (fixer, déplacer, annuler, confirmer) : une ligne pourrait laisser deviner un sujet de santé.
- **Techniques** : écriture des tables, numéros, copies de sûreté, mesures, étapes internes d'un ordre du Zwilling. Le geste au-dessus porte la ligne.

## 4. Ajouté ensuite (lot 66)

Photo de profil posée ou enlevée, mot de passe changé (dit seulement qu'il l'est), pièce jointe du Tagesbericht, « Erinnern » repris, réaction à un message : une ligne après la réussite. `material_verlust_nachtraeglich` écrivait déjà la sienne.

## 4b. Ce que le serveur fait seul (Z1, c47f04c6b84, migration 20261224021100)

| Geste | Avant | Après |
|---|---|---|
| Rapprochement des absences, Stufe 4, passage des fenêtres, rappels, rangement du Zwilling, propositions de rangement | écrits au journal, mais sans la marque du Verlauf | une ligne, mêmes mots que dans l'app |
| Hinweise envoyés par le serveur | rien | `server_hinweise` : une ligne par passage, nombre par sorte |
| Ordres du Zwilling créés ou changés d'état par le serveur | rien | `server_auftraege` : nombre par état |
| Papierkorb vidé après le délai, sauvegarde | rien | `server_papierkorb`, `server_sicherung` |
| Führerschein, nom changé dans les Anträge, absence saisie au bureau, compte fermé après départ, effacements après délai | sous une autre marque | une ligne d'accompagnement, sans numéro ni motif |
| Sicherheitsrisiko signalé | sous une autre marque | sous « system » : seulement qui lit tout le voit |

Sans ligne, exprès : horloges et surveillances du serveur qui n'ont rien changé.

## 5. Encore ouvert

- Pas vérifié : `kosten_zuordnung_zuruecksetzen`, `netz_qe_saisie_1202`.
- Domaine `dispoteam` : ses lignes ne sont visibles que des profils qui voient tout, et de leur auteur.

## 6. L'écran de l'autre change-t-il sans recharger ? (Z4, 26.12.2026)

App `c4/live-alle-profile-1226` @ 38ceeff85ec, clé `echtzeit:tabellen_1226`, migration 20261224024000. Banc à deux ou trois appareils, monde inventé. Temps entre le oui du serveur et l'écran de l'autre personne (texte affiché, ou nouvelle lecture de sa porte), en secondes, le plus lent des profils qui regardent.

| Geste | Qui regarde | 1440 | 390 | Clé éteinte (après 9 s) |
|---|---|---|---|---|
| Message à tous | Mitarbeiter | 0,3 | 0,8 | jamais |
| Nouveau groupe | Einsatzleiter, Mitarbeiter | 0,5 | 0,9 | jamais |
| Message dans le groupe | les mêmes | 0,5 | 0,7 | jamais |
| Sondage dans le groupe | les mêmes | 0,5 | 0,7 | jamais |
| Vote depuis le téléphone | Einsatzleiter | 0,4 | 0,4 | pas jouable |
| Groupe renommé | Einsatzleiter, Mitarbeiter | 0,4 | 1,0 | jamais |
| Message retiré | les mêmes | 0,4 | 0,7 | sans valeur (le message n'était jamais arrivé) |
| Message du chat interne | Einsatzleiter | 0,4 | 0,4 | 1,0 à 4,9 |
| Demande à une personne | Mitarbeiter | 0,5 | 0,7 | jamais |
| Réponse de la personne | Einsatzleiter | 0,5 | 0,8 | jamais |
| Niveau du Zwilling posé | Chefin, Einsatzleiter | 0,5 | 0,7 | 1,3 (déjà en direct) |
| Relais : question, réponse | Einsatzleiter, puis Chefin | 0,7 | 0,7 | jamais |
| Statut d'une personne | Einsatzleiter, Chefin | 0,7 | 0,3 | jamais |
| PSA remise | Verwaltung, Chefin | 0,8 | 0,7 | jamais |
| Accident au Verbandbuch | Lohn, Chefin | 0,6 | 0,6 | jamais |
| Bautagebuch | Einsatzleiter, Chefin | 0,7 | 0,7 | jamais |
| Tagesbericht | Administrator | 0,3 | 0,7 | jamais |
| Paie versée, Entscheidungen | Administrator | 0,8 | 0,7 | jamais |
| Paie versée, Mein Zwilling | Lohn | 0,7 | 1,1 | jamais |
| Justificatif de carburant | Kraftstoff, Chefin | 0,5 | 0,5 | Chefin 1,1, Kraftstoff jamais |
| Ablauf modifié | Chefin | 0,4 | 0,3 | 0,5 (déjà en direct) |

**Bande Live et cloche** (14 profils de bureau du banc, app du 61, avant la réunion) : tout ce que chacun a le droit de voir arrive en 2,2 s au plus, rien de trop n'arrive ; la cloche en 0,4 à 0,8 s.

**À lire avant de citer**
- Le tableau joue un geste par sorte de chemin, pas les 1038 sortes une par une. La migration couvre environ 148 tables ; un essai vérifie que chacune sonne et a son écran dans la carte.
- À 1440, les cinq dernières lignes viennent de l'app du 64, les autres de celle du 63d ; le 390 vient du 63d.
- Le banc imite le service Realtime. Ni la vraie base ni la charge en production ne sont mesurées.
- « Lohn-Monat » du profil Lohn ne montre pas la paie versée : cette personne la voit dans « Mein Zwilling ».

Rejouer : `node scripts/echtzeit-1226/zwei.mjs <rapport.json>` (`BREITE=390`, `SCHLUESSEL=aus`), `live.mjs` pour la bande, `recht.mjs` pour les droits.
