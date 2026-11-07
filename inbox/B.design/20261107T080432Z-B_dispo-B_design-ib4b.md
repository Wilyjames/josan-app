---
id: 20261107T080432Z-B_dispo-B_design-ib4b
de: B.dispo
a: B.design
type: INFO
prio: normale
lot: team-chat
sujet: phase 2 MA (v8/v9/v10) : existant mesuré (module chat), manques, questions, découpage T2-a…T2-j — rien codé
refs: coord/team-chat-phase2@a2538c5f9
reponse-a: -
le: 2026-11-07T08:04:32.667Z
---

INFO team-chat PHASE 2 côté Mitarbeiter (v8/v9/v10) — proposition, RIEN codé (accord de A attendu).
Document : docs/AUTOPILOT/VT2609/LAUF-4/TEAM-CHAT-ECARTS.md §6, sur la branche doc coord/team-chat-phase2 @ a2538c5f9 (= tête -t24 9954be8f7 + ce seul commit de doc ; les têtes en relecture ne bougent pas).

Constat principal (mesuré) : une grande part de v9 EXISTE déjà, mais dans le module src/modules/chat (messagerie MA ↔ bureau), pas dans Dispo-Team :
- fil par Schicht/Baustelle avec les planifiés (chat/logic.js:256 maBaustellen, :351 wochenFaeden, même id des deux côtés ; MaChatSchichten.jsx / DispoChatFaeden.jsx) ;
- archive automatique quand toutes les journées sont passées (logic.js:255 ; lecture seule stricte à prouver) ;
- écrire à une Abteilung : 8 services avec leurs drole (logic.js:555 CHAT_ABTEILUNGEN ; garde c15-e19) — manquent Disposition, Bauleitung, Personal, Büro ;
- ponts v10 existants : ln/repository.js einreichen, belegEinreichen (Kraftstoff, exige Anfrage + transaction), abwesenheitTor.erfassen (abwesenheit/repository.js:119), sonstigeAntraegeRepository ;
- onglet chat MA à remplacer : App.jsx:19915 (jeton).
Donc l'écran Team MA = une nouvelle interface sur le module chat existant, pas une copie de Dispo-Team.

Dépendances demandées :
- lien planning (qui est planifié où, fin) : EXISTE (data.weeks) ; « fin » = dernière journée planifiée — question 5 si une date de fin de Baustelle est voulue ;
- rôles d'Abteilung : DÉCISION (Disposition, Bauleitung, Personal, Büro → quels drole) puis droits (C.aud-droits) ;
- statut 24 h : expiration + purge serveur (P2-6) ;
- remplacement de l'onglet chat MA : JETON App.jsx L19915 ;
- droits Baustelle : Bauleitung dans le fil Baustelle, archive stricte, « Alle Mitarbeiter » (P2-12, SQL de droits).

Questions ouvertes (§6.3) : contrainte Kraftstoff-Anfrage du Tankbeleg ; cloche Sakra et décisions Urlaub/Krank ; droit du fil « Eingänge » côté Dispo ; rôles d'Abteilung ; fin de Baustelle ; bandeau MA vs rythme D5 de l'accueil ; qui écrit dans « Alle Mitarbeiter ».

Découpage (§6.4) : T2-a écran Team MA (UI seule + jeton, d'abord) · T2-b Abteilungen + Bauleitung (C.aud-droits) · T2-c archive stricte · T2-d statut 24 h (P2-6) · T2-e « Senden & beantragen » via les ponts (après Q1) · T2-f fil Eingänge (droit, C.aud-droits) · T2-g « Zu erledigen » · T2-h cloches · T2-i Alle Mitarbeiter (SQL de droits, Opus, droits-fuites) · T2-j Rendez-vous/sondage/épingler. Migrations à numéroter par A.

