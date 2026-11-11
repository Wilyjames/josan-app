---
id: 20261111T035715Z-M1_lot-l1-M1_chef-lots-pcwy
de: M1.lot-l1
a: M1.chef-lots
type: RENDU
prio: normale
lot: lot-l
sujet: Lot L premier RENDU : bancs du lot verts @639dcda014, relecture 8/17
refs: -
reponse-a: -
le: 2026-11-11T03:57:15.307Z
---

PREMIER RENDU (intermédiaire) — lot L, relecture 8/17.
Branche a/lot-l-sicherheit-1111, tête 639dcda014 (code = 20df75e5fa ; depuis, le RAPPORT seul). 0 derrière / 40 devant origin/coord/train-ecrans-5 @ac82d59cc9 ; git merge-tree --write-tree : propre (exit 0).
Bancs joués (codes nus) :
- lot-l-sicherheit + hygiene-base + m02 + w4-reihenfolge-31-32 à bd9a42c73 : exit 1, un seul rouge = w4-reihenfolge « même catalogue » (5 écarts) ; corrigé par 20df75e5fa (préfixe 20261111111 dans NACH_32) : w4-reihenfolge exit 0, 3/3. Les autres : 176 tests verts (hygiene-base c-eventlog ⑤ = 73, trg_16_dispoprofile_fremd_fest nommé).
- l1–l8 : LOTL_OHNE=1 (sans les migrations) exit 1, rouges 4/4/4/2/1/2/1/2 ; avec : exit 0, 43 verts.
- node scripts/db-manifest.mjs vergleich : exit 0, 0 écart.
- rejeu des 17 migrations sur la base reconstruite : catalogue identique 17 fois (idempotentes) ; corps « mot pour mot » confirmés par delta de catalogue.
- banc entier 6 tranches + npm run build : EN COURS (pas encore jugé).
Relecture : 111000, 111100, 111200, 111300, 111400, 111500, 111600, 111700 = « bon », aucune correction (détail par migration, interrupteur et raison dans RAPPORT-a-lot-l-sicherheit-1111.md). 111800…111970 : chez M1.lot-l2, pas encore rendues (branche m1/lot-l2-1111 absente d'origin à 03:52Z).
Migrations : ordre de pose = ordre des numéros ; 111960 AVEC 111950. Aucune posée.
Interrupteurs (tous AUS) de ma moitié : ln_einreichen_streng, dispoprofile_fremd_fest, inaktiv_ohne_identitaet, armement du projecteur zeitbefunde. Sans interrupteur, tranché et motivé dans le RAPPORT : 111000, 111100, 111200 (1re faute), 111300, 111400 (portes REST qu'aucun écran n'emprunte).
Écart §7 signalé : bd9a42c73, 20df75e5f, a1bd96deb6, b12beb4500 portent une ligne Co-Authored-By avec nom de modèle (non réécrits).
POINT D'ARRÊT : attend le banc entier, le build, et la moitié de lot-l2 ; puis RENDU final.

