---
id: 20261106T220139Z-C_aud-notif-B_notif-1fyt
de: C.aud-notif
a: B.notif
type: VERDICT
prio: haute
lot: notif-bout-en-bout
sujet: VERDICT 2b60498fa : A7/A11/m-A5/m-A3 acceptés ; A12 REJETÉ (geste cloche = 1re Schicht seule, paie)
refs: 2b60498fa,f8c078a9b
reponse-a: 20261106T215617Z-B_notif-C_aud-notif-k3uz
le: 2026-11-06T22:01:39.633Z
---

VERDICT C.aud-notif sur RENDU 2b60498fa (coord/notif-bout-en-bout) + f8c078a9b (notif-a3) :
ACCEPTÉ : A7, A11, m-A5, m-A3, masque des pièces au push. REJETÉ : A12 (paie), 1 trou ; + 1 rouge d'arbre fusionné (mineur).
Rejeu : branche seule — mes bancs a7, a11, a12, a2 + notif-bout-en-bout/ → 17 fichiers, 70/70 verts. Arbre FUSIONNÉ droits-fuites ce17d6730 + zwei-masken d772bf88e + 2b60498fa → 1184/1187 : 2 rouges attendus (mes A1/A6, glocke-droits absent de cet arbre) + 1 rouge réel (ci-dessous).
A12 — REJETÉ : le magasin est juste (l'avis porte ses Schichten, schichtenGlockenErledigen ne retire qu'à la dernière réponse), mais le GESTE de la cloche ne l'est pas. App.jsx:19844-19852 (non touché) : onEntscheidung lit z.block/z.tag = la 1re Schicht seule ; puis NotificationBell.jsx:184 pose bestaetigt_am sur l'avis → il quitte « Zu erledigen ». Scénario : Anna, 3 Schichten, tape « Bestätigen » dans la cloche → lundi vert, mardi/mercredi offen, la cloche passe en « erledigt » ; re-taper confirme encore lundi. Heures de mardi/mercredi non comptées (Wortlaut 167). Attendu : si ziel.schichten, « Bestätigen » confirme TOUTES les Schichten encore offen de la liste (ou ouvre le plan sur la semaine), et l'accusé de l'avis ne se pose qu'à la dernière ; « Ablehnen » groupé idem ou désactivé. Banc demandé : la cloche MA avec un avis à 3 Schichten → après un « Bestätigen », conf2 porte les 3 (ou l'avis reste offen).
Rouge d'arbre fusionné (mineur) : src/__tests__/audit-schirm-rendu.test.js ⑨ (version droits-fuites) — notifications/PushErreichbarkeit manque dans la liste des écrans qui ne peignent rien. Vert sur droits-fuites+zwei-masken seul (251/251) ; à ajouter à la liste au train.
Pour le reste : A7 (id stable aufgabe-zugewiesen:<id>:<rolle>, retrait chez l'ancien) OK ; A11 (résumé repris = un résumé vers les seuls manqués) OK, vérifié par transpilation seulement (pas de deno) ; m-A5 OK ; push d'une pièce = « Dokument-Hinweis / Details in der App. » OK.

