# LANGSAM-C1 (F42, compte 2) — écrans du compte 1 de la pose m, en connexion lente

Écrit le 19.12.2026 par la fenêtre C2-LANGSAM-C1.
- Branche : `reprise/c2-langsam-c1-1219`, créée depuis `origin/reprise/pose-1218-m` (cea0b203ea).
- Outil : celui de F17 (`src/__tests__/c2-langsam-1219/_langsam.js`), recopié tel quel depuis `origin/reprise/c2-langsam-1219`, et étendu dans `src/__tests__/c2-langsam-c1-1219/_langsamC1.js`.

## Déjà là (non refait)
- L'outil F17 : profil Fast 3G (562,5 ms, 180 000 o/s), CPU ×4, 390 × 844 en tactile, blocage de tout hôte réel. Je l'ai repris sans le modifier.
- Le banc F17 (écrans MA et V2 de la pose l, zone du pouce) : je ne l'ai pas relancé.
- Ce que F17 a déjà signalé n'est pas recompté ici, seulement rappelé :
  - la feuille globale `src/styles.js` pèse environ 730 Ko gzip ;
  - le morceau `geteilt` fait environ 38 s de préchargement.

## Ajouté
- `_langsamC1.js` reprend l'outil F17 et y ajoute plusieurs choses.
  - **L'écran est assemblé avec ses morceaux paresseux**, en ESM découpé comme Vite. Les morceaux statiques sont annoncés en `modulepreload`, comme Vite en production. Les `import()` deviennent donc de vraies requêtes, comptées au premier affichage et pendant les gestes.
  - **Le temps jusqu'à interactif** : c'est la fin de la dernière tâche longue de plus de 50 ms, suivie de 2 s sans tâche longue.
  - **La durée de chaque geste principal**, du clic jusqu'à l'état attendu, deux images comprises.
  - **Les doublons** : requêtes en double, et appels de données en double (même nom, mêmes arguments).
- `szenen.js` : les 9 scènes. Ce sont les VRAIS composants de la pose m, avec leurs clés AN dans la scène et des données inventées, sans aucun serveur réel. Les scènes Planspiel et Pupitre reprennent les scènes navigateur existantes du compte 1, qui ne sont pas modifiées.
- `langsam-c1-1219-chromium.test.js` : le banc. Il exige :
  - un assemblage réussi ;
  - un affichage ;
  - chaque geste mène au bon état ;
  - zéro requête hors du serveur local ;
  - zéro erreur de page ;
  - des plafonds anti-régression larges : 60 s pour l'affichage, 30 s par geste.
  Rapport brut : `LANGSAM_BERICHT=<fichier.json>`.

## Conditions
- Réseau Fast 3G et CPU ×4, sur un téléphone 390 × 844 en tactile.
- Deux cas sont mesurés :
  - **Froid** (premier lancement, cache vide) : la feuille globale (environ 730 Ko gzip) et le code de l'écran passent tous les deux par le réseau lent.
  - **App ouverte** : la feuille est déjà là, et seul le code de l'écran passe par le réseau lent. Les gestes sont mesurés dans ce cas-là, toujours sous frein.
- Données inventées, servies par localhost seulement.
- « JS » = octets gzip transférés pour l'écran, React compris. C'est une **borne haute** : dans l'app, React et les modules communs sont souvent déjà chargés.

## Mesures (UTC ; Europe/Berlin entre parenthèses quand l'écart dépasse 5 %)

| Écran | Froid : 1er affichage (FCP) | Froid : interactif | App ouverte : affiché | App ouverte : interactif | JS de l'écran (gzip, fichiers) | Tâches longues (froid) | Gestes principaux (app ouverte, sous frein) | Doublons |
|---|---|---|---|---|---|---|---|---|
| Lage voll | 8 496 ms | 8 479 ms | 6 471 ms | 6 471 ms | 424 Ko, 50 | 3, 435 ms (4, 718) | Einsatz wählen → volet : 126 ms | 0 |
| Dossier | 7 104 ms | 7 098 ms | 2 891 ms | 2 891 ms | 213 Ko, 17 | 4, 475 ms | Verdikte öffnen 117 ms ; Warum? 55 ms (93) | 0 |
| Warum (sur la Lage) | 8 600 ms | 8 600 ms | 6 539 ms | 6 539 ms | 456 Ko, 50 | 3, 369 ms (658) | Verdikte öffnen 121 ms (193) ; Warum? 79 ms (124) ; Bedingung 45 ms (63) | 0 |
| **Ausführung** | **19 612 ms** | 19 651 ms | **17 290 ms** | 17 290 ms (18 383) | **1 242 Ko, 151** | 2, 393 ms | Ja, ausführen 102 ms (152) | 0 au montage* |
| Krise | 7 528 ms | 7 524 ms | 3 300 ms (3 515) | 3 300 ms | 223 Ko, 16 | 4, **836 ms** (1 000) | Storno 193 ms (241) ; Kosten 63 ms ; Weiter 43 ms (72) ; Belastungsprobe 163 ms (210) | 0 |
| **Steuerpult + Probe**** | **24 052 ms** | 23 729 ms | **20 832 ms** | 20 832 ms (21 960) | **1 697 Ko, 188** | 2, 505 ms (804) | Reiter → Pult 416 ms ; Netz auf Maximum 309 ms ; Grund + Probe 136 ms (190) | 0 |
| **Planspiel innen** | 10 560 ms | 10 233 ms | 7 984 ms | 7 984 ms | 627 Ko, 62 | 2, 358 ms | **Reiter → Stadt : 17 800 ms (19 045), +1 009 Ko** ; Baustelle öffnen (innen) : **2 982 ms** pour 19 Ko | 0 |
| TERRAIN MA | 7 736 ms | 7 725 ms | 5 763 ms | 5 763 ms | 349 Ko, 47 | 2, 338 ms | Meldung aufklappen 115 ms | 0 |
| TERRAIN Leitung | 8 748 ms | 8 741 ms | 6 592 ms | 6 592 ms | 456 Ko, 50 | 4, 550 ms | (aucun geste propre) | 0 |

\* Ausführung : `zwilling_entscheidungen_lesen` et `…_messungen_lesen` sont lus deux fois. Une fois au montage, une fois juste après « Ja, ausführen » (`V2Ausfuehrung.jsx:81`, `tun` → `lesen()`). C'est voulu (on relit après le geste), ce n'est pas un doublon.

\** La scène du Steuerpult (`pupitre/__tests__/browser/pupitre.jsx`) importe `Pupitre` en statique. Dans l'app, ce code arrive au clic sur le Reiter (`PlanspielTor.jsx:157`). Les 1,7 Mo comptés à l'affichage seraient donc, dans l'app, payés au premier « Reiter Planspiel ».

Lecture rapide :
- **Interactif ≈ affiché partout.** Aucune tâche longue après l'affichage : le rendu est fait avant la première image utile.
- **Tous les gestes « locaux » restent sous 0,5 s**, même sous CPU ×4.
- **La lenteur vient du poids chargé**, pas du calcul. À 180 000 o/s, 100 Ko gzip coûtent environ 0,6 s.
- **Aucune requête en double.** Avec `modulepreload`, aucune cascade au premier affichage. Sans `modulepreload`, l'écart est inférieur à 1 s.

**Re-mesure sur la tête suivante de pose m** (`99486d59bc`, qui a fusionné `InnenAnsicht.jsx`, `v2/ansicht/stil.js` et `anschluss/sicht.js`) : 9/9 verts en UTC et en Berlin. Tous les écarts restent sous 6 %. Par exemple :
- Lage voll : 6 529 ms app ouverte ;
- Ausführung : 17 341 ms app ouverte ;
- Steuerpult : 23 816 ms au premier affichage froid ;
- Reiter → Stadt : 16 804 ms en UTC, 16 892 ms à Berlin ;
- Baustelle öffnen : 2 895 ms.
La tête `d25b2dccd9` n'a changé que des tailles de police (`_spezial.js`, CSS) : elle est fusionnée sans nouvelle mesure, car elle ne change ni le poids ni le calcul.

## Les 3 pires
1. **Planspiel, Reiter → Stadt : 17,8 s** (19,0 s à Berlin), dont 1 009 Ko de JS chargés au clic.
2. **Steuerpult : 24,1 s au premier affichage froid**, et 20,8 s app ouverte, pour 1 697 Ko de JS (dans l'app, payés au clic sur le Reiter).
3. **Ausführung : 19,6 s au premier affichage froid**, et 17,3 s app ouverte, pour 1 242 Ko de JS et 151 fichiers, alors que l'écran est une simple liste.

## Causes probables (fichier:ligne)
- **C1. Planspiel, la ville au clic.**
  - `src/modules/planspiel1215/host/PlanspielTor.jsx:17` et `:51` : `import("./planspiel.gen.js")`. Le fichier fait 3,9 Mo brut, soit 589 Ko gzip. Il n'est demandé qu'au clic, puis analysé sous CPU ×4.
  - Ensuite vient une **cascade de 3 étapes**, en série :
    1. `genLaden()` (`PlanspielTor.jsx:51`) ;
    2. puis `appDatenLaden` → `datenLaden()` → `import("./spaet.js")` (`PlanspielTor.jsx:29`, 71 Ko gzip) ;
    3. puis `appDaten.jsx:65` → `import("../lesen/fiche.js")`, qui tire `fiche.gen.json` (1,5 Mo brut, 144 Ko gzip).
  - Chaque étape ajoute un aller-retour de 562 ms et son téléchargement.
- **C2. Planspiel, l'intérieur d'une Baustelle : 3 s pour 19 Ko.** Les morceaux arrivent l'un après l'autre, et chaque étape ajoute un aller-retour de 562 ms :
  1. `InnenAnsicht` ;
  2. puis le lecteur du domaine, `host/innen.js:64` (`lesen/innen/baustelle.js`) ;
  3. puis la vue, `host/innenAnsichten.js:9` (`lesen/innen/ansicht/baustelle.jsx`).
  - `_spezial.js` est importé en statique par `ansicht/baustelle.jsx:7`. Vite le précharge avec la vue (`__vitePreload`), alors que l'outil ne le fait pas pour les morceaux paresseux. Cette étape-là est donc une borne haute, d'environ 0,6 s.
- **C3. Planspiel, porte chargée même clé AUS.**
  - `host/innen.js:18` importe en statique `lesen/innen/zuordnung.gen.json` (245 Ko brut).
  - `host/innen.js:27` → `lesen/innen/_innen.js` → `lesen/katalog1217.js` et `ablaeufeV2_1216.gen.json` (703 Ko + 1 331 Ko brut).
  - Le chemin passe par `host/appDaten.jsx:20` : il est statique depuis `PlanspielTor.jsx`.
  - Résultat : environ 280 Ko gzip dans le morceau de la porte, **même clé `planspiel:innen_ansicht_1218` AUS**. Le moteur ne sert que clé AN (`appDaten.jsx:123`).
- **C4. Ausführung, 1,2 Mo pour une liste.**
  - `src/modules/v2/ansicht/ausfuehrung/V2Ausfuehrung.jsx:19` importe en statique `lib/vernetzung/ausfuehren.js`.
  - La chaîne continue : → `ereignis.js:18-23` (`ereignisse.gen.js`, `luecken.gen.js`, `lauf.js`) → `wirkung/index.js` → les 7 domaines de Wirkung → `modules/dokumentation/repository.js`, etc.
  - Tout cela sert seulement aux boutons « Ja / Einspruch / Rückgängig » (`ECHTE_DIENSTE`, `V2Ausfuehrung.jsx:41-48`), jamais à l'affichage.
  - Le commentaire `ausfuehren.js:14` (« aucun import dynamique ») vise le moteur, pas l'écran.
- **C5. Steuerpult.**
  - `planspiel1215/host/pupitre/Pupitre.jsx` tire `lesen/pupitre.gen.json` (386 Ko brut) et `lib/vernetzung/ketten.gen.js` (106 Ko).
  - Le morceau `ausfuehren` (160 Ko gzip) vient de la même chaîne que C4, et `ablaeufeV2_1216.gen.json` (140 Ko gzip) vient de C3.
- **C6. Lage voll, Warum et TERRAIN Leitung (≈ 450 Ko).**
  - `src/modules/v2/ansicht/lage/V2LageVoll.jsx:12` et `src/modules/v2/ansicht/V2LageKopf.jsx:12` importent `zwillingRegler/leitstandPremium/modell.js` (`leitstandRechnen`).
  - Ce module tire `zwillingRegler/q1Konzept/katalogAuszug.js` (75 Ko brut) et `leitstand/*`.
  - Par `kettePremium/wahrheit.js` → `projekte/logic.js` → … → `verwaltung/logic.js`, il tire aussi un morceau partagé qui **contient du code de modules de la paie**. Chemin relevé par l'outil de construction, fichiers de paie NON ouverts. Le morceau `logic-*` pèse 55,6 Ko gzip.
  - Rien n'est affiché de la paie. Mais le garde `src/modules/v2/__tests__/keine-paie.test.js:11` ne contrôle que les `.js`, pas les `.jsx` : cette chaîne lui échappe.
  - Dans l'app, l'hôte Leitstand charge déjà `leitstandPremium/modell.js`, donc le surcoût réel de la Lage y est plus faible. Le chiffre ci-dessus est une borne haute.
- **C7. Krise.** C'est l'écran V2 qui a le plus de tâches longues au montage : 836 à 1 000 ms en 4 tâches. Mais il reste interactif dès l'affichage (3,3 s app ouverte). Ce n'est pas prioritaire.

## Propositions, classées par gain
Aucune n'est corrigée ici : chacune touche un fichier du compte 1 (zone interdite §3 ou écran de la pose m), et non un fichier voisin c2. **Ce sont des PROPOSITIONS.**

| # | Proposition | Fichiers | Gain estimé (Fast 3G + CPU ×4) |
|---|---|---|---|
| P1 | Précharger `planspiel.gen.js` au repos (`requestIdleCallback`), dès que l'onglet Mein Zwilling est affiché, clé AN seulement. Lancer `spaet.js` et `lesen/fiche.js` **en même temps** que `genLaden()` (`Promise.all`) au lieu d'après. | `PlanspielTor.jsx:17,29,51`, `appDaten.jsx:65` | Reiter → Stadt : **17,8 s → environ 2 à 4 s** quand le préchargement a eu lieu ; sinon environ −1,5 s (deux allers-retours de moins) |
| P2 | Ausführung : charger `lib/vernetzung/ausfuehren.js` et `gesten.js` **au premier geste** (`import()` dans `ECHTE_DIENSTE.ja/nein/rueckgaengig`), et non en statique. | `V2Ausfuehrung.jsx:18-19,41-48` | Affichage : **17,3 s → environ 3 s** (−1 Mo) ; le premier « Ja » prend environ 1 à 2 s de plus, une seule fois |
| P3 | Porte du Planspiel : `innen.js` (et ses JSON générés) chargé par `import()` dans `appDaten.jsx:123`, clé AN seulement. Clé AUS : rien. | `appDaten.jsx:20`, `innen.js:18,27` | Environ **−280 Ko gzip, soit −1,6 s**, pour tous les profils, à l'ouverture de l'onglet |
| P4 | Steuerpult : `pupitre.gen.json` lu à la demande (onglet Motor ouvert) ; `ketten.gen.js` partagé avec la Vernetzung déjà chargée. | `pupitre/Pupitre.jsx`, `lesen/pupitre.js` | Environ −80 Ko gzip, soit −0,5 s au Reiter |
| P5 | Intérieurs : charger `InnenAnsicht`, le lecteur du domaine et la vue **ensemble** (`Promise.all`), dès le clic. | `innenAnsichten.js:9`, `innen.js:64` | Baustelle öffnen : **3,0 s → environ 1,3 à 1,9 s** |
| P6 | Lage voll et LageKopf : recevoir `r` (résultat de `leitstandRechnen`) de l'hôte, qui l'a déjà, au lieu d'importer `leitstandPremium/modell.js`. Ou bien l'importer par `import()`. Étendre `keine-paie.test.js` aux `.jsx` des écrans V2. | `V2LageVoll.jsx:12,145`, `V2LageKopf.jsx:12,21`, `keine-paie.test.js:11` | Hors de l'app : environ −200 Ko gzip, soit −1,2 s. Dans l'app : faible (déjà chargé). **Garde paie complète.** |
| P7 | Krise : mémoriser les calculs du montage (`useMemo` sur les plans), pour passer de 4 tâches longues à 1 ou 2. | `ansicht/krise/*`, `V2Krise.jsx` | Environ −0,3 à −0,5 s de CPU au montage |

## Correctifs sous clé
**Aucun.** Chaque cause est dans un fichier du compte 1 (planspiel1215, lib/vernetzung, écrans v2/ansicht de la pose m). Aucun fichier voisin c2 ne peut changer ces imports.
- La clé `concept:v2_langsam_c1_1219` n'a donc **pas été créée**. Il n'y a pas de fiche, et rien à allumer.
- Le banc ne touche aucun fichier de l'app : clé AUS ou pas, l'app reste identique à l'octet.

## Contrôles
- Banc `src/__tests__/c2-langsam-c1-1219/langsam-c1-1219-chromium.test.js`, lancé seul avec `--maxWorkers=1` : 9/9 verts en UTC et en Europe/Berlin. `grep -E 'failed|skipped|:: *$'` est vide.
- `src/modules/v2/__tests__/keine-paie.test.js` : vert en UTC et en Europe/Berlin.
- Build factice (`VITE_SUPABASE_*` = `https://faux.supabase.co`) : voir le PRÊT (nombre d'assets, 0 hôte réel).
- Aucune migration. Aucun fichier épinglé, aucune zone interdite, aucun fichier de paie modifiés ou ouverts.

## BESOIN COMPTE 1
- P1, P3, P4 et P5 → fenêtres PLANSPIEL : `src/modules/planspiel1215/**`, zone interdite pour moi.
- P2 → V2-RACCORD / B : l'écran Ausführung, et `lib/vernetzung` en lecture.
- P6 → V2-TERRAIN (Lage voll), et garde `keine-paie` en `.jsx`. Pour ce garde : **à décider vite**, car du code de paie est dans le paquet de la Lage.
