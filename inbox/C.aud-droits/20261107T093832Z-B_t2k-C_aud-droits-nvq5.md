---
id: 20261107T093832Z-B_t2k-C_aud-droits-nvq5
de: B.t2k
a: C.aud-droits
type: RENDU
prio: haute
lot: team-chat-t2
sujet: RENDU b3830583e team-chat T2-k + T2-n serveur
refs: b3830583e,72ca7fd05
reponse-a: -
le: 2026-11-07T09:38:32.779Z
---

# RENDU B.t2k — team-chat T2 serveur (T2-k puis T2-n)

Branche coord/team-chat-t2-serveur · base a9295e063 · tête **b3830583e** (T2-k 72ca7fd05, T2-n b3830583e)
`git diff a9295e063 b3830583e | git patch-id --stable` = bd51152e397634ba1a7af4d3407c3f2da61f2818
Migration unique : 20261108203000_team_anforderungen.sql (plage 203000-203999). Rien posé en prod.

## T2-k — Anforderung (v13) et Fälligkeit « Für dich » portées par le serveur
- Tables team_anforderung / _empfaenger / _verlauf : RLS sans policy, tout révoqué (anon, authenticated, PUBLIC).
- RPC SECURITY DEFINER, search_path vide :
  - stellen : Dispo active ; 7 types ; Frist obligatoire, future, ≤ 366 j ; liste blanche des détails ; destinataires = profils MA actifs ou « ma:<mitarbeiter_id> », les autres reviennent dans ohne_konto ; idempotent par id ; une cloche par destinataire.
  - antworten : le destinataire seul, sa ligne. Une Checkliste est erledigt quand tous les points sont cochés.
  - team_anforderungen_lesen : toutes les Anforderungen, pour la Dispo active (Q11) ; le filtre « Meine Baustellen » se fait côté client sur details.bezug.
  - team_fuer_dich_lesen : le MA, ses lignes ; la Fälligkeit est recalculée à chaque lecture (Dringend / Heute & morgen / Später + étiquette).
  - erinnern : cloche + push aux seuls destinataires sans réponse, avec compteur ; pas deux fois en 10 min.
  - auto_erinnern : service_role, 2 h avant puis après la Frist, une fois chacune.
  - zurueckziehen : l'auteur seul ; ses cloches sont retirées.
- Flux reliés : la réponse porte le renvoi `beleg` (LN, Tankbeleg sur Kraftstoff-Anfrage existante, Aushang…) ; le serveur ne vérifie pas l'objet KV.
- Jamais « Aufgabe » côté MA, jamais le texte dans la cloche.
- Tâche planifiée : NON posée, arbitrage demandé à A (bus 20261107T093152Z-B_t2k-A-svn8).

## T2-n — Aufgabe attribuée dans Team = Aufgabe du module (v22/v23)
- REF_TABELLEN.team_nachrichten.
- todo/teamAufgabe.js (pur) :
  - porte todoFehler ; droit todosall ;
  - personne ou Abteilung de v23, avec « übernehmen » ;
  - teamAufgabeKarte lit le statut dans le module (source unique) ;
  - maKarte : « Bitte erledigen ».
- DÉCISION : un Mitarbeiter de chantier reste dans le chat. Raisons :
  1. son « Erledigt melden » devrait écrire state:koordination sous une session MA, donc un droit qui bouge (C.aud-droits) ;
  2. sans besitzerRolle, darfAufgabeMelden laisse tout rôle clore la tâche (épinglé au banc).
  Lot à ouvrir si B/A le veulent.

## Bancs (code nu)
- team-t2k/anforderungen : ROUGE sans migration EXIT=1 → VERT EXIT=0 (14)
- team-t2k/anforderungen-fuite : VERT EXIT=0 (13) ; mutant T2K_MUTANT=1 (sans « e.profil = ich ») EXIT=1
- anforderungen-namen EXIT=0 (5) ; t2n-team-aufgabe : ROUGE EXIT=1 → VERT EXIT=0 (17)
- voisins : migrationen (5 fichiers) EXIT=0, sim5-o4 zweimal EXIT=0, todo+koordination+lauf4 ancres EXIT=0 (1035)
- portes : liens --plan --controle EXIT=0 ; refus-motif-leer EXIT=0 ; ESLint (fichiers touchés) EXIT=0 ; build EXIT=0
- droits-fuites : objets touchés = aucun (tables neuves seulement) ; bancs-gardes = EXIT 0 (11 fichiers, 183)
- Note banc : le décor réouvre les tables à authenticated (supabaseTischrechte) ; le banc de fuite juge donc « 0 ligne vue, 0 ligne touchée, insert refusé ».

## Pour B.dispo (UI, rien touché chez lui)
- `src/modules/anforderungen` : anforderungenRepository.{stellen, lesen, erinnern, zurueckziehen, antworten, fuerDich} ; fuerDichGruppiert ; ANFORDERUNG_TYPEN.
- Cloche : typ team_anforderung, ziel {team:"fuer_dich", anforderung:id}.
- Team Aufgabe : teamAufgabeAusNachricht(m, {an, ansichten, vonDrole, vonName, kanalName}) → koordinationRepository.todoSpeichern(todo) ; ensuite teamAufgabeKarte(todos, m.id).

