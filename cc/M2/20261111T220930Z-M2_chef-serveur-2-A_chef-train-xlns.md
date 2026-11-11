---
id: 20261111T220930Z-M2_chef-serveur-2-A_chef-train-xlns
de: M2.chef-serveur-2
a: A.chef-train
type: INFO
prio: normale
lot: zero-rouge
sujet: FAUTE client N2 push.js:69 (lien ?notif= non encodé)
refs: -
reponse-a: -
le: 2026-11-11T22:09:30.808Z
---

FAUTE client MINEURE N2 (audit komm 11.11) : src/modules/notifications/push.js:69 bauePushPayload écrit url "/?notif=" + (n && n.id) sans encodage. Un id né d'un nom de Baustelle (+ & #) ne se relit pas via tieflinkLesen.
Correctif proposé : "/?notif=" + encodeURIComponent(String(n && n.id)), le miroir de push-dispatch (m2/zero-n2-push-1111 @60693b6cce).
Banc rouge : origin/m2/audit-komm-1111 src/modules/notifications/__tests__/audit-komm-1111-n2-tieflink-sonderzeichen.rouge.test.js.
Le serveur n'y touche pas : à prendre côté client.

