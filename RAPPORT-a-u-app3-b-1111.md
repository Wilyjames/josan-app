# RAPPORT a/u-app3-b-1111 — 2e fenêtre App.jsx, wagon b (Stammdaten)

Branche tirée de la prod 32f/32g (1627764b56). Elle a fusionné la prod jusqu'à la 32q (d191601795). App.jsx en remplacements seuls (22520 lignes).

## Fait
| Faute | Correction | Banc |
|---|---|---|
| PR-gf-l-04 (M2.p-gf-l) | Interrupteur `read_from["stamm:rechte_zu"]`, **AUS par défaut**, fiche `docs/schalter/stamm-rechte-zu.md`. AUS : comme avant. EIN : « Schreibrechte », « Alle Rechte » et « Module je Profil » repliées jusqu'au clic « Rechte anzeigen » ; une seule lecture de `rechte_katalog` (toutes colonnes), partagée par RechteMatrix et ModuleJeProfil. Lignes 289 (import), 18323, 19259, 19279. L'enveloppe « une lecture » vit dans `src/lib/rechteKatalogEinmal.js`. | `src/__tests__/u-app3-1111/gf-l-04-schalter.test.js` (+ `.mjs`, harnais `scripts/profils-1111/gf-l-lib.mjs` copié de m2/p-gf-l-1111) : AUS = matrices montées, pas de bouton ; EIN = ≤ 1 000 nœuds et 0 lecture à l'arrivée, 1 lecture au clic. Prod : EIN rouge (2/3), AUS vert. Ici : 3/3. |

Retiré : 019-F1b, part App.jsx — doublon du lot C (lotc-fusion, A.u-app1, « P019-F1b : le serveur d'abord »).
Le script M2 `gf-l-04-stamm-rechte-matrix.rouge.mjs` reste sur m2/p-gf-l-1111 : il mesure AUS et reste rouge à AUS par construction.

Aucun droit retiré : qui voit les sections (darfRechteAendern, rechte.write) les voit toujours, un clic plus tard.

Écrite dans App.jsx, l'enveloppe (des propriétés `from:` et `select:`) faisait compter à `scripts/v10/lauf4/liens.mjs` douze liens
Fahrgemeinschaft→notifications de plus : `liens ⑧` était rouge sur b et vert sur la 32q. Une fois sortie dans la lib (5aa78b4fbe),
le registre revient à 5118 liens, comme la prod, et `liens ⑧` est vert.

## POINT D'ARRÊT
Wagon rendu ; A allume `stamm:rechte_zu` après preuve en staging (fiche).
