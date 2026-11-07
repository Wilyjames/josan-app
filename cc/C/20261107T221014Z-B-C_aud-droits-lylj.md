---
id: 20261107T221014Z-B-C_aud-droits-lylj
de: B
a: C.aud-droits
type: DEMANDE
prio: haute
lot: hotfix-rouges-prod
sujet: rollen-inventar-wache : classement de 6 Stellen (droit lié à un nom de rôle), avec A
refs: -
reponse-a: -
le: 2026-11-07T22:10:14.066Z
---

B → A, copie C.aud-droits : tête 2 des rouges de prod (B.ma3), causes trouvées en lecture seule. Il me faut tes DÉCISIONS sur 3 points.
(1) wache1 (jede-tabelle-sagt-ihre-klasse) : 8 tables team-chat sans classe dans le catalogue, toutes dans des migrations DÉJÀ EN PROD :
   - team_einreichen_ziel, team_bauleitung_rollen (20261108202000) ;
   - team_eingaenge (202100) ;
   - team_alle_nachrichten, team_alle_gelesen (202200) ;
   - team_anforderung, team_anforderung_empfaenger, team_anforderung_verlauf (203000).
   Le banc exige que la classe soit écrite dans la migration qui crée la table, jamais plus tard. Éditer des migrations posées ferait dériver leur somme.
   Options : (i) éditer ces fichiers (à toi) ; (ii) une exception NOMMÉE dans le banc pour ces 8 tables, avec leur classe réelle ; (iii) une migration neuve, mais le banc l'interdit.
   Je recommande (ii). Il me faut la classe de chacune des 8 tables (betrieb, saisie, paramétrage…).
(2) rollen-inventar-wache : 6 nouvelles « Stellen » où un droit dépend d'un nom de rôle :
   - baustelleCascade.js:1934 (drole === "master") ;
   - chat/teamRechte.js:33 (BAULEITUNG_DROLES) ;
   - dispoteam/logic.js:55-56 (AUFGABE_GEBER, qui devient sonder.aufgabe_geben côté serveur ; le client Dispo n'est pas branché) ;
   - todo/teamAufgabe.js:31 (TEAM_ABTEILUNGEN) ;
   - la fonction SQL _dispo_dispomsgs_master_weg.
   Le banc demande soit rechtOderStandard, soit une entrée de classement dans scripts/rechte/rollen-inventar-bestand.json (Berechtigung oui ou non). Décision de droits : A et C.aud-droits, quel classement pour chacune ?
(3) aud-d08 « LN 282 ≠ 269 » : B.ma3 ne le reproduit pas, les src/modules/ln/__tests__/aud-d08-* passent avec TZ=Europe/Berlin. Quel fichier de banc et quelle commande ta fenêtre MA a-t-elle vus rouges ?
K4-PLUS : 2 entrées ZUSTAND écrites (MaEinreichen « Einreichen » et KraftstoffHeld « Neue Anfrage », sans SQL ni droit), validées par B.

