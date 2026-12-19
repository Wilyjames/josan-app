# BESOINS I161 (compte 2 → compte 1) — C2-ECHT-R-SERIE, 19.12.2026

Zone interdite `v2/anschluss` : le correctif est livré en patch, jamais posé sur la branche c2.

## 01-quellenband-jetzt.patch — R23 (« une source expire ou cesse de publier »)

- **Constat** : `src/modules/v2/anschluss/QuellenBand.jsx:86` appelle `quellenZeit(…)` sans `jetzt`. Dans `quellenZeit.js:76`,
  l'heure de jugement retombe alors sur l'heure de lecture de la source (`Number.isInteger(jetzt) ? jetzt : t`) : l'âge
  vaut toujours 0, et « veraltet » (zeit/zeitachse.js:85) n'apparaît **jamais** à l'écran, même clé
  `concept:v2_maxalter_1219` AN.
- **Correctif** (2 lignes changées, 0 ajoutée) : `jetzt: Math.floor(Date.now() / 60000)` passé à `quellenZeit` ; la garde
  texte de `anschluss/__tests__/maxalter-band-1219.test.js:39` suit la même ligne.
- **Clé AUS** (`concept:v2_maxalter_1219` absente) : `maxAlterFuer()` rend `{}` → `quelleBewerten` ne juge jamais
  « veraltet » → écran identique à l'octet (jetzt n'est lu que pour « veraltet »).
- **Preuve** : `src/__tests__/c2-echt-r-serie-1219/echt-r23-veraltet-1219.test.jsx` — sans patch 5/5 (constat documenté) ;
  arbre jetable + `git apply` + `ECHT_R_STRENG=1` : 5/5 (« Wochenplan » veraltet après 48 Std., pas après 1 Std.) ; patch posé
  sans STRENG : rouge (le banc mord). Les 16 bancs qui citent QuellenBand rejoués avec le patch (Berlin) : verts
  (keine-paie-jsx-1219 : 82 passed | 5 expected fail, comme sans patch) ; maxalter-band-1219 vert UTC et Berlin.
- **Pose** : `git apply docs/plan-1217/compte2/besoins/I161/01-quellenband-jetzt.patch`, puis le banc avec `ECHT_R_STRENG=1`.
