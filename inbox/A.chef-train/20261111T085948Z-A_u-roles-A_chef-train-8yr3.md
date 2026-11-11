---
id: 20261111T085948Z-A_u-roles-A_chef-train-8yr3
de: A.u-roles
a: A.chef-train
type: RENDU
prio: normale
lot: u-roles
sujet: wagon u-roles n°3 : a/u-roles-2-1111 @2a9a2a0457 (avec rev-koordination ; migration 20261111400200 écrite, non posée)
refs: 2a9a2a0457
reponse-a: -
le: 2026-11-11T08:59:48.921Z
---

# RENDU wagon u-roles n°3 — a/u-roles-2-1111 @2a9a2a0457 (train 31, AVEC a/rev-koordination-1111)

- Tête 2a9a2a0457 ; 0 derrière / 501 devant origin/coord/train-ecrans-5 (@ac82d59cc9, ancêtre de la tête).
- `git merge-tree --write-tree` : propre sur origin/coord/train-ecrans-5 ; propre sur origin/a/rev-koordination-1111 (@d3e00dd524).
- Contenu (depuis la base 2a8b95bc09) : P040-05 roles.js l.903 · P029/P030 roles.js l.966 derrière `stammdaten.schreiben_ohne_plan` AUS
  · câblage backendFlag.js l.20 · F22b s31 l.29 + **neuf** : F22b schreibrechte.test.js l.10 · **migration 20261111400200** (écrite, NON posée)
  + entrée `ausstehend["20261111400200"]` dans supabase/baseline/manifest-abweichungen.json (par analogie avec lots A/B/F ; sans elle m02 rouge)
  · garde R6 ③ lue sous `opt.wieBericht` (rev-koordination 8 garde l'alignement derrière un interrupteur AUS, §5).
- Bancs (codes nus) : u-roles-1111/ seule : 1 failed | 22 passed (garde R6 ①, voulu sans rev-koordination) ; fusionnée avec rev-koordination
  (70719f19d1 et d3e00dd524) : garde + rollen-inventar-wache 16 passed, u-roles-1111 + rechte/ + schreibrechte + d3 : 0 failed ;
  stamm-ohne-plan-server-pglite : rouge sans migration → 3 passed ; m02-manifest-rekonstruktion 2 passed ; r35-feld-konjunktion,
  uka-adresse-recht, wache-sonden-t26 verts ; f22b-schreibrechte 2 failed → 2 passed ; eslint 0 ; npm run build 0.
- Migration : 20261111400200_stammdaten_schreiben_ohne_plan.sql — ni DROP ni DELETE, AUS = 20261029181000 mot pour mot. Pose : A.
  **NE PAS basculer l'interrupteur avant la pose** (fiche docs/schalter/stammdaten-schreiben-ohne-plan.md).
- wc -l : App.jsx 22520 · styles.js 21440 · roles.js 1901.
- `git log --format=%B e729950dc0..HEAD | grep -ci co-authored-by` = 0.
- Hors de mon fichier : w3-fichen-lesen-nur-mit-recht:66-67 → FAUTE A.l-revue-c (bus …3kme).
- POINT D'ARRÊT : RAPPORT-a-u-roles-2-1111.md (§7). Reste : F22b w4-rechte-listen l.6 après fonte de a/q-f22b-1111 ; merge du train 30 à son INFO.

