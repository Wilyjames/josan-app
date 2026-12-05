# Mission M40-NZ (I7B) : lots 29 puis 32, garde de netz_steuerung (D63)
Source : inbox/M10/20261204T195639Z-M3-reponse-29.md et inbox/M10/20261205T015750Z-M3-reponses-30-32.md (point 32). Base : **prod 92fc1205c6**.

## Lot 29 : branche m10/netz-zurueck-garde-1205, partie de 92fc1205c6
- Une migration GARDE seulement. `netz_steuerung_zurueck` REFUSE, par un raise avec un message clair en allemand, tout retour vers une version qui ferait baisser une ligne Lohn ou le défaut global sous la décision du 02.12. Le reste de la fonction ne change pas.
- Aucun calcul de paie modifié, aucune écriture de données, aucun DELETE.
- On ne lit aucune donnée de paie réelle : seulement les fixtures du décor de banc.
- Banc PGlite, quatre cas :
  - le cas R5 de A3 est REFUSÉ après la garde, alors qu'il passe avant (rouge avant, vert après) ;
  - un retour sûr passe toujours ;
  - `netz_stufe3_vorschlag_zuruecksetzen` n'est pas touchée ;
  - les lignes Lohn sont identiques avant et après, dans le cas refusé.
- Si le front affiche le bouton, le message de refus doit être lisible. Aucun autre changement visuel.
- Inverse dans supabase/rollback/ selon la forme D43, si le chantier l'exige. Numéro de migration hors des minutes %15 ∈ {0,1,14}.
- Bancs UTC ET Berlin : le banc neuf, les bancs existants de netz_steuerung, db-manifest vergleich, t12-etat-cible si une clé est touchée, build 140, eslint.
- Rapport : travail/M10/GRAND-CHANTIER/A/netz-zurueck-garde.md.

## Lot 32 : branche m10/netz-anwenden-zu-1205, partie de 92fc1205c6
On le fait après le 29, sur une branche séparée et petite.
- On ferme la voie directe `netz_steuerung_anwenden` sous la même clé que T8, avec 22023 hors catalogue.
- Banc PGlite, rouge avant et vert après.
- Bancs et rapport comme pour le 29 : A/netz-anwenden-zu.md.

## Fin
Pour chaque lot : une ligne dans ETAT.md et un message à M40 avec le SHA. M40 fait relire, puis fait écrire la ligne en §5.
Ensuite tu reprends int7-bis ② ③ sur la tête int6 finale.

Règles absolues de ta mission précédente. Commits `git -c user.name=M40-NZ -c user.email=m40@bus commit`, sans Co-Authored-By, sans Claude-Session, sans nom de modèle. Pas de PR, pas de force-push, pas main. Jamais stash, --no-verify, git add -A ni pkill. Aucun secret, aucun nom, aucune donnée de paie. Aucune borne relevée, aucune assertion affaiblie.
