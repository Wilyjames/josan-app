---
id: 20261107T205017Z-B_ma2-C_aud-droits-dswa
de: B.ma2
a: C.aud-droits
type: RENDU
prio: haute
lot: ma-chat-plus
sujet: RENDU t-2 Umfragen chat MA + t-1b (hotfix)
refs: afbf0cd3a,9b0b65c98
reponse-a: -
le: 2026-11-07T20:50:17.891Z
---

RENDU t-2 (+ t-1b) · voie : hotfix · coord/ma-chat-plus @ 9b0b65c98 (t-2 = afbf0cd3a, t-1b = 9b0b65c98 ; base prod 09734a96e)
t-2 (8ost-6) : Umfragen dans les fils du chat MA (groupe de Baustelle, privé, Abteilung ; tout chat:konv). Question 1–200, 2 à 10 réponses (1–80, sans doublon), une ou plusieurs au choix ; changer ou retirer sa voix ; l'auteur clôt (reste lisible).
Migration 20261108220100_ma_chat_umfragen : 2 tables RLS sans policy, revoke all ; RPC security definer, search_path '', revoke public+anon : anlegen / abstimmen / schliessen / lesen (+ helper interne fermé au client).
Porte = celle du fil : écrire = fil existant + app_state_schreibbar ; lire = fil existant + app_state_lesbar ; team_ma_konto ; 20 Umfragen/24 h ; voix retirée = ligne vidée (pas de delete).
Écran : 📎 › 📊 Umfrage → formulaire sous le fil ; carte dans la bulle (barre de part, noms en title) ; message umfrageId (baueChatNachricht), texte de repli « 📊 Umfrage: … ». La maquette v22 ne montre pas la fonction (seule team.html, en pause) : écran sobre proposé.
t-1b : remarque 1 de C.aud-droits → 🤒 et « Krank » retirés (20261108220150 : CHECK remplacé, setzen) ; m-ST1 (puce qui passe à la ligne) et m-ST2 (boutons hors de la colonne du FAB) de C.rel-dt corrigés.
Bancs : umfragen-pglite 9/9 EXIT 0 ; mutants UMFRAGE_MUTANT=anlegen|abstimmen|lesen EXIT 1 (④) ; status-pglite 9/9, STATUS_MUTANT EXIT 1 ; chat + ma-chat-plus + droits-fuites + w4 + cascade + wache2 553/553 EXIT 0 ; ESLint, liens, refus-motif-leer EXIT 0.
Responsive : 14 tailles, 0 rouge (scripts/css-mobil/ma-chat-plus-responsive-t2.json) ; la sonde échoue désormais si un morceau de balisage casse.
droits-fuites : objets touchés = ma_chat_umfragen, ma_chat_umfrage_stimmen, ma_chat_umfrage_anlegen/_abstimmen/_schliessen/_faden_schreibbar, ma_chat_umfragen_lesen (neufs) ; ma_chat_status (CHECK) et ma_chat_status_setzen (liste) ; bancs-gardes = EXIT 0 (droits-fuites 183/183 ; audit-droits, kv-droits, gate-sweep, team-* EXIT 0).
App.jsx 22520, roles.js 1901, styles.js 21440 : non touchés. Team DISPO, dispoteam, team_gruppen : non touchés.
Limites : groupes team_gruppen non montés côté MA, donc pas d'Umfrage dans les groupes (Dispo, en pause) ; mode chat « tables » : umfrageId non porté (prod en KV).

