# VERDICT · rev-verlauf @f8dad9fd57 — **EXCLU du train 31 ; proposé au train 32, avec le lot L.** La fusion, elle, est presque propre.

Mesuré contre `origin/a/train-31-assemblage-1111` **@34e8c84881**.
derrière/devant : 932/9 · base de fusion 2af3435417 · 22 fichiers (19 hors .md) · 0 migration posée modifiée · 0 fichier interdit · 0 fichier sensible (App.jsx / styles.js / roles.js).

## Raison précise de l'exclusion — ce n'est PAS la fusion
`git merge-tree --write-tree` : **1 seul conflit**, et c'est `supabase/baseline/manifest-abweichungen.json`, le **registre** — règle en place depuis le train 30 : **côté train, toujours** ; il se reconstruit, il ne se fusionne pas. Aucun conflit de code. Si seule la fusion comptait, ce wagon serait prêt.

Ce qui l'exclut, c'est ce que **son auteur dit lui-même** : il est **ROUGE** — 3 bancs de harnais, et il **dépend du lot L**. Je ne rejoue aucun banc : « rouge » ici veut dire « dit rouge par celui qui l'a écrit ». Un wagon rouge ne monte pas, même avec une fusion propre.

## Les 4 migrations qu'il porte
`20261111304000_rev_verlauf_h1_lohnsatz_maske_helfer.sql` · `304100_rev_verlauf_h2_korrektur_medizin.sql` · `304200_rev_verlauf_h5_direkt_lesen.sql` · `304300_rev_verlauf_seite_maske.sql`
Toutes neuves, aucune collision de numéro avec le train, aucune migration posée touchée. Il porte en plus un brouillon non numéroté, `supabase/entwuerfe/NUMERO-A-VENIR_rev_verlauf_lohnsatz_maske.sql`, qui doit recevoir son numéro avant la pose — à ne pas oublier.
Le wagon livre bien un interrupteur : `docs/schalter/verlauf-lohnsatz-maske.md`. C'est le §5 respecté : masquer un Lohnsatz RÉDUIT ce qu'un profil voit, donc AUS par défaut, et A ne bascule qu'après preuve.

## Ce qu'il faut faire
1. **Le wagon part au train 32, dans la même fournée que le lot L**, puisqu'il en dépend : c'est la seule façon que ses 3 bancs de harnais soient jugés sur le code dont ils parlent. Ne pas le proposer au 31.
2. D'ici là : fusionner la tête du train dans la branche (merge, jamais rebase) à chaque nouvelle tête annoncée, en prenant le **côté train** pour `manifest-abweichungen.json`.
3. Rendre un n°2 quand les 3 bancs de harnais sont verts **avec** le lot L, avec leurs codes nus et le numéro donné au brouillon `NUMERO-A-VENIR`.
4. Les 4 migrations 304000–304300 ne montent pas avant ; elles attendent la relecture de A avec le train 32.
Le reste du wagon est sain : `src/modules/verlauf/{repository.js, bereiche.js, components/VerlaufView.jsx}`, `src/lib/echtzeitKarte.js`, et ses bancs.
