# M8.fuhrpark — circuits (nuit 20→21.11) — mis à jour 2026-11-21T00:57Z
Bases : 5e218490a6 (lot 1), puis 3858760959. Interrupteurs : cartes 1121T0003Z du bus.

| module | circuit | état |
|---|---|---|
| fuhrpark | Schaden / Unfall / Panne du travailleur → cloche Fuhrpark → statut (geschätzt, an Leitung, erledigt) → retour au travailleur (cloche, « Meine Meldungen ») | défaut → lot schaden-fg-fahrer (RENDU yzjb + qnem) ; le reste lu : sain |
| fuhrpark | Zuweisung / retrait d'un véhicule → cloche du travailleur | défaut → lot fz-zuordnung-glocke (RENDU sqfm) |
| fuhrpark | Schaden d'un jour passé, mois clos (monatsWache) ; statut d'une panne après clôture | non corrigé — décision (NOTES.md n°1) |
| fuhrpark | cibles des cloches (fzereignis, fzliste, fzzuord, fzprotokoll, profil) contre les vues des profils (roles.js) | vérifié sain |
| fuhrpark | Übernahme / Rückgabe (Protokoll, QR), Fristen (TÜV, UVV, Führerschein-Wächter), Fahrzeug-Anfrage, Bußgeld, Team-Sicht | pas encore lu (seulement : ids et destinataires des cloches relevés, rien d'anormal) |
| kraftstoff | Chat du Tankbeleg (Manager ↔ Mitarbeiter) | défaut → lot ks-chat-glocke (RENDU i70m) |
| kraftstoff | chatZuruecknehmen : porte ouverte en prod (clé « an »), aucun bouton | constaté, PROPOSITION 90o3 + correction nbmo, en attente de décision |
| kraftstoff | clé konto_verwaist_1119 (Leitstand › Belege) | R9 local PASS (RENDU 4c11) |
| kraftstoff | Tankanfrage → Freigabe → Tankbeleg → Prüfung → Rückzahlung / Lohnabzug (constat seul) | pas encore lu |
| fahrgemeinschaft | Vorschlag → Bestätigung → réponse du travailleur → retour ; Handfahrten | pas encore lu (relevé : ce module retire déjà ses cloches à id fixe) |
| geraet | Berechtigungen de l'appareil (caméra, micro, lieu, Mitteilungen) | lu : sain ; pas un circuit Disposition ↔ travailleur |
| pwa | mise à jour (rechargement retenu pendant une saisie, tirer pour actualiser, avis « App aktualisiert ») | lu : sain |
| pwa / hors ligne | gestes de terrain hors ligne (panne, Schaden, Tankbeleg) | pas encore lu |
| datencenter, diagnose | ce qui touche ces circuits | pas encore lu |
| (hors périmètre) | netz:app_config_wache | ENQUÊTE rendue (u5m6) |

Balayage de nuit (horloge figée 23:30Z = 00:30 Berlin) : fuhrpark, geraet, pwa (104 fichiers), kraftstoff, fahrgemeinschaft (231 fichiers) : verts.

FAMILLE À BALAYER PAR LE SUIVANT (même cause que les lots 2 et 3) : une cloche à id fixe dont le texte ne change pas entre deux événements réels reste LUE (kv.sende et glocke_senden). Relevé des ids de mon périmètre fait ; restent à juger : ks-pruefung-revision:<beleg> (même motif deux fois), ks-tankbeleg-zurueck:<beleg>, fz-tuev-anfrage:<fz> (voulu ?), fg-empfang:<id>:<wer>, fg-ausfall:<fg>:<ma>. Les autres modules (material, ln, planung) ont sûrement les leurs.
