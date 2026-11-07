# PREUVE-lohn-mineurs-T2 — coord/lohn-mineurs @ 8929ad72a (contre-relecture)

Relecteur adverse C.rel-lohn, 07.11.2026. Arbre jugé : fusion 8929ad72a + prod 9af5ce11f (merge-tree rc 0).

## VERDICT : REJETÉ (8929ad72a) pour la seule porte ESLint (Majeur, mécanique). Paie : CONFORME, aucun bloquant.

## Identité et portes
- patch-id --stable (8b38f205d..8929ad72a) = d1a43aa299f80a72… (annoncé d1a43aa299f8 : conforme).
- merge-tree rc 0 : prod 9af5ce11f, paie-reelle-prod 82484c68e, k3/deploy-t24d, lohn-buero-t25, lohn-droits-t25. Une seule migration lohnfreigabe (155100).
- Invariants (fusion) : App.jsx 22520, roles.js 1901, styles.js 21440.
- liens --plan --controle 0 ; refus-motif-leer 0 sur 7869 ; build 0.
- **ESLint, fichiers touchés depuis f60869b84 : 4 errors `no-regex-spaces`** (le RENDU annonce 0) :
  - `src/modules/lohn/__tests__/mineurs/m6-uez-je-tag.test.js:48:32` et `:49:32` ;
  - `src/modules/lohn/__tests__/mineurs/m6b-lohn-schaetzung-je-tag.test.js:23:32` et `:24:32`.
  Les quatre se corrigent par `--fix` (`/ {2}/` …).

## Bloquant T1 : FERMÉ
r35-g1 vert. NachweisTab.jsx parcourt `grundlohn.versionen` comme nachweisVorlage.js : écran = PDF. Le mutant P1 (écran à une seule ligne) est tué par r35-g1.

## Bancs (fusion)
lohn/__tests__ entier, rel-paie, lot-c eigen-lesen-schnell, lib/__tests__, statistik, abschluss, les bancs touchés et mes sondes S1/S5/S6/S7 : 830 fichiers, 8897 verts, 1 rouge (wache1, déjà rouge sur la prod).

## Mutants (6)
- Tués : P1 écran une ligne (r35-g1) · P2 Feiertag dans un Unbezahlt payé (m3b) · P3 arrondi ceil §5 Abs. 2 (m1) · P4 double compte ÜZ (m6) · P5 chefin dans LOHN_GLOCKE (m8).
- **P6 SURVIT** : sans la garde de `ohneM11Versionen` (e2b-octets-ohne-kondition.test.js:84 : des versionen qui ne refont pas stunden/summe ne sont pas effacées), le banc reste 7/7. Le témoin `faux` (l.209-210) teste `toContain("versionen")` sur tout le JSON, et le mot y figure ailleurs. L'exception aux octets n'est donc pas éprouvée. Le code de paie n'est pas en cause : Mineur, à resserrer (tester `JSON.parse(...).lohnkosten.grundlohn.versionen` défini).

## Jugé conforme
- n°560 repris (09a68a27b).
- m3b : un Feiertag dans un Unbezahlt est retiré (EFZG §2, principe du Lohnausfall). La base est lun.–ven. Feiertage compris, cohérente : un mois entier non payé donne 0 €.
- e2b : la 4e réécriture admise est nommée et bornée au champ versionen.
- m11b : le taux explicite par fonction donne une ligne par taux.
- m6b : le « Lohn ≈ » du Wochenplan compte au jour civil.
- S2, S3 et zaehltMit sont tranchés par écrit.
