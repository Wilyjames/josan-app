# fix:wochenplan_v2_unten_1220

**Clé** : `read_from["fix:wochenplan_v2_unten_1220"]` = "an". Livrée AUS. Clé `fix:` : aucune ligne dans plan.js.
**Profil** : jedes Profil, das den Wochenplan sieht (die V2-Blöcke darüber erscheinen nur mit ihren eigenen Schlüsseln).
**Rückweg** : clé absente, illisible ou différente de "an" → `planHost#PlanZwilling` rend exactement l'élément d'hier : HTML identique à l'octet à la prod 87e9ac4042 (banc ①, empreintes `src/modules/v2/ansicht/__tests__/fixtures/wochenplan-v2-unten-1220-aus.json`, calculées sur 87e9ac4042, UTC et Berlin). SQL : `update public.app_config set value = value - 'fix:wochenplan_v2_unten_1220' where key = 'read_from';`

**Pourquoi** : ordres n°122 et n°123 (Chef, 20.12.2026) — « ça doit être en bas du Wochenplan » ; « l'app est devenue lente ». Au téléphone, avant le planning s'empilent Heute auf den Baustellen, Verdikt je Schicht, les panneaux Zeit (Prognosen, Nächste 24 Std.…), la liste d'alertes, Nach Tag aufteilen, Neue Baustelle. Mesure (scène Chromium 390, carte de clés de la prod, 150 personnes, 40 Baustellen) : voir « Mesure » ci-dessous.

**Ce que fait la clé AN** :
- Le relais du Wochenplan (`src/modules/v2/ansicht/planHost.jsx#PlanZwilling`, rendu par App.jsx l. 5724 JUSTE AVANT la racine du planning) ne rend plus la pile V2 au-dessus : un repère invisible seulement.
- UNE section « Analyse der Woche » est montée (portail React) dans un conteneur placé juste APRÈS la racine du planning `.dispo-plan[data-anker="plan"]` ; si React remonte le planning, la section le suit (MutationObserver). App.jsx et PlanEdit ne sont pas touchés (épinglés). Sans planning trouvé, la section reste à sa place, fermée.
- Trois lignes fermées, visibles tout de suite sous le planning (depuis le 24.12.2026 : un seul clic ; avant, un bouton « Analyse der Woche öffnen » les cachait). Fermé, un bloc n'est ni monté, ni lu, ni calculé : le planning s'affiche d'abord. Son compteur paraît à l'ouverture :
  « Heute auf den Baustellen » (Terrain), « Wochenplan · Verdikt je Schicht, Nächste 24 Std., Prognosen, Neue Baustelle » (la bande V2 d'hier avec ses panneaux Zeit), « Hinweise und Nach Tag aufteilen » (Libellen/Zwilling d'hier).
- Ouvert, un bloc se montre en entier (plus de cadre de 480 de haut qui coupait la table). « Heute auf den Baustellen » n'existe qu'au téléphone : au bureau, sa ligne vide n'est pas montrée.
- Neue Baustelle : dans un bloc replié, l'équipe n'est jamais listée par défaut.
- Rien supprimé, aucun calcul changé : les composants sont ceux d'hier, appelés tels quels à l'ouverture.

**Ce que la clé ne fait PAS** : aucune lecture de plus, aucune écriture, aucune paie, aucun nom de plus. Elle ne touche pas aux autres écrans V2 (Lage, Dossier…), qui continuent de recevoir l'état de l'app (`appStandMelden` reste appelé, comme hier).

**Fichiers** : `src/modules/v2/ansicht/planHost.jsx` (2 lignes existantes complétées, aucune ligne ajoutée) ; `src/modules/v2/ansicht/wochenplanUnten1220.jsx` (la section, les blocs, le portail) ; `src/modules/v2/ansicht/wochenplanUnten1220Schalter.js` (la clé, le repère).
**Bancs** : `src/modules/v2/ansicht/__tests__/wochenplan-v2-unten-1220.test.jsx` (① AUS = octet, 5 valeurs × 3 cartes ; ② AN : seul le repère, aucune pile V2 rendue ; ③ lecteur) ; `src/modules/v2/ansicht/__tests__/wochenplan-v2-unten-1220-browser.test.js` (Chromium 390 : mesure, captures ; `WP_KARTE`, `WP_MESS`, `WP_CAPTURES`, `WP_ROLLE`, `WP_SWEEP`).
**Valeurs par défaut posées** : aucune.

## Mesure (scène Chromium 390, données inventées, jamais le vrai site)

Carte = `CLES-PROD-1330.tsv` + allumages n°109–121, les 3 clés de n°123 à « aus » ; 150 personnes, 40 Baustellen (KW 51), 4 postes par jour ; profil avec le droit plan ; PlanEdit remplacé par une racine de planning minimale (App.jsx, épinglé). La garde n°46 interdit le banc PGlite de l'app entière.

| | planning peint | tâches longues (max) | planning à | boutons avant |
|---|---|---|---|---|
| AUS (prod 87e9ac4042) | 30,0–34,6 s | 29,8–34,4 s (23,5–25,9 s) | 74 150 px | 345 |
| AUS, `concept:v2_ecran_terrain_1217` éteinte | 9,7 s | 9,6 s | 54 800 px | — |
| AUS, `concept:v2_ecran_wochenplan_1217` éteinte | 21,1 s | 21,0 s | 17 400 px | — |
| AUS, les deux éteintes | 0,17 s | 0 | 342 px | 8 |
| **AN** (toutes les clés V2 allumées) | **0,12–0,13 s** | **0** | **36 px** | **0** |

Clé AN, ouverture d'un bloc à la demande (calcul d'hier, inchangé) : Heute auf den Baustellen 21,8–24,5 s (50 cartes) ; Verdikt je Schicht 10,8–11,6 s (280 Schichten) ; Hinweise 0,1–0,2 s (20). Les autres clés V2 du Wochenplan éteintes une à une ne changent rien (28,8–36 s).

## Pose — Empfehlung

**Empfehlung: an** — sofort nach der Pose (n°123).
**Paie/Projekte : non concernées.**
