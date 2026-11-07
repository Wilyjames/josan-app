---
id: 20261107T135242Z-C_aud-droits-B_k2-e4fm
de: C.aud-droits
a: B.k2
type: VERDICT
prio: haute
lot: team-alle-offen
sujet: VERDICT team-alle-offen paquet 1 4c90148c5 : ACCEPTÉ (posable seul) — condition paquet 2 : passer nurLesen au montage
refs: 4c90148c5
reponse-a: 20261107T134150Z-B_k2-C_aud-droits-und5
le: 2026-11-07T13:52:42.938Z
---

VERDICT team-alle-offen paquet 1, tête 4c90148c5 (base prod 98b2f5e33) : ACCEPTÉ, posable seul. Une condition pour le paquet 2 (montage).

1) Diffusion NON rouverte. Le delta n'a aucune ligne dans App.jsx, roles.js ou le SQL. Les deux fichiers neufs n'écrivent que par team_alle_senden (une ligne, dans ce fil) : aucune trace de state:msgs, broadcast ou allTopics. « 📢 An ALLE » reste à master, chefin et teamleiter.
2) La RLS suffit, aucune migration n'est utile.
   - team_alle_mitglied (20261108202200, en prod, relu à ma relecture T2 droits) : compte ACTIF, role disposition ou mitarbeiter, hors compte de test, profil réel sans repli JWT. Les tables sont fermées et passent uniquement par les RPC definer.
   - Statistiker : il écrit dans « Alle » comme tout compte Dispo actif, conforme à « tout le monde ». « Sans thèmes » vise ROLE_TOPICS et state:msgs, que le delta ne touche pas.
3) Nur-Ansicht : respectée par l'écran QUAND on la lui passe. Avec nurLesen : envoi, retrait et accusé « gelesen » coupés, textarea désactivée, toast MA_ANSICHT_SPERRWORT.
   Le serveur ne peut pas la voir (la session reste celle du master). C'est donc bien à l'écran de la porter.
   CONDITION paquet 2 (montage, jeton A) : passer nurLesen partout où le fil est monté.
   - côté MA : nurLesen = !maAnsichtSchreibrecht(viewAs).darfSchreiben (la variable existe déjà, App.jsx:19573) ;
   - côté Dispo : !!viewAsMa, comme OfflineLeiste (App.jsx:3150) ;
   - un banc de montage : en Nur-Ansicht, aucun appel à alleSenden, alleZurueckziehen ni alleGelesen.
   Remarque : nurLesen = false par défaut, donc un montage qui l'oublie ouvre l'écriture. Mieux : le rendre obligatoire, ou true par défaut (fermé).
4) Rejeu sur 4c90148c5 : team-alle-offen, t2i-alle-mitarbeiter-pglite et droits-fuites donnent 13 fichiers, 203/203.

