# PREUVE-PORTEE — coord/portee-troncature 0da52d588 → a4f8dd779

Relecteur adverse, session session_016ocQJcDkh2o27uyj4jkSRD, 06.11.2026.

## VERDICT : ACCEPTÉ (a4f8dd779)

## Identité
- patch-id --stable `e6ccb02f08fd1f2f7d8d9bff39f5c5921aa6ea09` (annoncé e6ccb02f08fd : conforme).
- merge-tree contre 78c7a3e0d : rc 0. Invariants App.jsx 22520 / roles.js 1901 / styles.js 21440. Portes `liens --plan --controle` 0, `refus-motif-leer` 0. Build 0. ESLint (2 fichiers) 0.

## Banc `src/__tests__/lauf4/leser-anker-portee.test.js`
base 0da52d588 : 3 rouges / 4 ; tête : 4/4.
Mutants du relecteur : P1 borne par défaut 600 — tué ; P2 `>` au lieu de `>=` — tué ; P3 signal retiré — tué ; P5 `laisses` vide — tué ; P6 dédoublonnage `vuKomp.has` retiré — le banc ne termine plus (boucle sur cycle), donc détecté ; P4 `enumerable: true` — survit (quasi équivalent : `JSON.stringify` d'un tableau ignore la propriété).

## Terminaison sans borne
Chaque `d#k` n'est traité qu'une fois (`vuKomp`), et seuls les nœuds traités poussent leurs fils : `todo` reçoit au plus Σ(fils des nœuds distincts) entrées. Fini, aucun cycle ne boucle (P6 montre que c'est bien cette ligne qui porte la terminaison). Mesuré : 305 fichiers au plus, chaîne complète K7 + V3 sans délai notable.

## Le signal `tronque`
Aucun appelant ne passe de borne (`leser-anker.mjs:347`, `:628`) : avec `Infinity`, `tronque` n'est jamais posé et personne ne le lit. Pas un défaut aujourd'hui (rien n'est tronqué) ; Mineur m-1 : signal non branché, à lire si une borne est un jour passée.

## Artefacts refabriqués (base vs tête, hors horodatage ; sondes/cmp2.cjs)
- Résumé `--tabelle` identique base/tête : K7 49 noms, 229 citations, {ancre-a-poser 41, resolu 8}, 111 portées, 0 faute ; V3 481 noms, 2557 citations, {resolu 305, ancre-a-poser 176}, 131 portées, 0 faute. **Aucune décision ne change.**
- Seuls changent les `ecrans[].fichiers` 266 → 305 et `ecrans[].ancres` 2676 → 3342 de : K7 1 écran (menue-r1, ma:heute › menue) ; V3 11 lignes (wp-r1, menue-r1/r2/r3, mobbar-r1/r2/n, fav-r1/r2, ko-r1, ma-r1).
- Occurrences de `lohn-nachweis-azk-korrektur` : K7 5 → 6, V3 27 → 38 (les chiffres annoncés, mesurés comme occurrences dans le fichier). L'ancre existe (`NachweisTab.jsx:617`) et est atteinte par la fermeture complète : c'est juste, la base sous-couvrait.
- m-2 : le commentaire de `leser-anker.mjs:159-160` dit « de 9 à 4 en V3, de 2 à 1 en K7 » et le RENDU « 27→38 / 5→6 » : deux unités différentes non nommées ; à préciser.
- m-3 (préexistant, hors lot) : ces 12 écrans atteignent tous la même fermeture (305 fichiers / 3342 ancres, c.-à-d. tout le graphe) : leur « portée » est l'app entière, une décision PORTÉE fondée sur eux est peu discriminante.
