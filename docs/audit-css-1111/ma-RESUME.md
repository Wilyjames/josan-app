# Audit CSS 1111 — profil **Mitarbeiter** (code sonde `ma`) — RÉSUMÉ

Base d'audit : worktree local **e5cf6541b9 + `PATCH-App.jsx` (arbre)** (= prod @8ccb1e3112 + têtes livrées
W1…W7, has-invalidation, ma-gold). Mesure seule, local (vite DEV + Chromium, réseau coupé hors 127.0.0.1,
clés Supabase bidon, monde `staging` vérifié à chaque chargement). Données brutes : `ma.json`.

## 1. Couverture

| | |
|---|---|
| Vues mesurées | **16** = 6 écrans + 10 modales |
| Largeurs | 10 (320, 360, 390, 412, 768, 820, 1180, 1280, 1440, 1920) |
| Thèmes | 2 (hell, dunkel) |
| **Cases passées** | **320 / 320** |
| Cases en erreur | **0** |
| Cases manquantes | **0** |
| Cases avec au moins un défaut | 132 |
| Cases sans défaut | 188 |

Tactile simulé (`hasTouch`, `pointer:coarse`) ≤ 1180 px, souris au-delà. Chaque case figure dans `ma.json`,
même sans défaut. Tout a été mesuré avec la même chaîne d'outils (§ 7).

## 2. Écrans, onglets et modales mesurés

**Le profil Mitarbeiter a 6 écrans + 1 modale de tête**, pas 7.

**Écrans (6)** — lus à l'exécution dans la barre `[data-anker^="ma-tab-"]` :
`heute` · `plan` · `stunden` · `chat` (Team) · `tank` · `material`.
Le 7e bouton, `profil`, **n'ouvre pas un écran** mais la feuille de tête : `maTabbar/MaNav.jsx:38-39`,
`.mx-me[data-anker="ma-tab-profil"]` fait `kopfMenuOeffnen() || setTab("profil")`. Sa case s'appelle donc
`profil⧉menu-tete` et compte parmi les modales (correctif porté dans la sonde partagée par M3.chef-css,
@d9c838bf1a). Les ancres `ma-tab-antr`, `ma-tab-fl`, `ma-tab-fremd` existent dans les sources mais ne sont
pas rendues (`MA_NAV_TABS`).

**Onglets internes : AUCUN.** Vérifié deux fois — `--onglets` de la sonde (`[role="tab"]`) et un balayage
bien plus large (`[role="tablist"]`, `.seg`, `.pills`, `.chips`, `.segmented`, `[data-anker*="tab"]`).

**Modales et tiroirs mesurés (10, aux 10 largeurs × 2 thèmes = 200 cases, toutes à 20/20)**

| case | ouvreur | source |
|---|---|---|
| `profil⧉menu-tete` | bouton `profil` de la barre MA | `maTabbar/MaNav.jsx:38` |
| `heute⧉abweichung-melden` | `[data-anker="heute.abweichung"]` | `ma-design/MaHeute.jsx:510` |
| `chat⧉antraege-belege` | `[data-anker="ma-team-b1.antraege"]` | `maTeamB1/AntraegeKnopf.jsx:12` → `ma-einreichen/MaC2Einreichen.jsx:10` |
| `chat⧉neue-nachricht` | `.mx-team-fab` | `maTeamB1/NeuNachrichtBlatt.jsx:21` |
| `stunden⧉urlaub-beantragen` | `[data-anker="ma-stunden-urlaub"]` | `maDesign2/stunden/Stunden.jsx:295` |
| `stunden⧉glocke` | `[data-anker="schale-glocke-knopf"]` | `notifications/components/NotificationBell.jsx:273` → `.nbell-panel` |
| `tank⧉neue-anfrage` | « Neue Anfrage » | `maB3/TankBlattNeu.jsx` |
| `tank⧉kraftstoff-konto` | « Mein Konto » | `maB3/TankBlattBeleg.jsx` |
| `material⧉qr-scannen` | `[data-anker="ma-material-scan"]` | `material/components/MaterialScan.jsx` |
| `material⧉stueck-detail` | `.mx-mtc` (carte d'un article) | `material/components/MaterialAktionSheet.jsx` |

**Quatre calques repérés puis ÉCARTÉS, avec la raison** (ils ne sont pas des modales de ce profil) :
- `heute⧉menu-tete` — **doublon** : c'est la même feuille que `profil⧉menu-tete`. L'ouvreur change seulement
  de place selon le gabarit (`ma-kopf-menu` dans l'en-tête ≤ 1023 px, `ma-tab-profil` dans `.mx-side` au-delà).
- `plan⧉verfuegbarkeit` — **ce n'est pas un calque** : `maDesign2/plan/Plan.jsx:317` appelle `onProfil()`,
  donc une navigation. Mesuré : aucun nœud fixe peint après le clic, aux 10 largeurs × 2 thèmes.
- `plan⧉schicht-detail` — **rien à ouvrir dans l'état de démo** : la semaine du Mitarbeiter du harnais est
  vide (« KW 46 · keine Einsätze »), il n'existe aucune carte de Schicht à déplier.
- `chat⧉gespraech` — **plein écran sous 1180 px** : ouvrir une conversation ne peint aucun calque en tactile
  (0/14 cases, deux passages indépendants) ; ce n'est une couche qu'au-delà. Pas une modale du profil.

## 3. Défauts par critère (320 cases)

| critère | occurrences | dont marquées faux positif |
|---|---|---|
| `contraste` < 4,5:1 (3:1 gros texte) | **310** | 0 |
| `var-non-definie` | 112 | 0 |
| `cible<44` — **souris** (> 1180 px) | **102** | 0 |
| `cible<44` — **tactile** (≤ 1180 px) | **0** | — |
| `sticky-transparent` | 100 | **100 (toutes)** |
| `sombre-casse` | 4 | 0 |
| `texte-deborde` | 2 | 0 |
| `chevauchement` | **0** | — |
| défilement horizontal de page | **0** | — |
| `CLS > 0,1` | **0** | — (CLS maximum relevé : **0,000**) |

Aucune cible sous 44 px en **tactile** : les 102 sont toutes à la souris, où la maison descend sous 44.

## 4. Les défauts les plus répandus (les 10 premiers, tous vérifiés à l'œil)

| # | cases | vue | critère | sélecteur | pire mesure | porteur probable | à l'œil |
|---|---|---|---|---|---|---|---|
| 1 | 70 | `tank⧉neue-anfrage` | contraste | `button[data-anker="kraftstoff.schicht"] .kfs-sd > em` | « [jour] » **2,54:1** — rgb(95,101,111) sur blanc, 10 px/800 | `modules/kraftstoff` · `maB3/ma-b3.css` | **CONFIRMÉ** (photo v1) |
| 2 | 60 | `tank⧉neue-anfrage` | contraste | `button[data-anker="kraftstoff.schicht"] .kfs-sm > span` | « [horaire] » **2,54:1** — même gris sur blanc | idem | **CONFIRMÉ** (photo v1) |
| 3 | 60 | `tank⧉neue-anfrage` | contraste | `button[data-anker="kraftstoff.schicht"] .kf-chip.rot` | « nicht bestätigt » **2,96:1** — rgb(162,51,47) sur blanc | idem | **CONFIRMÉ** (photo v1) |
| 4 | 50 | `stunden⧉glocke` | contraste | `.nc-main > .nc-meta > .nc-zeit` | « 2 Std. » **2,64:1** — rgb(154,160,168) sur blanc, 12 px/700 | `notifications/components/NotificationCenter.jsx`, `styles.js` | **CONFIRMÉ** (photo v2) |
| 5 | 30 | `tank⧉neue-anfrage` | contraste | `button[data-anker="kraftstoff.schicht"] .kfs-sd > b` | « [date] » **4,35:1** (seuil 4,5) — juste sous la barre | idem | **CONFIRMÉ** (photo v1) |
| 6 | 28 | 6 écrans | var-non-definie | `--slate` | sans repli, dans `.fuss-fremd` | `src/styles.js` (**fichier unique, compte A**) | **réel en feuille, aucun nœud peint** |
| 7 | 28 | 6 écrans | var-non-definie | `--t-basis` | sans repli, dans `.ze-abr-vor b, .ze-abr-end b` | `src/styles.js` | **réel en feuille, aucun nœud peint** |
| 8 | 28 | 6 écrans | var-non-definie | `--line-soft` | sans repli, dans `.vb-kopf:hover` | `src/styles.js:18249` | **réel en feuille, aucun nœud peint** |
| 9 | 28 | 6 écrans | var-non-definie | `--st-err` | sans repli, dans `.macontent[data-ma-tab] .cak-ic.ton-kraftstoff` | `src/styles/maPremium.js:126` | **réel en feuille, aucun nœud peint** |
| 10 | 24 | `tank⧉neue-anfrage` | cible<44 | `.kfs > .kfs-head > button.kfs-dot` | « [étape] » **92×42** (souris) | `kraftstoff/components/KraftstoffAnfrage.jsx`, `maB3/ma-b3.css` | **CONFIRMÉ** (photo v5) |

**Le plus grave n'est pas le plus répandu** — à lire en premier :

| cases | vue | mesure | à l'œil |
|---|---|---|---|
| 20 | `stunden⧉glocke` (**sombre**) | `button[data-anker="glocke.aktion-bestaetigen"]` : « ✓ Neu bestätigen » **1,08:1** — rgb(34,26,8) sur rgb(27,34,45) | **CONFIRMÉ, illisible** (photo v3) : le bouton d'action le plus important du panneau disparaît dans le fond |

Les 4 variables (n° 6 à 9) : aucune définition dans l'arbre mesuré (`git grep` hors tests), aucun repli — la
déclaration tombe. Leur portée réelle est **nulle sur ce profil** : aucun nœud `.fuss-fremd`, `.ze-abr-vor`,
`.vb-kopf` ni `.cak-ic.ton-kraftstoff` n'est peint sur les 6 écrans ni dans les 10 modales (compté à zéro,
écran par écran). La règle `.cak-ic.ton-kraftstoff` est pourtant bien dans une feuille chargée (relevée
telle quelle dans le DOM) : le défaut est réel en feuille, invisible à l'écran. Les quatre sont déjà
corrigées sur `m3/css-styles-1111` @e2e8eaedbb, branche **non fondue, absente de la base d'audit**
(`--st-err` → `var(--st-gefahr)`, `--line-soft` → `var(--linie-weich)`, les deux bien définies ; `--slate`
et `--t-basis` : usages supprimés).

Autres défauts réels, moins répandus : cibles du panneau de notifications à la souris (« Heute » 51×27,
« Woche » 57×27, « ✕ » 26×26, « Alle als gelesen markieren » 188×22) ; `sombre-casse` sur
`[data-anker="material-ma-rueckgabe-einreichen"]` (fond rgb(228,234,242) conservé en thème sombre pendant
que la feuille de détail est ouverte, 4 cases) ; `texte-deborde` de 11 px sur `.kfs-sm > span`
(`tank⧉neue-anfrage`, 2 cases).

## 5. Faux positifs — nommés, avec la raison

1. **Bandeau de test du harnais — 150 occurrences de `contraste`, ÉCARTÉES de `ma.json`.**
   `src/main.jsx:37-45` : si `IST_STAGING`, l'app injecte une pastille fixe « ⚠ STAGING · TEST » (blanc sur
   ambre, 3,64:1). Or `IST_STAGING = UMGEBUNG !== "produktion"` (`supabase.js:54`) et c'est
   `scripts/m3-css/abri.mjs` qui pose `VITE_UMGEBUNG=staging` pour nous couper de la prod. **Sur l'app d'un
   vrai Mitarbeiter ce nœud n'existe pas.** C'était, en nombre, le premier « défaut » de tout le profil :
   il aurait faussé le classement des cinq profils. Signalé à M3.chef-css pour l'outil partagé.
2. **`sticky-transparent` sur les couches de modale — 100 occurrences, MARQUÉES dans `ma.json`** (champ
   `fauxPositif`, gardées comme mesure). Cinq familles : l'hôte `.ma-c2-hote.ma-c2-fix` (fond transparent,
   simple conteneur de position) et les voiles `.mx-scrim.on` / `.modal-bg.mx-q-ub-bg` (alpha 0,38 à 0,72).
   Le critère vise une barre collante sous laquelle on lit du contenu ; un voile de modale assombrit le fond
   **exprès**, et la feuille qu'il porte est pleine et lisible (photo v4). À répercuter aux 4 autres pilotes.
3. **Écartées par l'outil, pas des défauts** : `--wallc`, `--text`, `--menue-oben`, `--tc`, `--dg-soft` sont
   définies dans `src` hors tests ; `audit-json.mjs` @647bc3367a les écarte déjà.

## 6. Masquage

`ma.json` est passé par le masquage puis par une **porte** qui refuse le fichier s'il reste une forme :
76 formes tirées de `src/lib/demoData.js` de l'arbre mesuré (collègues, prénoms et noms pris séparément,
lieux, fichiers), **20 remplacements** par « [masqué] », sélecteurs et mesures chiffrées conservés.
Contrôle final : **aucune forme de la démo** dans `ma.json`, `ma-RESUME.md` ni `RAPPORT-m3-audit-ma-1111.md`.
Les textes des écrans de paie (`lohn*`, `loehne`, `lohnauto`, `lohnmonat`, `vorschuss`) sont remplacés en
entier. Aucune photo n'est commitée.

## 7. Comment c'est mesuré (pour que le chiffre soit relisable)

Sonde partagée `scripts/m3-css/sonde.mjs` @d9c838bf1a et pilote de modales à moi (code dans le RAPPORT),
tous deux sur `scripts/m3-css/abri.mjs` @ee0b24ae22 : clés Supabase forcées à `127.0.0.1:9` avant vite,
`SUPABASE_ACCESS_TOKEN` retiré, arrêt code 3 si vite lit une vraie adresse, `VITE_UMGEBUNG=staging`,
`weltPruefen(page)` après **chaque** `goto`, HTTP **et** WebSocket coupés hors 127.0.0.1 sur tout le
contexte. Chaque lancement a rapporté **0 requête hors 127.0.0.1, dont 0 WebSocket**. Sortie agrégée par
`audit-json.mjs` @647bc3367a avec `--racine` sur le worktree d'audit.
