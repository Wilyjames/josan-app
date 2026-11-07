# vorschlag-note — ligne d'état

Lot B.notation (compte B, coordinateur B), relecteur C.aud-vorschl. Branche `coord/vorschlag-note-t24`, partie de la tête du train 24
`39f14f7cc` (le premier jet `coord/vorschlag-note` partait de `922923864`). Audit : origin/coord/audit-einsatzsteuerung @ b24ba1ca3 (V1, V2).

| Date (Berlin) | État | Quoi |
|---|---|---|
| 07.11.2026 | EN MAIN (jeton App.jsx demandé) | V1 et V2 corrigés hors App.jsx. Banc de l'audit (`src/lib/__tests__/v1-v2-vorschlag-note-naehe.test.js`) 3 rouges → 4/4 verts ; banc ajouté `v1-note-in-der-funktion.test.js` 6/6. Voisins 134 fichiers / 1912 verts. Reste : 4 lignes d'App.jsx (3993, 5973, 6167, 7872), sous jeton de A. |
| 07.11.2026 | RENDU | Jeton A 20261107T072415Z-A-B_notation-m7m4 : App.jsx l.3993, 5973, 6167, 7872, remplacements purs (22520 lignes). Banc de câblage `v1-note-app-verdrahtung` rouge (W1, W2) → vert. Les 4 harnais `lib/assistent/__tests__/fn-assistent-*` reçoivent la variable libre nouvelle (notation vide : même question). Voisins 173 fichiers / 2472 verts ; ESLint 0 ; build 0. Jeton rendu avec le RENDU. |

## Décisions

1. **La note du Wortlaut 157 est la Leistungsnote ÉVÉNEMENTIELLE** (notation.bewertungEreignisse), jamais l'étoile
   `noten`, sortie du score par D1 / U2.4. Le second test V1 de l'audit ne fournissait que des étoiles : sa fixture
   porte maintenant des événements. Les étoiles y restent, inversées, pour prouver qu'elles ne pèsent pas.
2. **« dans la fonction »** : `ctx.zuverlaessigkeitFuer(funktion)`. Un événement qui nomme une fonction (`funktion`)
   ne compte que pour elle ; un événement sans fonction compte partout. Aujourd'hui aucun événement ne porte de
   fonction : le filtre jouera dès qu'il y en aura un.
3. **Couverture (U2.3) inchangée** : sous la moitié du groupe avec des événements, la dimension est éteinte et
   personne ne gagne de point. En prod (3 événements sur 69, mesure U2.4), le classement ne change donc pas
   aujourd'hui.
4. **V2** : `naeheStufe` (matrice mesurée, puis code postal) est exportée et lue par `scoreBeitraege` ; la
   Begründung retombe sur le score (n°321), note comprise.
