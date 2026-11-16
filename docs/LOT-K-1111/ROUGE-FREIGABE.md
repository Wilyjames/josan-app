# Rouge ancien — `src/__tests__/vt-lns/lohn/vt-lns-lohn-klaerung-freigabe.test.js`

Lot K, 11.11.2026. Diagnostic seulement, rien n'est corrigé (le coordinateur le traite au banc du train).
Rejoué sur la base intacte `62e78ecc7b` (arbre de travail à part) : déjà rouge, 2 tests sur 21. Il ne vient pas du lot K.

## (a) Les deux tests rouges

Les deux sont dans `③ Freigabe · accordée, refusée, reprise, re-donnée`.

1. **« un Pflichtdokument retiré BLOQUE la Freigabe — décision 13, et le refus nomme la pièce »** (l. 273)
   - attendu (`ORAKEL_LOHN.freigabe.dokument`) : `Lohn-Freigabe gesperrt: NW02 Bogdan Ilie — Psychologische Untersuchung (fehlt)`
   - obtenu : `Lohn-Freigabe gesperrt: NW02 Bogdan Ilie — Psychologische Untersuchung (fehlt) — nicht planbar als SA W, ARB W, MO LF, HBÜP`
2. **« chaque mois est une Freigabe à lui : octobre reste ouvert »** (l. 337)
   - attendu : `["2026-09|nw01", "2026-09|nw02"]`
   - obtenu : `["2026-09|nw01"]`

## (b) Banc daté ou vraie faute ?

- **Le test 2 est une conséquence du test 1.** Le test 1 s'arrête à la l. 273, avant la suite de son scénario qui rend la pièce et donne la Freigabe de `nw02` ; la ligne `2026-09|nw02` n'existe donc jamais. Un seul défaut à traiter.
- **Rien n'indique un banc daté.** Le message obtenu ne porte ni date ni délai ; la différence est une queue de texte.
- **D'où vient la queue.** `src/modules/verwaltung/logic.js:424` (`alsFunktionText`, règle du 11.09.2026) ajoute « — nicht planbar als … » dès que le motif du document nomme des fonctions. Un Pflicht qui ferme tout doit se taire. Ici la pièce manquante « Psychologische Untersuchung » arrive donc avec une liste de fonctions (SA W, ARB W, MO LF, HBÜP) au lieu d'une liste vide.
- **Cause exacte : non trouvée en dix minutes.** Deux lectures possibles, non départagées :
  - le type « Psychologische Untersuchung » du monde VT-LNS porte désormais des `voraussetzungFuerFunktionen` (catalogue ou migration du montage, `src/modules/verwaltung/repository.js` l. 1440-1470 et l. 584-609) : alors la porte dit vrai et l'oracle du banc est en retard ;
  - ou la porte de la paie (`lohnRepository.dokumentSperre`, `src/modules/lohn/repository.js:512`) reçoit un motif par fonction là où la décision 13 veut un Pflicht nu : alors c'est une faute de code.
- Non vérifié : à partir de quel commit le banc est rouge (pas de bissection faite).

## (c) Cause trouvée — 11.11.2026, 03:55Z (M1.lot-k)

- `git bisect` entre la base du lot 62e78ecc7b (rouge) et origin/coord/train-ecrans-5 @ac82d59cc9 (vert) : **premier commit vert = fc5acb7eaa** (« Train 28 : la phrase de la Lohn-Sperre garde son texte signé (un Pflicht n'y nomme pas de fonction) »), une ligne dans `src/modules/lohn/repository.js` (`dokumentSperre`).
- Le rouge venait de `0c32fdfa4` (10.11, « Hotfix Sperre : Bahnarzt et Psycho ne bloquent plus Helfer, Bahnerder (BAE) et SAS ») : le motif du Pflicht « Psychologische Untersuchung » porte désormais des fonctions, et la porte de la paie les passait à la phrase. C'était donc la SECONDE lecture du (b) : une faute de code, pas un oracle en retard — et pas un banc daté (rouge déterministe à toute heure sur la base, vert à toute heure après fc5acb7eaa).
- Sur la branche du lot après fusion du train : 21 sur 21 verts (seul et dans le lot des 437 bancs lohn). Rien à corriger dans le lot K.
