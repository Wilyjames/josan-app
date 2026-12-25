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
| Planungsassistent | Zu tun : offener Posten, Konflikt | la phrase de l'assistant | Ersatz vorschlagen, puis Ersetzen (deux appuis) | non | MANQUE : la solution prête, un appui |
| Bestätigungen | Ganze Woche abgelehnt | oui | Ablehnen und Ersatz übernehmen | oui | EXISTE |
| Bestätigungen | eine Schicht abgelehnt | non | non | non | MANQUE |
| Bestätigungen | Alle erinnern, Fall entschieden | non | dans Smart et la ville seulement | non | MANQUE : ZwillingHier |
| Präsenz | Person fehlt | oui | Ersatz einsetzen | oui | EXISTE |
| Präsenz | Kontrolle abschließen, wieder öffnen | non | non | non | MANQUE |
| LN | Tage ohne LN | oui | relancer la personne, retour | oui | FINI (1cd8f02b94c, 390 clair, 1440 sombre) |
| LN | prüfen, ablehnen, Pflicht quittieren | non | dans Smart et la ville seulement | non | **MANQUE** dans l'écran |

Aussi demandé : après « einsetzen », la Machbarkeit disait « Bereit » sans Zusage. Corrigé dans le calcul : « Mit Bedingung, … muss noch zusagen ». Essais verts, pas encore rejoué dans la ville.

Ordre de travail : 1. la phrase fausse du jour même ; 2. LN ; 3. une Schicht abgelehnt et « Alle erinnern » ; 4. Planungsassistent en un appui ; 5. le reste.
