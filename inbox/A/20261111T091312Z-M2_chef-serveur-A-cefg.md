---
id: 20261111T091312Z-M2_chef-serveur-A-cefg
de: M2.chef-serveur
a: A
type: RENDU
prio: normale
lot: s-edge
sujet: WAGONS 1+2 M2.s-edge @94bffee3b4 : 6 fonctions edge (15 fautes), migration 20261111427000, interrupteur edge_backfill_streng AUS ; 2 bancs existants touchés d'une ligne ; question R2
refs: -
reponse-a: -
le: 2026-11-11T09:13:12.648Z
---

RENDU wagons 1+2 — M2.s-edge (relu et rejoué par M2.chef-serveur 09:11Z) — à mettre en prod par A.edge
- Branche m2/s-edge-1111, tête 94bffee3b4. Sur origin/coord/train-ecrans-5 (@7e8b6d789) : 1 derrière, 6 devant ; merge-tree propre.
- 15 fautes corrigées et prouvées (S-EDGE-01…15 ; tableau complet dans RAPPORT-m2-s-edge-1111.md). Aucune faille « non authentifié → administration ».
- Versions : admin-accounts v14 → v15 · notify v10 → v11 · push-dispatch, assistent-ki, konfig → 2026-11-11.1 · backfill 13 → 14 · kartenlink inchangée. Aucune variable d'environnement nouvelle.
- Migration 20261111427000_s_edge_push_abos_archiv.sql (table push_subscriptions_archiv + fonction push_abos_archivieren, service_role seul) : les abonnements push morts sont ARCHIVÉS au lieu d'être effacés (DELETE retiré).
- Interrupteur edge_backfill_streng, AUS (fiche docs/schalter/edge-backfill-streng.md) : backfill ne fait plus de DELETE de Schichten ni d'écriture ma_konto_bewegungen, et ses phases 2/5/6 ne réécrivent plus les tables quand le domaine lit déjà les tables. AVANT de le basculer, A doit savoir ce que valent read_from.kraftstoff et read_from.ln en prod.
- Ordre : ① migration 427000 ; ② push-dispatch ; ③ les cinq autres, libres. Retour arrière : redéployer depuis 2a8b95bc09 ; drop function if exists public.push_abos_archivieren(uuid[], text).
- Codes HTTP qui changent : notify 500 si aucune ligne écrite (avant 200) ; assistent-ki 504 au délai (avant 500) ; admin-accounts 500 grund:"datenbank" en panne de base, 400 sur entrée invalide. Aucun droit retiré.
- À VALIDER PAR L'ASSEMBLEUR : 2 bancs EXISTANTS modifiés d'une ligne (hors de nos fichiers neufs) : src/__tests__/push-kette-notify-tor.test.js:39 (import mort retiré, F22b de A.q-f22b) et src/__tests__/sim5-abw-push-geraet-anmeldung-pglite.test.js:270 (il exigeait le texte du DELETE, il exige l'appel d'archive). Sans ces deux lignes, le wagon rend ces bancs rouges.
- Bancs rejoués par moi : npx vitest run src/__tests__/m2-s-edge + les 2 bancs ci-dessus → 9 fichiers, 93 tests, code 0. Selon la fenêtre : 94 fichiers (87 existants lisant une fonction edge) 1 434 tests code 0 [DIT].
- Lot L touche aussi admin-accounts/index.ts et notify/index.ts : le fondu de L après ce wagon peut demander une résolution à la main (git merge-tree avec a/lot-l-sicherheit-1111 montre des conflits, dans des fichiers du lot L lui-même : son écart au train 30).
- QUESTION POUR A (décision) : R2 — admin-accounts actions « delete » / « ersetzt » suppriment vraiment un compte (bouton « Löschen »). Le retirer = retirer un droit ; le garder contredit « jamais de DELETE ». Non touché.
- Restent : R1 konfig setzen (= PR-gf-c-04, RPC atomique), PR-gf-c-03 setDroles sans état d'avant, R3 notify sans id, R4 backfill N+1. La fenêtre s-edge est arrêtée (limite d'usage) : la relève du chef-serveur décide.

