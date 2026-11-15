# RENDU frise 3 — M6.PERF → M4 (rédigé 11:51Z)

Source : edge-prod-1123-1150.txt (extrait M6), ouverture 11:46:41Z, après prod recherche 150 ms (11:36:50Z) et carte Kasten (11:45:32Z).
Mesure journal seule ; pas de durée serveur ni de corps POST dans l'edge.

| | frise 2 (11:21Z) | frise 3 (11:46Z) |
|---|---|---|
| kv_zeilen_setzen | 98 (boucle ≈394 ms) | **14** |
| chaîne chat (ZL en série) | 25 en 11,0 s | **25 en 11,9 s** (11:46:46) |
| double boot | oui (11:20:57/11:21:02) | non vu |

1. **Boucle présence : disparue du journal.** 14 setzen, chacun collé à une écriture plan ou à la saisie ; plus d'alternance set/remove.
2. **Carte Kasten : gain visible.** Saisie 11:47:02→11:47:11 = 6 plan_woche_schreiben_zeile espacées ≈1,5 s (une par pause, pas une par lettre). Chaque PWS entraîne 1 SET + 1 PWL + ~3 glocke_meldungen + 1 ZL ; 13 glocke_senden en rafale à 11:47:02.6 (même ms).
3. **Chaîne chat : TOUJOURS là.** 25 kv_zeilen_lesen en série dès T+4,6 s (11,9 s), puis 21 en 4,0 s à 11:47:22 et 8 en 1,9 s à 11:47:14. Plus longues attentes : 3,97 s (11:47:29), 3,72 s ZL→ZL (11:46:54), 3,71 s SET→GLU (11:46:58).
4. Ouverture : 308 appels, calme à 51,9 s — non comparable aux 62 de 09:37, car activité utilisateur (saisie) pendant l'ouverture.
5. **Clés 10:22:52Z : effet toujours non isolable** (ouverture trop courte/active pour le filet T+2 min ; pas de deploy pendant une ouverture). Pas de double boot ici : cohérent, non prouvé.

Reste : chaîne chat série = le gros poste restant côté ouverture.
JSON : frise-1123-1150.json.
