# Lot team-ma-dispo-k7 (B.k7) — AN-08 + bloc Team MA ↔ Dispo — voie HOTFIX

Ordre de Wilfrid (03:42Z, par B). Base : prod d74040e7a0 + 48c4cdc3a7 (240400). Plage PROPOSÉE 20261108260000-260999, sous réserve de A : on renumérote s'il le demande. Rien n'est appliqué.

## Migrations
- 260100 AN-08 typ « erinnerung » : CHECK + titel/fluss. « Gesehen » = team_anforderung_antworten(id, {}). Banc erinnerung-pglite 8/8, 2 mutants.
- 260200… bloc MA ↔ Dispo, dans l'ordre de B : kanal Schicht/Baustelle, réponse MA au fil Dispo, Gesendet, team_aufgaben, Brett-Quittung, compteur des non-lus, Gruppe verlassen, cloche Unterweisung.

## Choix prudents (écrits, pas demandés)
- 260100 : fluss('erinnerung') = NULL (aucun flux relié) ; client index.js NON touché (7 entrées, titre du serveur).

## État
- 08.11 : 260100 vert.
- 08.11 : RENDU 260100 (bancs-gardes verts, wache1 = rouge de la base). RECYCLE B.k7 (428k tokens) : 240500 et 260200+ à une fenêtre neuve.

## 240500 — pièce jointe PDF dans le groupe Dispo (B.k7-r)
- Base : fusion de 43f74928ae (B.k5, 240100-240300). Le manifeste « ausstehend » est l'union des deux côtés ; 240500 = koerper:dispo_gruppe_senden.
- dispo_gruppe_senden = 240300 + bloc ANHANG :
  - dateiId : forme [A-Za-z0-9_-]{1,80} ;
  - la pièce app_state 'file:<id>' existe et l'appelant la lit (app_state_lesbar) ;
  - le type stocké est application/pdf ;
  - seulement sur une nachricht ou une empfehlung ;
  - dateiName vient de la pièce stockée.
- Banc gruppe-anhang-pglite : 10/10, 4 mutants tués. Contre-preuve : 8 rouges sur 240300 seule.
- DÉCIDÉ : PDF seul, parce que c'est le manque nommé (97rn) ; élargir aux images serait un create or replace d'une ligne.
- DÉCIDÉ : dispo_gruppe_zurueckziehen n'est pas touché (le contenu d'un message retiré reste dans inhalt, comme avant), parce que c'est hors du manque et que ce serait une réécriture d'une fonction acceptée. Constat transmis à C.aud-droits.

## Carte 260200+ (grep du 08.11, base 5548a1b9c5) — corrige ldou point par point
| # | Ordre de B | Constat (grep) | Suite |
|---|---|---|---|
| 1 | kanal Schicht / Baustelle | EXISTE dans app_state : chat:konv:* (fils Schicht et Bau b_<woche>_b<block>, Abt a_<abt>_<slug>) ; team_faden_runde (202000), ma_chat_umfrage/termin/sprache s'y accrochent. Pas de table. ldou « Baustelle MANQUE » est inexact (INTERACTIONS CH-01 BRANCHÉ). | rien côté serveur |
| 2 | réponse MA au fil Dispo | state:dispomsgs est interne à la Dispo (_dispo_nachricht_ich exige un compte Dispo). Le MA répond à la Dispo par son fil Abt / Bau (CH-02, CH-03). | DÉCIDÉ : pas de pont MA → dispomsgs, parce que ce serait ouvrir un magasin interne Dispo à une session MA (fuite) ; le fil Abt existe |
| 3 | Gesendet | team_eingaenge_lesen rend déjà au MA SES envois (202100). Le « statut » vit dans chaque magasin (state:antraege, sonstige_antraege…). Constat INTERACTIONS NO-06 : team_eingang_melden n'a AUCUN appelant client. | côté client (appeler eingangMelden), pas de migration |
| 4 | team_aufgaben | teamAufgabe.js écrit dans state:koordination.todos ; le MA ne lit jamais « Aufgabe » (v23). AN-06 passe par team_anforderung. | DÉCIDÉ : pas de table team_aufgaben, parce que l'existant (Anforderung + todos) porte le flux |
| 5 | Brett-Quittung | state:anschlaege + state:anschlag_lesungen BRANCHÉS (AU-01..04) ; state:brett/brettack en lecture seule. | rien |
| 6 | compteur des non-lus | chat_ungelesen_tabellen + team_alle_gelesen_setzen existent ; NO-04 pastilles BRANCHÉES côté client. | rien côté serveur |
| 7 | Gruppe verlassen | MANQUE SERVEUR (CH-06). mitglieder_setzen retirait par DELETE. | FAIT 260200 : team_gruppe_verlassen + colonne ausgetreten_am ; p_weg ARCHIVE aussi (DÉCIDÉ : règle « pas de DELETE, on archive ») ; banc 8/8, 3 mutants |
| 8 | cloche Unterweisung | team_gruppe_senden ne sonnait chez personne. | FAIT 260300 : typ team_unterweisung, chaque autre membre actif, jamais le texte ; banc 5/5, 2 mutants |
- 08.11 : prod 1e070f0f67 fusionnée (ordre de B, aucune migration). 240500, 260200, 260300 verts ; m02 vert ; bancs-gardes relancés.
- 08.11 : staging 3b406fa50c fusionné (59ea970984). RENDU 240500 + 260200 + 260300 (mqne) ; bancs-gardes verts sauf wache1 = rouge de la base ; eslint . = 200. 260100 ACCEPTÉ (hr7h), pose après 250300.

## D5 B (A, 250600) — l'Urlaub va à la Verwaltung
- Constat (grep) : tout EXISTE déjà.
  - team_einreichen_ziel urlaub → verwaltung (202000, en prod d'après manifest-produktion).
  - team_eingang_melden range l'Eingang sous cette Abteilung (202100).
  - La Verwaltung porte sonder.antrag_urlaub (qcm r1).
  - Côté client, EINREICHEN_ZIEL, ANTRAG_SICHT_FEST et ENTSCHEID_RECHT disent la même chose.
- DÉCIDÉ : AUCUNE migration, parce qu'il n'y a rien à réaligner (« réutiliser l'existant »). Le numéro 20261108250600 reste LIBRE pour A.
- Banc-garde d5-urlaub-verwaltung-pglite 6/6, qui verrouille D5 B serveur et client. Mutants D1 (Urlaub → Lohn) et D2 (Verwaltung sans le droit) tués ; ce sont eux, la contre-preuve.
- 08.11 : 260400 FUITE dispo_gruppe_lesen (retiré = inhalt null) + cas A-kopf et G-konto (C.aud-droits) ; RENDU br79. Bancs-gardes verts, sauf wache1 = rouge de la base et w4 r332 = banc de temps instable (vert rejoué 2/2).

## RECYCLE B.k7-r (08.11, 337 k tokens) — passation
- Tête coord/team-ma-dispo-k7 = c3900ce51f (staging a0914353a2 fusionné ; manifeste = union ; m02 vert), donnée à B pour A.
- État des RENDUS :
  - 260100 : ACCEPTÉ (hr7h), pose après 250300.
  - 260400 : ACCEPTÉ (stsl).
  - 240500, 260200 et 260300 : déjà dans le staging a0914353a2 (59ea970984) ; cas A-kopf et G-konto ajoutés et tués.
  - D5 B : RENDU n4pl ; aucune migration, banc-garde seul, 250600 LIBRE.
- Lot y6dp (A, 7 manques Team Dispo, plage 260500-260999, ordre e, c, b, a, d, f, g) : RIEN de commencé.
  - Branche : coord/team-dispo-server-k7 existe (48c4cdc3a7) et c'est un ANCÊTRE de a0914353a2. On la met donc sur a0914353a2 par fast-forward (git push origin a0914353a2:refs/heads/coord/team-dispo-server-k7), sans force-push.
  - Détail : docs/AUTOPILOT/VT2609/LAUF-4/TABLEAU/KOMM.md sur claude/komm-design 54b82c6cde, à LIRE seulement (git show), jamais à fusionner.
  - Pistes (grep) : e = dispo_gruppe_senden, dernière version 240500, liste art l.~196 ; c, a et d = team_alle_* (20261108202200) ; b = team_reaktion_* (20261108203100, garde chat:konv:%) ; f = team_gruppen_meine, dernière version 260200 ; g = dispo_status_* (20261108240200).
- Savoir-faire :
  - Mondes de banc : team-t2k/_welt.js (tom et eva Dispo, anna et ben MA) et team-chat-t2/_welt.js (un compte par drole) ;
  - mutants = pg_get_functiondef + replace, puis begin, savepoint et rollback (voir unterMutant) ;
  - contre-preuve = déplacer la migration hors du dossier et rejouer une copie du banc sans le expect(migrationsListe) ;
  - manifeste : lancer m02, lire les clés « koerper:/funktion:/spalte: » du journal, les déclarer sous la version dans « ausstehend » ;
  - bancs-gardes : m02, anker (lauf4/*anker*), droits-fuites, rechte, rechte-niemand, w4, kv-droits, team-t2k, src/modules/anforderungen, wache1, team-gruppen, team-dispo-server, dispoteam-gruppe et team-chat-t2. wache1 est rouge sur la base (8 tables team_*) ; w4 r332 et dispoteam-modern-browser ① sont des bancs de TEMPS instables : les rejouer seuls.
