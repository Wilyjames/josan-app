# TABLEAU DE L'AUDIT — trains 1 à 37 → prod (tenu par M5, adjoint de M4)
Mise à jour : 14.11 00:31Z (v21). Prochaine : à chaque battement (12 min).
Sources : travail/M4/AUDIT-TRAIN1-37.md, travail/chef-38/REPARTITION-AUDIT-38-39.md (verdict M4 …j6hw), travail/chef-39/PLAN-39.md (verdicts M4 …yoda, …h0qw), travail/M1.allumage/PROGRAMME-COMPLET.md, registre/jetons.md.
Repères : prod = coord/train-ecrans-5 @4220f6b695 (14.11 00:09Z, déploiement n°5 : + rech v5, clé rechnung.register_v5 éteinte jusqu'au correctif d'affichage, + Datencenter ; 23:27Z, déploiement n°4 : + lohn-pause, clé lohn:ohne_pause_schicht éteinte en attendant le choix d'écran du propriétaire, + Planungsassistent ; n°3 à 22:34Z : quelle-dokumente, tank et migration 432670, clé kraftstoff:anfrage_korrektur éteinte exprès). Train 38 = a/train38-1113, GELÉ @4d2b6100ca (21:13Z). À 23:50Z : contrôle visuel clos, rien ne bloque la pose ; le chef M1.ba-24 est bloqué par les permissions de sa session ; le regel (ancres T07, WORTLAUT-ABDECKUNG, torWache) est PRIS par M2.chef-serveur-2 (23:57Z) ; REGEL POUSSÉ à 00:20Z : a/train38-1113 @4f6290473c (acte 298 → 300 fait, torWache entré, wagon 16 laissé au 39) ; reste : merge de la prod n°5, suite en 8 parts (6 distribuées par M5 à 00:30Z), nav ; puis suite, BON, pose par un commit unique de M4. Train 39 (chef M2.chef-37) : V1 MONTÉE, 12 wagons (D11 + lot j + css m2, D9, D10, D2, T10, A2-ma-19, verw-c, sans-npx, D23, D25, T01, T48). ATTENTION : a/train39-1113 @560eac8b99 porte 19 lignes de signature (faute déclarée par le chef) : elle est gelée et ne sera pas posée. La suite est sur la branche propre m2/train39-v1-propre-1113 @d0c56b143b (0 signature, 22520/21440/1901, vérifié par M5 à 21:46Z) ; DÉCISION M4 22:01Z : le 39 continue sur une branche NEUVE a/train39b-1113, à la tête propre, avec des auteurs neutres (règle : aucun commit d'auteur « Claude » ne monte en prod). CRÉÉE @c7399935ec et VÉRIFIÉE par M5 à 22:26Z : arbre identique à la V1 propre, 0 signature, 0 auteur « Claude » sur sa part, 22520/21440/1901. Le 38 (sa base) porte 31 commits d'auteur « Claude » : M4 pose le 38 par un commit unique ; RÈGLE M4 22:32Z : le 38, le 39 et le tutoriel montent chacun par UN commit unique de M4. Tête du 39 à 00:16Z : @9e4c86bdbd (prod n°5 mergée ; 0 signature, 0 auteur « Claude » sur sa part), 0 signature, 22520/21440/1901.
Les têtes de cette v1 viennent des documents ; M5 les confirme par ls-remote à chaque RENDU (colonne « état » : « tête vue » quand c'est fait).

Lecture des colonnes : décision = pris / laissé / clos (M4) · manque : rep = reprise, mig = OUI A.mig, 4b = 4 bis (lecteurs complets), nav = banc navigateur + contrôle visuel, jeton = App.jsx / styles.js / roles.js / src/lib, accord = phrase du propriétaire.

## En bref (pour le propriétaire)
- 26 oubliés (D) : 3 clos ou déjà en prod (D2, D7, D10), 1 à vérifier seulement (D12), 6 au train 38, 13 au train 39, 3 hors train (D6, D8 : gestes de M4 seul ; D26 en partie).
- 8 « jamais tranchés » (E) : 4 hors train chez M4 (E1 à E4), 3 au 39 (E5, E7, reste de E8), 1 acte du propriétaire (E6).
- Interrupteurs (F) : lot L1 allumé en prod à 20:12Z (les 3 clés sont allumées ; 326 a été éteinte de 20:22Z à 21:21Z le temps de son rejeu). Restent L2 (affichage), L3 (serveur), L4 (droits), L5 (paie).
- Abandonnés (G) : chaque ligne est tranchée « pris » ou « laissé » avec sa raison ; rien n'est laissé sans raison écrite.
- Rien n'est sans train, sauf ce qui est un geste de M4 seul (données, staging, allumage).

## D — oubliés
| # | item | décision M4 | train | porteur | tête | manque | état |
|---|---|---|---|---|---|---|---|
| D1 | lohn-mineurs (paie, accepté le 07.11) | pris, ÉTEINT (clé lohn:mineurs_0711) | 39 (V2) | M3.paieA39 ; L-D7 v2 (433000) : M4.r-paie-39 | origin/coord/lohn-mineurs (15 commits) | jetons src/lib reçus (fichier neuf lohnMineurs.js) ; mig L-D7 v2 ; 4b, nav. « Urlaub au prorata » : ENLEVÉ, définitif (propriétaire 20:31Z : « Non, c'est à enlever ») ; contrôle prod + 38 demandé à M3.paiea39 et M3.lnp3 avant 21:10Z (retrait par hotfix s'il en existe un) | en cours, pas rendu |
| B5 | réduction de congé pour absence non payée (affichage Lohn-Monat, né du QCM du 30.10 ; trouvé par le contrôle « prorata » de 20:35Z) | PRIS, autrement (propriétaire 22:07Z) : l'app ne réduit jamais d'elle-même et n'affiche plus la réduction comme un fait ; elle devient une PROPOSITION que le profil qui décide la paie applique (jours modifiables) ou refuse par un écran ; décision tracée, réversible avant la clôture du mois | 39 (V2), sous clé AUS | M3.paieA39 | — | plan rendu 22:12Z et accepté par M4 (clé AUS, droit neuf, 1 migration) ; code, 4b, nav, contrôle visuel | plan accepté, code à faire |
| D2 | restes audit paie (L-M17, L-M7/M12, L-B2) | clos : déjà en prod (trains 24/25) ; on monte le banc témoin | 39 (V1) | M3.paieB39 | m3/d2-temoin-39-1113 @f9f40c20b9 | — | MONTÉ au 39 V1 (tête vue) |
| D3 | R3 koord / T1 (droit majeur) | pris, sous AUS koordination:aufgaben_garde | 39 (V3) | M2.s-droits37 (clone M5 lancé 20:20Z) | m2/s-koord-d3-39-1113 @5b5c6d0fff | 4 bis fait (1614/1614) : 1 rouge neuf causé par D3 (c15-e21-kennzeichnung) → v2 poussée @6376bb932d : porte c15 « e18_01 » (le nom e18_t1 est refusé par la table), 432920 v2 à re-relire par A.mig, jeton rechteKatalog.js (1 ligne) après a2-durch ; 271 nav | 46/49 ciblés, 3 rouges = la ligne du jeton |
| D4 | rueckzahlung-garde | pris, sous AUS | 39 (V3) | M2.a2-droits | @d914a88907 (432930) | 4b, mig, nav | en cours |
| D5 | ma-erreichbarkeit client | pris, sous AUS mae:client | 39 (V4) | M1.ba-22 + M1.ba-18 | m1/ba-22-d5-39-1113 @0c92882c7c ; serveur 432940, 432950 | jeton App.jsx REÇU 22:13Z (repris à ba-21) ; 4 bis en cours @d073d85756 ; nav 334 bancs demandée à nav37b | en cours |
| D6 | R7 ist-maid (112/640 cases sans maId) | pris, hors train | hors train (V5) | M2.a2-droits (M4 22:43Z) ; M4 pose | origin/coord/ist-maid-r7* | étapes 1-2 (bancs locaux, aucune écriture) : OUI ; comptage : M4, une lecture ; ÉCRITURE par SQL : touche la paie, ATTEND LA RÉPONSE DU PROPRIÉTAIRE (question posée par M4 à 22:54Z) | commencé (état des lieux) |
| D7 | aktueller_mitarbeiter_id | CLOS (lecture prod unique de M4, 19:50Z : 3 = 3 sur 48) | — | M1.ba-18 | banc 6/6 sur le 38 | rien | clos |
| D8 | bascule zuweisungen → schicht_zeilen | pris, hors train | hors train (V5) | M4 + A.mig | — | plan écrit, staging d'abord | pas commencé |
| D9 | stat-mineurs Kosten/Erlös je MA-Stunde | pris | 39 (V1) | M1.ba-18 | m1/ba-18-d7-d9-1113 @fce614a889 | nav 214 chez nav37 | MONTÉ au 39 V1 (tête vue 21:46Z) |
| D10 | MaStundenV5 + MJ-D1/D3 | clos : couvert par MA-DESIGN-2 (en prod) ; on monte le banc | 39 (V1) | M1.a3-sql | m1/d10-stunden-v5-1113 @0a613eb054 | nav 179 chez nav37b | MONTÉ au 39 V1 (tête vue) |
| D11 | mineurs acceptés (7 reprises) | pris | 39 (V1 ; ZF-m1/2/3/5 en V2) | M2.chef-37 (clone M5 lancé 20:18Z) | m2/d11-39-1113 @17bd42136e | 4b à la tête du 39 ; ZF (V2) : src/lib lnw.js | MONTÉ au 39 V1 avec lot j et css m2 (@95dd62a6b1, tête vue) |
| D12 | rouges-charge 3/4 | vérification seule | 38 (au gel) | M1.ba-24 | m2/charge-rouges-1112 (train 35) | suite entière du gel | à vérifier 21:30Z |
| D13 | décisions Lohn A–G (7 clés) | pris, ÉTEINT | 39 (V2) | M3.app37 | origin/m2/lohn-entscheide-1111 @f430fb0cae | rep, 4b, nav | pas rendu |
| D14 | l-audit-lohn lots 1/2/3 | pris | 39 (V2) | M4.r-paie-39 | m4/r-paie-d14-39-1113 @9216be83ea (17 commits, 3 clés AUS ; merge de paiea39 ; rouge « 167 » corrigé) | OUI s-lib37 21:54Z ; 0 ligne en plus partout @31b858250e ; suite entière sous piège lancée 21:46Z ; ordre lohn.js avec T40 à trancher (n°37) ; nav | en cours |
| D15 | paquet s-lohn04 / ba-03 | pris : C6 au 38 ; paie 3 au 38 si jetons, sinon 39 ; le reste au 39 | 38 + 39 (V2) | M3.app37 | C6 m3/paie-38-c6-1113 @1a0ad48e04 ; reste : 7 têtes (PLAN-39) | reste (D15) : rechte.js donné 21:22Z, App.jsx au rang de la file, 432720/730/740 ; l'écran fzteam passe derrière le lot chunk-plan (borne 140) ; 4b, nav | paie 3 rendue @5617f5c754 ; D15 en cours |
| D16 | Verwaltung AV-02 / AD-2 / AD-3 | pris | 38 (wagon 16) | M3.lnp3 | m3/av02-38-1113 | 4b, nav ; AV-02 : la prod (p046) gagne (M4 20:24Z) | en cours |
| D17 | T18 sauvegardes SQL | clos pour l'audit : déjà monté au 38 (432690/700/710) | 38 | M1.ba-24 | m1/ba-24-t18w-38-1113 @41f042a2c2 | — | monté |
| D18 | T48 Bautagebuch v2 (→ 432760) | pris | 39 (pas rendu avant le gel du 38) | M3.rech | @417d1ba4af | nav + contrôle visuel | MONTÉ au 39 V1 (tête vue, 432760) |
| D19 | T03 v2 Unterkunft (432590) | pris | 38 | M1.ba-18 | @71c384c88f | jeton src/lib backup.js (après gf38), 515 nav | node 7270/7270 |
| D20 | purge 432380 / austritt 432360 / Notiz 432410 / maregel | pris | 38 : austritt → 432780, Notiz → 432910, torWache 432530 ; purge → 432790 : 38 si avant 21:00Z, sinon 39 | M2.a2-droits ; M1.ba-24 ; M2.s-maplan37 ; M3.rech | Notiz @86009df0b3 | austritt : 4b ; torWache : nav ; purge : 4b | en cours |
| D21 | A2-sql mineures ; a2-partiels 06 ; A2-ma-19 | A2-sql : pris (38, 432800…) ; a2-partiels : DOUBLON prouvé ; A2-ma-19 : pris sous AUS zeiten:ist_offen_bis_antwort | 38 + 39 (V1) | M3.lnp3 ; M1.a2-ma (clone M5 lancé 20:19Z) | A2-ma-19 : m1/a2-ma-fix-1113 @83b62c0d26 | A2-ma-19 : jeton App.jsx (rang 2), 4b (s-noms37), nav (nav37, ~21:45Z) | en cours |
| D22 | T10 Kaution / T28 / T05 / T45 / a2-plan-14 | T10, T28, T05 : pris ; T45 : LAISSÉ (« ne pas livrer », le vrai wagon est en prod) | T10 : MONTÉ au 39 V1 ; T28 : 38 ; T05 : 39 | M1.ba-22 ; M3.css37b ; M1.ba-21 | T10 @6d79a7e2e7 ; T28 @13bacaf384 ; T05 @2fc7d0d5d7 | T10 : 4 bis 3857 fait (0 rouge neuf), reste nav ; T28 : 259 nav ; T05 : porteur M1.ba-22 APRÈS D5 (M4 22:20Z ; l'ancien porteur ba-21 n'avait plus de fenêtre) ; jeton App.jsx, 4b, nav | T10 monté ; T05 repris, pas commencé |
| D23 | ba-05 w2 (K-01, R-02) ; ba-05-material | w2 : pris ; material : clos (déjà remplacé, 3 clés AUS à allumer) | 39 (V1) ; allumage hors train | M3.rech ; M4 + M1.allumage | m3/ba05-w2-38-1113 @691d7122d9 | nav ; 3 clés en L4 | MONTÉ au 39 V1 en un commit (tête vue) |
| D24 | lot j ; T01 hors ligne ; L07 Josan G3 | lot j : pris ; T01 : pris sans la photo ; L07 : pris | lot j, T01 : 39 (V1) ; L07 : 39 (M4 22:20Z, jeton App.jsx après D5 et T05) | M2.s-noms37 ; M3.rech ; M3.josan37 | m2/lot-j-39-1113 ; T01 @3023b2b2ae ; L07 @a60b32b57b | lot j : RENDU @cbc4410971 (2116/2116 propres), nav 251 en attente ; T01 : 4b, nav | lot j rendu |
| D25 | ba-06 aup-uk / dt-01 + B3 | pris | 39 (V1) | M3.rech | m3/ba06-b3-38-1113 @59dc6c7b3d | 4b ET nav sur la tête du 39 | MONTÉ au 39 V1 en un commit (tête vue) |
| D26 | anciens sans successeur | SQL anciens : pris (numéros neufs > 432910) ; s-flotte : clos (déjà remplacé, reste l'allumage geld_sicht.material) ; LAISSÉS : 429910, T45, ZF-m4 ; mod-tutorial : pris comme base du tutoriel | 39 (V3, V4) | M1.a3-sql + A.mig ; W1 : M3.app37 ; fix-verw-2 reste : M3.lnp3 ; tutoriel : M3.tuto37 | voir PLAN-39 et D26-TRI | numéros A.mig, 4b, nav ; porteurs nommés 20:24Z : l-audit-mix → s-wagons37b, l-revue-b → s-maplan37, ba-01-ma-propre → a2-ma (jetons src/lib à demander) | tri fait |

## E — pas commencé / jamais tranché
| # | item | décision M4 | train | porteur | manque | état |
|---|---|---|---|---|---|---|
| E1 | idle_in_transaction_session_timeout 60 s | pris, hors train | hors train (V5) | M4 + chef-serveur-2 ; M1.a3-sql (432970–432990) | observation staging d'abord | en préparation |
| E2 | admin-accounts avec vérification du jeton | pris, hors train | hors train (V5) | M4 | redéploiement staging puis prod | pas commencé |
| E3 | staging : août 2026 fermé, miroir Stammdaten | pris, hors train | staging seul (V5) | M4 | geste staging | pas commencé |
| E4 | paie : tableau prod vs Lohnnachweise, réalignement par l'app | pris, hors train | hors train (V5) | M4 + renfort paie | par l'app seulement, jamais SQL ; accord | pas commencé |
| E5 | patchs ag-E3, 98 ancres, h2-ca85 | à classer (reprendre ou dépassé) | 39 (V4) | renfort G (M2.s-noms37) | tri ligne par ligne | pas commencé |
| E6 | Wortlaut L-M5 (ÜZ 25 % > 8 h/jour) | CLOS par M4 (20:30Z) : le Wortlaut n°560 du 07.11 vaut acte | 39 | M3.paieA39 (le pose dans la base du Wortlaut) | écriture du n°560 | à poser |
| E7 | 31/32 migrations d'avant le train 1 | tri fait : 5 couvertes, 1 en partie, 10 remplacées, 14 à reprendre, 2 incertaines | 39 (V3) | M1.a3-sql + A.mig | écrites sous AUS : 432970 v2 (OUI A.mig 21:48Z, banc KERN), 432980 (OUI sous condition), 432990 v2, 433010 (OUI, coût RLS mesuré = bruit) ; A5/g24 : abandon proposé (doublon prouvé) ; meine_dokumente (433050) : PRIS sous AUS au 39 (M4 22:01Z) ; A5/g24 : LAISSÉ, doublon prouvé ; nav 278 en file | en cours, 701/702 |
| E8 | en vol le 13.11 | 432540 : monté au 38 ; 439999 torWache : 38 (432530) ; a2m : DOUBLON (432800–830 au 38) ; 432620 / gf38 : 38 si jeton, sinon 39 ; 432670 Tank : hotfix ce soir si nav verte, sinon 39 | 38 / hotfix / 39 | gf38 ; M4.hotfix-tank ; s-maplan37 | Tank : nav (1 rouge neuf be-semoire à classer) | en cours |

## F — interrupteurs (programme de M1.allumage)
| lot | clés | classe | décision | manque | état |
|---|---|---|---|---|---|
| L1 | ma:plan_nur_echter_storno (307), komm:anfragen_nur_mit_recht (326), postfach:domaenen (334) | affichage | ALLUMÉ en prod 20:12Z (accord permanent 20:11Z) ; 326 REMISE à aus à 20:22Z par M4 | 326 RALLUMÉE en prod 21:21Z (28/28 ; 1 défaut mineur hors clé, préexistant → faute CSS) | L1 COMPLET : 307, 326, 334 allumées |
| L2 | smart.band_sieben, smart.verbunden_alle, smart.erfahrung_verbunden, anschlaege:nur_besetzte_rollen, material:stueck_familien, verwaltung:kosten_archiviert, projekte:nachtrag_tracker (+ lot 1 du jour : 9 clés smart/josan à sonder) | affichage | pris | contrôle visuel par clé : band_sieben prêt ; verbunden_alle et erfahrung en attente (nav37) ; anschlaege : rendu nav à écrire ; nachtrag_tracker : W1 pas monté (M3.app37) | en préparation |
| L3 | verlauf:archiv_tabelle, kraftstoff:wochen_archiv, josan.gedaechtnis, chat:nach_abschluss(+_tage), eigen_zeile, eigen_eintrag, nk:zweite_meldung, kraftstoff:ma_nachtraeglich, ma:arbeitsunfall, funktion.code_normalisieren, kvs:dokumente, dokumente:ma_beteiligt_schluessel | serveur | pris, une clé à la fois, staging d'abord | 4b du banc de chaque fiche ; kvs:dokumente : question D2 du propriétaire jamais tranchée ; funktion.code_normalisieren : comptage avant | pas commencé |
| L4 | c15 e42_40 : ARMÉE en prod 21:01Z (266 tables ; 18 comptes désactivés sur 115, 0 sans profil ; à rejouer après la prod du 38) ; puis chantier:spiegel_lesen_wie_kv, verlauf:antraege_wie_bildschirm, arbeitsunfall:foto_nur_verbandbuch, stunden_ohne_plan_write, plan.sperre_serveur + plansperre.je_funktion, c15 e21_02, e23, db:pflichten | droits | ÉTEINT jusqu'à preuve | comptage des comptes qui perdent, banc AUS/EIN, phrase d'accord | pas commencé |
| L5 | lohn:abrechnung_nur_lohn, buero:alter_monat_sperre, lohn:bestaetigt_ein_richter, lohn:feiertag_stundengenau, lohn:minijob_baustelle_mindest, lohn:urlaub_ohne_vertrag_unbezahlt | paie | ÉTEINT jusqu'à preuve | preuve de paie par personne (AUS contre EIN), phrase d'accord, une clé à la fois | pas commencé |
| HORS | planung:arbzg_streng, josan.arbzg_tor, josan.vorwarnen ; smart.kein_modell ; smart.auftragsbuch_server | — | LAISSÉS éteints : décision du propriétaire (ArbZG coupé le 13.11 ; kein_modell par QCM) ; auftragsbuch : reste INTERDIT (M4 20:45Z) tant que ses 3 gestes de levée ne sont pas faits ; ils entrent au 39 (M1.allumage) | réallumage ArbZG : seulement sur OK du propriétaire ; auftragsbuch : sonde PT409, 2 bancs, ligne « LEVÉE » | raison écrite |
| après le 38 | 23 clés de fiche sans code en prod (22 au 38, 1 ni prod ni 38 : bestaetigung.homonyme_getrennt → 39) | — | allumables après la prod du 38 | une ligne chacune au programme du 38 | attend le 38 |
| L4 (ajout 20:30Z) | 3 clés de ba-05-material (429310/410/420) et geld_sicht.material (s-flotte) | droits/argent | pris : entrent en L4 (M4 20:30Z) | fiche, comptage, banc AUS/EIN | à inscrire par M1.allumage |

## G — abandonnés / remplacés
| item | décision M4 | train | porteur | manque / raison |
|---|---|---|---|---|
| smart-ki-36 (420600 ; 420800 → 432560) | PRIS ; smart.kein_modell reste éteint | 39 (V4) | M2.a2-durch (clone M5 lancé 20:19Z), m2/a2-durch-ki-1113 @2cbfd289d0 | jeton src/lib rechteKatalog.js (2 lignes, donné …80ao, OUI s-lib37 demandé), numéro pour 420600, suite entière, 517 nav |
| koepfe P2 + koepfe-direkt (431370) | PRIS, réécrits sur 432400 | 39 (V4) | M2.s-noms37 | numéro A.mig, 4b, nav |
| l-perf | PRIS après le hotfix perf, seulement ce qui gagne | 39 (V4) | M2.chef-serveur-2 (clone M5 lancé 20:19Z) | mesure avant/après par nav37 |
| design-stamm5-refus | PRIS | 39 (V4) | M3.css37b | jeton App.jsx (rang 6), contrôle visuel |
| mod-tutorial | PRIS comme base du tutoriel 13 chapitres | 39 (V4) | M3.tuto37 | jeton src/lib/tutorial, 12 chapitres à corriger avant |
| zero-g38 PDF (429880), 431360, 20261108990000 | PRIS seulement si l'apport manque en prod, sinon doublon prouvé | 39 (V3) | M1.a3-sql + A.mig | preuve d'apport |
| AD-4 prorata et lohn:urlaub_anteilig | LAISSÉS, définitif : refus du propriétaire (11.11, redit 20:31Z « à enlever ») | — | M3.lnp3 (contrôle « rien ne proratise ») | preuve |
| la vidéo | LAISSÉE, définitif (propriétaire 19:58Z) | — | — | — |
| R1 unterkunft, kvs:lohnsaetze, Q1/Q4 | LAISSÉS : décisions du propriétaire déjà exécutées | — | — | — |
| 030100 | LAISSÉ : reste hors prod (règle permanente) | — | — | — |
| 57 migrations renumérotées, branches dépassées (h3*, train-A, refonte-fix, kaskade), 429910, ketten-einmal 431340, T45, k3/deploy-t27, s-lib37-waise-brouillon, ZF-m4, dispoteam_praesenz, glocke_droits…liste | LAISSÉS : doublons, déjà en prod sous un autre numéro ou par une autre tête | — | A.mig (preuve écrite des doublons) | preuve à écrire |
| 10 abandonnés sans description | à donner par M4 à chef-37 | 39 (tri) | M2.chef-37 | liste attendue |
| wagon sans-npx @cbbd44f3b8 (retrouvé par le tri de la boîte M4) | PRIS (M4 20:45Z) | 39 (V1) | M2.chef-37 (merge) | nav 8/8 verts déjà rendue ; 4b à la tête du 39 |
| lot « chunk-plan » (né de la borne de 140 fichiers : D15 fzteam + hotfix perf 2) | PRIS (M4 21:22Z) : aucune hausse de la borne | 39 | M2.chef-serveur-2 | jeton scripts/lib/chunk-plan.mjs, lecteurs de vite.config rejoués, mesure nav37 |
| gf38 L6 (roles.js l.223, GfCockpit) | PRIS, au 39 (pas de jeton roles.js ce soir) | 39 | M3.gf38 | jetons App.jsx + roles.js |

## Points à trancher par M4
Voir travail/M5/DECISIONS-POUR-M4.md (liste vivante, relue par M4 à chaque battement).

## Phrases d'accord à préparer (pour M4)
- Affichage B5 : RÉPONDU par le propriétaire à 22:07Z : « le Lohnmanager doit avoir les écrans pour décider ». Voir la ligne « B5 » ci-dessus (lot au 39).
- kvs:dokumente : « Les documents se lisent par les tables (plus rapide, même écran) : oui ? »
- L4 et L5 : une phrase par clé, écrite quand le comptage (droits) ou la preuve par personne (paie) existe.
