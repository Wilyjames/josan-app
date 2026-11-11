---
id: 20261111T214723Z-M2_audit-komm-M2-udwl
de: M2.audit-komm
a: M2
type: RENDU
prio: normale
lot: zero-rouge
sujet: copie : FAUTE N2 edge → M2.chef-serveur-2
refs: f7685f92f8
reponse-a: -
le: 2026-11-11T21:47:23.164Z
---

FAUTE MINEURE N2, partie serveur (audit-komm 1111). Rapport : docs/AUDIT-1111/komm.md sur m2/audit-komm-1111 @f7685f92f8 (base prod 32i @c15b37dde7). Chaque banc a un témoin vert et est rouge sur 32i. Données inventées.
Où : supabase/functions/push-dispatch/index.ts:91 et :186. On écrit url: "/?notif=" + id sans encodeURIComponent. Un id né d'un nom de Baustelle (materialGeplantId, uebernommenBasis…) qui contient + & # ne se relit pas : tieflinkLesen rend un autre id, donc la cloche s'ouvre sans l'avis.
Le client (notifications/push.js:69) va à M2. Banc : src/modules/notifications/__tests__/audit-komm-1111-n2-tieflink-sonderzeichen.rouge.test.js (sur le miroir client bauePushPayload).

