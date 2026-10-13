# Les compteurs écrits en dur des bancs du LAUF 4, base 877cbd7c1

Méthode : lignes portant `toBe(`, `toEqual(` ou `toHaveLength(` suivi d'un nombre,
dans les `*.test.js` de `src/__tests__/lauf4/`. Lecture pure, aucune pose.

Trois colonnes, parce que le chiffre brut enverrait des LOIS dans une conversion
dont elles n'ont pas besoin : **dix-et-plus** est presque toujours une mesure qui
monte, **zéro-ou-un** est presque toujours une loi (zéro faute, exactement un
résultat) et reste en place, **deux-à-neuf** demande de lire l'assertion.

Totaux : **90** à dix-et-plus, **59** de deux-à-neuf, **127** à zéro-ou-un, sur
**59** fichiers. La famille à convertir est donc de **149** et non de 276.

Le cas qui justifie les trois colonnes : `banc-vergleich` porte 35 assertions en
tout, dont **17 lois** à laisser en place. Son lot réel est de 18, pas de 35.

```
BASE 877cbd7c1
>=10 2-9  0/1   fichier
10   3    3     ecran-befehle.test.js
6    12   17    banc-vergleich.test.js
6    7    5     bilan.test.js
6    1    0     ecran-schirmnamen.test.js
6    0    0     kontrollen.test.js
5    1    1     banc-spielen.test.js
5    0    1     befunde-01-auszug-monat-geschlossen.test.js
4    5    1     j0-plan.test.js
4    0    2     ecran-tagesplan.test.js
4    0    0     ecran-kopie.test.js
3    3    4     ecran-schritte.test.js
3    1    2     ecran-pruefen.test.js
3    0    8     deckung-plan.test.js
3    0    3     invarianten-motor.test.js
3    0    1     gardien-zuweisung-verbuchung-pglite.test.js
3    0    0     joubar.test.js
3    0    0     banc-befunde.test.js
2    2    1     register-tafel.test.js
2    0    0     ecran-p5.test.js
1    2    6     schnappschuss.test.js
1    2    0     banc-last.test.js
1    1    2     porte6-maigrir.test.js
1    0    2     befunde-06-tabellen-weg-ohne-monatssperre.test.js
1    0    1     konversion-8-14.test.js
1    0    1     ecran-konten.test.js
1    0    0     woche3.test.js
1    0    0     konversion-1-7.test.js
1    0    0     invarianten-register.test.js
0    5    1     verlauf-sol-m3.test.js
0    3    3     register-spalten.test.js
0    2    1     banc-doublon.test.js
0    2    0     gardien-schicht-version-sync-pglite.test.js
0    1    7     befunde-03-vorschuss-ohne-spur.test.js
0    1    4     ecran-spieler.test.js
0    1    2     ecran-leseplan.test.js
0    1    2     deckung-rot-pforten.test.js
0    1    1     ecran-netz.test.js
0    1    0     gardien-rowstoweek.test.js
0    1    0     ecran-beweis.test.js
0    0    6     befunde-07-morgenfenster-der-woche.test.js
0    0    5     befunde-02-stornierte-rechnung-zuordnen.test.js
0    0    4     harmonie-sombre-statut.test.js
0    0    4     harmonie-kontur.test.js
0    0    3     harmonie-sombre-lnp.test.js
0    0    3     harmonie-coque-menu.test.js
0    0    3     befunde-05-monatssperre-nur-der-anfang.test.js
0    0    2     harmonie-sombre-vague1.test.js
0    0    2     harmonie-pet-ef.test.js
0    0    2     harmonie-kalender.test.js
0    0    2     gardien-buero-tag-nicht-doppelt-pglite.test.js
0    0    1     harmonie-tc-pont.test.js
0    0    1     harmonie-sombre-sec-sub.test.js
0    0    1     harmonie-sombre-illisibles.test.js
0    0    1     harmonie-planung.test.js
0    0    1     harmonie-mobbar.test.js
0    0    1     gardien-ln-anfordern-pglite.test.js
0    0    1     gardien-kraftstoff-baustelle-verbuchung-pglite.test.js
0    0    1     gardien-cockpit-jour-semaine.test.js
0    0    1     befunde-04-fahrtstatus-als-praesenz.test.js
```
