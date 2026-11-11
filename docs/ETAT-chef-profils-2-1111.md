# ÉTAT — M2.chef-profils-2, 11.11 21:05Z

Prod rejouée, 21 profils + 37 interrupteurs EIN : 31q, 32b, 32c, 32d/32e. Aucune régression.
Verts prouvés en prod : 39 bancs, liste dans `outils-chef-profils/verts-32d.txt`. off-c-01 est instable et n'est pas compté.

Passe « prod 32f/32g + 11 wagons » (outil `rejeu-w.sh`, WAGONS=…) : 0 vert→rouge.
Rouge→vert : gf-l-01, gf-l-02, lohn-f-01.

Candidat train 33 @5bef8e723a, joué seul (outil `rejeu-c3.sh`) :
- BASE=<sha du candidat> ; START=<commit 32c du profil> quand la branche profil porte déjà la 32e (sinon conflit).
- Résultat : 0 vert→rouge, 12 rouge→vert. Liste dans `verts-cand33-5bef8e723a.txt`. Rendu au bus : …210418Z-f749.

Points ouverts :
- Conflit candidat × prod 32g dans src/data/backendFlag.js et src/lib/files.js : à train33.
- La sonde gf-c-12 reste rouge avec le wagon gf-c-12 : faute serveur.
- Les sorties `rejeu-*.sh | tail -12` coupent des lignes. Toujours compter depuis les RAPPORT ou la sortie entière.
