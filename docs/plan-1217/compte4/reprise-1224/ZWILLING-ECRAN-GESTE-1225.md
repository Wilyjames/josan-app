# Le Zwilling dans chaque écran · table écran × geste (concept 1, n° 1)

ZWILLING-SMART-2, 25.12.2026. Mes écrans : Wochenplan, Urlaub, Krank, Schichttausch, Präsenz, Leistungsnachweise. Les autres : A4, A6, JUMEAU-2.
« FINI » = joué base relue. « EXISTE » = dans le code et testé, pas rejoué sur la tête du 46. « MANQUE » = pas là.
Clé `planung:nur_einsatzleitung_1225` allumée (lot 54, afe21cda7e3) : « Ersatz übernehmen », « einsetzen » et « Plan senden » par le Zwilling = Einsatzleitung et Administrator seulement. La Geschäftsführung lit le Vorschlag et le donne comme Aufgabe. Les lignes « chefin » plus bas ont été jouées avant cette règle.
Pièces : `FolgenTor` (avant un geste que le moteur calcule), `ZwillingHier` (une chose à régler, tout écran ; 8cbb7405acd).

| Écran | Geste | Suite dite avant | Solution en un bouton | « Im Zwilling » | État |
|---|---|---|---|---|---|
| Anträge | Urlaub genehmigen | oui | Genehmigen und Ersatz übernehmen, retour | oui | FINI (390 clair, 1440 sombre, 25.12.) |
| Anträge | Urlaub genehmigen sans Ersatz | oui | la question part à l'Einsatzleitung | oui | FINI (390) |
| Anträge | Krankmeldung bestätigen | oui | Genehmigen und Ersatz übernehmen | oui | FINI (f5e9f2cb042, chefin, 1440 clair, 390 sombre, base relue : demande accordée, Ersatz au plan) |
| Anträge | Urlaub ou Krank le jour même, Schicht déjà commencée | oui : « … läuft seit 07:00, Ersatz ab jetzt möglich bis 15:00. Frei: … » | l'Aufgabe pour aujourd'hui en un appui, avec les noms, retour | oui | Krank FINI (f5e9f2cb042, 1440 clair, 390 sombre, base relue, plan inchangé) ; Urlaub : même code, pas rejoué. La Schicht de nuit commencée la veille est prise dans le Kasten (c57495d0973), pas ici. Pas de deuxième Kasten : les heures compteraient deux fois |
| Anträge | Ablehnen (Urlaub, Krank) | oui, dans la question : « … bleibt im Plan: Sa 26.12. … » | rien à régler | non | FINI (abd51396e95, chefin, 390 clair, 1440 sombre) |
| Anträge | Schichttausch genehmigen | oui ; Schicht déjà commencée ou finie : la phrase le dit (lot 53) | tauschen, lit et voiture suivent, retour | oui | FINI (chefin, 1440 clair, 390 sombre, base relue avant, après et au retour) |
| Anträge | Entscheidung zurücknehmen, stornieren | oui, dans la question : où la personne reste au plan, qui continue à la remplacer | non : retirer l'Ersatz reste un geste à part | non | FINI (abd51396e95, chefin, 390 clair, 1440 sombre) |
| Abwesenheiten | Einsatz freigeben | oui | Freigeben und einsetzen, retour | oui (abd51396e95) | FINI (einsatzleiter, 390 clair, 1440 clair et sombre, base relue) |
| Abwesenheiten | Freigabe ablehnen, zurücknehmen | oui : la question d'« ablehnen » le disait déjà ; « zurücknehmen » nomme maintenant l'Ersatz qui reste | non | oui, tant que la demande est ouverte | FINI (abd51396e95, 1440 clair) |
| Wochenplan | Person entfernen, Schicht leeren, Uhrzeit | oui, dans le bandeau juste après le geste, avec « Rückgängig » | oui | oui | EXISTE |
| Wochenplan | Schicht stornieren | oui, sur demande (« Was löst eine Absage aus? ») | non : l'équipe est encore prise | oui | EXISTE |
| Wochenplan | Person kopieren, zwei Orte | oui | oui | oui | EXISTE |
| Wochenplan | + Mitarbeiter | oui : « 1 Stelle ohne Person: 100 SI. » dès que la place a sa fonction | oui : la meilleure personne nommée, un appui l'inscrit, « Rückgängig » | oui | FINI (c13190e97ce, einsatzleiter, 1440 clair et sombre, 390 clair et sombre, base relue) ; pas joué : les autres profils |
| Wochenplan | Plan senden | oui : « Beim Senden: 15 Personen bekommen den Plan … » dans la carte du meilleur plan | oui : « Übernehmen » ; semaine en cours seulement | non | EXISTE depuis le lot 7 (la ligne « MANQUE » était fausse), carte et phrase relues à 1440 et 390, « Übernehmen » pas rejoué ; clé planung:bester_plan_vor_senden_1224. MANQUE : la meilleure solution pour une autre semaine |
| Planungsassistent | Zu tun : un jour ouvert (offene Posten, Konflikte) | oui | tout le jour en un appui, noms, délai, retour | oui | FINI (cba12cf51a4, einsatzleiter, 390 clair avec 2 Schichten, 1440 sombre avec 1, base relue) |
| Bestätigungen | Ganze Woche abgelehnt | oui | Ablehnen und Ersatz übernehmen | oui | FINI (einsatzleiter, 1440 clair, 390 sombre, base relue : refus, plan, Aufgabe pour le lit ; retour). (Lot 55 : le refus d'une autre personne sur la même Schicht est dit.) Ancien RESTE : si une autre personne a déjà refusé la même Schicht, « Davon bleibt nichts offen » ne parle que de la personne en cours |
| Bestätigungen | eine Schicht abgelehnt | oui | la personne nommée « einsetzen », retour | oui | FINI (8e2d706dd38, einsatzleiter, 390 clair, 1440 sombre, base relue) |
| Bestätigungen | Zusage fehlt, dans « Rückmeldung erfassen » | oui | Jetzt erinnern, retour ; Zusage eintragen et Ersatz derrière « Andere Lösung » | oui | FINI pour la relance (8e2d706dd38, 390 clair, 1440 sombre) ; les deux autres EXISTENT |
| Bestätigungen | Alle erinnern | un appui, sans question | « n Personen erinnert, heure · geprüft », Rückgängig (messages, cloches, compteur) | non | FINI (c4f4ac83dab, einsatzleiter, 390 clair, 1440 sombre, base relue ; cloches pas vérifiables au banc) |
| Bestätigungen | Planungsfall d'une absence | oui | la personne nommée « einsetzen », le Fall est entschieden avec, retour des deux ; « Ist geklärt » derrière « Andere Lösung » | oui | FINI (c4f4ac83dab, einsatzleiter, 390 clair, 1440 sombre, base relue) ; « Im Zwilling » et « geprüft » FINI (feba9258e9c) |
| Präsenz | Person fehlt | oui | avant le début : Ersatz einsetzen ; Schicht en cours : l'Aufgabe pour aujourd'hui avec les noms | oui | FINI (f5e9f2cb042, einsatzleiter, 1440 clair, 390 sombre, base relue) |
| Präsenz | Kontrolle abschließen, wieder öffnen | oui : la question de l'écran dit déjà tout (Lohn, Sperre) ; relu dans le code, la ligne d'avant était fausse | rien à régler | non | EXISTE |
| LN | Tage ohne LN | oui | relancer la personne, retour | oui | FINI (1cd8f02b94c, 390 clair, 1440 sombre) |
| LN | prüfen, ablehnen, Pflicht quittieren | oui | Akzeptieren, Ablehnen, « Im Zwilling ansehen » à la ligne ; retour avec un motif | oui | Akzeptieren FINI à 390 sombre (lnb, base relue), à 1440 dialogue relu seulement ; quittieren joué à 1440, base relue, pas à 390 ; ablehnen : dialogue relu, base pas relue |

Aussi demandé : après « einsetzen », la Machbarkeit disait « Bereit » sans Zusage. Corrigé dans le calcul : « Mit Bedingung, … muss noch zusagen ». Essais verts, pas encore rejoué dans la ville.

Ordre de travail : 1. la phrase fausse du jour même ; 2. LN ; 3. une Schicht abgelehnt et « Alle erinnern » ; 4. Planungsassistent en un appui ; 5. le reste.

## Fuhrpark, Kraftstoff, Material · A4, 25.12.2026, 08:15

Lot : c4/a4-loesen-ressourcen-1224 @ 574df339cc4. Clés existantes, pas de migration. Pas encore en production : aucune ligne n'est FINIE au sens du Chef avant la pose et la relecture avec la clé allumée.
« JOUÉ » = bouton pressé dans l'app sur le banc, base relue. Reparatur erledigt, Schaden, Vorschlag ablehnen et Tankgeld freigeben : 1440 clair et 390 sombre ; Rückgabe je Baustelle : 1440 clair, 390 clair et sombre ; les autres : 1440 et 390, clair et sombre. « EXISTE » = dans le code, bouton pas pressé au banc. « RIEN À RÉGLER » = le geste ne change ni plan, ni stock, ni véhicule ; la question de l'app dit déjà ce qui se passe.
Images : planspiel-direkt-1223/prets/images-a4-vor-geste. Banc : scripts/josan-handeln-1223/folgen-haus-app.mjs.
« Im Zwilling » : seulement où le cas existe déjà avant le geste (« Stattdessen … »). Ailleurs la ville réglerait un manque qui n'existe pas encore ; après le geste, le cas y est.

| Écran | Geste | Suite dite avant | Solution en un bouton | État |
|---|---|---|---|---|
| Fuhrpark | Fahrer wechseln | qui n'a plus de véhicule, combien de jours, dès quand | Wechseln und <Kennzeichen> an <Name> geben, retour | JOUÉ (Fuhrpark, Chefin) |
| Fuhrpark | Fahrzeug löschen | le conducteur et les Fahrten inscrites | Löschen und Ersatzauto geben, retour de la solution | JOUÉ |
| Fuhrpark | Panne eintragen | le conducteur et les Fahrten du jour | Speichern und tauschen, retour | JOUÉ |
| Fuhrpark | Reparatur erledigt | oui | phrase seule dans le cas joué ; un bouton si quelqu'un manque de véhicule | JOUÉ |
| Fuhrpark | Neue Periode | oui | phrase seule dans le cas joué | EXISTE : phrase vue, geste pas pressé |
| Fuhrpark | Zuordnung ändern, löschen ; Protokoll unterschreiben, widerrufen ; ist zurück ; Reparatur ablehnen | oui | oui, si quelqu'un perd son véhicule | EXISTE |
| Fuhrpark | Anfrage bewilligen, ablehnen ; TÜV neu ; Führerschein ; Versicherung löschen | oui | phrase seule | EXISTE |
| Fuhrpark | Dokument, Ereignis ou Kosten löschen ; Bußgeld ; Reparatur freigeben | dans la question de l'app | — | RIEN À RÉGLER |
| Fuhrpark | ADAC, Versicherung speichern | non | — | RIEN À RÉGLER |
| Material | Ausgabe stornieren | quelle Baustelle manque de quoi | Stornieren und aus dem Lager ausgeben, retour | JOUÉ (Material, Chefin) |
| Material | Verlust melden (Journal) | oui | Verlust buchen und Bestellung vormerken, retour | JOUÉ (Material, Chefin) |
| Material | Rückgabe je Baustelle | oui | Zurückbuchen und ausgeben, retour | JOUÉ (Material) |
| Material | Ausgabe je Baustelle | oui, vu à l'écran | selon le cas | EXISTE : bouton pas pressé |
| Material | Schaden melden | oui | Schaden buchen und ausgeben, retour | JOUÉ |
| Material | Vorschlag ablehnen | ce qui reste à fournir, où | Stattdessen ausgeben, retour | JOUÉ |
| Material | Transfer ; Menge korrigieren | oui | phrase seule dans le cas joué | EXISTE : phrase vue, geste pas pressé |
| Material | Ausgabe et Rückgabe à l'article ; Sammel-Rückgabe ; Rückgabe prüfen, neu entscheiden ; Annahme korrigieren ; Storno aufheben ; nicht angekommen ; Verlaufszeile löschen ; Verlust aus dem Lager, stornieren ; Artikel löschen ; Bestand ändern | oui | umbuchen, ausgeben ou bestellen selon le cas | EXISTE |
| Material | Gemietetes zurückgeben | jours encore prévus sur la Baustelle | Stattdessen länger mieten | EXISTE |
| Material | Namen zuordnen, vereinheitlichen ; Verbrauchsart ; Lohnabzug ; Verlustmeldung ablehnen | dans la question de l'app | — | RIEN À RÉGLER |
| Material | Vorschlag übernehmen | le formulaire Ausgabe ou Rückgabe s'ouvre avec sa phrase ; Nachbestellen : l'ancien détail | le Vorschlag est la solution | EXISTE |
| Kraftstoff | Tankgeld ablehnen | la Fahrt a-t-elle lieu, qui y va | Stattdessen freigeben, retour | JOUÉ (Kraftstoff, Chefin) ; voiture non attribuée : pas de bouton, la raison |
| Kraftstoff | Tankgeld freigeben | oui | Stattdessen ablehnen si la Fahrt n'a pas lieu, retour | JOUÉ |
| Kraftstoff | Beleg annehmen trop bas | ce qui manque, le Konto | Zuerst nach dem Rest fragen | EXISTE |
| Kraftstoff | Rückzahlung anfordern ; wieder öffnen, korrigieren ; Beleg ablehnen, Teilannahme, verloren ; Rückzahlung, fehlendes Geld ; Baustelle zuordnen | oui | phrase seule | EXISTE |
| Kraftstoff | Doppelbeleg ; Rückzahlung erlassen, zurücknehmen | dans la question de l'app | — | RIEN À RÉGLER |
| Kraftstoff | Zuordnung aufheben ; Teilbelege | non | — | RIEN À RÉGLER : se défait en un appui, aucun plan touché |
| Kraftstoff | Lexoffice | feuille d'envoi | un clic par Beleg, jamais automatique | hors de cette ligne |
| App du Mitarbeiter | Material bestätigen, zurückgeben, per QR ausgeben ; Tankgeld anfragen | non | non | MANQUE : ce profil ne lit ni le stock ni le plan des autres ; il faut une phrase sur ses seules affaires |
| La ville | chaque geste ci-dessus | les cas ouverts ont leur solution (lots d'avant) | oui | MANQUE : la suite dite avant le geste, dans la ville |

## Unterkunft, Fahrgemeinschaft, QM, Rechnung · JUMEAU-2, 25.12.2026

Lot : c4/jumeau2-suite-1224 @ a4be27544a9. Clés existantes (`zwilling:folgen_vor_geste_1224`, `zwilling:loest_alles_1224`, `zwilling:dossier_1225`), pas de migration. Même pièce que A4 (`folge.js`, calcul dans `hausVier.js`). « JOUÉ » = bouton pressé dans l'app au banc puis « Rückgängig » ; « EXISTE » = dans le code et testé, pas pressé à l'écran.

| Écran | Geste | Suite dite avant | Solution en un bouton | État |
|---|---|---|---|---|
| Unterkunft | une Baustelle sans lit | qui, dès quand | Unterkunft buchen, base relue, retour ; deux autres voies | JOUÉ (1440, 390) |
| Unterkunft | zieht heute aus | qui n'a plus de lit au plan des quatre semaines, dès quand | Auszug eintragen und in <Haus> buchen ; aucun lit libre : und Aufgabe anlegen | JOUÉ avec Aufgabe et avec une maison libre (1440) |
| Unterkunft | Haus löschen | combien de personnes perdent leur lit | la même, la phrase au-dessus des champs | JOUÉ (1440, base relue, retour) ; phrase vue à 390 |
| Unterkunft | Aufenthalt entfernen ; Vertrag stornieren | oui | la même | JOUÉ (1440, base relue ; Aufenthalt entfernen aussi à 390) |
| Unterkunft | Vertrag beenden | qui n'a plus de lit et dès quand, dans la question même (52ca41b5d68) | Beenden und in <Haus> buchen, ou und Aufgabe anlegen, retour | JOUÉ (1440, 390, base relue) |
| Unterkunft | Bett zuweisen | rien ne se perd | — | JOUÉ (1440, base relue) |
| Unterkunft | Auszug zurücknehmen ; Zahlungen ; Zuordnung beenden | dans la question de l'app | — | RIEN À RÉGLER : aucun lit ne se perd |
| Unterkunft | dates « von » et « bis » ; Status « Nicht verfügbar », « Beendet » | seulement si quelqu'un perd son lit ou habite encore là | in <Haus> buchen ou Aufgabe anlegen, retour | Status et date « von » : JOUÉ (1440) |
| Fahrt | un problème signalé | ce que chaque voie change | Platz frei machen ; Anderen Fahrer nehmen ; Freies Fahrzeug, retour | Platz frei et Anderen Fahrer : JOUÉ (1440, 390, base relue) |
| Fahrt | beenden, Bestätigung zurücknehmen, löschen | qui n'a plus de trajet, quel jour | … und Aufgabe anlegen, retour | JOUÉ, les trois (1440, base relue) |
| Fahrt | aussteigen ; Vorschlag ablehnen | qui reste sans trajet ; au refus, qui n'a pas de permis valable (52ca41b5d68) | … und Aufgabe anlegen, retour | JOUÉ, les deux (1440, 390, base relue) |
| Fahrt | Fahrer wechseln | qui il emmène ; s'il roule déjà ailleurs ce jour-là, ou n'a pas de permis | Fahrer wechseln und Aufgabe anlegen pour l'ancien chauffeur, retour ; si l'échange est refusé : la raison | JOUÉ (1440, 390, base relue) |
| Fahrt | Treffpunkt, Abfahrt ; durchgeführt | dans la question de l'app | — | RIEN À RÉGLER |
| QM | une Abweichung ouverte | ce que la Maßnahme change | Maßnahme festlegen, registre relu, retour | JOUÉ (1440, 390) |
| QM | Maßnahme zurückziehen | il n'en reste aucune | Zurückziehen und neue Maßnahme festlegen, retour | JOUÉ (1440, 390) |
| QM | Wirksamkeit « nein » | la suite | und neue Maßnahme festlegen | JOUÉ avec sa nouvelle Maßnahme (1440) |
| QM | bewerten, sofort, Ursache, Maßnahme, Erledigt | ce qui manque encore après | phrase seule | JOUÉ dans l'ordre sur un même cas (1440) ; la phrase raccourcit à chaque pas |
| QM | Erklärung, schließen, wieder öffnen | ce qui se passe après | sans le droit de fermer : « Geschäftsführung schließen lassen » | JOUÉ (1440 ; schließen et wieder öffnen chez la Geschäftsführung ; « schließen lassen » chez QM, aussi à 390) |
| Rechnung | facture impayée | le retard ; rien ne part au client | Beim Kunden nachfassen, retour | JOUÉ (1440, 390) |
| Rechnung | Baustelle sans facture | ce qui se passera | zuordnen oder schreiben lassen | vue à l'écran, pas pressée ici |
| Rechnung | Vorschlag ablehnen | la Baustelle reste sans facture | Ablehnen und Aufgabe anlegen, retour | JOUÉ (LN-Management, 1440) |
| Rechnung | Zuordnung aufheben | jours perdus pour la Baustelle | Aufheben und Aufgabe anlegen | JOUÉ (LN-Management, 1440, base relue) |
| Rechnung | envoyer à Lexoffice | — | jamais automatique | hors de cette ligne |
| La ville | chaque geste ci-dessus | les cas ouverts ont leur solution | oui | **MANQUE** : la suite dite avant le geste, dans la ville |

Lot 57 (25.12., ZWILLING-SMART-2) : retiré, contraire à l'ordre du Chef de 14:56 (les métiers gardent leurs boutons).
