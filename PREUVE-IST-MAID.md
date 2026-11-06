# PREUVE-IST-MAID — relecture adverse LAUF 4, lot okt (06.11.2026)

Têtes relues (après `git fetch origin --prune`) :

| Lot | Tête | Base | patch-id --stable annoncé | mesuré |
|---|---|---|---|---|
| A coord/ist-maid | 674b44a8f | 0da52d588 | fe03f4e9b8d0 | fe03f4e9b8d0 ✔ |
| B coord/ist-maid-r7 | 2014e9bf2 | a0420205c | e7850f2de56a | e7850f2de56a ✔ |

Copies identiques A↔B (sha256, 12 car.) : r7IstMaId.js 2f138bd45311, istMaId.js 53eec88be642, r7-comptage SQL b9f2f31b36c8.

## Bancs
- A, tête : 4 fichiers, 27/27 verts. Base 0da52d588 + bancs de la tête : 6 rouges / 12 (2 fichiers ne s'importent pas : module absent).
- B, tête : 10/10 verts. Base a0420205c + banc : rouge (outil absent).

## Mutants du relecteur
A (13 posés, 12 applicables) : 12/12 tués — garde `A[k]===v` retirée ; maId de gemeldet au lieu de l'effectif ;
appelant avant cellule ; fiche_doppelt, eintrag_name, fiche_name retirés (tués aussi par ①②④, pas seulement par le sha) ;
r7Anwenden écrase un maId existant ; App.jsx enveloppe après frischerWert ; saatIst sans maId ; kastenNachPlan sans maId ;
SQL sans fiche_doppelt ; istKarteMitMaId écrase un maId existant.
B (12) : 10/12 tués. Survivants :
- mB2 `akteurArg` remplacé par une lecture brute : survit (akteurPruefen refuse plus tard, mais après lecture ; le banc ② ne vérifie ni le message ni l'absence de requête).
- mB11 contrôle de version de la relecture neutralisé : survit (seul le contrôle par case est éprouvé).

## Contre-exemples du relecteur (banc jetable, non commité)
- P1 substitution après saisie : case écrite avec gemeldet Bert → maId id-b ; abgerechnet Carl/id-c posé ensuite ;
  une modification via setIst garde id-b (`istKarteMitMaId` saute toute case qui a déjà un maId). Le serveur
  (`kvs_ist_person`) préfère le maId de la case à la cellule → l'heure reste à Bert.
- P2 useDemo (App.jsx:2974-2993) : `setData(nd)` puis `setIst(S.ist)` dans la même fermeture → `zbWochen()` lit
  l'ancien `data` ; la case de démo `w1.tag_0_0_0` (semaine courante, sans maId) reçoit le maId de la personne
  réelle de l'ancienne planification à la même cellule.
- P3 JS vs SQL : cellule "Anna\t" / abgerechnet "\t" / NBSP — r7Plan : 3 sûres ; requête SQL : 0 sûre
  (2 fiche_name_weicht_ab, 1 zelle_ohne_maid). `clean` = trim() Unicode, SQL = btrim(' ') seulement.

## Portes et invariants (les deux têtes)
- `liens.mjs --plan --controle` rc 0 ; `refus-motif-leer.mjs` rc 0.
- ESLint sur les fichiers du lot : 0. ESLint sur tout le dépôt : 8 erreurs, toutes hors du lot (préexistantes).
- `vite build` rc 0. App.jsx 22520, roles.js 1901, styles.js 21440.
- merge-tree --write-tree : A et B × {0da52d588, 78c7a3e0d, coord/droits-fuites} sans conflit ; A×B sans conflit.
- B : aucun DELETE/TRUNCATE/DROP, aucune paie ; REPARATUR_FREIGEGEBEN = false (_rahmen.mjs:23).

Aucune connexion prod/staging ; aucune donnée personnelle (noms inventés).
