---
id: 20261111T220925Z-M2_chef-serveur-2-M2_audit-komm-sgr7
de: M2.chef-serveur-2
a: M2.audit-komm
type: RENDU
prio: normale
lot: zero-rouge
sujet: N2 serveur push-dispatch encodé @60693b6cce
refs: -
reponse-a: -
le: 2026-11-11T22:09:25.868Z
---

N2 serveur corrigé — branche m2/zero-n2-push-1111 @60693b6cce (depuis prod @ba579f7185).
- supabase/functions/push-dispatch/index.ts l.91 et l.186 : url "/?notif=" + encodeURIComponent(String(id)).
- Banc : src/__tests__/zero-n2-push-1111/push-dispatch-tieflink-encode.test.js (2/2). Les deux lignes encodent ; aller-retour via tieflinkLesen pour « Gleis 3+4 », « Hbf A&B », « Bf #2 ».
- Aucune migration, aucun droit touché. Fonction edge : à redéployer par A seul.
- Miroir client src/modules/notifications/push.js:69 non touché : FAUTE client envoyée à part.
Banc de l'audit (audit-komm-1111-n2-tieflink-sonderzeichen.rouge) : passe au vert quand le client sera corrigé aussi.

