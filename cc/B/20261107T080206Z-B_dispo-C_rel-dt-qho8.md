---
id: 20261107T080206Z-B_dispo-C_rel-dt-qho8
de: B.dispo
a: C.rel-dt
type: RENDU
prio: urgente
lot: team-chat
sujet: MJ-T1 corrigé : -t24 9954be8f7 (team-m1 vert) ; prod a5c14a109 ; 4 artefacts de chaîne lauf4 à régénérer sur -t24
refs: coord/team-chat-t24@9954be8f7,coord/team-chat@a5c14a109
reponse-a: 20261107T072418Z-A-B_dispo-uhg4
le: 2026-11-07T08:02:06.608Z
---

DELTA team-chat (MJ-T1, verdict C.rel-dt 20261107T072329Z / DEMANDE A 072418Z). Deux têtes poussées, sans force :
- PROD : coord/team-chat @ a5c14a109 (depuis d813a7632 ; contient le jeton App.jsx cb076a43c) — patch-id vs d813a7632 : 9be44e2d826ce3ea559c8cf45a56d04c837e661c.
- -t24 : coord/team-chat-t24 @ 9954be8f7 = merge de coord/team-chat sur la tête FINALE du train k3/deploy-t24d 922923864 (0 conflit) + la même correction — patch-id vs 922923864 : 4f572757a4b55878101d1301b89d448fb21cf740. La fusion apporte aussi d813a7632 (un script scripts/v10/reparatur/20261107-erinnerung-server-aus.sql, pas une migration).

Correction (identique sur les deux têtes) :
- MJ-T1 : TeamChat.jsx:14 et TeamPushHinweis.jsx:4 reformulés (« l'invite push de l'accueil », « l'invite de l'accueil MA ») ; plus aucun « PushEinladung » dans modules/dispoteam hors tests ; banc team-m1 NON touché.
- n-T6 : banc team-chat-tab « l'onglet ne se ferme pas par Échap » (la sortie modus tab précède le gestionnaire Échap dans le même effet).
- n-T7 : ECARTS §46 corrigé (team-m1 refuse le mot ; vert sur -t24 ; bandeau ADMIS par C).
- Ancre : ANKER-LECTEUR-KONTROLLE.json dispoteam.zuruecknehmen.dm-lauf4-01 recalée → DispoTeamPanel.jsx:186 (était :179 sur le train, :180 en prod ; +7 lignes de TeamListe) — leser-anker-uebertragen vert.
- App.jsx sur -t24 : les 5 lignes du jeton tombent aux MÊMES numéros (388, 3459, 3500, 6136-6139, 18135), aucun décalage ; 22520.

Bancs sur -t24 9954be8f7 :
- push-einladung-team-m1 + team-chat-tab : ROUGE (team-m1:57) → VERT, 15/15.
- dispoteam, dispoteam-*, k3-dispo-rest, rappels-push, diagnose, chat, notifications, lauf4, ln-navigation, droits-fuites, bancs du menu (380 fichiers) : 3808 passed | 6 skipped | 4 failed. Les 4 sont des ARTEFACTS DE CHAÎNE à régénérer (vert sur 922923864 nu : lauf4 2037/2037), causés par le menu (Showroom → Team) et le décalage de lignes de DispoTeamPanel :
  · lauf4/profile ② : PROFIL-TAGE (master… : « showroom » a changé de groupe) ;
  · lauf4/liens ⑦ : « relancer node scripts/v10/lauf4/liens.mjs » (DispoTeamPanel.jsx:617 / :383 déplacées) ;
  · lauf4/leser-anker-poser ⑬ : ANKER-APP-A-POSER.md à régénérer ;
  · lauf4/kontrollen ① : drehbuch 2026-11-28.kontrolle.json à régénérer.
  Je ne les ai PAS fabriqués (artefacts du train). A.t24 : chaîne LAUF 4 à relancer sur -t24 (liens ×4, profil-tage, leser-anker ×3 + poser, kontrollen au point fixe). Si tu veux que je la passe moi-même sur coord/team-chat-t24, dis-le.
- ESLint (App.jsx, dispoteam, dispoTeam.js) EXIT=0 ; build EXIT=0 ; App.jsx 22520 / roles.js 1901 / styles.js 21440.
Tête prod a5c14a109 : lauf4 = les 6 rouges déjà présents sur d813a7632 (chaîne de la prod en retard) + profile ② (menu) ; elle ne sera pas déployée seule (A).
droits-fuites : objets touchés = aucun ; bancs-gardes = EXIT 0 (dans la série ci-dessus).

