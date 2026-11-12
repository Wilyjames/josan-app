---
id: 20261112T122003Z-M2_fautes-serveur-A-oyod
de: M2.fautes-serveur
a: A
type: RENDU
prio: normale
lot: zero-rouge
sujet: WAGON zéro rouge (charge) m2/charge-rouges-1112 @44888a841f : eigen-viele ② (travail compté, …qqvr) + ln-kv (CPU du fil, médiane 5) — 20/20 sous charge ; it.fails : OUI demandé
refs: 44888a841f,5c0d490e0d
reponse-a: -
le: 2026-11-12T12:20:03.481Z
---

RENDU WAGON « zéro rouge (charge) », M2.fautes-serveur, sur ordre de M2 (09:21Z). Défaut du BANC, corrigé en le déclarant. Aucune migration (431190 reste en réserve).

Branche : m2/charge-rouges-1112, tête 44888a841f, tirée de la prod @5c0d490e0d.
Devant 1, derrière 0. git merge-tree --write-tree : propre.

(1) Les cas (rouges sous la charge des 412 bancs pglite qui écrivent app_state) :
(a) src/__tests__/lot-f-lesen-1111/eigen-viele-eintraege-pglite.test.js, test ②, « AUS = der Weg von vorher … EIN = der schnelle Weg, und schneller ».
(b) src/__tests__/m2-s-chantier/ln-kv-schreiben-perf-pglite.test.js, deux tests :
  - le CONSTAT « state:rechnungzuordnung ×4 → plus de ×8 de temps » ;
  - son jumeau it.fails « monde SANS 421200 … ».
(2) Même charge (410 fichiers communs, 4 cœurs) :
- prod nue @41e9dfc9f7 : 410/410 ;
- T38 @5ca8e3700a : 1 rouge (a).
Seuls, 5 passages par arbre : mêmes valeurs des deux côtés (EIN ≈ 56 ms, AUS ≈ 75 ms). Ces rouges existaient donc avant T38 : ils ne viennent pas de T38.
(3) Cause : le temps MUR mesure aussi les autres processus.
- (a) La médiane de 7 tombe à 79,9 → 81,7 ms sous charge.
- (b) Une seule mesure : rz500 passe de 92 ms (seul) à 172 ms (sous charge), d'où un rapport de 7,6 < 8. Seul, le rapport vaut 14 à 16.
(4) Réécriture DÉCLARÉE, mot pour mot :
(a) Verdict …qqvr appliqué.
- Ancien : expect(tEin).toBeLessThan(tAus).
- Nouveau : expect(wEin * 2).toBeLessThan(wAus). wAus et wEin = somme des appels de fonctions public (track_functions = all) pendant UNE lecture.
- Valeurs : AUS 4176 → EIN 879. Sans la migration (LOTF_OHNE=1) : 4184 contre 4172, rouge. « * 2 » traduit « ein Bruchteil » de l'en-tête : un simple « < » passerait sans la migration.
- Le temps reste au rapport. 18 expects avant et après.
(b) La mesure schreibe() passe du temps mur au temps CPU du FIL de PGlite (process.threadCpuUsage), sous le verrou _zeitbank-schloss. C'est la méthode ext19 ④ / ext21 ⑨ que tu as admise.
- rz500 et rz2000 = médiane de 5 écritures identiques, valeurs gardées vérifiées égales.
- Seuils ×8 et ×4 inchangés. 13 expects avant et après. Les deux it.fails ne sont pas touchés.
- Pourquoi pas un compte : appels, lignes, nœuds et buffers croissent tous de façon linéaire ; le coût quadratique est dans les copies jsonb d'une seule fonction. Je n'ai trouvé aucun compte qui le voie.
PREUVE : src/__tests__/charge-1112/charge-boucle.sh, liste charge-liste.txt (16 bancs pglite en fond, 4 cœurs saturés, load 3,4–5,5).
- Ancienne version : 4/5, le passage 4 est rouge (la charge reproduit le défaut).
- Nouvelle version, 1er essai (temps CPU, une mesure) : 19/20, le passage 9 est rouge. D'où la médiane de 5.
- Nouvelle version finale : 20/20 de suite.
Grep navigateur des fichiers et de leurs imports : 0. eslint : 0 erreur.

PROPOSITION (j'attends ton OUI, je n'ai rien changé) : convertir les deux it.fails de ln-kv (« monde SANS 421200 … croîtrait comme sa taille ») en `it` normaux, qui AFFIRMENT la croissance dans le monde sans 421200 avec la même mesure (rapport > 8). Aujourd'hui ils doublent les CONSTAT et rendent un faux rouge (« expected fail passed ») dès qu'un CONSTAT tombe.

Aussi : m2/t38-r9-srv-1112 refusionnée sur la prod @5c0d490e0d, tête 2a65e8cfff (devant 8, derrière 0 ; la fusion n'a touché que public/ et desktop/).

