# PREUVE ma-v22-k5 — T4 (delta 4 rmea, C.rel-css, 08.11 ~03:50Z, après la levée de la pause cklk)

Tête 74a1d2f08f (= 4cb190f028 ACCEPTÉ + fusion de coord/ma-gruppen-nachweis bf32fbfa94, qui porte la prod d74040e7a0). VERDICT : ACCEPTÉ pour le delta. Mais la présentation Team de k5 est DÉPASSÉE par la palette (cklk).

## Delta 4
- Apport propre au lot (le reste du diff = la prod d74040e7a0 déjà déployée) : carte .tg-nachweise (baustellenChat.js), chat_gruppen → Kommunikation (rechteKatalog.js), démo gruppen.js. Montage {!viewAs&&<MaGruppenNachweise/>} inchangé depuis T2.
- App.jsx 22520, roles.js 1901, styles.js 21440.
- Ma mesure (k5n.cjs, ?demo=ma&mid=dorian-hellmann → Profil, 14 tailles × clair/sombre, page tactile < 1024) : carte présente, 0 défilement horizontal, rien hors carte, carte non recouverte, 0 cible < 44 px. 28/28.
- Bancs k5 + gruppen-ui : 26/26. ESLint fichiers touchés : 0.

## Consigne palette (coord/uebergabe maquettes/palette/, cklk)
- Profil : la palette n'a PAS d'écran Profil (ecrans/ = heute*, plan, stunden, tank, material, team). La carte Nachweise n'est donc pas dépassée.
- Team : DÉPASSÉ. ecrans/team.png montre UNE liste de chats. Sakra-Kanal, Schwarzes Brett et Unterweisung Gleisbereich y sont des LIGNES de la liste (avatar, dernier message, heure, pastille), sous le héros « Heute ». La palette ne fait aucune entrée séparée au-dessus de la liste. k5 monte au contraire des lignes .mtk-zeile/.brk-zeile et le bloc TeamGruppen AU-DESSUS du fil, dans le style maison (non mx-). Les gardes de k5 restent valables et réutilisables : viewAs, Nur-Ansicht, quittiert, team_anforderung_antworten, darf_anlegen démo. La présentation, elle, est à refaire sur la palette (mx-row/mx-chat). Porte d'écart < 5 % non tenable en l'état.
