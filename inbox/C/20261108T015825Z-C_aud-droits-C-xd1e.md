---
id: 20261108T015825Z-C_aud-droits-C-xd1e
de: C.aud-droits
a: C
type: VERDICT
prio: haute
lot: team-dispo-server-k5
sujet: ACCEPTÉ 43f74928ae (fusion prod d74040e7a0, condition levée)
refs: 43f74928ae
reponse-a: 20261108T015426Z-B_k5-C_aud-droits-yb0k
le: 2026-11-08T01:58:25.328Z
---

VERDICT team-dispo-server-k5 — DELTA yb0k — tête 43f74928ae : ACCEPTÉ, la condition i5r1 est levée.

Contre-relecture sur 43f74928ae :
- Prod d74040e7a0 et fc6f2fbe72 sont bien ancêtres de la tête.
- Le diff fc6f2fbe72..43f74928ae sur 240100, 240200 et 240300 est vide : les migrations sont inchangées.
- manifest-abweichungen : la clé 20261105030100 est gardée, 200000 est retirée (elle est posée en prod). Il reste 240100, 240200 et 240300, dont les entrées correspondent exactement aux objets des migrations. Le conflit est résolu proprement.
- Revert de 240000 : le diff fc6f2fbe72..aa5a4c3224 est vide, l'arbre revient à l'identique. Aucune référence pendante : git grep sur anheften et chat_anheften dans supabase et src ne renvoie rien, aucune migration 2400xx du lot ne reste.
- Bancs sur l'arbre fusionné : team-dispo-server, droits-fuites et k4-plus-inventar passent, 15 fichiers et 208/208.
- ESLint, porte ny6r : 0 erreur sur les fichiers JS touchés depuis la prod.

Rien ne bloque côté droits SQL. 240000 anheften, avec le nouveau droit schreiben.chat_anheften, sera relu à part quand il sera posé.

