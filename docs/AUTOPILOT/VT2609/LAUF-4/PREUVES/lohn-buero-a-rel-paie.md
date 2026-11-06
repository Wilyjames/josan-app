# Preuve A.rel-paie : lohn-buero @ d8ff85a06 (paquet AZK/contrat : L-B4/L-M9 + migration 20261107155000, L-B5, L-M10, L-M11, L-M16), relecture du 06.11.2026

Verdict : À REPRENDRE (1 Majeur paie ; 1 manque de couverture sur un SQL de droits).

## Bancs (TZ=Europe/Berlin, codes bruts)
- Les 16 fichiers .test.js du lot, sur la tête : EXIT=0 (129/129).
- vertrag-verlauf-recht-pglite avec LOHNBUERO_OHNE=1 (sans la migration) : EXIT=1, 4 rouges.
  Sans la migration, einsatzleiter, teamleiter et verwaltung ÉCRIVENT `vertragVerlauf` (groupe « mitarbeiter ») : c'est une fuite que la migration ferme.
- Arbre FUSIONNÉ lohn-buero + droits-fuites ce17d6730 + glocke-zwei-masken d772bf88e (merge sans conflit) :
  droits-fuites/*, glocke-zwei-masken, lohn-buero/*, rel-paie/* → EXIT=0 (211/211).
- Bancs voisins de app:stammdaten (125 fichiers pglite, arbre fusionné) : EXIT=1, 122/125 fichiers, 2389 tests verts, 3 rouges ÉTRANGERS au lot :
  - w4/r35-ma-nur-eigene-zeilen : son harnais pose 140300 (glocke) sans 120500 (droits-fuites). C'est un artefact de la fusion droits-fuites + glocke.
  - lot-b/lotb-wachen-probe : RESTE ROUGE sans la migration 155000 (EXIT=1), donc il vient de la fusion droits-fuites/glocke, pas de lohn-buero.
  - lot-c/eigen-lesen-schnell : un chronométrage (72,3 contre 70,2 ms) ; il est vert au rejeu.
  Aucun rouge n'est ajouté par lohn-buero. Les deux premiers sont à signaler aux relecteurs de droits-fuites et de glocke.

## Majeur L-B4-W : deux changements de contrat le même jour réécrivent le contrat passé
`vertragWechsel` (lib/vertrag.js) garde `vorher = Verlauf.filter(e => e.bis < bis)` et ajoute `{ bis, vertrag: alt }`.
Au 2e geste du même jour, `alt` est le contrat posé par erreur une minute plus tôt : l'entrée vraie (bis = veille) est
remplacée par un contrat qui n'a jamais été en vigueur.
Cas : Werkstudent → (clic erroné) Teilzeit oZ → Vollzeit, le 15.11 ; octobre devient Teilzeit oZ (sans Zuschläge,
sans Krank). Même chose pour un aller-retour (Werkstudent → Vollzeit → Werkstudent) : octobre devient Vollzeit, Soll 168,
et l'Abbau AZK est faux. C'est exactement le défaut AS-1 que le lot ferme.
Banc : src/__tests__/rel-paie/rel-vertrag-wechsel-gleicher-tag.test.js, EXIT=1 sur la tête (2/2 rouges).
Correction proposée : une entrée existante avec `bis === bis` fait foi (on la garde, on n'en ajoute pas) ; si le nouveau
contrat est égal au sien, on retire l'entrée (aucun changement réel).

## SQL de droits : migration juste, couverture à compléter
Mutants sur la migration (banc du lot + le mien) :
- M1 sans le chemin element.dann (fiche Büro) : seul MON banc le tue.
- M2 sans element.andernfalls : tué par le banc du lot.
- M3 sans neu_streng : seul MON banc le tue.
- M4 groupe « mitarbeiter » au lieu de celui de vertrag : tué (7 rouges).
Pour un SQL de droits, rel-paie/rel-vertrag-verlauf-zweige-pglite.test.js (Büro + fiche neuve) doit rejoindre le lot.
Note : neu_streng RETIRE le champ d'une fiche neuve (silencieusement), il ne refuse pas la fiche : c'est le même comportement que `vertrag`.
droits-fuites ne touche pas app_state_feldprojektion : aucun conflit d'ordre.

## Le reste, lu
L-B5/L-M11 (registre des départs), L-M10 (Soll/Tag Büro), L-M16, App.jsx 608/14126 (jeton) : rien de bloquant.
Mineur : `ausgeschiedenerStamm` rend la fiche du registre par id même pour un réembauché (le chemin direct passe avant la
garde « fiche vivante ») ; azkAuszahlungJeMa traite alors deux fois la même clé, mais `out.set` écrase avec la même
valeur : pas de double paiement.
