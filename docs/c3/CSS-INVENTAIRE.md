# K-CSS-INVENTAIRE — les nouveaux écrans V2 en prod, défaut par défaut, et le plan de correction

Ordre n°36 du COORD2 (« Corrige le CSS de chaque nouvel écran », ordre du Chef). Base : prod **a40fa78ada**, puis **3cda39bbc9** fusionnée en avant (ordre n°43), branche
`c3/css-feinschliff-prod-1219`. Date : 19.12.2026 (`date -u`). Correctif : clé UNIQUE **`css:v2_feinschliff_1219`** (AUS),
fiche `docs/schalter/css-v2-feinschliff-1219.md`, code `src/modules/v2/ansicht/feinschliff1219.js`.

## 1. Les clés AN de la prod (lues dans le dépôt, sans réseau)

Aucun relevé plus récent que celui-ci n'existe dans le dépôt : `scripts/css-feinschliff-1219/karte.mjs` les assemble.
- `src/modules/v2/recette/cssverdict/clesAnProd.txt` (relevé prod de 12:59, 1 234 clés, dont 40 `concept:v2_*` / Planspiel) ;
- + les clés V2 posées ensuite (le Chef voit « neu · V2 » dans Lage et Mein Zwilling) : les 20 clés R2 du verdict
  (`docs/v2-1217/css-verdict-r2-1219/`) et leurs 2 correctifs (`fix:v2_r2_cibles_1219`, `fix:v2_r2_datum_1219`), le paquet
  S23 (`scripts/visuel-v2-1219/pakete.mjs`). Total : 1 264 clés AN, dont 70 `v2` / Planspiel.
- Limite : si une de ces clés n'est pas AN en prod, l'écran correspondant est inventorié en trop, jamais en moins.

## 2. Les écrans (app LOCALE, jamais la prod, le staging ni Supabase)

`vite` dev sur 127.0.0.1, harnais `?dev=dispo` / `?dev=ma` (données démo locales), carte posée par `_readFromFuerBank`,
tout autre hôte coupé (`route.abort`). Découverte : chaque entrée de menu `[data-view]` ouverte (paie exclue par nom avant
le clic), écran gardé s'il porte une carte V2 ou le Planspiel (`scripts/css-feinschliff-1219/_entdecken.mjs`).

| Profil | Écrans avec cartes V2 |
|---|---|
| Admin (Administrator) | Lage (`lage`), Zahlen-Cockpit (`gfcockpit`, même cartes Lage), Digitaler Zwilling (`tagesberichte_team`), Mein digitaler Zwilling (`mein_zwilling`) + son onglet **Planspiel**, Wochenplan (`plan`), Kraftstoff (`fuel`) |
| Disponent (Einsatzleitung, harnais) | Mein digitaler Zwilling + onglet Planspiel (le harnais ne donne que 3 vues à ce profil) |
| MA (`enno-sandmark`, démo) | Heute : carte V2 « Was sich für dich ändert » (Terrain). Plan, Team, Tank, Material : aucune carte V2. Stunden : jamais ouvert |

Écrans de paie : jamais ouverts (filtre de nom avant le clic : Lohn, Stundenlöhne, Urlaub, Kosten…).

## 3. Relevé chiffré AVANT (clé AUS) — `scripts/css-feinschliff-1219/befund.mjs`

Mesures dans Chromium, page défilée par pas de 500 (D5 : tout en bas) :
D1 écart < 8 entre deux cadres « neu » ou marque qui touche la carte précédente · D2 contour pointillé + bord/ombre ·
D3 pastille sur ≥ 2 lignes avec rayon de pilule · D4 bouton J (et badge) au-dessus d'un bouton/pastille, HORS de la barre du
bas · D5 bas du contenu sous la barre · D6 titre de carte V2 en gris (`--tx-muted`) ou < 4,5:1 · D7 bouton inactif dont la
raison n'est que dans `title` · D8 trait plus court que sa carte · D9 titre de la barre du haut vide.
Nombre de constats (JSON complets : `docs/c3/css-1219/befund-vorher-*.json`) :

| profil · écran · largeur | D1 | D2 | D3 | D4 | D5 | D6 | D7 | D8 | D9 |
|---|---|---|---|---|---|---|---|---|---|
| admin·lage·390 | 0 | 2 | 0 | 10 | 0 | 3 | 2 | 0 | 0 |
| admin·gfcockpit·390 | 1 | 2 | 0 | 4 | 0 | 3 | 2 | 0 | 0 |
| admin·tagesberichte_team·390 | 0 | 1 | 0 | 4 | 0 | 0 | 0 | 0 | 1 |
| admin·mein_zwilling·390 | 1 | 2 | 0 | 0 | 1 | 2 | 0 | 0 | 1 |
| admin·mein_zwilling+Planspiel·390 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 1 |
| admin·plan·390 | 2 | 3 | 0 | 12 | 0 | 0 | 0 | 0 | 0 |
| admin·fuel·390 | 0 | 1 | 0 | 1 | 0 | 0 | 0 | 0 | 0 |
| admin·lage·768 | 0 | 1 | 0 | 0 | 0 | 3 | 2 | 0 | 0 |
| admin·gfcockpit·768 | 0 | 1 | 0 | 5 | 0 | 3 | 2 | 0 | 0 |
| admin·tagesberichte_team·768 | 0 | 1 | 0 | 4 | 0 | 0 | 0 | 0 | 1 |
| admin·mein_zwilling·768 | 1 | 2 | 0 | 1 | 0 | 2 | 0 | 0 | 1 |
| admin·mein_zwilling+Planspiel·768 | 0 | 0 | 0 | 1 | 0 | 0 | 0 | 0 | 1 |
| admin·plan·768 | 1 | 2 | 0 | 9 | 0 | 0 | 0 | 0 | 0 |
| admin·fuel·768 | 0 | 1 | 0 | 1 | 0 | 0 | 0 | 0 | 0 |
| admin·lage·1280 | 0 | 1 | 0 | 0 | 0 | 3 | 2 | 0 | 0 |
| admin·gfcockpit·1280 | 0 | 1 | 0 | 3 | 0 | 3 | 2 | 0 | 0 |
| admin·tagesberichte_team·1280 | 0 | 1 | 0 | 3 | 0 | 0 | 0 | 0 | 1 |
| admin·mein_zwilling·1280 | 1 | 2 | 0 | 1 | 0 | 2 | 0 | 0 | 1 |
| admin·mein_zwilling+Planspiel·1280 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 1 |
| admin·plan·1280 | 1 | 2 | 0 | 4 | 0 | 0 | 0 | 0 | 0 |
| admin·fuel·1280 | 0 | 1 | 0 | 1 | 0 | 0 | 0 | 0 | 0 |
| dispo·mein_zwilling·390 | 1 | 2 | 0 | 0 | 1 | 2 | 0 | 0 | 1 |
| dispo·mein_zwilling+Planspiel·390 | 0 | 0 | 0 | 0 | 1 | 0 | 0 | 0 | 1 |
| dispo·mein_zwilling·768 | 1 | 2 | 0 | 0 | 0 | 2 | 0 | 0 | 1 |
| dispo·mein_zwilling+Planspiel·768 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 1 |
| dispo·mein_zwilling·1280 | 1 | 2 | 0 | 0 | 0 | 2 | 0 | 0 | 1 |
| dispo·mein_zwilling+Planspiel·1280 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 1 |
| ma·heute·390 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| ma·heute·768 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| ma·heute·1280 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |

**Défauts par écran (avant)** — mesurés + vus par le Chef :

| Écran | Mesurés en local | Vus par le Chef en prod (données réelles) | Total |
|---|---|---|---|
| Lage | D2, D4, D6, D7 | D1, D3, D5, D8 | 8 |
| Zahlen-Cockpit (cartes Lage) | D1, D2, D4, D6, D7 | (D3, D5, D8 : mêmes cartes) | 8 |
| Digitaler Zwilling | D2, D4, D9 | — | 3 |
| Mein digitaler Zwilling | D1, D2, D4, D5, D6, D9 | D3 | 7 |
| MZ · onglet Planspiel | D4 (768), D5 (390), D9 | — | 3 |
| Wochenplan | D1, D2, D4 | — | 3 |
| Kraftstoff | D2, D4 | — | 2 |
| MA · Heute | D2 | — | 1 |

Non reproduits en local, et pourquoi : D3 (les textes démo sont courts ; la cause est dans la règle, voir §4) ; D8 (le trait
existe et s'arrête au retrait de la carte : constat visuel, pas de seuil chiffré) ; D5 sur Lage (l'espace `.mobbar-platz`
suffit en démo ; en mode téléphone premium la pastille J au-dessus de la barre recouvre la dernière ligne).

## 4. Le plan de correction (défaut → fichier/règle → correction, toutes sous `css:v2_feinschliff_1219`)

Toutes les corrections sont dans UNE feuille (`FEIN_CSS`), ajoutée à la fin de `V2Stil` (`ansicht/Teile.jsx`, 2 lignes
complétées). `src/styles.js`, `styles/refonte/lohn.js` et les fichiers épinglés ne sont pas modifiés : leurs règles sont
surclassées par spécificité, sur les seuls écrans qui portent une carte V2.

| # | Cause (fichier · règle) | Correction (AN) |
|---|---|---|
| D1 | `v2/ansicht/stil.js` l.18-19 : `.v2e-neu{outline:1px dashed …;outline-offset:.25rem}` + `.v2e-marke{top:-.625rem}` ; le contour décalé déborde dans l'espace (`gap`) entre cartes, la marque se pose dessus | `.v2e-karte.v2e-neu{margin-top:.875rem}` ; `.v2e-karte.v2e-neu>.v2e-marke{top:-.6875rem}` (sur son propre bord) |
| D2 | `stil.js` l.15 `.v2e-karte{border:1px solid;box-shadow:…}` + l.18 contour | `.v2e-karte.v2e-neu{outline:0;border:1px dashed color-mix(… --akzent 80% …);box-shadow:none}` (un seul cadre, 10 unités de largeur rendues à 390) |
| D3 | `stil.js` l.52 `.v2e-chip{border-radius:62.5rem;white-space:nowrap}` + l.97 `V2E_ECHT_CSS` (`white-space:normal`, données réelles) → pilule sur 2 lignes | `.v2e .v2e-chip{border-radius:.5rem;white-space:normal;overflow-wrap:break-word;line-height:1.35}` ; `@container v2e (max-width:30rem)` : `.v2e-quellen{flex-direction:column}` (lignes de liste) |
| D4 | `styles.js` l.17979 (figé) `.jd-knopf{bottom:calc(var(--mobbar-raum)+…)}` et `telPremium/t3-zentrale.css` l.23 (pastille AU-DESSUS de la barre pleine largeur) | `@media (max-width:38.75rem)` : `html body:has(.v2e-karte):has(.mobbar) .jd-knopf.jd-knopf.jd-knopf{bottom:calc(env(safe-area-inset-bottom,0rem)+.5rem);width/height:2.75rem}` (J DANS la barre) ; en mode premium, place réservée : `.mobbar{padding-right:calc(2.75rem+1rem+env(safe-area-inset-right))}` ; badge `.jd-zahl{top:-.375rem}` |
| D5 | `styles.js` l.5496 (figé) `.content{padding:10px 10px 0!important}` (téléphone) | `@media (max-width:38.75rem) body:has(.v2e-karte) .content{padding-bottom:calc(var(--mobbar-raum,4.5rem)+3.75rem+env(safe-area-inset-bottom,0rem))!important}` |
| D6 | `mz/V2MeinZwilling.jsx` l.28 (épinglé) `.v2mz-satz[data-ton=ungemessen]{color:var(--tx-muted)}` ; `stil.js` l.25 `.v2e-satz[data-ton=ungemessen]` ; `lage/stil.js` l.22 `.v2l-gruppe h4{color:var(--tx-muted)}` | `.v2e .v2e-karte :is(.v2mz-satz,.v2e-satz)[data-ton=ungemessen], .v2l-gruppe h4, h2, h3{color:var(--tinte)}` (l'état reste dans la ligne `.v2e-leise`, couleur secondaire) |
| D7 | `lagegesten/LageGesten.jsx` l.35-38 : `disabled` + raison dans `title` seulement ; `stil.js` l.34 `.v2e-knopf:disabled{opacity:.55}` | `.v2e .v2e-knopf:disabled[title]::after{content:attr(title)}` sous le libellé, `opacity:1`, bord pointillé (aucun texte ajouté au code : c'est le `title` existant) |
| D8 | `stil.js` l.36 `.v2e details{border-top:1px solid}` dans le retrait de la carte (`padding:1.125rem 1.25rem`) ; `lage/V2LageVoll.jsx` l.64 `details.v2l-umfang` | `.v2e .v2e-karte>details{margin-inline:-1.25rem;padding-inline:1.25rem}` (trait de bord à bord) |
| D9 | `legacy/App.jsx` l.5524 (épinglé) `{tt(pjKopfTitel||label)}` : `label` vide pour `mein_zwilling` et `tagesberichte_team` | palliatif CSS : `body:has(…[data-view=mein_zwilling].on / .v2mz-kopf) .mainbar-t:empty::before{content:"Mein digitaler Zwilling"}`, idem « Digitaler Zwilling » |

## 5. BLOQUÉ (ne se corrige QUE dans un fichier épinglé ou figé)

1. **D9 à la racine** : le libellé de vue manque dans `src/legacy/App.jsx` (épinglé). Le palliatif CSS remplit le titre
   seulement quand l'écran porte une carte V2 (la feuille vient de `V2Stil`).
2. **D9 sur l'onglet Planspiel de Mein Zwilling** : aucun `V2Stil` sur cet onglet (contenu de `PlanspielTor`, épinglé) →
   la feuille n'est pas là ; le titre reste vide. Correction : le libellé dans App.jsx (point 1).
3. **D4 sur l'onglet Planspiel** (768) et **D5 sur l'onglet Planspiel** (390, Disponent) : même raison (pas de carte V2,
   `PlanspielTor` épinglé, `.jd-knopf` / `.content` dans `src/styles.js` figé).
4. ~~D4 au bureau~~ : **corrigé** (ordre du Chef 19.12, « le CSS au niveau ordinateur aussi ») sans toucher `src/styles.js` :
   sur un écran V2, `@media screen and (min-width:38.8125rem)` réserve une gouttière à droite au bouton J
   (`body:has(.v2e-karte) .shell .main>.content{padding-right:calc(3.5rem + 2rem)!important}`). Relevé 768/1024/1440/1920 : D4 = 0.

## 5 bis. Contrôle au niveau ordinateur (ordre du Chef)

Relevé et captures aussi à **1440 et 1920** (en plus de 390 / 768 / 1280). Avant correction, au bureau, seul D4 apparaît :
J flottant au-dessus des boutons du Wochenplan pendant le défilement. Lage et Mein Zwilling : 0 défaut à 1440 et 1920 avec la
clé AN. D4 bureau corrigé (voir §5, point 4).

## 5 ter. Constat de règle d'écran (contrôle COORD3 18:37Z)

- Écran **Lage**, profil **Admin**, largeur **390**, type **« ville »** : un nom de gare (ligne d'Einsatz de l'écran hôte, hors
  carte V2) figurait dans le texte d'un relevé `befund-vorher-*.json` déjà poussé. Retiré EN AVANT (c93359dfb98, avec toutes les
  captures « avant » et les JSON). Depuis : JSON sans aucun texte d'élément (vérifiés avant écriture), texte hors carte rendu
  transparent dans les captures, et la garde refuse toute capture où un lieu reste visible.
- Cartes Mein Zwilling (Admin, toutes largeurs) : la ligne « Deine Rolle heute » cite un rôle dont le nom contient « Lohn »
  (nom de rôle, aucun montant). Masquée dans les captures et signalée (`bericht-*.txt` : « masqué dans la carte : paie(mot) »).
- Captures refaites avec les clés de paie et de Projekte ÉTEINTES en local (`karte.mjs`, `AUS_PAIE_PROJEKTE`).

## 5 quater. Branches

- Prod : `c3/css-feinschliff-prod-1219`, prod 3cda39bbc9 fusionnée EN AVANT (ordre n°43), lot_fini CONTROLE-OK.
- Essai : `c3/css-feinschliff-essai-1219` depuis `reprise/pose-1218-n-essai` (8246c9bf7d) + mes seuls commits K-CSS (ordre
  n°44), lot_fini CONTROLE-OK. L'ancienne `c3/css-feinschliff-1219` est REMPLACÉE (COORD3).

## 6. Captures

`docs/c3/css-1219/vorher/` (clé AUS) et `docs/c3/css-1219/nachher/` (clé AN), 390 / 768 / 1280 / 1440 / 1920, Admin + Disponent + MA,
`scripts/css-feinschliff-1219/aufnahme.mjs`. Écran entier aux cartes « neu » et en bas de page (Admin, Disponent), et chaque
carte V2 seule (tous ; seule forme pour le MA). Garde avant chaque capture : texte visible sans montant (€), sans motif
d'absence, sans UUID ni Kennung, et pour le MA sans nom, adresse ni Planspiel — sinon la capture est REFUSÉE (pas de fichier,
voir `bericht-*.txt`). Feuille de CAPTURE (jamais dans l'app) : texte hors des cartes V2 rendu transparent, et dans les
cartes les lignes d'Einsatz / Baustelle et tout lieu (Bf, Hbf, « Baustelle X », code postal, suffixes de ville).

## 7. Portée (K-REVUE-2 D-1, 19.12) — corrigés / palliés / bloqués

Les règles de PAGE (D4, D5, D9) ne valent que sur les écrans V2 de la liste fermée, ancrées sur un nœud d'écran (D-2 : jamais le menu, qui met `.on` sur toute la Zentrale « assistenz ») : Lage V2 = `[data-anker="lage.tor"]` contenant une carte V2 ; MZ V2 = `.v2mz-kopf` (titre D9 compris).
Exclus : app MA (`.maapp`), Planspiel (`[data-ps-tor=planspiel]`), tout hôte V1 qui monte une carte V2. Contrôle navigateur clé AN
(`scripts/css-feinschliff-1219/portee.mjs`, 390 et 1280) : règles de page qui touchent > 0 sur Lage et Mein Zwilling, 0 sur
Assistent, Entscheidungen, Planspiel, app MA (Heute), Wochenplan, Kraftstoff, Zahlen-Cockpit, Digitaler Zwilling. Banc Chromium
`feinschliff-portee-1219-chromium.test.js` : coque construite depuis le vrai `menueZentrale` et la règle `.on` lue dans App.jsx ;
Assistent, Entscheidungen, Lage sans V2, MZ V1, Planspiel, hôte V1, MA → 0 ; Lage V2, MZ V2 → témoins ; contre-épreuve : l'ancienne
portée par le menu serait vraie sur Assistent. Banc : chaque règle hors carte porte la
portée (contre-épreuve : une règle sans portée → rouge) ; liste fermée des 2 compléments de Teile.jsx.

| | Lage, Mein Zwilling (écrans V2) | Hôtes V1 avec cartes V2 (Wochenplan, Kraftstoff, Zahlen-Cockpit, Digitaler Zwilling, MA Heute) | Planspiel |
|---|---|---|---|
| D1, D2, D3, D6, D7, D8 (dans la carte) | corrigés | corrigés (règles `.v2e…`) | — (pas de carte V2) |
| D4, D5 (page) | corrigés (téléphone, tablette, bureau) | **BLOQUÉ** hors portée (page V1 ; J/`.content` dans `src/styles.js` figé) | **BLOQUÉ** (PlanspielTor épinglé, styles.js figé) |
| D9 (titre) | pallié (MZ) ; cause dans App.jsx | **BLOQUÉ** « Digitaler Zwilling » (hôte V1, App.jsx l.5524) | **BLOQUÉ** (App.jsx) |
