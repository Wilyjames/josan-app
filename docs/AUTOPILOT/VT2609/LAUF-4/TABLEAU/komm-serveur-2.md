# Lot komm-serveur-2 (B.ks2) — KOMM serveur : Postfach Aktionen (B4), Markierte Nachrichten (B5), dringend non lu des groupes (B10)

Commande : A jin9 (bus inbox/B/20261108T092727Z-A-B-jin9), par B. Inventaire : origin/coord/inventaire-komm b8cddd0ba5,
INVENTAIRE-MANQUES-KOMM.md, B4 / B5 / B10. Base : coord/hotfix-accueil fcb152fd5a. Branche : coord/komm-serveur-2.
Plage PROVISOIRE 20261108270000-270999 : A donne les numéros définitifs. Rien n'est appliqué (ni prod ni staging).
Client : câblé par KOMM-7 chez A ; contrat dans `src/__tests__/team-dispo-server-k7/_vertrag.js` (POSTFACH, MARKIERT, B10).

## Inventaire des briques (envoyé à B avant écriture)
- Check-in Team-App = `ma_checkin_status` (208100). Il INFORME et ne compte aucune heure : la paie lit state:anwesen / state:ist → zeitbefund.
  `checkin_korrekturen` (0912) a une FK vers `public.checkins` (legacy) et ne peut pas servir ici → table sœur `team_checkin_korrekturen`.
- Absence = state:antraege (KV), que le planificateur lit. Précédent : krankAusDurchfuehrung (« eingereicht »). Écriture serveur : r33.
- Dokument-Anforderung = un type de plus de `team_anforderung` (précédent : « erinnerung », 260100).
- Schulung : state:verwaltung.schulungen (KV, Verwaltung, Kosten) ; `public.schulungen` est morte (D5) → table Team neuve `team_schulungen`.
- B5 : aucune brique. B10 : `team_gruppen_nachrichten` n'avait pas de « dringend » → la source est posée, puis le compte.

## Livré
1. `20261108270100_team_postfach_aktionen.sql` (B4) — banc `src/__tests__/komm-serveur-2/postfach-aktionen-pglite.test.js`.
   - `team_checkin_protokoll`, `team_checkin_korrigieren` : correction tracée (qui, quand, avant, après, motif), ajout seul ;
     `ma_checkin_status` n'est jamais réécrit ; la dernière correction fait foi ; aucun DELETE, aucun UPDATE de table.
     **La correction ne nourrit PAS la paie aujourd'hui** (state:anwesen / state:ist non touchés) : un pont vers la paie demande le propriétaire.
   - `team_abwesenheit_erfassen` : krank | abwesend, « eingereicht », quelle buero, kanal team_postfach. Le droit est celui
     de r32 (domaine abwesenheit ou zeitbefund : `app_state_feld_halt`) : aucun droit neuf ; un drole sans ce domaine reçoit 42501.
     Chevauchement → konflikt, rien n'est écrit ; version optimiste (PT409).
   - `dokument_anfordern` : CHECK + titel / fluss / details_rein recopiés à l'identique, avec une ligne de plus.
   - `team_schulung_erfassen` / `_archivieren` / `team_schulungen_lesen` : **droit neuf pour la Dispo** (inscription), archivage sans effacement.
   - Garde : `team_dispo_konto`. GF n'est pas ouvert (aucun helper GF côté Team).
2. `20261108270200_team_markierte_nachrichten.sql` (B5) — banc `markierte-nachrichten-pglite.test.js`.
   `team_markierungen` (RLS : SELECT « profil = auth.uid() » seul) ; markieren / entmarkieren (entfernt_am, sans DELETE) / markierte_lesen.
   Sources : gruppe, alle, dispo_gruppe ; + dm par le delta 270400 (ci-dessous).
2bis. `20261108270400_team_markierte_dm.sql` (delta B5, décision B 10:14Z) — banc `markierte-dm-pglite.test.js`.
   Clé = l'id du message dans state:dispomsgs (stable : dispo_nachricht_senden refuse une id connue ; aucune geste ne la change).
   Garde = la participation (_dispo_nachricht_beteiligt 'wer', 150400), compte Dispo actif ; bulle retirée et Erinnerung
   planifiée (destinataire) exclues. state:dispomsgs lu seulement. Manifeste : ausstehend 270400 (CHECK + 2 corps).
3. `20261108270300_team_gruppen_dringend.sql` (B10) — banc `gruppen-dringend-pglite.test.js`.
   Colonne `dringend` ; `team_gruppe_dringend_senden` (Verwalter seul) ; `team_gruppen_meine` + `dringend_ungelesen` ;
   `team_gruppe_lesen` + `dringend` par message. Aucune clé retirée. `GRUPPE_ZEILE` du contrat gagne la clé (vertrag-pglite suit).
- Manifeste : `supabase/baseline/manifest-abweichungen.json` ausstehend 20261108270100 (64), 270200 (24), 270300 (4) ;
  `db-manifest vergleich` EXIT 0. `koerper:team_gruppen_meine()` reste sous 260950 (déjà en attente).

## droits-fuites
droits-fuites : objets touchés = team_checkin_korrekturen, team_schulungen, team_markierungen (neuves) ; team_gruppen_nachrichten (+ colonne) ;
team_anforderung (CHECK) ; team_anforderung_titel / _fluss / _details_rein, team_gruppen_meine, team_gruppe_lesen (recopiées + une clé) ;
state:antraege (écrit par team_abwesenheit_erfassen, sous la garde trg_17 existante) ; 11 RPC neuves + 3 aides internes ; bancs-gardes = EXIT 0 (droits-fuites, kv-droits, rechte, rechte-niemand, team-chat-t2, team-dispo-server-k7 dont vertrag,
team-gruppen, team-ma-dispo-k7, team-t2k, team-reaktionen, w4, w2/m02, wache1, ma-heute-srv, modules/anforderungen, komm-serveur-2 :
179 fichiers, 2647 tests).

## État
- 08.11 : livré, 3 commits (B4, B5, B10). Bancs du lot : 29/29, 14/14, 11/11 ; contre-preuves KS2_ROT=1 rouges (27/29, 14/14, 11/11).
- 08.11 : décisions B 09:38Z / A wjga intégrées (file « zu prüfen » à quatre yeux + cloche Prüfer ; droits d'heures existants ;
  event_log de l'absence sans le type ; team_schulung_zuweisen + team_schulungen_verwaltung_lesen ; GF = chefin/master, couverte).
  Écarts VALIDÉS par B : quelle buero + kanal team_postfach ; GF couverte. Base 8af76ac805 fusionnée (conflit manifeste : union).
  Bancs : 40/40, 14/14, 11/11 ; KS2_ROT=1 : 38/40, 14/14, 11/11 rouges. Manifeste vergleich EXIT 0. ESLint 0. Bancs-gardes EXIT 0.
  RENDU à B.
- 08.11 : delta DM (270400). Banc 13/13, 6 mutants ; KS2_ROT=1 : 11/13 rouges (restent verts : les refus et « jamais écrit »).
  Gardes EXIT 0 (m02, wache1, droits-fuites, dispomsgs-garde, rechte-niemand, team-dispo-server-k7, komm-serveur-2 : 29 fichiers, 386 tests).
  Manifeste vergleich EXIT 0. ESLint 0. RENDU delta à B.
- (fait) REPRENDRE ICI (08.11, tête df69fe9c00) : lot complet. En attente des verdicts C.aud-droits / C.rel-trig (transmis par B), puis des numéros définitifs d'A (270100/270200/270300/270400 provisoires). Rien à coder d'ici là.
- 08.11 : verdict C.rel-trig kjyg (À CORRIGER) traité ; DM accepté (9as6) ; numéros DÉFINITIFS d'A (nv0a) = 270100/270200/270300/270400,
  ceux déjà en place (aucun renommage, manifeste inchangé).
  F1 : valeur effective = dernière correction CONFIRMÉE (übernommen) ; une ouverte → vorschlag par champ (korrektur, neu, wer, am) ;
  une verworfen ne compte jamais ; zeile et korrigieren lisent la même valeur (alt, ordre). F2 : X8 (feierabend sans vor_ort) et
  X9 (+30 h, ordre respecté) refusés au banc, leurs mutants tués. RESTRICT : korrekturen.profile_id et pruefungen.korrektur_id
  (DELETE d'un profil corrigé → 23001). B10 : dringend_ungelesen integer ≥ 0 (contrat A 98kp, vérifié au banc).
  Bancs 48/48, 14/14, 11/11, 13/13 ; KS2_ROT=1 : 46/48, 14/14, 11/11, 11/13 rouges. Gardes EXIT 0 (584 fichiers, 6113 tests,
  bugs947 compris). Manifeste vergleich EXIT 0. ESLint 0. RENDU à B.
- (fait) attente des relectures sur 6c282838db : rel-trig ACCEPTE (jmyo), aud-droits ACCEPTE SOUS CONDITION (3sig).
- 08.11 : conditions 3sig / wo0e traitées (M-entm-autre, DM-test, E1, ordre revérifié à « übernommen ») ; A 1g2b :
  zuweisen / archivieren = team_dispo_konto OU schulungen.write (jamais un Testkonto, écart validé par B). Bases ca77b2a1fa,
  407c22c317, 789859abbb fusionnées (manifeste : base + 270100…270400, koerper team_gruppen_meine → 270300). Bancs 55/55,
  16/16, 11/11, 15/15 ; KS2_ROT=1 : 53/55, 16/16, 11/11, 13/15. vergleich EXIT 0. ESLint 0. RENDU 6c7bfa72ae à B (gardes en cours).
- (fait) 08.11 B.ks2-r : 270600 (DÉFINITIF, C 9nou / rel-trig fnq1) — team_checkin_pruefung_entscheiden verrouille
  ma_checkin_status (for update) avant team_checkin_zeile. Banc checkin-entscheiden-verrou 4/4 ; KS2_ROT=1 3/4 rouges ; mutant
  sans verrou tué. Base hotfix 0b072c4552 fusionnée. RENDU 00c875ca7c. Gardes EXIT 0 (178 fichiers, 2736 tests).
- (fait) 08.11 B.ks2-r : 270700 (DÉFINITIF, A p9g3, pour KOMM-9) — surcharges p_ma « ma:<mitarbeiter_id> » de protokoll,
  korrigieren, abwesenheit_erfassen, schulung_zuweisen, schulungen_lesen ; résolveur team_postfach_ma_ref service_role seul ;
  délégation à la fonction uuid (inconnu → nil uuid : 22023 pour qui a le droit, 42501 sinon). _vertrag POSTFACH_MA (ajout).
  Banc postfach-aktionen-ma 18/18 ; KS2_ROT=1 17/18 rouges ; mutants M1-M3 tués. vergleich EXIT 0. ESLint 0.
  Gardes sur 978d4e8968 : 2753/2754, seul r332 (banc de temps, 100 ms contre 96) rouge sous charge, rejoué seul EXIT 0.
- (fait) RENDU 270700 (978d4e8968 + TABLEAU) envoyé à B. Attendre les verdicts rel-trig / aud-droits sur 270600 et
  270700 ; A pose au staging. Rien à coder d'ici là.

- (fait) 08.11 B.ks2-f : remarque F rel-trig xpq8 (C 2jrv) — le filtre team_postfach_ma était DÉJÀ dans team_postfach_ma_ref
  depuis 978d4e8968 : 270700 inchangé. Ajouté au banc postfach-aktionen-ma : ②b doublon de mitarbeiter_id (Testkonto plus
  ancien + profil non-MA plus ancien sur « anna-a ») → Anna résolue ; M4 filtre ôté → 22023. Filtre ôté dans 270700 : 2 rouges.
  Banc 20/20 ; KS2_ROT=1 19/20 rouges. vergleich EXIT 0. ESLint 0. Gardes EXIT 0 (77 fichiers, 880 tests).
- REPRENDRE ICI : RENDU (banc doublon) envoyé à B. Attendre les verdicts ; A pose au staging. Rien à coder d'ici là.