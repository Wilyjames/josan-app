# Lot team-dispo-server (part B.k7) — 240400 Umfrage et Termin dans les fils Dispo — voie HOTFIX

Base : prod coord/hotfix-accueil 06626b3822 + coord/ma-chat-termin 75a9b81cb1 (220300, B.ma2, pas encore en prod).
Commande : B (après la relecture en pair de 240100/240200 de B.k5). Contrat : TEAM-DISPO-SERVER-VERTRAG.md (B.k5).

## Livré (branche coord/team-dispo-server-k7)
- `supabase/migrations/20261108240400_team_dispo_umfragen_termine.sql` :
  - CHECK de `schluessel` de ma_chat_umfragen et de ma_chat_termine élargi à dispo:dm:<a>:<b> (trié), dispo:gruppe et team:gruppe:<uuid> ;
  - porte _dispo_chat_faden_mitglied ;
  - 8 RPC dispo_chat_*, de mêmes formes que ma_chat_*.
  Aucune fonction ma_chat_* réécrite, aucune table neuve (classes déjà posées en 220100/220300), pas de DELETE, pas de trigger.
- Banc : `src/__tests__/team-dispo-k7/umfragen-termine-pglite.test.js`, 19/19, 8 mutants tués.

## Dépendances de pose
APRÈS 220100 (prod), 220300 (B.ma2) et 220400 (B.ma2, archivage des vocaux : ne touche pas ces tables). Garde ① : arrêt net si 220300 est absente.

## État
- 08.11 : RENDU. Banc 19/19, 8 mutants. Bancs EXIT 0 : ma-chat-plus (B.ma2, mêmes tables), team-gruppen,
  dispoteam-gruppe, droits-fuites, rechte, rechte-niemand, w4, kv-droits, team-t2k. wache1 EXIT 1 = rouge IDENTIQUE
  à la base (8 tables team_* d'autres lots ; 240400 ne crée aucune table). ESLint 0 sur les fichiers touchés, total 200.
- 08.11 : ACCEPTÉ en droits (C.aud-droits 6d05). DELTA : prod d74040e7a0 fusionnée, manifest-abweichungen ausstehend += 220300 et 240400 (m02 vert),
  2 cas de banc (partie de DM désactivée/Testkonto → 42501 ; clés hors forme → 23514), contre-preuves M9 et M10 ; banc 22/22, 10 mutants. ANKER vert.

---

## Lot y6dp — team-dispo-server-k7 (B.k7-s) — 7 manques serveur Team Dispo (KOMM-DESIGN-4)

Décision de A. Base : coord/hotfix-accueil a0914353a2 (fast-forward de 48c4cdc3a7). Plage 20261108260500-260999. Rien n'est appliqué.
Ordre : e, c, b, a, d, f, g. Constat lu (jamais fusionné) : KOMM.md sur claude/komm-design 54b82c6cde.

## Migrations
| Pt | Version | Objet | Banc | Contre-preuve |
|---|---|---|---|---|
| e | 260500 | dispo_gruppe_senden : + frage / aufgabe / erinnerung (champs vérifiés, aufgabe = sonder.aufgabe_geben) | team-dispo-server-k7/gruppe-arten-pglite 10/10, 4 mutants | 8 rouges sans 260500 |
| c | 260600 | team_alle_nachrichten + art/dringend/frist ; team_alle_senden(id, jsonb) ; team_alle_erledigt + team_alle_erledigt_setzen ; team_alle_lesen typé | team-dispo-server-k7/alle-typisiert-pglite 9/9, 4 mutants | 9 rouges sans 260600 |
| b | 260700 | team_reaktion_* : clé 'team:alle' (porte team_alle_mitglied) ; retrait Alle = emoji null | team-dispo-server-k7/reaktion-alle-pglite 8/8, 4 mutants | 7 rouges sans 260700 |
| a | 260800 | team_alle_lesen + drole (code, Dispo ; le client l'écrit avec DROLE_LABEL) / funktion (1re de la fiche Stammdaten, MA) | team-dispo-server-k7/alle-rolle-pglite 7/7, 3 mutants | 6 rouges sans 260800/260900 |
| d | 260900 | team_alle_lesen + leser (nombre de lecteurs de MES messages, l'auteur exclu, jamais qui) | team-dispo-server-k7/alle-leser-pglite 5/5, 2 mutants | 5 rouges sans 260900 |
| f | 260950 | team_gruppen_meine : letzte.wer/mein + ungelesen ; table team_gruppen_gelesen (repère « lu jusqu'à », classe betrieb) + team_gruppe_gelesen_setzen | team-dispo-server-k7/gruppen-liste-pglite 8/8, 3 mutants | 8 rouges sans 260950 |
| g | 260960 | dispo_status_lesen() : la LECTURE du statut choisi (écriture = dispo_status_setzen 150050, existante) pour les membres actifs de la Dispo ; expiré caché ; jamais d'e-mail | team-dispo-server-k7/dispo-info-status-garde-pglite 8/8, 4 mutants | 4 rouges sans 260960 |
| xq1a | 260970 (provisoire) | dispo_gruppe_erledigt (coche personnelle, classe betrieb) + dispo_gruppe_erledigt_setzen(p_id) ; dispo_gruppe_lesen + erledigt (le mien) | team-dispo-server-k7/gruppe-erledigt-pglite 10/10, 5 mutants | 10 rouges sans 260970 |

## Décidé (pas demandé)
- xq1a (décision B) : « erledigt » de GROUPE = groupe Dispo « Ganzes Team » (seul groupe à Erinnerung) ; pas de type Erinnerung ajouté aux groupes Team.
- f : un repère « lu jusqu'à » par membre et groupe (avance seulement, pas de DELETE, pas de cascade) ; ungelesen part de mon entrée (m.seit) ; offen reste les confirmations.
- a : la funktion d'un MA est montrée à tout membre du fil, comme son prénom (étiquette de poste, D6) ; rien d'autre de la fiche. t2i : la liste des clés d'un message Dispo gagne « drole ». CORRIGÉ : plus de team_drole_label (des noms de rôle en dur en SQL faisaient rougir rechte/rollen-inventar-wache, et doublaient roles.js) ; le serveur rend le code.
- b : clé dédiée 'team:alle' dans team_reaktionen (pas de table neuve) ; AUCUN DELETE neuf : sur Alle, le retrait met emoji à null (colonne rendue nullable) ; le DELETE de 203100 pour chat:konv est recopié inchangé. Les portes team_alle_mitglied et team_dispo_konto/team_ma_konto ont les mêmes règles : mutants R1/R4 retirent les deux.
- c : « erledigt » personnel et définitif (consigne à chacun ; décocher = DELETE) ; droits inchangés, tout membre peut envoyer Erinnerung/Dringend (D6), aucun push (décision 202200). L'ancienne team_alle_senden(id, text) reste.
- e : sichtbarAb = instant affiché, la carte n'est pas cachée avant (pas de réécriture de dispo_gruppe_lesen, que 260400 réécrit ailleurs) ; pas de réponse de groupe ni d'« erledigt » de groupe (le manque dit « accepte »).
- e : le PDF (240500) suit DATEI_ARTEN ∩ arts du groupe → nachricht, frage, aufgabe, empfehlung. Mutant A4 de gruppe-anhang aligné sur la nouvelle garde (même mutation).

## État
- 08.11 : e vert (260500).
- 08.11 : b vert (260700) ; team-reaktionen vert.
- 08.11 : c vert (260600) ; t2i vert (une Nachricht garde ses 8 clés).
- 08.11 : bases coord/hotfix-accueil ed3ae15da2 puis 773e16f301 fusionnées (ordres de B) ; manifeste = ausstehend de la base + 260500/600/700 ; m02 vert.
- 08.11 : RENDU paquet 1 (e, c, b) à C.aud-droits. Bancs-gardes verts sauf wache1 = les 8 tables team_* de la base ; eslint . = 200.
- g : d'abord « aucune migration » (l'écriture 150050 existe), puis le banc a montré que la LECTURE manque (state:dispoprofiles fermée à teamleiter/einsatzleiter, dispo_team_konten sans statut) → 260960 dispo_status_lesen, signalé à B. Mutant « sans rôle disposition » sur setzen survit : la matrice d'écriture de state:dispoprofiles arrête aussi le MA (deux gardes) ; retiré du banc.
- 08.11 : a vert (260800) ; t2i aligné (+ rolle) ; m02 vert.
- 08.11 : d vert (260900) ; m02 vert.
- 08.11 : f vert (260950) ; m02 vert ; wache1 = les 8 tables de la base.
- 08.11 : base 9f5a2c069c fusionnée (CSS seul). a corrigé : code du drole au lieu du libellé (rechte vert).

## API pour le client (KOMM-6, B1-r4) — rien n'est posé tant que A ne l'a pas fait
- **e · groupe Dispo / « Ganzes Team »** — `dispo_gruppe_senden(p_id text, p_inhalt jsonb)` → `{id, neu}`. p_inhalt en plus de 240500 :
  - `{art:'frage', text, antworten:[2..4 chaînes ≤ 40]}` ;
  - `{art:'aufgabe', titel, faellig?:'AAAA-MM-JJ', text?}` (droit sonder.aufgabe_geben, sinon 42501) ;
  - `{art:'erinnerung', text, sichtbarAb:<instant>}` (rendu en ISO UTC) ;
  - `dringend:true` sur toute art.
  Lecture : `dispo_gruppe_lesen` rend inhalt tel quel (art, antworten, faellig, sichtbarAb, dringend). 22023 = contenu refusé.
- **c · fil Alle typé** — `team_alle_senden(p_id text, p_inhalt jsonb)` → `{id, neu}`, avec `{text, art?:'nachricht'|'erinnerung', frist?:'AAAA-MM-JJ' (obligatoire pour erinnerung, interdit sinon), dringend?:true}`. L'ancienne `team_alle_senden(p_id, p_text)` reste.
  `team_alle_erledigt_setzen(p_id text)` → boolean (true si neu ; 22023 si ce n'est pas une Erinnerung vivante).
- **team_alle_lesen(p_seit?)** → `{nachrichten:[…], zaehler:{dispo, baustelle}}`. Chaque message : `id, ts, wer, seite ('dispo'|'baustelle'), mein, text, zurueckgezogen, gelesen`, et en plus seulement quand c'est vrai :
  - c : `art:'erinnerung', frist, erledigt` (le mien) ; `dringend:true` ;
  - a : `drole` (auteur Dispo : le code, à écrire avec DROLE_LABEL) ou `funktion` (auteur MA : 1re funktion de sa fiche, brute, ex. « SAKRA ») ;
  - d : `leser` (mes messages seulement) = nombre de lecteurs, l'auteur exclu. « Lu par tous » côté client : `leser >= zaehler.dispo + zaehler.baustelle - 1` (un lecteur parti depuis compte encore, d'où ≥).
- **b · réactions sur Alle** — `team_reaktion_setzen('team:alle', <id message Alle>, emoji|null)` ; `team_reaktionen_lesen('team:alle')` → lignes `{nachricht_id, emoji, anzahl, meine, namen}`. Six emojis fixes ; null = retirer.
- **f · liste des groupes Team** — `team_gruppen_meine()` : chaque groupe en plus `letzte:{text, am, wer, mein}` et `ungelesen` (int) ; `offen` = confirmations dues, inchangé. `team_gruppe_gelesen_setzen(p_gruppe uuid)` → timestamptz (à appeler à l'ouverture du fil).
- **xq1a · Erinnerung du groupe Dispo** — `dispo_gruppe_erledigt_setzen(p_id text)` → boolean (true si neu ; 42501 hors Dispo ; 22023 si ce n'est pas une Erinnerung vivante) ; `dispo_gruppe_lesen` rend `erledigt` (le mien) sur chaque Erinnerung vivante.
- **g · statut Dispo (Profil « Info »)** — écrire : `dispo_status_setzen(p_text, p_emoji, p_bis?)` (150050, existant) ; lire : `dispo_status_lesen()` → `[{id, wer, status:{text, emoji, bis}}]` ou null hors Dispo ; statut expiré caché. Sous viewAs : ne pas l'appeler pour écrire ; la lecture n'écrit rien.
- 08.11 : RENDU paquet 2 (a, d, f, g) à C.aud-droits (kkpw), tête c4f434bd08. Bancs-gardes verts sauf wache1 = les 8 tables de la base ; eslint . = 200. Ordre de pose : 260500 → 260960, après 773e16f301.
- 08.11 : paquet 1 ACCEPTÉ (16/16). Paquet 2 ACCEPTÉ SOUS CONDITION (C 9p9o, B qpww) — delta : base 162c6977e6 fusionnée ; g-liste-ma (+ mutant L3), f-table-grant (migration rejouée après les droits par défaut ; mutant F5), g-bis-illisible (« demain »), a-funktion-dispo (+ mutant A4), pastille : 260950 ungelesen après greatest(l.bis, m.seit) (+ cas membre revenu, mutant F4).
- 08.11 : 260970 vert (dispo_gruppe_erledigt_setzen) ; m02 vert ; wache1 = les 8 tables de la base.
- 08.11 : a6ww — ⑤ admet le SEUL appelant ProfilPanel → kommServer.statusLesen gardé par « if (nurLesen) return » (juge _status-lesen-aufrufer.js, commentaires ignorés ; mutants M1-M4) ; contre-preuve réelle : le code KOMM actuel (git show, non fusionné) donne 1 violation (appel non gardé). Banc de contrat vertrag-pglite + module _vertrag.js (clés exportées pour KOMM) ; mutant V1 tué.
- Ordre de pose (dépendances) : AVANT KOMM → 260500 (e, groupe Dispo), 260600 (c, fil Alle typé), 260950 (f, liste des groupes) ; puis 260700 (b), 260800 (a, exige 260600), 260900 (d, exige 260800), 260960 (g), 260970 (xq1a).
