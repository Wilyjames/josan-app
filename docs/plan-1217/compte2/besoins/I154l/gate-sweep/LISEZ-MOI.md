# I154l — gate-sweep figé, sans paie (pour le compte 1)

Branche `reprise/c2-seul-gate-sweep-1219`, sur `reprise/pose-1218-n-essai` @ abc41f0566.

## Ce qui est livré (aucun fichier de C1 ni de zone interdite n'est modifié)
- `scripts/c2-gate-sweep/gate-sweep-gesperrt.mjs` : il produit `scripts/c2-gate-sweep/gate-sweep.gesperrt.json`.
  Il passe par le moteur unique `scripts/v10/gardes/gate-sweep.mjs` (`balayen`, `refusAmZustand: false`), qui n'est **pas modifié**.
  Avant d'importer le moteur, il pose une barrière sur `node:fs` (`syncBuiltinESMExports`) :
  `readdirSync` cache les chemins de paie, et `readFileSync`/`statSync`/`existsSync`… refusent un chemin de paie.
  Le test porte sur le **chemin**, avant toute lecture (`scripts/lib/paie-pfad.mjs`, `istPaie`). Ensuite, par défense en profondeur,
  toute entrée qui correspond à `/lohn|paie|lohnsaetze|maLohnSicht|woche\.js|vertretungQuelle|lohnPruefung|AbwesenheitenView/i` est retirée.
- `scripts/lib/paie-pfad.mjs` : il est **identique à l'octet** au fichier du patch b d'I154j. Pour appliquer b ensuite :
  `git apply --exclude=scripts/lib/paie-pfad.mjs docs/plan-1217/compte2/besoins/I154j/b-ecrivains-paie.patch`.
- `scripts/c2-gate-sweep/paie-spion.mjs` : un espion (`node --import`) qui compte les chemins de paie qui atteignent fs ou l'import.
- Banc `src/__tests__/c2-gate-sweep-gesperrt-1219.test.js` : (a) JSON = sortie du script à l'octet ; (b) 0 entrée de paie, et 0 accès de paie sous espion ; (c) contre-épreuves.

## Contenu du JSON
Il y a 716 portes : `porte`, `repository`, `modul`, `datei`, `zeile`, `schreibend`, et les 11 verdicts (`gruen`/`rot`/`ohne`).
Il n'y a ni date ni données banc/écran, donc deux exécutions donnent le même octet (vérifié en UTC et à Berlin).
L'en-tête donne `paieRefusee` (329 chemins de paie cachés au moteur) et `ausgefiltert` (5).
Les 5 portes retirées par le texte sont `kraftstoffRepository.lohnabzug*` (des retenues sur salaire).

## Preuves
- Sous espion, le script donne **0** accès de paie. Contrôle : le même moteur lancé sans barrière en donne **3313**.
- `--check` donne « aktuell ». Banc 4/4 en UTC et en Europe/Berlin.
- Contre-épreuve réelle : avec une entrée `lohnRepository.buchen` ajoutée au JSON, le banc a 3 rouges. Une fois le JSON restauré, il est vert.

## Ce qui reste au compte 1 (NON fait ici)
`src/diagnose/gate-sweep.json` (que l'app lit, et qui contient 126 entrées de paie) est toujours écrit par `gate-sweep.test.js` (ERZEUGEN=1),
qui lit la paie. Le compte 1 a deux options : faire lire à l'app/aux outils LAUF 4 l'instantané figé, ou poser la même barrière
(`barriere()` est exportée) en tête du banc générateur. Dans les deux cas, la sortie de l'app change : c'est donc une décision du compte 1.
