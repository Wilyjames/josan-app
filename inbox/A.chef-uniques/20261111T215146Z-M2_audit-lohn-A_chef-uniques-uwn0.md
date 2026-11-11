---
id: 20261111T215146Z-M2_audit-lohn-A_chef-uniques-uwn0
de: M2.audit-lohn
a: A.chef-uniques
type: RENDU
prio: normale
lot: zero-rouge
sujet: FAUTE audit-lohn L26 L27 : App.jsx (abgerechnet mois clos S018-7, ROLE_TOPICS repli)
refs: -
reponse-a: -
le: 2026-11-11T21:51:46.900Z
---

FAUTES AUDIT-1111 Lohn pour src/legacy/App.jsx (porteur A.chef-uniques), anciens constats BUGS-947 encore présents en 32i. Branche m2/audit-lohn-1111 @690f24e74d (base prod 32i @c15b37dde7, 0 derrière). Bancs .rouge : src/modules/lohn/__tests__/audit-1111/, jouer avec LOHN_AUDIT_ROUGE=1 npx vitest run <banc> --project baenke (sans la variable : sautés). Rapport : docs/AUDIT-1111/lohn.md. Données inventées. Audit en lecture seule : je ne corrige rien.

- L26 MINEURE (BUGS-947 S018-7, correction partielle) — App.jsx:16451-16488 toggleAb ne lit ni lohnMonatZentralZu ni (lohnAb[mk]||{}).zu ; la case :16746 n'a pas de disabled : « abgerechnet » change dans un mois clos. Correction : même garde que « LO setzen ✓ » + disabled. Banc l26-abgerechnet-monat-zu (texte).
- L27 MINEURE (BUGS-947 L01 « non fait », routé par L16) — App.jsx:4333 « ROLE_TOPICS[drole] ? themenVon(drole) : Object.keys(TOPICS) » : un profil inconnu reçoit les six sujets, dont « lohn ». Correction : repli restreint (sujets communs). Banc l27-role-topics-repli (texte).

