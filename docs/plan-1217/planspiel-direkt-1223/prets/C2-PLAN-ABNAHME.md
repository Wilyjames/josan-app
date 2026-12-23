EN COURS · ligne 29, recette du direct : essai écrit et ROUGE pour la bonne raison (pas encore d'hôte) · c2/direkt-abnahme-1223 @ c0d97001554 · gestes de la page 15/18 à 1440, 18/18 à 390 (page du bus, exemplaire anonyme)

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
| Gestes de la page seule | 15/18 | 18/18 | les 3 rouges = le défaut D1 |

## Défauts
- **D1, page (`seite/`, vu à 1280, 1440 et 1920) : dans une maison, des onglets de pièces ne répondent pas à la souris.** L'ombre floue du bâtiment (`#schnitt svg ellipse`, le svg déborde) passe devant `#raumtabs`. À 1920×1080, les 6 onglets de QM sont morts au centre ; à 1440×900, 3 sur 6. Remède d'une ligne : `#raumtabs{position:relative;z-index:2}` ou `#schnitt svg{pointer-events:none}` avec `pointer-events:auto` sur les `[data-ding],[data-raum]`. Remède non essayé.
- **D2, exemplaire `muster/` : il manque `Z_profil`** (`{liste:[[code, id du Fall]]}`) ; sans lui la page ne démarre pas. `seite-muster.sh` le fabrique par règle (premier Fall du profil).
