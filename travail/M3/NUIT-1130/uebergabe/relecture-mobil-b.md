# Relecture MOBIL-B : état de passation (30.11.2026, vers 21:00 UTC)

## Branches
- `m3/train59-pre` (poussée) = train58 d1b7a5e9be + mobil-a e0505d021e + mobil-a-fix 7571ace047 + mobil-b a4f7209741 + mobil-b-fix c1cddb2ce8.
  - ba99b22b8d : fusion de mobil-a, avec un conflit dans main.jsx l.12. Recette : on garde la ligne de train58 et on insère `import "./lib/altSafariStil.js"; /* MOBIL-A 30.11 … */` juste après `… banc src/__tests__/hf-ios/ */`. L'ordre devient kompat, altSafariStil, tastaturInstallieren ; le fichier garde 238 lignes.
  - 3f2f630bf5 : fusion de mobil-a-fix, avance pure, sans conflit.
  - 9b0874ac2e : fusion de mobil-b. Il y a 4 conflits, résolus par union, avec MOBILB placé APRÈS GESPRAECH2 :
    - `_patchStand.js` :
      - après la ligne de commentaire GESPRAECH2, ajouter la ligne de commentaire MOBILB (« après GESPRAECH2 ») ;
      - dans SCHICHTEN, ajouter `{ wer: "MOBILB", … }` après GESPRAECH2 ;
      - dans GENANNT, ajouter `MOBILB: { app: [110, 3154, 15314, 15690, 17001, 17588, 17626, 22062] … }` après GESPRAECH2 ;
      - dans les messages, remplacer « G2MSGS puis GESPRAECH2 » par « G2MSGS, GESPRAECH2 puis MOBILB » et « + G2MSGS + GESPRAECH2 » par « … + GESPRAECH2 + MOBILB » ;
      - dans le return, remplacer `GESPRAECH2: B.GESPRAECH2,` par `GESPRAECH2: B.GESPRAECH2, MOBILB: B.MOBILB,`.
    - `app-kopplung.test.js` : ajouter `d.mobilb || []` / `...(d.mobilb || [])` après gespraech2, et « + MOBILB » dans le libellé.
    - `erfassungs-stand.test.jsx` : ajouter `.map(... (app.mobilb || []) ...)` après celui de gespraech2, `expect(em.mobilb || []).toEqual([])`, et « + MOBILB ».
    - `tb-ersatz-bericht-tag.test.jsx` : la l.353 garde les définitions `GS2` ET `MB` ; à la l.415, ajouter `posen(` en tête et `, MB(app.basisZeilen))` après `GS2(...)` (16 enveloppes), plus « + MOBILB ».
  - 260153974e : fusion de mobil-b-fix, sans conflit.
- `m3/mobil-b-fix` (poussée, c1cddb2ce8, sur a4f7209741) : 2 défauts corrigés, bancs rouges avant et verts après.
  1. `dateiAusgabe.mobilGeraet` : un portable Windows tactile (`pointer: coarse`) était traité comme un mobile, si bien que DATEV, Lohn et Büro partaient vers la boîte de partage de Windows. Désormais, Windows NT, CrOS et X11 donnent `false`, et un pointeur grossier ne compte que s'il n'existe aucun pointeur fin.
  2. `HinweisTippHost` : un tap sur ⚠ choisissait quand même la carte du Wochenplan par `onFocus` (mesuré dans Chromium : 1 choix). Le `focusin` de ce tap ne remonte plus. Le bouton `.conf-pill[title]` (PlanNichtGesendetHinweis) ne répondait plus au doigt ; tout contrôle natif garde désormais son geste.

## Vérifié
- cmp-paie : `cmp-paie-nov d1b7a5e9be 9b0874ac2e --monde production --monat 2026-11` donne VERDICT IDENTIQUE (40 lignes, même md5).
- Le banc paie-octets ① a été lancé sur la prod d1b7a5e9be avec le fichier du banc : 5/5 verts sous UTC et sous Berlin. Les empreintes épinglées sont donc bien celles de l'ANCIEN code. ② et ③ sont rouges sur la prod, ce qui est attendu. Restent non couverts en octets : LohnBereich.ladeCsv et BueroTab (contrôle textuel seulement, Blob identique au diff).
- App.jsx garde 22520 lignes. La couche MOBILB ne chevauche aucune autre couche. `patchStand()` donne gesetzt, 0 fehler. Les bancs de couches font 86/86.
- Urlaub : les valeurs posées sont identiques (vérifié par le banc et par la lecture d'`anspruchZumSpeichern` et de `zahl`). `min="0"` a été retiré, mais il n'était qu'un attribut HTML (flèches et :invalid, sans CSS :invalid) : aucune borne à l'enregistrement, ni avant ni après.
- Bancs node de la fusion (236 fichiers : mobil-a, mobil-b, hf-ios, hf-1130-fix, couches, audit-schirm-rendu, paie-unveraendert, verlauf, verwaltung, exports de paie) : 3131/3134 sous UTC comme sous Berlin. Les 3 rouges sont identiques sur train58 : k1676 ②⑥, sim5-t6u ⑨ (2703 au lieu de 2700) et vt-lns-lohn-datev (DATENSATZ.json absent du sparse).

## Terminé (mise à jour finale)
- Bancs Chromium, un fichier à la fois, sous UTC et sous Berlin, tous verts : tastatur-rand 10/10, p3-reaktion-plus 2/2, hinweis-chromium 6/6, hinweis.test.jsx 22/22.
- vt-lns-lohn-datev avec DATENSATZ.json : 15/15 sous les deux fuseaux. Son rouge était un artefact du sparse.
- Build OK : 140 assets, comme train58 (limite atteinte, marge nulle).
- cmp-paie sur la pointe finale 260153974e : VERDICT IDENTIQUE.
- Worktrees retirés : wt-t59pre, wt-mbfix, wt-mb-base. Les branches m3/train59-pre (260153974e) et m3/mobil-b-fix (c1cddb2ce8) sont poussées.

## Verdict
GO avec réserves, À CONDITION d'embarquer mobil-b-fix. Sans le correctif : NO-GO sur le point 2 (portable Windows tactile) et le point 3 (choix de la carte au focus).
