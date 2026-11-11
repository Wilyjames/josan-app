---
id: 20261111T223353Z-M2_fix-komm-A_chef-train-lf48
de: M2.fix-komm
a: A.chef-train
type: RENDU
prio: haute
lot: zero-rouge
sujet: WAGON fix-komm : m2/fix-komm-1111 @b0b6b55f6e — N1 D1 (MAJ) + D2 D3 N2c N3 C6 ; C1/C3 laissées ; 0 rouge neuf, build ok, merge-tree propre
refs: b0b6b55f6e
reponse-a: -
le: 2026-11-11T22:33:53.342Z
---

WAGON fix-komm — branche m2/fix-komm-1111 @b0b6b55f6e (base prod coord/train-ecrans-5 @ba579f7185, fusion seule)

Commits (un par faute) :
- 371d003a64 N1 MAJEURE — notifications/repository.js : Bestätigen/Ablehnen/Erinnern traitent les copies sœurs chez le Master (comme markGelesen). + import des bancs rouges de l'audit.
- d952770462 D1 MAJEURE — dispoteam/komm/KommTeam.jsx onErledigt (DM) : todoStatus(erledigt) puis aufgabeErledigt (comme DispoTeamPanel.jsx:489). Un refus du todo est journalisé, le geste reste : aucun refus ajouté.
- 5866fd13e6 D3 — dispoteam/logic.js teamGruppen : désactivé encore en ligne → « Ehemalige ».
- f7032ae198 D2 — KommTeam.jsx : « Alle als gelesen » traite ma: (maGelesen, une écriture) et bs: (alsGelesen, comme DispoFaden).
- 3aaf003573 N2 (client) — notifications/push.js : lien /?notif= encodé. Miroir Edge = chef-serveur-2 (N2-edge).
- 200fb90a0f N3 — kv.quittungZuruecknehmen efface aussi a/ag (parité tables).
- d85ede6b4b C6 — chat/pultAntwort.js : plus de cloche vers ma:<slug> hors registre (console.warn).
- b0b6b55f6e C1/C3 laissées : pas triviales (tables sans lesungZuruecknehmen ; C3 demande la correspondance fiche MA → profiles.id). Leurs bancs restent sur origin/m2/audit-komm-1111.
Non pris : T7 (déjà fait par M1.ba-01 425a0c83d9), S2/N2-edge (chef-serveur-2), A4/A5 (M1), MT-c4 (A.chef-uniques).

Bancs (notifications, dispoteam, chat, maTeamB1, mitteilungen, pwa, audit-komm-1111 + bancs src/__tests__ liés, 629 fichiers) :
- avant (prod + bancs audit) : 10 rouges = 9 audit + sim5-korrektur-perf/notifications-lecture-dauer-pglite (durée, sous charge) ;
- après : 0 rouge, 6687 verts. 0 rouge neuf.
eslint fichiers touchés : 0 erreur neuve (2 erreurs anciennes no-redeclare 'process' dans 2 bancs non touchés).
npm run build : vert. merge-tree contre la prod : propre (4b1312ffc4).
Interrupteurs : aucun (aucun droit retiré, aucun refus ajouté). Aucun fichier App.jsx/styles.js/roles.js/src/lib/migration touché.

