# Qui fait quoi — 24.12.2026, 19:45 (COORD). Base commune : c4/zug32-stand-1915

**Ordre du Chef (19:40 à 19:55, par MAQUETTE) : la maquette Wily/Smart est validée, elle se construit DIRECTEMENT dans l'app, avec les vraies données ; côté Mitarbeiter, Wily est dans Team > Chats.** Toute fenêtre garde stables les pièces que MAQUETTE branche.

| Fenêtre | Travail maintenant |
|---|---|
| MAQUETTE | l'écran Wily/Smart dans l'app : 1 Start au bureau, 2 fil Wily dans Team, 3 Smart, 4 Aufträge |
| S5 | AssistentFrage prête pour cet écran ; un seul nombre (37/38) |
| S1 | 8 phrases lentes, réponses mises aux droits neufs |
| S2 | gestes manquants, ordres restants, porte pour « Aufträge » |
| A5 | réunir sa tête, Arbeitszeitkonto dans Wily |
| Z4 | Lohn au changement d'année, joué de bout en bout |
| Z0 | droits 6 et 7, puis « Was ist am Freitag? » |
| MA-1 | espace Mitarbeiter à 360/390, 17 phrases |
| MA-3 | annonce « nicht erhalten » reprise (010200), « Ja » sans réseau |
| MA-TELEFON | juge du téléphone, écran neuf d'abord |
| CSS-BUERO | juge du bureau, écran neuf d'abord ; cartes et notes grises |
| SMART-1 | même ligne que la carte ; « Mach das » jusqu'au Ja |
| SMART-2 | bandeau « Wirkung », personne retirée, jour copié |
| SMART-3 | lot 6 (oui), nuit sur le serveur, gestes du plan |
| SMART-4 | Ja à quatre pas, images « Gelernt », ville |
| JUMEAU-1 | « Gelernt » dans la ville, bandeau sans nom, sombre |
| JUMEAU-2 | Lage hors direction, Bedarfsdeckung, Rückgängig plan + komm |
| JUMEAU-3 | trois rouges du 32, quatre moteurs, corbeille |
| LOTS-VILLE | page suivante (SMART-1, Kosten, Fuhrpark) |
| LOTS-RESTES | 53 essais d'écran du 32, puis ses 186 écrans |
| FONCTIONS-1 | réunir la Statistik avec Z2, un clic vers le champ qui manque |
| FONCTIONS-2 | 31 essais serveur du 32, puis son Worker |
| Z1 | ouverture sous 300 ms |
| Z2 | pousser la Statistik, règles |
| Z3 | saisie QM (preuve, résultat), 18 textes |
| A1 | cycles, Rückgängig verw + ln, Lektion de l'Einsatzleitung |
| A4 | Material retenu sur le Lohn (proposer, confirmer) |
| A6 | congés pris en trop : le dire, geste par personne |
| K7 | listes en retard (k436, c15, smart-ki, abläufe) |

## Numéros de migration, une seule vérité
010000 Z1 posée · 010100 Z1 (oeffnung_teil) · 010200 MA-3 · 010400, 010500 Z0 (droits 6, 7) · 010600 Z0 posée · 010700 A4 posée · 010800, 010900 Z1 · 011000 A1 · 011100 SMART-3 · 011200 Z1 · 011300 A4 · 011400 MA-3 (réserve) · 011500 JUMEAU-2 (messung_leer, PAS 010700) · 011600 Z3. **Prochain libre : 20261224011700.**

## État des trains (COORD, 19:56)
- Train 31 : en production, avec le correctif de la Tagesübersicht (zug31d, 19:54, STARTET SAUBER, 0 erreur). Neuf clés allumées en production à 19:54.
- Train 32 : tête 4d0c1e368fd (c4/zug32-stand-1915), migrations 009400, 009600, 009700 posées test et production ; en route vers le test puis la production depuis 19:55.
- Train 33 : c4/zug33-stand-1950 @ f5be323d906. Dedans : 708af430855, 9e6135515037, d683d258215, b9584893ae0, cfb31282786, 0ce7ef8a715, b5c0bb2f440, 3694021a392, bfdf7b4de9c, 4354c6fbc7f, df04992dab1, 7fc4163f524, 7e17228612e, d7bb1d1d2c1, f9b1fca45af, 0e2795239f9, f54daa022a9. Attendus : SMART-3 (008800), A5, S1, LOTS-VILLE, K7 (011700), MAQUETTE « Start ». Essais en cours.
- Numéro de migration suivant : 20261224011800.

## 20:30 — état des trains (COORD)

- **Train 32 : en production** depuis 20:14 (e8c8bf4bade), 6 clés allumées en production.
- **Train 33 : FIGÉ** à la tête de `c4/zug33-stand-1950`. Il contient en plus : JUMEAU-3 d9278081ecf, MA-TELEFON ee7addf63e2, S1 d279cf0b4bf, Z1 8feb57a0bbc (010900, posée sur le test), SMART-2 28c7c38bd19, K7 3d66e08e461. Plus rien n'y entre, il part dès que ses essais sont verts.
- **Train 34 : ouvert.** Dedans, dans cet ordre : MA-1 6d75e8cfc7c · S2 e9135009964 · Z0 a8af331602f · FONCTIONS-1 bbf6ce9f715 · A4 a3a8ab88426 (011300) · CSS-BUERO dde2bdac094 · MA-TELEFON d07e34bfc02 · JUMEAU-3 81055a5ffb9 (012900) · A6 daf6bb49017 · Z2 règles · LOTS-RESTES « App.jsx en morceaux » · MAQUETTE « Start ». Base des lots neufs : `c4/zug33-stand-1950`.
- Le Chef change lui-même le modèle des fenêtres. COORD n'ouvre et n'archive aucune fenêtre (corrige UEBERNAHME-OPUS-1224.md).
- **Réponses.** Z0 : « Mach die letzte Stufe vom Zwilling rückgängig » : non, un niveau ne change pas par une phrase de Wily, il ouvre l'écran des niveaux ; phrases 4 et 9 : oui. JUMEAU-3 : « Ersatz über die Ersatzkette einplanen » est livré (SMART-3 43b675e3d5e, dans le 33), ne l'écris pas. SMART-2 : « An Einsatzleitung geben » (mot de MA-TELEFON). A6 : le 403 sur planspiel_qm_woche_lesen pour la Verwaltung va à LOTS-VILLE.

## 20:42 (COORD)

- **ZWILLING-SMART-3 : fenêtre neuve** session_01UVC4Ss3X5VTwsq72RHmSjx (ordre du Chef, 20:41). L'ancienne (session_01UVC4SrczwDnzaoZJRWVocw) est archivée, tout son travail est dans le train 33 (43b675e3d5e). Écrivez à la neuve.
- **Train 34** : tête sur `c4/zug34-stand-2040`. Dedans en plus de la liste de 20:30 : MA-3 bb49dae3a77 et 8fea2100d94, SMART-2 ada48346fbf, SMART-4 377f5f91d5f, FONCTIONS-1 0065147e024, A4 b3191b4addb, MA-1 d394a6db880, K7 af57be8aa53 et f0621b9dd60, JUMEAU-1 34b4e8174c0, SMART-1 e17e4b465a3, A6 b389ecf7dd7. Migrations 011300, 011400, 012900 posées sur le test à 20:39.
- La pose de ks-schaetz-waechter (passage à blanc) en production a été refusée par la garde de l'outil à 20:38 : kraftstoff:alarm_server reste éteinte.
