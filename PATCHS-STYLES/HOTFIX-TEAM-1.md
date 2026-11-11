# HOTFIX-TEAM-1 — Team Dispo au téléphone, plein écran : 64 px de vide défilent sous Team

- **Source** : ordre de Wilfrid 11.11 (« hotfix css Team dispo (computer et tel) c'est une catastrophe »), bus `20261111T034602Z-M2-A_u-styles-3ld2` ; trouvé par A.u-styles-prep dans l'app locale (vite, `?dev=dispo`, Kommunikation › Team, 390×844 et 360×740, les 7 onglets).
- **Mesure (avant)** : plein écran (`<html data-komm-voll>`, automatique au téléphone) : `#komm-maquette.teamapp` 0,0,390,844 ; `.shell` 908 px ; enfants de `.shell` : `main` 844 px, `nav.mobbar` `display:none` (kommRahmen.css:1621, §54), **`div.mobbar-platz` 0,844,390,64, `display:block`** (styles.js:12680) ; `document.scrollHeight` 908 pour 844 (360×740 : 804 pour 740). Sur les 7 onglets, la page défile de 64 px de vide ; dans un fil, la saisie (742–844) glisse avec la page.
- **Fichier:ligne** : `src/styles.js:12680` (identique sur 2a8b95bc09, origin/a/fix-styles-1111, origin/a/u-styles-1111).

## AVANT (ligne 12680, exacte)
```
 .mobbar-platz{display:block;height:calc(64px + var(--sicher-unten))}
```
## APRÈS (ligne 12680, 1 ligne pour 1)
```
 .mobbar-platz{display:block;height:calc(64px + var(--sicher-unten))} html[data-komm-voll] .mobbar-platz{display:none}
```
(la règle neuve reste DANS le `@media(max-width:430px)` de la ligne 12678 ; hors de lui la cale est déjà `display:none`, l. 12677.)

## Pourquoi
Wilfrid, 10.11 (kommRahmen.css §54) : « quand on ouvre Team Disposition ça doit prendre tout l'écran… il ne doit y avoir que Team ». La barre du bas est retirée en plein écran ; sa cale (« Un bloc vide sous le contenu », styles.js:12674-12676, qui « n'existe que pour la mise en page » de la barre) doit partir avec elle.

## Ce que le sélecteur touche
- `.mobbar-platz` : un seul élément, `src/legacy/App.jsx:6201` (coque Dispo). `data-komm-voll` n'est posé que par `src/modules/dispoteam/komm/KommVollbild.jsx` (Team ouvert en plein écran) : aucun autre écran, aucun autre profil (la coque Mitarbeiter `.maapp` n'a pas cette cale).
- Hors plein écran : rien ne bouge (témoin du banc : 64 px à 390). À 820 et 1440 : la cale est déjà absente (témoins).
- Rien n'est caché à un profil (un bloc vide `aria-hidden`) : pas d'interrupteur.

## Banc
`src/__tests__/u-styles-prep-1111/hotfix-team-1-mobbar-platz-vollbild.rouge.test.js` (règle lue dans le fichier jugé + squelette Chromium 390 / 360 / 820 / 1440).
- sur le styles.js actuel : `npx vitest run src/__tests__/u-styles-prep-1111/hotfix-team-1` → 3 rouges, 3 témoins verts, **code 1**
- sur la copie corrigée hors dépôt : `U_STYLES_PREP_SRC=<scratch>/vert/src npx vitest run …` → 6 verts, **code 0**
- Après application : renommer le banc sans `.rouge` (ou le laisser, il est vert).
