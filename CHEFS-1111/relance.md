# RELANCEUR UNIQUE — relevé (en tête, le plus récent)

## 00:57Z — FIN DU 2e RELANCEUR : plus aucune PENDING
Compte : démarrées 41 / encore PENDING 0 / refusées 0
- Les 41 Parcours ont obtenu une machine entre 00:15 et 00:57Z (dernier : 022, clone à 00:57:21Z).
- Lots : B FINI (rien envoyé) ; G RUNNING (rien envoyé) ; D et M étaient arrêtés sans machine -> « Reprends » envoyé, DÉMARRÉS 00:15Z.
- VIDÉO (session_01UVC4Su7hAByQ8ps3LLzpUU) : 1er envoi 00:38:20Z refusé, 2e envoi 00:40:50Z ACCEPTÉ (machine obtenue). MAIS RIEN POUSSÉ : la fenêtre a fini son tour à 00:41:45Z en REFUSANT de créer a/video-ma-1111 (sa mission interdit commit/push/branche ; un message d une autre session ne lui suffit pas). Elle attend le feu vert DIRECT de Wilfrid et propose : 1) scripts + 2 .md seulement (recommandé), 2) tout, vidéos comprises (86 Mo), 3) rien. Scripts copiés dans video-ma/outils/ (conteneur seulement). Plus de renvoi de ma part.
- Aucune session archivée rencontrée dans ce passage. Non relançables (archivées par un tiers, cf. plus bas) : Wagon 1.1, 2.1, 2.2, Correctifs welt-woche, Correctif planMerge.
- Critère « démarrée » = dernier env_manager_log vide ou clone/setup, 2 min après l envoi ; le travail effectif des fenêtres n a pas été contrôlé.
- Débit : 41 + 3 en 42 min, un envoi toutes les ~28 s, ~45 % acceptés, par bouffées.

---


## 00:54Z — 2e relanceur (4e tour)
Compte : démarrées 35 (Parcours ; + lots D, M et Vidéo) / encore PENDING 6 / refusées 6
- Lots : B FINI ; G RUNNING ; D et M DÉMARRÉS (00:15Z) ; VIDÉO DÉMARRÉE (2e envoi 00:40:50Z).
- Parcours démarrés depuis 00:15Z (35) : 098,075,068,065,064,060,059,058,057,056,055,054,053,049,048,047,044,043,042,041,040,039,036,035,034,033,032,030,029,028,026,025,024,023,021.
- Encore PENDING (6), en rotation toutes les 28 s : 052, 051, 045, 038, 037, 022. Phase de refus depuis 00:49Z.

---


## 00:50Z — 2e relanceur (3e tour)
Compte : démarrées 34 (Parcours ; + lots D, M et Vidéo) / encore PENDING 7 / refusées 3
- Lots : B FINI ; G RUNNING ; D et M DÉMARRÉS (00:15Z) ; VIDÉO DÉMARRÉE (2e envoi 00:40:50Z).
- Parcours démarrés depuis 00:15Z (34) : 098,075,068,065,064,060,059,058,057,056,055,054,053,049,048,047,044,043,042,041,039,036,035,034,033,032,030,029,028,026,025,024,023,021.
- Encore PENDING (7) : refusés 052, 051, 045 ; renvoyés non vérifiés 040, 038, 037, 022.

---


## 00:46Z — 2e relanceur (3e tour)
Compte : démarrées 30 (Parcours ; + lots D, M et Vidéo) / encore PENDING 11 / refusées 11
- Lots : B FINI ; G RUNNING ; D et M DÉMARRÉS (00:15Z).
- VIDÉO : 2e envoi 00:40:50Z ACCEPTÉ (env log vide à 00:42:50Z) -> démarrée, plus de renvoi.
- Parcours démarrés depuis 00:15Z : 098,075,068,065,064,060,059,058,057,056,055,054,053,049,044,043,042,039,036,035,034,033,032,030,029,028,026,025,024,021.
- Encore PENDING (11) : 052, 051, 048, 047, 045, 041, 040, 038, 037, 023, 022 (tous renvoyés au moins 2 fois ; phase de refus depuis 00:41Z).

---


## 00:41Z — 2e relanceur (2e tour en cours)
Compte : démarrées 29 (Parcours ; + lots D et M) / encore PENDING 12 / refusées 9
- Lots : B FINI ; G RUNNING ; D et M relancés et DÉMARRÉS (00:15Z).
- VIDÉO (session_01UVC4Su7hAByQ8ps3LLzpUU) : « Reprends… a/video-ma-1111 » envoyé 00:38:20Z -> rate_limited ; renvoyé 00:40:50Z, non vérifié. Renvoi à chaque tour.
- Parcours démarrés depuis 00:15Z : 098,075,068,065,064,060,059,058,057,056,055,054,053,049,044,042,039,036,035,034,033,032,030,029,028,026,025,024,021.
- Encore PENDING (12) : refusés 052, 043, 041, 040, 038, 037, 023, 022 ; renvoyés non vérifiés 051, 048, 047, 045.
- Débit : ~2 acceptées sur 3 depuis 00:35Z.

---


## 00:36Z — 2e relanceur (2e tour en cours)
Compte : démarrées 21 (Parcours ; + lots D et M) / encore PENDING 20 / refusées 16
- Lots : B FINI ; G RUNNING ; D et M relancés et DÉMARRÉS (00:15Z).
- Parcours démarrés depuis 00:15Z : 098, 075, 065, 058, 057, 055, 049, 044, 042, 039, 036, 035, 034, 033, 032, 030, 029, 028, 026, 025, 024.
- Refusés (à renvoyer, dans cet ordre) : 059, 056, 054, 053, 052, 051, 048, 047, 045, 043, 041, 040, 038, 037, 023.
- Renvoyés/envoyés, non vérifiés : 022, 021, 068, 064, 060.
- Débit : bouffée de 11 acceptées d affilée 00:28:46-00:33:08Z, puis refus.

---


## 00:30Z — 2e relanceur
Compte : démarrées 10 (Parcours ; + lots D et M) / encore PENDING 31 / refusées 17
- Lots : B FINI ; G RUNNING ; D et M relancés et DÉMARRÉS (00:15Z).
- Parcours démarrés depuis 00:15Z : 098, 075, 065, 058, 057, 055, 049, 044, 042, 039.
- Refusés (à renvoyer) : 068, 064, 060, 059, 056, 054, 053, 052, 051, 048, 047, 045, 043, 041, 040, 038, 037.
- Envoyés, non vérifiés : 036, 035, 034, 033, 032.
- Pas encore tentés : 030,029,028,026,025,024,023,022,021.
- Débit : ~1 acceptée sur 3, un envoi toutes les 28 s.

---


## 00:26Z — 2e relanceur
Compte : démarrées 7 (Parcours ; + lots D et M) / encore PENDING 34 / refusées 12
- Lots : B FINI ; G RUNNING ; D et M relancés et DÉMARRÉS (00:15Z).
- Parcours démarrés depuis 00:15Z : 098, 075, 065, 058, 057, 055, 049.
- Refusés (à renvoyer) : 068, 064, 060, 059, 056, 054, 053, 052, 051, 048, 047, 045.
- Envoyés, non vérifiés : 044, 043, 042, 041, 040.
- Pas encore tentés : 039,038,037,036,035,034,033,032,030,029,028,026,025,024,023,022,021.
- Débit : 7 Parcours + 2 lots en 12 min, en baisse (1 sur 4 au dernier lot).

---


## 00:22Z — relève (2e relanceur)
Compte : démarrées 5 (Parcours, + lots D et M relancés) / encore PENDING 36 / refusées 5
- Lots : B travaillait à 00:14Z (FINI selon la coordinatrice, rien envoyé) ; G RUNNING, rien envoyé ; D et M étaient arrêtés sans machine (rate_limited 23:26Z) -> message « Reprends » envoyé 00:14:30 / 00:15:00Z, tous deux DÉMARRÉS (env log vide à 00:18Z).
- Parcours démarrés depuis 00:15Z : 098, 075, 065, 058, 057.
- Refusés (à renvoyer en fin de tour) : 068, 064, 060, 059, 056.
- Envoyés, pas encore vérifiés : 055, 054, 053, 052, 051.
- Pas encore tentés : 049,048,047,045,044,043,042,041,040,039,038,037,036,035,034,033,032,030,029,028,026,025,024,023,022,021.
- Débit : ~1 acceptée sur 2 à 21-28 s d écart.

---


## 00:13Z — FIN DU RELANCEUR (contexte presque plein)
Compte : démarrées 28 / encore PENDING 41 / refusées à la dernière rafale 5
- Démarrées 23:38-00:13Z : Correctifs G3, Wagon 3.1, les 20 Revues (09,12,16,18,19,20,21,22,25,26,27,28,29,30,36,37,38,39,44,45), Parcours 063, 080, 088, 094, 097, 099.
- Plus aucune Revue ni Wagon/Correctif PENDING. Restent 41 Parcours PENDING (ids dans inv3.tsv, inchangés) :
  refusés à la dernière rafale : 098, 075, 068, 065, 064 ;
  jamais retentés depuis 23:31 : 060,059,058,057,056,055,054,053,052,051,049,048,047,045,044,043,042,041,040,039,038,037,036,035,034,033,032,030,029,028,026,025,024,023,022,021.
- ARCHIVÉES par un tiers (non relançables par message) : Wagon 1.1, 2.1, 2.2, Correctifs welt-woche, Correctif planMerge.
- Lots B, D, G, M : non vérifiés (ids absents de inv3.tsv).
- Débit réel : 28 démarrages en 35 min ; un envoi toutes les 20-22 s, ~40 % acceptés, par bouffées. Vérification : list_events limit 1 kinds env_manager_log (vide ou clone/setup = démarrée ; rate_limited = à renvoyer).

---


## 00:08Z
Compte : démarrées 21 / encore PENDING 48 / refusées à la dernière rafale 9
- Démarrées depuis 23:38 : Correctifs G3, Wagon 3.1, Revues 09, 12, 16, 18, 19, 20, 21, 22, 25, 26, 27, 28, 37, 38, 44, 45, Parcours 094, 097, 099.
- Refusées à la rafale 00:03-00:08Z : Revues 29, 30, 36, 39 ; Parcours 098, 088, 080, 075, 068.
- Jamais retentés par moi : Parcours 065,064,063,060,059,058,057,056,055,054,053,052,051,049,048,047,045,044,043,042,041,040,039,038,037,036,035,034,033,032,030,029,028,026,025,024,023,022,021.
- Débit en baisse : 3 acceptées en 4 min 30 (une toutes les ~90 s).

---


## 00:03Z
Compte : démarrées 18 / encore PENDING 51 / refusées à la dernière rafale 4
- Démarrées depuis 23:38 : Correctifs G3, Wagon 3.1, Revues 09, 12, 16, 18, 19, 20, 21, 22, 25, 26, 27, 28, 37, 38, 44, 45.
- Refusées (à renvoyer) : Revues 29, 30, 36, 39. Restent ensuite 47 Parcours PENDING.
- Débit observé : ~1 acceptée sur 2 à 22 s d écart.

---


## 23:57Z
Compte : démarrées 11 / encore PENDING 58 / refusées à la dernière rafale 6
- Démarrées depuis 23:38 : Correctifs G3, Wagon 3.1, Revues 09, 12, 16, 18, 19, 20, 21, 26, 27.
- Refusées (à renvoyer) : Revues 22, 25, 28, 29, 30, 36. Pas encore tentées dans ce passage : 37, 38, 39, 44, 45, puis Parcours.
- Débit : par bouffées de 3-4 acceptées (une toutes les ~22 s) puis 2-3 min de refus. Envoi continu toutes les ~22 s.

---


## 23:52Z
Compte : démarrées 5 / encore PENDING 64 / refusées à la dernière rafale 3
- Démarrées : Correctifs G3 (~23:38), Revue 09 (23:47:56), Revue 16 (23:49:07), Wagon 3.1 (23:49:59), Revue 19 (23:51:07).
- Refusées au dernier passage (à renvoyer) : Revues 12, 18, 20.
- ARCHIVÉES par quelqu un d autre (send_message refusé, non relançables) : Wagon 1.1, Wagon 2.1, Wagon 2.2, Correctifs welt-woche, Correctif planMerge.
- Débit mesuré : environ UNE allocation acceptée par minute (succès à 47:56, 49:07, 49:59, 51:07 ; tout envoi entre deux est rate_limited). Méthode : un envoi toutes les 30-60 s en continu, vérification par list_events.
- Suite de la file : Revues 12,18,20,21,22,25,26,27,28,29,30,36,37,38,39,44,45 puis Parcours.

---


## 23:41Z
Compte : démarrées 0 / encore PENDING 73 (72 relançables + welt-woche ARCHIVÉE) / refusées à la dernière rafale 11 sur 11
- Rafale 1 (23:31:59–23:35:44Z, 15 s d écart) : Wagon 1.1, 3.1, 2.1, 2.2, Correctifs G3, Revues 09,12,16,18,19,20,21 -> TOUTES rate_limited.
- Correctifs welt-woche (session_01UVC4StS3SgTXkj22VDPi4y) : ARCHIVED, send_message refusé (session_inactive). Non relançable sans désarchivage.
- Sonde Wagon 1.1 à 23:39:39Z, après 4 min de silence total : encore rate_limited. Aucun autre émetteur vu (Parcours 041 : dernière tentative 23:30:31).
- Donc refus continus 23:30–23:39Z : le modèle « 19 par 4 min » ne tient pas ; plutôt un plafond de machines simultanées (les 19 démarrages de 23:21 suivaient 17 archivages). Méthode adaptée : une sonde toutes les 3 min, rafale seulement si la sonde passe.

---

# Relance des fenêtres non démarrées — relevé

## Chiffres
- 23:11Z : 213 fenêtres Lot/Audit/Revue/Parcours ; 103 PENDING (69 Parcours + 34 Revue), 0 Audit, 0 Lot.
- Essai archive+recréation (23:12Z) : Parcours 096-099. 096 démarré (RUNNING), 097/098/099 encore PENDING. Arrêté sur consigne.
- Archives pour libérer de la place (23:15Z) : 16 audits finis et poussés (01,02,07,08,09,10,11,18,20,22,23,31,36,37,39,42) + Lot I. Non archivés faute de preuve de push dans le résumé : audits 04,13,17,24,26,32,33,38.
- Cause : « Sandbox allocation failed », provision_error_category rate_limited (vu dans list_events). send_message relance l'allocation.
- Relance par send_message (23:21-23:26Z, 6 s d'écart) : 30 Parcours (100,095,094,093,090-083,081-077,075,074,070-063,060,059,058).
  - démarrés (19) : 100,095,093,090,089,087,086,085,084,083,081,079,078,077,074,070,069,067,066
  - de nouveau rate_limited (11) : 094,088,080,075,068,065,064,063,060,059,058
  - 058 renvoyé à 23:27:59 et 23:30:25 (après 60 s puis 120 s d'attente) : toujours rate_limited -> arrêt.
- Un AUTRE émetteur envoie en même temps (Parcours 021-041 en montant, Revues, Wagons ; updated_at toutes les 6 s jusqu'à 23:30:30) : deux flux = limite dépassée.

## Recréées
| titre | ancien id (archivé) | nouvel id | état 23:31Z |
|---|---|---|---|
| Parcours 099 | session_01UVC4Su7u4dXBFUjZ67Rg63 | session_01UVC4SsTL3iDovHekFdfscx | PENDING |
| Parcours 098 | session_01UVC4StQUBbLJkmJkHAp8dr | session_01UVC4SqNNLSzv8TyNuvq7dV | PENDING |
| Parcours 097 | session_01UVC4St6L26zJTX3eu5yeaD | session_01UVC4SqXM6AEQVooLbAwTLQ | PENDING |
| Parcours 096 | session_01UVC4SrwzgtpacxJanm1J4Q | session_01UVC4SrpJq9XPU5YUAqefjC | RUNNING |
