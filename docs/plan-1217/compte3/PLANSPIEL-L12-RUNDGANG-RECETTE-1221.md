# Lot L12 P-RUNDGANG-RECETTE — résultat (compte 3, K-PS-RUNDGANG, 21.12.2026)

Ordre n°138. Carte : `docs/plan-1217/compte3/PLANSPIEL-CARTE-CONCEPT-1221.md` (branche c3/planspiel-carte-1221 @4db629b9e0), lot L12.
Branche `c3/planspiel-rundgang-recette-1221`, partie de la prod 173df27d63. Clé neuve **`planspiel:rundgang_recette_1221`**, livrée **AUS** ;
1 ligne au plan du pilote (`src/modules/v2/pilot/plan.js`), 1 fiche (`docs/schalter/planspiel-rundgang-recette-1221.md`), index des fiches régénéré (`--pruefen` 0).

## Ce qui est monté, et où

La carte proposait le bouton « Rundgang » de la ville : il vit dans `PlanspielTor.jsx` (épinglé) et dans `planspiel.gen.js` (généré) → **autre voie** :
Planspiel › sous la ville › **Steuerpult** › « **Rundgang der Prüfungen** » (après « Motor einstellen »), Geschäftsführung et Administrator.
Point d'accroche : `host/pupitre/Pupitre.jsx` (non épinglé) : 1 import + 1 ligne de rendu ; la place lit sa clé et charge le morceau par `import()` seulement clé AN.

Ce qui est monté (rien de réécrit) :
- la règle commune V2 `src/modules/v2/l0/regeln.js` (pure), appelée MAINTENANT avec les données fictives du banc `v2/l0/__tests__/sechs-versuche.test.js` → valeur obtenue, valeur attendue, date simulée, comparaison faite par le code ;
- le catalogue de recette `src/modules/v2/recette/katalog.js` et le dernier lauf de recette enregistré `geprueft.gen.js` (fassung, date, UTC n/n, Berlin n/n) ;
- le moteur des références `src/modules/v2/referenzen/referenzen20.js`, par un relevé généré (`referenzen20.gen.json`, script `scripts/planspiel-rundgang-1221/referenzen-gen.mjs`, `--pruefen` 0).

## Une ligne par partie

Chemin commun : Planspiel › Steuerpult › Rundgang der Prüfungen › …

| § | Partie | Résultat | Chemin (clé AN) | Données | Capture 390 (avant → après) |
|---|---|---|---|---|---|
| 3.3 | Six essais de recette | **FAISABLE** | « Sechs Versuche » › « Alle sechs nachgespielt zeigen » | rejeu sur copie, données fictives ; E1–E6 : obtenu = attendu (banc ③) ; + dernier lauf enregistré | [avant](captures-planspiel-rundgang-recette-1221/avant-steuerpult-unten.jpg) → [E1](captures-planspiel-rundgang-recette-1221/apres-3-3-versuche.jpg), [E5](captures-planspiel-rundgang-recette-1221/apres-3-3-versuche-e5.jpg) |
| 3.4 | Deux essais historiques | **FAISABLE** (H1 : lauf enregistré seulement) | « Zwei alte Fälle » › H2 « Nachgespielt zeigen » | H2 (R07) rejoué : 90 nuits comptées ; H1 (R04, repos) : non rejoué ici (moteur Personal), le dernier lauf enregistré est montré et c'est dit | [après](captures-planspiel-rundgang-recette-1221/apres-3-4-historisch.jpg) |
| 18.1 | Calculs et ressources | **FAISABLE** | « 60 Fälle » › « 18.1 » | 14 cas, attendu + dernier lauf ; R01, R06, R07, R10 rejouables | [après](captures-planspiel-rundgang-recette-1221/apres-18-1.jpg) |
| 18.2 | Décisions et concurrence | **FAISABLE** (lecture) | « 60 Fälle » › « 18.2 » | 11 cas, attendu + dernier lauf ; aucun rejeu en direct (moteurs dossier/ziel) | [après](captures-planspiel-rundgang-recette-1221/apres-18-2.jpg) |
| 18.3 | Expérience, performance, droits | **FAISABLE** (lecture) | « 60 Fälle » › « 18.3 » | 11 cas, attendu + dernier lauf ; aucun rejeu en direct | [après](captures-planspiel-rundgang-recette-1221/apres-18-3.jpg) |
| 18.4 | Cas du 15 décembre | **FAISABLE** | « 60 Fälle » › « 18.4 » › ex. R37 « Nachgespielt zeigen mit E1 » | 24 cas ; R37–R49 rejouables avec leur essai | [après](captures-planspiel-rundgang-recette-1221/apres-18-4.jpg) |
| 18.5 | Preuves par livraison | **FAISABLE** | « Nachweise je Lieferung » | 6 livraisons : cas, « n von m im letzten Prüflauf grün » (compté dans le lauf enregistré), pièces, champs du compte rendu | [après](captures-planspiel-rundgang-recette-1221/apres-18-5.jpg) |
| 20.1 | Photographie de travail | **FAISABLE** | « Verweise » › 20.1 | relevé généré (git + fichiers), daté | [après](captures-planspiel-rundgang-recette-1221/apres-20-1-20-6.jpg) |
| 20.2 | État, chaîne, pilotage | **FAISABLE** | « Verweise » › 20.2 | idem | idem |
| 20.3 | Simulation, ressources, autonomie | **FAISABLE** | « Verweise » › 20.3 | idem | idem |
| 20.4 | Raccordements entre métiers | **FAISABLE** | « Verweise » › 20.4 | idem | idem |
| 20.5 | Travaux du 14.12 | **FAISABLE** | « Verweise » › 20.5 | idem | idem |
| 20.6 | Références des six essais | **FAISABLE** | « Verweise » › 20.6 (2 « Auszug teilweise » nommés) | idem | [après](captures-planspiel-rundgang-recette-1221/apres-20-7.jpg) |
| 20.7 | Portée et limites | **FAISABLE** | « Verweise » › 20.7 + rejeu E1–E6 / H2 dans « Sechs Versuche » / « Zwei alte Fälle » | texte des limites ; rejeu recalculé par la V2 à chaque fassung (banc) | [après](captures-planspiel-rundgang-recette-1221/apres-20-7.jpg) |

Autre profil (Einsatzleitung), clé AN : aucun Rundgang ([capture](captures-planspiel-rundgang-recette-1221/apres-einsatzleitung.jpg)).

## Bancs

- `src/modules/planspiel1215/host/pupitre/__tests__/rundgang-recette-1221.test.jsx` (18 tests) : ① clé ; ② AUS = empreintes du Steuerpult de prod 173df27d63 (12 combinaisons), et clé AN avant chargement : mêmes octets ; ③ E1–E6, H2 : chaque valeur obtenue = l'attendu, date TT.MM.JJJJ ; les cas R de VERWEIS rejouables ; ④ 68 cas en allemand, mêmes ids ; 60 cas par section ; §18.5 compté dans le lauf ; ⑤ relevé §20 à jour (`--pruefen` 0) ; ⑥ profil, aucun `<select>`, aucun px sauf 1px, aucune coche. UTC et Europe/Berlin : verts.
- Captures : `node scripts/planspiel-rundgang-1221/rundgang-390.mjs` (Berlin) et `--tz=UTC` ; scène = celle du banc de la carte (apporté sur la branche).

## Écarts déclarés

1. Lieu : le bouton « Rundgang » de la ville est dans un épinglé (PlanspielTor.jsx) et un généré (planspiel.gen.js) → le Rundgang est monté dans le Steuerpult (autre lieu du Planspiel).
2. Rejeu en direct : E1–E6, H2 et les cas R qu'ils ouvrent (R01, R06, R07, R10, R37–R49). Les autres cas (H1, R02–R05, R08–R09, R11–R36, R50–R60) ne sont pas recalculés dans le navigateur : leur dernier lauf de recette enregistré (18.12.2026, fassung 6a43136fc0) est montré, daté, et l'écran le dit (« Hier nicht nachgespielt »). Pas de résultat inventé.
3. Textes : le catalogue est en français ; les 68 titres et attendus sont traduits en allemand (`rundgang/faelleDe.js`), le banc vérifie mêmes ids, même ordre.
4. `pilot-173-174.test.js` : liste exacte HORS_V2 élargie d'un nom (aucune assertion affaiblie). Au train : conflit attendu avec L11 sur cette même ligne et sur `fichenIndex.json` (union des deux noms ; régénérer l'index par son script).

## Reprise K-PS-REPRISE (21.12.2026) — prod ebbec784f9 fusionnée, V2_HOSTS inchangé (n°146)

- `zeit.test.js` et `recette.test.js` : identiques à la prod ebbec784f9, à l'octet (les 2 lignes V2_HOSTS de f32b2b0c7b retirées).
- **Voie sans V2_HOSTS** : plus aucun fichier du lot hors de `src/modules/v2` n'importe la V2 (ni statique, ni `import()`).
  Le catalogue de recette (`v2/recette/katalog.js`), le dernier lauf par cas (`geprueft`) et les résultats de E1–E6 / H2 rejoués par la
  règle V2 (`v2/l0/regeln.js`, `v2/kern/zeit.js`) arrivent par **`rundgang/rundgang.gen.json`**, écrit par
  `scripts/planspiel-rundgang-1221/rundgang-gen.mjs` (même modèle que `referenzen20.gen.json`). `nachspielen.js` n'importe plus rien :
  la règle lui est donnée (`regelnSetzen`) par le script et par le banc.
- Banc : le rejeu se fait avec la **V2 vivante** dans le banc et doit être **égal** au fichier généré (`--pruefen` 0 en UTC et Berlin,
  catalogue et lauf égaux à `katalog.js`) ; + un test : aucun fichier du lot hors v2 n'importe la V2. 20 tests verts, UTC et Berlin.
- Écart déclaré : le navigateur ne recalcule plus ; il montre le résultat de la règle V2 calculé à la génération, daté
  (« gerechnet von der V2-Regel am TT.MM.JJJJ »). Boutons « Nachgespielt zeigen ». Captures 390 refaites (Berlin et UTC).
- Treffer V2_HOSTS du lot : vide (restent seulement les 10 lignes déjà rouges en prod : L6, L11, L13). R33 vert (UTC, Berlin).
- Toutes les parties restent **FAISABLE** (mêmes lignes que le tableau ci-dessus).
