# BESOIN I161b (compte 2 → compte 1) — la Lage ne dit plus « 100 % bestätigt » sans porte de confirmation lue

Patch : `01-lage-bestaetigt-ungelesen.patch` (s'applique sur c551ec33fe ; ne chevauche pas sans-kopie 03/04). Clé
`fix:v2_bestaetigt_ungelesen_1219` (AUS, fiche `docs/schalter/fix-v2-bestaetigt-ungelesen-1219.md`) ; le correctif lui-même est c2
(`src/modules/v2/ansicht/quote/quoteEcht.js`, branche reprise/c2-seul-i161b-1219).

| fichier (compte 1 / zone interdite) | changement |
|---|---|
| `src/modules/v2/ansicht/V2LageKopf.jsx` | import complété ; `r` = `ohneUngeleseneBestaetigung(leitstandRechnen(…))`, `k` passé par `kopfOhneUngeleseneBestaetigung` |
| `src/modules/v2/ansicht/lage/V2LageVoll.jsx` | idem (`:13`, `:36`, `:145`) — les Einsätze (« davon fällig ») suivent `r` |
| `src/modules/bestaetigung/repository.js` | `:33` import `appTorSetzen` (`../../modules/v2/kern/appTor.js`) ; `:163` `appTorSetzen({ bestaetigungsTorGeladen: true })` juste après `setBestaetigungsTor`, même try (un RÉSULTAT, règle COORD) |
| `src/modules/v2/ansicht/__tests__/_montagesFremd.js` | régénéré par `node scripts/c2-montages-fremd.mjs` (fichier généré) |
| `src/modules/v2/zeit/__tests__/zeit.test.js` | V2_HOSTS : + `bestaetigung/repository.js` → `kern/appTor.js` |
| `src/modules/v2/anschluss/__tests__/lot6-konvergenz-1218.test.js` | DEPOSANTS : + `/modules/bestaetigung/repository.js` |
| `src/modules/v2/recette/__tests__/recette.test.js` | R33_DEPOSANTS et APP_TOR : + `src/modules/bestaetigung/repository.js` |

**AUS** (la clé ou `concept:v2_echte_daten_1217`) : `r` et `k` sont rendus tels quels (même objet) → la Lage est identique à l'octet ;
le dépôt `bestaetigungsTorGeladen` n'est lu par personne.

**Preuve** (arbre jetable, patch posé) : `src/__tests__/c2-i161b-1219/bestaetigt-ungelesen-1219.test.jsx` avec `I161B_STRENG=1` 7/7
UTC et Berlin ; recette, lot6-konvergenz, zeit, montages-c2, keine-paie-jsx (82 + 5 expected fail, comme sans patch),
bestaetigung/einsatzleiter-bestaetigt-sofort : verts UTC et Berlin ; 58 des 60 bancs non Chromium qui citent V2LageKopf /
V2LageVoll / bestaetigung/repository identiques avec et sans patch (Berlin), les 2 autres (montages-c2, zeit) verts après la mise
à jour de leur garde ci-dessus.
