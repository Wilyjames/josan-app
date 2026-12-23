EN COURS · ligne 29, recette du direct : essai écrit et ROUGE pour la bonne raison (pas encore d'hôte) · c2/direkt-abnahme-1223 @ 20142d857fa · gestes de la page 18/18 à 1440 et à 390 (page du bus @ ae4c2cf8257, exemplaire anonyme)

## Rejouer
- `KARTE=<bus>/docs/plan-1217/controle/CLES-CONTROLE-H94.tsv BANK_TMP=<dossier> node scripts/planspiel-direkt-abnahme-1223/direkt.mjs` : un vrai geste du salarié (Zusage, Absage) sur un écran, la ville ouverte chez la direction sur un autre ; le temps part de l'écriture reçue par la base et s'arrête quand le mot est lisible. Limite 5 s. Aussi : heure du Stand plus jeune que le changement, vue gardée, Probe jamais changée sous la main, lecture en panne dite. `AN=` ajoute des clés, `DIST=` reprend un build.
- `… gesten.mjs` : les gestes dans l'app. `bash …/seite-muster.sh <bus> <dossier>` puis `SEITE=<dossier> … gesten.mjs` : les mêmes gestes sur la page seule.
- `bank-direkt.mjs` : le banc à plusieurs écrans AVEC temps réel (table abonnée, droits du compte respectés). Il sert à toute ligne qui veut montrer « A change, B voit ».

## Résultats (monde inventé)
| Quoi | 1440 | 390 | Vu |
|---|---|---|---|
| Geste Zusage et geste Absage dans l'app : écrits en base | vert | vert | 2/2 |
| La nouvelle ville s'ouvre dans l'app | ROUGE | ROUGE | build h94 : c'est l'ancien Planspiel qui s'ouvre |
| Changement visible en moins de 5 s, Stand, vue gardée, Probe, panne | non mesuré | non mesuré | attend l'hôte (ligne 2) |
| Gestes de la page seule | 18/18 | 18/18 | rejoué après la correction de D1. Une fois sur 7 passages à 390, le premier appui sur Vollbild est resté sans effet ; pas reproduit ensuite (24 appuis isolés, 4 passages). Cause inconnue |
| Page en direct de DESIGN avec son hôte d'essai : donnée envoyée → mot lisible | 1,9 à 2,5 s (3 échanges) | 2,0 à 2,1 s (3 échanges) | vue gardée 6/6, Stand à jour, 0 erreur de page |

## Défauts
- **D1, CORRIGÉ par C2-PLAN-DESIGN (ae4c2cf8257), vérifié ici. Rappel : page (`seite/`, vu à 1280, 1440 et 1920) : dans une maison, des onglets de pièces ne répondent pas à la souris.** L'ombre floue du bâtiment (`#schnitt svg ellipse`, le svg déborde) passe devant `#raumtabs`. À 1920×1080, les 6 onglets de QM sont morts au centre ; à 1440×900, 3 sur 6. Remède d'une ligne, essayé : `#raumtabs{position:relative;z-index:2}` → 6/6 dans 4 maisons à 1280, 1440 et 1920. Envoyé à COORD2 et à C2-PLAN-DESIGN.
- **D2, exemplaire `muster/` : il manque `Z_profil`** (`{liste:[[code, id du Fall]]}`) ; sans lui la page ne démarre pas. `seite-muster.sh` le fabrique par règle (premier Fall du profil).
- **D3, moteur : les 5 s sont déjà dépassées avant que la page dessine.** Voir la mesure ci-dessous. `kosten` est relu à chaque Zusage alors que son résultat ne change pas, et l'hôte ne reçoit rien avant la fin du Teil le plus lent.

**À savoir pour les 5 s : sur ce banc, le moteur (4,7 à 5,8 s) et l'échange de la page (environ 2 s) s'ajoutent. Mesurés séparément ; la somme serait d'environ 7 s.**

## Le moteur seul, dans le navigateur (h96 @ f032e84fca6, `motor.mjs`, 3 passages de mesure ; 6 Teile sur 14 ont leurs besoins, 8 sont « ausgelassen »)
| Quoi | Mesuré |
|---|---|
| Premier passage complet | 3,4 à 4,3 s, 71 requêtes ; les trois plus lents : `kosten` 3,4 à 4,3 s, `quellen` 2,0 à 2,5 s, `sakra` 1,1 à 1,5 s |
| Zusage : signal reçu | 255 à 304 ms après l'écriture (dont le banc) |
| Zusage : `quellen` relu | 2,8 à 3,1 s |
| Zusage : données remises à l'hôte | **4,7 · 5,7 · 5,8 · 5,2 s** (limite 5 s, dessin non compris) |
| Absage : données remises à l'hôte | **5,7 s** |
| Résultats réellement différents après une Zusage | `Q`, `RQ`, `SAKRA` ; `kosten` : identique |
| Écran figé le plus longtemps | 216 ms (`quellen` et `kosten` ensemble) |

Limite de cette mesure : une seule base PGlite sert toutes les requêtes l'une après l'autre ; le vrai serveur les sert en parallèle, avec le délai du réseau en plus. Les chiffres servent à comparer deux versions, pas à prédire la prod.
Deux remèdes proposés, non essayés : (a) nommer les clés exactes au lieu de `app_state` tout entier (`kosten`, `sakra`, `quellen`) : une Zusage ne touche que `state:conf2` et `state:notifv2` ; (b) donner à l'hôte chaque Bauer dès qu'il est prêt, sans attendre la fin du passage.
