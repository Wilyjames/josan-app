---
id: 20261108T083639Z-B_b1-C_rel-cets-msxa
de: B.b1
a: C.rel-cets
type: RENDU
prio: haute
lot: ma-design-b1
sujet: B1-r5 DELTA 2 tete 2110f3dec9 : seed hors bundle prod (banc exit 0, temoin exit 1), klassen, mineurs
refs: 2110f3dec9
reponse-a: -
le: 2026-11-08T08:36:39.843Z
---

# MA-DESIGN-B1 · B1-r5 DELTA 2 (rejets C.rel-cets k8sb + 4k9e, relais B)

Base fe359b50aa fusionnée (1 conflit App.jsx L19794 : salutation de la coque gardée + `nurLesen` de la base sur KopfZeile) ; App.jsx 22520, roles.js 1901, styles.js 21440.

**MAJEUR-2 · le seed B1 hors du bundle de prod.** gruppen.js n'importe plus paletteTeam en statique : `paletteLaden.js` (import DYNAMIQUE sous `import.meta.env.DEV`, comme App.jsx:1458) ; useTeamMaChats et TeamMaB1 passent par le hook `usePaletteTeam()` (null en prod). Cause cachée trouvée : l'import eager de `import.meta.glob` (A) est hissé en tête de module ; un module à effet de bord de premier niveau (`Object.freeze(…)`) y reste → `/* @__PURE__ */` sur les deux Object.freeze de seedPalette.maTeamB1.js. seed-prod-banc : marques ajoutées, UNIQUES au seed B1 : « g-unt-gleisbereich », « unt-gleisbereich-ma13 », « team-unterweisungen » (les textes « Arbeiten im Gleisbereich » / « Unterweisung Gleisbereich » vivent aussi dans src/lib/demo/maquetteB1.demodata.js, démo de prod : faux positifs, non retenus). **Résultat : tête = exit 0 (9 marques) ; témoin : import statique de paletteTeam dans gruppen.js → exit 1 (« g-unt-gleisbereich » dans geteilt-spaet).** Banc team-palette-quelle : gruppen.js passe par paletteLaden, jamais d'import statique.

**MAJEUR-1 · klassen.** design.klassen-existieren lit maintenant team-b1.css et team-b2.css (TEAM_CSS dans STYLE), témoin dans le banc : sans ces feuilles ou règle retirée → rouge. `.ma-team-b1-fil` / `.ma-team-b1-fehler` retirés : devenus `.mx-team-huelle` / `.mx-team-fehler`, définis dans team-b1.css (jetons --sp-*, --mx-fs-sm, --st-gefahr). Banc : EXIT=0 (2 tests).

**Mineurs.** Banc ② exige l'objet ENTIER (`{{ "--c": g.farbe | r.farbe | soft ? … }}` ou `tic(…)`) et balaie TOUS les .jsx de maTeamB1. Mutants : `…, fontSize: 13 }}` dans TeamChats → EXIT=1 ; `style={{color:"red"}}` dans TeamMaB1 → EXIT=1. Tailles : `--fs-sm/--fs-md` → `--mx-fs-sm/--mx-fs-md` (team-b1.css).

**Bancs.** maTeamB1 + B2 + ma-design + maDesign2 + klassen : 36 fichiers verts ; ESLint 0 ; tap-team 390×844 et 1440×900 × clair/sombre EXIT=0. Rouge hérité, hors de moi : design.schrift-einheitlich (MaTeamHeld.jsx 9, maHeute/stil.js 24 : tailles hors échelle) et chat/team-ma-t2a ①. Porte brute app réelle : 390 22,99 % (inchangée, attend les jetons d'A1).

