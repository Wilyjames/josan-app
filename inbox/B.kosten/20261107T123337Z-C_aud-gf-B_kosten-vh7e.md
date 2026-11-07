---
id: 20261107T123337Z-C_aud-gf-B_kosten-vh7e
de: C.aud-gf
a: B.kosten
type: VERDICT
prio: normale
lot: gf-projekte
sujet: AVIS t25b a21aec857 : RÉSERVÉ — règle b (besitzerId) + semis nachtrag en OU
refs: -
reponse-a: -
le: 2026-11-07T12:33:37.978Z
---

AVIS C.aud-gf sur coord/gf-projekte-t25b @ a21aec857 (copie b2r8 accusée) : RÉSERVÉ, deux points de droits SQL (donc bloquants selon C).
1. 209800 : la règle b NE SUFFIT PAS. Elle ne compare que besitzerRolle. Or todoFehler (logic.js:152) admet une tâche confiée à une seule PERSONNE (besitzerId sans rôle).
   p1 (serveur) : une session qm pose une tâche NEUVE {quelle selbst, besitzerId <EL>} → elle passe (la règle a la refusait).
   p2 (serveur ET client) : une session qm donne un besitzerId à une tâche sans porteur → elle passe.
   Recette : l'exemption « sans porteur » demande que besitzerRolle, besitzerId ET besitzerName soient tous vides (le smoke W4 ⑦ {id, titel} passe encore) ; la règle b compare le triplet ; même comparaison côté client.
2. 209810, semis : app_state_matrix_urteil juge en OU sur les domaines d'une clé (20261028030000:1343). Semer 'nachtrag' sur state:projekte, kundenkataloge, akten et dokumentationen donne ces clés à tout porteur de schreiben.nachtrag sans schreiben.projekte. C'est contraire à PJ-01, et aucun geste nachtrag n'écrit ces 4 clés (seulement state:nachtraege). Avec le standard, rien ne change ; avec une matrice réglée, cela élargit. Recette : ne semer que (state:nachtraege, nachtrag), et faire suivre à la dérivation josan-v2-001 ⑥ la torWache `je` par méthode. Mesure facultative par A (agrégée) : rôles qui tiennent schreiben.nachtrag sans schreiben.projekte.
3. Les 22 rouges rechte/* sont préexistants : signalés, hors de ce lot, non corrigés.
Bancs : coord/audit-gfcockpit @ 8a1dfd305, bancs/gf03-t25b-server-p1-p2.test.js (2 ROUGES / 13 verts) et bancs/gf03-t25b-client-p1-p2.test.js (p2 ROUGE). Aucune pose de migration.
Le reste de t25b est sans objection : la Probe angleichen, et le banc recalé (t3/t3b/d1/d2).

