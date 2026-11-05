# PROPOSITION — Dispo à froid (einsatzleiter, téléphone 390)

serene-cray · 05.11.2026 · base `6b9aabaa4` + `eb03a6ff6` · **proposition seulement : aucun découpage dans `src/` avant la décision de Wilfrid** (la refonte K3 redessine le front).

## 0. Le point de départ mesuré

| mesure (banc `scripts/r355/boot-zeit.mjs`, réseau 150 ms / 1,5 Mo/s, médiane de 3) | valeur |
|---|---|
| Dispo à froid, ordinateur | 4,5 s |
| Dispo à froid, téléphone 390 px, CPU ×4 | **6,2 s** (seuil 5 s) |
| fil principal occupé (390) | ~5,0 s : ~2,3 s analyse/compilation JS · 2,0 s script · 0,4 s recalcul de style (145×) · 0,3 s layout |
| JS statique avant le premier écran | 2,26 Mo gz / 7,4 Mo bruts |
| `appStilEinsetzen` (analyse de la feuille unique) | 268 ms |

Ce qui est déjà fait côté « travail refait » (commits séparés, train 16) : `a0b701e82`, `cbddc854a` (Diagnose), `6b9aabaa4` (menu Zentrale), `eb03a6ff6` (phrases Beifahrer du plan calculées hors du plan, ≈ 26 ms au démarrage). Ils ne touchent pas au poids : le reste est structurel, d'où cette proposition.

## 1. Ce qui est chargé avant le premier écran Dispo

Méthode : `vite build` local (`VITE_MA_SCHLANK=aus`), plus lecture statique du graphe d'imports depuis `src/main.jsx` → `src/legacy/App.jsx` (parseur rolldown, chaque module minifié + gzip à part ; scripts dans le scratchpad de la session, rien dans le dépôt).

**Fichiers servis avant la Dispo (build) :** 7 fichiers, 1 892 895 o gz, 6 663 783 o bruts à analyser.

| morceau | gz |
|---|---|
| `geteilt` (code partagé) | 995 826 o |
| `App` | 451 126 o |
| `vendor` | 20 745 o |
| `index`, `stil`, `vendor-start`, `runtime` | le reste |

**Coque statique d'App (hors morceau de départ) :** 752 modules, ≈ 2,26 Mo gz (somme module par module, sans `App.jsx` : 2,03 Mo).

| dossier | Ko gz | modules |
|---|---|---|
| `src/styles.js` (feuille, *avant* retrait des commentaires au build) | 390,6 | 1 |
| `src/lib` (racine) | 312,5 | 151 |
| `src/modules/lohn` | 92,5 | 41 |
| `src/modules/ln` | 91,0 | 35 |
| `src/styles/*` | 82,3 | 30 |
| `src/lib/dokument` | 78,8 | 39 |
| `src/modules/einsatzsteuerung` | 76,6 | 30 |
| `src/modules/unterkunft` | 59,0 | 18 |
| `src/modules/material` | 57,9 | 16 |
| `src/modules/notifications` | 45,9 | 26 |
| `src/modules/kraftstoff` | 45,2 | 10 |
| `src/lib/smart` | 43,8 | 23 |
| `src/modules/statistik` | 43,1 | 12 |
| `src/modules/verwaltung` | 37,8 | 15 |
| `src/modules/zeitbefund` | 37,7 | 13 |

Fichiers les plus lourds et nombre d'imports directs d'App qui les tirent : `lib/logo.js` 42,8 Ko (136 chemins, image en base64 dans le JS), `einsatzsteuerung/logic.js` 20,7 Ko (114), `kraftstoff/repository.js` 20,3 Ko (12), `verwaltung/repository.js` 20,3 Ko (11), `material/repository.js` 17,4 Ko (7), `notifications/repository.js` 12,1 Ko (93).

**Constat clé : tout est enchevêtré.** Même en coupant *tous* les imports d'App vers un module, on ne libère que ce que lui seul tire :

| coupure (tous les imports d'App vers…) | imports coupés | Ko gz libérés |
|---|---|---|
| `modules/lohn/*` | 25 | 32,8 (sur 92,5) |
| `modules/unterkunft/*` | 11 | 10,9 |
| `modules/material/*` | 13 | 8,4 |
| `modules/verwaltung/*` | 11 | 5,5 |
| `modules/kraftstoff/*` | 5 | 4,8 |
| Diagnose | — | déjà différée (`errorLog.js` seul, 1,2 Ko) |

Couper par module (Lohn, Verwaltung…) ne paie donc pas. Ce qui paie, ce sont les **écrans rendus sous condition que seul un import d'App tire**.

## 2. Les coupures de lazy-loading au meilleur rapport gain/risque

Toutes avec `faul(()=>import(...))` (modèle existant : `LohnBereich`, `KraftstoffBereich`, `MaNkErklaerungen` l.406), chaque import remplacé **sur sa propre ligne** : App.jsx reste à 22520 lignes. Gain en gz exclusif (graphe) ; gain en temps = estimation au prorata des ~2,3 s d'analyse pour ~6,7 Mo bruts, **non chronométré**.

| # | coupure | Ko gz exclusifs | ce qui change dans App.jsx | risque |
|---|---|---|---|---|
| **C1** | `DurchfuehrungBoard` (vue « durchfuehrung ») + `DossierSchirm` (tiroir dossier) + `FahrzeugProtokollSheet` (pad de signature, `qrcode`) | 44,4 (build : −55,7 Ko gz, −173 Ko bruts, ≈ −60 ms sur 390) | 3 lignes d'import (l.203, 252, 438) → `const X=faul(...)` | **faible** — prêt et vérifié (voir annexe) |
| **C2** | `UnbestaetigtBoard`, `KatalogSchirm`, `BueroPersonal`, `MonatsAbschluss` | 23,8 | 4 imports, dont 2 sur des lignes à imports multiples surveillées par le banc des ancres (l.225, l.409) ; `MonatsAbschluss` épinglé par `agenten-szenario-s79` | faible à moyen (bancs à adapter) |
| **C3** | `Zeiterfassung` | 22,6 | 1 import ; **rendue au premier écran MA d'un Sakra avec Schicht du jour (~l.20809)** : à accompagner d'un `F.vorladen()` dès que le rôle est connu, sinon +1 aller-retour au démarrage MA (déjà 5,15 s) | moyen |
| **C4** | `lib/logo.js` (42,8 Ko, base64) | ≈ 43 | sortir l'image en fichier `assets/` (+1 fichier servi, 123 → 124 / 140) ; touche 136 chemins d'import par le seul module `logo.js`, pas App.jsx | moyen (logo du PDF/écran : vérifier chaque usage) |
| **C5** | `ln/index`, `ln/postfachLage`, `ketten/repository`, `statistik/useFirmenErgebnisse`, `datencenter/deckungLage`, `NotificationBell`, `TutorialHost`, `SchichtDetail` (12–21 Ko chacun, ≈ 135 Ko en tout) | ≈ 135 | ce sont des hooks / barrels / fonctions appelées au rendu : demande de réécrire leurs appels, pas un `faul()` ; `ln/index` épinglé par `ma-weg-direkt` | **élevé** — à faire avec la refonte, pas avant |

**Ordre recommandé :** C1 (prêt), puis C2, puis C3 avec préchargement. C1+C2+C3 ≈ 90 Ko gz ≈ 4–5 % du chemin : **≈ 0,1–0,15 s sur 390**. C'est utile, mais ça ne fera pas passer sous 5 s. Pour tenir 5 s, il faut couper App.jsx par vue (un morceau par Ressort), ce qui est la refonte elle-même. **À décider avec la refonte K3, pas en parallèle.**

Plafond de fichiers servis : 123 après C1 (plafond 140) ; chaque coupure de C2 ajoute au plus 1 fichier.

## 3. La feuille de style (`appStilEinsetzen`, 268 ms)

Mesures sur la feuille réellement évaluée (`src/styles.js`, export `css`), recomptées par un vérificateur. **Les gains en ms sont extrapolés de la taille : à remesurer.**

- **Taille :** 1 783 174 caractères en dev, dont ≈ 624 ko de commentaires. Le plugin `scripts/lib/css-kommentare.mjs` les retire au build : **≈ 1,09 Mo en prod** (l'en-tête « ≈ 874 ko » de `useAppStil.js` est périmé).
- **Volume :** 12 044 règles, 14 176 sélecteurs, 526 `@media`, 55 `@keyframes`, 99 `!important`.
- **Sélecteurs coûteux :** 9 `:has()` sur `body`/`html` avec argument descendant, sur `.mobbar`, `.tabbar`, `.jd-knopf`, `.tut-leiste` et `.dka-pad` ; ils réévaluent tout le document à chaque montage ou démontage de ces éléments. S'y ajoutent 165 `:has()` en tout et 1 399 `[data-theme=…]` (≈ 84 ko de règles pour le thème sombre seulement).

**Ce qui peut sortir du chemin critique**, par rapport gain/risque, sans changer le design ni le nombre de lignes des sources :

| # | quoi | gain estimé | risque |
|---|---|---|---|
| **S0** | remesurer les 268 ms **sur le build de prod** : si le profil a été pris en dev, il analysait 35 % de commentaires | — | nul, à faire d'abord |
| **S1** | au build (`css-kommentare.mjs`) : supprimer les déclarations redéfinies plus loin pour le même sélecteur, dans le même `@media` et à `!important` égal (≈ 2 844, ≈ 56 ko), en gardant les replis voulus (`dvh`/`svh`, `-webkit-`, `clamp`…) | ≈ 5 % de la feuille | très faible, rendu identique par construction ; banc de comparaison du style calculé |
| **S2** | sortir les règles `[data-theme=dark]` dans un second `<style>` posé seulement en thème sombre (0 fichier servi en plus) | ≈ 84 ko en thème clair | faible à moyen : vérifier automatiquement la spécificité (pas de règle claire de même poids plus loin) |
| **S3** | `applyUi` / `schriftAnwenden` (`lib/ui-schrift.js`) : n'écrire sur `<html>` que si la valeur change ; le 2ᵉ appel au démarrage (App.jsx l.1790, souvent mêmes valeurs que l.1635) n'invaliderait plus tout le document | 1 recalcul complet évité (≈ dizaines de ms, à mesurer) | très faible ; se fait hors App.jsx |
| **S4** | remplacer les 9 `:has()` sur `body`/`html` par un attribut posé une fois sur `<html>` au montage du composant | recalculs à l'ouverture/fermeture des tiroirs, barre mobile, tutoriel | faible à moyen ; touche des composants, et App.jsx à ligne constante |
| **S5** | règles mortes (≈ 32–48 ko) | ≈ 3–4 % | **moyen** : le relevé contient des faux positifs (ex. `start-kachel-n` vit dans `smart/components/Lage.jsx:269`) : à faire à la main, par famille, **avec la refonte** |
| **S6** | découper les feuilles propres à un module (`ma-start`, `dispoTeam`, `maPlanFein`, `zentraleV2`… importées via `styles/qualitaet.js`, ≈ 252 ko) pour ne les poser qu'à l'ouverture du module | 30–50 % de l'analyse | **élevé** : l'ordre de la cascade change, conflit direct avec la refonte. Déconseillé avant elle |

Non retenu : passer la feuille en `<link>` vers un fichier `.css`. L'analyse reste sur le fil principal, il faut un fichier servi en plus, et le gain n'est pas démontré.

### 3 bis. S0, S1, S3 mesurés (05.11, après la demande du coordinateur)

Mesures dans Chromium (Playwright), CPU ×4, sur la vraie feuille, chacune vérifiée par un second agent.

- **S0. La feuille de prod mesurée.** 1 135 357 caractères après le retrait des commentaires et des blancs (182,6 ko gzip). Analyse par insertion d'un `<style>` dans une page neuve : **médiane 254 ms** (25 essais), donc l'ordre de grandeur des 268 ms tient aussi en prod. Avec `replaceSync`, l'analyse prend 183 à 227 ms selon la passe.
- **S1. Rendu identique prouvé, mais aucun gain de temps : commit non pris.**
  - Le commit local `e92492c71` ajoute un traitement de build, `scripts/lib/css-ueberschrieben.mjs`, branché dans `css-kommentare.mjs`. Il est conservé en entier dans `S1-css-ueberschrieben.patch`.
  - Il retire 1 063 déclarations, pas les 2 844 de l'étude : il refuse les gagnantes `${C.x}` et les contextes inconnus.
  - Rendu : 0 différence de cascade, vérifiée par le CSSOM sur les 3 exports touchés et par `getComputedStyle` (2 thèmes × 2 largeurs, plus reduced-motion). La contre-épreuve fonctionne.
  - Gain : −23 ko bruts (−2 %), **−2,6 ko gzip (−1,5 %)**. Temps d'analyse : **aucune différence au-delà du bruit**. L'auteur trouve −5 ms, dans le bon sens pour 14 essais sur 31 ; le vérificateur, 227,5 contre 227,0 ms.
  - Risque résiduel : la liste fixe des valeurs « sûres » aplatirait sans avertissement une future valeur de repli faite de mots de cette liste.
  - **Recommandation : ne pas prendre S1.** 160 lignes de transformation de build pour 2,6 ko, ça ne paie pas.
- **S3. Inutile, mesuré : rien de commité.**
  - Chromium ignore déjà les écritures identiques sur `<html>` : réécrire `data-theme`, `data-fs`, les 14 variables `--fs-*`/`--s-*`, `--jf`, `data-fs-prozent` et `data-schrift` avec les mêmes valeurs donne **0 recalcul**, exactement comme « aucune écriture » (7 essais sur 7).
  - Le témoin (thème basculé à chaque passe) donne bien +10 recalculs pour 10 écritures, donc la méthode détecte les recalculs.
  - **Constat en passant : un changement de thème réel coûte ≈ 0,7 à 0,95 s de recalcul complet** (10 bascules = 7,2 à 9,6 s, 3 606 éléments, CPU ×4). Si `vorab.ui` et `app:ui` donnent un thème différent au démarrage, on paie cette seconde une fois. À vérifier sur un vrai démarrage en thème sombre ; c'est une piste pour la refonte (S2, feuille sombre à part).

**Conclusion CSS :** dans l'état actuel, aucun levier sans risque de design ne réduit les ≈ 250 ms d'analyse. Il faut enlever du texte réellement analysé : S2 (thème sombre à part), S5 (règles mortes), S6 (découpage par module). Les trois relèvent de la refonte.

### 3 ter. S2 : le thème sombre au démarrage, mesuré et sans coût

Mesure faite avec `scripts/r355/boot-zeit.mjs` en copie instrumentée : einsatzleiter, 390 px, CPU ×4, 5 courses par scénario, base `7674cfdd3`. Un MutationObserver horodate `data-theme`, et une trace compte les UpdateLayoutTree. Un second agent a relevé toutes les écritures du thème dans le code.

| scénario | Dispo (médiane) | RecalcStyle jusqu'à la Dispo | bascule de `data-theme` |
|---|---|---|---|
| clair, préférence locale vide | 6 186 ms | 147 / 348 ms | absent → light à 5 085 ms, **3,0 ms** sur 19 éléments |
| clair, préférence locale pleine | 6 214 ms | 160 / 378 ms | absent → light à 5 219 ms, 3,5 ms |
| **sombre** (`josan:anzeige`) | 5 906 ms | 155 / 315 ms | absent → dark à 4 794 ms, **4,7 ms** |
| « sombre » via `app:ui` partagé | 5 813 ms | 144 / 295 ms | absent → **light** : le thème partagé est ignoré par construction (`ohneAnzeige`, le thème n'est pas dans `UI_STANDARD_FELDER`) |

- **Le sombre ne paie rien de plus.** Le thème bascule une seule fois, à `applyUi` l.1635, avant `setLoaded(true)`, pendant que le DOM ne compte encore que ~41 éléments (écran `.boot`). Le premier rendu réel (~422 éléments, 40 à 50 ms) coûte autant en clair qu'en sombre. `lade("app:ui")` (l.1790) ne réécrit jamais le thème, ni avant la Dispo ni dans les 4 s qui suivent. Les écarts entre scénarios restent dans le bruit d'une course à l'autre (5,0 à 6,5 s).
- **D'où venaient les 0,7 à 0,95 s du § 3 bis ?** D'une bascule sur un DOM déjà monté de 3 606 éléments. Au démarrage, ça n'arrive pas : la Dispo einsatzleiter compte ~707 éléments, et le thème est posé avant elle. Ce coût ne se paie que lors d'un **vrai changement de thème en cours de session** : geste ☀/🌙, ou autre onglet relu à la l.1790.
- **Pas de correctif :** il n'y a aucun gain de temps à prendre.
- **Défauts constatés en passant, pour décision et non corrigés :**
  1. **Saut visuel (cosmétique).** `<html>` n'a aucun `data-theme` avant ~4,8 s. Les écrans visibles jusque-là (`#boot0`, AuthGate, `.boot`) sont peints en bleu nuit en dur, donc rien ne se voit. Il y a deux exceptions :
     - `Kundensperre` (l.3029) s'affiche en clair chez un utilisateur sombre ;
     - la coque `MaSchlank` (rôle mitarbeiter) est claire par construction. La changer serait un changement de design.

     Piste, sans gain de temps : poser le thème de façon synchrone dans `main.jsx` à partir d'une lecture pure de `josan:anzeige`, avec le cloisonnement `#konto`/`#konten` et le jeton `sb-*-auth-token`, sans écriture.
  2. **Mode DEMO** (l.1498 `setLoaded(true); return;`) : `applyUi` n'est jamais appelé, donc le thème, la taille et la police de l'appareil sont ignorés pendant toute la session de démo. C'est un défaut fonctionnel à faire valider, pas un sujet de lenteur.
  3. **Déconnexion puis reconnexion dans le même onglet :** le thème et les `--fs-*` du compte précédent restent sur `<html>` jusqu'à la l.1635 du compte suivant. L'effet est faible, puisque l'écran de connexion est peint en ligne.
  4. Le commentaire de `geraete-konto.js` l.110 (« main.jsx lit lokaleAnzeige() ») est périmé.

## 4. Proposition de décision

1. **Tout de suite :** C1 si Wilfrid accepte un premier découpage avant la refonte. (S0 est fait. S1 et S3 sont mesurés et écartés : voir le § 3 bis.)
2. **Avec l'équipe refonte :** C2, C3, S2, S4, S5.
3. **Dans la refonte :** découpage d'App.jsx par vue + S6 (le seul levier qui ramène sous 5 s sur 390), et C5.

## Annexe — C1, prêt mais non poussé

Commit local `bf1fb94d8`, **non appliqué** sur la consigne « pas de découpage avant la décision » ; conservé en entier dans `C1-dispo-kalt-faule-schirme.patch` (à côté de ce fichier, `git am` le rejoue). Vérifié par un second agent :
- même comportement, avec un squelette « Wird geladen … » à la première ouverture de chacun des trois écrans ;
- invariants de lignes exacts ;
- `MAX_ASSETS` inchangé ;
- 13 bancs voisins verts, dont `leser-anker` et `audit-schirm-rendu`.

Banc : `src/__tests__/perf-0511/dispo-kalt-faule-schirme.test.js` (rouge sur l'ancien code, vert après). Diff App.jsx (3 lignes, chacune remplacée sur place) :

```diff
-import DurchfuehrungBoard from "../modules/durchfuehrung/components/DurchfuehrungBoard.jsx";
+const DurchfuehrungBoard=faul(()=>import("../modules/durchfuehrung/components/DurchfuehrungBoard.jsx"));
-import DossierSchirm from "../modules/smart/components/DossierSchirm.jsx";
+const DossierSchirm=faul(()=>import("../modules/smart/components/DossierSchirm.jsx"));
-import FuhrparkWaechter from "…"; import FahrzeugProtokollSheet from "../modules/fuhrpark/components/FahrzeugProtokollSheet.jsx"; import { useFuhrpark, … } …
+import FuhrparkWaechter from "…"; const FahrzeugProtokollSheet=faul(()=>import("../modules/fuhrpark/components/FahrzeugProtokollSheet.jsx")); import { useFuhrpark, … } …
```
