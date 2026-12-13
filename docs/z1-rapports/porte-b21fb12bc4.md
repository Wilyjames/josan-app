# Porte — tête b21fb12bc4 (z1/zwilling-fusion-1213)

Base prod : 26c651ae57. 63 fichiers modifiés depuis la prod (52 hors bancs).

## Bancs passés
1368 fichiers de bancs sélectionnés selon la règle de la porte : bancs modifiés depuis la prod, bancs qui importent ou citent un source modifié (dont les 969 qui citent `legacy/App`), zwillingRegler, zwillingZustand, lib/zwilling, smart, assistent, chaîne App.jsx, design*, audit-schirm-rendu*, audit-knopf*, n301*. Bancs navigateur exclus.

| Fuseau | Fichiers | Tests | Verts | Rouges | Sautés |
|---|---|---|---|---|---|
| UTC | 1368 | 16370 | 16180 | 5 (+1 fichier, voir plus bas) | 185 |
| Europe/Berlin | 1368 | 16370 | 16345 | 5 | 20 |

En UTC, `src/__tests__/lauf4/banc-spielen.test.js` refuse de démarrer, par construction : il exige TZ=Europe/Berlin (« décalage mesuré 0 min »). Il est vert en Berlin. Ce n'est pas un rouge.

Délais dépassés sous charge : aucun. Les 5 rouges restent rouges quand on les rejoue seuls.

## Vrais rouges (identiques en UTC et en Berlin)
Le contrôle « préexistant » a été fait en rejouant les mêmes bancs dans un worktree séparé à 26c651ae57.

1. **NOUVEAU** — `src/modules/dispoteam/__tests__/audit2-f2-kein-nacktes-lazy.test.jsx` › « ③ aucun `lazy(` nu dans src/ »
   Message : `lazy() nu : passer par faul() (components/FaulerBildschirm.jsx): expected [ Array(1) ] to deeply equal []`.
   Cause : `src/modules/zwillingRegler/raccord7/ZwillingAccueil.jsx:25` déclare `const MeinZwillingFaul = lazy(...)`. Introduit par f506bfe005 (raccordement 7). Vert en prod.
2. **PRÉEXISTANT, aggravé** — `src/__tests__/design.klassen-existieren.test.js` › « aucun écran n'utilise une classe qui n'a jamais été définie »
   Prod : 91 classes manquantes ; tête : 37. Les 37 restantes sont toutes nouvelles : les classes `.z36*` de `zwillingRegler/r36/` (BilanzStunden, LehrenNebenan, RadarKurzKarte, VorschlagWirkung, WirkungsRang), introduites par a2fc53f581 (raccordements 3 et 6), n'existent dans aucune feuille de style lue par le banc.
3. **PRÉEXISTANT, aggravé** — `src/__tests__/design.schrift-einheitlich.test.js` › « aucun écran ne pose une taille hors de l'échelle »
   Prod : 47 entrées ; tête : 86. Entrées nouvelles : `r36/stil.js` (a2fc53f581), `raccord7/MaZwilling.jsx`, `raccord7/StimmeGesamt.jsx` et `raccord7/ZwillingAccueil.jsx` (f506bfe005). Restent aussi des entrées de la prod : LnStandKarte, SollLvMatrix, LnVersandVorschauVoll, StundenKette, etape5. En sens inverse, le banc « pile de polices », rouge en prod, est vert à la tête.
4. **PRÉEXISTANT** — `src/__tests__/w2-datenschicht.test.js` › « P04 … la carte générée est identique au relevé du code d'aujourd'hui »
   Cause : `src/lib/echtzeitKarte.js` n'est pas régénéré. Il manque `"ln:versand_vorschau_voll_1212"` dans `ECHTZEIT_OHNE_LESER`. Cette clé a été ajoutée par d060927532, déjà en prod. Remède : `node scripts/echtzeit-karte.mjs`, que la porte n'a pas appliqué.
5. **PRÉEXISTANT, aggravé** — `src/lib/erfahrung/__tests__/s6-kette-erfahrung.test.js` › « S6-K ⑥ seuls les trois écrans de préparation importent l'Erfahrungsgedächtnis »
   Importeurs non autorisés : `lib/assistent/wissen/gruppe-zwilling.js` (déjà en prod), plus deux nouveaux, `zwillingRegler/r36/LehrenNebenan.jsx` et `zwillingRegler/r36/gedaechtnis.js` (a2fc53f581).

## Build
`npx vite build` : réussi (built in 11.42s).

## Verdict
ROUGE (5). Un rouge est nouveau (lazy nu). Trois sont préexistants mais aggravés par la fusion (classes, tailles, Erfahrung). Un est préexistant et inchangé (carte Echtzeit).
