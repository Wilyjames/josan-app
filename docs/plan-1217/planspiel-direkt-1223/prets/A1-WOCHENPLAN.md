**NE PAS POSER 54342a2c430** (11:38, dit par A1) : une personne à qui rien ne part pouvait être marquée « Plan gesendet » (Nachweis expiré en cours de semaine). Corrigé, nouveau sha avec le lot 2.

PRÊT · lot 1 · `c4/app-a1-wochenplan-1223` @ 54342a2c430 · base 3ad4ba9ac80 (h96d) · aucune migration · une clé neuve, éteinte : `planung:zutun_vorbei_1223` (Empfehlung : an)

**Ce qui se voit :** la fenêtre d'envoi du plan n'est plus cachée par la bande « Wirkung » ; elle ne demande de justifier que les Schichten qui partent ; la Planungsqualität ne répète plus ses lignes ; un jour supprimé ne garde plus l'ancienne Projekt-Nr. ; une Schicht annulée n'est plus « unvollständig ». Tableau entier : `inventaire/A1-WOCHENPLAN.md`.

**À relire en priorité (RECETTE) :** `planSenden.js` et `nachweisSperre1213.js`. La garde « Nachweis abgelaufen » ne juge plus les jours passés ni les personnes à qui rien ne part. Tout ce qui part à partir d'aujourd'hui reste retenu sans motif de la direction, comme avant.

**Tests, Berlin :** 217 fichiers du domaine, 2 032 verts, joués avant les trois derniers changements (Projekt-Nr., lignes fantômes, double « SiPo ») ; 438 fichiers voisins, 12 rouges, tous revus :
- 8 gardes de fichiers figés et l'index des fiches : mises à jour ou satisfaites, rejouées vertes ;
- 2 autres (nombre de lignes d'App.jsx, liste des lecteurs de `state:wa`) : corrigées, vertes ;
- `k713-1215` : rouge aussi sur la base ;
- `perf-lauf-worker-1218` : délai de 20 s dépassé pendant la série, rejoué vert.
`app-kopplung` (tagesbericht) dépasse aussi son délai de 20 s, sur la base pareil.
UTC : 192 fichiers, 1 842 verts, 0 rouge, sur 54342a2c430.
**Pas joué :** la suite entière, la vraie base, un vrai téléphone.

**Gardes :** App.jsx garde ses 22 520 lignes ; mes 9 compléments sont dans une liste fermée (`c2-parcours-1222/_komplemente.js`). Fusionner la branche, ne pas l'écraser en un commit : la garde `ma-optionen-1219` lit l'histoire.

**Captures :** `compte4/captures/a1/` sur la branche. **Retour :** revenir au commit d'avant ; la clé éteinte rend l'ancienne liste.
