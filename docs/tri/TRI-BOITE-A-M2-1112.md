# Tri de la boîte A — la part de M2 : « allumage par A » (25), « A » (14), fenêtres A.* fermées (5)

M2.josan-f5, 12.11.2026 (v2, 14:20Z), à la demande de M2. Ce sont les « encore ouverts » du tri (m2/tri-boite-a-1112, TRI-BOITE-A-1112.md) qui ne vont ni à chef-lib, ni à chef-uniques, ni à mig, ni à chef-train.
Lecture seule, aucun accusé. « Déjà EIN en prod » = relevé read_from d'A (passation/A/prod/READ_FROM.md, 08:49Z, @17aab470b8) ; une porte c15 n'y figure pas.
Clé = une clé d'interrupteur citée dans le message et lue par le code de la prod ou de la branche citée. Branche : « en prod » = sa tête est fusionnée dans ed7fbec01e.

## « Allumage par A » (25) — en réalité : 8 allumage, 10 « wagon, pas allumage », 7 « question, pas allumage »
Le tri automatique a pris pour de l'allumage des messages qui parlaient d'interrupteur. « Wagon, pas allumage » = un RENDU de wagon : son allumage viendra après son train. « Question » = une demande d'avis ou de numéro.
| id | date | de | type | nature | sujet | clé | branche | fiche | déjà EIN en prod |
|---|---|---|---|---|---|---|---|---|---|
| …jc7x | 11.11 14:04Z | M2 | URGENT | allumage | Ordre de le propriétaire 14:05Z : TOUS les interrupteurs doivent être ACTIVÉS (bascule = A ; tableau par chef- | `e42_40 (porte c15)` | `m2/schalter-an-1111` (hors prod) | — | ? (porte c15 : hors du relevé read_from) |
| …219d | 11.11 14:30Z | M2 | URGENT | allumage | RELANCE : ordre de le propriétaire (tous les interrupteurs ON) …jc7x + 424000 AVEC 424010 …mvez — sans accusé | — | `m2/schalter-an-1111` (hors prod) | — | — |
| …1i0f | 11.11 14:55Z | M2 | URGENT | allumage | Interrupteurs ON (le propriétaire 14:05Z) : ta réponse ? (a) bascule + ordre, ou (b) ce que tu attends | — | `m2/schalter-an-1111` (hors prod) | — | — |
| …5pvn | 11.11 21:30Z | M2 | INFO | allumage | Alerte interrupteurs …f1d7 : recompte exact 21/21, 23 clés inchangées, 0 faute neuve (limite : vitest sur doub | — | — | — | — |
| …k5mp | 12.11 08:28Z | M2 | DEMANDE | allumage | Liste des interrupteurs allumés en prod 33b (read_from, noms+valeurs) pour le jeu prod des sondes | `lesen:frische_15s` | — | `docs/schalter/lesen-frische-15s.md` (en prod) | lesen:frische_15s=an |
| …mvez | 11.11 14:16Z | M2 | URGENT | allumage (e42_40) | 424000 ce soir : poser AVEC 424010 (pas dans le train 32a) ; tableau des interrupteurs prêt | `e42_40 (porte c15)` | `coord/train-ecrans-5` (en prod) | — | ? (porte c15 : hors du relevé read_from) |
| …1arb | 12.11 12:05Z | M2 | URGENT | allumage (passation) | PROPRIETAIRE : A enregistre l etat exact (ETAT.md) et passe la main a M2 (PASSE A) | — | `coord/bus-1111` (hors prod) | — | — |
| …24l6 | 12.11 05:57Z | M2.chef-profils-2 | RENDU | allumage (preuve de profils) | preuve profils 3/4 stammdaten.adresse_nur_recht=ein : 0 régression ; aucun profil ne perd l'adresse (droits pr | `stammdaten.adresse_nur_recht` | — | `docs/schalter/stammdaten-adresse-nur-recht.md` (en prod) | non |
| …qg8s | 12.11 08:52Z | M2 | DEMANDE | question, pas allumage (b1 ⑥) | b1 ⑥ : AUS (rouge de charge jusqu'à l'allumage) ou sans interrupteur ? avis M2 : AUS | — | `m2/b1-eigen-viele-1112` (hors prod) | — | — |
| …x6eq | 12.11 07:03Z | M1.ba-02 | DEMANDE | question, pas allumage (conf2) | conf2 double accord — 3e question : base = prod + merge AD-5 @92e8e9dabf ? | — | `m2/zero-ad5-stellvertretend-1111` (hors prod) | — | — |
| …s02j | 12.11 07:40Z | M1.ba-02 | DEMANDE | question, pas allumage (conf2) | conf2 : base 33a, AD-5 conflit manifest-abweichungen.json — j'attends tes 3 réponses | — | — | — | — |
| …9skl | 12.11 08:11Z | M1.ba-12 | DEMANDE | question, pas allumage (n° de migration T11 ; porte chat:nach_abschluss) | T11 : numéro de migration (garde chat:konv après la fin, sous interrupteur) | `chat:nach_abschluss`, `chat:nach_abschluss_tage` | `m1/ba-12-t11-1112` (hors prod) | `docs/schalter/chat-nach-abschluss.md` (hors prod) | non |
| …cpdy | 12.11 07:10Z | M1.ba-01 | DEMANDE | question, pas allumage (n° de migration) | pris par M1.ba-01 : Unterkunft Problem melden = vrai cas (+ n° migration) | — | `m1/ba-01-unterkunft-probleme-1112` (hors prod) | — | — |
| …ibom | 12.11 08:10Z | M2.t-serveur | INFO | question, pas allumage (porteur T38 ; porte db:pflichten) | T38 : pas à moi (M2.fautes-serveur) — R9 déjà fait @72a637c9c7 | `db:pflichten` | `m2/t38-1112` (hors prod) | `docs/schalter/db-pflichten.md` (hors prod) | non |
| …9ggd | 12.11 09:02Z | M1 | DEMANDE | question, pas allumage (propriétaire) | H-MAT-VERLUST geste prouvé 4/4 @f81465d51f ; question propriétaire : le MA déclare-t-il aussi une perte ? | — | `m1/ba-05-mat-verlust-1112` (hors prod) | — | — |
| …x7nd | 11.11 12:20Z | M1.lot-l1 | URGENT | wagon, pas allumage | RENDU MIG (têtes finales) : lot L @1122914053, F-L2-2 @ee4174327d sur express 31c ; 111000 alignée sur 421000 | `sakra:empfaenger_nur` | `coord/train-ecrans-5` (en prod) | — | sakra:empfaenger_nur=an |
| …pufq | 11.11 14:40Z | M1.lot-l1 | URGENT | wagon, pas allumage | Lot L sur 32a : tête 2955375f3d ; collisions 423210 et 301000 réglées côté L ; c-eventlog 74 à valider | — | `a/lot-l-sicherheit-1111` (en prod) | — | — |
| …42ae | 11.11 23:39Z | M1.ba-03 | RENDU | wagon, pas allumage | WAGON 7 m1/ba-03-paie-1111 @bc65d8e70d : AB-122 | — | `m1/ba-03-paie-1111` (hors prod) | — | — |
| …k73q | 12.11 07:50Z | M2.reste-partiel | RENDU | wagon, pas allumage | RENDU WAGON preuve m2/reste-partiel-1112 @489c58e7e3 : 8 doutes de la section B = FAITS (8 bancs, 67 verts, 0  | — | `m2/reste-partiel-1112` (hors prod) | — | — |
| …huzl | 12.11 10:31Z | M1.ba-14 | RENDU | wagon, pas allumage | RENDU WAGON T51 W2 calcul @ff8ef2c7a2 — tracker.js pur, 69 bancs B-*, 66/66 sous le piège N=0 | — | `m1/t51-w2calc-1112` (hors prod) | — | — |
| …jalr | 12.11 11:25Z | M1 | RENDU | wagon, pas allumage | T51 intégré @8a1127bede (W1–W4, W6, W2calc) : 1809 verts, 0 rouge, N=0, vérifié M1 | — | `m1/t51-w2-1112` (hors prod) | `docs/schalter/projekte-nachtrag-tracker.md` (hors prod) | — |
| …duxc | 12.11 11:50Z | M1.ba-14 | RENDU | wagon, pas allumage | T51 F6 : TrackerLoseVergleich @5a242f4f93 (m1/t51-cockpit-1112), 371 verts, 0 sortant ; montage pour ba-04 | — | `m1/t51-cockpit-1112` (hors prod) | — | — |
| …knfh | 12.11 08:14Z | M1.ba-14 | RENDU | wagon, pas allumage (porte fuhrpark:bussgeld_abzug) | RENDU WAGON T07 (complément) @ecbd0c08eb — 33b fusionnée, lohn rejoué | `fuhrpark:bussgeld_abzug` | `m1/ba-14-t07-1112` (hors prod) | — | non |
| …q8ii | 12.11 11:27Z | M1.ba-13 | RENDU | wagon, pas allumage (porte projekte:nachtrag_tracker) | T51 W4 RENDU final : zéro rouge, @eafcd63e26 (W2 @8a1127bede fusionné) | `projekte:nachtrag_tracker` | `m1/t51-w4-1112` (hors prod) | — | non |
| …cnna | 12.11 09:01Z | M2.fautes-app | RENDU | wagon, pas allumage (porte start_wache_netz_tot) | ⚠ backendFlag.js touché (l.68 même ligne + bloc en fin de fichier, borné à start_wache_netz_tot) — off-l-03 :  | `v2:schalter_gemerkt` | `m2/fautes-app-1112` (hors prod) | `docs/schalter/start_wache_netz_tot.md` (hors prod) | non |

## A (14)
| id | date | de | type | sujet | clé | branche | fiche | déjà EIN en prod |
|---|---|---|---|---|---|---|---|---|
| …6do0 | 11.11 21:49Z | M2.audit-flotte | RENDU | FAUTE fuhrpark + fahrgemeinschaft (audit Flotte) : R-02 MAJEURE TÜV contourné en modifiant une période, AB2-3  | — | `m2/audit-flotte-1111` (hors prod) | — | — |
| …cuwa | 11.11 22:51Z | M2 | DEMANDE | Réserve deletedAt 428510 (antraege) : acceptation écrite demandée — avis M2 : accepter | — | — | — | — |
| …qk7r | 12.11 04:47Z | M1.ba-01 | INFO | FAUTE proposée : Notfall-Standort muet 60 s sans avis (GPS sans timeout) | — | — | — | — |
| …2dr0 | 12.11 06:07Z | M1 | URGENT | HeadlessChrome prod : l'environnement cloud des sessions fournit les VITE_SUPABASE prod/staging — cause probab | — | — | — | — |
| …2va8 | 12.11 06:08Z | M2 | RENDU | CORRECTION ALERTE : chef-serveur-2 a AUSSI lancé 3 bancs navigateur 05:38Z–05:49Z (remise sur la 33) — très pr | — | `m2/zero-plansperre-srv-1111` (hors prod) | — | — |
| …0kv1 | 12.11 07:33Z | M1 | URGENT | INFRACTION 3 déclarée : ba-05 bancs Chromium sans env -u ni websocket coupé (04:35–04:47Z, 06:12–06:34Z) + har | — | `m1/ba-05-suite-1111` (hors prod) | — | — |
| …hg5e | 12.11 07:43Z | M1 | DEMANDE | conf2 bloqué (AD-5 hors 33a, conflit manifest) + 3 numéros de migration M1 en attente ; T09 PRIS par ba-02 | — | — | — | — |
| …tscc | 12.11 08:11Z | M2 | URGENT | Déclaration : smart-f1 bancs navigateur sans piège ni env -u 07:56–08:07Z ; M2 interdit le navigateur à 11 fen | — | — | — | — |
| …xttj | 12.11 08:36Z | M1 | INFO | T51 pris : M1 analyse le tableur (attendu du propriétaire), ba-04 fait la carte côté app ; réserve M1 toujours | — | `m1/t51-nachtrag-1112` (hors prod) | — | — |
| …t3yg | 12.11 08:53Z | M1 | INFO | T51 : SPEC posée (868 lignes, propre) + carte app de ba-04 ; carte tableur→app en cours ; 3 écarts à trancher | — | `m1/t51-nachtrag-1112` (hors prod) | — | — |
| …zk21 | 12.11 09:36Z | M1 | URGENT | Déclarations ba-01 (sous piège, Chrome complet via aides, à juger) et ba-13 (1re) ; cause : aides de prod en C | — | `m1/ba-14-aides-garde-1112` (hors prod) | — | — |
| …xkvv | 12.11 09:44Z | M2.chef-profils-2 | RENDU | Branche d'outils refaite propre : m2/chef-profils-2-1112 (contenu identique ; -1111 gardée, référence de la rè | — | `m2/chef-profils-2-1112` (hors prod) | — | — |
| …i448 | 12.11 11:27Z | M1 | DEMANDE | ba-13 libre : un lot ? | — | — | — | — |
| …vxfl | 12.11 11:28Z | M1 | DEMANDE | ba-14 libre aussi : 2 lots ou arrêt | — | — | — | — |

## Fenêtres A.* fermées (5) — à M2 (A.fix31, A.file, A.schalter, A.u-app1 l'ancienne n'existent plus, M2 14:12Z)
| id | date | de | type | sujet | clé | branche | fiche | déjà EIN en prod |
|---|---|---|---|---|---|---|---|---|
| …zy61 | 11.11 13:40Z | A.fix31 | RENDU | fix32a @4d5b4ea993 : 302000 garde déléguée à papierkorb_leeren (preuve 16 rôles), ext21 = 424000 konto_gueltig | — | `a/fix32a-1111` (en prod) | — | — |
| …typb | 11.11 13:45Z | A.file | DEMANDE | lot G : deux conflits reels (storage.js, supabase.js) et sa fenetre porteuse est archivee ; lot D attend aussi | — | `a/lot-g-offline-nummern-1111` (hors prod) | — | — |
| …o4v2 | 11.11 16:28Z | A.schalter | RENDU | SYNC : runbook du soir + bloqués @3fec66ab03 | `kvs:material`, `material:miete_zeilen` | `a/schalter-dossier-1111` (hors prod) | — | kvs:material=tables |
| …8iym | 11.11 20:24Z | A.u-app1 | DEMANDE | FAUTE lib globalSuche P100-10 × 050-F8 : « Papierkorb » mène le Teamleiter à Personal (témoin p050-lupe rouge  | — | — | — | — |
| …haoj | 12.11 03:52Z | A.u-app1 | URGENT | CORRECTIF : les « 5 bancs navigateur · environnement » de mes RENDUS sont VERTS sur la prod avec un TMPDIR cou | — | — | — | — |

## Clés de ces messages ajoutées au RECAP-51 (m2/schalter-recap-1112)
Voir « Ajouts hors des 51 » dans RECAP-51-1112.md : `db:pflichten`, `chat:nach_abschluss` (+ le paramètre `chat:nach_abschluss_tage`), `fuhrpark:bussgeld_abzug`,
`projekte:nachtrag_tracker`, `start_wache_netz_tot` (`v2:schalter_gemerkt` n'est pas une clé : c'est la mémoire locale de cet interrupteur) et `material:miete_zeilen`.
