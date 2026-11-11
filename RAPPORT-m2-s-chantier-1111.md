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
| S-CHANTIER-06 | policy de lecture de 8 miroirs `*_kv_*` : app_state_lesbar(quelle) par ligne | lenteur (qm 1 616 ms → 4 ms à 4 000 lignes) | 16 | spiegel-lesen-einmal-perf-pglite (4/4, 0) + pd-spiegel/uk-miroir (avant) | M2 | **corrigée** 421100 (même visibilité 8 tables × 16 rôles, pas d'interrupteur) ; WIP, pas dans un wagon |
| ln-06 | app_state_feld_projizieren branche « karte » (trg_17) | lenteur QUADRATIQUE : state:ln 4 000 → 4 613 ms | Dispo sauf master | ln-kv-schreiben-perf-pglite | M2 (SQL) | prouvée ; correction (5 substitutions) dans notes-ln.md, à écrire en 421200 |
| dat-01/02/03 | policies *_schreiben (dateien.write) de dokumente_versionen, ausgangsdokumente, baustellen_fotos, datei_bearbeitung, dokument_archiv, dokumentregister… | fuite en écriture (destruction/falsification d'archives) | 10 profils | dat-tabellen-rls-pglite | M2 (SQL, AUS) | prouvée ; SQL (A) dans notes-dat.md |
| dat-04 | foto:<maId> / foto:d:<email> (KV + bucket) | portrait d'autrui écrasable | 15 Dispo | dat-storage-bucket-pglite | M2 (SQL, AUS) | prouvée ; SQL (B) dans notes-dat.md |
| dat-05/06 | juges file:<id> relisent les gros blobs ; dateien_select par ligne | lenteur (×7 à ×191) | tous | dat-dateien-perf-pglite | M2 | prouvée ; correction non écrite |
| dat-07 | 6 FK sans index | index | — | dat-dateien-perf-pglite | M2 | prouvée ; SQL (D) |
| pd-01 | dokumentationen_select (miroir) | fuite si kv_spiegel.dokumentationen = an | 12 Dispo | pd-dokumentation-archiv-pglite | M2 (AUS) | prouvée ; gravité selon DEMANDE |
| pd-02 | dokumentationen_schreiben, dokumentation_gliederung_schreiben | écriture hors règle KV | 14 | pd-dokumentation-archiv-pglite | M2 (AUS) | prouvée |
| pd-03 | dokumentation/repository.js:1295 variante "" | doublon de version / refus à tort | teamleiter | pd-dokumentation-archiv-pglite | M1.c-projekte (JS) | prouvée ; FAUTE à envoyer |
| pd-04 | akten_zeilen_setzen | rejeu = conflit à tort | écrivains | pd-projekte-rechte-pglite | M2 | prouvée |
| pd-05 | trigger app_state_pj02 × projekte/repository.js:446 | demi-suppression (refus à tort) | statistiker | pd-projekte-rechte-pglite | M2 (SQL) | prouvée |
| pd-07/08 | archive dokumentationen sans borne ; dokumentation/repository.js:773, 1049 N+1 | pagination / N+1 | Dispo | pd-spiegel-policy-perf, pd-doku-wochen-n1 | M1.c-projekte (JS) | prouvées ; FAUTE à envoyer |
| uk-01 | app_state_listen_wache sans clés logement | écrasement silencieux | 6 écrivains | uk-droits-16-pglite | M2 + A (schrumpfRefus.js) | prouvée |
| uk-02 | app_state : version non tenue côté serveur | idempotence | tous | uk-droits-16-pglite | M2 (AUS, à trancher) | prouvée |
| uk-05 | unterkuenfte_select branche MA | fuite latente (table morte) | ma | uk-droits-16-pglite | M2 (AUS) | prouvée |
| uk-06/07 | unterkunft/repository.js:61 boucles ; :1685 planErzeugen | N+1 | écrivains | uk-n1-lectures-ecritures | M1.r28 (JS) | prouvées ; FAUTE à envoyer |
| uk-08 | mois clos non gardé côté serveur (logement) | garde absente | 6 écrivains | uk-droits-16-pglite | M2 (AUS) | prouvée |
| ln-03/04/05/07/09/10/12/13 | RPC ln_* (idempotence), policies ln_* / sakra_* | divers (détail notes-ln.md) | voir notes | ln-rpc-garde-idempotenz, ln-rls-16, ln-appelants, ln-policies-perf | M2 / M1.r26 (JS : ln-11, ln-12) | prouvées |
| ln-02, ln-08 | droits ln.bearbeiten (chefin) / schreiben.ln (einsatzleiter) | droit à trancher | — | ln-rpc / ln-rls | décision | soupçon / décision |
| uk-04, ln-14 | notifications.quelle_id like … | index selon collation prod | — | — | M2 | soupçon (DEMANDE collation) |

Déjà couvert ailleurs (non refait) : lot L 111000 (même faute que S-CHANTIER-01, sans interrupteur, pas encore dans un train ; mon 421000 reprend son juge mot pour mot), 111200, 111940 ; rev-unterkunft 305000 ; rev-ln 306000/306100.

## 3. Chiffres avant / après
- S-CHANTIER-01 : Ben (Mitarbeiter) lit 4 messages dont 2 adressés à Anna → AN : 2 (le sien + canal). AUS = aujourd'hui, 16 rôles identiques. Qualifier la seule colonne laisse la fuite (prouvé).
- S-CHANTIER-06 : qm_kv_eintraege 4 000 lignes 1 616 ms → 4 ms ; somme 8 tables : rapport > ×5 (banc), visibilité 8 × 16 identique.

## 4. Migrations (numéros pris)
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

## POINT D'ARRÊT (09:12Z)
Arrêt sur ordre du chef (relève). Tout est commité et poussé.
1. **S-KOMM-01 / 421000 : FAIT et vert**, commit SEUL b0102d51b (3 fichiers : la migration, docs/schalter/sakra-empfaenger-nur.md, src/__tests__/m2-s-chantier/sakra-kanal-empfaenger-pglite.test.js). RENDU 1 ENVOYÉ (chef + A, bus). Contre-ordre : l'arrêt du chef doublon est annulé, le poste continue. Le wagon est cherry-pickable seul ; les commits d'avant sur la branche = rapport + 13 bancs de constat (aucune migration).
2. Commit WIP suivant : 421100 (S-CHANTIER-06, vert) + bancs ln/spiegel + notes. Les bancs des autres fichiers pd/uk « avant » pointent sur le monde SANS 421100.
3. Ensuite : écrire 421200 (ln-06, le plus lourd), puis les SQL AUS (dat-01/02/03, dat-04, pd-01/02, uk-05, uk-08) ; envoyer les FAUTES JS par le bus (pd-03, pd-07/08 → M1.c-projekte ; uk-06/07 → M1.r28 ; ln-11/12 → M1.r26 ; uk-01 schrumpfRefus.js → fenêtre A de annuaire/A.md).
4. Avant tout banc global : vérifier qu'aucun banc existant ne lit le texte de sakra_kanal_nachrichten_select ni le nombre de migrations (grep non fait : l'outil a échoué juste avant l'arrêt).
5. Bus : S-KOMM-01 acquitté (fait : b0102d51b). Boîte vide.
