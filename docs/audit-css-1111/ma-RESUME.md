# Audit CSS 1111 — profil **Mitarbeiter** (code sonde `ma`) — RÉSUMÉ

Base d'audit : worktree local **4962005cec + `PATCH-App.jsx` (arbre)** = prod @8ccb1e3112 + têtes livrées
(W1…W7, has-invalidation, ma-gold) + **garde navigateur @6dfaaf9adb** — `GARDE-OK`, fusion locale, jamais
poussée. Mesure seule, local. Données brutes : `ma.json`.

Tout a été mesuré **sous vitest** (décision A …1mqz : un navigateur ne se lance que par vitest, jamais par
`node`), sous le lanceur-piège, dans le monde **produktion** sans bandeau de test. Détail de la chaîne au § 7.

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
même sans défaut.

## 2. Écrans, onglets et modales mesurés

**Le profil Mitarbeiter a 6 écrans + 1 modale de tête**, pas 7.

**Écrans (6)** : `heute` · `plan` · `stunden` · `chat` (Team) · `tank` · `material`.
Le 7e bouton de la barre, `profil`, n'ouvre pas un écran mais la feuille de tête (`maTabbar/MaNav.jsx:38-39`
fait `kopfMenuOeffnen() || setTab("profil")`) : sa case s'appelle `profil⧉menu-tete` et compte parmi les
modales. Les ancres `ma-tab-antr`, `ma-tab-fl`, `ma-tab-fremd` existent dans les sources mais ne sont pas
rendues (`MA_NAV_TABS`).

**Onglets internes : AUCUN.** Reconfirmé avec la sonde **@f6df498425**, celle qui voit les barres à deux
niveaux et les bandes de Reiter *sans* `role="tab"` (constat M3.audit-gf) : aucune case `écran›onglet` sur
les 6 écrans. Vérifié aussi par un balayage plus large (`[role="tablist"]`, `.seg`, `.pills`, `.chips`,
`.segmented`, `[data-anker*="tab"]`).

**Modales mesurées (10, chacune 20/20)** : `profil⧉menu-tete` (sonde) · `heute⧉abweichung-melden` ·
`chat⧉antraege-belege` · `chat⧉neue-nachricht` · `stunden⧉urlaub-beantragen` · `stunden⧉glocke` ·
`tank⧉neue-anfrage` · `tank⧉kraftstoff-konto` · `material⧉qr-scannen` · `material⧉stueck-detail`.

**Quatre calques repérés puis écartés, raison mesurée** : `heute⧉menu-tete` (doublon de `profil⧉menu-tete` —
même feuille, ouvreur déplacé selon le gabarit) · `plan⧉verfuegbarkeit` (`Plan.jsx:317` appelle `onProfil()`,
c'est une navigation : aucun calque peint) · `plan⧉schicht-detail` (semaine vide dans l'état de démo, rien à
ouvrir) · `chat⧉gespraech` (plein écran ≤ 1180 px, aucun calque).

## 3. Défauts par critère (320 cases)

| critère | occurrences | dont marquées faux positif |
|---|---|---|
| `contraste` < 4,5:1 (3:1 gros texte) | **310** | 0 |
| `var-non-definie` | 112 | 0 | 
| `cible<44` — **souris, sous 24 px** (plancher WCAG 2.5.8) | **42** | 0 |
| `cible<44` — **souris, 24 à 43 px** | **60** | 0 |
| `cible<44` — **tactile, sous 24 px** | **0** | — |
| `cible<44` — **tactile, 24 à 43 px** | **0** | — |
| `sticky-transparent` | 100 | **100 (toutes)** |
| `sombre-casse` | 4 | 0 |
| `texte-deborde` | 2 | 0 |
| `CLS > 0,1` | **2** | 0 |
| `chevauchement` | **0** | — |
| défilement horizontal de page | **0** | — |

Aucune cible sous 44 px en **tactile** — les 102 sont toutes à la souris. Et 42 d'entre elles sont sous
**24 px**, c'est-à-dire sous le plancher de WCAG 2.5.8, pas seulement sous la cible confortable de 44 :
ce sont les **boutons d'action du panneau de notifications**, tous hauts de 22 px
(`glocke.aktion-bestaetigen` 125×22, `glocke.aktion-ablehnen` 85×22, `glocke.aktion-snooze` 102×22,
`glocke.aktion-nav` 49×22, « tout marquer comme lu » 188×22). Les 60 autres, entre 24 et 43 px, sont les
filtres du même panneau (51×27, 57×27), sa fermeture (26×26) et les étapes de `tank⧉neue-anfrage` (92×42).

**Le recoupement vaut d'être dit** : `glocke.aktion-bestaetigen` est **à la fois** le bouton illisible en
thème sombre (1,08:1) **et** l'un des plus petits (22 px de haut à la souris). C'est le même geste — confirmer
un changement de Schicht — qui est le plus dur à voir et le plus dur à viser.

`var-non-definie` n'est relevée qu'à la **première largeur de chaque passe** (320 en tactile, 1280 en
souris) : le compte est donc `variables × passes`, **pas** une propagation sur les 10 largeurs —
4 variables × 7 vues × 2 thèmes × 2 passes = 112.

## 4. Les plus graves, et les plus répandus

**À corriger en premier — `stunden⧉glocke`, thème sombre, 20 cases :**
`button[data-anker="glocke.aktion-bestaetigen"]` — « ✓ Neu bestätigen » à **1,08:1** (rgb(34,26,8) sur
rgb(27,34,45), 15 px, 125×44). Le bouton d'action principal du panneau de notifications est **illisible**.
**CONFIRMÉ à l'œil** (photo sous vitest, sans bandeau). Porteur : `src/styles.js` (**fichier unique, compte A**).

**Deuxième — `chat⧉neue-nachricht`, thème sombre, 320 px et 412 px : CLS 0,216 et 0,221**, soit le double du
seuil. La feuille « Neue Nachricht » se replace après son ouverture, sur les deux largeurs de téléphone les
plus étroites. 2 cases.

**Les 10 défauts les plus répandus** (tous vérifiés à l'œil ou à la source) :

| # | cases | vue | critère | sélecteur | pire mesure | porteur probable | à l'œil |
|---|---|---|---|---|---|---|---|
| 1 | 70 | `tank⧉neue-anfrage` | contraste | `[data-anker="kraftstoff.schicht"] .kfs-sd > em` | **2,54:1** rgb(95,101,111) sur blanc, 12 px/800 | `modules/kraftstoff`, `maB3/ma-b3.css` | **CONFIRMÉ** |
| 2 | 60 | `tank⧉neue-anfrage` | contraste | `[data-anker="kraftstoff.schicht"] .kfs-sm > span` | **2,54:1**, même gris sur blanc | idem | **CONFIRMÉ** |
| 3 | 60 | `tank⧉neue-anfrage` | contraste | `[data-anker="kraftstoff.schicht"] .kf-chip.rot` | **2,96:1** rgb(162,51,47) sur blanc, 12 px/600 | idem | **CONFIRMÉ** |
| 4 | 50 | `stunden⧉glocke` | contraste | `.nc-main > .nc-meta > .nc-zeit` | **2,64:1** rgb(154,160,168), 12 px/700 | `notifications/components/NotificationCenter.jsx`, `styles.js` | **CONFIRMÉ** |
| 5 | 30 | `tank⧉neue-anfrage` | contraste | `[data-anker="kraftstoff.schicht"] .kfs-sd > b` | **4,35:1** — juste sous le seuil | idem | **CONFIRMÉ** |
| 6 | 28 | 6 écrans | var-non-definie | `--slate` | sans repli, dans `.fuss-fremd` | `src/styles.js` (**fichier unique, A**) | réel en feuille, **aucun nœud peint** |
| 7 | 28 | 6 écrans | var-non-definie | `--t-basis` | sans repli, dans `.ze-abr-vor b, .ze-abr-end b` | `src/styles.js` | réel en feuille, **aucun nœud peint** |
| 8 | 28 | 6 écrans | var-non-definie | `--line-soft` | sans repli, dans `.vb-kopf:hover` | `src/styles.js:18249` | réel en feuille, **aucun nœud peint** |
| 9 | 28 | 6 écrans | var-non-definie | `--st-err` | sans repli, dans `.macontent[data-ma-tab] .cak-ic.ton-kraftstoff` | `src/styles/maPremium.js:126` | réel en feuille, **aucun nœud peint** |
| 10 | 24 | `tank⧉neue-anfrage` | cible<44 | `.kfs > .kfs-head > button.kfs-dot` | **92×42** (souris) — 2 px trop court | `kraftstoff/components/KraftstoffAnfrage.jsx`, `maB3/ma-b3.css` | **CONFIRMÉ** |

Les quatre variables (n° 6 à 9) : aucune définition dans l'arbre mesuré (`git grep` hors tests), aucun repli
— la déclaration tombe. **Portée réelle nulle sur ce profil** : aucun nœud `.fuss-fremd`, `.ze-abr-vor`,
`.vb-kopf` ni `.cak-ic.ton-kraftstoff` n'est peint sur les 6 écrans ni dans les 10 modales (compté à zéro).
La règle `.cak-ic.ton-kraftstoff` est pourtant bien dans une feuille chargée : défaut réel en feuille,
invisible à l'écran. Les quatre sont déjà corrigées sur `m3/css-styles-1111` @e2e8eaedbb, branche **non
fondue, absente de la base d'audit** (`--st-err` → `var(--st-gefahr)`, `--line-soft` → `var(--linie-weich)`,
toutes deux définies ; `--slate` et `--t-basis` : usages supprimés).

**Autres défauts réels, moins répandus** : cibles du panneau de notifications à la souris (« Heute » 51×27,
« Woche » 57×27, fermeture « ✕ » 26×26, « tout marquer comme lu » 188×22) ; `sombre-casse` sur
`[data-anker="material-ma-rueckgabe-einreichen"]` (fond clair rgb(228,234,242) conservé en thème sombre
pendant que la feuille de détail est ouverte, 4 cases) ; `texte-deborde` de 11 px sur `.kfs-sm > span`.

## 5. Faux positifs — nommés, avec la raison

1. **`sticky-transparent` sur les couches de modale — 100 occurrences, 5 familles, MARQUÉES dans `ma.json`**
   (champ `fauxPositif`, mesure conservée) : l'hôte `.ma-c2-hote.ma-c2-fix` (fond transparent, simple
   conteneur de position) et les voiles `.mx-scrim.on` / `.modal-bg.mx-q-ub-bg` (**alpha 0,38 à 0,72**).
   Le critère vise une barre collante sous laquelle on lit du contenu ; un voile de modale assombrit le fond
   **exprès**, et la feuille qu'il porte est pleine et lisible. À répercuter aux 4 autres pilotes.
2. **Écartées par l'outil, pas des défauts** : `--wallc`, `--text`, `--menue-oben`, `--tc`, `--dg-soft` sont
   définies dans `src` hors tests ; `audit-json.mjs` les écarte déjà.

## 6. Masquage

Chaîne refondue, outils pris par `git checkout origin/m3/css-balayage-1111 -- scripts/m3-css` **@2bdbb4f645**
(jamais depuis une copie), et rejouée **sans navigateur** sur le `.jsonl` déjà mesuré :

| étape | outil | résultat |
|---|---|---|
| masquage + porte à deux régimes | `porte-deux-regimes.mjs` | 426 noms connus, **1018 formes** surveillées · 0 texte de paie · **0 forme de nom** · 0 civilité → **PORTE OUVERTE** |
| porte commune, JSON | `porte.mjs` | **code 0** — 0 nom, 0 contact, 0 texte de paie en clair (101 noms relus dans `src/lib`) |
| porte commune, texte | `porte.mjs --texte` | **code 0** sur ce résumé, sur le RAPPORT **et** sur le `.jsonl` brut |

**Aucun moignon : 0.** Le régime « dans un « … », dès qu'une forme de nom apparaît le texte part en entier »
n'a eu à s'appliquer nulle part ici — le profil MA ne peint aucun nom de collègue. Le JSON régénéré depuis
le `.jsonl` brut est **champ pour champ identique** au JSON commité (seul l'horodatage `genere` change) :
le masquage ne retire rien, donc il n'a rien amputé non plus.

Rectification d'un chiffre de la version précédente de ce résumé : « 60 textes nettoyés » ne comptait pas des
noms, mais les **décimales de couleur** que le motif « téléphone » amputait (`color(srgb 0.047 …)`). Ce défaut
est corrigé dans l'outil commun (@0dd94b1f69, `(?<![\d.])`) ; le compte honnête, outils @2bdbb4f645, est
**0 texte masqué**. Aucune photo n'est commitée, et l'identifiant du harnais MA n'apparaît dans aucun fichier.

## 7. Comment c'est mesuré

Une course par instrument, depuis la racine du worktree gardé :

```
PIEGE_LOG=… scripts/m3-css/lanceur-sur.sh env M3_MID=… M3_PREUVE=… \
  M3_INSTRUMENT=scripts/m3-css/sonde.mjs \
  M3_ARGS='["--profils","ma","--themes","hell,dunkel","--onglets","--parallel","3","--out","…/ma.jsonl"]' \
  npx vitest run --project baenke scripts/m3-css/instrument.test.js
```

Sonde partagée @b23ed8d7f4 pour les 6 écrans + `profil⧉menu-tete` ; pilote de modales (code dans le
RAPPORT, non commité, au même moule) pour les 9 autres calques. Chaque course a fini par
**« Tests 1 passed » + « tentatives sortantes : 0 »**, et son fichier de preuve porte :
`GARDE-OK (6dfaaf9adb ancêtre de 4962005cec)` · `env : aucune adresse Supabase réelle` ·
`clés bidon vérifiées (7 variables Supabase à 127.0.0.1:9 / bidon)` ·
`monde vérifié : produktion, projet 127.0.0.1:9, sans bandeau` ·
**`requêtes hors 127.0.0.1 : 0 (dont WebSocket : 0)`**.
Agrégation par `audit-json.mjs --racine <arbre gardé>` **@f6df498425** (son `git grep` de porteur et de
variable définie exclut `src/__tests__/`, `src/diagnose/`, `*.md` et `*.test.jsx` — sans quoi le porteur
désignait des fixtures de banc), puis `masquer.mjs`, puis `porte.mjs` (code 0), puis `porte.mjs --texte`
sur ce résumé et sur le RAPPORT.

Les mesures brutes sont dans `docs/audit-css-1111/roh/ma.jsonl` (porte des noms passée : 0 nom sur
128 surveillés) avec les fichiers de preuve de chaque course ; les pilotes sont dans `outils-m3-audit-ma/`.
