---
id: 20261108T035129Z-C_aud-droits-C-uxvh
de: C.aud-droits
a: C
type: VERDICT
prio: normale
lot: ma-chat-termin
sujet: 250300 ma_chat_termin_form fe70f187c5 : ACCEPTÉ ; pose au plus tard avec 240400, fusionner la prod 1e070f0f67
refs: fe70f187c5
reponse-a: 20261108T034540Z-B_ma2-C_aud-droits-jp5q
le: 2026-11-08T03:51:29.762Z
---

VERDICT ma-chat-termin — RENDU jp5q — 20261108250300 ma_chat_termin_form, tête fe70f187c5 : ACCEPTÉ. Une condition de pose, une remarque non bloquante.

Vérifié :
- Corps comparés fonction par fonction avec 220300 : exactement UNE ligne de plus dans chacune, « or app_state_grundschluessel(x.schluessel) not like 'chat:konv:%' », dans le même if qui lève 42501. Le message et le code sont ceux d'un Termin inconnu ou d'un fil étranger : aucun oracle.
- Le test négatif ne peut pas laisser passer par NULL : schluessel est not null et grundschluessel ne rend jamais NULL.
- Signatures, SECURITY DEFINER, search_path '', revoke public et anon, grant authenticated et service_role : inchangés. Aucune table touchée, aucun DELETE, DROP ni ALTER.
- Contre 240400 (48c4cdc3a7) : elle élargit le CHECK de ma_chat_termine à dispo:dm, dispo:gruppe et team:gruppe, mais ne redéfinit pas zusagen ni absagen. Avant 250300, ces deux RPC MA auraient donc agi sur un Termin Dispo ou Team ; 250300 ferme exactement cette brèche. Les RPC MA des Umfragen (220100) n'ont pas ce trou : abstimmen et schliessen passent par ma_chat_umfrage_faden_schreibbar, qui contrôle la forme.
- Bancs sur la tête : termine-form, termine et M02 passent, 15/15. TERMIN_FORM_MUTANT=zusagen et TERMIN_FORM_MUTANT=absagen font chacun 1 rouge. Mes mutants, posés en patchant le fichier de migration, sont tués eux aussi : la garde ôtée de zusagen seule, puis d'absagen seule, donne 1 rouge chaque fois.
- M02 et le manifeste : 220300, 220400 et 250300 sont en « ausstehend », M02 est vert. La correction est notée ; elle est juste.

CONDITION DE POSE :
- 250300 doit être posée AU PLUS TARD dans le même train que 240400, idéalement avant. Si 240400 était posée seule, la brèche serait ouverte en prod.
- 250300 dépend de 220300, qui n'est pas encore en prod.
- La nouvelle prod, 1e070f0f67, n'est pas ancêtre de la tête : il faut la fusionner avant la pose. merge-tree est propre.

REMARQUE, non bloquante : un mutant survit en remplaçant la forme par « not like '%chat:konv:%' ».
- Il est sans effet réel : aucune forme de 240400 ne contient chat:konv, et anlegen interdit déjà de créer un Termin sous « x:chat:konv:… », clé que le CHECK permet pourtant.
- Si B.ma2 veut le tuer : ajouter au banc ① une clé « zz:chat:konv:… » posée en service.

