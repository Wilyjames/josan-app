# Revue 18 — fuhrpark (a/rev-fuhrpark-1111, 11.11.2026)

Audit fusionné : `a/mod-fuhrpark-1111` @ 8e3995ccb3 (8 commits, tous jugés BONS — voir le rapport final de la session).

## Fautes HORS PÉRIMÈTRE (à corriger par la fenêtre propriétaire)

| id | fichier:ligne | obtenu → attendu | correction exacte |
|---|---|---|---|
| H1 | `src/legacy/App.jsx:6310` | dl = 1 → « Nachweis läuft in 1 Tagen ab » ; dl = 0 → « in 0 Tagen » → « läuft morgen ab » / « läuft heute ab » | remplacer, sur la MÊME ligne, `` `Nachweis läuft in ${dl} Tagen ab: ` `` par `` `Nachweis läuft ${dl===0?"heute":dl===1?"morgen":`in ${dl} Tagen`} ab: ` `` (1 ligne pour 1 ligne) |
| H2 | `src/modules/todo/logic.js:367` | x.tage = 1 → « läuft in 1 Tagen ab. » → « läuft morgen ab. » (0 → « heute ») | `` `läuft ${x.tage === 0 ? "heute" : x.tage === 1 ? "morgen" : `in ${x.tage ?? "?"} Tagen`} ab.` `` (même ligne) |
