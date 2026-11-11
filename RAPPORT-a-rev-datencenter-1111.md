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

## Reprise M1.r30a (11.11, 04:45Z → arrêt de sauvegarde 09:00Z)
- Tête reprise a34ed32b80 ; `git merge origin/coord/train-ecrans-5` @ac82d59cc9 (propre, aucun conflit) → 4c0c089f3.
- Bancs rejoués sur la tête fusionnée (TZ=Europe/Berlin) : `npx vitest run src/modules/datencenter src/__tests__/rev-datencenter-1111 src/__tests__/mod-datencenter-1111 src/modules/dokumentation/__tests__/buecher.test.js` → 74 fichiers / 600 tests, EXIT=0 (buecher vert par 78a8e01ea3 du train). `npx eslint src/modules/datencenter src/__tests__/rev-datencenter-1111` → EXIT=0.
- Banc ENTIER : lancé, NON TERMINÉ (tué à la limite de temps du fond, aucun verdict) → à rejouer par tranches (`--shard=i/6`). Le « 2243/2244 » d'avant n'est donc PAS reconfirmé sur 4c0c089f3.
- Revue CSS 390/820/1440 (Playwright local) : temps jusqu'à l'écran 552 / 464 / 414 ms ; aucun défilement en largeur de la page aux trois tailles ; une faute tablette H7 (styles.js → A.u-styles), banc rouge écrit, FAUTE PAS ENCORE ENVOYÉE sur le bus.
- Aucune ligne de src/modules/datencenter modifiée dans cette reprise ; aucune migration.
- §7 : les 33 commits de la branche antérieurs à cette reprise (f8c20fd82 … a34ed32b8) portent une ligne « Co-Authored-By » avec un nom de modèle ; laissés tels quels (aucune réécriture, aucun force-push). Les commits de la reprise n'en portent pas.

## POINT D'ARRÊT (09:00Z, ordre de sauvegarde du chef — relève)
1. Rejouer le banc entier par tranches sur la tête, puis RENDU wagon r30a (pas encore envoyé ; devant/derrière et merge-tree à recalculer sur la tête de train du moment).
2. Envoyer la FAUTE H7 à A.u-styles (texte prêt dans HORS-PERIMETRE.md, banc dans fautes/).
3. Fautes reçues sur le bus, NON traitées, NON acquittées :
   - 20261111T035050Z-M1_r15a-M1_r30a-jzvr · FAUTE P026-3 (DatencenterPlan.jsx:9, 20, 32 ; planSchritt.js:56) « Nicht umkehrbar. », responsable non nommé
   - 20261111T040421Z-A_q-f22b-M1_r30a-f6rf · FAUTE F22b eslint bancs datencenter : 1 erreur (eslint du module et de rev-datencenter-1111 = 0 ici ; à vérifier sur mod-datencenter-1111 et __tests__ du module)
   - 20261111T040720Z-M2_p-gf-c-M1_r30a-l5qf · FAUTE PR-gf-c-13 « Dokument bearbeiten » renvoie la catégorie non touchée et écrase le reclassement d'un collègue (collision deux utilisateurs)
   - 20261111T084927Z-M1_r16a-M1_r30a-r60l · FAUTE P040-06 « Zugeordnet von » au Papierkorb (probablement = P030-4, déjà corrigée 7761429599 : à vérifier puis ack)
   - INFO M2.v04 (P020-F13), M2.v12 (P056-2), M2.v06 (P030-4) : corrections hors du hash vert 992228966b → leurs bancs sont verts sur 4c0c089f3 (périmètre ci-dessus) ; à acquitter avec le wagon de tête.
4. Reste de la méthode non fait : serveur (RLS, index, N+1), lenteur avant/après chiffrée, collisions temps réel/hors ligne au-delà de A2/A4.
