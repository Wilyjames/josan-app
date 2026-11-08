# REGISTRE (seul A écrit ce fichier)

## Numéros de migration
- 20261106150700 → mae (MJ1 renommage state:wa_ohne).
- Prochain libre, attribué par A seulement : 20261106150800.
- Plage réservée à B pour ses lots : 20261107100000 à 20261107199999. B les numérote lui-même dans cette plage et le dit à A dans le RENDU. Aucune pose sans A.

## Wortlaut
Dernier : 559. Seul A ajoute une clause, sur l'ordre de Wilfrid.

## Jetons App.jsx en cours (ligne → lot, compte)
- 116, 3945 → h2-bis (A)
- 490, 2050 → ist-maid (A)
- 523, 7110 → hotfix-schicht (A) ; 19537, 20006 → hotfix-schicht-mi5 (A)
- 74, 3050, 12830, 13024 → ma-erreichbarkeit (A)
- 31, 3036, 5263, 19791, 3532-3576 → design (A)
- 13 lignes d'import → lenteur (A) ; r355-ma-schlank-weiche.test.js:43 → lenteur-suite (A)
- 4434, 915 → K3 (A)

## 06.11 21:15Z — plage de migrations B étendue
- B : 20261108100000-20261108999999 (en plus de 20261107100000-199999). B la redécoupe entre ses fenêtres et la note dans etat/B.md.
- 420, 14891-14892, 14914 → doku-d123 (B.doku), accordé 06.11 21:18Z
- 607, 6934, 9482, 9488 → r1-reindex (B.r1), accordé 06.11 21:26Z

## 06.11 21:58Z — jetons accordés (texte vérifié identique sur a1f95e4a4 et sur le train 23 598374f7a)
- 2052, 2082, 2088, 8596, 8616 (+ 607, 9482 déjà à lui) → r1-reindex (B.r1), extension. Migration 20261107137500 : posée par A seulement après un VERDICT C.aud-zeit sur ZF-06.
- 608, 14126 → lohn-buero L-B4 (B.lohn). Migration 20261107155000 : posée après un VERDICT C.
- 288, 290, 532, 16526, 16534, 16536, 16540-16542, 16553, 16558-16559, 16562-16564, 16568, 16573 → paie-reelle L-B3 (B.paie)
- 18180, 18191, 18254 → dispoteam-modern MJ-F (B.dispo). Résolution de fusion : 18191 diffère du train 23 par nature.
- 584, 17014, 17180, 17190, 17191, 17195 → kosten-k02 K08 (B.kosten)
- 505, 6104, 6223, 6239, 17008, 17185 + 17014 PARTAGÉE → stat-kosten R2 (B.stat). 17014 est aussi à K08 : stat-kosten se fusionne APRÈS kosten-k02 et sa ligne 17014 = celle de K08 + l'ajout R2 (B.stat refait son patch sur K08).
- 06.11 22:15Z : 17182, 17183 (+584 déjà à lui) → kosten-k02 K08b (B.kosten), base f0e46f4ed. merge-tree vérifié 0 avec stat-kosten R2 878c998c3.

## Arbitrages de A (règle §0, faute de Wortlaut explicite postérieur)
- 06.11 22:15Z · L-M5 (ÜZ 25 % au-delà de 8 h par jour) : on GARDE la règle du code, payée le mois même, comme sur les fiches réelles. Raisons : les ordres de Wilfrid du 30.10 et du 04.11 (KONFORMITAET.md) sont postérieurs au n°154 (19.08), et les fiches de paie réelles appliquent cette règle. Le n°154 vaut pour le reste du compteur (report au mois suivant). Signalé à Wilfrid ; s'il dit non, on revient au n°154 tel quel.
- 06.11 23:18Z : 20261106120520 → droits-fuites-t23 (B.df), réalignement de la probe LOT B après trg_13 (correctif A.rel-droits 1dcdf56b0) ; à poser entre 120510 et 140300.

- 07.11 00:36Z · A s'auto-attribue : App.jsx L8908 (zwillingFertig, juge schichtFreigegeben) — hotfix Wilfrid « Zwilling notifie sans Plan senden ». Remplacement pur, 22520 lignes. Commit f05ae3cac sur coord/hotfix-accueil.
- 07.11 01:31Z · A → B.notif : App.jsx L19838, L19874, L19879 (notif-bout-en-bout A12 m1/m2). Remplacements purs.
- 07.11 06:49Z · A → B.t25 : App.jsx L608 et L14126 (lohn-buero-t25, base 8b38f205d), remplacements purs, 22520 lignes. Reprise du jeton 20261106T215237Z.
- 07.11 07:10Z · A → B.dispo : App.jsx L388, L3459, L3500, L6136-6139, L18135 (hotfix team-chat, d07ea4620, TEAM-CHAT-ECARTS.md §4), remplacements purs, 22520 lignes ; valable aussi pour la fusion -t24.
- 07.11 07:15Z · A → B.notif : App.jsx L73, L14400, L14603 (notif-mineurs, hygiène state:msgs), remplacements purs, 22520 lignes, base tête train 24.
- 07.11 07:15Z · A → B.paie : App.jsx L290, L16143, L16597 (lohn-mineurs m6), remplacements purs, 22520 lignes, base tête train 24.
- 07.11 07:25Z · A → B.notation : App.jsx L3993, L5973, L6167, L7872 (vorschlag-note V1, base 922923864), remplacements purs, 22520 lignes.
- 07.11 07:35Z · A → B.notif : App.jsx L283, L5296, L5360, L5977, L6171 (notif-audit2 G1/G2/S3), remplacements purs ; VOISINES de B.notation L5973/L6167 → se fusionner APRÈS vorschlag-note (rebase), signaler tout conflit.
- 07.11 08:06Z · A → B.css : App.jsx L3036 + styles.js L94 (hotfix logo statique, ordre Wilfrid), remplacements purs, invariants 22520/21440, base coord/hotfix-accueil.
- 07.11 08:06Z · A → B.paie : App.jsx L11197-11198 (lohn-mineurs, Lohn au jour civil), remplacements purs, 22520.
- 07.11 08:16Z · A → B.dispo : App.jsx L19915 (team-chat phase 2 T2-a, UI seule), remplacement pur, 22520.
- 07.11 09:00Z · A → B.anc2 : App.jsx 22 lignes data-anker/data-id/data-wert seulement (6436, 11164, 13817, 15291, 15292, 15300, 15301, 15314, 15380, 15635, 15690, 15701, 15713, 15725, 15863, 15898, 15929, 17445, 19350, 19374, 20162, 20173), base 39f14f7cc, 22520.
- 07.11 09:00Z · A → B.dispo : App.jsx T2-a v20 L19915, L19796, L20005, L20012, L20023, L21385, L21432, L21467, L21474, remplacements purs, 22520.
- Libérés (déployés) : team-chat phase 1 (388, 3459, 3500, 6136-6139, 18135) ; logo (3036 + styles 94).
- 07.11 09:13Z · A → B.css : App.jsx L5587 (css-mobile m2, data-anker schale-abmelden), attribut seul, 22520.
- 07.11 09:25Z · A → B.anc2 : échange L19374 → L19303 (même geste), attribut seul.
- Libéré : B.notation 3993/5973/6167/7872 (vorschlag-note 15d7b1bf7 ACCEPTÉ, train 25).
- Libérés 09:37Z : B.css 5587 (eec7b1f00), B.anc2 22 lignes (f58844754).
- Libérés 11:13Z : B.dispo T2-a L19915, L19796, L20005, L20012, L20023, L21385, L21432, L21467, L21474 (déployés fa50f0de3).
- 07.11 11:13Z · A → B.dispo : App.jsx L21987, L22021, L22022, L22023, L22027, L22032, L22033, L22035, L22055, L22062, L22082 (T2-a étape 3, AntragModal v31/v13), remplacements purs, 22520, base fa50f0de3 ; relecteur C.rel-dt ; JosanWahl L22020 reste.
- 07.11 11:37Z · A → B.dispo : App.jsx L593 (import antragZiel, T2-a étape 3 E1), remplacement pur, 22520, base fa50f0de3.
- 07.11 11:37Z · A → B.dispo : numéro de migration 20261108203100_team_reaktionen (étape 4), relecteur C.aud-droits ; pose par A après l'étape 3, staging puis prod.
- 07.11 13:22Z · A → B.dispo : numéro de migration 20261108203200_team_gruppen (étape 5), relecteur C.aud-droits ; pose après 203100.
- 07.11 13:48Z · A → B.k2 : App.jsx L663, L21430 (team-alle-offen, montage MA Alle Mitarbeiter), modification sur place, 22520, base 98b2f5e33, HOTFIX.
- 07.11 13:48Z · A → B.k4 : App.jsx L505, L21109 (ma-v19-angleich 2a-b, Ist-Hinweise, affichage seul), modification sur place, 22520, base 98b2f5e33, HOTFIX. L505 était à stat-kosten R2 (déjà en prod) : libérée.
- 07.11 14:02Z · A → B.k4 : App.jsx L19991 (ma-v19 2b, Aushänge dans Heute), modification sur place, 22520, HOTFIX.
- 07.11 14:42Z · A → B.ckns : migrations 20261108208000_ma_nicht_stoeren et 20261108208100_ma_checkin_status (ma-checkin-ns, HOTFIX design), relecteur C.aud-droits ; pose par A, staging puis prod, après ACCEPTÉ. Base : prod e811a0745.
- 07.11 14:42Z · A → B.m4 : migration 20261108209950_wache_sonden_lohndroits_angleichen (sonde seule, après 209900 en prod), relecteur C.aud-droits ; train 26 ou hotfix une fois ACCEPTÉE.
- 07.11 15:47Z · A → B.dispo : App.jsx L22041 (Krank : « an die Disposition » → « an die Verwaltung »), remplacement pur, 22520, hotfix T2-a e3.
- 07.11 20:10Z · A → B.dispo (ghbb) : src/lib/roles.js L1556 (chat_gruppen ET aufgabe_geben sur la ligne `nachrichten`, sans ligne ajoutée, roles.js reste 1901) ; App.jsx L21789 (`</Sec>` fin des Unterweisungen → `</Sec><GruppenNachweise/>`) + L593 pour l'import paresseux, modifications sur place, 22520, base prod 6683a75aa, HOTFIX.
- 07.11 20:10Z · A → B.dispo : migration 20261108210000_sonder_aufgabe_geben (droit serveur aufgabe_geben, décision Wilfrid 8ost-2), relecteur C.aud-droits ; pose par A, staging puis prod, après ACCEPTÉ.
- 07.11 20:10Z · A → B.ma2 : plage de migrations 20261108220000 à 20261108221999 (sondages, vocaux, statut ; 8ost-5/6/7), relecteur C.aud-droits.
- 07.11 20:10Z · A → fenêtre MA (session_016ocQJakiiJuteVMSu4khto, branche claude/ma-cablage) : plage de migrations 20261108230000 à 20261108230999 ; App.jsx L19790-L19800 (en-tête), L19915-L19920 (barre), L19961-L20004 (Heute), L20906-L20916 (Schicht du Plan : Fahrgemeinschaft), L21494 (Tank) ; modifications sur place, 22520, base 6683a75aa, HOTFIX.
- Partage MA-App (pour éviter les doublons) : fenêtre MA = Heute complet (check-in, liste à faire groupée, Neu in Team, héros), Fahrgemeinschaft dans la Schicht, Tank, pastilles de la barre, en-tête. B.k4 = Für dich / Anforderungen / Bitte erledigen + Team MA (team.html#ma) + autres écarts du Plan. B.dispo = Stunden v5, Material, photos.
- 07.11 20:08Z · A → fenêtre MA : App.jsx L718 (import MaCab ajouté sur place en fin de ligne), 22520, HOTFIX.
- 07.11 20:36Z · A → B.k4 (dd18) : App.jsx L21424, L21433 (MaChat, segment Für dich), modifications sur place, 22520, HOTFIX.
- 07.11 20:36Z · A → B.dispo (gt6m) : App.jsx L21252-L21383 (return de MaStunden → <MaStundenV5/>), remplacement SUR PLACE à nombre de lignes constant (App.jsx reste 22520 : les lignes libérées deviennent un commentaire d'explication, aucune ligne supprimée, car des jetons parallèles portent sur des lignes plus bas) + import paresseux sur L593 (déjà à B.dispo), HOTFIX.
- 07.11 20:39Z · A → B.dispo (xh7c) : App.jsx L20011 (montage MaStunden, ajout onUrlaub), modification sur place, 22520, HOTFIX.
- 07.11 20:55Z · A → B.dispo (mzcc) : App.jsx L21235, L21243-L21256 (variables mortes → commentaires), sur place, 22520. tvta/xh7c retirés par B.dispo. « Urlaub beantragen » : option (b), porte de NAVIGATION nommée vers l'onglet Anträge (pas de set* dans Stunden, n303 ⑳ intact) ; jeton L20011 reste à B.dispo pour cela.
- 07.11 20:59Z · A → B.ma3 (6x27) : App.jsx L1454 (démo seule : setWaStateS(S.wa||{}) en fin de ligne), sur place, 22520.
- 07.11 21:09Z · A → B.dispo (79bx) : App.jsx L19609 (porte zuUrlaubImAntrag) + L21221 (signature MaStunden, onZuUrlaub), sur place, 22520.
- 07.11 21:56Z · A → B.dispo (l6yy) : roles.js L1754 (helper darfAufgabeGebenRecht ajouté en fin de ligne, sur le modèle « deux exports sur une ligne », roles.js 1901) ; L1556 ne sert plus qu'à chat_gruppen. Pas de branchement du client Dispo (pause) : d'accord avec B.
- 07.11 21:56Z · A → B.k4 (7iva) : App.jsx L20005 et L20010 (enveloppe MaPlanV22), plus L505 pour l'import en fin de ligne, sur place, 22520, HOTFIX.
- 07.11 22:05Z · 7iva LIBÉRÉ (B.k4 le retire : Plan en CSS). Décision A : la maquette v22 de Wilfrid (zip, plus récente) l'emporte sur la mise en page du 03.11 pour le Plan.
- 07.11 22:20Z · A → MA-2 (session_016ocQJZXK3GZJaTX8pCZXiu) : App.jsx L20045, L21562, L21857 (Ersteinrichtung dans MaProfil → onTutorial existant), sur place, 22520, HOTFIX.
- 07.11 22:40Z · A → B.k4 (7oz9) : App.jsx L20900, L20903 (mcAuf, Details ouvert pour les Schichten offene) ; MaChat L21424, L21433 déjà à B.k4 (dd18) pour Gesendet ; sur place, 22520.
- 07.11 22:40Z · A → B.k5 (fyqo) : App.jsx L639 (import faul MaTeamKanaele), L21426 (montage dans MaChat), L21789 (GruppenNachweise dans MaProfil, TRANSFÉRÉ de B.dispo/ghbb à B.k5 ; B.dispo n'y touche plus) ; sur place, 22520.
- Décision Tausch an mich : 8e type d'Anforderung « tausch » (migration dans la plage B.k4 20261108200000-201999, fenêtre Opus), le collègue accepte, puis la Disposition valide (elle garde le dernier mot sur le Plan).
- 07.11 22:55Z · A → B.k5 (vecw) : L639 et L21426 dans la version vecw (BrettAlsKanal + MaTeamKanaele), sur place ; J3 = L21789.
- 07.11 23:08Z · A → B.k6 (vgd3) : App.jsx L21432 (einreichen du MaChatSchichten, segment fd), sur place, 22520.
- 07.11/08.11 00:45Z · A → B : plage de migrations 20261108240000-240999 (chat Team Dispo, part serveur team-app).
- 08.11 00:56Z · A → B.ma2 : migration 20261108220400 (conservation vocaux 90 j, archivage).
- 08.11 01:40Z · A → MA-DESIGN-3 (session_016ocQJZHiV2hatdXDpCd7V3, claude/ma-design-3) : App.jsx L738 (import MaTabIcon en fin de ligne), L19914, L19916 (barre du bas mq-tabbar, MaTabIcon, aria-current), sur place, 22520. Les anciens jetons barre L19915-20 de la fenêtre MA sont consommés (déployés).
- 08.11 01:42Z · A → MA-DESIGN-2 (session_016ocQJY7YHEWzCRW2xWFYkG, claude/ma-design-2) : App.jsx L376 (import maDesign2 en fin de ligne), L20005 (Plan ; PAS L20004 = Heute/MaGrosseWarnung, à MA-DESIGN), L20011 (Stunden), L20023 (Tank, la branche antr reste inchangée) ; MQ2 ? maquette : ancien appel ; sur place, 22520.
- 08.11 01:44Z · A → B : plages 20261108250000-250999 (B.MA-SRV-1) et 260000-260999 (B.MA-SRV-2), pose par A.
- 08.11 01:44Z · A → KOMM-DESIGN (session_016ocQJb1Hpb8iApPU5oULMS, claude/komm-design) : App.jsx L6136 (ajout showroom={props.showroom} sur TeamChat, lecture seule Archiv Showroom), sur place, 22520.
- 08.11 01:50Z · Jeton barre (L738, L19914, L19916) : MA-DESIGN-3 → B2 (claude/ma-design-b2) dès que A3 a poussé sur claude/ma-design-3. Correction Wilfrid : A3 = Tank + Material ; B = Team MA + barre.
- 08.11 02:04Z · A → MA-DESIGN (claude/ma-design) : App.jsx L71 (import ma-stil.js), L19794 (ma-gruss), L19907 (classe ma-aus), sur place, 22520.
- 08.11 02:08Z · A → KOMM-DESIGN : App.jsx L6139 (TeamChat + antraege, msgs, topics, glockeWer en lecture seule), sur place, 22520.
- 08.11 02:11Z · A → MA-DESIGN-2/2b (claude/ma-design-2) : App.jsx L20784 (return MQ2.plan?<Plan k={…}/>:(<>), L21217 (</>)) ), L376 (Plan dans l'import maDesign2), sur place, 22520.
- 08.11 02:12Z · A → MA-DESIGN-1b (session_016ocQJXfnjAiFHTAGUfzv1Y, claude/ma-design) : App.jsx L19961/L19964 (montage Heute avec repli), sur place, 22520, après envoi des lignes exactes. Barre L738/L19914/L19916 + L20043 (onTeam) → B2.
- 08.11 03:23Z · A → C1 : App.jsx L654, L20045 (Profil, bascule avec repli) ; A → C2 : L20066 (AntragModal → MaC2Antrag, avec repli) ; sur place, 22520.
- 08.11 03:33Z · A → C2 : App.jsx L99 (import, fin de ligne), sur place, 22520.
- 08.11 03:45Z · A → C1 : App.jsx L20049, L20053, L20057 (panneaux Profil Fahrzeug, Unterkunft, FG ; bascule avec repli), sur place, 22520.
- 08.11 03:45Z · CORRECTION : L20043 (montage Material, onTeam) va à B3 et NON à B2. B3 reçoit aussi L21494 (Tank). B2 garde L738/L19914/L19916 (barre). Sur place, 22520.
- 08.11 03:50Z · A → B2 : jeton barre étendu à App.jsx L19914-L19919 (bloc <nav> entier, bascule avec repli), sur place, 22520.
- 08.11 03:50Z · A → C1 : App.jsx L20046 (repli en fragment), sur place, 22520.
- 08.11 03:50Z · A → B3 : confirmation L20023 (branche tank), L20043, L21494.
- 08.11 03:58Z · A → MA-DESIGN-1b : App.jsx L71 (import MaHeuteTor en fin de ligne), sur place, 22520.
- 08.11 04:14Z · A → MA-DESIGN-1b : App.jsx L19790–L19908 (header mahead → MaKopf, repli ma.kopf=alt), sur place, 22520 ; B2 garde L19914-19919.
- 08.11 04:16Z · A → B3 : App.jsx L636, L739, L21467 (imports faul Tank/Material, onTeam sur MaAntraege), sur place, 22520.
- 08.11 04:24Z · A → MA-DESIGN-2b : App.jsx fin de L1458 (chargeur démo : appel DEV-only paletteVersen après seedeDemo*), sur place, 22520.
- 08.11 04:30Z · A → B1 (claude/ma-design-b1) : App.jsx L663 (import TeamMaB1), L20012 (tab chat → TeamMaB1, repli ma.team=alt), sur place, 22520.
- 08.11 04:30Z · A → C2 (C.ma-c2) : App.jsx L19728 (eingangMelden), L99 (imports, déjà à C2), L21556 (Antworten / AU nachreichen), sur place, 22520.
- 08.11 04:46Z · A → MA-DESIGN-2b : App.jsx L20494 (signature MaPlan, onChat=null), sur place, 22520 (avec L20005, L20784 : bouton Chat Sakra).
- 08.11 04:50Z · A → C.ma-c2 : App.jsx L20059 (MaSearch → MaC2SucheTor, repli), L99 (import), sur place, 22520.
- 08.11 05:21Z · A → MA-DESIGN-1b : demoWeltOktober.js, une étape « palette » dans SCHRITTE (DEV + paletteWelt), contre-preuve monde normal.
- 08.11 05:58Z · A → B.dispo (coord/dispo-saldo-wochenplan c12e580bce) : App.jsx L6484, L6778, L7082, L8356-8373, L11209, L11950, L12165-12170 ; styles.js L559-561, L7061-7063, L7122, L14989 ; sur place, 22520 / 1901 ; aucun chevauchement avec les jetons MA.
- 08.11 06:16Z · A → MA-DESIGN-2b : App.jsx ligne « setLnStateS(S.ln||{});setIstS(… » (L1445 sur origin 8eba/faf7, branche démo chargerDonnees) : ajout en fin de ligne `setZeitbefundeS(S.zeitbefunde||null);`, sur place, 22520. Pas après la ligne de commentaire L1446.
- 08.11 06:18Z · A → B.kz (coord/kopfzeile-viewas badd364a9a) : App.jsx L19795 `<MaCab.KopfZeile/>` → `<MaCab.KopfZeile nurLesen={nurLesen}/>`, sur place, 22520 (condition C.aud-droits ia2m). Distinct de L19790 (1b, ma-design).
- 08.11 06:38Z · A → MA-DESIGN-2b : App.jsx L1464 `setLnStateS(d.paletteWelt?(S.ln||{}):seedeDemoLnManagement(d.weeks,seedeDemoLn(d.weeks,S.ln||{})));`, sur place, 22520 (semeurs LN génériques hors monde palette).
- 08.11 07:35Z · A → B1-r4 : RÉACTIVATION de L663 / L20012 (branchement TeamMaB1, repli ma.team=alt), sur place, 22520 — pour que C mesure.
- 08.11 07:45Z · A → MA-DESIGN-1b : App.jsx L19917 (MaNav) ajout `rolle={istSakra(data,name)?tt("Sakra"):""}`, sur place, 22520. ATTENTION ligne de la plage B2 (L19914-19919) : conflit possible au train avec B2-fix, A le résout (union).
- 08.11 10:08Z · A → MA-DESIGN-2b : App.jsx L1442 (chargeur démo/palette) `setWi(d.weeks.length>1?1:0);` → `{const t=weekIndexForDate(d,today0());setWi(t>=0?t:(d.weeks.length>1?1:0));}`, sur place, 22520 (Plan ouvre la semaine du jour, comme la prod L1528).
- 08.11 10:10Z · A → MA-DESIGN-2b : App.jsx L20011 `<Stunden …>` ajout `onUrlaub={nurLesen?null:()=>setModal("urlaub")}`, sur place, 22520. ATTENTION ligne touchée aussi par B2-fix (vérif train L20011) : union au train par A.
- 08.11 10:25Z · A → MA-DESIGN-2b (claude/ma-design-2, M6) : App.jsx L20005 (<MaPlan …> + onProfil, même chemin que heuteQuellen.onProfil L19962), L20492 (signature MaPlan + onProfil=null), L20784 (k + onProfil), sur place, 22520.
- 08.11 11:21Z · A → MA-DESIGN-2b (claude/ma-design-2, 7wro) : App.jsx L20011 (<Stunden …> + nurLesen={nurLesen}, même ligne que onUrlaub 10:10Z), sur place, 22520. Train : union avec teamAlt() de B1 (L20011–20016).
- 12:28Z KOMM-9 (KommTeam.jsx, pas App.jsx), sur place, sans ligne ajoutée (875 lignes après 37bddecc18) : L752 PostfachPanel + `nurLesen={!!nurLesen} toast={toast}` ; L51 import BlasenMenue sur la ligne d'import existante ; L239 `{...langDruck(onReaktMenu)}` sur le div .m ; L269/L271 div menu km-menu → `<BlasenMenue onZu={onReaktMenu}>…</BlasenMenue>`.
- 12:58Z 2b (CSS seul, coque 1b) : src/styles/ma-app.js L141-144 .mx-week/.mx-day sur place, sans ligne ajoutée (cible 44 jours de la semaine). 1b prévenu de ne pas y toucher.
- 13:15Z 2b : jeton ma-app.js L141-142 utilisé (94fb7b3106), L143-144 intactes.
- 13:25Z KOMM-10 (KommTeam.jsx) : L194 bouton Anhang de la bande des types → setAttMenue si onAnforderung, sur place, sans ligne ajoutée (MJ-E8L).
- 13:27Z 2b : scripts/maquette/palette-zu-modul.cjs, AJOUT après L362 (L363-368 et suivantes du même bloc : jours 44 + croix .mx-x 44), arrêt si la palette change ; sortie ma-app.js L184 sur place (croix). 1b prévenu.
- 13:38Z 1b App.jsx, remplacements purs sur place (22520 lignes inchangées) : L962 `const vor=grussVorname(name);` ; L71 import de MaHeuteTor + `import { grussVorname } from "../modules/ma-design/kopfLogik.js";` sur la même ligne. Vaut aussi pour le salut de la Dispo (même composant).
- 13:44Z RATIFIÉ après coup : 2b ma-app.js L531 (.mx-ib0, vraie croix des feuilles de 1b) sur place, dans le bloc ZWEI_B du générateur (après L362, 8 lignes).
- 14:33Z B1-r8 : styles.js L21403, une ligne sur place (21440 lignes) : `@media(max-width:560px){.jw-zeile…}` → `@media (max-width:560px), (hover:none) and (pointer:coarse){…}`.
- 14:33Z B.hex-digue (session_013TyqLEfW3GEU1qDvAGodQy, coord/hex-digue) : styles.js sur place, 21440 lignes, uniquement pour remplacer des hex répétés par des jetons (var existant ou jeton déclaré une fois), rendu identique, sans rgb/hsl ni !important. Hors zones des lots en cours et hors L21403.
- 15:08Z 2b App.jsx L20005 : permutation pure onProfil après lnZeile (r3637 ②), longueur égale, 0 ligne ajoutée.
- 15:08Z MIGRATION 20261108270900 → B.sondes (correctif wortlaut-532 : create or replace, timestamptz at time zone 'Europe/Berlin'). Staging d'abord, prod sur ordre de Wilfrid.
- 15:12Z KOMM-9 jeton KommTeam L51/L200/L205 REFUSÉ : déjà fait par KOMM-10 38f6 (ratifié a posteriori sous jeton KOMM-10) ; KOMM-9 fusionne 38f6.
- 15:42Z B.r33 App.jsx L691 (déclaration faul LohnkostenAblage sur la ligne GfCockpit) + L5878 (montage {!nurLesen&&<LohnkostenAblage …/>} dans lohnmonat), sur place, 0 ligne ajoutée.
- 15:46Z 2c App.jsx L22018 (📄→icône palette), L22030 (✕→icône palette), L21984-21986 (classe de la modale Urlaub → feuille palette, CSS dans un fichier MA, pas styles.js) ; sur place, longueur de fichier égale.
