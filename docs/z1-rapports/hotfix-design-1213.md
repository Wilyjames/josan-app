# Rapport HOTFIX design — bancs `design.schrift-einheitlich` et `design.klassen-existieren` (13.12.2026)

Branche `z1/hotfix-kette-1213`, après fusion de `z1/zwilling-fusion-1213` (@4d17486fcb).
Commits : `50af87c793` (code), `1e2a28a76f` (banc, entrée légitime), `2192b24d6e` (grand écran Kette, demande suivante).

## Ce qui était rouge (141 entrées), et pourquoi

**1. `design.schrift-einheitlich` — 104 tailles de police hors de l'échelle `FS_SKALA`** (px écrits à la main), toutes
introduites les 12 et 13.12 :

| Fichier | Entrées | Commit fautif |
|---|---|---|
| `zwillingRegler/verhalten/stil.js` | 17 | `1c0d476e45` (fix5 panneaux premium) |
| `zwillingRegler/etape5/ZwillingModulBand.jsx` | 13 | `0582b99703`, `1c0d476e45` |
| `zwillingRegler/raccord7/MaZwilling.jsx` | 12 | `f506bfe005` (raccordement 7) |
| `projekte/components/LnStandKarte.jsx` | 12 | `180da8582b` (projekte:ln_stand_massgeblich_1211) |
| `zwillingRegler/raccord7/ZwillingAccueil.jsx` | 11 | `f506bfe005` |
| `zwillingRegler/r36/stil.js` | 11 | `a2fc53f581` (raccordements 3 et 6) |
| `zwillingRegler/etape5/ImpaktVorschau.jsx` | 11 | `39e2e824a1` (étape 5b) |
| `zwillingRegler/raccord7/StimmeGesamt.jsx` | 5 | `f506bfe005` |
| `zwillingRegler/etape5/ZwillingStimme.jsx` | 4 | `39e2e824a1` |
| `zwillingRegler/components/StundenKette.jsx` | 4 | `a0ee5436c0` (étape 3) |
| `projekte/components/SollLvMatrix.jsx` | 2 | `3919ca1456` (projekte:soll_lv_gruppen_1212) |
| `zwillingRegler/components/VerteilungRegler.jsx` | 1 | `c3354595c9` (étape 1) |
| `projekte/lnVersand/LnVersandVorschauVoll.jsx` | 1 | `d060927532` (ln:versand_vorschau_voll_1212) |

**Correction du CODE** (`50af87c793`) : chaque `font-size:Npx` remplacé par le palier `var(--fs-*)` le plus proche
(9→3xs, 10→xxs, 11/11,5→xs, 12/12,5→sm, 13/13,5/14→md, 15/16→lg, 17/18→xl, 19/20→2xl, 22→3xl), selon la table
déjà fixée par le banc (« pas plus d'un demi-pixel » pour 11,5/12,5/13,5). Écart visuel au plus 1 px (14, 16, 18, 20).
Aucun fichier de paie concerné. Le banc n'a pas été touché.
La référence figée du banc HF1 (`hotfix-kette-1213.aus-gold.json`) ne diffère que de `font-size:11px` → `var(--fs-xs)`
(= 11 px, rendu identique). La substitution a été appliquée telle quelle à la référence, et le rendu actuel lui est
identique (banc vert).

**2. `design.klassen-existieren` — 37 classes `z36-*` « inexistantes »** dans les 5 écrans de `zwillingRegler/r36/`
(`a2fc53f581`). **Entrée prouvée légitime** :
- les 37 classes sont toutes définies dans `Z36_CSS` (`r36/stil.js`) ;
- chacun des 5 écrans pose cette feuille en `<style>{Z36_CSS}</style>` ;
- le banc ne lisait simplement pas cette feuille posée à l'exécution.

Classée comme les autres lots (même procédé que `ReglerSeite.jsx`) : `lesen("src/modules/zwillingRegler/r36/stil.js")`
avec justification (`1e2a28a76f`), plus un TÉMOIN. Sans la feuille, ou si la règle est retirée, `.z36-kopf` redevient
rouge.

## Résultats

- Tous les bancs design (`git ls-files | grep -E 'design[^/]*\.test\.'`, 44 fichiers) : **630/630 verts en UTC et
  en Europe/Berlin**.
- Bancs qui citent les 13 fichiers corrigés (75 fichiers) : 1229/1230 verts, 1 sauté. Le seul rouge était la référence
  HF1, recalée comme décrit plus haut.
- Après le recalage, HF1 et les bancs design concernés : 84/84 verts dans les deux fuseaux.
- Plus rien de rouge dans ce périmètre.
