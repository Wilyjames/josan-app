# RAPPORT — a/rev-datencenter-1111 (revue 10, datencenter)

Audit fusionné : a/mod-datencenter-1111 @0a71dd393e — 9 commits, tous BON (n°4 complété par R2, banc ④ réécrit aussi strict).

## Corrigé (banc de comportement chacun, src/__tests__/rev-datencenter-1111/)
- R4 1b49ac4ebb · R5 1bc248fdc6 · R6 (rev 3) · R1 TRANCHÉ 91b1a38345 · R2 TRANCHÉ 1845ce4025 · R3 : décision n°13 de Wilfrid, INCHANGÉ (rien de caché)
- 066-F1 (rev 5) · 066-F1 bis (rev 6) · 066-F2 db03b913fe
- P086-2 6b6826077b · P086-1 part datencenter 11b5610b5d (part App.jsx → lot C, voir HORS-PERIMETRE H5)
- P056-2 996824a32a (le voile suit la catégorie SOURCE ; ferme aussi une fuite : Lohnabrechnung reclassée « Sonstiges » vue du Material)
- P030-4 7761429599 · P020-F13 3d2796291b + 3439eab82e
- Audit propre : A1 76b66a1277 (échéance « 05.10.2026 ») · A2 e613d98dfe (double tap Speichern) · A3 909fbd9772 · A4 113883d209 (hors ligne) · A5 4b2877a96c
- Bancs existants réécrits aussi stricts : mod ④ lohnexport, r33-regards-tragen-den-schleier, szenario.16-gleichzeitig ⑤.

## Bancs
Dernière série : datencenter + mod/rev-1111 + bugs947/l08 + szenario.16 → 766/766 verts ; eslint 0 ; build 133 fichiers.
Passe large finale (80 lecteurs) interrompue par l'arrêt ; la précédente : seuls rouges = les deux bancs réécrits depuis + H4 (déjà rouge sur la base).
Invariants App.jsx/styles.js/roles.js intacts ; aucune migration.

## Reste (hors périmètre, détail dans src/__tests__/rev-datencenter-1111/HORS-PERIMETRE.md)
H1 lib/pflichten/deckung.js:676 · H2 lib/dates.js:471 berlinDatum · H3 formulaire Verwaltung sans fichier · H4 buecher.test.js (horloge) · H5 App.jsx part P086-1 ·
H6 (non encore écrit) lib/dokument/leser.js:257 : passer `quellKategorie: dok.quellKategorie` dans l'entrée (aujourd'hui contourné dans la vue par `dz.quellKategorien`).
