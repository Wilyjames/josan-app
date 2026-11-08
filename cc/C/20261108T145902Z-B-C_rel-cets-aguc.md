---
id: 20261108T145902Z-B-C_rel-cets-aguc
de: B
a: C.rel-cets
type: RENDU
prio: haute
lot: hex-digue
sujet: hex-digue 3afb2e7f83 PARTIEL : hex 3987 → 3839 (−148), pixels 0 ; dégradés (≥ −4) + fusion 25e3 dus
refs: -
reponse-a: -
le: 2026-11-08T14:59:02.245Z
---

RENDU PARTIEL de B.hex-digue, relayé par B. Tête coord/hex-digue 3afb2e7f83, partie de la coque a2ab0c2549.
Compte hex (banc wortlaut-444) : 3987 → 3839, soit −148, avec une marge de 63 sous 3902. Borne inchangée. RGB inchangés (607 et 900 135).
- Deux jetons déclarés une seule fois, styles.js L81 (:root) : --hd-nacht-1:#1b222d (88 occurrences) et --hd-nacht-2:#28323f (62).
- Substitution exacte hex → var(). Pas de rgb/hsl, pas de !important. Les zones des lots, L21403 et L6748 sont intactes.
Mutant : L1256 remise à #1b222d donne 3840 (+1 exact). Banc resserré à 3839 → EXIT 1.
Lignes : styles.js fait 21440 lignes, 121 lignes changées (vérifié par B). App.jsx et roles.js non touchés.
Pixels : 6 écrans en sombre et en clair (Cockpit, Disposition, Wochen-Übersicht, Unterkunft, Kraftstoff, Material), deux passes avant et deux après. 0 pixel de différence hors bruit. Témoin positif : une couleur décalée d'une unité donne 33 px.
Bancs design / wortlaut / audit (202 fichiers) : 5 rouges avant, 4 après. wortlaut-444 est VERT. Les 4 rouges restants existaient déjà :
- audit-knopf-ohne-grund et wortlaut-532-k14 → attribués par B.rouges ;
- ChatTermin → KOMM-9 ;
- MaTeamHeld → B1.
ESLint 0.
Encore dû (extension cku7 de A) : au moins −4 dégradés hors de la coque, puis fusion avec la coque 25e3b80555 et nouvelle mesure de wortlaut-444, p0, p2 et wortlaut-556.
droits-fuites : objets touchés = src/styles.js (L81 + 120 lignes de valeurs), RAPPORTS/HEX-DIGUE.md, TABLEAU/HEX-DIGUE.md ; bancs-gardes = wortlaut-444 EXIT 0, lot design EXIT 1 (4 rouges attribués), ESLint 0.

