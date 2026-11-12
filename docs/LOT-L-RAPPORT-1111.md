# LOT L (sécurité du serveur) — rapport de passation, 11.11.2026

## OÙ JE M'ARRÊTE

Branche `a/lot-l-sicherheit-1111`. Dernier geste : fusion `--no-ff` de `origin/a/lot-f-lesen-schnell-1111`
(b8b6222a83) dans la branche, conflit de `supabase/baseline/manifest-abweichungen.json` résolu par l'union des
deux listes `ausstehend`, et le banc `hygiene-base/c-eventlog-stand-ohne-transition-pglite` ⑤ porté à 73
déclencheurs sur `app_state` en nommant `trg_16_dispoprofile_fremd_fest` (migration `20261111111500`).
Vérifié après la fusion : `hygiene-base` + `m02-manifest-rekonstruktion` verts (6 fichiers, 47 tests),
`node scripts/db-manifest.mjs vergleich` = 0.
Aucune autre migration du lot ne pose de déclencheur sur `app_state` (1100 : `nachrichten` ; 1800 :
`notifications` ; 1930 : `event_log`).

Rejoué après la fusion (11.11) : `lot-l-sicherheit` + `lot-f-lesen-1111` + `rechte` + `s1-rls-fermer` → exit 0
(47 fichiers, 374 tests) ; `npx eslint src/__tests__/lot-l-sicherheit src/__tests__/hygiene-base` → 0 ;
App.jsx 22520, styles.js 21440, roles.js 1901 lignes.

## PROCHAINE ÉTAPE

1. (FAIT, voir « Rejoué » ci-dessus.) Rejouer après la fusion : `npx vitest run --maxWorkers=4 src/__tests__/lot-l-sicherheit src/__tests__/lot-f-lesen-1111 src/__tests__/rechte src/__tests__/s1/s1-rls-fermer-pglite.test.js`
   et `npx eslint src/__tests__/lot-l-sicherheit src/__tests__/hygiene-base` (si la ligne « rejoué » ci-dessous manque, ce n'est pas fait).
2. P082-3 reste à corriger côté client : `src/lib/globalSuche.js:209`,
   `for (const a of (allow.includes("antr") ? (antraege || []) : [])) {` (même boucle que P085-2 / P085-6).
3. Rien d'autre n'est en cours. Aucune migration posée, aucun interrupteur basculé.

## Migrations du lot (toutes sous `ausstehend`)

`20261111111000`, `…1100`, `…1200`, `…1300`, `…1400`, `…1500`, `…1600`, `…1700`, `…1800`, `…1900`, `…1910`,
`…1920` (P009-03 / P010-2), `…1930`, `…1940`, `…1950` + `…1960` (P082-1, à poser ensemble), `…1970` (P085-3).

## Interrupteurs (tous AUS) — POUR LE PROPRIÉTAIRE

`stammdaten_ma_fremd_ohne`, `verlauf_richtigstellung_recht`, `datei_name_eindeutig`, `stunden_ohne_plan_write`,
`antraege_daten_nur_ansicht`, `ln_einreichen_streng`, `dispoprofile_fremd_fest`, `inaktiv_ohne_identitaet`,
`glocke_fremde_fest`, `personalakte_datei_folgt`, armement du projecteur `zeitbefunde`.
Commandes, effets et mesures avant EIN : `docs/schalter/lot-l-sicherheit.md`.
Décisions et fautes hors périmètre : `docs/LOT-L-OFFENE-ENTSCHEIDUNGEN-1111.md`.
