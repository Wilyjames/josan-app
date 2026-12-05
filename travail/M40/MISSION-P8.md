# Mission M40-P8 (ex-G6) — fusion de la prod 08fbe1140e (D58)

Prod = m3/int5-1205 @08fbe1140e : int5 86bb83e13b, plus la régénération lauf4 faite par M3 (6 fichiers docs/AUTOPILOT/VT2609/LAUF-4/*.json). Source : inbox/M10/20261205T053406Z-M3-int5-en-prod.md.

## Étape 1 — C : m10/c-integration-1204 @e723c40373
1. `git merge 08fbe1140e`. Jamais de rebase.
2. Conflit sur un fichier lauf4 généré :
   - si C ne touche pas ce fichier, on prend la version de la prod ;
   - sinon, on régénère par le générateur dans un commit séparé (précédent D49).
   Aucune édition à la main. Tout autre conflit : arrêt et question à M40.
3. Bancs sur la tête, en UTC ET en Berlin :
   - src/modules/projekte ;
   - t12-etat-cible ;
   - les bancs lauf4 (en Berlin, comme ils l'exigent) ;
   - manifeste ;
   - build 140 ;
   - eslint ;
   - Chromium C2.
   Les 10 rouges voulus de C restent rouges-voulus, et aucun autre rouge n'apparaît.
4. Rapport : section « Fusion prod 08fbe1140e (M40-P8) » à la fin de C/integration.md, avec le SHA, les conflits et les choix, et les bancs. Ligne dans ETAT.md, puis message à M40.

## Étape 2 — int6 : m10/a-integration-6-1204 @d78e40c894
**N'y touche pas avant que M40 te donne le GO de R17.** Même méthode, même rapport, à la fin de A/integration-6.md.
Bancs : les 14 fichiers de lot, plus g6-inverse-gardes, plus lauf4, en UTC et en Berlin. Le banc deckel ⑤ reste sous ses bornes, inchangées.

## Étape 3 — B : m10/b-integration-1204 @4a2d53c4ff
**Seulement après le verdict de RC, transmis par M40.** Même méthode, rapport à la fin de B/integration.md.

Règles absolues inchangées (texte de ta mission G6). Commits : `git -c user.name=M40-P8 -c user.email=m40@bus commit`, sans Co-Authored-By, sans Claude-Session, sans nom de modèle. Pas de PR, pas de force-push, pas main. Jamais de stash, de --no-verify, de git add -A ni de pkill. Aucun secret, aucun nom, aucune donnée de paie. Builds avec des adresses factices seulement. Bancs avec --maxWorkers=1, les lourds sous flock /tmp/banc.lock.
