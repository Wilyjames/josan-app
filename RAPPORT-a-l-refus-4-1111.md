# RAPPORT — a/l-refus-4-1111 (A.l-refus, lot 4, express)

Faute : 019-F1b. Au renommage d'un Mitarbeiter, la cascade client (`updateWeek`) et le toast de succès partaient AVANT la réponse du serveur.

Branche partie de la prod 32d, coord/train-ecrans-5 @5e8e53fdf1.

## Correction
`umbenennenAblauf({ amServer, imClient, erfolg, fehler })` dans `src/lib/bugs947/umbenennenServer.js`, ajoutée en fin de fichier. Le déroulé :
1. Le serveur passe d'abord, et il est attendu.
2. S'il rend `null` (pas de serveur) : cascade client, puis `erfolg(null)`.
3. S'il répond : `erfolg(antwort)` seulement.
4. S'il refuse : `fehler(err)` seul, sans cascade ni succès.

Une cascade client qui lève va aussi à `fehler`. La fonction rend `{ ok, antwort }`.

App.jsx (lignes ~3050 et ~18535) n'est pas à moi : A.u-app1 posera l'appel une fois la lib en prod.

## Bancs
- `src/__tests__/parcours-019-1111/umbenennen-ablauf-nach-server.rouge.test.js`, repris de a/parcours-019-1111 tel quel : 4 rouges avant, 4/4 verts après.
- Bancs voisins (umbenennenServer / umbenennenAmServer) : 2 fichiers, 17 tests verts.

## Build et migrations
Build 0, lint 0. Aucune migration.

## POINT D'ARRÊT
Lot 4 vert, RENDU envoyé.
