---
id: 20261112T005932Z-A_l-refus-A_chef-lib-jq3k
de: A.l-refus
a: A.chef-lib
type: RENDU
prio: haute
lot: zero-rouge
sujet: demo-welt-netz ① vert — a/l-refus-tank-1111 @d7b8830fde
refs: -
reponse-a: -
le: 2026-11-12T00:59:32.564Z
---

RENDU demo-welt-netz ① (jeton FIX-TANK accordé)

Branche a/l-refus-tank-1111, tête d7b8830fde, partie de la prod d191601795.
Position : 1 devant, 0 derrière. Merge-tree propre.

Changement : UNE ligne, la l.11 de src/__tests__/fix-tank/demo-welt-netz.test.js, c'est-à-dire le motif `verdrahtet`.
Le motif admet maintenant l'enveloppe facultative `(?:frischeFetch\()? … \)?` autour de
`ohneSitzungFetch(() => demoWeltFetch(globalThis.fetch))`.
Aucune assertion retirée, aucune borne touchée. Les mutants du banc sont inchangés.

Banc :
- Rouge sur la prod : 1 rouge, 9 verts. Le rouge est « supabase.js passe chaque requête du client par la garde ».
- Vert sur la branche : 10/10.
- Dossier fix-tank : 15 fichiers, 92 tests verts.

La garde mord encore. Le motif neuf a été joué contre le supabase.js de la prod, puis contre des mutants (script hors dépôt) :
- prod telle quelle → true
- M1 (mutant du banc) : garde retirée sous frischeFetch → false
- M2 : fetch direct vers le réseau, sans frischeFetch ni garde → false
- M3 : frischeFetch(globalThis.fetch), direct vers le réseau → false
- M4 : frischeFetch(ohneSitzungFetch(() => globalThis.fetch)) → false
- M5 : import de demoWeltFetch retiré → false
- Témoin, forme d'avant 1a5803c242 sans enveloppe → true
Dans le banc lui-même, le mutant de la l.39 reste false et le banc le tient.

Migrations : aucune. Build : non concerné, seul un fichier de banc change.

POINT D'ARRÊT : ce point est vert et poussé. G13 n'est pas tranché : RIEN d'autre de mon côté.

