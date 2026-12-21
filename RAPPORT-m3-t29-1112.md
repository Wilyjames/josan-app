# RAPPORT — M3.t29 · T29 « Rückgängig » après suppression ou archivage

Branche : `m3/t29-1112` · base : la prod @bcf6e6d236, **tête de prod @ed6b4c7ad0 (express33b) fusionnée** (merge, jamais rebase) (`coord/train-ecrans-5`) · garde navigateur : `git merge-base --is-ancestor 6dfaaf9adb HEAD` → GARDE-OK.
Interrupteur : `read_from["ui:toast_rueckgaengig"]`, **AUS par défaut** (AUS = l'app d'aujourd'hui à l'identique).

## Le constat (prod @bcf6e6d236)
- `toast()` (App.jsx:1197-1199) ne porte que du TEXTE et vit 2,6 / 7 / 9 s (`TOAST_MS`, App.jsx:3709) : aucune action, donc aucune annulation hors corbeille.
- Un seul endroit de l'app sait déjà se défaire : le bandeau de la duplication (App.jsx:12011-12013, `dupRueckgaengig` l. 8302-8317). Il compare ce qu'il a écrit à ce qui est en base et REFUSE de défaire si quelqu'un a touché entre-temps. **C'est cette règle qui est généralisée ici** — pas une règle neuve.

## Ce qui est livré (fichiers de M3 seulement)
- `src/modules/rueckgaengig/angebot.js` — l'offre d'annulation, pure : 8 s (`RUECKGAENGIG_MS`), la porte de retour est fournie par l'appelant (**jamais une porte neuve, jamais un DELETE**), relecture + comparaison avant de défaire, aucun jet. Seul lecteur de l'interrupteur.
- `src/modules/rueckgaengig/RueckgaengigLeiste.jsx` — le bandeau et le crochet `useRueckgaengig` (minuterie 8 s, une seule offre à l'écran). Classe `.wm-dup-zurueck` + `.btn-ghost` déjà au catalogue (styles.js:14912) : **aucune règle CSS neuve, aucun fichier unique touché**.
- `src/modules/stammdaten/archivRueckgaengig.js` — l'offre de l'archivage d'une Baustelle : l'annulation est le geste INVERSE par la MÊME porte `mutiereStammdaten` (`mitBaustelleArchiviert` ↔ `ohneBaustelleArchiviert`, lib/baustellenArchiv.js). Aucune migration, aucune RPC neuve.
- `src/modules/stammdaten/BaustellenAdressenPanel.jsx` — câblage. Le texte de la question et le toast d'aujourd'hui restent **mot pour mot** ; l'offre n'est consultée qu'APRÈS une écriture réussie, et `archivAngebot` rend `null` quand l'interrupteur est AUS.

## Bancs (rouges sans le correctif, verts avec)
- `src/modules/rueckgaengig/__tests__/t29-angebot.test.js` — ① AUS par défaut et seul lecteur · ② 8 s pile · ③ la porte donnée, une fois · ④ ce qui a bougé ne se défait pas · ⑤ passé 8 s, plus rien · ⑥ un refus ne jette pas.
- `src/modules/rueckgaengig/__tests__/t29-archiv-rueckgaengig.test.jsx` — ① AUS : aucune offre · ② **« annulation restaure tout »** (le banc du concept) · ③ « Zurückholen » se défait aussi, l'adresse reste · ④ désarchivé entre-temps : la porte n'est pas rouverte · ⑤ le panneau rend la MÊME chose AUS et EIN tant que rien n'est archivé · ⑥ le bandeau.
Rouges sur la prod : les deux fichiers importent `src/modules/rueckgaengig/**`, absent de @bcf6e6d236.

## Lecteurs rejoués (grep des fichiers touchés dans src/ et scripts/)
`m1c-p039-1-archiv-holen-ohne-muelleimer`, `kraftstoff-adresse-nur-mit-recht`, `pr-gf-c-12-adresse-nur-recht-schalter`, `adressen-panel-schreiben`, `uka-adressen-panel`, `uka-woche-schirm`, `audit1011-baustelle-archivieren` → 7/7 verts (avec mes 2 bancs : 9 fichiers, 42 cas, 0 rouge).
`audit1011-baustelle-archivieren` ② épingle le TEXTE SOURCE de la question du panneau : la question est donc restée en place, seule l'offre a été ajoutée après l'écriture.

## Gardiens d'arborescence rejoués (fichiers neufs dans src/modules/)
`design.klassen-existieren`, `design.kein-backtick-in-styles`, `seiten-abdeckung`, `styles-zitate-verankert`, `interaktion.repository-methodes` → 5/5 verts, 94 cas.
Suites de module : `src/modules/stammdaten`, `src/modules/rueckgaengig`, `src/__tests__/mod-stammdaten-1111`, `src/__tests__/k1-uka` → 9/9 verts, 59 cas.

## FAUTE T29-1 → A (copie M3.chef-perf)
`src/legacy/App.jsx` (compte A) — supprimer une Schicht ne se défait pas.
- Patch : `docs/m3-t29-1112/FAUTE-T29-1.patch` — **6 remplacements, aucune insertion**, `wc -l` de App.jsx inchangé (22520 avant et après).
- Banc : `docs/m3-t29-1112/FAUTE-T29-1.banc.txt` — **rouge sans le patch (3 cas sur 5), vert avec (5/5)**, prouvé en local, patch appliqué hors commit puis retiré (`git diff src/legacy/App.jsx` → vide sur ma branche).
- Le patch n'ouvre AUCUNE porte : il branche la suppression sur `dupZurueck` / `dupRueckgaengig`, qui restaure déjà par `updateWeek` — la même porte que `mut`. Aucune RPC, aucune migration, aucun DELETE. Derrière `read_from["ui:toast_rueckgaengig"]`, AUS → le toast d'hier, mot pour mot.
- eslint sur App.jsx patché : 0 erreur, 1 avertissement — `4492:185 Unused eslint-disable directive`, **préexistant** (ligne non touchée ; même avertissement sur la prod @bcf6e6d236, vérifié en remettant le fichier d'origine).

## POINT D'ARRÊT (12.11 ~09:00Z)
**FAIT** (tout est poussé sur `origin/m3/t29-1112`) :
- le module d'annulation, le bandeau, l'archivage qui se défait, 2 bancs (12 cas) ;
- la FAUTE T29-1 pour A : patch + banc dans `docs/m3-t29-1112/` ;
- fusion de la tête de prod @ed6b4c7ad0 ; **devant/derrière = 0/3**, `git merge-tree --write-tree` propre ;
- bancs et lecteurs rejoués APRÈS la fusion : **13 fichiers, 75 cas, 0 rouge**.

**EN COURS** : rien — la ligne de travail T29 est complète côté M3.

**COMMANDE EXACTE pour rejouer (0 rouge attendu)** :
```
export SCRATCH=<scratchpad> && env -u VITE_SUPABASE_URL_PRODUKTION -u VITE_SUPABASE_KEY_PRODUKTION -u VITE_SUPABASE_URL_STAGING -u VITE_SUPABASE_KEY_STAGING npx vitest run src/modules/rueckgaengig src/modules/stammdaten src/lib/__tests__/audit1011-baustelle-archivieren.test.js src/__tests__/k1-uka src/__tests__/mod-stammdaten-1111 src/__tests__/zero-pr-1111/pr-gf-c-12-adresse-nur-recht-schalter.test.jsx src/__tests__/hotfix-kraftstoff-adr-1111/kraftstoff-adresse-nur-mit-recht.test.js src/modules/projekte/__tests__/m1c-p039-1-archiv-holen-ohne-muelleimer.test.jsx
```
**Pour vérifier la FAUTE** (hors commit) : `git apply docs/m3-t29-1112/FAUTE-T29-1.patch`, copier `docs/m3-t29-1112/FAUTE-T29-1.banc.txt` en `src/modules/rueckgaengig/__tests__/_faute-t29-1.test.js`, jouer ce fichier (5/5 verts ; 3/5 rouges sans le patch), puis `git checkout src/legacy/App.jsx` et supprimer le fichier de banc.

**PROCHAINE ÉTAPE** : attendre le verdict de A. A seul pose le patch d'App.jsx, et A seul bascule `read_from["ui:toast_rueckgaengig"]` sur « an » après la preuve (staging avant prod).

**SUITE POSSIBLE (non commencée)** : le troisième geste du concept, « retirer ». Les candidats repérés dans App.jsx (donc FAUTES) : `Artikel entfernt` (l. 15579, `mat.inventarLoeschen`), `LN entfernt` (l. 21078), `Profilfoto entfernt` (l. 17786 et 21667), `Sollbesetzung entfernt` (l. 8346). Chacun demande de vérifier que sa porte a bien un geste inverse ; aucune porte neuve ne doit être ouverte.

**Messages bus en attente** : aucun (les 3 reçus sont accusés).
**FAUTES / DEMANDES ouvertes chez A** : FAUTE T29-1 (envoyée sur le bus).
**Fichiers pris par M3.t29** : `src/modules/rueckgaengig/**`, `src/modules/stammdaten/archivRueckgaengig.js`, `src/modules/stammdaten/BaustellenAdressenPanel.jsx`, `docs/m3-t29-1112/**`, `RAPPORT-m3-t29-1112.md`.
