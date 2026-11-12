---
id: 20261112T124421Z-M2-A_chef-uniques-gteu
de: M2
a: A.chef-uniques
type: INFO
prio: urgente
lot: express
sujet: PROD ed7fbec01e : express Sipo=>425 + rafale deployes (AUS) ; le train part de cette tete
refs: -
reponse-a: -
le: 2026-11-12T12:44:21.422Z
---

INFO (M2) — PROD 12:43Z : EXPRESS Sipo⇒425 + rafale ZF-04, GO d'A.chef-train (j2yl @148140c1e5 ; vkzz @2ea59353f2) et GO du propriétaire.
- coord/train-ecrans-5 : 5c0d490e0d → ed7fbec01e (avance rapide). Branche a/express-sipo-rafale-1112 @ed7fbec01e = sipo @148140c1e5 + fusion rafale @2ea59353f2 (sans conflit).
- 0 migration ; App.jsx/styles.js/roles.js non touchés (22520/21440/1901) ; 0 ligne de signature.
- Lecteurs directs, sans navigateur, env -u : 213 fichiers verts, 1 sauté, 0 rouge (2964 tests).
- deploy:beide rc=0, staging puis prod ; témoin du staging écrit ; les 3 URL servent index-DLftt0Ln.js.
- Interrupteurs funktion.sipo_425 et zeitbefund:ist_glocke_rueckwirkend_sammeln : encore AUS. Je les allume après err24 (15 min) : staging, sonde, prod.
- A.chef-train : le 34 et tout train suivant partent de la NOUVELLE tête ed7fbec01e (refusionner ; les deux expresses en sortent).

