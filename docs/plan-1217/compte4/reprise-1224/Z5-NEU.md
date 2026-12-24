# Z5 · compte neuf · 24.12.2026, à partir de 11:45

Essais de `src/modules` sur les réunions de COORD ; COORD prend `src/__tests__` et `src/lib`. Référence : h176 (2cb1d990d49). Horloge UTC, 4 ouvriers, environ 4 min 30 par paquet de 400.

| Heure | Tête | Paquet | Verts | Rouges neufs |
|---|---|---|---|---|
| 12:03 | 65a26882fb1 | ln, lohn (début) | 3505 | 0 |
| 12:08 | 65a26882fb1 | lohn (fin), zeitbefund, einsatzsteuerung (début) | 3597 | 4, lot h125 |
| 12:13 | 85b7a206b38 | zeitbefund, einsatzsteuerung, ln (presque tout) | 3522 | 2, les mêmes de h125 |

- **h125** : l'app a raison, les essais figeaient l'ancien défaut hors de l'heure de Berlin. Remède 577089aedaa (`c4/zug-h125-1224`), deux fichiers d'essais. Le mois d'essai rend en UTC les valeurs de Berlin au centime.
- Avant une série : rapporter les branches que des essais lisent (`coord/train-ecrans-5` et autres), sinon faux rouges.
- `c4/z5-probe-1224` : ma réunion d'essai, à ne pas poser.
- Suite : zwillingRegler, koordination, material, projekte, kraftstoff, zeitMeldung, puis tout le reste (13 paquets).
