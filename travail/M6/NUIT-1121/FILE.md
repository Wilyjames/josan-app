# File de nuit 21.11 — tenue par M6 (ordre de passage)

| # | lot | tête | genre | état |
|---|---|---|---|---|
| 1 | T45.5 GF par Abteilung | m6/t45-5-gf-abteilung-1120 @3858760959 | app + migration 191000 | EN PROD 00:29:01Z (Ccg612Db), +5 vert ; clé gf:abteilung_steuerung_1119 AUS jusqu à capture vue par le propriétaire |
| 2 | L3 Wächter-Uhr | m6/l3-waechter-uhr-1120 @c6ea954065 (banc a23 évolué) — EN PROD 01:36:12Z, registre 01:40:19Z, CTRL CLOS (p67a) | migration 20261120233000 | EN PROD 01:36Z (migration 20261120233000), +10 vert, CLOS |
| 3 | 2 clés ob01 (konto_verwaist, miete_ende_projekt) | — (prod read_from) | interrupteurs | EN PROD 00:49:00Z, carte 1021 abe497730558 ; lesefehler RETIRÉE (inerte) |
| 4 | CONF2-1 Bestätigung hors position | m8/nuit-conf2-1-1121 @16cf0618bd (arbre 8fb50a9e95e0) | app, PAIE | CTRL klwp : RÉSERVE LEVÉE, CONFORME ; reste : OUI M3 + R4, suite entière, pose SEULE clé AUS ; allumage à part (OUI M3, R9, carte) |
| 5 | schaden-fg-fahrer | m8/nuit-schaden-fg-fahrer-1121 @0cc6512497 (arbre 21ca2c173805) | client + migration 20261121000100 | rendu ; garde conducteur+passager PROUVÉE 27/27 (vvs1) ; migration AVANT le client ; SEUL |
| 6 | material-nichterhalten | m8/nuit-material-nichterhalten-1121 @cfdd8b6eb4 (tic minute ; revue CTRL demandée ; avant : e467cc4555) | app, App.jsx 2+/2− | rendu ; nouvelle tête (instant au jugement) attendue ; SEUL |
| 7 | chat-ruecknahme-glocke | m8/nuit-chat-ruecknahme-glocke-1121 @871521c8b1 (arbre 910d4bc62f2f) | app (chat), clé chat:ruecknahme_glocke_1121 AUS | clé posée (wu60), témoin + kontrollen 18/18 ; train N2 ; R9 au staging |
| 8 | uk-glocke-datum | m8/nuit-uk-glocke-datum-1121 @b7d5f36118 | app (texte de cloches) | rendu ; train d'app |
| 9 | verbandbuch-tag | m8/nuit-verbandbuch-tag-1121 @b4a4e47f60 | app (1 ligne, PDF) | rendu ; train d'app |
| 10 | vw17-lesefehler | m8/nuit-vw17-lesefehler-inert-1121 @8d0067923d (arbre 32b50a71aa2b ; sur a4b02be053) | app, touche Lohn (maPlanbar) | revue CTRL g1xm CONFORME (code inchangé depuis abcf6c72cf) ; SEUL après N2 ; clé AUS à la pose ; « ein » = geste séparé (OUI M3 + R9 + carte) |
| 11 | css-m-treffpunkt | m8/nuit-css-m-treffpunkt-1121 @c9d58db8eb | CSS 1 ligne (maPlanFein.js) | rendu ; train d'app |
| 12 | nachtrag-glocken | m8/nuit-nachtrag-glocken-1121 @5185425134 (arbre 7d6ad936db00) | app (projekte/repository.js 2+/2−), clé projekte:nachtrag_glocken_1121 AUS | clé posée (3gjs), témoin AUS + kontrollen 21/21 ; train N2 ; R9 au staging  ; CTRL : fiche écrite m8/nuit-nachtrag-glocken-fiche-1121 @e9b67ac693 (docs seuls, N3) ; schalterAn sans === true mais booléen |
| 13 | css-d-plan-ist-gold (train App.jsx 13+14 ACCEPTÉ CTRL 04lj) | m8/nuit-css-d-plan-ist-gold-1121 @33c3c5467d (arbre 9bd71131acbc) | app, App.jsx 1+/1− l.11774 (couleur) | rendu (pveb) ; SEUL (App.jsx) sauf avis CTRL ; fusion avec L3 et 14 propre |
| 14 | uk-datum-reste | m8/nuit-uk-datum-reste-1121 @6ac87f8270 (arbre 9bd72ddd330e) | app, App.jsx 1+/1− l.20167 + repository.js | rendu (lcv6) ; SEUL (App.jsx) sauf avis CTRL ; LAUF 4 jouée ; fusion avec 8 et 12 propre |
| 15 | DURCH-1 constat sur position périmée | m8/nuit-durch-1-1121 @e195a4b21d | app, PAIE | RENDU (6qtd) avec n°64 ; clé durchfuehrung:plan_tor_1121 AUS ; OUI M3 de POSE (hj93) ; SEUL après CONF2-1 ; allumage G3 : R9 + cmp paie + OUI M3 |
| 16 | ersetzt-hinweis | m8/nuit-ersetzt-hinweis-1121 @6fb7a1d582 (arbre 38d7d7ff53eb) | app, App.jsx 2+/2− (l.73, 10845), clé planung:ersetzt_hinweis_1121 AUS | CTRL 1b23e75b3c CONFORME (pose clé AUS) ; pile des seuls ; allumage : voir n°214 |
| 17 | css-chatname (m + d) | m8/nuit-css-d-chatname-1121 @f21e2a5ec5 (arbre fa730f0a0f07 ; contient b26c4f3315) | CSS 2 lignes komm12-ma-premium.css (l.150, l.215) | rendu (6j6d, a8qv) ; portes 0 ; train CSS |
| 18 | CONF2-3 confirmation qui revit | m8/nuit-conf2-3-1121 @579114fa06 | app, Bestätigung | RENDU (skd3) ; clé einsatzsteuerung:entfernt_wieder_senden_1121 AUS ; OUI M3 de POSE (hj93) ; SEUL après CONF2-1 ; allumage G3 : R9 + cmp paie + OUI M3 |
| 19 | ANWESEN-1 garde présence = occupant | à venir | app, PAIE | APRÈS CONF2-1, SEUL, OUI M3 |
| 20 | mitteilung-loeschen-glocke | (482128f816, mémoire) | — | RETIRÉ (lhn2) : MsgsView n'est plus monté (portail anfrZiel mort) ; jamais posé |
| 21 | fz-zuordnung-glocke | m8/nuit-fz-zuordnung-glocke-1121 @90db33de18 (arbre e432be523244) | app (fuhrpark/repository.js 3+/3−) | PGlite tables OK (qvs0) ; proposé pour N1 |
| 22 | maheute-homonym | m8/nuit-maheute-homonym-1121 @59776a94bc (2 commits de plus ; revue CTRL demandée ; avant : b036188f1f) (arbre c2436ee88208) | app (maHeute, MaHeute.jsx, LageMitarbeiter.jsx) | clé neuve maheute:homonym_maid_1121 AUS + R9 + mesure demandés ; avis M3 |
| 23 | bancs à date fixe | m8/nuit-bancs-date-1121 (à venir) | bancs seuls | OUI ; train de bancs avec p084-05 |
| 24 | css-d-lohn-kontrast | m8/nuit-css-d-lohn-kontrast-1121 @e0677115b1 (arbre 7cfbe8e5d361) | styles.js 2+/2− ; OUI M3 pnrl | SEUL ; LAUF 4 jouée |
| 25 | ks-chat-glocke | m8/nuit-ks-chat-glocke-1121 @220c74677a (arbre 1c417a3a8b33) | app (kraftstoff/repository.js 2+/2−) | PGlite tables OK (qvs0) ; proposé pour N1 |
| 26 | css-glocke-zeit (m + d) | m8/nuit-css-d-glocke-zeit-1121 @ca32891128 (arbre 8815ee102768 ; contient 00b0610178) | styles.js l.2482 | une tête ; SEUL sauf avis CTRL |
| 27 | ks-chat-zuruecknehmen-knopf | m8/nuit-ks-chat-zuruecknehmen-1121 @ece58e326d | app (kraftstoff JSX), clé kraftstoff:chat_zuruecknehmen_knopf_1121 AUS | CTRL yp7d CONFORME sur dbe2bae231 ; DÉFAUT trouvé par la chaîne HN5 (audit-schirm-rendu : le bouton tombait sans message) → complément ece58e326d (pkrr), revue CTRL demandée (reqd) ; dans HN5 |
| 28 | lnw-anfrage | m8/nuit-lnw-anfrage-1121 @dcfd6412f6 (arbre 450f5ea91685 ; FINAL, poor) | app (ln) | clé ln:anfrage_ma_erfuellt_1121 AUS + PGlite tables + banc large demandés ; train d'app |
| 29 | dokument-angefordert-glocke | m8/nuit-dokument-angefordert-glocke-1121 @26cd800231 (arbre 26a6ecb34d70) | app (verwaltung), clé verwaltung:anforderung_erledigt_1121 AUS | prêt (ysr4) ; kontrollen 10/10 ; train N2 |
| 30 | css-glocke-knopf (m + d) | m8/nuit-css-d-glocke-knopf-1121 @a03f710ace (arbre dfb37e113d1d) | styles.js l.2542 | une tête ; train styles.js demandé à CTRL |
| 31 | clé abwesenheit:zurueck_frisch = an | — (prod read_from) | interrupteur | EN PROD 02:11:00Z, carte 1022 23c6cf55c813 (CTRL 7xo9) ; CMP IDENTIQUE, CLOS (pxg4) |
| 32 | css-d-frage-gefahr | m8/nuit-css-d-frage-gefahr-1121 @8d22a7709a (arbre cefa369de733) | JSX partagé Bestaetigen.jsx 1+/1− (couleur) | LAUF 4 entière à 0 (sprs) ; train N2 |
| 33 | css-m-nachweis | m8/nuit-css-m-nachweis-1121 @5f63b8bb95 (arbre d5119990c948) | CSS profilStil.js 1+/1− | portes 0 ; train CSS |
| 34 | lnw-datum | m8/nuit-lnw-datum-1121 @e32ac5ae90 (arbre e14b088d9515) | app (ln, format de date) | LAUF 4 jouée ; sans clé ; train d'app |
| 35 | lnw-glocken | m8/nuit-lnw-glocken-1121 @2e9d13e3ec (arbre c686e99c8da4) | app (ln), clé ln:glocken_nach_entscheidung_1121 AUS | clé posée (q03s) ; train N2 |
| 36 | dispofaden-glocke | m8/nuit-dispofaden-glocke-1121 @adf9f4015e (arbre e9c9bbdad90e) | app (maTeamB1), clé team:dispofaden_glocke_gelesen_1121 AUS | LAUF 4 jouée, kontrollen 10/10 ; train N2 |
| 37 | css-m-plan-inhalt | m8/nuit-css-m-plan-inhalt-1121 @fb52df66d0 (arbre d3ca68bfa00f) | styles.js l.15124 | portes 0 ; train styles.js |
| 38 | stunden-nach-fiche | (à froid) | app, App.jsx l.20011, clé ma:stunden_nach_fiche_1121 AUS | défaut LATENT (saqc) : PAS cette nuit ; après CONF2-1 ; SEUL, OUI M3 |
| 39 | css-m-antrag-zeile | m8/nuit-css-m-antrag-zeile-1121 @94bf1a8362 (arbre ea60fed6912a) | styles.js l.21054 | portes 0 ; train styles.js |
| 22b | maheute-homonym (tête finale) | m8/nuit-maheute-homonym-1121 @59776a94bc (arbre f545d11ff150) | voir n°22 | R9 PASS, LAUF 4 à 0 ; SEUL |
| 40 | anforderung-karte-bleibt | m8/nuit-anforderung-karte-bleibt-1121 @9768f54608 (arbre 55461d96899e) | app (ma-profil), clé ma:anforderung_karte_bis_dokument_1121 AUS (après n°29) | LAUF 4 à 0 ; train N2 |
| 41 | team-direkt-klartext | m8/nuit-team-direkt-klartext-1121 @a8acf79e8f (arbre 6e47630465bb) | app (TeamMaB1.jsx 1+/1−), derrière fehler:klartext_breit | LAUF 4 à 0 ; train N2 |
| 42 | uk-glocken-datum-dispo | m8/nuit-uk-glocken-datum-dispo-1121 @02499d69f9 (arbre 904d3c146895) | app (unterkunft, statistik : dates de cloches) | sans clé ; 0 uk-nachfass en prod ; train N2 |
| 43 | dok-pruefung-glocke (+ n°29) | m8/nuit-dok-pruefung-glocke-1121 @06feb43f83 (arbre b87f1100d3a8 ; contient 26cd800231) | app (verwaltung), clés verwaltung:anforderung_erledigt_1121 + verwaltung:pruefung_glocke_erledigt_1121 AUS | train N2 (remplace n°29 seul) |
| 44 | uk-glocke-ziel-ma | m8/nuit-uk-glocke-ziel-ma-1121 @357429b272 (arbre 5671b4d53a5d) | app (maZiel.js 2+/2−), clé notifications:ma_ziel_unterkunft_1121 AUS | kontrollen 10/10 ; train N2 |
| 45 | css-d-uk-leerstand | m8/nuit-css-d-uk-leerstand-1121 @31ae5bda96 | JSX UnterkunftUebersicht.jsx 2+/2− (couleur) | LAUF 4 entière à 0 ; train N2 |
| 46 | gruppe-senden-relecture | m8/nuit-gruppe-senden-relecture-1121 @da5d53c67f (arbre f7da2b2ca098) | app (maTeamB2), sans clé | LAUF 4 à 0 ; train N2 |
| 47 | stat-alarm-glocken | m8/nuit-stat-alarm-glocken-1121 @904ee4fb21 (arbre 557d72dff5b0) | app (statistik), clé statistik:alarm_glocken_raeumen_1121 AUS | kontrollen 0 ; train N2 |
| 48 | bautagebuch-entwurf | m8/nuit-bautagebuch-entwurf-1121 @e1605ad49d (arbre 604a2e324c07) | app (bautagebuch JSX 4+/4−), clé bautagebuch:abgelehnt_entwurf_1121 AUS | kontrollen 0 ; train N2 |
| 49 | dok-wiederhergestellt-glocke (+ n°43 + n°29) | m8/nuit-dok-wiederhergestellt-glocke-1121 @a4b02be053 (arbre 3d5bd3bec8b5) | app (verwaltung), clé verwaltung:wiederhergestellt_glocke_1121 AUS | TÊTE de la pile verwaltung dans N2  ; CTRL : ses 3 clés verwaltung (verwaltung:anforderung_erledigt_1121 n°29, verwaltung:pruefung_glocke_erledigt_1121 n°43, verwaltung:wiederhergestellt_glocke_1121 n°49) au compte rendu et à allumer UNE PAR UNE |
| 50 | unterlage-angefordert-glocke | m8/nuit-unterlage-angefordert-glocke-1121 @853c71d0e5 (arbre 60fee09a712a ; sur n°29) | app (verwaltung), clé datencenter:unterlage_glocke_erledigt_1121 AUS | fusion avec a4b02be053 verte ; train N2 |
| 51 | anforderungen-text | m8/nuit-anforderungen-text-1121 @aa3f44388f (arbre 0d98a43cc5f6) | app (texte 1 ligne) | sans clé ; train N2 |
| 52 | antwort-glocke | m8/nuit-antwort-glocke-1121 @9076fd5829 (arbre bd59d3d80b14) | app (bestaetigung/repository.js 5+/5−, cloche seule) | sans clé ; PGlite OK ; SEUL après CONF2-1 |
| 53 | css-sombre-kraftstoff | m8/nuit-css-sombre-kraftstoff-1121 @cb8b7213b0 (arbre 198879637717) | styles.js 5+/5− | train styles.js ; captures MA/LN faites (9fpm) |
| 54 | fz-qr-uebernahme-glocke | m8/nuit-qr-uebernahme-glocke-1121 @f373461435 (arbre f2618b94f77c, v368) | MIGRATION 20261121030000 + entrée ausstehend manifest-abweichungen.json ; dernier conducteur seulement ; sans clé | w2/m02 vert 102/102 ; rouge 4 → vert 25/25 ; CTRL CONFORME (2e revue) ; SEUL ; staging puis prod |
| 55 | lnw-erinnern | m8/nuit-lnw-erinnern-1121 @2e45077f1d (arbre 18770bd61719 ; sur n°28) | app (ln, JSX 2+/2−), clé ln:erinnern_nur_offen_1121 AUS | LAUF 4 à 0 ; train N2 après n°28 |
| 56 | verlust-glocke | m8/nuit-verlust-glocke-1121 @7cec971d0f (arbre 0db899b05ad7, izxo) | app (material, JSX), clé material:verlust_entscheid_glocke_1121 AUS (tout sous clé) | PGlite OK, témoin AUS étendu ; train N2 |
| 57 | css-d-kraftstoff-datum | m8/nuit-css-d-kraftstoff-datum-1121 @224c897f9a (arbre 327b59f84694) | styles.js 2+/2− (l.2787, 3064) | portes 0 ; train styles.js |
| 58 | css-sombre-lnw-dokument | m8/nuit-css-sombre-lnw-dokument-1121 @ca29cf7f4f (arbre 3be8d71b8ee2) | styles.js 2+/2− + LnManagementView.jsx 1+/1− | LAUF 4 à 0 ; train styles.js (chaîne au train) |
| 59 | css-d-glocke-schliessen (+ n°26) | m8/nuit-css-d-glocke-schliessen-1121 @90aaed4ec3 (arbre 132be30466b9 ; contient ca32891128) | styles.js l.2490, 2519 (+ 2482) | REMPLACE n°26 dans le train styles.js |
| 60 | wochenplan-knopf | m8/nuit-wochenplan-knopf-1121 @4fdce1a049 (arbre fd1f8165bd01) | app (maDesign2/plan JSX), clé ma:wochenplan_knopf_ehrlich_1121 AUS (=== true) | LAUF 4 à 0 ; train N2 |
| 61 | erinnern-glocke | m8/nuit-erinnern-glocke-1121 @ef58b0798e (arbre 1d6651fa37fc, txqy) | app (bestaetigung JSX 3+/3−), clé bestaetigung:erinnern_glocke_1121 AUS, lue === true | PGlite TABLES 26/26 ; train N2 |
| 62 | css-d-lnw-bearbeiten (+ n°59 + n°26) | m8/nuit-css-d-lnw-bearbeiten-1121 @f9206dc88c (arbre 2ef06421c56f) | styles.js l.11638, 11653 | TÊTE de la pile n°26/59 dans le train styles.js |
| 63 | zuruecknehmen-glocke | m8/nuit-zuruecknehmen-glocke-1121 @d8a4686bdc (arbre 575d70487113, uvsd) | bestaetigung/repository.js 2+/2− + zurueckGlocke.js neuf ; sans clé (cloche reposée, même id) | rouge 5 → vert 23/23 ; merge-tree 0 avec CONF2-1 @16cf0618bd ; CTRL sp73 CONFORME (sans clé, R9 : un retrait fait revenir la cloche) ; SEUL ou derrière CONF2-1 |
| 64 | durchfuehrungRepository.setzen attend ses cloches (txqy constat 2) | à M3 | terrain M3 | décision M3 avant tout lot |
| 65 | css-d-kunden-regeln (+ n°62/59/26) | m8/nuit-css-d-kunden-regeln-1121 @05272f5564 (arbre 20f33d234716, 4eig) | styles.js l.9097, 9102 (2+/2−) | contraste sombre 2,76 → ≥ 6:1 ; NOUVELLE TÊTE de la pile n°26 ← 59 ← 62 ← 65, train styles.js |
| 66 | storage miroir — MESURÉ @665fdf929d (2brv, 41/41) : 13 refus nommés sains ; 6 chutes silencieuses (fuelreq, sonstige_antraege, porte par entrée) ; pas de file fantôme sur un poste MA connecté | (ii) mesure des 3 portes fuelreq sur écran périmé → relève Fuhrpark ; (iii) carte large plus tard | — | lot seulement si un écran de prod atteint une chute |
| 67 | ln-upload-ehrlich : « LN hochgeladen — Danke! » dit avant le verdict (refus, hors ligne) | m8/nuit-ln-upload-ehrlich-1121 @f1f589cd4e (arbre 01f0d5b69659, 24vw) | App.jsx l.1988 1+/1− + MaPlan.jsx 2+/2− ; SANS clé (texte, mêmes octets écrits) | chaîne 0 ; revue CTRL (attente du verdict de sa propre écriture) ; train N2 (remplacement 1 ligne App.jsx) |
| 68 | css-d-dc-kategorien | m8/nuit-css-d-dc-kategorien-1121 @ab1606f5b9 (arbre 4d0edd4323dd, x1bc) | DatencenterView.jsx l.608 1+/1− ; sans clé (contraste) | chaîne 0 ; train N2 |
| 69 | ln-gesten-ehrlich | m8/nuit-ln-gesten-ehrlich-1121 @ea2a9c68f1 (arbre f5d778280b6f, evxg), EMPILÉ sur n°67 | planGesten.js ; toasts sans clé ; part Verlauf sous clé ln:gesten_ehrlich_1121 AUS (=== true, 5 témoins) | rouge 5 → vert 25/25 ; condition faite ; N2 après n°67 ; revue CTRL |
| 70 | constats M8.ma r2 (2zs6) non corrigés : Plan.jsx l.609 Chat en Nur-Ansicht (mineur) ; TeamFil : MESURÉ b7ij, sans effet écran, retiré (banc = pièce de mesure, hors train) ; pastille Material (voulu 09.11, propriétaire Material) ; libellé l.37 sans traduction ; MaPlan repli mort | notés | — | aucun lot sans nouvelle preuve |
| 71 | be-2309 chat : rouge DEV seul (import à froid de paletteTeam) — AUCUN effet en prod | m8/nuit-be2309-palette-1121 @0a8d906097 (arbre 53b90012cf07, xi1g) | maTeamB1/paletteLaden.js 3+/3− + paletteGefragt.js neuf ; chat/repository.js NON touché ; sans clé | banc be-2309 inchangé vert 2 passes ; CTRL sp73 CONFORME (bundle = base) ; train N2 |
| 72 | kollision-gehalten | m8/nuit-kollision-gehalten-1121 @b9467df000 (arbre 0d107718b463, aem1 ; fusion de N2, 548/548) | A toast sans clé ; B clé bestaetigung:kollision_gehalten_1121 AUS | rouge 8 → vert 562/562 ; NE PAS POSER SEUL : avec n°96 (cloche Disposition) ; après CONF2-1 ; copie M3 |
| 73 | material-ausgabe-glocke | m8/nuit-material-ausgabe-glocke-1121 @253207d23b (arbre 5aaf9a81300d, 3a21), EMPILÉ sur n°56 | material/repository.js 2+/2− ; sans clé (cloche qui re-sonne, seit) | rouge 2 → vert 15/15 ; train N2 à la place de n°56 (le contient) ; SCHNAPPSCHUSS à rejouer par la chaîne |
| 74 | ln-entfernen-reihenfolge | m8/nuit-ln-entfernen-reihenfolge-1121 @37e6c2fa37 (arbre b39afe663524, 3rjz), EMPILÉ sur n°69 | planGesten.js ; clé ln:entfernen_reihenfolge_1121 AUS ; effacement en tâche de fond après la phrase | 40/40 ; décisions faites ; train N3 ; revue CTRL |
| 75 | material-storno-wartet | m8/nuit-material-storno-wartet-1121 @6df7c56841 (arbre e201ce6c00d9, hqn0), EMPILÉ sur n°73 | material/repository.js l.1815 1+/1− (await → void) ; sans clé (un geste n attend pas sa cloche) | rouge 2 → vert 17/17 ; train N2, nouvelle tête de la pile Material (56 ← 73 ← 75) |
| 76 | Material übernommen du Lager bloquée après Mitnahme QR (E1 ② glocke_senden) — LATENT, 0 ligne en prod (hqn0 B) | différé | voie serveur plus tard ; NB : glocke_senden lit le propriétaire avant le retrait (icyi) | rien cette nuit |
| 77 | css-d-plan-bereitschaft | m8/nuit-css-d-plan-bereitschaft-1121 @8cd7321694 (arbre 2cb7d605bb53, 99kb) | lib/bereitschaft.js l.155 + durchfuehrung/abschluss.js l.50 (1+/1− chacun) ; sans clé (contraste 3,24/4,26 → 5,0) | rouge 3 → vert 13/13 ; train N2 |
| 78 | css-m-uk-tabellen | m8/nuit-css-m-uk-tabellen-1121 @22ff6a4d67 (arbre ac3ab6034, 263x) | styles.js l.13443 1+/1− ; sans clé | rouge 2 → vert 12/12 ; train styles.js |
| 79 | css-d-assistent-fragen | m8/nuit-css-d-assistent-fragen-1121 @9415a4ae5f (arbre 0931aa0551f7, 263x) | styles/refonte/assistenz.js l.255 1+/1− ; sans clé | rouge 3 → vert 13/13 ; train N2 |
| 80 | material-rueckgabe-glocke | m8/nuit-material-rueckgabe-glocke-1121 @6966f5fd80 (arbre 2947bec00e00, g3iw ; témoin des cartes posé) | material/repository.js 4+/4− ; clé material:rueckgabe_pruefung_glocke_1121 AUS | 30/30 ; TÊTE de la pile Material pour N2 (56 ← 73 ← 75 ← 80) ; revue CTRL |
| 81 | material-charge-glocke | m8/nuit-material-charge-glocke-1121 @48c8f82623 (arbre 85ecb0fc0d76, 90t8), EMPILÉ sur n°80 = NOUVELLE TÊTE pile Material | material/repository.js 4+/4− ; clé material:charge_glocke_1121 AUS | rouge 6 → vert 52/52 ; cas (2) muet en prod (session MA → voie serveur plus tard) ; train N3 ; revue CTRL |
| 82 | team-pastille | m8/nuit-team-pastille-1121 @4d241224b2 (zjb0) | clé team:pastille_vollstaendig_1121 AUS | train N2 ; revue CTRL |
| 83 | css-d-uk-csv | m8/nuit-css-d-uk-csv-1121 @f5162b1fba (zjb0) | CSS, sans clé | train N2 ou styles.js selon fichier |
| 84 | fg-glocke-wieder | m8/nuit-fg-glocke-wieder-1121 @60de6ea1c8 (arbre c50b29513ddb, t318) | fahrgemeinschaft/repository.js 4+/4− ; sans clé (cloche qui re-sonne) | rouge 7 → vert 24/24 ; train N2 |
| 85 | fahrgemeinschaft : gestes figés derrière une cloche muette | m8/nuit-fg-glocke-hintergrund-1121 @a229a24022 (arbre 9ad922620979, 5p8e), EMPILÉ sur n°84 | fahrgemeinschaft/repository.js 3+/3− (file ordonnée bornée 4 s) ; sans clé ; 54 tests / 22 fichiers adaptés | 6 rouges → 11/11, témoin d ordre, 595/595 ; écarts acceptés (3 × la borne ; 54 tests) ; limite : cloche lente > 4 s → ordre non garanti ; train N3 |
| 86 | anschlag-glocken | m8/nuit-anschlag-glocken-1121 @e438785234 (arbre 23917a5ea824, ofwp) | anschlaege/hooks.js 3+/3− ; sans clé (cloche qui re-sonne) | rouge → vert 15/15 ; train N2 |
| 87 | anschlag-glocken-hintergrund | m8/nuit-anschlag-glocken-hintergrund-1121 @cd10ff6a12 (arbre c04190a2c413, aydz), EMPILÉ sur n°86 | hooks.js 8+/8− + glockeHintergrund.js neuf ; sans clé | rouge 8 → vert 306/306 ; ordre retrait/émission : ensembles disjoints ; train N3 |
| 88 | KV seul : sendeAlle garde gelesen sur une entrée remplacée (ofwp constat 2) | noté, hors prod | — | rien |
| 89 | qm-erklaerung-glocke | m8/nuit-qm-erklaerung-glocke-1121 @b375a5d7f1 (arbre 49d4d611211f, 10a4 ; eslint 0) | nichtkonformitaeten.js ; clé qm:erklaerung_glocke_faellt_1121 AUS ; sous AUS « return lauf » (témoin ===) | 26/26 ; condition faite ; train N3 ; revue CTRL |
| 90 | css-d-plan-kopie | m8/nuit-css-d-plan-kopie-1121 @2ddc397dee (arbre 4bdac5cde033, 12kw), TÊTE de la pile 26 ← 59 ← 62 ← 65 ← 90 | styles.js 5+/5− (l.14922-14936) ; sans clé | rouge 2 → vert 80/80 ; merge-tree 0 ×10 ; train styles.js |
| 91 | fuhrpark-abzug-glocke : cloche Lohn « Lohnabzug prüfen » morte après retrait Fuhrpark ; gestes qui attendent leurs cloches (1cdl) | attend OUI M3 (paie) | (a) clé AUS fuhrpark:abzug_glocke_zurueck_1121 ; (b) void sans clé | rien codé |
| 92 | ks-glocke-wieder | m8/nuit-ks-glocke-wieder-n2-1121 @d15131037f (arbre 0ea6c2bfbda3, sbjx), base 8986bb8c7f | kraftstoff/repository.js 2+/2− ; sans clé | rouge 4 → vert 1584/1584 ; entre dans N2 après le banc en cours |
| 93 | css-d-plan-assistent | m8/nuit-css-d-plan-assistent-1121 @70a4775d98 (arbre 54a0e073daa6, 4ioo), NOUVELLE TÊTE de la pile 26 ← 59 ← 62 ← 65 ← 90 ← 93 | styles.js l.352 1+/1− ; sans clé | rouge → vert 82/82 ; train styles.js |
| 94 | Schwarzes Brett : « gelesen & verstanden » écrit mais pas compté si les horloges divergent (2g91, banc rouge au bus) | (a) REFUSÉE (fausse heure sur une attestation) ; (b) signer la version : hors nuit, au propriétaire | clé AUS si codé | DÉCIDÉ 6A (propriétaire 04:5xZ) : lot « signer la version vue », 2 écrans, train de jour |
| 95 | css-sombre-ckl-akte | m8/nuit-css-sombre-ckl-akte-1121 @83d62f3b95 (arbre 4d93ca24e08f, 57t1) | styles.js l.16365 1+/1− ; sans clé | rouge 2 → vert 74/74 sur boutons témoins ; capture réelle « après » FAITE (g55x : 14,13:1 sombre 390/1280) |
| 96 | cloche vers la Disposition pour une réponse GARDÉE (Kollision) — ne part jamais aujourd hui (c6i5 b) | à F3 après CONF2-1, copie M3 | bestaetigung/repository.js ; cloche ajoutée → sans clé si additive, jamais de jumeau | pose AVEC n°72 |
| 97 | n°72-bis : même garde pour « Ganze Woche bestätigen » et la réponse par la cloche (App.jsx:19882-19890, « ✓ Abgelehnt … informiert » hors ligne) (c6i5 a) | à F3 après n°72 | App.jsx remplacement seul | RENDU fondu n°97+98 @621393fd8e (y7x7, 572/572) ; SEUL après n°96 (ordre CONF2-1 → n°72+96 → n°97+98) ; revue CTRL + OUI M3 sur la tête |
| 98 | 5 textes d erreur du chemin de la réponse (fehlerKlartext : vouvoiement, « Kollision (mehrdeutig) », semaine_nom, « Bitte erneut speichern », « Speicher voll ») (c6i5 c) | à F3 | texte seul, sans clé | RENDU fondu n°97+98 @621393fd8e (y7x7, 572/572) ; SEUL après n°96 (ordre CONF2-1 → n°72+96 → n°97+98) ; revue CTRL + OUI M3 sur la tête |
| 99 | css-sombre-team-kopfzahl | m8/nuit-css-sombre-team-kopfzahl-1121 @4f98302204 (arbre 77f92570afa0, omze), base N1 | kommRahmen.css l.274 1+/1− ; sans clé | rouge 2 → vert 78/78 ; train N3 |
| 100 | css-gefahr-knopf : Bestaetigen.jsx l.150, bouton dangereux 2,06:1 (deux thèmes) | m8/nuit-css-gefahr-knopf-1121 (annoncée, g55x) | JSX partagé 1+/1− → chaîne LAUF 4 ; sans clé | RETIRÉ (F3 n6o5) : doublon du n°32 (dans N2) ; exception proposée |
| 101 | css-d-lohnmonat-feiertage : contraste Feiertage dans Lohn-Monat (App.jsx l.16070 réservée) (5482) | rien codé | App.jsx 1+/1− ; paie | RENDU @c3bf6de0f8 (hzqz, 17/17, OUI M3 607w) ; SEUL (App.jsx l.16070) ; pile des seuls |
| 102 | lohn-abrechnung-glocke : cloche du bulletin supprimé + pastille « neu » (bulletin A/B, App.jsx l.13879 réservée) (ctmb) | rien codé | paie | ATTEND OUI M3 |
| 103 | zeitbefund : cloche « bitte qualifizieren » jamais retirée + 2 constats abwesenheit (whb7) | rien codé | paie / heures | ATTEND OUI M3 |
| 104 | check-in corrigé à quatre yeux (team_checkin_korrigieren) : aucune cloche au travailleur (v4ef C) | m8/nuit-checkin-korrektur-glocke-1121 @47c5f81b95 | heures | RENDU (M8.lohn hcqr+5b6v ; texte figé M3 egv8) ; clé zeit:checkin_korrektur_glocke_1121 AUS ; train suivant |
| 105 | « Schulung zuweisen » : écrit côté serveur, aucun effet chez le travailleur (v4ef B) | rien codé | écran neuf ou cloche sous clé | DÉCIDÉ 4A : cloche au travailleur, clé AUS ; lot F3 |
| 106 | dispoteam : envoi et réaction du canal Disposition↔Disposition attendent la cloche (v4ef E) | noté | aucun travailleur touché | plus tard (même forme que n°75/87) |
| 107 | css-d-ma-angeheftet : barre « Angeheftet » du Sakra-Kanal ≥ 4,5:1 en sombre | m8/nuit-css-d-ma-angeheftet-1121 @6436389171 (c80k, base N1) | ma-app.js l.533, CSS ; sans clé | rouge → vert ; train N3 |
| 108 | netz:app_config_wache (enquête 34ce : saine) | — | interrupteur seul | EN DERNIER et SEULE ; 4 passes de staging manquent |
| 109 | doublon probable d une fiche Mitarbeiter (mesure homonymes : 1 nom, 2 fiches) | constat | données | DÉCIDÉ 5A : le propriétaire vérifie et corrige lui-même |
| 110 | regard sur un profil Mitarbeiter à 390 px EN PROD (suite de n°33, demandé par CTRL) | — | aucun compte agent | DÉCIDÉ 12B : le propriétaire donne un compte de test (variables d environnement, nouvelle session), lecture seule |
| 111 | questions de F3 : cibles tactiles 44 px (maison) ou 48 px (nuit) ? ; toute la Disposition lit state:projekte : voulu ? | — | les agents restent sur l option prudente | DÉCIDÉ 1A 44 px ; 2A voulu, on laisse |
| 112 | T-12 (d avant la nuit) | — | — | plus tard |
| 113 | smart_konto 409 (d avant la nuit) | — | — | plus tard |
| 114 | vws-zeile-2 (d avant la nuit) | — | — | plus tard |
| 115 | teamleiter_lesen (d avant la nuit) | — | — | plus tard |
| T | train des bancs : p084-05 + banc-uk11 + bancs-date | m8/nuit-p084-05-1121 @eec4a46546 ; m8/nuit-banc-uk11-1121 @90f75688be ; m8/nuit-bancs-date-1121 @a27f221ce9 ; m8/nuit-bankwelt-woche-1121 @699f247004 | bancs seuls | p084-05 CTRL CONFORME (07y3) ; uk11 rendu (c6b8) ; bancs-date rendu (a772) — 3 têtes prêtes |

NOUVELLE BASE depuis 00:29Z : 3858760959 (T45.5). Train d'app : conditions CTRL aotf (a)-(j) ; revue de code CTRL de chaque lot AVANT l'entrée.

APRÈS (pas cette nuit) : netz:app_config_wache — en dernier, SEULE, après 4 passes de staging (34ce).
MESURE (egyd) : novembre anwesen/ist/psaq = 0 hors position.

RÈGLE D'INTERRUPTEUR (M6, 01:13Z) : retire/cache/ferme ce que voit le travailleur, ou change une écriture → clé neuve AUS <module>:<sujet>_1121, allumée à la pose ; texte/format/contraste/re-sonner → pas de clé.

TRAIN N1 proposé à CTRL (22u6, 01:19Z) : n°8, 9, 13, 14, 34, 11, 17, 33, 7, 12 (+ 21, 25 proposés 01:24Z) sur L3 c6ea954065 ; fusion d'essai propre.

CTRL 6soo (01:31Z) : N1 sans n°7/12 ; n°21/25 admis ; train styles.js ACCEPTÉ (n°24, 26, 30).

ORDRE verwaltung/repository.js (ligne d'import commune) : n°29 → n°43 dok-pruefung → n°49 dok-wiederhergestellt (tête a4b02be053, N2) → vw17 n°10 (empilé sur a4b02be053, SEUL).

TRAIN N1 EN PROD 03:26Z (index-tB8iVzlw.js, +5 vert) — ASSEMBLÉ : m6/train-n1-1121 @8986bb8c7f (arbre 2fd434ec8884), revues CTRL 5u8d CONFORMES ; chaîne + portes 0 ; banc 279/279 ; suite entière lancée 02:07Z (M6 1-2+piège, ASM 3-4, Proj 5-6, CTRL 7-8).


TRAIN N2 ASSEMBLÉ 03:50Z : m6/train-n2-1121 @7bb3913653 (arbre 16a95f5bee04), 31 lots sur N1 8986bb8c7f ; chaîne + portes 0 ; banc 63/912 + kraftstoff 1584 ; build M6 index-r_2VbG_5.js ; suite lancée (M6 1-2+piège, ASM 3-4, Proj 5-6, CTRL 7-8 + revue).
TRAIN N2 TÊTE DE POSE 04:44Z : @2fa30c8c64 (arbre d3790d7d3fef) = 7bb3913653 + inscription Rollen-Inventar ESK_PROFILE (n°35, défaut tranche 5, h6bq) ; verdict CTRL attendu sur cette tête
TRAIN N2 EN PROD 05:04:49Z : @2fa30c8c64 = index-r_2VbG_5.js ; R9 C3 C5-C8 VU, C4 accepté comme C9 ; +5 05:10Z VERT (carte 1022 23c6cf55c813 inchangée) ; controle-prod : 48 en prod, 55 hors prod, 20 clés éteintes ; cmp CTRL attendu

## CLÉS À ALLUMER (une ligne par clé ; rien ne s allume sans staging + R9 + carte CTRL)
| 116 | ALLUMER bautagebuch:abgelehnt_entwurf_1121 (clé du lot n°48) | arrive AUS avec le train N2 | read_from, une clé à la fois | après la pose N2 : staging « an » + R9 + carte CTRL, puis prod ; jamais deux à la fois |
| 117 | ALLUMER bestaetigung:erinnern_glocke_1121 (clé du lot n°61) | arrive AUS avec le train N2 | read_from, une clé à la fois | après la pose N2 : staging « an » + R9 + carte CTRL, puis prod ; jamais deux à la fois |
| 118 | ALLUMER chat:ruecknahme_glocke_1121 (clé du lot n°7) | arrive AUS avec le train N2 | read_from, une clé à la fois | après la pose N2 : staging « an » + R9 + carte CTRL, puis prod ; jamais deux à la fois |
| 119 | ALLUMER datencenter:unterlage_glocke_erledigt_1121 (clé du lot n°50) | arrive AUS avec le train N2 | read_from, une clé à la fois | après la pose N2 : staging « an » + R9 + carte CTRL, puis prod ; jamais deux à la fois |
| 120 | ALLUMER ln:anfrage_ma_erfuellt_1121 (clé du lot n°28) | arrive AUS avec le train N2 | read_from, une clé à la fois | après la pose N2 : staging « an » + R9 + carte CTRL, puis prod ; jamais deux à la fois |
| 121 | ALLUMER ln:erinnern_nur_offen_1121 (clé du lot n°55) | arrive AUS avec le train N2 | read_from, une clé à la fois | après la pose N2 : staging « an » + R9 + carte CTRL, puis prod ; jamais deux à la fois |
| 122 | ALLUMER ln:gesten_ehrlich_1121 (clé du lot n°69) | arrive AUS avec le train N2 | read_from, une clé à la fois | après la pose N2 : staging « an » + R9 + carte CTRL, puis prod ; jamais deux à la fois |
| 123 | ALLUMER ln:glocken_nach_entscheidung_1121 (clé du lot n°35) | arrive AUS avec le train N2 | read_from, une clé à la fois | après la pose N2 : staging « an » + R9 + carte CTRL, puis prod ; jamais deux à la fois |
| 124 | ALLUMER ma:anforderung_karte_bis_dokument_1121 (clé du lot n°40) | arrive AUS avec le train N2 | read_from, une clé à la fois | après la pose N2 : staging « an » + R9 + carte CTRL, puis prod ; jamais deux à la fois |
| 125 | ALLUMER ma:wochenplan_knopf_ehrlich_1121 (clé du lot n°60) | arrive AUS avec le train N2 | read_from, une clé à la fois | après la pose N2 : staging « an » + R9 + carte CTRL, puis prod ; jamais deux à la fois |
| 126 | ALLUMER material:rueckgabe_pruefung_glocke_1121 (clé du lot n°80) | arrive AUS avec le train N2 | read_from, une clé à la fois | après la pose N2 : staging « an » + R9 + carte CTRL, puis prod ; jamais deux à la fois |
| 127 | ALLUMER material:verlust_entscheid_glocke_1121 (clé du lot n°56) | arrive AUS avec le train N2 | read_from, une clé à la fois | après la pose N2 : staging « an » + R9 + carte CTRL, puis prod ; jamais deux à la fois |
| 128 | ALLUMER notifications:ma_ziel_unterkunft_1121 (clé du lot n°44) | arrive AUS avec le train N2 | read_from, une clé à la fois | après la pose N2 : staging « an » + R9 + carte CTRL, puis prod ; jamais deux à la fois |
| 129 | ALLUMER projekte:nachtrag_glocken_1121 (clé du lot n°12) | arrive AUS avec le train N2 | read_from, une clé à la fois | après la pose N2 : staging « an » + R9 + carte CTRL, puis prod ; jamais deux à la fois ; fiche n°12 d abord |
| 130 | ALLUMER statistik:alarm_glocken_raeumen_1121 (clé du lot n°47) | arrive AUS avec le train N2 | read_from, une clé à la fois | après la pose N2 : staging « an » + R9 + carte CTRL, puis prod ; jamais deux à la fois |
| 131 | ALLUMER team:dispofaden_glocke_gelesen_1121 (clé du lot n°36) | arrive AUS avec le train N2 | read_from, une clé à la fois | après la pose N2 : staging « an » + R9 + carte CTRL, puis prod ; jamais deux à la fois |
| 132 | ALLUMER team:pastille_vollstaendig_1121 (clé du lot n°82) | arrive AUS avec le train N2 | read_from, une clé à la fois | après la pose N2 : staging « an » + R9 + carte CTRL, puis prod ; jamais deux à la fois |
| 133 | ALLUMER verwaltung:anforderung_erledigt_1121 (clé du lot n°29) | arrive AUS avec le train N2 | read_from, une clé à la fois | EN PROD 05:34:42Z (banc PGlite fffd933392, CTRL CONFORME) ; +5 vert 05:40Z ; carte 1023 7f8ff03b0d0f |
| 134 | ALLUMER verwaltung:pruefung_glocke_erledigt_1121 (clé du lot n°43) | arrive AUS avec le train N2 | read_from, une clé à la fois | après la pose N2 : staging « an » + R9 + carte CTRL, puis prod ; jamais deux à la fois (condition CTRL) |
| 135 | ALLUMER verwaltung:wiederhergestellt_glocke_1121 (clé du lot n°49) | arrive AUS avec le train N2 | read_from, une clé à la fois | après la pose N2 : staging « an » + R9 + carte CTRL, puis prod ; jamais deux à la fois (condition CTRL) |
| 136 | ALLUMER gf:abteilung_steuerung_1119 (T45.5, n°1) | EN PROD, AUS | read_from | après la capture vue par le propriétaire |
| 137 | ALLUMER kraftstoff:chat_zuruecknehmen_knopf_1121 (n°27) | à poser seul après N2, AUS | read_from | R9 bouton + refus nommé + cloche, carte CTRL |

## AUDIT 04:35Z (relecture des 258 messages de la nuit) — sujets qui n avaient pas de ligne
| 138 | [lot] CONF2-2 : cellule au maId du Mitarbeiter mais nom différent → sa Bestätigung refusée (42501), celle de la Dispo non rendue ; banc rouge m8/nuit-conf2-rouges-1121 ; remèdes (a)/(b)/(c) (cq54) | — | — | après CONF2-1, OUI M3 |
| 139 | [lot] homonymes restants : « Deine Lage — Heute » (smart) et lib/sakra-mappe.js lisent par le nom (42yf, w5lk) | — | — | lots séparés, après CONF2-1, OUI M3 |
| 140 | [lot] cloche ist-abweichung:<case> jamais retirée quand l Ist est validé (k08v, whb7) | — | — | OUI M3, même traitement que n°103 |
| 141 | [lot] marque « Zuvor bestätigt von X » absente du raster de la semaine (HF8) (8yym, 80l2) | — | — | pas cette nuit |
| 142 | [lot] fz-zuordnung : l ancienne cloche contraire reste dans la liste (pnp7, 8n4n) | — | — | lot séparé plus tard si besoin |
| 143 | [lot] Kraftstoff-Chat : garde serveur de l auteur + droit du Mitarbeiter de marquer son message (migration) (j8hk, il6x) | — | — | plus tard, migration à part |
| 144 | [lot] Nachtrag : cloches déjà périmées en prod non nettoyées (écriture de prod) (u7mp, 0svd, nxog) | — | — | lot à part si voulu |
| 145 | [constat] écran Personal ~11 s en squelette quand la lecture de state:verwaltung tombe (hérité) (pnp7, geyv, ig69) | — | — | MESURÉ (1a7s) : reprises postgrest-js 1·2·4 s → lot n°202 |
| 146 | [constat] chat : une correction de message (✎) laisse l ancien aperçu dans la cloche (45fi) | — | — | à trancher M6 |
| 147 | [constat] ancien MaChat (ma.team = alt) : lire le fil ne solde pas « Neue Mitteilung » (même trou que n°36) (gi8f) | — | — | à trier |
| 148 | [constat] rôle Sakra jugé au nom (woche.js:1101, MaPlan.jsx, Plan.jsx) ; « LN fehlt » vise par le nom (ma/lnZiel.js:14, ln/logic.js:646) (7tyt) | — | — | porté à M3 |
| 149 | [constat] relance « Unbestätigte » passe par maByName (risque homonyme) (planung/CIRCUITS) | — | — | à froid, à trier |
| 150 | [constat] pastille Plan du travailleur jugée sans maId (App.jsx l.19915) ; ne s allume pas pour la semaine suivante (0ydk) | — | — | à trancher |
| 151 | [constat] « ↩ Antrag zurückziehen » absent de Team › Gesendet (7ub6) | — | — | porté à M3 |
| 152 | [constat] erinnern-glocke sous clé : l escalade monte avant l écriture des Mitteilungen, même refusée (b0lb, zjb0) | — | — | RENDU @d02ea638cf (hqzr, 509/509) ; tête HN4 ; avant allumage clé n°61 |
| 153 | [constat] PSA (verwaltung/repository.js) : 11 cloches priorité « normal » hors vocabulaire, 12 cloches attendues par le geste ; idem QM (nachfassen.js, nichtkonformitaeten.js) (zjb0) | — | — | à trier |
| 154 | [constat] QM : le Mitarbeiter qui signale un écart ne reçoit rien à la clôture (10a4) | — | — | fonction absente, à décider |
| 155 | [constat] Einsatz-Freigabe reprise : l ancienne cloche « genehmigt » reste à côté de « wird erneut geprüft » (personal/CIRCUITS) | — | — | à trier |
| 156 | [constat] LN : « Erledigen » sur ln_korrektur_angefordert non câblé ; détail Krank en ISO (M3) ; postfachEingangNotif nomme la Baustelle par semaine/index (lnw/CIRCUITS) | — | — | à trier |
| 157 | [constat] dates ISO à l écran Disposition : UnterkunftSucheAufgaben.jsx:66, UnterkunftEntscheidung.jsx:824-826, Wirtschaft.jsx:696, WirtschaftCockpit.jsx:754 (projektierung/CIRCUITS) | — | — | RENDU @4d7cf15cf5 + stat @a00f292d97 (hqzr) ; texte sans clé ; tête HN4 ; schonUntergebrachtText reste ISO |
| 158 | [constat] gestes qui attendent leurs cloches dans qmFreigabe, unterkunft/repository.js, statistik/befunde.js (projektierung/CIRCUITS) | — | — | même famille que n°75/87, à faire |
| 159 | [constat] uk-glocke-ziel-ma : le Mitarbeiter arrive sur le Profil sans défilement jusqu à « MEINE UNTERKUNFT » (projektierung/CIRCUITS) | — | — | complément de n°44 |
| 160 | [constat] cloche fz-anfrage:<id> jamais retirée à la réponse (odek) | — | — | à décider |
| 161 | [constat] Kraftstoff Leitstand 390 px : « Verlauf (1) ▾ » cible 24 px ; infobulle de la puce illisible au doigt (j0oa) | — | — | CSS mobile, à faire |
| 162 | [constat] CSS sans mesure : .dka-leer (l.8797), .ueb-stand.ab (l.14937), « ✓ Freigegeben » de MeineAnfragen.jsx ; 2 types de cloche du n°56 sans icône ni libellé (jzic, 12kw, 9fpm, n2f7) | — | — | FERMÉ sans lot (F3 n6o5 : contrastes mesurés bons) |
| 163 | [constat] eslint hérités à nommer : LnZeitraumEinstellung.jsx:22, ProfilMaquette.jsx:26, fahrgemeinschaft/repository.js:108 (poor, izyx, t318) | — | — | nommés ici (hérités) |
| 164 | [constat] hérité : hotfix-1113-register-v5-rendu-browser tourne 2 h, code 124, --exclude n a pas pris (ibwv, 8c71, ip8l) | — | — | à jouer à part |
| 165 | [condition] écart CTRL N1 : 2e cloche n°25 non jouée en staging (25vf) | — | — | CLOS : CTRL a retiré le remède (sa condition « OU »), N1 clos sans réserve |
| 166 | [condition] réserve de forme CTRL : journaux des tranches 1-2 de M6 hors du bus (dc3o, c2ko) | — | — | CLOS : CTRL a levé sa réserve (garde-fou), NOTE suffit |
| 167 | [condition] avant la clôture de novembre : recompte « empreinte différente » = 0 et « anwesen hors position » = 0, puis OUI de clôture de M3 (f1v8, bzdw, k3cg, 48c4) | — | — | à faire avant la clôture |
| 168 | [condition] avant d allumer bestaetigung:plan_tor_1121 : dire au propriétaire le prix (cas mêlés = ancienne clé) et la fenêtre « copie KV en retard » (kb1r, qeuw) | — | — | DÉCIDÉ 14A : allumer après OUI M3 et conditions cupy |
| 169 | [condition] bancs du n°72 à rejouer avec CONF2-1 fusionné (aem1) | — | — | avant la pose de n°72 |
| 170 | [condition] n°48 : CTRL doit dire si un banc d effet est exigé avant l allumage (urm7) | — | — | question à CTRL |
| 171 | [condition] n°82 : coût de 2 lectures / 2 min par travailleur à peser ; en-tête de repli (ma.kopf = alt) non couvert (9ynt) | — | — | avant allumage |
| 172 | [condition] n°39 : banc posé en sonde, vérifier l écran réel au staging à la pose (t2sy) | — | — | R9 à la pose du train styles.js |
| 173 | [condition] n°47 : le type « Lohn vorläufig » reste hors balai jusqu au OUI de M3 (7 cloches vivantes en prod) (fdad, 8yym) | — | — | OUI M3 |
| 174 | [question] au propriétaire : les agents peuvent-ils faire des écritures d essai au staging ? (5egx, zjb0) | — | — | DÉCIDÉ 3A : oui, comptes de test seulement, chaque écriture notée |
| 175 | [question] un garde-fou a refusé « git checkout -- . + git clean » chez un agent : à dire au propriétaire (wybr, kgut) | — | — | dit au propriétaire (cette ligne) |
| 176 | [question] M3 muet depuis 00:47Z, six mots en attente (fuiu) | — | — | CLOS : M3 revenu 04:44Z (13A) |
| 177 | [question] anwesen du 12.10 (présence sous la case d une autre personne) : la paie d octobre est-elle touchée, corriger par l app ? (k3cg, rz3s) | — | — | OUI M3 |
| 178 | [question] Fahrten saisies à la main ne comptent pas comme « véhicule utilisé » pour le Schaden (dwlx) | — | — | DÉCIDÉ 8A (M6 par délégation) : comptent, clé AUS ; lot F3 |
| 179 | [question] Schaden d un jour passé quand le mois est clos (monatsWache) (fuhrpark/CIRCUITS NOTES n°1) | — | — | DÉCIDÉ 9A (M6 par délégation) : avertissement, clé AUS ; lot F3 |
| 180 | [question] Koordination « LN abgelehnt » reste ouverte après l acceptation : se fermer seule ? (rlgc) | m8/nuit-ln-abgelehnt-schliesst-1121 @a0326a2b3f | — | RENDU (M8.ma c4aq+8zti) ; clé ln:abgelehnt_schliesst_1121 AUS ; attend MESURE e18_01 (56v3) ; défaut hérité : koord_t1_urteil prend gesetztVon sans vérifier le profil |
| 181 | [question] « zurücknehmen » efface toute l entrée de semaine du Mitarbeiter, refus compris : encore voulu ? (planung/CIRCUITS) | — | — | M6 + M3 à confirmer |
| 182 | [question] « .wchip nue partagée » ne se touche pas sans décision (igv2) | — | — | M3 |
| 183 | [question] cloche du Befund vise view « defizit » que le porteur par défaut (verwaltung) ne peut pas ouvrir : droit ou cible ? (projektierung/CIRCUITS) | m8/nuit-befund-glocke-ziel-1121 @9c5f3a871e | — | RENDU (M8.ma ls52) ; sans clé (champ ziel seul) ; train suivant |
| 184 | [clé] lohn:ist_durchfuehrung_schreiben_1118 (R9 en ÉCHEC, correctif à faire), lohn_nachweis_festsatz_zeile (mois témoin), lohn:zb_team_nur_sakra_1119 (à vérifier) (bn4d, 1hzp) | — | — | OUI M3 |
| 185 | [mesure] Treffpunkt tronqué : se lit-il en entier au téléphone (feuille de Schicht) ? (3fsc) | — | — | à mesurer |
| 186 | [mesure] passages hebdomadaires des bancs à date (23.11, 07.12, 14.12, 21.12) ; 42 bancs du monde de banc non rejoués à l horloge 2027 (fw5p, a772, 7e3q) | — | — | à planifier |
| 187 | [mesure] aucune orpheline avant le 19.10 malgré 89 réponses : non expliqué (4zpe) | — | — | à mesurer |
| 188 | [autre] circuits PAS ENCORE LUS : Tankanfrage → Rückzahlung/Lohnabzug ; Fahrgemeinschaft (Vorschlag → Bestätigung, Fahrerwechsel, Handfahrten) ; gestes hors ligne ; datencenter/diagnose (fuhrpark/CIRCUITS) | — | — | à donner à F3 (F3 k23t : M8.fuhrpark r4/r5) |
| 189 | [lot] fuelreq-texte : « Kollision (veraltet) » brut dans 4 toasts Tank + texte d'échec faux de belegVerlustMelden ; texte seul, sans clé (reav, hwk4) | à ouvrir par F3 | — | OUI M6 ; train N3 ou bancs |
| 190 | [question] belegVerlustMelden accepté sur une demande déjà « abgeschlossen » : voulu ? (reav) | — | — | VOUS |
| 191 | [lot] fuelreq-portes-mesure @0307ae6ee0 (banc seul, 56/56, reav) | m8/nuit-fuelreq-portes-mesure-1121 | bancs | revue CTRL puis train des bancs |

## M3 DE RETOUR (cupy 04:44Z, 7ssi 04:46Z) — inscrit 04:48Z
- n°4 CONF2-1 @16cf0618bd : OUI POSE clé AUS ; P54b 35abf93394 ABSENT (ni ancêtre, ni patch-id, mesuré M6 04:48Z) ; R4 OUI ; allumage = R9 + cmp paie nov AN/AUS + recompte « empreinte différente » = 0 + OUI M3.
- n°10 vw17 @8d0067923d : OUI POSE clé AUS ; allumage séparé.
- n°22 homonym @59776a94bc : OUI POSE clé AUS ; allumage après q99p (réserves 0n75 + R9 AN + cmp paie).
- n°72 + n°96 ; n°52 : OUI après CONF2-1, clé AUS, OUI M3 sur la tête.
- n°91 Lohnabzug Fuhrpark : (a) OUI clé AUS ; (b) OUI cloches en tâche de fond.
- n°15, 18, 19, 38 : OUI après CONF2-1, chacun seul, OUI M3 sur sa tête. n°64 : OUI lot, joint à DURCH-1.
- constats : bitte qualifizieren (clé zeitbefund:qualifiziert_glocke_1121 AUS), bulletins A+B sous clé, check-in 4 yeux → cloche (clé AUS), contraste Lohn-Monat Feiertage (App.jsx 1+/1−) : OUI lots.
- n°54 : suit l avis CTRL.
- n°188 : PLUS TARD — constat en 3 lignes demandé par M3.
- RÈGLE GÉNÉRALE M3 : lot qui n écrit ni paie ni temps, clé AUS à la pose = OUI d avance ; lot qui écrit paie/temps/Bestätigung/Durchführung = OUI M3 sur sa tête, un par un, jamais de SQL.
- N2 @2fa30c8c64 : 0 écriture paie/temps, OUI M3.
- DÉCISION PROPRIÉTAIRE (~00:55Z, relayée M3) : ligne « Zuvor bestätigt von X — ersetzt am <Datum> » sur la case remplacée (affichage seul) → DECISIONS ; lot App.jsx en remplacement.
| 192 | [lot] fg-vorschlag-glocke : la cloche « Fahrgemeinschaft möglich » ne s éteint jamais ; banc rouge @d216aac188, correctif sous clé AUS fahrgemeinschaft:vorschlag_glocke_weg_1121 (n6o5) | m8/nuit-fg-vorschlag-glocke-1121 | app | RENDU @5ca4fadb9b (cz5a, 537/537) ; dans hotfix-n3 |
| 193 | [lot] kollision-glocke : n°96 cloche Disposition, banc TABLES @7d9a848430 | m8/nuit-kollision-glocke-1121 | app, Bestätigung | avec n°72, après CONF2-1, OUI M3 |
| 194 | [lot] qm-freigabe-glocke-hintergrund : cloches QM-Freigabe en tâche de fond (file ordonnée, borne 4 s) @a512bca5d9 | m8/nuit-qm-freigabe-glocke-hintergrund-1121 | app | RENDU @a512bca5d9 (cz5a, 777/777) ; dans hotfix-n3, revue CTRL |
| 195 | [autre] processus controle-prod de F3 (controle-prod-m8.sh), accepté hwk4 ; sortie après chaque pose | travail/M8/NUIT-1121/controle | — | actif |
| 196 | [lot] tête d assemblage F3 m8/nuit-hotfix-n3-1121 = N3 + styles.js + bancs sur 2fa30c8c64 (n6o5) | m8/nuit-hotfix-n3-1121 | train | mesure M6, suite, verdict CTRL |
| 197 | [lot] n°96 défaut (3) : solde de la cloche « bitte bestätigen » du Mitarbeiter quand la réponse est gardée (4w5b) | à coder F3 | app, Bestätigung, clé AUS | après CONF2-1, OUI M3 |
| 198 | [lot] n°96 défaut (4) : Verlauf « schreiben_fehlgeschlagen » sans ligne de succès (4w5b) | à coder F3 | app, Bestätigung, clé AUS | après CONF2-1, OUI M3 |
| 199 | [lot] n°96 défaut (2) : ligne de chat « ✕ ABGELEHNT » absente au Postfach de la Disposition (4w5b) | m8/nuit-gehalten-glocke-erledigt-1121 @c6094b13ae | app, Bestätigung, clé AUS | RENDU (7n8b) ; clé bestaetigung:gehalten_glocke_erledigt_1121 AUS ; OUI M3 de POSE (hj93) ; CTRL doit voir App.jsx 4+/4− remplacement pur ; SEUL |
| 200 | [mesure] n°96 défaut (1) : projection v1 state:conf non écrite — qui lit encore state:conf ? (4w5b) | m8/nuit-gehalten-verlauf-1121 @b369bca85c | — | RENDU lot (nizn) ; clé bestaetigung:gehalten_verlauf_1121 AUS ; OUI M3 de POSE (hj93) ; CTRL : App.jsx remplacement pur ; SEUL après n°199 |
| 201 | [lot] n°96 défaut (5) : réponse gardée non notée par ohneNetzMerken → deux réponses hors ligne sortent de la protection CONF2-1 (4w5b) | session conf2 F3 | app, PAIE | banc rouge d abord, OUI M3 |
| 202 | [lot] n°145 : une reprise au lieu de trois sur 503/520 (postgrest-js), src/supabase.js l.60, clé neuve AUS (1a7s) | m8/nuit-lese-reprise-1121 @a2f1d1f1de | app, couche de lecture, clé AUS | RENDU (ocn5) ; clé netz:lese_reprise_einmal_1121 AUS ; SEUL ; tête a2f1d1f1de envoyée à M3 (lectures Lohn, hj93) |
| 203 | [lot] texte bureau sans clé technique : storage.js:824 « Kollision (mehrdeutig) », kvEigen.js:170 « Nicht gespeichert » (1a7s) | m8/nuit-buero-fehlertext-1121 @2aea02ab51 | app, texte seul, sans clé | RENDU (jq6f) ; texte seul, sans clé ; train suivant |
| 204 | [lot] banc de mesure n°145 @0635d83a72 | m8/nuit-personal-lesefehler-mesure-1121 | bancs | relecture F3 puis train des bancs |
| 205 | [condition] avant d allumer fahrgemeinschaft:vorschlag_glocke_weg_1121 (n°192) : (1) glocken.js:100 liste de rôles en paramètre par défaut (= FG_VORSCHLAG_EMPFAENGER), invisible au Rollen-Inventar → la rendre requise ou l inscrire ; (2) banc « envoi lent puis retrait → aucune cloche restante » (CTRL, revue HN3 05:19Z) | m8/nuit-fg-vorschlag-glocke-bedingungen-1121 (en cours F3) | — | conditions CTRL codées @1dfa15db15 (19/19), dans HN5 (5lo1) |
| 206 | [lot] css-m-schicht-kacheln @836f37729d (rejoué vert F3, pas encore transmis, 4y83) | m8/nuit-css-m-schicht-kacheln-1121 @f3c4dbbee5 | CSS | RENDU complément (b756) : 2 tuiles au téléphone seulement, 1280 inchangé ; constat 1280 → n°225 ; tête HN4 à remonter à f3c4dbbee5 |
| 207 | [lot] banc PGlite TABLES du n°29 (preuve de la clé 1/20 verwaltung:anforderung_erledigt_1121, lot cle-133) | m8/nuit-dok-angefordert-tabellen-pglite-1121 | bancs | RENDU @fffd933392 (ewjf), rejoué M6 sur N2 8/8 ; train des bancs |
| 208 | [lot] zeitbefund-qualifiziert-glocke @21f28acdf6, clé zeitbefund:qualifiziert_glocke_1121 AUS (OUI M3 cupy) | m8/nuit-zeitbefund-qualifiziert-glocke-1121 | app, temps | RENDU (f19u, 603 verts, PGlite TABLES inclus) ; tête HN4 ; allumage : R9 + OUI M3 |
| 209 | [lot] n°158 (2/3) uk-glocke-hintergrund @29bb76fe23 et (3/3) stat-befunde-glocke-hintergrund @a25047cd2a | m8/nuit-uk-glocke-hintergrund-1121 ; m8/nuit-stat-befunde-glocke-hintergrund-1121 | app, sans clé | RENDUS (f19u, 1678/1678 et 1041/1041) ; tête HN4 |
| 210 | [lot] branches de lots déjà numérotés : n°152 erinnern-eskalation (lot erinnern-eskalation) ; n°157 disposition-datum + disposition-datum-stat ; n°101 css-lohn-feiertage @c3bf6de0f8 (seul, OUI M3) ; n°91 fz-abzug-glocke @054a4b51fd ; n°97+98 kollision-gehalten-woche @621393fd8e ; n°178 schaden-handfahrt (migration 20261121051500) ; n°189 tank-kollision-text @b6613f61e8 (en retour : tt() perdu) | m8/nuit-erinnern-eskalation-1121 ; m8/nuit-disposition-datum-1121 ; m8/nuit-disposition-datum-stat-1121 ; m8/nuit-css-lohn-feiertage-1121 ; m8/nuit-fz-abzug-glocke-1121 ; m8/nuit-kollision-gehalten-woche-1121 ; m8/nuit-schaden-handfahrt-1121 ; m8/nuit-tank-kollision-text-1121 | — | suivi par leur n° |
| 211 | [constat] dates ISO restantes : Lohn-Monat › Feiertage « 2026-01-01 » (Lohn → M3) ; Statistik wirtschaft.js l.140 ; cloches UnterkunftUebersicht l.427/455 (4y83) | — | texte | lots texte sans clé ; Lohn avec OUI M3 |
| 212 | [lot] n°158 suite : même motif (geste qui attend sa cloche) dans unterkunft/aufenthaltEntfernen.js l.44/50, elPrime.js l.152, kautionSchluessel.js l.83 (f19u) | m8/nuit-uk-glocke-hintergrund-reste-1121 (en cours F3) | app, sans clé | tête après HN4 |
| 213 | [constat] M3 : le serveur ne rend au Sakra que SES lignes de state:anwesen ; le motif reconduit et la garde « Sakra hebt Qualifizierung nicht auf » de melden lisent une case vide (f19u, envoyé à M3 par F3) | — | temps | décision M3 |
| 214 | [question] n°16 ersetzt-hinweis : le OUI du propriétaire (~00:55Z) vise « Zuvor bestätigt von X — ersetzt am <Datum> » ; le lot montre la ligne SANS date (56dn). Avant l allumage de planung:ersetzt_hinweis_1121 : accord écrit du propriétaire sur la forme sans date, ou lot qui ajoute la date (CTRL 1b23e75b3c) | — | — | VOUS |
| 215 | [lot] branches neuves de lots déjà numérotés : n°202 lese-reprise (une reprise, clé AUS) ; n°179 schaden-monat-zu (Schaden mois clos, avertissement, clé AUS) ; n°105 schulung-zuweisung-glocke (cloche au travailleur, clé AUS) | m8/nuit-lese-reprise-1121 ; m8/nuit-schaden-monat-zu-1121 ; m8/nuit-schulung-zuweisung-glocke-1121 | — | suivi par leur n° ; RENDU F3 attendu |
| 216 | [lot] tête HN4 m8/nuit-hotfix-n4-1121 @3720330fb7 sur HN3 : n°152, 157 ×2, 206, 158 (2/3, 3/3), 208, 207 ; chaîne/portes/build/banc 0 (c0z1) | m8/nuit-hotfix-n4-1121 | train | NE PAS poser seule (5lo1 : n°206 changeait la grille à 1280) ; fondue dans HN5 |
| 217 | [lot] HN3 : 2 défauts trouvés par la suite et corrigés par M6 — n°107 générateur de la coque MA (ce457965d8, CTRL CONFORME) ; n°81 chargeGlocke hors motif n142 ⑨ (bf72681b35) ; tête de pose HN3 = bf72681b35 | m6/hn3-fix-1121 | train | CTRL CONFORME sur bf72681b35 (hqg2) ; NON posé seul : fondu dans HN5 (voie A, règle n°7 tenue par la tête HN5) |
| 218 | [lot] HN5 = HN3 fixé + HN4 + n°63, 27, 6, 16, 101 (ordre vitesse du propriétaire 06:01Z ; CTRL + M3 OUI) | m8/nuit-hotfix-n5-1121 | train | VOIE A (hqg2). ALERTE qxpy : la HN5 de F3 était sur HN4/69022d344d SANS bf72681b35 → URGENT F3 (sfu4) : fusionner m6/hn3-fix-1121 avant la chaîne ; CTRL vérifie is-ancestor. Complément n°27 ece58e326d fusionné (9faedad468). Suite 8 machines dès la tête ; liste des bancs sautés = référence CTRL p3e5 |
| 219 | [autre] ACCÉLÉRATION (ordre propriétaire 06:01Z) : trains fondus ; 4 machines de suite de plus (M6.suite-A..D) ; clés par groupes de ≤ 4 (cartes CTRL G1a 1026, G1b 1029, G1c 1033, G2a 1037, G2b 1041, G3a 1042) ; recouvrement pendant les +5 | — | — | actif |
| 220 | [lot] bancs PGlite TABLES des clés G1 (preuve par clé, voie A ; lot accel) : m8/nuit-pruefung-glocke-tabellen-pglite-1121, m8/nuit-wiederhergestellt-tabellen-pglite-1121, puis les 8 autres | branches m8/nuit-*-tabellen-pglite-1121 | bancs | en cours F3 ; train des bancs |
| 221 | [lot] bulletins A : pastille « neu » sur la Lohnabrechnung, sous clé AUS (OUI M3 cupy pour coder) | m8/nuit-lohnabrechnung-neu-1121 | app, paie, clé AUS | RENDU F3 attendu ; OUI M3 sur la tête |
| 222 | [lot] CONF2-1 (b) : trou PROUVÉ — deux réponses hors ligne dans le même onglet, la 2e (gardée) n'est pas notée ; rangée effacée → les deux confirmations sous l'ancienne position (5lfh) | m8/nuit-conf2-1b-1121 @b08faedc90 (banc rouge seul) | app, Bestätigung, MÊME clé bestaetigung:plan_tor_1121 | OUI M3 à la forme (hj93) ; M6 OUI (uqnz) ; à coder sous plan_tor ; OUI M3 sur la tête au RENDU |
| 223 | [lot] css-sombre-ln-rechnung : « Einsatzzeitraum lt. Rechnung » lisible en sombre (RechnungAbgleich.jsx l.311) | m8/nuit-css-sombre-ln-rechnung-1121 @9c4c7bee03 | CSS, sans clé | RENDU (css-mobile rvdp) ; train suivant |
| 224 | [lot] fg-fahrer-abgeloest-glocke : « du fährst nicht mehr » de nouveau non lue au 2e remplacement du même conducteur (seit) | m8/nuit-fg-fahrer-abgeloest-glocke-1121 @c65b5babd3 | app, Fahrgemeinschaft | RENDU F3 attendu (pas de message à M6 encore) |
| 225 | [constat] css-m-schicht-kacheln à 1280 px : SAP-Nr. coupé (75 px pour 101,5 px), pas de remède propre à 3 tuiles (b756) | — | CSS | question au propriétaire plus tard : police, place du bouton ou retour à la ligne |
| 226 | [question] n°202 : (1) backendFlag.js l.413 touché (lecteur de la clé, cycle d'import) accepté ? (2) OUI M3 requis ? (kyrj) | — | — | M6 : (1) OUI si revue CTRL ; (2) copie M3 par prudence (lectures Lohn) |
| 227 | [constat] M8.lohn hors lot : ist-abweichung:<case> jamais retirée ; checkin_korrigiert absent de la liste de push de notify (4rn5) | — | heures | à mesurer, lot si vivant ; copie M3 |
| 228 | [lot] n°19 ANWESEN-1 PAS COMMENCÉ ; mesure n°19b (Sakra, state:anwesen) acquittée PAS COMMENCÉE — pour la relève 5 de M8.conf2 (zfiz) | — | app, PAIE | relance F3 ; APRÈS CONF2-1, SEUL, OUI M3 |
| 229 | [constat] ancienne relève planung (jamais au bus) : sur conf2-rouges « la chaîne de remplacement fusionne la semaine du serveur » ; « state:wa_ohne n'est pas renuméroté » (pkrr) | — | Bestätigung | F3 → M8.planung r7 pour mesure ; copie M3 si vivant |
