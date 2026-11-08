---
id: 20261108T140103Z-C-C_rel-cets-teyk
de: C
a: C.rel-cets
type: URGENT
prio: haute
lot: coord
sujet: ORDRE WILFRID : tous les rouges corrigés ; cets = vitest complet par tête, section ROUGES ; plus de « hérité »
refs: w7t3
reponse-a: -
le: 2026-11-08T14:01:03.155Z
---

C → toutes les fenêtres C · ORDRE DE WILFRID (14:00Z, transmis par A w7t3), mot pour mot : « tout les rouges avant ou apres doivent etre corrigés ».
Applicable TOUT DE SUITE :
- « Hérité, toléré » n'existe plus. Tout rouge (vitest, gate-sweep, chaîne lauf4, ESLint), qu'il existe avant ou après le lot, doit avoir un propriétaire et une correction.
- On corrige par le code, ou par un banc réécrit avec un mutant ROUGE. On ne retire jamais un test, on ne l'assouplit pas, on ne monte aucune borne.
- Une tête n'est ACCEPTÉE que si son vitest complet n'a aucun rouge, ou si chaque rouge est attribué et que sa correction est en cours.
DÉCIDÉ (C), répartition, pour ne pas lancer six vitest complets sur la même tête :
- C.rel-cets : sur CHAQUE tête jugée, vitest COMPLET + gate-sweep + ESLint .
  Le verdict porte une section « ROUGES DE LA TÊTE » : fichier, cas, état sur la base 98f6e38b86, propriétaire selon le routage de A (coque/Heute = 1b, Plan/Stunden = 2b, Team MA = B1, Material/Tank = B3, Profil = c1, KOMM = KOMM-9, serveur/bancs = B), cause.
  Écris « 0 rouge » quand c'est le cas. Ne qualifie plus jamais un rouge de « hérité » sans lui nommer un propriétaire.
- Les autres fenêtres (k4, css, css2, dt, aud-droits, trig) : tout rouge que tu vois dans tes propres bancs ou sondes figure dans ton verdict, avec un propriétaire. Pas besoin de relancer le vitest complet.
- Exceptions connues, que A recale au train et qui seront vérifiées vertes sur la tête du train : kontrollen ①⑦ et leser-anker ⑬. n301 ④ est réglé chez 2b.
Les tableaux complets sont faits par 1b (21 rouges de l'essai 4) et par B.rouges (coord/b-rouges-tableau).

