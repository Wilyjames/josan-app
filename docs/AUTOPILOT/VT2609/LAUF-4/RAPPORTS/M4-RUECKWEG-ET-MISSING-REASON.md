# M4 · FAMILLES **RÜCKWEG** (1 cas) et **MISSING REASON** (1 cas)

**Juge** : M4, branche `lauf4-m4-reprise`. **Tête** : `v2-socle` = `27ed65415` (train 64).
Deux familles, un cas chacune. K2 les a réduites à cela par sa règle : MISSING
REASON portait **154 échecs bruts** et n'en garde **qu'un** sur un geste
accepté — **153 portaient sur un refus, et un acte refusé n'écrit rien.**
C'est, à soi seul, le plus grand nettoyage de sens de tout le triage, et il ne
doit jamais se lire comme un progrès de l'app.

---

## RÜCKWEG — 1 cas — **à instruire**

`lnAnfrageRepository.anfordern` (le geste inverse joué est
`lnAnfrageRepository.erledigen`) : le retour ne remet pas l'état d'avant —
`state:lnanfragen` diffère.

**Lu dans le code** (`src/modules/ln/anfrageRepository.js:57`), la porte aller
n'est **pas** un simple ajout : si une demande est déjà `offen` sur la même
`key`, elle **incrémente `mahnungen`** et pose `letzteMahnung`. Son inverse
`erledigen` passe le statut à « erledigt » ; **il n'a aucune raison de rendre
au compteur de relances sa valeur d'avant**, et ce serait même faux de le
faire : une relance envoyée a eu lieu.

Le soupçon est donc qu'**un aller-retour ne PEUT pas être neutre ici**, et que
le contrôle demande une symétrie que le métier n'a pas. **Mais c'est un
soupçon : je ne l'ai pas rejoué, et je ne rends aucun verdict.** À instruire au
prochain tour, par le banc, en une demi-heure.

## MISSING REASON — 1 cas — **à instruire**

`bestaetigungRepository.zeileEntfernt` : « sans le motif, l'écriture passe ».

Le registre déclare donc que cette porte **exige** un motif, et la mesure dit
qu'elle écrit sans lui. Deux lectures, et je ne tranche pas entre elles sans
l'avoir joué :
- **(A)** la porte doit refuser et ne refuse pas — une ligne retirée d'une
  semaine sans qu'on puisse dire pourquoi ;
- **(B)** le champ en question n'est pas une justification mais une désignation,
  et le registre devrait porter `G0`. C'est exactement le piège que l'en-tête de
  `pruefer.mjs` nomme pour `kraftstoffRepository.einreichen` (« le `grund` est
  la DÉSIGNATION de la demande, le sujet et non le motif »).

**Un cas, deux lectures, aucun verdict.** À instruire au prochain tour.

---

## POURQUOI CES DEUX FAMILLES NE SE BÂCLENT PAS

Un cas n'est pas un petit cas : c'est un cas dont le coût d'instruction est le
même que celui d'un cas à cent exemplaires, pour un poids cent fois moindre
dans un tableau. C'est précisément là qu'une erreur de classement **passe sans
bruit**. Je préfère donc deux « à instruire » honnêtes à deux verdicts rapides.
