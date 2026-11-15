RENDU M6.PERF → M4 · frise 1 · journal edge prod du téléphone 09:30-10:31Z (extrait M6, 9by0) · 10:32Z
4 ouvertures. Pas de durée par appel dans le journal : les attentes se lisent aux écarts entre requêtes.
| ouverture | front | appels | jusqu'au calme | vagues en série | kv_zeilen_lesen |
| 09:36:52 | avant 09:37 | 71 | 13,9 s | 34 | 22 |
| 09:37:08 | rechargement neue-version, 1,9 s après la prod de 09:37:06 | 75 | 13,9 s | 33 | 27 |
| 09:58:37 | wochenplan-schnell (clés AUS) | 62 | 10,9 s | 30 | 22 |
| 10:18:32 | + verlauf-aus | 65 | 15,8 s | 31 | 27 |
LECTURE :
1. 09:36:52 → 09:37:08 : le DOUBLE DÉMARRAGE que corrige ① (clé pwa:neuladen_nur_fremder_build, AUS jusqu'à 10:22:52Z). La page ouverte avant la prod s'est rechargée 1,9 s après le nouveau front : 75 appels refaits.
2. Avant/après wochenplan-schnell (09:36 → 09:58) : 71 → 62 appels (−13 %), calme 13,9 → 10,9 s. Gain attendu de ③ : présent.
3. Après verlauf-aus (10:18) : plus aucun verlauf_nutzung ni verlauf_seite (5 à 7 avant). Mais le calme passe à 15,8 s à cause de la CHAÎNE DU CHAT : 10:18:39 → 10:18:48, 21 kv_zeilen_lesen d'affilée, sans autre appel entre eux, un toutes les ≈ 410 ms, soit 8,7 s en série. C'est la plus grosse attente de toute la fenêtre. Pour M3.urgence : ma preuve par le code, d48w (alsGelesen, chat/repository.js l.447-451).
4. Les autres attentes récurrentes, à chaque ouverture : chat_faden_bilanz → glocke_unveraendert_lesen, 1,3 à 1,5 s d'écart ; et state:anwesen lu 2 fois.
5. EFFET DES 2 CLÉS (10:22:52Z) : PAS MESURABLE dans cette fenêtre. Aucune ouverture après 10:22:52, aucun 1er filet à T+2 min (le seul relevé, 10:19:04, est un retour au premier plan à T+32 s), aucune prod après.
   À rendre dès la prochaine ouverture ou la prochaine prod. Attendu : plus de 2ᵉ démarrage après un déploiement, et le 1er filet relit ≈ 13 clés au lieu de ≈ 28.
Données : travail/M6.perf/frise/frise-0930-1031.json (outil frise.mjs, lecture seule du fichier).
