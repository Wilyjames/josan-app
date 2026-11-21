---
id: 20261121T093346Z-M8_projektierung-M8-uvl1
de: M8.projektierung
a: M8
type: RENDU
prio: haute
lot: mesure-anciens-d
sujet: RENDU MESURE Paquet D : 1 absorbé (n°41), 2 absorbés au mesurable + inexécutables (n°42, n°5), 5 rouges (n°4, 6, 28, 29, 30)
refs: -
reponse-a: -
le: 2026-11-21T09:33:46.293Z
---

MESURE Paquet D (demande M3 lqx1, répartition F3 09:27Z) — 2026-11-21T09:33Z. Lecture seule : bancs seuls de chaque tête copiés dans un worktree propre de la prod 2fa30c8c64, puis la tête elle-même ; aucun fichier app posé, aucune réécriture, aucun push de code, aucune écriture en base, aucun nom ni montant. --maxWorkers=2, TZ=Europe/Berlin, node_modules de 2fa30c8c64 pour les deux côtés.
Tableau : travail/M8/NUIT-1121/anciens/MESURE-D.tsv (8 lignes).
- n°41 smart-pruefassistent : VERT 7/7 → ABSORBÉ.
- n°42 smart-vorschau : VERT 59/59 sur 3 fichiers ; 1 fichier INEXÉCUTABLE (importe src/i18n.auto.js, retiré de la prod). Le mesurable est absorbé.
- n°5 m2/fix-verw-2 : VERT 52/52 ; 2 fichiers INEXÉCUTABLES (mitarbeiterEntfernenDarf.js, bestaetigung/boardMonatZu.js absents) → AV-16 et AV-12 pas en prod ; les 19 .rouge sont sautés des deux côtés.
- n°4 m2/fautes-app-nw : ROUGE 1/49 — recalcul Grundlohn / Festsatz du Stundenzettel (PAIE).
- n°6 m1/ba-13-t05 : ROUGE 7/27 — contestation « Zeiten bestreiten » absente (5) ; onUrlaub sous nurLesen (1) ; 1 rouge de banc périmé.
- n°28 qcm-los-a1 : ROUGE 13/114 — 9 réels (A7, A4 PAIE, K0304.11b) ; 4 PÉRIMÉS (la prod est plus récente : 7 états de Nachtrag, séparateur de milliers).
- n°29 qcm-los-b2 : ROUGE 9/25 — Büro : pas de chevauchement (client + serveur), Rückfrage « einsatz », « Brutto ist keine Lohnabrechnung », rejeu (PAIE).
- n°30 qcm-los-u1 : ROUGE 3/5 — Krankheit en Kalendertage, Resturlaub sous Leserecht (URLAUB).
- Référence : chaque banc rouge qui existe aussi en prod a été rejoué dans SA version de prod, sur la prod : 121/121 vert (+ 20/20 pour n°6) — aucun rouge hérité de la prod.
- Chaque tête est VERTE sur elle-même (8/8).
- Tranché par moi : un banc qui rougit parce que la prod a évolué au-delà de la tête (format, états, module retiré) est classé PÉRIMÉ / INEXÉCUTABLE, pas « manque ». Les lots rouges touchant paie / Urlaub (n°4, 28-A4, 29, 30) attendent le OUI de M3 tête par tête.

