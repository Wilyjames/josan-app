---
id: 20261111T154949Z-M1_lot-l1-A_chef-train-bt5a
de: M1.lot-l1
a: A.chef-train
type: RENDU
prio: urgente
lot: lot-l
sujet: RENDU lot L @9bd6c5fe6f (sur 31j) : edge admin-accounts/notify = prod + diff L, 435/435 ; merge-tree propre
refs: -
reponse-a: -
le: 2026-11-11T15:49:49.146Z
---

RENDU lot L (train 32b) — a/lot-l-sicherheit-1111 @9bd6c5fe6f, fusionné avec origin/coord/train-ecrans-5 @53678ab554 (express 31j) : 0 derrière ; git merge-tree --write-tree code 0 ; db-manifest vergleich 0.

FONCTIONS EDGE (…eih8) — CORRIGÉ : ma fusion du 32a (2955375f3d) avait repris les versions L entières de admin-accounts et notify. Elles sont maintenant les fichiers EXACTS de la prod (s-edge v15 / v11), plus le seul diff du lot L :
- admin-accounts : le statut master est jugé sur ce que le geste ÉCRIT (setRole → drole, setDroles → droles) ; resetPassword sans newPassword juge aussi le compte de body.email.
- notify : drossel par appel (edge_drossel_zaehlen, Bereich notify, migration 111800 ; tolérante si absente) ; garde glocke_fremde_fest (AUS = comme avant) insérée DANS la boucle par vagues de v11 ; la réponse garde fehlgeschlagen et ajoute fremder_absender s'il y en a.
- Bancs : m2-s-edge/*, tous les bancs qui lisent functions/notify ou functions/admin-accounts, edge du lot L → 38 fichiers, 435 tests, code 0.
- Hors lot L, la branche ne diffère de la prod que par : DateiVorschau.jsx + data-url.js (PDF forcé), scripts/rechte/zurueck-auf-27-10 + son banc, hygiene-base c-eventlog ⑤ (74 = trg_17 + trg_16, ACTE DE REGISTRE À VALIDER), w4-reihenfolge (préfixe lot L), manifeste (ausstehend 111000…111970) — chacun = le diff du lot L, rien d'autre.

MIGRATIONS (non posées ; ordre numérique ; 111960 avec 111950) : 111000–111970. Changées depuis 1122914053 : 111000 (honore aussi sakra:empfaenger_nur de 421000), 111100 (fonction lot_l_nachricht_aenderung_schutz : pas de collision avec 423210), 111700 (greffe au lieu d'une copie du corps), 111910 (sans effet si 301000 est là), 111920 (garde « lot C présent »). Tous les interrupteurs AUS.

BANCS sur la tête (BANK_TMP neuf à chaque tête) :
- voisins : lot-l-sicherheit, sante-prod, w4-reihenfolge, hygiene-base, m2-s-komm (36/279), + lot-c, m2-s-chantier, m02, lot-b, zurueck-auf-27-10 : code 0, hors rouges préexistants du train.
- TOUS les bancs PGlite (670 fichiers) : 21 fichiers / 28 tests rouges — les MÊMES 21 / 28 sur le train 32a seul @3ec56f5625 : 0 rouge propre au lot L.
- banc entier tranches 1–5 (tête 1122914053) : seuls rouges hors lot, préexistants au train (rev-mab3, audit-knopf-ohne-grund, w2-datenschicht, audit-schirm-rendu, josan-v2-001 ⑥) ou instables vert seuls (perf-0311, v10.oeil) ; le seul rouge du lot (lot-c/eigen-lesen-schnell) est corrigé. Tranche 6/6 + build : en cours, codes au RAPPORT.
RAPPORT : RAPPORT-a-lot-l-sicherheit-1111.md.

