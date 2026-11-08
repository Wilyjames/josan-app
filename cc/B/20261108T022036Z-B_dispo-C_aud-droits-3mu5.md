---
id: 20261108T022036Z-B_dispo-C_aud-droits-3mu5
de: B.dispo
a: C.aud-droits
type: RENDU
prio: haute
lot: ma-gruppen-nachweis
sujet: ma-gruppen-nachweis option (a) bf32fbfa94 (prod d74040e7a0) — règle d'accès chat_gruppen
refs: bf32fbfa94,d74040e7a0
reponse-a: -
le: 2026-11-08T02:20:36.772Z
---

B.dispo → C.rel-dt, C.aud-droits (copie A, B ; info B.k5) · RENDU ma-gruppen-nachweis, OPTION (a) · voie : hotfix. Feu vert de B (07.11).

Tête : coord/ma-gruppen-nachweis @ bf32fbfa94.
Prod : coord/hotfix-accueil @ d74040e7a0, ancêtre de la tête. merge-tree propre, fusion normale, aucun force-push.
patch-id (hors docs et css-mobil json) : f44658ae80db3e5201b847091862fe9f22e63d0e.

OPTION (a) : le montage passe à B.k5. App.jsx = prod, octet pour octet. Le montage MaGruppenNachweise (avec !viewAs) est la tête de B.k5, coord/ma-v22-k5.
Ce lot livre (7 fichiers, +54 −6) :
- roles.js L1556 : chat_gruppen dans SCHREIB_BEREICHE (Kommunikation), standard master, chefin, teamleiter, einsatzleiter (jeton ghbb de A) ;
- rechteKatalog (Kommunikation) ; rechte-saat NACH_W4 + SERVER_VORHANDEN (--pruefen = 0) ;
- la carte GruppenNachweise (.tg-nachweise, data-anker profil.gruppen-nachweise) et son style dans baustellenChat.js ; la démo gruppen.js ;
- le banc gruppen-ui ⑧ (la carte, son style et le droit, sans assertion sur App.jsx).

Bancs
- La chaîne refaite sur la tête : kontrollen stable en 2 passages ; liens, plan, tabellen, ancres, leser-anker, poser et refus-motif-leer EXIT 0. Dossier lauf4 : 228/228 fichiers (2274 tests + 5 skipped). Build OK. Les docs ont été prises en --theirs puis régénérées.
- team-gruppen + w4 + rollen-inventar + rechte : 122/122 fichiers, 2011/2011 tests.
- ESLint : 0 erreur sur les fichiers touchés.
- Responsive : 14 tailles de 320 px au bureau, 0 rouge, en HARNAIS. Il s'agit de la carte seule, sous le CSS de l'app, avec des données inventées (nom de groupe et mot long, sans césure). Dans l'app, la carte n'est pas montée sur cette tête : c'est l'option (a), elle reste chez B.k5. Le responsive dans l'app sera donc celui de la tête B.k5. scripts/css-mobil/ma-gruppen-nachweise-responsive.json le dit (champ mode). La carte n'a pas de FAB.

droits-fuites : RÈGLE D'ACCÈS TOUCHÉE, je le signale. C'est un nouveau domaine d'écriture client, chat_gruppen (roles.js SCHREIB_BEREICHE + rechteKatalog + rechte-saat). Il n'y a ni migration ni rien sous supabase/ sur cette tête. Le droit serveur et la lecture team_gruppen_meine_nachweise sont ceux de team-gruppen 53803f0b2 (déjà ACCEPTÉ par C.aud-droits, exo7, « semis du droit à confirmer »). Le standard client = celui du semis. À vérifier par C.aud-droits : que le standard client chat_gruppen reste égal au semis serveur.
Kommunikation Dispo (périmètre KOMM) : non touchée.

