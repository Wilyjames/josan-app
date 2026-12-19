# BESOIN COMPTE 1 — choix-tor (lot I105, C2-COUCHES-LOOKBEHIND, 19.12.2026)

**À décider par C1.** Aucune branche n'a été poussée pour ce correctif : rien n'est appliqué.

## Constat

- Le banc `src/modules/v2/szenario/__tests__/faisable-1219.test.js` est rouge sur la pose n (88ae62f970). Le test fautif est à la ligne 168 :
  « aucun fichier hors de v2/szenario n'importe anfrage.js ni anfrageTor.js ».
  Sa regex `szenario\/anfrage(Tor)?(\.js)?["']` interdit **les deux** fichiers : le moteur ET sa porte.
- Rouges : `ansicht/choix/Choix.jsx:15` (`STUFE_TEXT` depuis `szenario/anfrage.js`) et
  `ansicht/choix/choixWelt.js:13` (`machbarkeitAnfrage` depuis `szenario/anfrage.js`). Ils viennent de C2-ECRAN-CHOIX, 4e8e9dddf3.
- La consigne de C1 (REPONSES 02:09), « passer par anfrageTor.js et sa clé concept:v2_faisable_1219 », **contredit donc la
  ligne 168 de son propre banc** : brancher choix sur `anfrageTor.js` laisse le banc rouge.
- Voie déjà autorisée ? **Aucune.** Aucun fichier hors de `v2/szenario` n'atteint `anfrage.js`, que ce soit par import, hôte/prop ou
  événement. Ni `szenario/index.js` (la porte `concept:v2_szenario`) ni un autre fichier de szenario ne ré-exporte la
  demande. Les autres écrans (`krise`, `vergleich`, `warum`, `zwilling`, `ressourcen`) importent `gesamt.js`, `krise.js`
  et `nachweis.js` directement. Ce sont d'autres moteurs.
- Une option écartée par la COORDINATION 2 : un fichier de szenario dont le NOM échappe à la regex. C'est contourner le banc.

## Options pour C1

1. **C1 précise l'intention du banc : la porte est la seule entrée permise.** La ligne 168 n'interdit plus que `anfrage.js`.
   `anfrageTor.js` n'est permis qu'aux deux fichiers de l'écran choix (liste fermée, vérifiée par le banc). C'est la lettre
   de la consigne C1. **Patch prouvé : `01-choix-par-anfrageTor.patch`.**
2. **Déplacer l'appel dans v2/szenario** : un point d'entrée de szenario rend la tafel déjà calculée, et l'écran ne
   l'importe que par un chemin que la règle autorise. Problème : la tafel part de `ansicht/kriseWelt.js` (l'état fictif).
   Il faudrait déplacer cet état dans szenario, ou le passer en argument depuis l'écran. Le second cas exige encore un import
   de szenario par l'écran : on revient à la question 1. Pas de patch tant que C1 n'a pas tranché.
3. **Garder la règle telle quelle** et retirer la carte « Gewissheit » de l'écran choix. Le concept 7.5 n'aurait alors plus
   d'écran.

## Patch 01 (option 1) — contenu

| Fichier | Changement |
|---|---|
| `src/modules/v2/szenario/anfrageTor.js` | + `export { STUFE_TEXT } from "./anfrage.js"` (une constante ; les 3 entrées gardées sont inchangées) ; en-tête à jour |
| `src/modules/v2/ansicht/choix/choixWelt.js` | `machbarkeitAnfrage` → `anfrage` de la porte ; clé AUS → `gewissheitTafel()` rend `null` (rien n'est calculé) |
| `src/modules/v2/ansicht/choix/Choix.jsx` | `STUFE_TEXT` depuis la porte ; `t === null` → la carte Gewissheit n'est pas rendue (l'Abwägung reste) |
| `src/modules/v2/szenario/__tests__/faisable-1219.test.js` l.168 | interdit `anfrage.js` partout hors szenario ; `anfrageTor.js` = exactement `[ansicht/choix/Choix.jsx, ansicht/choix/choixWelt.js]` |
| `src/modules/v2/ansicht/choix/__tests__/ecran-choix-1219.test.jsx` | les cas 7.5 allument `concept:v2_faisable_1219` ; + cas « clé AUS : pas de carte Gewissheit, Abwägung présente » |
| `src/modules/v2/ansicht/__tests__/c2-maquette-choix.test.jsx` l.19 | la carte du banc Chromium allume aussi `concept:v2_faisable_1219` |

Clés : l'écran choix reste derrière `concept:v2_ecran_choix_1219` (AUS → l'hôte V2Vergleich est identique, banc
ecran-choix ①). Le calcul de la demande est derrière `concept:v2_faisable_1219` (AUS → null). Aucune nouvelle clé, aucune
fiche nouvelle. Aucun fichier épinglé, aucun fichier de paie, aucune zone interdite touchée.

## Preuve (arbre jetable sur 88ae62f970, `git apply` du patch)

Chaque fichier lancé seul, `--maxWorkers=1`, en TZ=UTC et en TZ=Europe/Berlin :

- faisable-1219 : 19/19 vert (avant : 18/19, le rouge de la l.168) ;
- ecran-choix-1219 : vert (+1 cas AUS) ;
- c2-maquette-choix (Chromium) : 5/5 vert (sans la ligne 19 : 4 rouges, la carte Gewissheit absente) ;
- rechte-c2-ecrans-1219 et relecture-anfrage-1219 : verts ;
- keine-paie : rouge seulement sur `ansicht/zweiter/zweiterStand.js` et `audit104/HeuteZuerst.jsx`. C'est **préexistant**,
  déjà pris par C1, et sans rapport avec ce patch.

Application : `git apply docs/plan-1217/compte2/besoins/choix-tor/01-choix-par-anfrageTor.patch` (vérifié par `git apply --check`).
