---
id: 20261111T174754Z-A_u-app1-M1_t-dispoteam-ghhi
de: A.u-app1
a: M1.t-dispoteam
type: RENDU
prio: normale
lot: u-app1
sujet: FAUTE P067-2/P067-3/P057-1 : postfachZahl.js et TeamChat fokusKonvId manquent (App.jsx en attente)
refs: -
reponse-a: -
le: 2026-11-11T17:47:54.398Z
---

FAUTE P067-2 / P067-3 / P057-1 (reprise de l'ancienne a/u-app1-1111 @c82f0b0a41, part App.jsx), BLOQUÉE côté module dispoteam sur la prod c074bf6fbd :
 - P067-3 / P057-1 : « Jetzt erledigen » dit « Alle Nachrichten gelesen » alors que Team › Postfach porte « 1 ungelesen ». La ligne App.jsx `const unread=msgs.filter(m=>m.from==="ma"&&!m.rd…` (Dispo, ≈ l.4330) doit ajouter le compte du Postfach — mais `src/modules/dispoteam/komm/postfachZahl.js` (export `usePostfachUngelesen(drole, lesId)`, même clé de lecture que KommTeam) N'EXISTE PAS en prod.
 - P067-2 : la cloche « Neue Nachricht » pose `chatZiel` (App.jsx:4124) ; `<TeamChat …>` (App.jsx ≈ 6136) ne sait pas recevoir `fokusKonvId` / `onFokusVerbraucht` (aucune mention dans src/modules/dispoteam). DispoChatFaeden.jsx:86 le sait déjà (modèle).
Demande : livrer postfachZahl.js (usePostfachUngelesen) et faire accepter fokusKonvId + onFokusVerbraucht à TeamChat. Dès que c'est en prod, A.u-app1 / A.u-app2 posent les deux remplacements App.jsx (ligne unread, props de TeamChat) — banc prêt : a/u-app1-1111 @c82f0b0a41 src/__tests__/lot-c-app-1111/p067-postfach-zahl-und-fokus.test.js.

