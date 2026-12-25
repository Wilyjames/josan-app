# Le Zwilling dans chaque écran · table écran × geste (concept 1, n° 1)

ZWILLING-SMART-2, 25.12.2026. Mes écrans : Wochenplan, Urlaub, Krank, Schichttausch, Präsenz, Leistungsnachweise. Les autres : A4, A6, JUMEAU-2.
« FINI » = joué base relue. « EXISTE » = dans le code et testé, pas rejoué sur la tête du 46. « MANQUE » = pas là.
Pièces : `FolgenTor` (avant un geste que le moteur calcule), `ZwillingHier` (une chose à régler, tout écran ; 8cbb7405acd).

| Écran | Geste | Suite dite avant | Solution en un bouton | « Im Zwilling » | État |
|---|---|---|---|---|---|
| Anträge | Urlaub genehmigen | oui | Genehmigen und Ersatz übernehmen, retour | oui | FINI (390 clair, 1440 sombre, 25.12.) |
| Anträge | Urlaub genehmigen sans Ersatz | oui | la question part à l'Einsatzleitung | oui | FINI (390) |
| Anträge | Krankmeldung bestätigen | oui | Genehmigen und Ersatz übernehmen | oui | EXISTE |
| Anträge | Urlaub ou Krank le jour même, Schicht déjà commencée | oui : « Die Schicht von heute hat schon begonnen … » | non : le moteur ne calcule que les Schichten à venir | non | Phrase FINIE (1cd8f02b94c, 390 clair, 1440 sombre) ; MANQUE l'Ersatz pour une Schicht en cours |
| Anträge | Ablehnen | non | rien à régler : l'homme reste au plan | non | MANQUE : dire « bleibt im Plan » |
| Anträge | Schichttausch genehmigen | oui | tauschen, lit et voiture suivent, retour | oui | EXISTE |
| Anträge | Entscheidung zurücknehmen | non | non | non | MANQUE |
| Abwesenheiten | Einsatz freigeben | oui | Freigeben und einsetzen, retour | non | EXISTE ; MANQUE « Im Zwilling » |
| Abwesenheiten | Freigabe ablehnen, zurücknehmen | non | non | non | MANQUE |
| Wochenplan | Person entfernen, Schicht leeren, Uhrzeit | oui, dans le bandeau juste après le geste, avec « Rückgängig » | oui | oui | EXISTE |
| Wochenplan | Schicht stornieren | oui, sur demande (« Was löst eine Absage aus? ») | non : l'équipe est encore prise | oui | EXISTE |
| Wochenplan | Person kopieren, zwei Orte | oui | oui | oui | EXISTE |
| Wochenplan | + Mitarbeiter | l'aperçu d'avant (ImpaktVorschau) seulement | non | non | MANQUE |
| Wochenplan | Plan senden | l'aperçu d'avant seulement | non | non | MANQUE |
| Planungsassistent | Zu tun : un jour ouvert (offene Posten, Konflikte) | oui | tout le jour en un appui, noms, délai, retour | oui | FINI (cba12cf51a4, einsatzleiter, 390 clair avec 2 Schichten, 1440 sombre avec 1, base relue) |
| Bestätigungen | Ganze Woche abgelehnt | oui | Ablehnen und Ersatz übernehmen | oui | EXISTE |
| Bestätigungen | eine Schicht abgelehnt | oui | la personne nommée « einsetzen », retour | oui | FINI (8e2d706dd38, einsatzleiter, 390 clair, 1440 sombre, base relue) |
| Bestätigungen | Zusage fehlt, dans « Rückmeldung erfassen » | oui | Jetzt erinnern, retour ; Zusage eintragen et Ersatz derrière « Andere Lösung » | oui | FINI pour la relance (8e2d706dd38, 390 clair, 1440 sombre) ; les deux autres EXISTENT |
| Bestätigungen | Alle erinnern | un appui, sans question | « n Personen erinnert, heure · geprüft », Rückgängig (messages, cloches, compteur) | non | FINI (c4f4ac83dab, einsatzleiter, 390 clair, 1440 sombre, base relue ; cloches pas vérifiables au banc) |
| Bestätigungen | Planungsfall d'une absence | oui | la personne nommée « einsetzen », le Fall est entschieden avec, retour des deux ; « Ist geklärt » derrière « Andere Lösung » | oui | FINI (c4f4ac83dab, einsatzleiter, 390 clair, 1440 sombre, base relue) ; « Im Zwilling » et « geprüft » FINI (feba9258e9c) |
| Präsenz | Person fehlt | oui | Ersatz einsetzen | oui | EXISTE |
| Präsenz | Kontrolle abschließen, wieder öffnen | non | non | non | MANQUE |
| LN | Tage ohne LN | oui | relancer la personne, retour | oui | FINI (1cd8f02b94c, 390 clair, 1440 sombre) |
| LN | prüfen, ablehnen, Pflicht quittieren | non | dans Smart et la ville seulement | non | **MANQUE** dans l'écran |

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
