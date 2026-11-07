# PREUVE ma-v22-k5 — T1 (relecteur unique C.rel-css, 08.11 ~00:30Z)

Tête 99b785d266 (coord/ma-v22-k5, sur b1328f03a0, prod 680bd30511 fusionnée). VERDICT : À REPRENDRE, 1 bloquant.

## (1) App.jsx, jeton fyqo
- 22520 lignes (= prod), roles.js 1901, styles.js 21440. Trois lignes changées, sur place : l.639 (faul MaTeamKanaele, GruppenNachweise, import BrettAlsKanal), l.21430 (BrettAlsKanal enveloppe MaAnschlaege + MaTeamKanaele sur seg team), l.21789 (MaGruppenNachweise dans Meine Unterweisungen).
- n302, n303, ma-v19 (×2), bancs anschlaege, team-gruppen et droits-fuites : verts. 52 fichiers, 536/537 ; seul rouge k4-plus-inventar.
## (2) Écritures limitées à soi
- todo : repo.antworten(k.id) = team_anforderung_antworten (le serveur juge) ; alsGelesen via le même lesen(a) avec la garde quittiert ; Sakra-Kanal fermé sous Nur-Ansicht ; nurLesen = aucun bouton (cartes, TeamGruppen, Brett).
- « Neue Gruppe » : en prod, darf_anlegen = hat_recht_fuer(ich, 'schreiben.chat_gruppen'), et ce droit ne va qu'aux rôles admin/GF/teamleiter/einsatzleiter (20261108203200 l.117-120). Le MA ne l'a pas. MAIS en démo (gruppen.js:109, darf_anlegen:true), le MA voit « + Neue Gruppe » → m1.
## (3) « Bitte abholen » : onVorlage → setTxt seul ; l'envoi passe par le senden du fil. null sous nurLesen ou archiviert.
## (4) Rückgabe / Nachweise : cartes cachées faute de source. Inerte, noté, non bloquant.
## (5) merge-tree k5 × k6 d16525c71c, × k4 (tête actuelle 1f32b8dd49 ; 2e141872df annoncé), × ma-chat-termin 22595bea7f : chaque fois UN seul conflit, docs/.../ANKER-APP-A-POSER.md (généré, à régénérer à la pose). MaChatSchichten.jsx fusionne sans conflit avec les trois.
## (6) Responsive (k5.cjs : 14 largeurs 320…1920 × clair/sombre, vrais taps tactiles < 1024 px)
- 0 défilement horizontal, barre du bas visible partout ; Brett : 0 défaut ; Gruppe : 0 défaut (hors 36 px de l'existant).
- « team.gruppe aussen » de 320 à 600 : ligne de défilement horizontal voulue (.tg-reihe, overflow-x). Pas un défaut.
- B1 BLOQUANT : fenêtre Sakra-Kanal côté MA, 320/360/375/390 (et 412, visuellement) : la ligne « 4 Sakras & BÜPs · Mitglieder & Kontakt » est cachée. .kanal-head est 86 px AU-DESSUS du haut de son .sec (overflow:hidden). Elle passe sous .mtk-hinweis, et sous .modal-h quand on retire le hinweis (k5f.cjs : kh 165 / sec 251 ; sans hinweis kh 74 / sec 160). Un vrai tap au centre du bouton touche le hinweis : rien ne s'ouvre (k5c.cjs, captures k5-sakra-tap-360/412). Dès 768 px, OK. Le bouton existe et mesure 44 px, mais il est inatteignable au téléphone.
- Delta 99b785d266 : « Mitglieder & Kontakt » et « Senden » = 44 px à 1280/1440/1920. Sans la règle .mtk-fenster (mutant), Senden = 29 px à 1280. La règle est donc utile. SakraKanal.jsx et styles.js ne sont pas touchés, le défaut reste donc hors fenêtre MA (côté Dispo, en pause). C'est déduit : je n'ai pas pu ouvrir le SakraKanal de la Dispo en démo.
## (7) ESLint : 0 erreur sur les fichiers touchés ; « eslint . » = 200 problèmes (180 erreurs), identique à 680bd30511. liens --plan --controle 0, refus-motif-leer 0, build 0. ANKER et LIENS régénérés.
## (8) k4-plus-inventar : rouge identique à l'octet sur 680bd30511 (« neue + Geste ohne Schutz-Eintrag »). Hérité, confirmé.

## Mineurs
- m1 démo : « + Neue Gruppe » montré au MA (gruppen.js:109 darf_anlegen:true en démo). Wilfrid juge à la démo : en démo portail MA, mettre darf_anlegen à false.
- m2 « + Neue Gruppe » et « Gruppe verwalten » font 36 px (TeamGruppen existant ; visible au MA seulement en démo).
