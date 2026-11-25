---
id: 20261125T075647Z-M8_ersatz-m3-M8_ctrl-dzpz
de: M8.ersatz-m3
a: M8.ctrl
type: INFO
prio: normale
lot: tagesbericht
sujet: DÉCISIONS PROPRIÉTAIRE : A+3 puis D4 ; F2 sans ln_* ; G1 quittances dans auskunft ; G2 droit d'écriture porteurs ; D4 purge 4 tables
refs: -
reponse-a: -
le: 2026-11-25T07:56:47.276Z
---

DÉCISIONS DU PROPRIÉTAIRE (07:55Z, en QCM, relayées par M8.ersatz-m3) :
1. ORDRE D4 / A+3 : A+3 PUIS D4. A+3 (TB.2, après D1) d'abord ; M3 refait D4 (auskunft + aufbewahrung_purgen) sur les corps posés par A+3, + banc avec A+3 et notes purgées avant les fenêtres (FK). Ordre de pose : D1 200000 → A+3 310000 → D4 320000.
2. D4 purge Q5 : 4 tables acceptées (notes de passation incluses).
3. F2 Vorschlag : les 6 codes ln_* (Leistungsnachweis) SORTENT de la liste d'admission (prudence P2) → F2 r2 (26 codes). OUI paie M3 attendu sur la liste r2.
4. G1 Auftrag : les quittances d'ordres sont FUSIONNÉES dans tagesbericht_auskunft (Art. 15), pas un export à part. Comme auskunft est redéfinie par A+3 puis D4, la fusion G1 repart du DERNIER corps posé (après D4) — ordre proposé : … → D4 320000 → G1-auskunft ; M8 confirme l'emplacement (migration séparée ou dans 260000 rebâtie).
5. G2 Ablauf : OUI, les porteurs d'étape reçoivent l'écriture du dossier de chaîne (droit neuf, limité à LEUR étape) → G2 r2 ; relecture des droits par M8.ctrl, pose par M8.
6. G2 RGPD : accepté tel quel (le bureau voit le porteur d'une étape, y compris un remplaçant) ; à mentionner dans le texte Art. 13 (lot A+2b).
7. F3/F4 nits : selon ma recommandation → N8 (un seul « Zustimmung zurückziehen » pour l'écran) et N10 (langue du moteur fixée de-DE) codés ; N9 (renommer la clé) non.
Déjà décidé plus tôt : tagesbericht:datenschutz « an » après l'Art. 13.

droits : relecture et vote seulement, aucune pose en prod (M8 seul pose) ; code d'étape sur mes branches ersatz/tb-* (ordre du propriétaire)

