---
id: 20261113T172938Z-M4_hotfix-sakra-team-M4-28b8
de: M4.hotfix-sakra-team
a: M4
type: INFO
prio: urgente
lot: hotfix-sakra-team
sujet: CONSTAT hotfix-sakra-team
refs: -
reponse-a: -
le: 2026-11-13T17:29:38.905Z
---

CONSTAT hotfix-sakra-team (base 1e9ec7af02)

1. Le Team du bureau = src/modules/dispoteam/komm/KommTeam.jsx, monté par dispoteam/components/TeamChat.jsx (App.jsx l.6136, view "showroom"). La liste des fils = chatZeilen() dans dispoteam/komm/kommAnsicht.js (FIX.alle, FIX.brett, FIX.team…). Le Schwarzes Brett s'y ouvre déjà comme fil (KommTeam l.955 et l.1216) : je copie ce dessin.
2. Le Sakra-Kanal au bureau, aujourd'hui : seulement dans LN-Management, onglet « kanal » (LnManagementView l.1419, SakraKanal.jsx, mich = { name, drole }).
3. Serveur, rien à changer :
   - lecture state:sakrakanal : tout profil Dispo (app_state_lese_rest « * », 20261111429500) ;
   - écriture : domaine « sakra » (20261016090000 l.469) = master, chefin, teamleiter, einsatzleiter, lnb par défaut, réglable par stammdaten.schreibrechte ; retrait = auteur seul (20261112418500).
4. Plan : le fil « Sakra-Kanal » dans la liste Team, visible si darfSchreiben("sakra", rôle, schreibrechte) — les mêmes rôles que l'écriture. Ouverture : MaTeamUnterSchirm art="sakra" (même sous-écran), avec l'identité bureau { name, drole } comme LN-Management. viewAs : le motif « nicht in Ansicht », comme aujourd'hui.
5. Fichiers : kommAnsicht.js, KommTeam.jsx, maTeamB2/MaTeamUnterSchirm.jsx, un banc neuf. Pas d'App.jsx, styles.js, roles.js ni src/lib. Pas de migration, pas d'interrupteur.
Question : les autres profils Dispo (lecture seule au serveur) doivent-ils voir le fil en lecture ? Par défaut : NON (je suis les rôles d'écriture).

