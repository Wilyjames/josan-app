# MESURE des anciens P1 sur la prod 2fa30c8c64 — demande M3 lqx1 (09:20Z), répartition F3 09:27Z

Règle (M3) : pour chaque tête, rejouer SON banc rouge sur la prod 2fa30c8c64. Vert = ABSORBÉ (M3 le marque) ; rouge = lot neuf plus tard, avec le OUI de M3 tête par tête. AUCUNE réécriture, AUCUN code app posé, AUCUNE écriture en base, aucun nom, aucune donnée de paie dans les sorties.

Méthode (identique pour tous les paquets) :
1. `git fetch origin <branche>` ; base = `git merge-base 2fa30c8c64 <tête>` ; bancs = fichiers de test ajoutés/modifiés `git diff --name-only <base> <tête> -- 'src/**/__tests__/**' 'src/**/*.test.*' 'tests/**'`.
2. Worktree propre sur 2fa30c8c64 ; `git checkout <tête> -- <bancs>` (les bancs SEULS, plus leurs aides de test si besoin, jamais de fichier app) ; `npx vitest run <bancs> --maxWorkers=2`.
3. Le même banc sur la tête elle-même (référence : il doit y être vert).
4. Résultat par tête : VERT sur prod (→ ABSORBÉ) · ROUGE sur prod (n essais rouges / total, une ligne sur ce qui manque) · INEXÉCUTABLE (le banc dépend d'un module ou d'une aide absente de la prod : dire laquelle) · SANS BANC (la tête n'a pas de banc : le dire, lister ses fichiers app).
5. Sortie : `travail/M8/NUIT-1121/anciens/MESURE-<paquet>.tsv` (n, branche@tête, bancs, prod, tête, note), puis RENDU au bus à M8 ; F3 relit et transmet à M3.

## Paquet A — agent M8.lohn
- n°11 `m1/lohn-algo-okt-1111@d549498862` (mesure M3 1/0/3)
- n°15 `a/l-audit-lohn-2-1111@22c04da55e` (mesure M3 0/0/6)
- n°16 `a/l-audit-lohn-3-1111@1128782475` (mesure M3 0/0/2)
- n°19 `a/l-audit-lohn-1111@bdba06a317` (mesure M3 0/0/5)
- n°21 `audit/vorschlag-d16-zuschlag-basis@8811bcbee9` (mesure M3 1/0/4)
- n°33 `fix/r34-lohn-g1@057e346d68` (mesure M3 0/0/1)
- n°34 `fix/r3636-lohnkosten@77bbe3f0c2` (mesure M3 0/0/1)
- n°35 `hotfix-lohn-pruefen@61bf52041b` (mesure M3 1/0/5)

## Paquet B — agent M8.ma
- n°23 `coord/paie-reelle@473e11bdc6` (mesure M3 3/0/7)
- n°24 `coord/preuves-paie-reelle-a@e8230dbc22` (mesure M3 3/0/7)
- n°25 `coord/stat-mineurs@fabec25743` (mesure M3 0/0/2)
- n°26 `coord/zf01-suite@de80c9e587` (mesure M3 0/0/8)
- n°27 `feat/lohn-einstellungen-panel@ebf2bd5bd9` (mesure M3 5/2/16)
- n°38 `m2/t25-monat-zu-1112@38488fad31` (mesure M3 0/1/1)
- n°39 `m2/zero-p098-3-lohn-gruppe-1111@a3f63c7349` (mesure M3 0/0/1)
- n°40 `m3/wip-b5-kuerzung-1113@3e4916fc11` (mesure M3 0/0/2)

## Paquet C — agent M8.material
- n°49 `hotfix-prod-bestaetigung-2@8bfc7b6d70` (mesure M3 0/0/7)
- n°50 `hotfix-prod-bestaetigung-3@7a26c77e20` (mesure M3 0/0/7)
- n°51 `hotfix-prod-bestaetigung-4@ba968e680c` (mesure M3 0/0/7)
- n°52 `hotfix-prod-bestaetigung-5@1ba3621fac` (mesure M3 0/0/7)
- n°53 `hotfix-prod-bestaetigung@ee6b41ebe3` (mesure M3 0/0/2)
- n°31 `fix/k1-urlaub-jahreswechsel@b621430c68` (mesure M3 0/1/6)
- n°36 `m1/a3-app-fix-1113@19d35428ca` (mesure M3 0/0/2)

## Paquet D — agent M8.projektierung
- n°4 `m2/fautes-app-nw-1112@f8b8e63c4b` (mesure M3 4/0/7)
- n°5 `m2/fix-verw-2-1111@bfbfabd15b` (mesure M3 5/3/10)
- n°6 `m1/ba-13-t05-1112@edf999fc08` (mesure M3 0/0/3)
- n°28 `feat/qcm-los-a1@3074351c06` (mesure M3 0/0/7)
- n°29 `feat/qcm-los-b2@ae41f1e894` (mesure M3 0/1/6)
- n°30 `feat/qcm-los-u1@b426bc02b4` (mesure M3 0/0/3)
- n°41 `smart-pruefassistent@ca5d3d8467` (mesure M3 1/0/5)
- n°42 `smart-vorschau@effc95b3be` (mesure M3 4/0/2)

## Lignes 87 et 88 (migrations paie absentes de la prod) — F3 lui-même, SQL lecture seule (structure, aucun nom, aucune donnée)
