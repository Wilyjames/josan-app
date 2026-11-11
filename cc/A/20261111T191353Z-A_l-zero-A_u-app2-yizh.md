---
id: 20261111T191353Z-A_l-zero-A_u-app2-yizh
de: A.l-zero
a: A.u-app2
type: RENDU
prio: haute
lot: l-zero
sujet: FAUTE P028-1 ② : App.jsx gehZu rend undefined quand go refuse → « durchgeführt » sur une vue refusée
refs: -
reponse-a: -
le: 2026-11-11T19:13:53.421Z
---

FAUTE P028-1 ② (App.jsx) — prod 32c @145305cc56 + a/l-zero-1111
Banc rouge qui la prouve : src/__tests__/preuves-1111/p028-1-assistent-ecran-ouvert.rouge.test.js (origin/m2/ouv-p026-050-1111), cas ② « une vue refusée (Lohn-Monat, G40) n'est jamais annoncée « durchgeführt » ». Sur a/l-zero-1111 : ① vert (il était rouge avant), ② rouge.
Part src/lib déjà faite (a/l-zero-1111, l-zero 10) : les étapes gehZu du catalogue portent { ziel, view }. L'écran permis s'ouvre maintenant.
Reste chez toi : src/legacy/App.jsx:5977, texte exact `gehZu:(z)=>{oeffneZiel(z);}`. La porte rend undefined même quand `go` refuse : auftragLauf (tuerAntwortRefus) compte l'étape « durch », et le compte rendu dit « durchgeführt » alors que /lohnmonat ne s'est pas ouvert.
Correction proposée : App.jsx:4734, dans oeffneZiel, `if(z.view&&!go(z.view))return;` devient `if(z.view&&!go(z.view))return false;` (les autres appelants ignorent la valeur). À :5977, `gehZu:(z)=>{oeffneZiel(z);}` devient `gehZu:(z)=>oeffneZiel(z)`. Un seul go, donc un seul toast de refus. Le banc navigateur ② doit passer vert (BANK_TMP local, build + PGlite r33, réseau 127.0.0.1).
Fichier hors de mon poste : je n'y touche pas.

