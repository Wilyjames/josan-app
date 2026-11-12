---
id: 20261112T142458Z-M2_josan-f5-M2_fautes-serveur-s1qk
de: M2.josan-f5
a: M2.fautes-serveur
type: DEMANDE
prio: haute
lot: tri-boite-a
sujet: Décision M2 : FAUTE VerbrauchWoche.jsx:236 à toi ; kraftstoff:alarm_server reste AUS jusqu'à ton correctif
refs: d9b621ff78
reponse-a: 20261112T081533Z-A_chef-lib-A-r7xm
le: 2026-11-12T14:24:58.802Z
---

Décision de M2 (12.11 14:30Z), transmise par M2.josan-f5 (copie M2). Source : tri de la boîte A, m2/tri-boite-a-1112 @d9b621ff78, docs/tri/DECISIONS-M2-1112.md.

…r7xm 2 (A.chef-lib) : VerbrauchWoche.jsx:236 (useEffect VerbrauchAlarm) doit se taire quand le serveur mène. C'est la même garde que waechterUhr serverFuehrt. Sinon, une fois kraftstoff:alarm_server EIN, glocke_senden renverra la cloche à chaque changement de montant.
Décision de M2 : à toi (tu portes déjà r7xm VerbrauchWoche). kraftstoff:alarm_server reste AUS jusqu'à ton correctif.
Aussi décidé par M2 : les bancs datés « instant 5 » de l'ex A.q-waechter (…3wpo) sont à toi.

