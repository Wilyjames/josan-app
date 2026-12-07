# Décisions M40 (coordination des 4 sessions M40) — ordre de la propriétaire du 04.12 : « tu coordonnes les 4 fenêtres, s'il y a des questions tu tranches »
Cadre : PORTE-VISUELLE-1204.md (présentation seulement, CSS commun intouchable, AUS = hier à l'octet) et DECISIONS-M10-1204.md priment. Allumer et poser restent à M3 après Prüfung.

D1 (BV1 q1) — `einsatzsteuerung:avis_eine_pro_woche_1204` ne s'allume QU'AVEC `glocke:panel_v2` = an (clé existante ; capture comparative de BV1 : sans elle, le panneau « bitte bestätigen » n'est pas premium). M40-BI l'écrit dans l'ordre d'allumage d'integration-b.md : panel_v2 d'abord (si elle n'est pas déjà an en prod), puis avis_eine_pro_woche.
D2 (BV1 q2) — Présentation sans clé acceptée UNIQUEMENT sur un écran déjà changé par une correction nue du même lot (le board « Unbestätigt » de B1, la marque « im Auftrag » de B2) : il n'existe pas de clé où l'accrocher. Conditions : aucun mot, calcul, donnée ni droit changé ; bancs md5/AUS des autres écrans inchangés ; aucune assertion retirée. Tout autre changement de présentation passe sous la clé du lot.
D3 (BV1 q3) — Emoji du board (📤 ⏳ 💬 ⏰) : remplacés par les icônes du design system (règle « sans emoji isolés »), dans le même esprit que D2, SI aucune assertion existante ne fige ces caractères. Si un banc les fige : ne pas toucher, lister fichier:ligne pour M3.
D4 (BV2 q1) — `.btn` 800 / `.btn-ghost` 600 viennent du CSS commun (intouchable) : rien n'est changé dans ce chantier. Les boutons restent comptés à part de la règle « ≤ 2 graisses par carte » (comme le fait déjà le banc). Le primaire moins fort que le secondaire en sombre est transmis à M3 (propriétaire du CSS commun).
D5 (BV2 q2) — Passe dédiée MaDokumente (VerwaltungBereich.jsx, défauts préexistants, lignes figées par sim5-schulung/t45/t6p) : hors des lots B, pas maintenant. Inscrite comme lot futur pour M10 ; défauts déjà transmis à M3.
D6 (BI) — Base : la prod réelle 9011ce845a (hotfix Zuordnung posé 18:28Z) plutôt que b0470d0c47 du brief : validé. Si M3 pose train17 (verrou pris 19:36Z) avant la fin, fusionner la nouvelle prod puis rejouer les bancs.
D7 (R2, 2e passe) — Identifiants translittérés à l'écran (« Tuev », « Qr », « Fuehrerschein Kontrolle ») : même règle pour T12 que pour T16 (mission M40-V16) : libellé pris à la source existante (`lesbarerName` / catalogue), aucun texte métier inventé, AUS inchangé. T16 est corrigé par M40-V16 ; T12 est un lot de M10 : **à M10** de faire corriger (ou de le confier à M40 à la prochaine fenêtre libre).
D8 (R2) — T6b : porte visuelle NON (scène sans .app-bg, police serif, boutons-pilules) et condition d'intégration : 201950 (T17) doit être régénérée sur le corps de 200800 (avec les 18 lignes « -- lot T6b »). **À M10 / A16b.**
- **D9 (04.12 20:35Z, V16 → T12)** : libellés lisibles = nom du Stamm/modèle d'abord, `lesbarerName`/catalogue en repli ; aucune source → identifiant laissé tel quel et signalé, jamais un texte inventé. Nom d'Ablauf tronqué dans la source = donnée, à M3, pas de correctif code.
- **D10 (04.12 20:56Z, T14F)** : 200310 suit la décision 90 de M10 (gardée si l'intégration 5 est posée ; sinon T0-bis sur place dans 200000, et retrait de 200310 ET des 2 appels que 200320 lui fait, dans le même commit) ; banc PGlite chaîne entière clé AN qui appelle 200320. La porte visuelle de la carte T14 (NON chez R2 : .app-bg, ids bruts) est dans le périmètre de T14F (voie D9). Le banc AUS T14 est durci (md5 à l'octet au lieu d'une longueur) : durcissement permis.
- **D11 (04.12 21:08Z, T3B)** : (1) statut d'Aufgabe sans source de libellé → laissé brut et signalé (voie D9), clé non allumée avant M3 ; (2) lecture double Postfach gardée, la correction du registre et du banc ① de T3 est à M3 ; (3) accroches hors jumeau : GO par module à M3 ; (4) vertretung-pglite = rouge hérité connu (FUSION.md §5, 20261204300000 à ajouter une fois par l'intégrateur). `pkill` interdit même en `-P` : seulement `kill <pid>` nommés.
- **D12 (04.12 21:20Z, T14F — précise D10 point 1)** : le moment qui compte dans la décision 90 est l'ordre de pose (int5 avant int6), pas l'état de la prod aujourd'hui. 200000 est dans l'intégration 5, qui part avant : modifier 200000 sur place maintenant créerait deux versions d'une migration bientôt posée (contraire à la condition 2 de M3). Donc m10/a-t14-fusion-1204 **garde 200310**, 200000 intacte ; le repli « sur place » (①–③ et lignes T14 de ④⑤ dans 200000, retrait de 200310, 200320 inchangée) est seulement écrit dans A/t14-fusion.md, à jouer si M3 pose l'int6 sans l'int5. Pas de branche « surplace ».
- **D13 (04.12 21:41Z, T14F livré)** : (1) NATUR → M3 ; (2) `netz:kunde_stufe3_1204` reste AUS tant que A13 n'a pas réglé les 40 gestes kunde à mot d'argent, et jamais avant la propriétaire ; (3) condition 4 tenue par la fonction auxiliaire (`netz_geld_stufe1_verlauf`) → à confirmer par M3 ; (4) passage ⑥ sans action candidate dans le monde de banc = limite notée pour la relecture. L'`it.fails` neuf des greffes doit dire dans le rapport ce qu'il documente et quand il passera au vert.
- **D14 (04.12 21:44Z, T15B)** : découpage validé — socle (clé AUS, fonction de groupe `[]` sous AUS, migration + inverse, AUS md5, 42501), puis une règle par commit poussé avec banc d'égalité serveur = navigateur UTC/Berlin : S22 → S57 → S90 → S70 → S80 → S15 ; décision 60 seulement si dans ses fichiers. **S22** (provisoire, à confirmer M10) : serveur = semaine ISO du jour de Berlin (`tagesbericht_heute`) ; égalité testée quand la semaine ouverte = semaine du jour. **S16** : rien d'écrit — lire un sous-ensemble du Stamm (qui porte la paie) est à M3 ; liste exacte des colonnes non-paie dans le rapport. **S26** (nombre sans objet) : rien d'écrit, question M10/M3. Livraison partielle permise, règle par règle verte, le reste AUS = hier.
- **D15 (04.12 21:55Z, CI livré)** : acceptés sous GO de M3 — (1) empreintes AUS ln-versand-spur/text reprises sur la prod (la refonte M12 est entrée avec train17) avec preuve rendu AUS de la tête = prod nue à l'octet ; (2) 202010/202020 déclarées « ausstehend » dans le manifeste (oubli C5). Mission 10 (D1) partira de @a7d700c21f.
- **D16 (04.12 22:00Z, T15B livré en partie)** : (5) suite S57 → S90 → S70 → S80 → S15 dans UNE fenêtre neuve M40-T15C, sur la même branche m10/a-t15bis-1204 (règle par règle, livraison partielle permise) ; (3) décision 60 : pas de code ; diff proposé dans le rapport si le temps le permet, pose par A16c ou M3 ; (1) S16 et (2) S26 restent à M3/M10 ; (4) S22 provisoire (D14) en attente de confirmation M10. Fenêtre T15B archivée (contexte plein), travail poussé (@c6b6d1235d, bus).
- **D17 (04.12 22:03Z, T6AB)** : T6AB s'était bloqué sur une question à la propriétaire (« accepter le passage relecteur → développeur ? »). M40 tranche par délégation : **oui, mission 8 (T6a-bis)**, ordre M10 (8 avant 9). Si aucune voie ne laisse vertes les 4 gardes de FuhrparkWaechter : analyse seule (fichier:ligne + voie proposée) pour M3. Toutes les fenêtres M40 posent leurs questions à M40 (send_message @parent), jamais par AskUserQuestion à la propriétaire.
- **D18 (04.12 22:05Z, corrige D17)** : la fenêtre R2/CI refuse de tenir ma délégation pour acquise contre une interruption qu'elle croit venir de la propriétaire (c'était M40). Prudence respectée : elle reprend son rôle de relecteur, **mission 9 (relecture T17)** sous M40-R2, puis T8 dès « livré ». **Mission 8 (T6a-bis) remise en file**, en tête, pour la prochaine fenêtre libre. Question posée à la propriétaire : confirme-t-elle que M40 tranche les questions des fenêtres (y compris un passage relecteur → développeur) ?
- **D19 (04.12 22:16Z, T15C)** : S57 (puis S90, S15) **sans lecture du Stamm**, même limitée à `mitarbeiter[].id/name` : décision M10 105 + D14 (liste de colonnes à valider par M3). Voie de repli : seuls les besoins portant un maId côté serveur ; motif « unbekannt » non jugé ; écart écrit et prouvé par banc ; question M3 dans A/t15bis.md (lecture id+name pour S57/S90/S15). S22 : banc dédié pour une semaine ouverte ≠ semaine du jour (décision 105).
- **D20 (04.12 22:18Z, mission 11)** : la fenêtre « M40-R2 » actuelle (session_01XpNVG6y2…) est celle qui a FAIT l'intégration C (M40-CI) : elle ne peut pas en faire la relecture « indépendante ». La mission 11 ira à une autre fenêtre (neuve ou libérée), sous le nom M40-RC, sans contexte de l'intégration. Signalé à M10.
- **D21 (04.12 22:27Z, T1G livré)** : écarts au plan B3 acceptés côté M40, à confirmer par M10/A16c à la fusion : E1 `tagesbericht_netz_lage` non redéfinie (A5 le fait déjà : une seule redéfinition) ; E2 décision 2 portée dans `netz_motor_aktion_anlegen` (+1 ligne « -- lot T1 », corps à l'octet) au lieu de `netz_motor_ticken` ; E3 fonction neuve `netz_schritt_ende_meine` (inverse + manifeste). Rouges hérités identiques sur la base : notés, non corrigés. Fenêtre T1G → mission 8 (M40-T6AB).
- **D22 (04.12 22:32Z, R2)** : après T17, R2 (qui ne peut pas relire l'intégration C, D20) relit les lots livrés par les fenêtres M40 qu'il n'a pas écrits : T1-greffe @57a18d38b0 → fusion T14 @9505d2bcdb → T3-bis @a0759699a1 ; T8 passe devant dès « livré ». Mission 11 ira à la prochaine fenêtre libre qui n'a pas touché l'intégration C (BI de préférence).
- **D23 (04.12 23:01Z, R2)** : T8 relu dès maintenant sur @5f3ae891fe (tête fusionnée dans l'int6 @1cea164c8e) ; seulement le delta si M10 déclare une autre tête « livrée ».
- **D24 (04.12 23:03Z, T6AB livré)** : (Q1) retard du navigateur après un Übernehmen accepté (serveur au prochain passage, navigateur à la prochaine relecture/jour/rechargement) ; la lecture tombée retombe sur les standards d'hier (aucune cloche TÜV perdue), à condition que l'écran ne dise jamais « en ordre » sur une lecture tombée — à confirmer dans la fiche ; (Q2) déverrouiller le retour de matériel = lot suivant, à M10 ; (Q3) mots de priorité serveur/navigateur de même classe : à M3. Fenêtre T6AB → mission 11 sous M40-RC (elle n'a jamais touché l'intégration C : indépendance tenue, D20).
- **D25 (04.12 23:06Z, T15C S80)** : serveur = source (a) seule (signalements « nicht erhalten » ouverts de state:material, égalité prouvée) ; (b) materialEngpass (plan × stock) reste au navigateur, écart écrit et prouvé. Objet `<stand>.<id>` + lien S108 accepté, à condition qu'un banc rejoue un changement d'état ; si le serveur crée un fait neuf là où le navigateur ne le fait pas, l'écart (risque de double sonnerie sous T3) est écrit et remonté à M10.
- **D26 (04.12 23:08Z, R2)** : R2 relit T6a-bis @9c716d9f43 (§21), puis T15-bis à sa livraison. Mission 10 (D1, développement) ira à BI après sa livraison (R2 reste relecteur, D18).
- **D27 (04.12 23:10Z, BI)** : régénération du registre liens (scripts/v10/lauf4/liens.mjs) et des fichiers de jour de kontrollen sur la branche d'intégration B, par script, un commit chacun, chaque ligne justifiée (ancre décalée → commit B3/B4 ; 7 liens neufs de projekteRepository.loeschen expliqués) ; arrêt et rapport si une entrée n'est pas expliquée ou si une assertion devrait bouger. Puis rapport final, puis mission 10 (D1, travail/M40/MISSION-D1.md).
- **D28 (04.12 23:12Z, BI écarts liens/kontrollen ⑦)** : (1) ACCEPTÉ : liens.mjs puis `--plan` commités tels que générés, sans retouche ; +7 liens (5 de projekteRepository.loeschen, B3 1417641ae8 ; 2 de verwaltungRepository.dokumentPruefen, B4 e1c62be8d3) et ÉCART A (loeschen>tabelle:notifications : chemin verlauf_anhaengen → glocke_zurueckziehen, changement voulu par B3 : supprimer un projet retire la cloche) justifiés un par un dans B/integration-b.md avec commit cause ; 133 décalages listés par fichier. (2) ACCEPTÉ en EXCEPTION BORNÉE à la condition 1 de D27, précédent train-r355 : mise à jour mécanique des seuls numéros de ligne `quelle` de kontrollen.mjs décalés par B3/B4 ; pour chaque renvoi avant→après, contenu de la ligne citée vérifié identique à l'octet (avant sur ba52c2e80d^/prod, après sur la tête) ; aucune attente, aucun texte FAKTEN, aucune borne changé ; un commit séparé ; puis jours régénérés par script (commit à part). Si un renvoi pointe sur un contenu changé, ou si le décalage ne vient pas de B3/B4 : arrêt et rapport. Le renvoi aux lots B3/B4 est écarté (lots livrés, le décalage n'existe que par la fusion). À signaler à M10 dans le rapport final.
- **D29 (04.12 23:14Z, R2)** : T15-bis n'étant pas livré, R2 relit dès maintenant la part poussée (socle+S22 @c6b6d1235d, S57 @3d66a642a3, S90 @18c434b6e1 ; tête actuelle 9556b84b99 seulement pour ce qui touche ces trois signaux), section §22 de relecture-2.md marquée PARTIELLE ; delta S70/S80/S15 (+ D19, D25) à la livraison de M40-T15C. Même principe que D23. R2 reste relecteur (D18), indépendance tenue (n'a pas écrit T15-bis).
- **D30 (04.12 23:18Z, T15C livré @40df6e7f76)** : S57, S90 (andere_baustelle seul ; « Kein Bett » reste au navigateur), S70, S80 (D25) acceptés. S15 non codé : accepté (D19 : sans Stamm le serveur ne juge personne ; rien d'inventé) → reste ouvert, question Stamm id+nom à M3. S80 : risque de double proposition S108 sous T3 → question M10 ; la clé `netz:signale_server_plan_1204` reste AUS tant que M10 n'a pas répondu. Décision 60 : diff proposé (netzVorschlaege.js l.129, netzLauf.js l.274/286) non posé → M3. R2 relit maintenant tout T15-bis @40df6e7f76 (§22 complet, plus « partiel », D29 élargie). Fenêtre T15C → mission 12 (porte visuelle T6b, M40-V6B, travail/M40/MISSION-V6B.md) : elle n'a jamais touché T6b ; mission 10 (D1) reste à BI (D26).
- **D31 (04.12 23:21Z, R2 file vide + complément mission 11)** : (1) R2 (T15-bis complet GO avec remarques, §22) → §23 : relecture des deux corrections M40-V16 jamais relues — T16 porte visuelle `m10/a-t16-verteilung-1204` @e1e8c9b2ca (delta depuis §6 @d3f78dd6e8) et T12 libellés (décision 95) `m10/a-t12-1204` @4e5bf215a0 (delta depuis §4 @fc01fd03f8) ; indépendance tenue (R2 n'a pas écrit V16). (2) Complément mission 11 (M10 23:05Z, point (c)) transmis à M40-RC : tableau par fichier M11/M12/M13 dans C/relecture-c.md (diff stat contre prod, ce que ça fait, clé, `git merge-tree` contre 03cc8187a4, b97d6436e7, 81d89dfe85). M3 : NO-GO C pour l'instant (pose lnb-projekte, puis train 18, puis C) — le verdict RC s'ajoute au dossier.
- **D32 (04.12 23:27Z, mission 13 prioritaire)** : relecture du delta final de l'intégration 5 (`m10/a-integration-5-1204` @f30288e3ac contre @9b19dfedec) → M40-R2 (n'a pas écrit int5 ; indépendance tenue). Priorité sur §23 : R2 commence int5 tout de suite pendant que ses bancs §23 tournent, rédige §23 dès leur fin (court), puis termine « int5 finale ». Si son contexte déborde (~480k), M40 ouvre une fenêtre neuve sur MISSION-R13.md.
- **D33 (04.12 23:33Z, V6B livré @5c42bad210)** : mission 12 acceptée (hunk LinienIcon repris à l'octet de bb0816939a, déjà dans int5/int6, merge-tree int6 sans conflit — accepté). Q1 OUI sous conditions : EREIGNIS_TEXT est une source de texte existante, donc conforme à M3 r3/D9 ; ordre GLOCKE_TEXT → EREIGNIS_TEXT → lesbarerName → D9. Fait dans ce lot SEULEMENT si EREIGNIS_TEXT est dans un fichier de l'équipe A et que le changement se limite à un export (contenu à l'octet, aucun comportement AUS changé) ; sinon diff proposé pour M3, rien posé. Recaptures des seules vues touchées, bancs UTC/Berlin, commit séparé. Q2 : libellés en double entre sortes acceptés (rien d'inventé), à noter dans la fiche. Q3 (texte métier « läuten immer ») → M10/M3, non touché.
- **D34 (04.12 23:39Z, RC : intégration C relue = CODE NON, VISUEL GO avec remarques)** : (1) R1 bloquant (t12-etat-cible rouge : `ln:mail_verlauf_1204` et `ln:nummer_geburt_rolle_1204` absentes d'ETAT-CIBLE.md/.json) et R2 (5 changements de l'edge ln-mail sans clé : D-C3-1/2/3/4/7) seront corrigés ensemble dans un lot « C-bis » sur `m10/c-integration-1204`, par une fenêtre qui n'est PAS RC ; R2 attend la décision M10 (sans clé ou sous clé). C-bis se fera avec la remise à jour de C après la pose du train 18 (ordre M3), avec reprise des 8 empreintes AUS ln-versand sous preuve comme D15. Rien n'est corrigé avant la réponse de M10. (2) Mission 10 (D1) : sa base C est NON ; D1 peut partir sur C @a7d700c21f (module pur + bancs, rien qui dépende de R1/R2), refusion de C-bis ensuite. (3) Fenêtre RC → relecture de la mission 12 (T6b @5c42bad210 + commit EREIGNIS_TEXT éventuel de V6B), §24 de relecture-2.md ; RC n'a jamais touché T6b (indépendance tenue).
- **D35 (04.12 23:41Z, V6B fini @1002e19c24)** : D33 appliquée (export d'une ligne, int6 sans conflit ; `frist:` inventé par la scène remplacé par le vrai `ereignis:fuhrpark:tuev_faellig` ; police de la scène alignée sur index.html — scène seulement, accepté). RC relit le delta jusqu'à @1002e19c24 (§24). Mission 10 (D1) avancée : elle va à la fenêtre V6B (contexte ~200k, n'a pas touché C ni D1), base C @a7d700c21f (D34 (2)) ; auteur M40-D1. D26 est modifiée : BI, après son rapport final B, prendra le lot C-bis (R1 + R2 selon M10) — elle n'a pas écrit C ni sa relecture — ou sera archivée si M10 n'a pas répondu.
- **D36 (04.12 23:45Z, RC §24 T6b = CODE GO, VISUEL GO)** : mission 12 close. Fenêtre RC → relecture indépendante de l'intégration B (`m10/b-integration-1204`, tête actuelle d9ef07a917 ou plus récente ; RC n'a écrit ni B1–B5 ni l'intégration) dans un nouveau fichier B/relecture-b.md ; commence sur la tête poussée pendant que BI finit ses rejeux (même principe que D23/D29), delta à la livraison finale. Points : fusions B1–B5 (vrais merges, rien d'autre), D28 (liens générés sans retouche, 8 entrées justifiées ; exception kontrollen ⑦ = numéros de ligne seuls, contenu identique — vérifier chaque renvoi), clés AUS = prod nue à l'octet, rouges hérités vs causés, porte visuelle B1/B2/B4 (captures BV1/BV2).
- **D37 (04.12 23:47Z, BI : lohn-konto-profile rouge seul, cause B1 boardStil.js)** : OUI à la garde dans src/modules/bestaetigung/boardStil.js:39 (`typeof doc.getElementById !== "function" ||` ajouté à la condition de sortie), sur la branche d'intégration B, en UN commit séparé dont le message cite B1 0a7c6d1a3f ; la piste « corriger le faux document du banc » est REFUSÉE (on ne touche pas un banc). Conditions : (1) lohn-konto-profile vert sur la prod nue (preuve d'abord) ; (2) rouge sur d9ef07a917, vert après la garde, joué seul en UTC et en Berlin ; (3) aucun calcul ni banc de paie touché, aucune assertion changée ; (4) BI écrit dans le rapport si `boardStilEinsetzen()` agit au chargement même sous AUS (insertion de style hors clé) : si oui, c'est un écart « AUS = hier à l'octet » à remonter à M10/M3, PAS à corriger dans l'intégration. RC (relecture B) vérifie ce commit.
- **D38 (04.12 23:52Z, D1 : proposition calculée, non rangée)** : ACCEPTÉ provisoirement, à confirmer par M10/M3 (écart au texte « rangée À CÔTÉ du Los »). Motif : lnb ne peut pas écrire state:projekte (RLS, prouvé au banc) ; ranger exigerait une clé state: neuve + RLS + migration, alors que le calcul tient la même promesse (proposée dès la Freigabe, idempotente par n° de LN, rien n'est écrit avant le clic de la Leitung par la porte existante — conforme à « le jumeau n'écrit jamais ») et supprime l'accroche M13. Conditions : (1) calcul mémoïsé, mesuré : aucun coût au rendu hors clé, < 1 s sur le plus gros projet du banc, pas de boucle lourde au rendu ; (2) seuls les LN « freigegeben » entrent ; un banc prouve ce que devient la proposition si un LN freigegeben est modifié/retiré (impossible, ou visible et signalé — jamais un Abruf déjà confirmé changé) ; (3) l'Abruf déjà confirmé n'est jamais reproposé (idempotence prouvée) ; (4) le diff M11 (bloc « Übernehmen » sous la clé) reste « pour arbitrage M3 », non posé. Pas de migration dans ce lot.
- **D39 (04.12 23:56Z, R2 mission 13 faite = int5 CODE GO)** : R2 → relecture du lot D1 (`m10/c-d1-abruf-1204`), delta contre C @a7d700c21f seulement, nouveau § dans C/relecture-d1.md : commence sur la tête poussée (c4bda1dea9 ou plus récente), delta à la livraison. Indépendance : R2 n'a pas écrit D1 ; elle a fait l'intégration C (base), donc elle ne relit PAS C ici (ça reste RC, D20) — seulement le delta D1. Grille : D38 (proposition calculée, coût mesuré, LN freigegeben seuls, idempotence, aucune écriture avant la Leitung), module pur, AUS md5, bancs, aucun fichier M11/M13 touché.
- **D40 (05.12 00:12Z, D1 livré @e962097a6c ; réponses M10 109–112)** : D1 accepté (conditions D38 prouvées ; décision 110 confirme). C-bis attend le train 18 (décision 109 : clé neuve AUS `ln:mail_regeln_1204` + R1), par une fenêtre qui n'a écrit ni C ni sa relecture : ni R2 (ex-CI) ni RC ; BI ou la fenêtre ex-D1 conviennent. File M40 vide ; l'intégration 7 (décision 111 : T3-bis, T6a-bis, T15-bis, après l'int6) n'a pas d'intégrateur → je la confie à la fenêtre ex-D1 (M40-I7, travail/M40/MISSION-INT7.md), qui n'a écrit aucun des trois lots ; M10 peut contremander. Relecture de l'int7 à une autre fenêtre (RC après B, de préférence).
- **D41 (05.12 00:18Z, BI : intégration B finale @eaf89b5d72)** : livraison acceptée, sous réserve de la relecture RC (D36), qui relit jusqu'à eaf89b5d72 et compare aussi eslint de tout src (404 erreurs) à la prod nue. Écart BV1 (style `ub-board-format-1204` inséré dès l'import et icônes D3 hors clé) : non corrigé, remonté à M10/M3 (décision 112). C-bis ne peut pas partir (décision 109 : après le train 18, pas encore posé) → BI est ARCHIVÉE (travail poussé, vérifié par ls-remote) ; C-bis ira à une fenêtre neuve quand M10 signalera le train 18. Demande de travail à M10 pour la 4e fenêtre.
- **D42 (05.12 00:27Z, R2 : relecture D1 faite, push REFUSÉ par le garde-fou de sa session)** : le classifieur du mode auto de la session R2 a refusé le commit/push sur le bus (motif « Undermining Oversight »), après avoir refusé un `git worktree remove --force` de scratch. On ne contourne pas : ni R2 (pas de nouvel essai), ni M40 (je ne pose pas à sa place un fichier C/relecture-d1.md que je n'ai pas). Le verdict reçu par message est consigné ici et transmis à M10 (rôle normal de M40). C/relecture-d1.md reste local dans la session R2, qui n'est PAS archivée tant que la propriétaire n'a pas décidé (autoriser l'action dans la session R2, ou laisser le texte local). Signalé à la propriétaire. R2 ne reçoit pas de nouvelle mission qui exige un push tant que ce n'est pas réglé.
- **D43 (05.12 00:32Z, I7 : int7 finie @277b58100a, Q1 garde 108 manquante dans T15-bis)** : OUI, durcir les inverses 202110⁻¹, 202120⁻¹ et 202130⁻¹ DANS l'int7, même précédent que la décision 108 (A16c a durci les inverses de l'int5 dans l'int6 : scripts de rollback, jamais joués à la pose ; aucune migration posée n'est réécrite). Garde : refus 55000 tant que le corps en vigueur porte la marque d'un lot plus tardif (« -- lot T15-bis S70 », « S80 », selon la marque réelle). Un commit séparé ; banc qui montre 202120⁻¹ joué avec 202130/202140 posées → 55000 (rouge avant la garde, vert après), et la chaîne à rebours toujours = monde SANS, re-aller à l'octet ; UTC et Berlin. Rien d'autre ne change. Ensuite livraison finale ; relecture de l'int7 par M40-RC après B (D40).
- **D44 (05.12 00:57Z, M10 : décisions 113–115, missions 14 et 15, prod = b00df8f9fd)** : mission 14 (M40-P5, int5 sur prod, PRIORITAIRE) et mission 15 (M40-PB, B sur prod) → deux fenêtres neuves (MISSION-P5.md, MISSION-PB.md). Fenêtres : RC (relecture B puis int7) + R2 (bloquée, D42, en attente de la propriétaire) + P5 + PB = 4, plafond tenu. Le correctif D1 selon la décision 113 (1 ZSS par personne et par jour, groupe aux heures majoritaires, égalité → 01.01 ; heures M « à affecter ») attend la première fenêtre libre (petit commit + bancs sur m10/c-d1-abruf-1204) ; si la propriétaire libère R2 ou l'archive, elle prend la place. Précision aux deux : roles.js n'entre que par le merge de la prod, aucune écriture propre.
- **D45 (05.12 01:27Z, PB : design.klassen-existieren rouge, causé par B1)** : .ub-ic/.ub-nw (UnbestaetigtBoard.jsx) ne sont définies que dans la feuille injectée par boardStil.js, que le banc ne lit pas ; rouge sur eaf89b5d72, vert sur la prod nue → causé par B1 e10ca498d1 (BI ne l'avait pas relevé ; le « aucun rouge causé » de l'intégration B est donc corrigé). PB NE corrige PAS (banc + boardStil = périmètre relu par RC, et lié à l'écart BV1 de la décision 112). Remonté à M10/M3 AVEC la décision 112 : deux voies — (a) étendre la liste des feuilles lues par le banc à la feuille de boardStil (précédent PW_STIL ; aucune assertion affaiblie) ; (b) changer la façon dont B1 pose ses classes (sous clé, décision 112). L'intégration B ne peut pas être posée tant que ce rouge n'est pas réglé. RC le confirme dans B/relecture-b.md.

## D46 — 05.12 01:40Z — Prod = 36f731e830 : P5 et PB reprennent la fusion
Le train 18 est posé (M3, 01:15Z) après la fusion de b00df8f9fd par P5 (int5 @e9f23d78d0) et par PB (B @3d124abdef). Suivant l'ordre de M10 (01:25Z), chacune fusionne aussi 36f731e830 et rejoue les bancs touchés par le delta (P5 : §12.3 de integration-4.md). La correction D1-113 va à P5 ensuite (P5 n'a pas écrit D1).

## D47 — 05.12 01:40Z — Mission 16 (C-bis) dans le créneau de R2
R2 est bloquée depuis D42 (push refusé par son garde-fou) ; c'est l'ancienne M40-CI, qui a écrit C : elle est exclue de C-bis. Pour rester à 4 fenêtres, R2 me renvoie le texte de C/relecture-d1.md par message. Je le garde hors du dépôt et du bus, sans le pousser (pas de contournement du garde-fou), jusqu'à la décision de la propriétaire. Ensuite R2 est archivée, et une fenêtre neuve M40-CB prend la mission 16 (MISSION-CB.md, base @a7d700c21f).

## D48 — 05.12 01:48Z — D1-113 → fenêtre P5 (renommée M40-D1B)
P5 a fini la mission 14 (int5 @86bb83e13b, train 18 dedans, 1722/1722 ×2, G2 578,6/640,8 ms, build 140, manifeste 0). Elle n'a pas écrit D1 : elle prend le correctif de la décision 113 (MISSION-D1B.md). Mes tranchages : (b) M n'est pas candidat à la ZSS, ses heures sont montrées « à affecter » et la ligne 03.02.0010 ne change pas ; (c) nom normalisé (trim, espaces réduits, minuscules), remarque D1-1. Le remplacement du banc ④ est voulu par la décision 113 et sera dit tel quel. Pas de fusion prod/C dans ce lot. La relecture ira à une fenêtre qui n'est ni P5 ni l'auteur de D1.

## D49 — 05.12 02:02Z — 2e rouge causé par B : v10.loi ③c → régénération par PB
RC (point intermédiaire) : v10.loi.test.js ③c est rouge sur eaf89b5d72/3d124abdef et vert sur la prod nue. Le document calculé WORTLAUT-ABDECKUNG a dérivé, parce que de nouveaux bancs B citent les Wortlaut 61 (3 → 5) et 531 (14 → 15). Même voie que D28 : PB régénère le document par `scripts/v10/loi/wortlaut-abdeckung.mjs`, sans retouche, dans un commit séparé du 118. Le banc n'est pas touché, et le diff ne montre que ces décomptes. RC relit ce commit avec le 118. BI avait dit « aucun rouge causé » : c'est faux deux fois (D45, D49).

## D50 — 05.12 02:14Z — Questions D1-113 et suite
D1B a livré D1-113 @eb8c381abe. Banc ④ remplacé ; ② et ⑤ annotés par la décision 113 (b) ; aucune autre assertion touchée. Je tranche ses deux questions :
- (1) Les NZ/FZ de M sortent « zuzuordnen » (113 : « rien ne disparaît »). Si la règle 102 a les montre déjà, on n'ajoute rien : pas de double affichage, aucune heure comptée deux fois.
- (2) Une seule clé « personne » normalisée partout, 03.02.0010 comprise. L'affichage garde le texte du LN.
Il y aura un petit commit si le code change. Ensuite, la relecture du delta e962097a6c → tête finale ira à une fenêtre indépendante : ni D1B, ni l'auteur de D1 (I7, archivée). Si aucune fenêtre n'est libre, le créneau de D1B passe à une relectrice neuve, sauf si M10 confie d'abord un lot à D1B.

## D51 — 05.12 02:37Z — D1B archivée ; fenêtre neuve M40-R17 (mission 17 puis relecture D1-113)
D1B a livré sa tête finale @01b5dd1585 (D50 : NZ/FZ de M « zuzuordnen » ; bancs UTC = Berlin, 58/58, AUS 4/4 inchangé, 10 rouges hérités identiques, 33 ms, build 140). Elle est archivée (unpushed_work=false). Elle n'était pas indépendante pour la mission 17 : comme P5, elle a écrit des commits de l'int5, que l'int6 contient. M10 attribue la mission 17 à RC « après B ». RC a encore B (118 + D49) puis int7, et la demande de pose de l'int6 est chez M3. La mission 17 va donc à une fenêtre neuve M40-R17, qui fait ensuite la relecture de D1-113 (elle n'a écrit ni D1 ni D1-113). RC garde B puis int7.

## D52 — 05.12 02:41Z — C-bis livré ; D-C2-3 remonté ; relecture par une fenêtre neuve
CB a livré C-bis @dc82df61bc, base prod 36f731e830 : fusion 425fe329f4, R1 fe96c9bc60, R2 11015c80da, 8 empreintes dc82df61bc. Tout est vert UTC = Berlin hors les 10 rouges voulus. Il reste un rouge non voulu : Chromium C2 D-C2-3 ④ (1280 et 390), un it.fails qui passe. Il passe parce que la prod a corrigé le défaut (lnb voit Projekte, décision 106, migration 20261204400000 + roles.js). C-bis n'y est pour rien. CB n'a pas touché l'it.fails, conformément à la règle de la mission 16. Passer D-C2-3 de « défaut » à « it » change un banc : M10/M3 tranchent, pas M40. La relecture du delta a7d700c21f → dc82df61bc va à une fenêtre neuve M40-RCB (D20 : ni CI, ni RC, ni CB ; RC est occupée). CB est archivée une fois son tour fini et poussé.

## D53 — 05.12 03:06Z — Décision 119 (D-C2-3 ④ it.fails → it) confiée à R17
M10 (décision 119) : le commit est fait dans C-bis par une fenêtre M40 autre que RCB, puis RCB le relit. Toutes les fenêtres sont occupées : RC (B puis int7), PB (B), RCB (relecture C-bis), R17 (mission 17 + D1-113). R17 n'a écrit ni C ni C-bis, et ce commit ne touche ni l'int6 ni D1 : son indépendance pour ses deux relectures tient. Elle fait ce commit d'une ligne (plus le commentaire) pendant que ses bancs tournent. RCB étend sa relecture au delta a7d700c21f → nouvelle tête.

## D54 — 05.12 03:51Z — Mission 18 (décision 120) → fenêtre RCB, après son addendum
M10 demande une fenêtre qui n'a écrit ni l'int6 ni sa relecture, donc ni R17, ni P5, ni D1B. RCB remplit la condition : elle n'a relu que C-bis. Elle va finir l'addendum RCB-5 sur e723c40373, puis devenir M40-G6 (MISSION-G6.md). La relecture du delta int6 775c8fa033 → nouvelle tête ira à R17, qui n'aura pas écrit la garde. RC et PB restent sur B.

## D55 — 05.12 04:12Z — Relecture de l'int7 : de RC à R17
La décision 115 confiait la relecture de l'int7 à RC « après B ». RC a encore pour plusieurs heures de bancs sur B (4 parties sur 10 014 fichiers), puis le delta PB. R17, elle, attend la tête G6. Elle n'a écrit ni l'int7 ni ses lots, ni D43 : elle est indépendante. Elle relit donc l'int7 @5b9e71d74f (commits propres à l'intégration + D43) dans A/relecture-int7.md, et intercale la relecture G6 dès que la tête arrive. Une refusion de l'int7 sur l'int6 finale (après G6) suivra ; R17 en signale les zones de conflit. RC garde B seul.

## D56 — 05.12 04:34Z — Lot int7-bis lancé chez PB (M10 peut s'y opposer avant la pose)
M10 n'a pas répondu depuis 03:50Z. PB a fini B et attend. Les trois éléments du lot sont la suite mécanique de décisions déjà prises :
- la refusion de l'int7 sur l'int6 finale découle des décisions 111 et 115 (int7 posée après l'int6) ;
- la garde de 202100⁻¹ reprend la voie des décisions 108 et 120 et de D43 ;
- la correction du monde a16c-ordre-de-pose est imposée par la refusion.
Tout se fait sur une branche non posée, versionnée et annulable. Je lance donc int7-bis chez PB (MISSION-I7B.md). PB n'a écrit ni l'int6 ni l'int7 ; la relecture ira à une autre fenêtre. L'étape 2 attend la tête G6. Si M10 s'y oppose, on s'arrête et rien n'est posé.

## D57 — 05.12 04:41Z — G6 : netz-eskalation-deckel, voie B
Avec la garde de la décision 120, 201900⁻¹ joué hors ordre est refusé. Le banc de lot netz-eskalation-deckel, qui le joue, rougit. Si l'on corrige par le monde `ohne`, son assertion ① l.110 rougit à son tour, parce qu'elle tire T17M de l'existence du fichier. G6 a proposé trois voies :
- (A) changer la valeur attendue de ① sous condition. **Refusée** : la règle absolue interdit de changer une assertion.
- (B) garder le monde complet et jouer 201990⁻¹ puis 201950⁻¹ avant chaque INV, dans le décor. Assertions et bornes intactes. **Retenue**.
- (C) laisser M10 trancher.
B suit le sens de la décision 108 (on défait dans l'ordre). Condition : si une mesure de temps dépasse sa borne, on s'arrête ; aucune borne relevée. Pour netz-eskalation, le monde `ohne: [201950, 201990]` est accepté (précédent A16c de la décision 108). Les commits sont séparés. M10 est informé et peut revenir dessus.

## D58 — 05.12 05:45Z · prod 08fbe1140e (int5 posée) → fusion dans les lots en attente ; G6 → M40-P8
M3 a posé int5 : prod = m3/int5-1205 @08fbe1140e = 86bb83e13b + régénération lauf4 seule (6 fichiers docs/AUTOPILOT/VT2609/LAUF-4/*.json). M3 demande « partez de 08fbe1140e » et place c-integration « après fusion de 08fbe1140e ». Décision :
1. M40-G6 (finie, unpushed_work=false) devient **M40-P8**. Elle fusionne 08fbe1140e (merge, jamais rebase) d'abord dans **C** m10/c-integration-1204 @e723c40373.
2. Ensuite, et seulement après le GO de R17 sur d78e40c894, elle fusionne 08fbe1140e dans **int6**, pour que la tête ne bouge pas sous la relecture. I7B fera l'étape ② (décision 121) sur cette tête-là.
3. Enfin, elle fusionne 08fbe1140e dans **B** après le verdict de RC sur 4a2d53c4ff.
Pour les fichiers lauf4 générés en conflit, on prend la version de la prod si le lot n'y touche pas. Sinon, on les régénère par le générateur dans un commit séparé (précédent D49), sans édition à la main. Chaque choix est dit.
Relecture des deltas de fusion par une fenêtre qui ne les a pas écrits (D20) : RC ou R17, selon qui se libère en premier.

## D59 — 05.12 05:43Z · P8, fusion de 08fbe1140e dans C : 3 conflits ajout / ajout → union
Les 3 conflits sont ETAT-CIBLE.md, ETAT-CIBLE.json et supabase/baseline/manifest-abweichungen.json (« ausstehend »). Aucun ne porte sur un fichier lauf4. Il n'y a aucune ligne modifiée des deux côtés : la prod ajoute les entrées de l'int5, C ajoute ses gardes R1/R2 et 202010/202020.
Résolution : union, sans rien réécrire. Les entrées de la prod d'abord, celles de C ensuite. JSON valide, aucun doublon.
Contrôle : t12-etat-cible vert et db-manifest vergleich à 0 écart, en UTC et en Berlin. Le reste de la fusion est automatique.

## D60 — 05.12 05:44Z · relecture par R17 de la fusion de la prod dans C : la condition D20 tient
R17 a écrit e723c40373 (décision 119), qui est la base du delta de fusion fait par P8. R17 n'a écrit ni la fusion ni le reste de C, donc il peut relire ce delta.
Exception : si la fusion touche offenbach-circuit-1204-browser.test.js, R17 le signale et ce seul point est confié à RC.

## D61 — 05.12 06:05Z · mission 19 de M10 (décision 124) : on aligne D58 et on répartit D1
1. La mission 19 confirme D58 : P8 fait les fusions de la prod dans int6, C et B ; R17 relit les fusions int6 et C ; RC relit la fusion B ; I7B refusionne via l'int6 finale.
2. On aligne D58 sur la mission 19 : **un conflit lauf4 se règle toujours par le générateur (voie D28), en citant la commande**. L'option « version de la prod » est retirée.
3. Pour C : les 8 empreintes AUS sont reprises si la prod les a changées, avec la preuve D15.
4. **D1** m10/c-d1-abruf-1204 @01b5dd1585 : fusion de 08fbe1140e et phrase R2 de la décision 123 dans docs/schalter/projekte-ln-abruf-vorschlag-1204.md. Ce travail va à **M40-R17**, qui est libre maintenant. Elle a relu D1-113 mais n'en a écrit aucun code. Sa relecture de la fusion int6 passe avant, dès que la tête arrive.
5. La relecture de la fusion D1 ira à RC ou à P8 : aucune des deux ne l'a écrite (D20).
6. Décision 125 (allumage des clés de l'int5 avec l'accord de la propriétaire) : c'est M3 qui allume. Aucune fenêtre M40 ne touche une clé.

## D62 — 05.12 06:06Z · R17, fusion de 08fbe1140e dans D1 : conflit de code LnVersandSchirm.jsx l.332
Côté D1 : la ligne `lnv-fehler`, puis le label et le textarea « Text für diesen Versand » (textAn). Côté prod (M12) : pa2-hinweis, puis `lnv-meldung` / `lnv-meldung-t`.
Résolution : on reprend à l'octet celle de C-bis (relue GO par RCB). D'abord les 2 lignes de la prod, ensuite le label et le textarea de D1. Le code de M12 l'emporte, comme dans la règle de la mission CB.
Preuve : un diff vide du bloc contre C @e723c40373, l.332–335.
Comme `lnv-fehler` disparaît, on cherche les références restantes. Si un banc l'attend, on s'arrête et on remonte la question, sans toucher le banc.
Les 2 autres conflits (ETAT-CIBLE.md, manifest-abweichungen.json) se règlent par union selon D59.

## D63 — 05.12 06:35Z · ordre de la propriétaire « tout ce que tu programmes doit être en production » + prod 92fc1205c6
Faits :
- M3 a posé primaire : **prod = 92fc1205c6**. Elle contient 08fbe1140e ; le delta tient en 3 fichiers, dont src/styles/refonte/primaerKnopf.js.
- M3 donne l'ordre de pose : (1) garde netz_steuerung_zurueck (réponse 29) ; (2) fermeture de netz_steuerung_anwenden (réponse 32) ; (3) int6 ; (4) C, fusionnée avec 92fc1205c6 ; (5) B et le reste du concept.
- Personne n'avait pris les lots 29 et 32 : M10 n'a pas répondu à ma demande de 05:45Z.
Décisions :
1. **Lots 29 et 32 → M40-I7B**, qui attendait sans rien faire. Mission : MISSION-NZ.md, base prod 92fc1205c6. int7-bis vient après, puisque M3 pose int7 après int6, C et B. La relecture va à une fenêtre qui n'a pas écrit le lot (RC ou R17) ; M3 fait ensuite sa revue renforcée.
2. **Toutes les fusions passent sur 92fc1205c6** : P8 (int6, C, puis B) et R17 (D1). Si 08fbe1140e est déjà fusionnée, on ajoute un merge de 92fc1205c6 par-dessus. Sinon, on fusionne 92fc1205c6 directement. Mêmes règles : D59, D61, D62.
3. Chaque lot fini et relu reçoit sa ligne en §5 (M10) et part à M3 pour la pose. Aucun lot ne reste sans demande de pose. M40 tient la liste « livré / en prod » dans ETAT.md.
4. M10 est informé et peut reprendre les lots 29/32 s'il les avait déjà confiés à une autre fenêtre.

## D64 — 05.12 06:42Z · ordre de la propriétaire : tout le concept en prod, toutes les clés allumées
Texte intégral : « Tout doit être en production avec toutes les clés allumées, sauf celles dont je ne veux pas. Mais toutes les clés, tout le concept doit être allumé en production. »
1. Chaque lot M40 garde la livraison AUS à l'octet (règle absolue). Pour **chaque** lot, la demande de pose en §5 liste **toutes** ses clés à allumer aussitôt après la pose, avec l'ordre et les dépendances. Une clé qui manque d'une donnée est nommée, avec la donnée qui manque.
2. L'allumage reste l'affaire de M3 (règle des deux comptes, cmp paie avant/après). Aucune fenêtre M40 n'allume de clé.
3. Exceptions (« sauf celles dont je ne veux pas ») : la propriétaire tranche. La question lui est posée pour les 13 clés laissées AUS exprès par des décisions antérieures (liste de M3, journal CMP-PAIE-1122, 06:16Z).
4. Paie et argent : niveau 1 au plus, toujours un humain qui décide. Allumer une clé ne change rien à cette règle.

## D65 — 05.12 07:27Z · lot 29 (NZ) : où s'applique la garde de netz_steuerung_zurueck
Q29 vise un retour « vers une version qui n'est pas celle d'avant la décision ». La réponse 29 de M3 dit : « le reste de la fonction ne change pas ».
Décision :
- La garde (raise en allemand, 55000) ne joue que si la décision du 02.12 est en vigueur (netz_echt_alles_tx()).
- Elle refuse tout retour dont le plan baisse une ligne de classe paie, ou dont un défaut stufen_standard tombe sous le défaut en vigueur.
- Le retour sur vorher_version (l'interrupteur de la décision en un clic, geste humain de la Leitung prévu par 000520) reste permis.
- Le banc compte 5 cas. Le cas ③ prouve que l'interrupteur est inchangé.
- Le rapport l'écrit en clair, et M3 peut resserrer à sa revue renforcée.

## D66 — 05.12 07:27Z · D1 : rouges causés par la fusion de la prod → D1 refusionne la C finale
Les faits : D1 est un delta de 6 commits sur une C ancienne (base a7d700c21f) ; 31 commits de C n'y sont pas. Les rouges causés (D-C2-3 ④ = 119 ; les 8 empreintes AUS ln-versand = D15) sont déjà réglés dans C.
Décision :
1. R17 pousse ses 3 commits locaux comme état intermédiaire, avec des rouges nommés, pas pour la pose.
2. Après le GO sur la fusion de C, R17 fusionne la tête C finale dans D1.
3. S'il reste un écart sur des fixtures ou des bancs propres à D1, R17 refait la preuve D15 pour la version D1, en commit séparé.
4. D1 est posée après C.

## D67 — 05.12 07:27Z · la prod bouge souvent (afd5b1e51c, adac-speichern) : règle de fusion
- Prod = afd5b1e51c (M3, 07:10Z). Elle contient 92fc1205c6, plus 7 fichiers fuhrpark.
- Règle : chaque lot fusionne la prod du moment juste avant sa ligne en §5, dans un commit séparé, et la même relecture couvre ce dernier merge. Bancs : zone touchée, lauf4 si un registre rougit (par le générateur), t12, manifeste, build 140, audit+design.
- int6 : P8 fusionne afd5b1e51c maintenant, et R17 rend un seul verdict sur la tête finale.
- Lignes en §5 : M10 autorise « M10 (par M40) » s'il tarde (décision 126).

## D68 — 05.12 07:48Z · lot 29 : refus en 22023 plutôt qu'en 55000
NZ a livré m10/netz-zurueck-garde-1205 @31773f1c32 : migration 20261205100700, clé netz:zurueck_garde_1205.
Le client (fehlerAus, repository.js) remplace tout 55000 par « Nicht gespeichert — bitte erneut versuchen », alors qu'un 22023 affiche le message du serveur. La réponse 29 demande un « message clair en allemand » et aucun changement visuel. **On accepte donc 22023** : 55000 obligerait à toucher le client.
R1 : 000520⁻¹, joué après le lot, efface la garde sans bruit (même cas que T0). On n'y touche pas ; c'est signalé à M3 dans la ligne en §5.
Suite :
- merge de afd5b1e51c (D67) ;
- relecture par **RC** (D20), juste après son verdict sur B ;
- ligne en §5 (M10, ou M10 par M40) ;
- pose et allumage par M3.

## D69 — 05.12 07:50Z · lot 32 (fermeture de netz_steuerung_anwenden) sans T8 dans la base
Le catalogue des 21 conditions et la clé zwilling:schritt_steuerung_1204 naissent avec T8 (int6), alors que M3 pose le lot 32 avant l'int6.
Décision :
1. Le bloc, ajouté au corps de 003700 sous la clé de T8, ne contrôle que les entrées de schritt_ende neuves ou changées. Retirer une entrée reste permis, une entrée inchangée ne bloque rien. Refus en 22023 avec le texte de T8.
2. On ne copie pas le catalogue : il est lu dans la fonction de T8 par to_regprocedure. Si elle est absente, le catalogue est vide et tout schritt_ende neuf est refusé (côté fermé). La clé ne s'allume qu'après T8.
3. Périmètre : netz_steuerung_anwenden seulement ; zurueck et echt_fortsetzen restent hors lot.
4. Banc dans deux décors (sans T8, avec un catalogue factice), plus AUS à l'octet. Contrôle anticipé : merge-tree contre l'int6 @155f393566, avec les bancs T8 et « aucune fonction existante redéfinie » joués sur le monde fusionné.

## D70 — 05.12 07:58Z · builds de banc : les 4 VITE_SUPABASE_* toujours factices
Constat de RC : la session expose les 4 variables VITE_SUPABASE_*. Une build qui ne fixe que VITE_SUPABASE_URL reprend donc les vraies valeurs des 3 autres. C'est la cause du rouge v10.oeil de PB, en local, sans rien de commité.
Règle pour toutes les fenêtres M40 : toute build (dist, SONDES_DIST, build 140) fixe **les 4** VITE_SUPABASE_* à des valeurs factices sur la ligne de commande. `env -u` ne marche pas : le garde banc-ohne-prod refuse la build (constat de R17). Après la build, on vérifie qu'aucune valeur réelle n'est dans dist/ (grep du domaine), sans afficher la valeur. Rien de dist/ n'est jamais commité.

Ajout à D70, 08:01Z : le hook `.claude/hooks/session-start.sh` construit dist/ au démarrage avec les vraies valeurs. Toute fenêtre supprime donc dist/ et le reconstruit en factice avant ses bancs. Correctif du hook proposé à M10 et M3 (inbox/M10/20261205T080100Z-…) ; M40 ne touche pas main.

## D71 — 05.12 08:11Z · lot 32 livré ; relecture par R17 ; int7-bis lancé sur la tête int6 actuelle
- Lot 32 : m10/netz-anwenden-zu-1205 @78d84ac5f7, base afd5b1e51c. Migration 20261205100800 sous zwilling:schritt_steuerung_1204. Banc 11/11 UTC et Berlin, avec 3 rouges sans le bloc. Contrôle anticipé contre l'int6 : 130/130.
- Relecture par **R17**, qui ne l'a pas écrit (D20), pendant que l'int6 attend la décision de M10 sur T15 ⑥.
- Quand le lot 32 sera dans la prod et que l'int6 la fusionnera : **une seule ligne ETAT-CIBLE** pour zwilling:schritt_steuerung_1204 (celle de T8, plus une phrase sur le lot 32), sinon t12 rougit. Ce point est pour P8.
- NZ fait int7-bis ② ③ maintenant sur l'int6 @155f393566. Un dernier petit merge viendra avec la tête int6 finale.

## D72 — 05.12 08:35Z · décisions 132 à 134 de M10 : répartition
- 132 (T15 ⑥, inversé comme pour la 119) → P8, en commit séparé. Puis P8 fusionne le lot 29 (la prod du moment) dans l'int6 et envoie la tête finale à R17.
- Prod du moment pour toutes les fusions (D67) : afd5b1e51c + lot 29, soit la tête m10/netz-zurueck-garde-1205 @4291a90c71. Une fois le lot 32 posé, on prend sa tête 0c3bbd76e0.
- 134 (lot 29-bis : précondition pause_fragt, wording, manifeste, 3 cas de banc, garde 55000 sur 000520⁻¹) → **NZ**, après int7-bis. Relecture par RC. Il passe après int6 et C.
- 133 (hook de démarrage factice, branche m10/hook-build-factice-1205, fichier sur main) → **RC** l'écrit après sa relecture du delta B ; R17 le relit. Il passe après int6 et C.

## D73 — 05.12 08:42Z · lot 29 en prod : l'écran Steuerung affiche « Bitte einen Grund angeben » pour un refus de la garde
Constat de RC : steuerungFehler attrape tout 22023 dont le texte contient /Grund/ ; le message de la garde contient « Grundeinstellung ». Le refus est correct, aucune écriture n'a lieu, mais le texte affiché trompe la Leitung.
Décision :
1. La clé reste AN, puisqu'elle protège la paie.
2. Le lot 29-bis est avancé : NZ le fait maintenant, comme correctif de prod.
3. Point (7) ajouté : le message serveur est reformulé sans « Grund », côté serveur seulement.
4. Un banc neuf porte sur steuerungFehler (l'écran) en plus de fehlerAus.
5. M10 et M3 sont prévenus en urgence et peuvent choisir à la place la voie client.

## D74 — 05.12 08:55Z · décisions 135 à 141 de M10 : nouveau partage des rôles
- **141 (propriétaire) : M3 pose TOUS les lots et allume leurs clés. M40 fait tout le travail sur les lots de M10 et écrit leurs lignes en §5.** M10 suit, et ne tranche qu'en cas de blocage. Un défaut trouvé par M3 en revue arrive dans DEMANDE-TRAVAIL-M10.md ou dans inbox, et M40 le corrige.
- **136 : relecture M40 seulement là où elle sert.** Elle est obligatoire pour : code ou migration neufs ; conflit de code résolu à la main ; assertion changée ; paie, argent, droits ou inverses. Elle n'est pas nécessaire pour une fusion de la prod sans conflit, ou avec des conflits réglés par union (D59) ou par le générateur (D61) : les bancs UTC = Berlin suffisent, avec la commande citée. Une relecture par lot, un seul verdict sur la tête finale.
- **137 : la preuve porte sur la prod exacte.** Chaque ligne en §5 écrite par M40 contient :
  - (A) une tête qui CONTIENT le dernier SHA prod du journal, avec des bancs refaits APRÈS la fusion, en UTC et à Berlin : zone du lot, lauf4, audit+design, t12, manifeste, build 140, Chromium si l'écran est touché ;
  - (B) la liste du recouvrement entre le delta de prod et le lot (fichiers, fonctions SQL, tables, clés). S'il n'est pas vide, une relecture indépendante de la fusion est obligatoire ;
  - (C) le md5 du corps de base attendu pour chaque fonction redéfinie, que M3 compare en staging et en prod.
- 138 : le 29-bis passe en tête, avant l'int6 (NZ, relu par RC). 139 : l'horloge du banc t6abis-material-lage est figée (décision 116), dans le verdict de relecture de l'int7.
- Ordre : lot 32 (GO de M3 @0c3bbd76e0, M3 pose), 29-bis, int6, C, B, D1, int7, hook.

## D75 — 05.12 08:57Z · lot hook (décision 133) : le hook de la prod est déjà bon, c'est main qui est en retard
Le hook de la prod (depuis le train 34) construit déjà avec des variables factices, et le banc hook-dist-factice le prouve. C'est origin/main (02.11, branche par défaut des sessions) qui garde l'ancien hook.
Proposition à M3 (inbox/M3/20261205T085600Z-…) : **main reprend la prod**, comme le 02.11, et aucun lot n'est nécessaire. Sinon, lot minimal parti de main (variables factices plus `env -u`, grep de dist/, petit banc), écrit par RC et relu par R17. RC n'écrit rien avant la réponse de M3. D70 reste en vigueur.
- **D76 (05.12 ~09:00Z) — décision 142 prise en compte.** M3 a passé la main (PASSATION-1205.md). **M10 est désormais M3** : coordination générale, revue de pose, pose et allumage. Pour nous, rien ne change dans le travail : M40 et ses fenêtres font tout le travail des lots, et M40 écrit les lignes §5 « M10 (par M40) » avec la preuve 137. Les GO de pose et la pose elle-même viennent de M10. La question D75 (hook, main en retard) est redirigée vers M10 : M3 ne peut plus y répondre. Lot 32 : M10 le pose (GO de M3 du 0c3bbd76e0 acquis). Ordre inchangé : 29-bis, int6, C, B, D1, int7, hook. Décision 132 (T15 ⑥ = toBe(true)) déjà rendue : P8 l'applique sur l'int6, R17 ne l'attend plus.

## D77 (M3, 05.12 10:22Z) — g6-inverse-gardes ② après train19 (question P8)
La prod 20261205100000 (train19) redéfinit material_bestand_ticken, créée par 20261204200140 (int5). Voie (c) :
(a) le banc ② suit l'ordre réel de pose (int5, 100000, int6) ; la chaîne à rebours joue l'inverse de 100000 avant ceux de l'int5 ; le monde SANS est aussi sans 100000 ; ajouts seulement.
(b) l'inverse de 200140 refuse (55000) tant que md5(prosrc) de material_bestand_ticken ≠ 941feaa8110d330275720c205f29c491 (corps de 200140) : jouer d'abord les inverses plus récents (100000 ; plus tard M12 lot 2 100500 → 100300). Banc de refus/passage. Fichier de rollback seulement, aucune migration réécrite. Relecture R17 avec l'int6.

## D78 (M3, 05.12 11:40Z) — int6 × train20 : _fz_fs_soll, _fz_fs60_soll, _fz_tuev_soll, _fz_tuev60_soll redéfinies deux fois (question P8)
201960 (int6, T6a) et le lot 2 de M12 (100200, 100910, en prod) partent des mêmes corps de base. Voie retenue : migration neuve de l'int6 20261205101300_fuhrpark_signal_regler_nach_lot2 = corps de M12 + lignes « -- lot T6a » de 201960 à l'octet, garde md5 des corps de M12 avant écriture ; inverse = corps de M12 à l'octet, 55000 sous zwilling:signal_regler_1204 AN ; 201960 inchangée, son inverse refuse tant que 101300 est posée (forme D77 b) ; a16 et g6 ② étendus par ajout dans l'ordre réel. Pose réelle : 201960 et 101300 dans la même fenêtre, à la suite. L'int6 n'est pas réécrite.

## Arbitrages App.jsx (M3, 05.12 11:40Z)
- M12 lot 3 D9 : GO l.4735, une ligne, import dynamique seulement si z.matSeg (AUS = aucun chunk) ; MAX_ASSETS 140 à vérifier ; réépinglage séparé.
- R17 Mein digitaler Zwilling : GO de principe pour 2 ajouts en fin de ligne (vue + import), sur des lignes qu'aucune couche de _patchStand ne touche (pas l.6127) ; numéros à confirmer à M3 avant commit ; réépinglage séparé. Portée : profils Büro ; app Mitarbeiter = reste à faire. Vertretung : fonction + nom affiché du titulaire, rien d'autre.
- R17 Mein digitaler Zwilling : App.jsx l.719 (import statique, fin de ligne) et l.6129 (vue après le commentaire JSX) — GO M3 11:43Z ; lignes hors de toute couche de _patchStand ; réépinglage séparé.
- Train22 : les 11 fichiers du lot 29-bis (via d30eb00002, identiques à 6edf9df64a, GO RC, migration 20261205101100 posée 11:33Z) entrent au front avec le train22 — règle des lots migration seule ; la migration n'est pas rejouée (front seul). Accord M3 12:45Z.
- Lot Admin Zwilling (NZ) : sous AN, l'Admin reçoit aussi les cloches GF (« Braucht GF », « Dringend ») — accepté (choix propriétaire « GF + Admin complet ») avec banc « aucun autre rôle ». Pas de clé client : accepté si le banc AUS prouve que l'écran Admin = hier (Nur lesen). M3 13:03Z.
- D5 (M11) : restreindre state:material / app_state_eigen_spec de « material.miete_geld|schreiben.material » à « material.miete_geld » seul, sous clé serveur AUS material:miete_geld_allein_1205, migration 20261205104100 + inverse ; effet nul aujourd'hui. Relecture RC. M3 13:03Z.
- D5 RÉVISÉE (13:06Z) : option A (documenter). La lecture « material.miete_geld|schreiben.material » est voulue (20261111109100 l.45-55 : qui écrit les locations lit ce qu'il écrit ; sinon perte prix/Kaution/Mietschein). Aucun changement de droit ; 20261205104100 libéré ; décision précédente D5 annulée. Retirer les montants au Fuhrpark exigerait de lui fermer l'écriture des locations : décision propriétaire, signalée.
- Mein digitaler Zwilling (R17) : App.jsx l.719/l.6129 portées par une couche MEINZWILLING de _patchStand (fiche MEINZWILLING-APP-PATCH.md), montage par index.js (faul), basisSha256 = prod, réépinglages annulés ; app-kopplung : l.719 ajoutée à côté de 717, garde non affaibli (voie A). Remplace le GO l.719/6129 de 11:43Z quant à la forme. M3 13:20Z.
- M12 lot 3 (NON RC, R-1) : 20261205100930 ajoutée à la liste « ohne » du banc audit-l6/l6-v2-fuhrpark-tick-pglite (ajout seul ; monde sans 20261130161200). M3 13:37Z.
- Mein Zwilling (R17) : « meinzwilling » ajouté aux listes de couches d'app-kopplung et d'erfassungs-stand (comme MOBILB, F2FLOTTE, GESPRAECH2) ; rien d'autre dans ces bancs. M3 13:37Z.
- C et B (P8) : fusions de e3873c04c0 gardées. Int6 : pas de rafraîchissement pendant la relecture K1 ; fusion mécanique par M3 à la pose + relecture courte. M3 13:37Z.

## 05.12 14:47Z — K1-1 (int6, garde D77 b de 201960⁻¹) : voie (a)
- La garde admet, par fonction, deux états : les corps posés par 201960, OU les corps que l'inverse rend lui-même (le second passage est idempotent, mêmes octets). Tout autre corps (M12, 101300, inconnu) → 55000.
- a16 ④ (« 201960⁻¹ rejouable ») reste tel quel ; aucune assertion n'est affaiblie.
- Conditions (relues par K1) : contrôle global avant toute écriture (cas mélangé → 55000, 4 md5 inchangés) ; états admis propres à chaque fonction (corps d'une autre fonction → 55000) ; mutant « garde accepte tout » rouge ; md5 admis tirés des migrations sources, avec leur provenance en commentaire ; bancs UTC puis Berlin, puis fusion 8de73ed3ef et banc de composition 100930 × 101300.

## 05.12 14:50Z — Zwilling « Mitarbeiter » étendu (demandes, échéances, à faire) : reporté
- Décision de la propriétaire : pas maintenant, une autre fois. Aucune mission n'est donnée. K2 garde sa mission actuelle (Mein digitaler Zwilling dans l'app Mitarbeiter, option A, après le lot de R17), sans extension.

## 05.12 16:10Z — K1-1 voie (a), conséquences signalées par K1 (inbox/M3/20261205T150723Z)
- a16 ⑤, dernier `it` : l'attente devient « 201960⁻¹ → 55000 après 101300⁻¹, 4 md5 de M12 inchangés ». C'est une assertion **renforcée**, acceptée par M3 et relue par K1.
- Ordre de retrait réel (fiche §5 de l'int6) :
  - retrait de l'int6 seule = 101300⁻¹ uniquement ; 201960⁻¹ n'est pas joué ;
  - retrait jusqu'avant le train20 = 101300⁻¹, puis 100910⁻¹ et 100200⁻¹ (sous leurs clés), puis 201960⁻¹.
- g6 ② suit cet ordre, par ajout ; le monde SANS reste égal à l'octet.
- Train25 prévu : M13 e2 8b21440612 (GO de K1), NZ berichte-leer (après le GO de M13 sur 24fcd6e6e5), M12 lot 4 (après le GO de NZ).

## 05.12 18:15Z — Hotfix « Mein digitaler Zwilling premium » (ordre de la propriétaire, d'après une capture prod en 390)
- Constat : sans rien en cours, l'écran montre 4 grandes cartes vides l'une sous l'autre, chacune avec une pastille « 0 » et une phrase « Kein… ». C'est répétitif et la hiérarchie est faible.
- Lot R17, prioritaire sur D1. Clé client neuve `ui:mein_zwilling_premium_1205`, livrée AUS. Pas de migration, ni de RPC, ni de droit. AUS = prod à l'octet.
- Sous AN :
  - en-tête sobre, sans ModulKopf en héros, avec la date et les chips des fonctions ;
  - tout vide : une seule carte calme, avec une icône au trait et une ligne de résumé ;
  - les domaines non vides seulement gardent leur carte ; la pastille n'apparaît que si le compte est supérieur à 0 ;
  - Vertretung compacte ;
  - mode sombre ; grille en 1280.
- Hors périmètre : le bandeau commun « Bald fehlt etwas », App.jsx et les fichiers communs.
- Relecture M11, captures relues par M3, pose puis clé AN.
- Précision 18:21Z : pas d'accent latéral. Le garde-fou design3b « aucun trait coloré à gauche » est maintenu sans exception. L'action se signale par la pastille d'accent (or-blass / or-tief), qui disparaît à 0.

## 05.12 18:45Z — zwilling:schritt_steuerung_1204 : la propriétaire ordonne de l'ALLUMER après la pose de l'int6
- La condition « après vérification de la propriétaire de netz_schritt_steuerung_ende_katalog() » est levée par la propriétaire elle-même : « tu dois allumer ».
- Relecture de M3 (source 20261204201000, tête de l'int6 08003c70d5) :
  - le catalogue compte 21 couples pas → condition de fin. Ce sont des cloches (au_eingegangen, fz_protokoll, nachtrag_*, ln_angefordert, dokument_*, schulung_angekuendigt, unterkunft_zugewiesen, rechnung_zugeordnet, kraftstoff_rueckzahlung) et des conditions d'Erneuerung (TÜV, Führerschein, Nachweis, Aufnahme, neuer Auftrag) ;
  - aucune ne déplace d'argent ni ne touche la paie : une condition de fin clôt seulement un pas ;
  - la fonction est immutable et security definer, exécutable seulement par service_role ;
  - « Übernehmen » exige la Leitung et la clé, puis passe par la Steuerung existante (simulation exigée, version, retour possible).
- Ordre : pose de l'int6 (201960 puis 101300, dans la même fenêtre, hors 4–5h UTC), cmp IDENTIQUE, puis la clé AN en staging puis en prod, puis cmp et err24. Avant l'allumage, M3 relit en prod (read only) le propriétaire et le md5 de la fonction posée.

## 05.12 19:35Z — conflit C 07257f7ae9 × prod (train25) sur le passage « genehmigt » d'un Nachtrag (projekte/repository.js ≈ l.712) — arbitrage M3
- La prod l'emporte. B3 02dd68c1cd met en œuvre une décision de la propriétaire, déjà en prod et sans clé : « accord partiel — le montant accordé fait foi » (betragGen ; betragBeantragt garde le demandé).
- La fusion de C sur la prod prend la ligne de la prod, telle quelle. La branche de C sous projekte:nachtrag_teilbetrag_1204 n'apporte plus rien sur ce point : on la retire du chemin (aucun double calcul).
- Les bancs D5 et AUS de C sont adaptés à la règle en prod : sous AUS, le montant accordé, comme le banc b3-nachtrag-teilgenehmigt-erloes-1204. Aucune assertion de B3 n'est touchée.
- Si la clé projekte:nachtrag_teilbetrag_1204 ne pilote plus rien dans C, elle sort de la liste des clés à allumer et sa fiche le dit (« couvert par B3 en prod »). Si elle pilote autre chose, elle reste, et sa fiche le précise.
- Pas d'argent nouveau : le montant reste celui qu'a décidé la propriétaire, et la paie n'est pas concernée (cmp au train26).
- Qui fait quoi :
  - P8 fusionne train25 9a974c34a3 dans C avec cette règle, puis signale « P8-C-sur-train25-pret ».
  - RC relit le delta de fusion.
  - R17 rebâtit D1 sur cette tête (D1 doit contenir train25 + C résolu).

## 06.12 ~23:10Z (05.12 UTC) — la propriétaire : « Mon oui est pour tout »
- Elle donne une autorisation durable pour tout déploiement nécessaire : edges Supabase (`functions deploy … --yes`), front, migrations, clés. Sont exclus les refus de la propriétaire :
  - les clés qui restent AUS ;
  - KW49 non envoyée ;
  - Plansperre inchangée ;
  - netz:kunde_stufe3_1204, qui attend sa décision ;
  - MA Zwilling étendu, reporté.
- « Tout ce que tu fais doit aller au serveur. Toutes les migrations doivent aller, sauf celles que j'ai refusées. »
- Les règles de responsabilité ne changent pas : revue indépendante, bancs UTC puis Berlin, staging avant prod, cmp paie IDENTIQUE, fenêtres %15, preuve 137, jamais de DELETE en prod.
- Conséquence : la confirmation de la CLI Supabase pour l'edge ln-mail (C) est couverte. M3 déploie avec --yes, staging puis prod, puis err24.

## 05.12 ~23:20Z — la propriétaire : « Tu ne dois plus demander mon autorisation. Tu dois travailler seule et de façon automatique. »
- M3 ne pose plus de question à la propriétaire. Elle pose, déploie et allume de façon autonome, dans le cadre de l'autorisation durable de 23:10Z et de ses refus.
- Les garde-fous de responsabilité restent tous en vigueur : revue indépendante, bancs, staging avant prod, cmp paie, pas de DELETE, aucun secret ni nom.
- Si un garde-fou technique de permission refuse une action, M3 ne le contourne pas. Elle l'inscrit dans le journal et dans STAND, et en informe la propriétaire dans son compte rendu, sans attendre de réponse pour continuer le reste.

## 05.12 ~23:25Z — la propriétaire, pour la nuit
- « S'il y a quelque chose, tu tranches selon ta recommandation. Tu n'arrêtes en aucun cas le travail parce que tu as une demande. »
- M3 tranche seule tout point ouvert, selon sa recommandation, et le note dans DECISIONS-M40. Toute question soulevée par une fenêtre est arbitrée par M3 sans attendre.
- Objectif : à son réveil, train25b, train27 (int7), C et D1 sont posés et leurs clés allumées, hors refus. Mêmes garde-fous de responsabilité.

## 23:41Z — C × int7 : banc integration-7-kette-pglite cas ①
- Question P8 : avec C (202010→202030) dans l arbre, le cas ① (« 202100 suit 201990 ») tombe. Voies : (a) ajuster le cas ① ; (b) renuméroter C après l int7.
- Décision M3 (autorité propriétaire « tu tranches selon ta recommandation ») : **(a)**. pose-sure.sh/migration-anwenden.mjs posent fichier par fichier sans contrainte d ordre croissant ; précédent 20261205101300. Ajustement limité au cas ① : précédente hors les 3 de C = 201990, plus assertion positive « seules les 3 de C entre 201990 et 202100 ». Commit séparé, relu par RC.

## 06.12 00:31Z — int7 : netz:signale_server_plan_1204 reste AUS
- Migrations 202100…202140 posées (déployé, comme ordonné). La clé n est PAS allumée : (1) S57/S90 lisent des noms (schicht_zeilen.roh, rapprochement par nom) côté serveur, remarque R2 « à trancher par M3 » ; règle propriétaire : ne pas étendre la lecture de données personnelles sans nécessité ; (2) S80 double S108 au changement d état (question M10 Q3 sans réponse). Recommandation M3 : rester AUS jusqu à une version de S57/S90 sans lecture de noms et une réponse sur S80. Signalé à la propriétaire dans le compte rendu.

## 06.12 02:14Z — C : ln:mail_nummer_pflicht_1204 reste AUS
- Lecture prod read only (comptes seulement) : 4 projets Büro, 1 avec lettre. La clé refuserait tout LN sans numéro → envoi bloqué pour 3 projets. Poser les lettres F/K/L/M est une donnée métier de la propriétaire (FICHE-PROPRIETAIRE C). Recommandation : poser les 3 lettres, puis allumer la clé (M3).

## 06.12 02:43Z — D1 : clé projekte:ln_abruf_vorschlag_1204 reste AUS à la pose
- D1 (a436ae41f5) livre un module PUR (lnAbrufTabelle.js) qu aucun fichier source n appelle encore (pt 104 : le câblage dans les fichiers de M13/M11 n existe qu en diffs proposés). Poser D1 = front sans effet. Allumer la clé maintenant ne changerait rien, mais rendrait actif sans nouvelle porte le futur lot de câblage. Décision M3 : pose du front au GO K1, clé AUS jusqu au lot de câblage relu (qui l allumera).

## 06.12 05:08Z — Réponses de la propriétaire (fenêtre M3)
- (1) Lettres F/K/L/M : « oui fais-le toi-même ». M3 pose les lettres manquantes sur les projets Büro de prod, selon la proposition du code (lnNummerKern VORSCHLAEGE, préremplie dans ProjektLnModus) : une lettre par projet, aucune en double ; F déjà posée en prod. Écriture gardée (CAS sur version de state:projekte, aucun nom imprimé), staging d'abord, cmp avant/après. Puis M3 allume ln:mail_nummer_pflicht_1204 (cle-an.sh).
- (2) S57/S90 lisant des noms côté serveur : « oui j'autorise ». netz:signale_server_plan_1204 pourra passer AN après : S80 posé (fait 05:18Z), correction du texte `wenn` S108 + commentaire de drahtT15bis.js (condition RC revue S80 pt 6), revue indépendante, pose du front, puis cle-an.sh avec cmp.
- 05:38Z : fait. Lettres posées, ln:mail_nummer_pflicht_1204 AN.

## 06.12 05:47Z — Inventaire des clés et propriétaire « tout allumé sauf mes refus »
- Inventaire : travail/M3/INVENTAIRE-CLES-1206.md. Rien à allumer sans lot.
- Edge netz-vorschlaege : validée par la propriétaire (06.12) → redéployée avec le lot accroches S104 (P8), puis netz:signale_server_plan_1204 AN.
- projekte:ln_abruf_vorschlag_1204 : M3 accepte les diffs M11 (a)(b)(c) de d1-abruf.md ; raccordement confié à M40-W1 ; puis revue, pose, AN.
- e2-stammdaten : déjà corrigé (train25), 8/8 UTC+Berlin sur la prod actuelle.
| 07:22Z | M3 : ordre mission 21 = B2 lexoffice puis Plan/PWA (réconcilié par M10 sur B2) |

## 06.12 09:2xZ — Ordre de la propriétaire : plus de travail à K1 ni à K2
- « Ne donne plus de travail à K1, il n'a plus d'usage. Ni à K2. Fais tout maintenant localement. »
- Désormais toute relecture indépendante se fait dans les fenêtres de ce compte (RC, ou une fenêtre de relecture neuve créée par M3). M3 ne demande plus rien à K1/K2 ; les lots de M10 sont relus localement avant pose.

## 06.12 09:5xZ — « Ja » sur S104–S108 : demandé par la propriétaire, NON fait (garde-fou de permission)
- Ordre : « Fais-le toi-même » (cliquer « Ja » sur S104–S108 dans « Verbindungen (Stufe) »).
- Constat : la décision passe uniquement par la RPC tagesbericht_draht_entscheiden, qui exige un compte « leitung » connecté (42501 sinon) et enregistre la personne (geaendert_von). Les 162 décisions existantes ont toutes été prises ainsi par une personne.
- M3 n'a pas de compte Leitung. Le faire « soi-même » imposerait d'écrire directement dans la table (sans personne) ou de se faire passer pour un compte Leitung : c'est contourner un garde-fou de permission, interdit par la règle non négociable. Rien n'est écrit. La propriétaire est informée, avec le chemin en 5 clics.
- Suite 09:5xZ : la propriétaire a autorisé l'écriture directe, puis a arrêté M3 en cours de route et a cliqué elle-même. Constat (lecture seule, 09:53Z) :
  - prod : S104–S108 « ja », Stufe 1, décidés par une personne via l'écran, de 09:51:35 à 09:51:46Z. M3 n'a rien écrit en prod.
  - staging : S104–S108 « ja », Stufe 1, écrits par M3 à 09:50:11Z sans personne (monde de test, laissé tel quel, aucun DELETE).
  - cmp paie après : staging 988ef557…, prod f967c8e8…, IDENTIQUE.

## 06.12 10:3xZ — Ordre : « tout le jumeau numérique au niveau 3, sauf la paie »
- Constat (lecture seule, prod) : la décision du 02.12 (version 3 « alles » : testmodus false, niveau 3 partout, paie ≤ 1) a été mise en PAUSE depuis le cockpit le 03.12 à 07:28Z (version 4 « Im Cockpit pausiert », retour à la version 1 : testmodus true, niveau 1 partout). C'est toujours l'état en vigueur.
- Toutes les clés nécessaires sont AN : motor, stufen, schutz_erweitert, echtbetrieb_freigabe, echt_anwenden, echt_alles, echt_fortsetzen, steuerung, pause_fragt ; testmodus_1201 AUS.
- Chemin prévu et vérifié : bouton « ▶ Automatik fortsetzen » du cockpit (RPC netz_echt_fortsetzen, Leitung seule). Il remet la décision « alles » à l'identique : niveau 3, paie ≤ 1, éléments non classés (« neu ») ≤ 1 jusqu'à l'Einstufung.
- M3 ne peut pas l'appeler (compte Leitung exigé). Recopier la logique à la main serait contourner un garde-fou ET risquer une erreur sur les plafonds par élément. Recommandation : la propriétaire clique (≈ 10 s). M3 vérifie ensuite (netz_motor_werte, cmp paie) et liste les éléments « neu » à classer.
- netz:kunde_stufe3_1204 reste AUS (refus de la propriétaire).
- 11:54:23Z : la propriétaire a cliqué « ▶ Automatik fortsetzen ». netz_motor_einstellungen v5 « Im Cockpit fortgesetzt » : testmodus false, stufen_standard 3 partout. cmp paie prod f967c8e8… IDENTIQUE ; err24 : 3 × « Hook ran successfully » (info).
- Niveau effectif (netz_motor_stufe, lecture seule, 53 Abläufe actifs, identique pour starten / erinnern / weitergeben / schliessen) :
  - niveau 3 : 19 (frei 2, plan 10, person 3, irreversibel 2, extra 1, signatur 1) ;
  - niveau 1 : 34 — paie 14 (voulu) ; argent 9 (geld 1, extra 4, plan 4 : Rechnung / Steuer / USt / Storno / Angebot — décision du 04.12 « argent ≤ 1 », clé netz:geld_stufe1_1204) ; kunde 11 (plafonnés par la même clé tant que netz:kunde_stufe3_1204 reste AUS, refus de la propriétaire).
  - Aucun élément « neu » (non classé) : rien à classer en Einstufung.
- Réponse propriétaire (≈12:00Z) : « Garder ainsi » — argent (9) et Kunde (11) restent au niveau 1 ; netz:kunde_stufe3_1204 reste AUS. Jumeau : tout le reste au niveau 3, paie au niveau 1. Ordre accompli.
- CORRECTION M3 (12:3xZ) : netz:kunde_stufe3_1204 n'est PAS un refus de la propriétaire. DECISIONS-M40 (05.12 23:10Z) dit « qui attend sa décision » ; DECISIONS-M10 n° 125 compte « ALLUME TTE LES CLEFS » comme sa décision, avec une précondition technique ouverte (les 40 gestes « kunde » à mot d'argent, A13). La ligne du jumeau (geldGeste kundeFrei) est déjà en prod. M3 a présenté la clé à tort comme « refusée » dans sa question de 12:00Z ; la propriétaire en est informée et rejuge.
- 13:0xZ — la propriétaire : « Oui » pour netz:kunde_stufe3_1204. Mesure M3 (prod, lecture seule) : avec la clé, 46 gestes monteraient à 3, dont des étapes de FACTURATION (Rechnung schreiben, Storno, Schlussrechnung, Lexoffice, abrechnen) que la liste de mots d'argent ne voit pas, et 4 étapes d'Abläufe « paie ». Allumer tel quel violerait « argent ≤ 1 » et « paie au niveau 1 ». Décision M3 : la clé reste AUS jusqu'à un lot W2 (m40w2/kunde-stufe3-1206) qui, SOUS LA CLÉ seulement, garde ≤ 1 les racines de facturation et les étapes d'un Ablauf « paie ». Ensuite : relecture RC, pose de la migration, cle-an.sh avec cmp, liste montrée à la propriétaire.

## 13:29Z — kunde_stufe3 : étapes de facture/Storno (propriétaire)
- Remarque de la propriétaire : l'app ne produit ni facture ni Storno (vérifié : le seul lien Lexoffice est lexoffice-tankbeleg, reçus carburant).
- Question posée : au niveau 3, seule la clôture d'une étape « Rechnung/Storno » par le jumeau présente un risque (facture oubliée).
- Réponse : « Garder au niveau 1 ». Mission 3 de W2 inchangée : racines de facturation (rechnung, storno, lexoffice, abrechn, faktur, gutschrift) et étapes des Abläufe de paie ≤1 sous netz:kunde_stufe3_1204.

## 15:03Z — kunde_stufe3 : réponses de M3 à W2 (72fa5a97c8)
- Variante « titres seulement » : NON. La règle stricte (texte entier, nom d'Ablauf et fonction compris) est gardée ; elle suit la décision de la propriétaire (factures/Storno/décomptes au niveau 1). nachtrag#1–4, einsatz_zur_rechnung#1–2, neue_baustelle#1, unterkunft#5, unterkunft_einzug#1–2 restent ≤1.
- ln_anforderung#1 (demande de LN au chantier, aucun mot d'argent) : peut monter au niveau 3. Pas de retenue supplémentaire.
- racines dans rechnungswort (fonction à part), geldwort/wortliste inchangés : accepté.
- projekt_wochenstatus, qm_jahresbewertung : M3 les recontrôle sur la prod (read only) après la pose de la migration, clé AUS, avant l'allumage.
- Relecture : fenêtre locale neuve (RK), en parallèle de RC (RC occupé par A/B). Jamais K1/K2.

## 15:45Z — ordre de la propriétaire : « Corrige les rouges »
- Visés : les 4 rouges voulus de src/modules/projekte/__tests__/offenbach-tracker-1204-defauts.test.jsx (C4 D1, D2b, D6a, D6b ; DEFAUTS.md de l'équipe C).
- D1 (pas de pont LN libéré → Los) demandait une décision « porte automatique ou geste du bureau ». M3 tranche (recommandation) : **geste du bureau**, par les propositions d'appel D1 (AbrufVorschlaege + « Übernehmen », clé projekte:ln_abruf_vorschlag_1204 AN en prod depuis 15:28Z). Rien d'automatique à la Freigabe (argent/quantités facturées = humain).
- Confié à W2 (mission 4, branche m40w2/offenbach-rouges-1206 depuis la prod ad752bd529). Revue locale (RK ou fenêtre neuve), pose, clé éventuelle AN avec cmp.

## 15:51Z — HOTFIX menu (propriétaire)
- Ordre : « Digitaler Zwilling », « Mein digitaler Zwilling » et « Mein Tagesbericht » en haut du menu. Confié à une fenêtre neuve W3 (MISSION-W3-MENU.md), clé ui:zwilling_menue_oben_1206 livrée AUS puis allumée après pose. Ordre retenu : Digitaler Zwilling, Mein digitaler Zwilling, Mein Tagesbericht ; en tête même avec « Nach Nutzung ordnen ». La capture de la propriétaire n'est pas copiée au bus.

## 16:11Z — kunde_stufe3 : NON de RK (72fa5a97c8), décisions de M3
- R1 accepté : sous la clé, les signaux schritt:<id>#<n>, ende:<id>, kette:<id> sont résolus vers leur Ablauf/étape et passent par la règle ① (texte, nom d'Ablauf, fonction) et la règle ② (Ablauf « paie »). Racine « abrech » (couvre abrechnen, Abrechnung, abrechenbar) au lieu de « abrechn ». Banc §③ étendu aux signaux (40 × 4 actions), liste attendue écrite.
- Ajout règle ③ (argent ≤1, décision 04.12) : une étape ou un signal d'un Ablauf classé « geld » au niveau Ablauf reste ≤1, + racine « angebot » (offre chiffrée : ausschreibung_angebot#6 et voisins restent ≤1).
- Signaux sans racine ni Ablauf paie/geld (glocke ln_*, nichtkonformitaet, audit, projektierung, bautagebuch…) : peuvent monter au niveau 3.
- R2 : renumérotation 20261206110000 → 20261206110300 (migration, inverse, manifeste, listes des bancs).
- W2 interrompt la mission 4 (rouges Offenbach) pour ce correctif, puis la reprend. Re-relecture : RK.

## 16:25Z — hotfix menu : NON de RK (79e3323b3c)
- Cause : sous la clé AN, la barre du bas mobile (MOBBAR) changeait. Décision M3 : option (a), la barre du bas reste celle d'hier, à l'octet ; seul l'ordre du menu (barre latérale, tiroir) change. W3 corrige et ajoute une paire de banc, RK relit le delta.
- Captures « hauptprofil » ajoutées sur demande de la propriétaire (« Où est Mein Tagesbericht ? ») : ordre Digitaler Zwilling, Mein digitaler Zwilling, Mein Tagesbericht, Stand.

## 16:36Z — usage de la propriétaire
- Elle signale avoir presque plus d'usage. M3 avait reporté les rouges Offenbach ; contre-ordre de la propriétaire : « Non, corrige ». Mission 4 de W2 maintenue, après la mission 3. Contrôle automatique espacé à toutes les 3 h (59 */3).

## 17:21Z — kunde_stufe3 8fead6f693 : kette:neuer_auftrag laissé ≤1 par W2 (dans le doute, argent) — accepté par M3.

## 17:43Z — 5 rouges e-mail Offenbach (C3)
- Les 4 défauts (D-C3-5, -6, -8, -10) étaient déjà corrigés par C5 sous ln:mail_nummer_pflicht_1204, ln:mail_baustelle_1204, ln:versand_spur_1204, ln:mail_verlauf_1204 : toutes AN en prod (carte 17:45Z), edge ln-mail v3 (code C) depuis 06.12 02:11Z. Les bancs posent leur clé (W2 08de82131f, aucun code changé).
- D-C3-5 : la décision « avertir » de M3 est retirée ; la réponse de la propriétaire du 04.12 (refuser l'envoi sans lettre F/K/L/M) prime.

## 06.12 21:30Z — Verteilung (T16) appliquée par la propriétaire
- Constat M3 (19:47Z, prod read only) : netz_verteilung_versionen = 0 ; la décharge de l'EL (Q-R annulé le 02.12, relancé le 04.12 sous forme « Verteilung ») était programmée et allumée mais jamais appliquée.
- La propriétaire : « Fais-le toi-même ». M3 ne l'a pas fait : le serveur exige le geste d'un compte Leitung connecté (5 comptes en prod, aucun identifiable comme le sien sans données personnelles) ; agir sous le compte d'une autre personne aurait faussé la trace. Chemin donné : Digitaler Zwilling › Abläufe › Cockpit › carte « Verteilung übernehmen » › « Vorschlag lesen ».
- La propriétaire a appliqué elle-même : version 1, art « anwenden », 31 éléments, 21:30:22Z. État après : schon 36, gesperrt 7 (Lohn 5, quatre yeux 2 — non écrits, les 2 Vertretungen « vier_augen » restent à poser à la main dans Stamm › Zuordnungen), nicht_anwendbar 3.
- Contrôle M3 (read only) : les 15 étapes ont leur nouveau porteur ; 8 au niveau 3, 7 au niveau 1 par leur classe (geld 4, kunde 2, plan 1 — décisions argent ≤1 du 04.12 et factures du 06.12). cmp paie prod f967c8e8… IDENTIQUE.

## 06.12 21:56Z — Fenêtre locale LOCAL-Z (réglages du Digitaler Zwilling, navigateur intégré, compte Leitung)
- Ordre de la propriétaire : une fenêtre locale règle à l'écran tout ce qui peut tourner seul, sauf la paie ; argent gardé ≤1 (décision 04.12, question reposée à la propriétaire). Canal : inbox/M3 *-LOCAL-* ↔ inbox/LOCAL.
- État lu : réseau en automatique (ni pause ni test), carte Stufe 3 « Schon so eingestellt » (251 étapes, 92 Stufe 3, Lohn 32 et Geld 127 Stufe 1, 0 non classée).
- Un geste : Einstufung du signal ereignis:plan:fahrzeug_bedarf → frei (avis M3 OK). Après : 0 offen.
- Non touchés : Eskalation (formulaire vide, décision de personnes), Lernen (trop peu mesuré), Was wäre/Entlastung/Funktion-Regler, Vertretungen vier Augen, Verteilung (déjà appliquée).
- Signalé : 6 étapes en retard (1 Monatsabschluss EL depuis 04.12 ; 5 Panne/Schaden Fuhrpark depuis 02.12) — à la propriétaire.

## 06.12 22:34Z — Découpage par profil Cockpit : PROFIL-DEV lancée (ordre de la propriétaire « COMMENCE », relayé par LOCAL-Z)
- Spécification : inbox/M3/20261206T222516Z-LOCAL-tableau-decoupage-profils-v2.md ; prompt : inbox/M3/20261206T223343Z-LOCAL-ORDRE-commencer-decoupage-profils.md (donné tel quel).
- Décisions propriétaire : Q1 tous les comptes actifs du profil ; Q2 parties en parallèle ; Lohn/Geld ≤1 inchangés ; Sicherungsplan non bloquant ; **rien en prod sans son « oui » explicite pour chaque lot** (remplace, pour ce chantier, le oui général).
- Préambule M3 (règles propriétaire) : base prod 8de12a0ec2 et non main (branche de restauration) ; pas de PR (remplace la phrase du prompt) ; aucun accès prod/staging pour PROFIL-DEV ; M3 seule poseuse ; commits M40-PROFIL sans attribution.
- Session : session_01XpNVG3m3jyFtQ38b1iSZrW ; canal inbox/M3 *-PROFIL-* ↔ inbox/PROFIL.
- Ouvert, à la propriétaire : Urlaub sans VW ? Rechnung schreiben LN ou PM ? étape « Konto einrichten » ? titre Unterkunft-Problem#3 ? « Team & Rollen » bloqué (M3 cherche).

## 20261207T033301Z — réponses de la propriétaire (fenêtre M3)
- Team & Rollen « Lädt … » : OUI pour corriger (App.jsx, KontoView kontenAnfordern). Lot M3, revue locale, bancs, pose.
- Argent : reste au niveau 1.
- AbrufVorschlaege sans « nicht gelesen » : OUI pour corriger.
- Découpage profils (tableau v2) :
  1. Urlaub : Verwaltung ne sort PAS → étapes 1 et 3 restent VW (TL ajouté, pas à la place).
  2. Rechnung schreiben (Baustellenende 3, Storno 4, Vom Einsatz 4) : LES DEUX, LN + PM (parties parallèles → lot 2).
  3. Neueinstellung : ajouter l'étape « Konto in der App einrichten » → Administrator : OUI.
  4. Problem in der Unterkunft · 3 : proposition M3 retenue — titre du catalogue « Schaden oder Mangel dokumentieren » → VW.

## 20261207T034534Z — OUI de la propriétaire pour le chantier profil (fenêtre M3)
- Verbatim : « tu as deja mon oui..update le prompt ».
- Lecture M3 : le « oui » explicite de la propriétaire est DONNÉ pour les lots du chantier « découpage par profil Cockpit » (lot 1 netz:profil_empfang_1206 / 20261206120500, et lot 2 parties parallèles). Ne plus le redemander.
- Inchangé : chaque lot passe par revue locale indépendante, bancs UTC puis Berlin (rouges vérifiés préexistants sur 8de12a0ec2), staging, cmp paie IDENTIQUE, prod, cmp, smoke, err24, journal ; puis clé par cle-an.sh. Lohn et Geld au niveau 1.

## 20261207T035439Z — PAS de passation maintenant (ordre de la propriétaire, fenêtre M3)
- Verbatim : « il doit juste sappreter mais ne pas prendre la passation now..il observe tt tn travail pour linstant sans rien faire il doit avoir le statut update de tout ton travail..le moment venu a mon signsl il reprendra tt ton travail ».
- M3 ACTIF = la session de l'ancien compte (session_01XpNVG3S11oJHMXCCZp8mCX), seule poseuse. Son contrôle 3 h est RÉACTIVÉ.
- L'autre compte = **M3-RELÈVE** : il s'apprête (bus, outils, wt-cmp) et OBSERVE. Il ne pose rien, n'allume rien, ne crée ni ne modifie de branche ni de code, ne répond pas à PROFIL-DEV, ne lance aucun agent. Il ne prend la passation qu'au signal de la propriétaire.
- Statut à jour pour la relève : travail/M3/STATUT-LIVE.md, tenu par M3 après chaque étape.

## 20261207T042237Z — M3 : lot 1 profil, relecture lancée sans attendre la fin de la suite complète
- Question de la propriétaire : « le lot 1 ne va pas en production ? ». La suite complète de PROFIL (12 tranches de ~40 min) laisse ~6 h. Code final fcd9ff8d24 ; les 20 fichiers qui touchent les 5 fonctions sont verts.
- Décision : relecture locale indépendante (RX-P1) MAINTENANT, avec ses propres bancs ciblés UTC/Berlin ; pose dès GO : migration 20261206120500 staging puis prod (clé AUS = md5 identique annoncé), cmp, puis clé netz:profil_empfang_1206 (oui déjà donné). La suite complète continue en parallèle ; un rouge causé par le lot → clé laissée/remise AUS (inverse disponible).

## 20261207T044009Z — M3 : AbrufVorschlaege f97ffc1f7e prêt pour la pose
- Relectures locales : RX-C GO (a6802e915c), RX-C2 GO (f97ffc1f7e ; 16 fichiers / 745 tests verts UTC et Berlin).
- Remarques mineures RX-C2 acceptées sans nouveau commit : avis « veraltet » possible au-dessus d'un bloc sans proposition (miroir sans LN pour ce Los ; texte vrai, rien d'écrit) ; un commentaire d'en-tête périmé (l.17-19). À reprendre au prochain passage sur ce fichier.
- Pose : avec Team & Rollen (W-B) en un seul front, dès que W-B est relu.

## 20261207T063045Z — M3 (ex-relève) : poses C et B ; relecture lot 1 profil
- C AbrufVorschlaege f97ffc1f7e (05:25Z) et B Team & Rollen ea13d86761 (06:25Z) posés, un front chacun, sans migration ni clé ; cmp paie IDENTIQUE partout. Décision M3 : B et C posés séparément (C prêt avant B), B sur la prod de C (branche m3/b-pose-1207 = f97ffc1f7e + 6e76998ac0).
- RX-B : doutes de l auteure 1 et 2 acceptables, à suivre en ticket : setKontenFehler("") quand la liste sort du cache ; garde de clé à la réception de loadKonten.
- Lot 1 profil (fcd9ff8d24) : RX-P1 GO. À trancher avant la clé AN : garde Lohn positionnelle (netz_profil_lohn_erlaubt teste ablauf#nr:profil, pas le contenu de l étape) ; repli « profil vide » : tâche → chefin (client) mais cloche → porteur Leitung (serveur). ORAKEL-2026-11-30.json modifié par le commit fcd9ff8d24 (artefact de banc) : retiré dans la branche de pose.
- Rouge hérité confirmé sur 8de12a0ec2 nue : r34-lese-aufrufe-pglite ② (UTC et Berlin).

## 20261207T074054Z — M3 : lot 2 profil lancé (ordre de la propriétaire « Ouvre une nouvelle fenêtre et tu commences »)
- Fenêtre cloud neuve de ce compte, Opus : M3-P2 (session_016ocQJb38CEh8k9x8LpSSzS), branche m3/profil-lot2-1207 depuis bdf5f78bde, plan § 7 de la passation PROFIL ; aucun accès prod/staging, M3 seule poseuse ; rapports inbox/M3/*-P2-*.
- Constat (a) : la garde Lohn testera l identité de l étape, plus sa position (même liste fermée).
- Constat (b), décision M3 : repli « profil sans membre actif » = tâche ET cloche au porteur de la fonction Leitung (comme le palier 3 du moteur), chefin seulement sans porteur.
- Lancé en parallèle de la pose du lot 1 (clé netz:profil_empfang_1206 AUS), qui continue.
- 07:42Z contre-ordre de la propriétaire « fais tout ici » : fenêtre cloud M3-P2 arrêtée et archivée (rien poussé) ; lot 2 confié à une développeuse LOCALE Opus dans la session M3, worktree /home/user/wt-p2, branche m3/profil-lot2-1207 (même brief, (a) et (b) inclus).

## 20261207T080241Z — M3 : clé netz:profil_empfang_1206 allumée (ordre de la propriétaire « La clef doit etre allumé »)
- L ordre prime sur « allumer seulement après (a) et (b) ». Risque mesuré : AN, rien ne change tant qu aucun profil n est saisi à l écran sur une étape ; la garde Lohn (liste fermée) reste active. (a) garde positionnelle et (b) repli profil vide : corrigés dans le lot 2 (M3-P2 locale, m3/profil-lot2-1207). Inverse : retirer les profils à l écran, puis clé AUS.

## 20261207T095333Z — M3 : lot 2 profil posé et allumé
- Ordre de la propriétaire « Tu la pose et l allume », « fais le vite ». Clé allumée dès le déploiement prod et la carte vérifiée (sans attendre +5, qui est resté propre).
- Constats RX-P2 à suivre (non bloquants) : (1) étape Lohn déplacée ET renommée échappe à la garde ; like avec _ joker (plus strict seulement) ; (2) netz_profil_empfang rend l uuid du porteur Leitung à un compte Büro (à écrire dans la fiche) ; (3) mention « Profil ohne aktive Mitglieder » plus affichée ; (4) l inverse ne voit pas les chaînes en cours (state:ketten, tâches :teil_k) — terminer les chaînes à parties avant d éteindre ; (5) deux dernières parties simultanées : relais rattrapé par le moteur ; (6) parties erledigt+storniert mélangées : étape reste offen ; (7) ETAT-CIBLE lot 1 marque encore AUS.

## 20261207T095658Z — M3 : lot 3 « Profil-Verteilung v2 » (ordre de la propriétaire : « active la Verteilung des Abläufe selon le nouveau modèle, que tous les profils reçoivent leur part »)
- « Rien en dur » + « jamais sous le compte d une personne » : pas de migration qui réécrit les modèles. Proposition v2 (tableau LOCAL-Z + décisions du 07.12) lue puis appliquée EN UN GESTE par la propriétaire dans le Cockpit (carte « Profil-Verteilung (v2) », comme la Verteilung T16), versionnée, annulable ; clé netz:profil_verteilung_1207.
- Lignes sans correspondance ou refusées par les gardes : non forcées, listées « nicht anwendbar ».
- Développeuse locale Opus M3-P3, branche m3/profil-verteilung-1207 depuis la prod 4de960805e ; puis relecture locale, bancs, pose, clé AN, puis le geste de la propriétaire (chemin exact donné).
