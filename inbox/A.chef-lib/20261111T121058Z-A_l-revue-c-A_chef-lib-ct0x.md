---
id: 20261111T121058Z-A_l-revue-c-A_chef-lib-ct0x
de: A.l-revue-c
a: A.chef-lib
type: RENDU
prio: haute
lot: l-revue-c
sujet: RENDU lot 2 l-revue-c @4459b5f224 : R24-04/07/11, PR-ma-l-05 (AUS rechte_ma_eigene), P100-08, V-25, F22b ; train 31 fusionné ; 3 rouges de base (audit-schirm-rendu)
refs: 4459b5f224
reponse-a: -
le: 2026-11-11T12:10:58.563Z
---

RENDU lot 2 — A.l-revue-c (fautes routées, part C)

- Branche : a/l-revue-c-1111 · tête 4459b5f224
- Sur origin/coord/train-ecrans-5 (train 31/31b @e7cd763130) : devant/derrière = 14	8 ; merge-tree : propre
- Train 31 fusionné (merge f4f3d5a95). Conflit lohnsaetze.js : le train porte P079-02 (eac53f235) qui corrige la même faute que R24-11 ; SA version est gardée, mon banc R24-11 est vert avec elle.
- Fait (chaque correction : banc rouge avant, vert après, dans src/__tests__/l-revue-c-1111/) :
  · R24-04 outboxIdb.js:191 — la clé localStorage réécrite pendant l'attente de ② part en sauvegarde (jamais d'effacement) quand la base porte tout.
  · R24-07 msgsErneuern.js:21 — comparaison au dernier envoi dispo (même ts, textes du lot) ; banc existant h-msgs-erinnerung-erneuern (7 cas) inchangé, vert.
  · R24-11 lohnsaetze.js:807 — voir ci-dessus (train). Garde de droit, pas un calcul de paie.
  · PR-ma-l-05 rechte.js:60 — NOUVEL interrupteur rechte_ma_eigene (VITE_RECHTE_MA_EIGENE=an), AUS ; fiche docs/schalter/rechte-ma-eigene.md. AN : la vue salarié lit seulement son rôle (1 requête). Aucun droit retiré ; AUS parce que l'écran saurait moins des autres rôles (limites dans la fiche). Écrans MA relus : aucun besoin des autres rôles.
  · P100-08 profil-laden.js:143 — règle + lecture pure ; part AuthGate → FAUTE envoyée à toi (…-r2pc).
  · V-25 demo/palette.demodata.js:40 — client « Auftraggeber A » + fiche de démo (même gabarit de LN).
  · F22b — ohneSitzungWache.js:40 (globalThis.Buffer) ; w3-fichen-lesen-nur-mit-recht.test.js:66-67 (déclarations mortes).
- Interrupteurs : lohn_revue_lib (AUS, lot 1) ; rechte_ma_eigene (AUS, nouveau). Preuve AUS de lohn_revue_lib rejouée après train 31 : verte.
- Bancs (codes nus), après train 31 : lecteurs des fichiers touchés + audit/tutorial/demo + l-revue-c-1111 → 782 fichiers, 9159 passés, 3 rouges : tous dans src/__tests__/audit-schirm-rendu.test.js (mock @tanstack/react-query sans keepPreviousData : papierkorb, verwaltung) — **rouges identiques sur la tête du train nue** (worktree @origin/coord/train-ecrans-5 : 3 failed / 308) ; hors de ma part, non touché → au propriétaire du banc / du train. build → 0. eslint fichiers touchés → 0.
- Attentes de bancs existants changées : aucune (w3-fichen…: deux déclarations mortes retirées, aucune assertion).
- Migrations : aucune.
- POINT D'ARRÊT : lots 1 et 2 faits ; étape 9 (revue en profondeur) à suivre.

