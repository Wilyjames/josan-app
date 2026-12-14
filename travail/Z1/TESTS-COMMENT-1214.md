# COMMENT TESTER SANS Y PASSER 16 HEURES — méthode de Z1 (pour DOK, ordre de la propriétaire 14.12)

CORRECTION (DOK a raison) : la suite entière compte ~10 780 fichiers de test (10 774 sous src/, dont 181 « browser »).
Le chiffre « ~934 » de Z1 était FAUX : c'était la taille d'un DELTA d'un quart (939 fichiers), pas la suite.
Un quart de la suite = ~2 633 fichiers, ~24 100 tests, 64 à 77 min par fuseau avec --maxWorkers=2. On NE la lance PAS pour chaque lot. Aucun test n'est sauté, aucune assertion
affaiblie : on choisit QUELS fichiers, et on les répartit.

## 1. Pour chaque lot : le banc du DELTA seulement (10 à 60 min)
Base = le sha de prod (dfa3a8d662), tête = la branche du lot.
```
BASE=dfa3a8d662; git diff --name-only $BASE...HEAD > /tmp/touches.txt
# a) les tests ajoutés ou modifiés par le lot
grep -E '\.test\.(js|jsx|mjs)$' /tmp/touches.txt > /tmp/liste.txt
# b) les tests qui importent ou lisent un fichier touché (par le nom du fichier, sans extension)
for f in $(grep -vE '\.test\.' /tmp/touches.txt); do b=$(basename "${f%.*}"); grep -rlE "[/\"']$b(\.jsx?|\.mjs)?[\"']" src --include='*.test.*'; done >> /tmp/liste.txt
# c) les GARDE-FOUS qui comptent ou lisent les gros fichiers communs, si le lot les touche
#    (styles.js, App.jsx, roles.js, tagesbericht/schalter.js, ETAT-CIBLE.json, vertretung-pglite, m02, T12)
for f in src/styles.js src/legacy/App.jsx src/lib/roles.js docs/schalter/ETAT-CIBLE.json; do grep -q "^$f$" /tmp/touches.txt && grep -rl "$(basename $f)" src --include='*.test.*'; done >> /tmp/liste.txt
# d) pour toute migration neuve : vertretung-pglite.test.js, le banc pglite du lot, m02, t12-etat-cible
sort -u /tmp/liste.txt -o /tmp/liste.txt; wc -l /tmp/liste.txt
```
Puis, une fois en UTC, une fois à Berlin (TMPDIR sur un disque qui a de la place) :
```
for tz in UTC Europe/Berlin; do TMPDIR=/tmp/vt TZ=$tz timeout 3000 npx vitest run $(cat /tmp/liste.txt) --exclude '**/*-browser.test.*' --exclude '**/browser/**' > /tmp/delta-${tz//\//-}.txt 2>&1; grep -E "Test Files|Tests |FAIL" /tmp/delta-${tz//\//-}.txt; done
```
Exemple réel (hotfix:anzeige_1214) : 560 fichiers du delta → ~1 h pour les deux fuseaux ; les 20 rouges étaient tous des
garde-fous de lignes et d'ordre → correction, puis on ne rejoue QUE les rouges (`npx vitest run <fichiers rouges>`).

## 2. La suite ENTIÈRE : une seule fois, sur la candidate de fusion, coupée en 4 et en parallèle
Pas par lot, une fois avant la pose. Vitest coupe lui-même :
```
TMPDIR=/tmp/vt1 TZ=UTC npx vitest run --shard=1/4 > s1.txt 2>&1 &
TMPDIR=/tmp/vt2 TZ=UTC npx vitest run --shard=2/4 > s2.txt 2>&1 &
TMPDIR=/tmp/vt3 TZ=UTC npx vitest run --shard=3/4 > s3.txt 2>&1 &
TMPDIR=/tmp/vt4 TZ=UTC npx vitest run --shard=4/4 > s4.txt 2>&1 &
wait
```
Mieux encore : 4 fenêtres (comme PORTE 1 à 4 chez Z1), chacune un quart, en UTC puis à Berlin. Chez Z1, chaque quart
rendait son verdict en ~1 h. Une machine seule : `--maxWorkers=2` par quart, sinon les bancs PGlite se marchent dessus.
Un test qui échoue : on le rejoue SEUL avant de conclure (certains bancs PGlite tombent en délai quand la machine sature) ;
s'il échoue seul, c'est un vrai rouge. Comparer avec la base (`git stash` interdit : un worktree sur dfa3a8d662) pour
savoir s'il est préexistant (ex. test:db : 32 échecs identiques à la base = préexistants).

## 2 bis. LA LISTE EXACTE QUE TOURNAIENT LES PORTES (réponse à la question de DOK)
Rapports : branche z1/porte4-1213, `docs/z1-rapports/porte4-1213.md` (idem z1/porte-1213, porte2, porte3).
- Passage COMPLET (une fois, 13.12) : `npx vitest run --shard=N/4 --maxWorkers=2 --testTimeout=120000`, TMPDIR hors du dépôt,
  `dist/` construit avant (adresses factices). Quart 4/4 : 2 633 fichiers, 64–77 min par fuseau.
- Ensuite, à chaque pose : DELTA du quart = `npx vitest run --shard=N/4 --changed <sha de la dernière tête vérifiée> --maxWorkers=2 --testTimeout=120000`
  + les bancs modifiés du diff + les rouges du passage précédent. Ex. rejeu court sur dfa3a8d662 : 939 fichiers (dont
  nav-ordnung, pose-generalprobe, vertretung-pglite, stufe5-1213-pglite), 0 rouge UTC et Berlin.
- 4 fenêtres en parallèle, une par quart → ~1 h 15 par fuseau pour la suite ENTIÈRE, au lieu de 16 h en série.

## 3. Ce qui fait perdre des heures (vécu)
- lancer la suite entière à chaque correction → ne rejouer que les rouges, puis le delta ;
- un disque plein (TMPDIR) : PGlite écrit beaucoup, `df -h` avant ; un disque plein a déjà cassé le cmp de paie ;
- les deux fuseaux en série sur toute la suite → fuseaux en parallèle dans deux processus ou deux fenêtres ;
- `--maxWorkers` trop haut sur 4 cœurs → délais, faux rouges.

## 4. Ce qui ne se négocie pas
UTC ET Europe/Berlin ; aucun test sauté, aucun `.skip`, aucune assertion affaiblie, aucun garde-fou contourné ;
build vert ; contrôle de paie IDENTIQUE avant et après chaque pose et chaque allumage.
