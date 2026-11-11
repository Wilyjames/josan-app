# RAPPORT — M2.s-chantier (branche m2/s-chantier-1111)

Poste : serveur du chantier (ln, projekte, dokumentation, dateien + stockage, unterkunft) : RLS, RPC, vues, index, lenteurs, idempotence.
Base : origin/claude/coord-trains-27-28-pamhni @2a8b95bc09 (candidate du train 30). Plage : 20261111421000–421999.

## 1. Fait
- 11.11 03:48Z — Inventaire tiré d'un monde pglite local (742 migrations + seed + droits de prod) : 399 tables/vues, 570 policies, 1196 index, 1359 fonctions. Domaines chantier : ~75 tables, 191 fonctions (151 SECURITY DEFINER).
- 11.11 03:53Z–04:40Z — Audit par domaine (ln · projekte+dokumentation · dateien+stockage · unterkunft) : 17 bancs neufs dans src/__tests__/m2-s-chantier/. Notes complètes (SQL proposé, preuves, « vérifié juste », « pas regardé ») : docs/m2-s-chantier-notizen/notes-{ln,pd,dat,uk}.md.
- 11.11 04:12Z — DEMANDE à A (bus, 20261111T041251Z-M2_s-chantier-A-ku67) : comptages kv_spiegel / schreib_zeile / tailles, pour la gravité des fautes conditionnelles.
- 11.11 09:12Z — WAGON S-CHANTIER-01 (= S-KOMM-01) commité SEUL : commit b0102d51b.

## 2. Fautes
« prouvé » = banc joué. Les fautes chez un autre propriétaire sont écrites en `it.fails` (banc vert au train, bascule le jour de la correction).
| n° | objet | nature | rôle(s) | preuve (banc) | propriétaire | état |
|---|---|---|---|---|---|---|
| S-CHANTIER-01 (=S-KOMM-01) | policy sakra_kanal_nachrichten_select (20260912160000:880-885) : `id` capturé par e.id, + 2e cause (RLS des destinataires) | FUITE messages personnels entre Mitarbeiter | tout compte à fiche MA | sakra-kanal-empfaenger-pglite (7/7, 0) | M2 | **corrigée** 421000 derrière read_from["sakra:empfaenger_nur"] AUS ; RENDU 1 envoyé (voir section RENDU 1) |
| S-CHANTIER-06 | policy de lecture de 8 miroirs `*_kv_*` : app_state_lesbar(quelle) par ligne | lenteur (qm 1 616 ms → 4 ms à 4 000 lignes) | 16 | spiegel-lesen-einmal-perf-pglite (4/4, 0) + pd-spiegel/uk-miroir (avant) | M2 | **corrigée** 421100 (même visibilité 8 tables × 16 rôles, pas d'interrupteur) ; RENDU 2 |
| S-CHANTIER-02 (ln-06) | app_state_feld_projizieren branche « karte » (trg_17) | lenteur QUADRATIQUE : state:ln 4 000 → 4 767 ms | Dispo sauf master | ln-kv-schreiben-perf (avant) + ln-kv-schreiben-linear-perf (après) | M2 | **corrigée** 421200 : 101 ms, même md5 |
| S-CHANTIER-03 (dat-01/02/03, pd-02, ln-10) | 11 policies *_schreiben des miroirs/archive | fuite en écriture (destruction/falsification) | 10–14 profils | spiegel-schreiben-fest-pglite (5/5) | M2 | **corrigée** 421300 derrière read_from["chantier:spiegel_fest"] AUS |
| dat-04 | foto:<maId> / foto:d:<email> (KV + bucket) | portrait d'autrui écrasable | 15 Dispo | dat-storage-bucket-pglite | M2 (SQL, AUS) | prouvée ; SQL (B) dans notes-dat.md |
| dat-05/06 | juges file:<id> relisent les gros blobs ; dateien_select par ligne | lenteur (×7 à ×191) | tous | dat-dateien-perf-pglite | M2 | prouvée ; correction non écrite |
| S-CHANTIER-07 (dat-07) | 6 FK sans index | index | — | fk-indizes-dateien-perf-pglite (6/6) | M2 | **corrigée** 421400 |
| S-CHANTIER-04 (pd-01, uk-05) | dokumentationen_select (miroir) ; unterkuenfte_select (copie, MA) | fuite en lecture (plus que la part KV) | 12 Dispo ; ma | spiegel-lesen-wie-kv-pglite (5/5) | M2 | **corrigée** 421500 derrière read_from["chantier:spiegel_lesen_wie_kv"] AUS |
| S-CHANTIER-11 (pd-03) | dokumentation/repository.js:1295 variante "" | doublon de version / refus à tort | teamleiter | pd-dokumentation-archiv-pglite | M1.c-projekte | FAUTE envoyée (bus 093516Z) |
| S-CHANTIER-09 (pd-04) | akten/dossiers_zeilen_setzen : rejeu = konflikt | idempotence | écrivains | zeilen-setzen-schon-pglite (5/5) + pd-projekte-rechte (avant) | M2 | **corrigée** 421700 (« schon »), umzug-u2 45/45 |
| pd-05 | trigger app_state_pj02 × projekte/repository.js:446 | demi-suppression (refus à tort) | statistiker | pd-projekte-rechte-pglite | M2 (SQL) | prouvée |
| S-CHANTIER-12/13 (pd-08/07) | dokumentation/repository.js:773, 1049 N+1 ; archive sans borne | N+1 / pagination | Dispo | pd-doku-wochen-n1, pd-spiegel-policy-perf | M1.c-projekte | FAUTE envoyée |
| uk-01 | app_state_listen_wache sans les 5 listes du logement | écrasement silencieux | 6 écrivains | uk-droits-16-pglite | M2 + Papierkorb (ext21) + A (schrumpfRefus.js) | prouvée ; PAS de correction AUS possible ainsi : une ligne de listen_wache (même scharf=false) déclenche l'archivage Papierkorb (trg_93) et state:unterkunft échoue sur papierkorb_domaene (23514), mesuré 11.11 ; à concevoir avec le propriétaire du Papierkorb |
| uk-02 | app_state : version non tenue côté serveur | idempotence | tous | uk-droits-16-pglite | M2 (AUS, à trancher) | prouvée |
| S-CHANTIER-16/17 (uk-06/07) | unterkunft/repository.js:61 boucles ; :1700 planErzeugen | N+1 | écrivains | uk-n1-lectures-ecritures | M1.r28 | FAUTE envoyée |
| S-CHANTIER-08 (uk-08) | mois clos du logement non gardé côté serveur | garde absente | 6 écrivains | unterkunft-monat-garde-pglite (6/6) + uk-droits-16 (avant) | M2 | **corrigée** 421600 derrière read_from["unterkunft:monat_garde"] AUS ; hygiene-base/c-eventlog ⑤ 72→73 : DEMANDE au chef (bus 095634Z) |
| ln-03/04/05/07/09/10/12/13 | RPC ln_* (idempotence), policies ln_* / sakra_* | divers (détail notes-ln.md) | voir notes | ln-rpc-garde-idempotenz, ln-rls-16, ln-appelants, ln-policies-perf | M2 / M1.r26 (JS : ln-11, ln-12) | prouvées |
| S-CHANTIER-18 (ln-09, ln-09bis) | sakra_kanal_nachrichten_insert (épinglé à la création), sakra_kanal_lesungen_eigene (« lu » sur l'invisible) | écriture hors règle | ma ; material… | sakra-schreiben-fest-pglite (4/4) + ln-rls-16 (avant) | M2 | **corrigée** 421800 derrière read_from["sakra:schreiben_fest"] AUS ; ln-10 couvert par 421300 |
| S-CHANTIER-19 (PR-lohn-l-03 partie 1) | RPC dokumente_offene_pflicht_zaehlen construit toute la liste des têtes pour rendre un compte | lenteur | lohn (badge Postfach), tous | offene-pflicht-zaehlen-perf-pglite (5/5) | M2 | **corrigée** 421900, sans interrupteur (même résultat, 16 rôles + MA, chemins calcul / Kopf-Stand / je_fiche) |
| S-KOMM-36 (de M2.s-komm) | policy nachrichten_select : ist_teilnehmer() par ligne | lenteur | tous (chat) | nachrichten-teilnahme-perf-pglite (6/6) | M2 | **corrigée** 423400, sans interrupteur (même lignes, 16 rôles + MA + compte sans Teilnahme ; fil archivé compris) |
| S-KOMM-30 (de M2.s-komm) | team_gruppe_lesen, team_alle_lesen, dispo_gruppe_lesen, team_tausch_lesen, team_anforderungen_lesen sans borne | lenteur | tous | komm-lesen-seite-pglite (4/4) | M2 + écrans | **corrigée côté serveur** 423410 : 5 RPC NEUVES « …_seite » (anciennes inchangées) ; FAUTES aux écrans ; glocke_meldungen en attente (corps changé par 423100 de s-komm, pas dans le train : DEMANDE 103813Z) |
| S-KOMM-32 (de M2.s-komm) | dispo_nachricht_senden : taille, ts du client, listes de destinataires sans borne | logique | Dispo | dispo-senden-reagieren-pglite (7/7) | M2 | **corrigée** 423420 derrière read_from["dispo:nachricht_grenze"] AUS ; existence des destinataires = décision |
| S-KOMM-33 (de M2.s-komm) | dispo_gruppe_reagieren : rejouer retire la réaction ; 23503 brut | idempotence | Dispo | dispo-senden-reagieren-pglite | M2 + M1.t-dispoteam | **corrigée** 423420 : surcharge neuve (p_id, p_emoji, p_an), l'ancienne inchangée ; FAUTE au client |
| S-CHANTIER-20 (mon RENDU 2) | 421100 rougit ext-domaenen/f2-dateien ① : le banc exige le texte « app_state_lesbar(quelle) » | banc d'autrui | — | f2-dateien 26/26 | chef | **réécrit** sur décision du chef (10:55Z), précédent sim5 ② : texte exact et complet de la nouvelle policy ; prouvé rouge pour using (true), l'ancienne forme et une autre forme ; commit à part f1001e2bc. Le banc est d'autrui (K4-F2) |
| S-CHANTIER-22 (421100, suite) | autres bancs d'autrui qui figent le texte « app_state_lesbar(quelle) » | banc d'autrui | — | voir à droite | chef | s1/s1-rls-fermer ④ (signalé par le chef), ext-domaenen/f2-statistik-qm-16 ④ et ext-f2/f2-unterkunft-16 ④ (trouvés au grep) **réécrits** dans un commit à part (f3b90d085), aussi stricts : texte exact, regclass de SA table ; prouvé rouge sur using (true) et, pour s1, sur la regclass d'une autre table. Grep complet de src/__tests__ : figent aussi ce texte, mais sur des tables que 421100 ne touche pas (verts) : ext-f1/f1-monatsabschluss-16, umzug/d9, ext-domaenen/f2-planung-kanaele, f2-lohn-16, f2-legacy, e-domaenen-16, w4/w4-spiegel-bestaetigungen-material. Mention seule : team-chat-t2 (commentaire), droits-fuites/b1 (titre) |
| S-CHANTIER-23 (ln-03) | ln_erfassen : même p_request_id deux fois → deux LN | idempotence | lnb, master (ln.bearbeiten) ; RPC dormante | ln-erfassen-einmal-pglite (4/4) + ln-rpc (avant) | M2 | **corrigée** 421930 sans interrupteur : client_request_id = 'rpc:ln_erfassen:'‖id + on conflict ; rejeu → bereits_verarbeitet, même ln_id ; rejeu d'un appel d'avant la migration couvert. ln-04 (portée de la clé des 7 autres RPC) : conception seulement — une clé par LN change le sens des clés déjà stockées ; il faudrait d'abord consulter l'ancienne clé et son ref_id |
| S-CHANTIER-24 (dat-05, partie Mitarbeiter) | app_state_ma_lese_datei décode state:antraege / state:personalakte en jsonb pour chaque clé file: | lenteur | ma | datei-ma-vorkommen-pglite (8/8) | M2 | **corrigée** 421940 (branche m2/s-chantier-2-1111), sans interrupteur : pré-filtre app_state_datei_kommt_vor_wert, drapeaux « échappements » (\u, \/) et « json_ok » ; verdicts identiques (16 rôles + MA ; blobs normaux, \uXXXX, \/, JSON invalide, id avec \) ; le banc mord (drapeau forcé à faux → verdict faux). Noté seulement : app_state_ma_datei (LN, Qualis), ~269 ms au banc |
| S-CHANTIER-25 (ln-15) | 3 clés étrangères ln sans index : leistungsnachweise.datei_id, rechnungen.register_zeile_id, ln_zeitraum_freigaben.ln_id | index manquant | suppression du parent, recherche par fichier | fk-indizes-ln-perf-pglite (3/3 : Seq Scan → Index Scan) | M2 | **corrigée** 421950 (branche 2), index partiels additifs ; les *_von → profiles restent (comme S-KOMM-39) |
| S-CHANTIER-26 (dat-05, reste Mitarbeiter) | app_state_ma_datei décode state:ln, state:qualis, state:antraege pour chaque clé file: | lenteur | ma | datei-ma-datei-vorkommen-pglite (7/7) | M2 | **corrigée** 421960 (branche 2), sans interrupteur : même pré-filtre ; le déclencheur couvre aussi state:ln et state:qualis ; verdicts identiques (MA + 16 rôles ; \u, \/, state:ln invalide) ; le banc mord. COÛT : écriture de state:ln (4000 entrées) 11 → 57 ms au banc |
| S-CHANTIER-21 (dat-05, dat-06) | juges app_state_datei_urteil / _gesundheit : un blob d'état entier relu par clé file: | lenteur | Dispo (lectures groupées, dateien_select) | datei-vorkommen-pglite (6/6) | M2 | **corrigée** 421910 puis 421920 (variante liste, choisie par le chef 11:30Z), sans interrupteur ; verdicts identiques (16 rôles + MA, état périmé, effacement, demo:). 421910 n'a été rendue à personne et ne change pas : 421920 (neuve) remplace sa table, sa fonction et son déclencheur, de façon rejouable. Reste : app_state_ma_lese_datei (Mitarbeiter) décode les blobs sans pré-filtre |
| ln-02, ln-08 | droits ln.bearbeiten (chefin) / schreiben.ln (einsatzleiter) | droit à trancher | — | ln-rpc / ln-rls | décision | soupçon / décision |
| uk-04, ln-14 | notifications.quelle_id like … | index selon collation prod | — | — | M2 | soupçon (DEMANDE collation) |

Déjà couvert ailleurs (non refait) : lot L 111000 (même faute que S-CHANTIER-01, sans interrupteur, pas encore dans un train ; mon 421000 reprend son juge mot pour mot), 111200, 111940 ; rev-unterkunft 305000 ; rev-ln 306000/306100.

## 3. Chiffres avant / après
- S-CHANTIER-01 : Ben (Mitarbeiter) lit 4 messages dont 2 adressés à Anna → AN : 2 (le sien + canal). AUS = aujourd'hui, 16 rôles identiques. Qualifier la seule colonne laisse la fuite (prouvé).
- S-CHANTIER-21 : 60 empreintes, blobs 2,7 Mo. 421910 (une ligne par segment) : Teamleiter 220 → 31 ms, écriture de state:lohn 10 → 143 ms. 421920 (variante liste, retenue) : Teamleiter 191 → 90 ms, écriture 10 → 32 ms. Mitarbeiter : inchangé (~860 ms).
- S-CHANTIER-24 : 60 clés file:, compte MA, blobs ~1,2 Mo : 804 → 348 ms.
- S-CHANTIER-26 : 60 clés file:, MA (ln 4000 + qualis 3000) : 523 → 67 ms ; écriture de state:ln 11 → 57 ms.
- S-KOMM-30 : 3 000 entrées, ancienne lecture → page de 200 : team_gruppe 87 → 8 ms, team_alle 92 → 8, dispo_gruppe 70 → 8, team_tausch 209 → 18, team_anforderungen 296 → 22.
- S-KOMM-36 : 30 000 messages, MA : 221 ms → 5,9 ms (×37) ; mêmes lignes pour chaque rôle.
- S-CHANTIER-19 : 3 000 fiches, lohn, chemin de calcul : 290 ms → 54 ms (×5,4) ; résultat identique à « r - 'liste' » pour chaque rôle.
- S-CHANTIER-06 : qm_kv_eintraege 4 000 lignes 1 616 ms → 4 ms ; somme 8 tables : rapport > ×5 (banc), visibilité 8 × 16 identique.

## 4. Migrations (numéros pris)
- 20261111421300 · 421400 · 421500 (RENDU 3) ; 20261111421600 (S-CHANTIER-08) ; 20261111421700 (S-CHANTIER-09). 20261111421800 (S-CHANTIER-18, sakra, AUS) ; 20261111421900 (S-CHANTIER-19, sans interrupteur) ; 20261111421910 et 20261111421920 (S-CHANTIER-21, sans interrupteur) ; 20261111421930 (S-CHANTIER-23, ln-03, sans interrupteur) ; branche 2 : 20261111421940 (S-CHANTIER-24, sans interrupteur), 20261111421950 (S-CHANTIER-25, index), 20261111421960 (S-CHANTIER-26, sans interrupteur) ; plage komm : 20261111423400 (S-KOMM-36, sans interrupteur), 423410 (S-KOMM-30, RPC neuves), 423420 (S-KOMM-32 AUS + S-KOMM-33 surcharge neuve) — le numéro 421800 avait d'abord servi à un essai uk-01, abandonné et jamais commité.
- 20261111421000_s_chantier_sakra_kanal_empfaenger_schalter.sql (wagon, commit b0102d51b)
- 20261111421100_s_chantier_spiegel_lesen_einmal_je_abfrage.sql (WIP, renumérotée depuis 421000 avant tout push)

## 5. Bancs (liste + codes nus)
- sakra-kanal-empfaenger-pglite.test.js : 7 passés, code 0.
- 17 fichiers du dossier joués ensemble à 05:2xZ (avant renumérotation, contenu identique) : 17 fichiers verts, 131 passés + 36 expected fail, code 0.
- Interrupteur : read_from["sakra:empfaenger_nur"] = "an" ; fiche docs/schalter/sakra-empfaenger-nur.md.

## RENDU 1 — wagon S-CHANTIER-01
RENDU (wagon) — S-CHANTIER-01 = S-KOMM-01 : FUITE DE MESSAGES PERSONNELS, À BASCULER EN PRIORITÉ.
Policy sakra_kanal_nachrichten_select (20260912160000:880-885) : un message du canal Sakra adressé à UN Mitarbeiter est lu par TOUS les comptes rattachés à une fiche Mitarbeiter.

- Branche : m2/s-chantier-1111. Tête : à lire dans le commit « rapport, RENDU » qui suit (le RENDU est écrit dans le RAPPORT).
- Train 30 (origin/coord/train-ecrans-5 @7e8b6d789) déjà fusionné par git merge (e99dff619). Devant/derrière : 0 derrière ; devant = wagon + travail en cours (bancs, 421100).
- merge-tree --write-tree origin/coord/train-ecrans-5 HEAD : propre.
- WAGON SEUL = 2 commits, à prendre par cherry-pick dans cet ordre : b0102d51b puis c1bbb90bf. Le cherry-pick des deux sur 7e8b6d789 est propre. Ils ne touchent que 3 fichiers :
  - supabase/migrations/20261111421000_s_chantier_sakra_kanal_empfaenger_schalter.sql
  - docs/schalter/sakra-empfaenger-nur.md
  - src/__tests__/m2-s-chantier/sakra-kanal-empfaenger-pglite.test.js
  Ne PAS fondre toute la branche pour ce wagon : elle porte aussi la 421100 (travail en cours, autre wagon).
- Migration : 20261111421000.
- Interrupteur : read_from["sakra:empfaenger_nur"] = "an". AUS par défaut (aucune écriture dans app_config). Fiche : docs/schalter/sakra-empfaenger-nur.md (avant, umlegen, zurück).
  - Umlegen : update public.app_config set value = value || '{"sakra:empfaenger_nur": "an"}'::jsonb where key = 'read_from';
  - Zurück : update public.app_config set value = value - 'sakra:empfaenger_nur' where key = 'read_from';
- Bancs joués :
  - sakra-kanal-empfaenger-pglite : 8 passés, code 0. Ce qu'il prouve :
    - le rouge d'avant, repris du banc de M2.s-komm : dans le monde SANS 421000, Ben lit 4 messages, dont 2 adressés à Anna ;
    - AUS = aujourd'hui, à l'identique, sur 16 rôles + 2 Mitarbeiter ;
    - AN : Anna lit m1,m2,m3, Ben lit m2,m4 ; aucun profil Dispo ne change ;
    - témoin : un message sans destinataire reste lu par tout le canal ;
    - la migration se rejoue deux fois sans erreur ;
    - ordre : si lot L 111000 est déjà posé, 421000 n'y touche pas et la fuite ne se rouvre pas ;
    - le juge et l'interrupteur ne sont pas ouverts à anon.
  - w4/migrationen-versionen-eindeutig, szenario.28-rezeptur, w4/w4-reihenfolge-31-32-pglite : 38 passés, code 0.
- IMPORTANT (seconde cause, prouvée par le banc) : qualifier seulement la colonne ne suffit pas. Le test « le message a-t-il des destinataires ? » se fait sous la RLS des destinataires, où le Mitarbeiter ne voit que ses propres lignes : le message adressé à un autre lui paraît donc « sans destinataire ». 421000 passe par un juge SECURITY DEFINER, sakra_kanal_hat_empfaenger, repris mot pour mot de lot L 111000.
- Rapport avec lot L 111000 (même correction, sans interrupteur, encore dans aucun train) :
  - si lot L est posé après 421000, il fixe la version AN, et l'interrupteur ne sert plus à rien ;
  - s'il est posé avant, 421000 lit pg_policies et laisse la policy de lot L en place.
- POINT D'ARRÊT : wagon prêt. Je continue sur la suite de mon poste.

## RENDU 2 — branche entière (S-CHANTIER-02 + S-CHANTIER-06)
RENDU 2 (wagon) — branche ENTIÈRE m2/s-chantier-1111 : S-CHANTIER-02 (ln-06) + S-CHANTIER-06. Contient aussi le wagon 1 (421000) : si le wagon 1 est déjà fondu, la fusion de la branche le reprend sans conflit.

- Branche : m2/s-chantier-1111, tête : voir le dernier commit « RENDU 2 ».
- Train : origin/coord/train-ecrans-5 @fddbebab1 fusionné par git merge (2bfe35520). Derrière : 0.
- merge-tree --write-tree origin/coord/train-ecrans-5 HEAD : propre.
- Fichiers hors bancs et notes : RAPPORT-m2-s-chantier-1111.md, docs/schalter/sakra-empfaenger-nur.md, et les 3 migrations ci-dessous. Bancs neufs : src/__tests__/m2-s-chantier/ (19 fichiers). Notes d'audit : docs/m2-s-chantier-notizen/ (4 fichiers).

Migrations :
- 20261111421000 : S-CHANTIER-01, wagon 1, interrupteur read_from["sakra:empfaenger_nur"], AUS.
- 20261111421100 : S-CHANTIER-06. La policy de lecture de 8 miroirs *_kv_* juge UNE fois par requête, au lieu d'une fois par ligne. Même visibilité, prouvée sur 8 tables × 16 rôles. Pas d'interrupteur, aucun droit changé. qm_kv_eintraege, 4 000 lignes : 1 616 ms → 4 ms.
- 20261111421200 : S-CHANTIER-02. app_state_feld_projizieren, branche « karte », devient linéaire (create or replace : la définition en place, avec 5 substitutions). Pas d'interrupteur, aucun résultat changé : même md5 gardé pour lnb, lohn, einsatzleiter et teamleiter.
  - Écriture de state:ln à 4 000 entrées par un profil Dispo : lnb 4 767 → 101 ms, lohn 4 638 → 91 ms, einsatzleiter 4 659 → 86 ms, teamleiter 4 827 → 85 ms.
  - state:rechnungzuordnung à 2 000 entrées : 1 247 → 36 ms.
  - Après : 1 000 → 4 000 entrées donne 27 → 87 ms (linéaire).

Bancs joués :
- src/__tests__/m2-s-chantier/ entier : 19 fichiers, 142 passés + 35 expected fail, code 0.
- w4/migrationen-versionen-eindeutig, w4/w4-reihenfolge-31-32-pglite, qcm-f8-prod-sicherungen-ausserhalb, r3638/ln-rueckgabe-datei-pglite : verts.
- w2/m02-manifest-rekonstruktion-pglite : ROUGE ATTENDU, 1 test sur 2. Ce sont les 16 écarts de mes 3 migrations non posées. supabase/baseline/ n'est pas mon fichier : à ajouter par A dans supabase/baseline/manifest-abweichungen.json, section « ausstehend » :
    "20261111421000": ["funktion:sakra_kanal_empfaenger_nur_an()", "funktion:sakra_kanal_hat_empfaenger(p_nachricht uuid)", "koerper:sakra_kanal_empfaenger_nur_an()", "koerper:sakra_kanal_hat_empfaenger(p_nachricht uuid)", "policy:sakra_kanal_nachrichten.sakra_kanal_nachrichten_select"],
    "20261111421100": ["funktion:kv_spiegel_lesbare_quellen(p_tafel regclass)", "koerper:kv_spiegel_lesbare_quellen(p_tafel regclass)", "policy:dateien_kv_bleibend.dateien_kv_bleibend_lesen", "policy:dateien_kv_eintraege.dateien_kv_eintraege_lesen", "policy:ln_kv_anfragen.ln_kv_anfragen_lesen", "policy:ln_kv_nachweise.ln_kv_nachweise_lesen", "policy:qm_kv_eintraege.qm_kv_eintraege_lesen", "policy:rechnung_kv_eintraege.rechnung_kv_eintraege_lesen", "policy:statistik_kv_eintraege.statistik_kv_eintraege_lesen", "policy:unterkunft_kv_eintraege.unterkunft_kv_eintraege_lesen"],
    "20261111421200": ["koerper:app_state_feld_projizieren(p_spec jsonb, p_alt jsonb, p_neu jsonb, p_halt text[])"]

Interrupteurs : un seul, celui du wagon 1 (AUS). 421100 et 421200 n'en ont pas besoin : rien ne se réduit, aucun calcul ne change.
POINT D'ARRÊT : wagon 2 prêt. Suite : SQL derrière interrupteur AUS (dat-01/02/03, dat-04, pd-01/02, uk-05, uk-08), puis envoi des FAUTES JS par le bus.

## RENDU 3 — branche entière (+421300, 421400, 421500)
RENDU 3 (wagon) — branche ENTIÈRE m2/s-chantier-1111. Elle contient les RENDU 1 et 2 (421000, 421100, 421200) et ajoute 421300, 421400 et 421500.

- Train : origin/coord/train-ecrans-5 @fddbebab1. Derrière : 0. merge-tree --write-tree : propre.

Migrations ajoutées :
- 20261111421300 — S-CHANTIER-03 (dat-01, dat-02, dat-03, pd-02, ln-10 ; M2.s-droits l'a aussi mesuré pour dokumentationen).
  - Ce que ça corrige : les 11 tables miroir et archive du chantier s'effacent et se falsifient en REST direct, par 10 à 14 profils Dispo. L'archive des versions de documents (dokumente_versionen) est dedans : c'est la seule copie après archivage.
  - Interrupteur : read_from["chantier:spiegel_fest"], AUS. Fiche docs/schalter/chantier-spiegel-fest.md.
  - AUS = aujourd'hui, prouvé sur 11 tables × 16 rôles. AN = seule la Geschäftsführung (sonder.vollzugriff) écrit encore en direct. Les portes SECURITY DEFINER (archivage, miroirs kvs_*) écrivent toujours. La lecture ne change pas.
- 20261111421400 — S-CHANTIER-07 (dat-07) : 6 index de clés étrangères. Seq Scan → Index Scan. Pas d'interrupteur.
- 20261111421500 — S-CHANTIER-04 (pd-01, uk-05).
  - Ce que ça corrige : le miroir dokumentationen montre aux 12 profils sans lohn.betraege_lesen les entrées « avec montants » que D-3 leur cache au KV. Le MA lit la copie unterkuenfte (loyer, propriétaire).
  - Interrupteur : read_from["chantier:spiegel_lesen_wie_kv"], AUS. Fiche docs/schalter/chantier-spiegel-lesen-wie-kv.md.
  - AUS = aujourd'hui, prouvé sur 16 rôles. AN = le miroir rend, profil par profil, EXACTEMENT la part KV.
  - Note : la policy FOR ALL dokumentationen_schreiben donnait aussi la lecture. Elle est coupée en _einfuegen, _aendern et _loeschen, avec la même condition.

Bancs joués :
- src/__tests__/m2-s-chantier/ entier (22 fichiers) + w4/migrationen-versionen-eindeutig + w4/w4-reihenfolge-31-32-pglite : 24 fichiers, 162 passés + 35 expected fail, code 0.
- w2/m02-manifest-rekonstruktion-pglite : ROUGE ATTENDU tant qu'A n'a pas inscrit les écarts. Bloc complet pour supabase/baseline/manifest-abweichungen.json, section « ausstehend » (il remplace celui du RENDU 2) :
{
 "20261111421000": [
  "funktion:sakra_kanal_empfaenger_nur_an()",
  "funktion:sakra_kanal_hat_empfaenger(p_nachricht uuid)",
  "koerper:sakra_kanal_empfaenger_nur_an()",
  "koerper:sakra_kanal_hat_empfaenger(p_nachricht uuid)",
  "policy:sakra_kanal_nachrichten.sakra_kanal_nachrichten_select"
 ],
 "20261111421100": [
  "funktion:kv_spiegel_lesbare_quellen(p_tafel regclass)",
  "koerper:kv_spiegel_lesbare_quellen(p_tafel regclass)",
  "policy:dateien_kv_bleibend.dateien_kv_bleibend_lesen",
  "policy:dateien_kv_eintraege.dateien_kv_eintraege_lesen",
  "policy:ln_kv_anfragen.ln_kv_anfragen_lesen",
  "policy:ln_kv_nachweise.ln_kv_nachweise_lesen",
  "policy:qm_kv_eintraege.qm_kv_eintraege_lesen",
  "policy:rechnung_kv_eintraege.rechnung_kv_eintraege_lesen",
  "policy:statistik_kv_eintraege.statistik_kv_eintraege_lesen",
  "policy:unterkunft_kv_eintraege.unterkunft_kv_eintraege_lesen"
 ],
 "20261111421200": [
  "koerper:app_state_feld_projizieren(p_spec jsonb, p_alt jsonb, p_neu jsonb, p_halt text[])"
 ],
 "20261111421300": [
  "funktion:chantier_spiegel_fest_an()",
  "koerper:chantier_spiegel_fest_an()",
  "policy:ausgangsdokumente.ausgangsdokumente_schreiben",
  "policy:baustellen_fotos.baustellen_fotos_schreiben",
  "policy:datei_bearbeitung.datei_bearbeitung_schreiben",
  "policy:dokument_archiv.dokument_archiv_schreiben",
  "policy:dokumentation_gliederung.dokumentation_gliederung_schreiben",
  "policy:dokumentationen.dokumentationen_schreiben",
  "policy:dokumente_versionen.dokumente_versionen_schreiben",
  "policy:dokumentkatalog.dokumentkatalog_schreiben",
  "policy:dokumentregister.dokumentregister_schreiben",
  "policy:dokumentregister_zeiger.dokumentregister_zeiger_schreiben",
  "policy:ln_postfach_abschluesse.ln_postfach_abschluesse_schreiben"
 ],
 "20261111421400": [
  "index:baustellen_fotos_baustelle_id_idx",
  "index:baustellen_fotos_datei_id_idx",
  "index:datei_bearbeitung_datei_id_idx",
  "index:dokument_archiv_datei_id_idx",
  "index:ln_dateien_datei_id_idx",
  "index:profilbilder_datei_id_idx"
 ],
 "20261111421500": [
  "funktion:chantier_spiegel_lesen_wie_kv_an()",
  "koerper:chantier_spiegel_lesen_wie_kv_an()",
  "policy:dokumentationen.dokumentationen_schreiben_aendern",
  "policy:dokumentationen.dokumentationen_schreiben_einfuegen",
  "policy:dokumentationen.dokumentationen_schreiben_loeschen",
  "policy:dokumentationen.dokumentationen_select",
  "policy:unterkuenfte.unterkuenfte_select"
 ]
}
  Note : « policy:dokumentationen.dokumentationen_schreiben » ne disparaît qu'une fois 421300 ET 421500 posées.

Interrupteurs : 3, tous AUS par défaut, aucune ligne écrite dans app_config.
- read_from["sakra:empfaenger_nur"] (421000) : fuite de messages personnels, à basculer EN PREMIER.
- read_from["chantier:spiegel_fest"] (421300).
- read_from["chantier:spiegel_lesen_wie_kv"] (421500).

FAUTES JS envoyées par le bus : à M1.c-projekte (S-CHANTIER-11/12/13), M1.r26 (14/15), M1.r28 (16/17).
POINT D'ARRÊT : wagon 3 prêt. Je continue avec uk-08 (garde serveur du mois clos pour le logement, AUS), dat-04 (portraits, AUS), ln-09/09bis/04/03 (sakra et idempotence des RPC ln).

## RENDU 4 — branche entière (+421600, 421700, 421800, 421900, 423400, 423410, 423420, f2-dateien) (10:58Z)
- Branche : origin/m2/s-chantier-1111. Tête : voir le message du bus (commit de ce RENDU).
- Devant / derrière origin/coord/train-ecrans-5 (@fddbebab1) : 28 / 0. git merge-tree : propre, sans conflit.
- Migrations neuves depuis le RENDU 3 :
  - 20261111421600 (S-CHANTIER-08, uk-08) — interrupteur read_from["unterkunft:monat_garde"] AUS, fiche unterkunft-monat-garde.md ;
  - 20261111421700 (S-CHANTIER-09, pd-04) — pas d'interrupteur ;
  - 20261111421800 (S-CHANTIER-18, ln-09/09bis) — read_from["sakra:schreiben_fest"] AUS, fiche sakra-schreiben-fest.md ;
  - 20261111421900 (S-CHANTIER-19, PR-lohn-l-03 partie 1) — pas d'interrupteur ;
  - 20261111423400 (S-KOMM-36) — pas d'interrupteur ;
  - 20261111423410 (S-KOMM-30, 5 RPC neuves « …_seite » + index team_tausch_erstellt) — pas d'interrupteur ;
  - 20261111423420 (S-KOMM-32 derrière read_from["dispo:nachricht_grenze"] AUS, fiche dispo-nachricht-grenze.md ; S-KOMM-33 surcharge neuve).
- Déclencheur ajouté (pour l'assembleur, c-eventlog ⑤) : 421600 ajoute 1 déclencheur sur app_state, trg_17_unterkunft_monat_garde, BEFORE INSERT OR UPDATE, FOR EACH ROW, WHEN new.key in (state:unterkunft_zahlungen, demo:…, state:unterkunft_entscheidungen, demo:…) ; plus son jumeau probe_trg_17_unterkunft_monat_garde sur dokumente_wache_probe.
- Banc d'autrui réécrit (commit à part f1001e2bc) : ext-domaenen/f2-dateien ①, sur décision du chef.
- Bancs, codes nus :
  - src/__tests__/m2-s-chantier + hygiene-base : 34 fichiers, 33 verts ; 239 passés + 35 it.fails ; seul rouge c-eventlog ⑤ (73 ≠ 72, pour l'assembleur) ;
  - 115 fichiers voisins (chat, komm, SECURITY DEFINER) : 113 verts ; rouges = f2-dateien (réécrit depuis : 26/26) et m02 ;
  - 44 fichiers chat/konversation : 44 verts, 513 + 4 it.fails ; 13 fichiers dispo/interrupteurs : 13 verts, 322 ;
  - w4/r34, ext17, k3-perf-lohn, w2 : verts sauf m02.
- Manifeste m02 : 76 écarts, tous de mes migrations non posées, pour « ausstehend » : docs/m2-s-chantier-notizen/ausstehend-rendu4.json (fichier de A : supabase/baseline/manifest-abweichungen.json).
- Interrupteurs : tous AUS ; aucun basculé par moi.
- POINT D'ARRÊT : wagon 4 prêt. Suite : dat-05/06, ln-03/04 ; glocke_meldungen_seite quand 423000–423300 de s-komm seront dans le train.

## RENDU 5 — train des migrations (11:57Z)
- Branche origin/m2/s-chantier-1111 ; train origin/coord/train-ecrans-5 @d39850566f fusionné (merge, sans conflit) ; 33 devant / 0 derrière ; merge-tree propre. Aucune migration du train au-delà de 20261111421000.
- Migrations de la branche, non posées : 421100, 421200, 421300, 421400, 421500, 421600, 421700, 421800, 421900, 421910, 421920, 423400, 423410, 423420 (421000 = S-KOMM-01 : déjà dans le train).
- Interrupteurs, tous AUS : chantier:spiegel_fest (421300), chantier:spiegel_lesen_wie_kv (421500), unterkunft:monat_garde (421600), sakra:schreiben_fest (421800), dispo:nachricht_grenze (423420) ; fiches dans docs/schalter/.
- Bancs d'autrui réécrits (commits à part, sur décision du chef, précédent sim5 ②) : f1001e2bc (ext-domaenen/f2-dateien ①) ; f3b90d085 (s1/s1-rls-fermer ④, ext-f2/f2-unterkunft-16 ④, ext-domaenen/f2-statistik-qm-16 ④).
- 421910 → 421920 : variante liste et déclencheur avec WHEN (décision du chef) ; 421910 inchangée. Si 421920 ne part pas, 421910 seule coûte 10 → 143 ms par écriture de state:lohn.
- Pour l'assembleur (c-eventlog ⑤ : 74 au lieu de 72 dans ma branche) :
  - 421600 : trg_17_unterkunft_monat_garde, BEFORE INSERT OR UPDATE, FOR EACH ROW, WHEN (clés unterkunft) ;
  - 421910/421920 : trg_99_app_state_datei_vorkommen, AFTER INSERT OR UPDATE, FOR EACH ROW, WHEN (4 clés + demo:).
- Manifeste m02 : 91 écarts, tous de ces migrations ; aucun n'est encore dans manifest-abweichungen.json @d39850566f. Liste pour « ausstehend » : docs/m2-s-chantier-notizen/ausstehend-rendu5.json.
- Bancs sur l'arbre fusionné, après le dernier commit (11:45Z → 11:53Z) : m2-s-chantier + hygiene-base + s1-rls-fermer + f2-unterkunft-16 + f2-statistik-qm-16 + f2-dateien + w2/m02 + lauf4/wache-sonden-t26 = 41 fichiers ; 39 verts ; 329 passés + 35 it.fails ; exit 1. Deux rouges attendus : c-eventlog ⑤ (74 ≠ 72, pour l'assembleur) et m02 (91 écarts « ausstehend », pour A).
- POINT D'ARRÊT : wagon 5 prêt.

## POINT D'ARRÊT (MAJ 12:55Z ; avant : 12:25Z)
- m2/s-chantier-1111 est FIGÉE à bce70fc267 (tête rendue à A, train 32 ; ordre du chef 12:40Z). Plus rien n'y est poussé.
- Nouvelle branche : m2/s-chantier-2-1111, partie de bce70fc267.
  - 421940 (S-CHANTIER-24, dat-05 partie Mitarbeiter), sans interrupteur ;
  - 421950 (S-CHANTIER-25, ln-15, index) ;
  - 421960 (S-CHANTIER-26, app_state_ma_datei).
  - Écarts m02 : voir le RENDU de la branche 2.
- Suite : glocke_meldungen_seite quand s-komm sera dans le train ; ln-04 non écrit (accord du chef).

## POINT D'ARRÊT (ancien, 09:1xZ)
 (09:12Z)
Arrêt sur ordre du chef (relève). Tout est commité et poussé.
1. **S-KOMM-01 / 421000 : FAIT et vert**, commit SEUL b0102d51b (3 fichiers : la migration, docs/schalter/sakra-empfaenger-nur.md, src/__tests__/m2-s-chantier/sakra-kanal-empfaenger-pglite.test.js). RENDU 1 ENVOYÉ (chef + A, bus). Contre-ordre : l'arrêt du chef doublon est annulé, le poste continue. Le wagon est cherry-pickable seul ; les commits d'avant sur la branche = rapport + 13 bancs de constat (aucune migration).
2. Commit WIP suivant : 421100 (S-CHANTIER-06, vert) + bancs ln/spiegel + notes. Les bancs des autres fichiers pd/uk « avant » pointent sur le monde SANS 421100.
3. Ensuite : écrire 421200 (ln-06, le plus lourd), puis les SQL AUS (dat-01/02/03, dat-04, pd-01/02, uk-05, uk-08) ; envoyer les FAUTES JS par le bus (pd-03, pd-07/08 → M1.c-projekte ; uk-06/07 → M1.r28 ; ln-11/12 → M1.r26 (S-CHANTIER-14/15, FAUTE envoyée) ; uk-01 schrumpfRefus.js → fenêtre A de annuaire/A.md).
4. Avant tout banc global : vérifier qu'aucun banc existant ne lit le texte de sakra_kanal_nachrichten_select ni le nombre de migrations (grep non fait : l'outil a échoué juste avant l'arrêt).
5. Bus : S-KOMM-01 acquitté (fait : b0102d51b). Boîte vide.
