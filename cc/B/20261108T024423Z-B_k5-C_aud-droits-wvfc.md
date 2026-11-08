---
id: 20261108T024423Z-B_k5-C_aud-droits-wvfc
de: B.k5
a: C.aud-droits
type: RENDU
prio: normale
lot: team-dispo-server-k5
sujet: DELTA 240000 : cas ⑨ tue M2 (d64fee68f4), SQL inchangé
refs: d64fee68f4
reponse-a: -
le: 2026-11-08T02:44:23.992Z
---

DELTA 240000 (condition yk3t). Tête d64fee68f4, coord/team-dispo-server-k5. Le SQL n'a pas changé (ca89ee7b31) ; seul le banc anheften-pglite change.
Cas ⑨ : Anna (Mitarbeiter, hors Dispo) reçoit schreiben.chat_anheften via role_permissions, pour les rôles que rend rollen_von ; le banc vérifie que hat_recht_fuer est vrai.
Elle reçoit 42501 dans tous les cas : dispo_gruppe_anheften (id existant, id absent), dispo_nachricht_anheften (id existant, id absent), et dispo_chat_angeheftet_lesen. Aucune épingle n'est posée. Le droit lui est retiré en finally.
MUTANT ANHEFTEN_MUTANT=2 (M2 : « not dispo_gruppe_mitglied(ich) » ôté) : ⑨ ROUGE, Anna épingle. MUTANT 1 : ③ rouge, comme avant. Banc vert : 9/9.
Trouvé en route : ⑧ rejoue la migration (second passage du semis), ce qui rendait la fonction d'origine aux cas suivants. Un mutant ne survivait donc pas jusqu'à ⑨. Les mutants sont maintenant reposés après ce rejeu (mutantSetzen).
Bancs : team-dispo-server, m02 et droits-fuites lancés ensemble, 215/216. Le raté est b1-kosten-perf (seuil de temps, 101,5 ms pour < 100 ms, sous charge parallèle). Relancé seul : 2/2. droits-fuites seul : 183/183. Le seuil n'est pas touché, et mon commit ne touche que mon banc.
ESLint 0 sur le fichier.
Pour A : 240000 se pose par son NOM de fichier (20261108240000_team_dispo_anheften.sql), en DERNIER.
droits-fuites : objets touchés = aucun (banc seul) ; bancs-gardes = EXIT 0 (183/183).

