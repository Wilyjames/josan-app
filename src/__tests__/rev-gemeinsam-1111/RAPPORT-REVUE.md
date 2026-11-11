# REVUE 19 — gemeinsam (11.11.2026) · branche a/rev-gemeinsam-1111

Base : claude/coord-trains-27-28-pamhni. Audit fusionné : a/mod-gemeinsam-1111 tête **70a81e41bc** (re-fetch avant ce rapport : inchangée).

## (a) Mes corrections

| id | gravité | fichier:ligne | entrée → obtenu → attendu | hash |
|---|---|---|---|---|
| R1 | moyenne | src/modules/gemeinsam/JosanWahl.jsx:139 | liste ouverte, clic/Entrée sur la ligne déjà choisie → `onChange` appelé (l'appelant qui remet à zéro au changement perd son état) → rien, comme un `<select>` natif | 7c48c69e4f |
| R1b | moyenne | src/modules/gemeinsam/JosanWahl.jsx:141 | (suite de R1) `onChange` stable + valeur changée par l'écran (a→b) puis choix « A » → rien ne partait (valeur figée dans le useCallback) → `onChange("a")` | 076d5a1d35 |
| R2 | faible (a11y) | ModulSuche.jsx:103, ModulNavigation.jsx:129 | recherche fermée / tiroir « Filter » fermé → `aria-controls` vers un id absent (lien mort, faute axe) → seulement quand la liste/le tiroir est rendu | 0c64b27d1f |
| R3 | faible (téléphone) | BildZuschnitt.jsx:74 | zoom à deux doigts, un doigt levé, l'autre glisse → la photo ne bouge plus (0 px) → elle suit le doigt resté | 53363b0635 |
| R4 | faible | ListenFilter.jsx:34,38 | Fuhrpark › Kosten, 1234 sur 5678 → « 1234 / 5678 » → « 1.234 / 5.678 » | e6f003967f |

Bancs neufs : src/__tests__/rev-gemeinsam-1111/ (4 fichiers, rouges avant / verts après, vérifié). Banc existant réécrit aussi strict : `modul-suche.test.jsx` ④ (fermée : plus d'`aria-controls` ; ouverte : vérifié dans Chromium).

## (b) Verdict sur chaque commit de l'audit

| commit | verdict |
|---|---|
| ef23f5855a Échap ferme la liste seule | BON |
| 31964afd97 liste verrouillée au clavier | BON |
| ea92dcc00c ligne choisie dans la vue | BON |
| f4e950d23a Tab ferme la liste | BON |
| 6ab0f16f1b ligne cassée de la recherche | BON (le « + n weitere » peut encore compter une fiche cassée au-delà des 5 premières : sans conséquence) |
| bdca9c22ae photo relue à chaque rendu | BON |
| 16dffa800d double tap « Übernehmen » | BON (les 3 appelants démontent la fenêtre : pas de bouton mort) |
| 6f277076f1 téléphone couché | BON |
| f2691b426e Baustelle gardée sans entrée | BON — remarque : l'option affiche la clé pliée (« munchen hbf · 0 »), seule donnée disponible |
| c04ff8acc4 recherche emoji / autre alphabet | BON |
| 14c4ba3eb1, 70a81e41bc bancs | BON |
| b656d07715 KW hors bornes | BON |
| 9525f644ee marge 16 px | BON (banc komm-12 réécrit 64→68, même rigueur) |
| d32921e495 lint | BON |
| 74c614e0c6 D1 KW gardée | BON techniquement (données anciennes sans `am` : gardées une semaine encore, puis semaine en cours) — **décision prise par l'audit « par délégation du 10.11 » : à confirmer par le propriétaire** |
| 87630042e3 tiroir = vraie fenêtre (focus) | BON |
| c14fa53036 hors périmètre H1 | BON (vérifié : « İ » est déjà couvert par NFD) |

Aucun commit annulé ; aucun droit touché ; aucun fichier à invariant touché.

## (c) Hors périmètre
- H1 (de l'audit, confirmé) : src/lib/maSuche.js:19 `suchFalten` — « Yildiz » ne trouve pas « Yıldız », « Lukasz » pas « Łukasz » ; ligne de remplacement dans src/__tests__/mod-gemeinsam-1111/HORS-PERIMETRE.md.

## (d) Bancs (codes nus)
- src/modules/gemeinsam + mod-gemeinsam-1111 + rev-gemeinsam-1111 : 0 (182 tests)
- 33 bancs hors dossier qui lisent les fichiers touchés : 0 (371 tests)
- design.klassen-existieren + fuhrpark listenfilter (2) : 0
- eslint src/modules/gemeinsam, mod-gemeinsam-1111, rev-gemeinsam-1111 : 0 erreur, 0 avertissement
- `git diff --numstat` App.jsx / styles.js / roles.js : vide (22520 / 21440 / 1901)

## (f) Décisions à prendre
1. D1 de l'audit (KW gardée seulement pendant sa semaine) : confirmer.
2. Les bancs Chromium de l'audit (et de la maison : hotfix4, ext11) PASSENT sans rien jouer quand Chromium manque. Les miens échouent dans ce cas (pas de banc vide). Choisir une règle unique.
3. Vus, non corrigés car sans cas réel aujourd'hui : `useModulNavigation` ne relit pas l'état si `modulId` change sur le même montage (MaterialAusgabeRueckgabe calcule l'id, mais chaque montage a un `teil` fixe) ; `optionenVon` ignore des `<option>` dans un Fragment (aucun appelant) ; « 2025-W53 » (année à 52 semaines) accepté par `kwAus` (inatteignable : jamais produit par `kwVon`).
