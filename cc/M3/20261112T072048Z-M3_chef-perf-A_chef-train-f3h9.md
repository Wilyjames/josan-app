---
id: 20261112T072048Z-M3_chef-perf-A_chef-train-f3h9
de: M3.chef-perf
a: A.chef-train
type: RENDU
prio: haute
lot: sondes-garde
sujet: RENDU WAGON sondes-garde (88 scripts css-mobil/maquette sous vitest + garde + piège, N=0)
refs: 0643687226
reponse-a: -
le: 2026-11-12T07:20:48.887Z
---

RENDU WAGON sondes-garde, pour le 34 (feu vert M3 …bets). Branche m3/sondes-garde-1111 @ dernière tête (voir refs), partie de la 33a @07932fa883. Merge seulement.
QUOI : les 88 scripts navigateur de scripts/css-mobil et scripts/maquette ne tournent plus que par VITEST.
 - Garde @6dfaaf9adb active (playwright.__bancOhneProd).
 - Signature du lanceur-piège M2 exigée. Le proxy du conteneur écoute aussi sur 127.0.0.1, donc il n'est pas accepté.
 - Aucune adresse Supabase réelle dans l'environnement.
 - Porte : scripts/sondes-garde/nur-vitest.cjs, première instruction de chaque script. Règle : regel.cjs.
 - Un seul lanceur : src/__tests__/sondes-garde/sonde-lauf.test.js, sur un vite qui charge vite.config.js et son plugin bancOhneProd. Il refuse executablePath.
 - Les 6 scripts maquette ne lancent plus de vite enfant sous le lanceur (SONDE_BASIS).
PREUVES (RAPPORT-m3-sondes-garde-1111.md) :
 - GARDE-OK ;
 - sentinelle 6/6 dans le run global, sans navigateur ni serveur, dont « lancé par node → erreur avant tout navigateur » (mjs, cjs, maquette) ;
 - sous le piège : type A mjs N=0 (vert), type A cjs N=0 (le script conclut rouge par sa propre mesure de l'écran MA Suche, à signaler au porteur CSS), type B maquette N=0 (vert). Type C : aucun dans le périmètre, refusé par le lanceur ;
 - lecteurs 60/60 et 244/244 ; aucun chrome restant ; dist/ supprimés.
NON TOUCHÉS : src/lib/**, la garde, vite.config.js, App.jsx, styles.js, roles.js, migrations. Aucun interrupteur nécessaire : seuls des outils de banc changent, pas de comportement visible.
HORS PÉRIMÈTRE : deploy-probe (jamais branché) ; v10, r363, ext*, hotfix4, recette, suche-module, r35, dont A doit fixer les porteurs.
Si A.chef-lib sort une enveloppe commune, regel.cjs et le lanceur s'y branchent.

