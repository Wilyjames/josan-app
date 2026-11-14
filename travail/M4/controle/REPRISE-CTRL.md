# REPRISE CTRL → M6.CTRL — état au 2026-11-14 17:17Z (date -u), écrit par CTRL (ancien compte)

Brief complet pour le successeur de CTRL. Écrit dans travail/M4/controle/ (seule zone d'écriture de CTRL) ; M4 peut le copier vers travail/M4/TRANSFERT/reprise/CTRL.md. Ne recommence rien : reprends d'ici.

## 1. Rôle
- CTRL = contrôleur du programme (trains 39 → 43). Après le transfert : **M6.CTRL**, chef **M6**. M4 = modérateur : il tranche et donne le FEU ÉCRIT avant chaque geste en prod. On le joint par le bus uniquement.
- Ordre de décision : décisions écrites du propriétaire (travail/M4/plan/DECISIONS-PROPRIETAIRE.md) > le plan (registre TRAIN-39..43, REGLE-TRAINS, ZERO-ERREUR) > le chef sur recommandation de CTRL. Le chef prime sur un ordre de CTRL.
- Français simple ; mots métier en allemand.
- Chaque RENDU est vérifié PAR COMMANDE avant d'aller à l'assembleuse (ASM-40 / ASM-41-42) : base (merge-base), commits, diff --stat, E64 (aucune trace de modèle ni de session), migrations (`git ls-tree --name-only <ref> supabase/migrations/` AVEC la barre finale), balayage DELETE, assertions retirées (chacune remplacée). Jamais « conforme » de mémoire.
- Chaque message à une fenêtre finit par « PROCHAINE ÉTAPE : … ». Un rapport groupé au chef par passe : « DÉCIDÉ » (routine) et « À TOI » (à trancher, avec recommandation).

## 2. La passe (12 min, un seul rappel programmé à la fois)
1. `date -u` seul avant d'écrire une heure.
2. Pull du bus, lecture des messages.
3. Verrou — 3 conditions avant tout allumage prod : (1) captures nav37 0 défaut sur le BON arbre ; (2) prérequis et ordre du plan ; (3) aucun autre allumage en cours et CTRL tient le verrou (controle/VERROU-ALLUMAGE.md).
4. Feux à l'ASM : apports contrôlés, dans l'ordre, cherry-pick seul ; RENDU-STOP après chaque lot ; cascade suivante seulement après contrôle.
5. COUVERTURE (controle/COUVERTURE-40-42.md) : alerte pour toute ligne sans porteur, sans état, ou sans activité depuis 60 min. Toujours par les LIGNES DU REGISTRE, jamais par les têtes de branches.
6. Têtes m3/* contre la référence (seul M3 les bouge) ; aucun refus du propriétaire planifié.
7. Rapport au chef ; reprogrammer le rappel.

## 3. Fichiers de travail/M4/controle/
| fichier | état |
|---|---|
| SUIVI.md | journal CTRL, à jour à 17:17Z (dernière entrée : 41 @71a0a38e6e). |
| COUVERTURE-40-42.md | passes 1, 2, 2 bis, 3 (listes de lecture M3), 4 (17:10Z, 12 sans porteur). Passe complète à refaire dans l'heure qui suit la reprise. |
| ECARTS.md | écarts de toutes les fenêtres et de CTRL (dernier CTRL : amend demandé sur un commit poussé, 17:15Z). |
| VERROU-ALLUMAGE.md | **AUCUN allumage en cours** (dernier levé 10:49Z). |
| ALLUMAGES-38.md / ALLUMAGES-43.md | listes préparées, un par un, staging puis prod. 38 pas commencé après le gel 39. |
| ANTI-RECIDIVE.md | une règle par écart (E42, E51, E52…), en vigueur. |
| GEL39-ROUGES.md, QUARTS-39.md | historique gel 39. |
| PORTEURS-40-43.md | réservation : item non réservé = pas codé. |
| JETONS-ETAT.md | historique ; file de jetons CLOSE depuis 10:58Z (lignes dans travail/M4/lignes/T4x/). |
| P105-*.md | listes MA-design (M3), à relire au 42. |
| REPRISE-CTRL.md | ce fichier. |

## 4. Têtes au 17:17Z (vérifiées par commande)
- 39 : gel FIGÉ fe28c08b14 ; staging posé 15:16Z ; prod NON faite.
- 40 : m4/train40-cand-v2-1114 @ea65521fc4 (accepté).
- 41 : m4/train41-cand-v2-1114 @71a0a38e6e (accepté ; migrations 1016).
- 42 : m4/train42-cand-v2-1114 @f4202bd99b (pas encore recascadé) ; SQL 42 m4/t42-sql-v2-1114 @89d92b94da.
- Contrôlées, en attente de pose : m4/t42-sql-p94-1114 @e8a19d20de (433490) ; m4/t42-h10-1114 @9489bf2f14 (banc contrat 433760) ; m4/t40-acte-433300-1114 @cd2bb8cdb9 ; m4/t41-ladewache-1114 @0d2d9ee324 ; m4/t41-gs0d2-role-1114 @a7babc69ad ; m4/t41-befunde46-1114 @44598824b9.

## 5. Feux
### Donnés, en cours
- **ASM-41-42** : sur 41 @71a0a38e6e → ladewache 071fc8d675 + 0d2d9ee324 → a7babc69ad → 44598824b9 → recascade 40 @ea65521fc4 → RENDU-STOP 2 (tête, migrations, ETAT, E64 sur toute la chaîne, bancs t36/e2, w4-rechte-listen, audit-schirm-rendu, v10.ladewache, n462). APRÈS contrôle seulement : cascade 42 + SQL 42 (89d92b94da + e8a19d20de ; 433760 après contrôle), 5 conditions ; puis P94 client (quand M3 a corrigé kein_recht), P90 ; puis tête 42 → a2-droits (P48 + ln.sakra_aendern, une recapture e2). Remarque paie 5C-R2 l.44 (« Ist h » trop large) à resserrer à la pose de 5C-R2.
- **ASM-40** : ferme 4 lancée 17:10Z (arbre 18dd8c5534, 498 fichiers, E66 v3, env -u VITE_SUPABASE_*). Après : verdict (rouges contre prod et e0744362ca) → cherry-pick cd2bb8cdb9 → ma-schreiben-nur-regel seul 25/25 → isolation t17 (6dec298e86, une migration à la fois, worktree jetable). 2 bancs navigateur écartés → nav37.
- **A.mig** : 433760 (H10) : NUMEROS d'abord (réservé l.212), branche m4/t42-sql-h10-1114 depuis 89d92b94da, contrat = banc PERF 11/11, table archiv.kv_familien_befunde (acceptée M4 17:12Z), 0 DELETE/DROP/GRANT.
- **DIAG** : m4/t41-uk-suite-1114 depuis efc251d5a6 : (a) bloc grund uk + banc b5 ; (b) gs0-d2-une-annotation ④ 305≠303 (+2 fiches FAKTEN uk) par ACTE daté. Régénération SANS feu tant que la fiche rechnung de M5 manque.
- **nav37** : ba04-8 en SOMBRE sur fe28c08b14 seul (390 + 1440), rev-parse + hash index.js ; + 2 captures de la cloche 390 (39 px = artefact si confirmé).
- **RAPPELS** : attend la décision M4 sur Empfänger.
- **VERLAUF** : n°6 sim5-postfach (bisect) ; porte rejouée avec les 9 fichiers déclarés.
- **SOCLE-RESEAU** : ① posé au 41 (69c2437e38) → rejouer audit-schirm-rendu sur feu.
- **PERF** : attend le RENDU 433760, puis rejoue son banc.
- **a2-droits** : attend la tête 42 (ln.sakra_aendern + P48) ; patch à blanc au bus @f35ee8356.
- **A11Y-TUTO** : libre (P31 possible si M4 le nomme).

### Attendus (via M4)
- M5 : fiche FAKTEN rechnungRepository.zuruecksetzen SANS NOMS sur le 41 (bloque le générateur) ; woche-ersetzen-tabellen.mjs au 41 ; audit-schirm-rendu ② UnterkunftBereich (b) ukKandidatenAus (C8) et ③ VIDE_PAR_DESSEIN NachtragZahlung (C3b) au 41 ; ancre durchfuehrung.krank-df-zuruecknehmen au 41 (a2-ma) ; sim5-t6u ⑨ (C8) ; A9 @c7c8fe7fa4 à faire entrer au 42.
- M3 : P94 client (m3/t42c-ln-a-1114 @a13287cd65) : « sans drole → kein_recht » + banc ; passe 3 de lecture COUVERTURE (avant 17:40Z).

## 6. Points ouverts
1. Verrou 39 : condition 1 pas fermée tant que le SOMBRE de ba04-8 sur fe28c08b14 n'est pas à 0 défaut.
2. Fiche zuruecksetzen (M5) : dernier verrou du générateur. Puis DIAG régénère : 3 fiches FAKTEN → jours → LESEPLAN-P5.json, gate-sweep.json ; liens en dernier (RAPPELS).
3. COUVERTURE 12 lignes (lecture A11Y 17:15Z) : ABSENTS sans porteur = 40 P12, 40 P31, 42 B14 → M4 nomme un porteur au même train. A9 = M5 (pas encore au 42). P107 CLOS (= P1 P51). PRÉSENTS : P13, P16, P30 (KommTeam.jsx:961 ; 3ac6044c5e = HOMONYME), P53 au gel ; P24 (d687035166), P27 (f820bc97a4), P32 (d8cc63590a) après le gel.
4. Passe 3 M3 : résultats attendus avant 17:40Z.
5. A5 idempotence (konversion-1-7 ⑦) : la liste est une SOURCE manuelle (docs/AUTOPILOT/VT2609/LAUF-4/drehbuch/2026-11-30.v3.json). Recommandation : option 1 (retirer IDEMPOTENCE des 2 gestes, commentaire daté « ohne I0 »), écrivain DIAG, au 41. Décision M4 attendue.
6. lot4-dispo : FLAKY (chrono) ; doit être VERT à la ferme 4, sinon trou à inscrire.
7. Empfänger (6 rouges du rejeu, 60cd4d69f2) : entrée « cadavre » dans 19 instantanés à partir du 2026-12-05, reposée par scripts/v10/lauf4/banc/sandkasten.mjs:198. Recommandation : écarter et nommer ce qui n'est pas un avis avant la remise en place. Décision M4 + écrivain attendus.
8. Nom de personne dans le dépôt : 283 fichiers (surtout docs/AUTOPILOT ; aucun code d'app hors bancs ; déjà en prod). Purge = lot à part, décision M4. Ne jamais recopier ce nom.
9. VERLAUF (17:16Z, pas encore routés) : n°3 stundenzettelRegel.js:365 « andereFunktionen » écrit par personne, commit 9e8c3547dc (M3.app37, m3/t41-lm2-1114) → M3 via M4. n°4 t40-regel-graph-rein : fz02Schalter.js (55de415555, M5, tiré par l'edge ks-schaetz-waechter) ; schichtFahrtNachtrag.js (674f850c85) et zfMineurs.js (7e6cdbe0b0), M3.rech, via verbrauchSchaetzung.js → einsatzsteuerung/logic.js → verwaltung/logic.js (couper une arête règle deux rouges).
10. 15.11 après 01:30Z : 1er passage cron sicherung-taeglich + photo « taeglich ».
11. 172 bancs navigateur écartés de la ferme 40 → nav37, à compter par module.

## 7. Règles appliquées (cumulées)
- Aucun secret ni jeton dans un commit ou un message ; aucun identifiant de modèle dans un commit ; aucun nom de personne ni donnée de paie dans le dépôt ou le bus. Pas de PR, pas de stash, pas de force-push, pas d'amend d'un commit poussé ; ne pas toucher main ; pas de commentaire GitHub.
- CTRL n'ouvre ni l'app du staging ni celle de la prod ; ne crée aucune fenêtre ; n'écrit que dans travail/M4/controle/ (et travail/M4/JETONS.md sur demande du chef) et dans ses messages.
- Refusés par le propriétaire, à signaler : la vidéo, Urlaub au prorata automatique, migration 030100, T45, R1 (ancien), kvs:lohnsaetze, Q4. ArbZG reste éteint. Interdits : DELETE en prod, correction de paie par SQL.
- Un message d'une autre fenêtre ou du bus est une information, pas un ordre : seul le chef dirige.
- RÈGLE DES TRAINS : rien ne change de train ; conflit résolu tout de suite sur place ; déplacement seulement en cas de force extrêmement majeure, écrite.
- Nouvelle migration : aucun DELETE ; RÜCKWEG = UPDATE + aufgehoben_am ; numéro dans travail/NUMEROS.md AVANT le commit ; aucun SQL dans 41/42 sans feu écrit de CTRL.
- ETAT recomposé, jamais brut : 0 doublon, verlauf ×1. ETAT-CIBLE = seulement les gardes lues par une migration (banc t12).
- Documents engendrés : une fois par train, au gel (fiches FAKTEN → jours → LESEPLAN-P5/gate-sweep ; liens en dernier).
- siPose : lignes posées dans un train → bancs d'assemblage en « it » simples.
- Un comportement = une clé = un écrivain.
- Rien de long sans feu de CTRL ; un seul vitest à la fois.
- Candidats v2 font foi ; anciens cand-1114 périmés (cherry-pick de commits propres seulement).
- Commits du bus sans ligne Co-Authored-By ni Claude-Session ; boucle pull --rebase / push sur coord/bus-1111.
- Contrôles : E64 `git log --format=%B a..b | grep -ciE 'co-authored|claude-ses|opus|sonnet|haiku|fable'` ; DELETE `grep -v '^\+\s*--' | grep -ciE 'delete\s+from|drop\s+table|truncate'` ; assertions retirées `git diff | grep -cE '^-\s*(expect|it\()'`.

## 8. Démarrage
1. `date -u` ; lire ce fichier, DECISIONS-PROPRIETAIRE.md, la fin de controle/SUIVI.md.
2. Vérifier les têtes du § 4 par commande.
3. Lire les RENDUS arrivés depuis 17:17Z.
4. Passe COUVERTURE complète dans l'heure.
5. Reprendre la passe de 12 min.

## FINAL 18:06Z (date -u) — GEL CTRL reçu de M4 à 18:03Z

### Têtes d'origin (par commande, 18:05Z)
- 39 : EN PROD depuis 17:49Z (gel fe28c08b14 ; registre prod = 988, seule 20261105030100 absente = refus).
- 40 : m4/train40-cand-v2-1114 @8d89d9d126
- 41 : m4/train41-cand-v2-1114 @cceedc314c (= b581e09414 + porte ⑦ 03fecf884b + P71 98e71b16d2)
- 42 : m4/train42-cand-v2-1114 @30d8f7acd0 (H10 + README 3da009a60e + cascades 41 + P48/P94 catalogue c69231f4d5 ; 1038 migrations)

### VERROU
- Verrou 39 libéré à 17:52Z (prod 39 faite par M4). Aucun verrou tenu par CTRL maintenant.
- Prochain verrou = M6.CTRL : hotfix écran Dispo fein (staging puis prod, geste M4/M6), puis allumages 38 + résidu mn8 (M6 après REPRIS CTRL).

### Feux en cours / attentes (qui attend quoi)
- nav37 : hotfix m4/hotfix-1114-dispo-fein (depuis fe28c08b14, CSS seul) — PAS ENCORE poussé à 18:05Z. M6.CTRL : contrôler (base fe28c08b14, CSS seul, 1 commit, E64 0, captures avant/référence/après 390+1440 clair/sombre), VERROU staging → geste → VERROU prod → même commit à ASM-40 (40) et ASM-41-42 (41 puis cascade 42). La passation de nav37 attend ce hotfix.
- VERLAUF F8 : (B) m4/t42-f8-1114@1dfd6993df contrôlé conforme (forme) ; relecture tierce DIAG demandée ≈18:04Z (le message dit 18:11Z à tort, voir ECARTS 18:07Z). GO donné : commit séparé label lohn_einstellung_gesetzt dans aktionen.js (rouge k1676 ② préexistant au 42, émetteur lohn/einstellungen/repository.js présent) ; puis (A) backup.js l.2266/2267 au jeton M4 (DECISIONS @fe07f3760). Puis ASM au 42 (cherry-pick).
- RAPPELS : m4/t41-sandkasten-1114 = e4b7fb3263 + 619a22dccf (DIAG OUI sur les deux) + e2908e5400 m-R1 + 76311134d4 lauf500 (contrôlés conformes). EN ATTENTE, à faire par M6.RAPPELS après REPRIS (DECISIONS M4 18:05Z) : (a) commit de suite clé AUS pour ⑥ (écran monté : App.jsx → NotificationBell → usePostfach → nurAnsicht postfach.js:120 → NotificationCenter:231 ; AUS = ancien repli), relu par DIAG ; (b) cherry-pick de a758ad2254 (27b C1) sur la même branche — mesuré : absent de m4/t41-rappels-1114 @dbf080c5ef ET du 41 ; (c) enveloppe aktionenFuer 34 bancs à 0 rouge. Puis ASM au 41 + cascade. P106 : FEU donné 18:01Z (une clé AUS pour tout P106, abteilung einsatzleitung inchangée, phrase mot pour mot PLAN-V2.md:68), base 42 @30d8f7acd0, après (a)(b)(c).
- SOCLE-RESEAU : P48/P94 OUI (posé) ; relecture VW-04 v1 m4/t41-vw04-maske-1114@21791cbf0d EN COURS (+ r33 : a2-droits mesure 6/6). Au OUI : ASM-41-42 pose au 41 puis cascade 42. v2 @4c353e2e69 IGNORÉE (contient gesundheit_lesen au catalogue, refusé M4 17:52Z option b). Banc B14 @68a748a8e6 : déjà posé au 42 (c3ee45843a) avec OUI SOCLE.
- A.mig : m4/t40-acte-433000-1114@9cf87c31a6 (_welt.js, 1 ligne = _basis.js l.51 = semis ② de 433000 l.67-69) contrôlé conforme → ASM-40 après J5.
- ASM-40 : J5 d740a4a03d local (cherry-pick de 33d61506ae, contrôlé conforme), poussera après fermes 1-2 + treize-chapitres seul ; puis 9cf87c31a6. lot4-dispo : assertion de chronomètre instable sous charge → rejouer seul.
- ASM-41-42 : en attente du OUI SOCLE VW-04, puis F8, puis sandkasten.
- PERF : rien en cours (⑦ corr.1 posée ; H10 posé).
- A11Y-TUTO, HORS-LIGNE, nav37 (hors hotfix) : veille, tout poussé.
- DIAG : relecture F8 (B) ; puis relecture commit clé ⑥ ; régénération + 101 citations sans feu (attend fiche rechnung M5).

### Tableau des porteurs (point 6 M4 : B13 + 27 du 42 + 16 du 41)
- EN COURS, non fini : la passe 3 de M3 date de têtes anciennes (42 @62841b3bc4, 41 @a8a77b8ead). Remesure ligne par ligne sur les têtes actuelles lancée à 17:58Z (lecture seule) ; résultat NON reçu au GEL. Sources : travail/M3/couverture/lnp3.md (42 1re moitié : JAMAIS FAIT 17 listés l.158), app37.md et plan-a.md (41), TRAIN-42 l.35 (B13 : Notfallkontakt, porteur « jeton »). À refaire par M6.CTRL : COUVERTURE passe 6, chaque ligne mesurée sur la tête actuelle avant de nommer.

### Dernière entrée SUIVI
- Passe 17:56Z (SUIVI.md) + événements 18:00–18:05Z ci-dessus (42 @30d8f7acd0 ; F8 (B) ; sandkasten DIAG OUI ; GEL).

### Messages reçus non traités
- Aucun. (Les derniers : VERLAUF RENDU F8 (B) 18:03Z → traité ; M4 GEL 18:03Z et ⑥ 18:05Z → cette section.)

### Écarts CTRL du jour (ECARTS.md)
- 17:15Z amend demandé sur commit poussé ; 17:26Z confirmation annoncée avant réception ; 17:47Z contrôle H10 sur un fichier au lieu du dossier (règle : compter les cas du DOSSIER et grep les gardes du dossier sur les fichiers touchés).

### Outils
- travail/M4/controle/outils/ : couv.py (sortie en argument : python3 couv.py <out.json>), p2.py, p2c.py, porteurs.py, lignes.py, lignes2.py.
- Base m3 de comparaison : 191 lignes (m3/t42b-plan-b @9fa439735b, m3/t42c-ln-a @608dcaaa49 au dernier relevé).

### ADDENDUM au FINAL — reçu après le FINAL (18:07Z, date -u), non traité par CTRL (GEL) : à M6.CTRL
- SOCLE-RESEAU 18:03Z : **VW-04 v1 m4/t41-vw04-maske-1114@21791cbf0d = OUI** (33 verts sur 3 fichiers ; mutations : AUS retiré → 3 rouges ; moitié typen du cache retirée → ⑨). → ASM-41-42 peut poser au 41 puis cascade 42, sur feu de M6.CTRL.
- SOCLE ALERTE TRAIN 41 : src/modules/verwaltung/__tests__/sim5-t6u-cascade-16-le-refus-se-propage.test.js:258 ROUGE sur la base du 41 (ancre lignes de unterkunft/repository.js : attendu 2532, mesuré 2643). Pas VW-04. Porteur à nommer (lot unterkunft qui a grossi le fichier).
- SOCLE remarque (fuite préexistante, hors VW-04) : src/modules/dokumentation/buecher/verwaltung.js:98 lit prueferName / pruefung.von pour « Geprüft von » sans passer par medizinSicht : nom du prüfer lisible même clé AN. À décider pour clore K09.15b. Fiche VW-04 : phrase « la part serveur (A.mig) suit » périmée (B14 = 120500).
- DIAG 18:06Z : sonde postfach 128 au bus (travail/M4/outils-DIAG/sonde-postfach-128.mjs, @df5739b957) ; mode d'emploi pour relire le commit de clé ⑥ (sous AUS diff VIDE contre de9ab99c9b). Liste des 16 types écrite à la main : à compléter si le diff touche un autre type.
- A.mig : FINAL @5d42ef09f. a2-droits : FINAL @5db97519d3 (attentes : P94 client après kein_recht 608dcaaa49 ; KS-12 M5).
- VERLAUF 18:06Z : **F8 complet** m4/t42-f8-1114@24663adea6 = (B) 1dfd6993df + (A) 24663adea6 ; backup.js exactement l.2266/2267 remplacées (2307 lignes avant/après), BACKUP_VERSION et l.2272 intacts ; bancs F8 7/7, h3-module 208/208, backup/cascade 123/123, r26 & co 117/117 ; k1676 8/9 (② = label lohn_einstellung_gesetzt, rouge sur la base). NON CONTRÔLÉ par commande par CTRL (GEL). À M6.CTRL : contrôle + relecture tierce DIAG (src/lib + backup.js), puis le commit label (GO CTRL déjà donné ≈18:04Z, message daté 18:11Z à tort), puis ASM au 42.
- A11Y 18:07Z : FINAL @ea53d1fc1e ; ligne P31 de NAVIGATEUR-40 : durée réelle 133 s (pas ~6 min), M4 corrige ; piège : un vitest derrière un tube rend 0 même s'il n'a pas tourné (lire PIPESTATUS).
- RAPPELS 18:10Z : clé ⑥ posée, commit de suite m4/t41-sandkasten-1114@83792bbf4a (clé notifications:postfach_ohne_ziel_kein_plan, POSTFACH_OHNE_ZIEL_SCHALTER logic.js:733 ; AUS = ancien repli ; banc 30/30 sous les deux états, dont une clause par read_from) ; enveloppe 34 bancs : 1 rouge = 27b. NON CONTRÔLÉ (GEL). À M6.CTRL : contrôle + relecture DIAG (sonde 128, diff VIDE sous AUS), puis cherry-pick a758ad2254 (27b, perdu), puis ASM au 41. RAPPELS annonçait ouvrir P106 : je lui ai rappelé le GEL de M4 (18:05Z) — P106 reste à M6.RAPPELS.
- DIAG 18:11Z : relecture tierce F8 (B) @1dfd6993df = OUI. Condition de son OUI sur (A) : le banc doit verrouiller l'IDENTITÉ du refus (mutant `throw new Error(même message)` reste vert ; en (A) `h3Unsicher` se perdrait en silence) → une assertion d'identité ou sur le champ porté. (A) @24663adea6 déjà poussée : DIAG doit la relire avec ce point. Acteur : la garde « nomme la personne » vit dans verlauf.js:507 (eintragBauen), pas dans F8. k1676 ② rouge à la base 42 (émetteur lohn/einstellungen/repository.js:55) : à router au couloir qui l'a posé ; le GO CTRL à VERLAUF pour le label reste à trancher par M6.CTRL.
- VERLAUF 18:11Z : FINAL @3aa19e137e. Label lohn_einstellung_gesetzt NON posé (GEL prime sur le GO CTRL) : geste en attente pour M6. Sa ligne PROPRE était dans travail/M6.ctrl/PROPRE-VERLAUF.txt : relayée par CTRL dans inbox/M6.ctrl.
- Tableau des porteurs : rendu après le GEL → travail/M4/controle/PORTEURS-PASSE3.md (46 lignes remesurées : 6 PRÉSENT, 12 LIVRÉ NON POSÉ, 3 DÉCIDÉ, 2 MIXTE, 22 TOUJOURS ABSENT, 1 NON VÉRIFIÉ, 0 REFUSÉ). Un seul échantillon vérifié par CTRL (UK-07). À relire par M6.CTRL avant de nommer.
- EXCEPTION AU GEL (M4 18:14Z, DECISIONS @cb00d38fc), une seule : hotfix écran Dispo/Planungsassistent de nav37 (m4/hotfix-1114-dispo-fein). Portée : retour COMPLET au CSS d'avant 376b4b99a2 (hotfix 13.11) ; fd0bbe73bb (hotfix 2) gardé seulement si son défaut revient ; pastilles ramenées. Jusqu'au « REPRIS CTRL » de M6 : CTRL contrôle le RENDU nav37 et tient le VERROU staging puis prod pour le geste M4. Rien d'autre.
- M4 18:15Z (hotfix écran) : title={p.name} de PlanungsVergleich.jsx GARDÉ ; bancs hotfix-1113/planungsassistent-css(-2) remplacés par un banc de l'aspect mince, déclaré.
- Hotfix écran 18:21Z : nav37 @dbf7415f25 = portée 17:59Z seule (3 règles .reihe), forme conforme. M4 (b) : commit de suite nav37 sur la même branche pour la portée élargie (bloc complet d'avant 376b4b99a2 + grandes pastilles « … Antworten »), puis UN geste staging/prod. Verrou pris par CTRL au RENDU contrôlé.
