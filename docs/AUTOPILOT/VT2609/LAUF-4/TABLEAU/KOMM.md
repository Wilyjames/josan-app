# KOMM — Team remplace Showroom, Mitteilungen et Anträge (côté Dispo)

Branche `claude/komm-cablage`, partie de `coord/hotfix-accueil` e8154a83a5. Coordinatrice : A.

## Périmètre (Wilfrid, 08.11, messages directs dans la fenêtre KOMM)
- « dans le module Kommunikation tu ne reprends que l'onglet Team » ;
- « tu remplaces Showroom, Mitteilungen et Anträge par Team ; le reste, c'est la version actuellement en ligne qui continue » ;
- « WhatsApp, Durchführung et Abwesenheiten restent comme en production » ; la maquette en porte une autre version : « n'y touche pas, je ne veux pas de cette nouvelle version, concentre-toi juste sur Team ».
- Bestätigungen : la version en ligne, intacte.

## Inventaire maquette ↔ prod (Team seulement)
| Maquette | Prod | Statut | Porte réelle |
|---|---|---|---|
| 10-Team : bande Ressort à 5 cartes (Team, WhatsApp, Bestätigungen, Durchführung, Abwesenheiten), Team = « Chats, Mitteilungen und Anträge. » | bande à 7 cartes (msgs, wa, unbest, durchfuehrung, antr, abwesenheiten, showroom) | FAIT (t1) | `go(view)`, même chemin que le menu |
| Team = le chat seul, pleine page | `TeamChat` (vue `showroom`) | EXISTE | DispoTeamPanel, TeamGruppen, AlleMitarbeiterKanal (lots team-chat, inchangés ici) |
| Mitteilungen dans Team | vue `msgs` (MitteilungenZentrale, DispoChatFaeden, DispoPosteingang, MsgsView) | FAIT (t1) : onglet « Mitteilungen » de Team | l'écran `msgs` tel quel (aucune ligne changée) |
| Anträge dans Team | vue `antr` (Antraege, SonstigeAntraegeBereich) | FAIT (t1) : onglet « Anträge » de Team | l'écran `antr` tel quel (aucune ligne changée) |
| Menu : une entrée Kommunikation | déjà ainsi (tête de Zentrale) | EXISTE | `menueZentrale` ; pastille = somme de tous les écrans, msgs et antr compris |
| team-app : rail Aufgaben, Anforderungen, Status 24 h, sondage/Termin en DM/groupe, modifier/épingler un message | — | HORS PÉRIMÈTRE de KOMM | lots team-chat phase 2 / ma-chat-* (serveur à numéroter par A) |
| team-app : vue « Mitarbeiter-Handy » | simulation de l'app MA | HORS PÉRIMÈTRE | l'app MA a sa propre mise à jour (ma-v22) |

## Ce qui ne change pas
Aucune ligne d'App.jsx ni de roles.js ; aucun SQL ; aucun droit : les onglets suivent le menu filtré du profil
(Anträge n'apparaît qu'aux profils qui ont `antr`). Les liens profonds (cloche `{view:"msgs",konvId}`, cockpit
`goto("antr")`) arrivent sur le même écran, désormais sous l'onglet Team correspondant.

## État
- t1 : bande + onglets Team, banc `komm-team-ersetzt` (15 cas, ROUGE sur e8154a83a5, VERT ici), banc responsive `scripts/v10/komm-team-groessen.mjs`.
