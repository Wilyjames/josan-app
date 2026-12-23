# C2-PLAFONDS, lot 3 : qui fait l'étape ? (23.12.2026)

**Résultat : aucune étape du catalogue sans profil.** La liste est dans `C2-WER-MACHT-ES.tsv` (une ligne par étape, triée par profil, avec la raison du choix).

## Ce que la liste contient : 288 étapes
| Sorte | Étapes | Leur profil |
|---|---|---|
| Peut partir sans personne (niveau 4) | 110 | celui du catalogue, relu un par un |
| Le serveur le fait (« system ») | 139 | choisi d'après le métier |
| Tout profil peut le faire (« jedes ») | 39 | choisi d'après le métier |

**À propos des 104.** ANSCHLUSS-1223 donne le nombre, pas la liste. Il compte les étapes qui *peuvent se faire* sans personne, pas celles auxquelles il manque une personne. Je compte aujourd'hui 110 étapes de ce genre. Elles avaient déjà un profil. Le vrai trou était ailleurs : 178 étapes « system » ou « jedes ». La liste couvre les deux.

## Par profil
Einsatzleitung 70 · Administrator 33 · LN-Büro 31 · Verwaltung 25 · Teamleitung 24 · Fuhrpark 17 · Lohn 17 · Statistik 13 · Kraftstoff 12 · Geschäftsführung 11 · Material 11 · Fahrgemeinschaft 10 · Unterkunft 7 · QM 5 · Projektleitung 2.

## Ce que « le profil qui la fait » veut dire
- Étape « system » : le serveur continue de la faire. Le profil nommé en répond : il lit le résultat, et il est « Dran » si elle bloque.
- Étape « jedes » : tout le monde garde la possibilité de la faire. Le profil nommé est celui qui doit y penser.
- Paie : seulement nommée (Lohn), rien d'autre n'est touché.
- Aucun droit ne change. L'app n'affiche pas encore cette liste : c'est la liste d'abord, comme demandé.

## Choix à regarder en premier
| Étape | Choix | Pourquoi |
|---|---|---|
| Kettenbruch d'un Mitarbeiter, Kettenwoche | Teamleitung | elle suit les Abläufe du bureau |
| Aushang non lu avant une Schicht | QM | lecture et Unterweisung |
| BG-Unfallanzeige | Verwaltung | la déclaration ; l'alarme immédiate va à la Geschäftsführung (lot 2) |
| Abgleich Lexoffice | Statistik | Rechnungen et coûts ; seulement nommé, rien n'est touché |
| Neue Baustelle aus Auftrag | Projektleitung | l'Auftrag est son travail ; le Plan reste à l'Einsatzleitung |

## À savoir
Sur les 110 étapes de niveau 4, 6 seulement ont un fait qui les déclenche (même résultat que C2-STUFE4). Les 104 autres attendent qu'une personne les commence. Plusieurs règlent des droits ou des accès : elles ne doivent pas recevoir de déclencheur.

## Essais
`src/__tests__/c2-plafonds-1223/wer-macht-es.test.js` : rouge dès qu'une nouvelle étape n'a pas de profil, ou qu'un profil n'existe pas dans l'app.
Refaire la liste : `PLAFONDS_AUS=<fichier.json> npx vitest run scripts/plafonds-1223/inventar.test.js`, puis `node scripts/plafonds-1223/wer-macht-es.mjs <fichier.json> <liste.tsv>`.
