# M8.fuhrpark — circuits (nuit 20→21.11) — mis à jour 2026-11-21T00:17Z
Base 5e218490a6. Interrupteurs : carte de prod du bus (travail/M8/NUIT-1121/cartes/).

| module | circuit | état |
|---|---|---|
| fuhrpark | Schaden / Unfall / Panne du travailleur → cloche Fuhrpark → statut → retour au travailleur | défaut → lot schaden-fg-fahrer (RENDU) ; reste du circuit lu : sain (cloches fz_panne, cibles fzereignis/profil, « Meine Meldungen ») |
| fuhrpark | Schaden d'un jour passé dont le mois est clos (monatsWache) | non corrigé — décision (voir NOTES.md n°1) |
| fuhrpark | Zuweisung, Übernahme/Rückgabe (Protokoll), Fristen (TÜV, UVV, Führerschein), Fahrzeug-Anfrage | pas encore lu |
| kraftstoff | Tankbeleg → Prüfung → Chat → retour ; chatZuruecknehmen | pas encore lu (R9 konto_verwaist demandé en priorité) |
| fahrgemeinschaft | Vorschlag → Bestätigung → réponse du travailleur → retour | pas encore lu |
| geraet | Berechtigungen | pas encore lu |
| pwa | hors ligne / mise à jour pour les gestes de terrain | pas encore lu |
| datencenter | ce qui touche ces circuits | pas encore lu |
| diagnose | ce qui touche ces circuits | pas encore lu |

Balayage de nuit (horloge figée 23:30Z = 00:30 Berlin, jour UTC ≠ jour de Berlin) : fuhrpark, geraet, pwa (104 fichiers), kraftstoff, fahrgemeinschaft (231 fichiers) : tous verts, aucun défaut « de nuit » couvert par un banc.
