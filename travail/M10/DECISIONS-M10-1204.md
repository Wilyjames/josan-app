# Décisions M10 (délégation de la propriétaire, 04.12 ~15:45Z : « toutes les questions tu tranches selon ton Vorschlag pour l'intérêt supérieur du concept »)
Cadre inchangé : §1 du PROMPT (paie intouchée, argent ≤ 1, AUS = hier à l'octet, rien posé sans GO M3). Tout comportement neuf arrive sous clé AUS. M3 peut s'y opposer au GO ; les faits de prod restent à M3.

## T1 fin d'étape
1. Les deux : le « melden » décidé ferme l'étape (A5, 200400) ET greffe 200430 (geste « Erledigt » du porteur + 21 conditions de fin, catalogue = KATALOG de katalog.js), après T2. Bouton « Erledigt » dans « Meine Ablauf-Schritte » (MeineAblaufSchritte), là où sont les étapes ouvertes.
2. Sous netz:schritt_ende_1204 AN, plus de relais vers une étape inexistante après la dernière ; AUS = hier.
3. Fin calculée lisible 30 jours : accepté.
## T8 Steuerung eines Schritts
4. Reihenfolge réservée aux pas « frei » : oui (sécurité).
5. Banc Chromium 390/1280 + mesure CPU ×4 exigés avant allumage : oui.
6. Endbedingung : liste fermée = les 21 conditions du catalogue T1, pas de texte libre.
## Offenbach (C1)
7. C1-D1 : un LN freigegeben crée une ligne d'Abruf PROPOSÉE dans le Los (quantités par position, idempotent) ; la Leitung la confirme d'un clic (argent : proposition seulement). Clé AUS.
8. C1-D2 : oui, le serveur refuse l'envoi d'un LN Büro sans signature bureau (même règle que l'écran). Clé AUS.
9. État prod schreib_zeile.plan_week / dokumente:blob : fait de prod → M3.
## B4 Personal / Rechte
10. Urlaubsanspruch ↔ compte de congés et Jahreswechsel : traités comme paie (« tout ce qui va au Lohn reste au Lohn ») → non touchés par M10, transmis à M3.
11. Cloche « Nicht planbar — Nachweis fehlt » retirée dès que le Nachweis manquant est déposé ET contrôlé : oui, clé AUS.
12. Profil qui écrit les Dokumenttypen sans lire le médical : B4 le cherche en lecture dans roles.js ; s'il n'existe pas, le défaut tombe.
## T7 Funktion einstellen
13. Le moteur respectera la Höchstlast (seulement en freinant, jamais en ajoutant) : lot « T7-bis » APRÈS l'intégration 5, sur le dernier corps du moteur, clé AUS.
14. kapazitaet branché dans mehrKomplett / ausfallKomplett / ereignisKomplett : oui, par A1 à l'intégration (AUS inchangé, md5).
15. Absences réelles / « Kann nicht » / comptes inactifs : NON lus (données de personnes, minimisation) ; la simulation reste déclarée comme telle.
## T17 responsable d'escalade
16. Numéro de remplacement proposé : 20261204201320 (minute 13 ; libre sur origin ; après T15 201300). À confirmer par M3 au GO (règle : numéro attribué par M3).
17. Liste blanche non rejugée à la lecture par le moteur : accepté, à condition qu'Übernehmen la rejuge à l'écriture (c'est le cas).
18. audit_probe → qm seulement si audit_probe est « frei » : oui.
## T11
19. Amendement de NetzCockpit.jsx l.355 (`… && laufendAn && !pauseFragtAn()`) : oui, par A1, avant l'allumage de netz:pause_fragt_1204.
## T6b canal + heures calmes (passation A14)
20. still / digest ne valent PAS pour les escalades vers Leitung / GF : elles sonnent toujours.
21. Sammelmeldung à 7 h (Berlin) par défaut, réglable.
22. Heures calmes : le geste entier attend la fin de la fenêtre : accepté. Jours calmes (week-end) : réglage optionnel, éteint par défaut.
23. Un geste silencieux ou en digest consomme sa place dans les plafonds : accepté (les plafonds restent des plafonds).
24. Jumeau de T6b en rejeu dédié hors reglerSimulation / verlauf : écart accepté, à déclarer dans la fiche.
## Relecture (A15) et autres
25. kunde : libéré (T0-bis sur place dans 200000, arbitrage M3 condition 2).
26. T2 lit state:antraege en lecture seule pour n'en rendre que la sorte : accepté pour cette pose ; miroir antraege_kv_eintraege plus tard.
27. Mindestbestand sous AN : destinataire d'aujourd'hui gardé.
28. stufe_setzen : refuser dès la saisie (22023) un niveau > 1 pour l'argent.
29. T16 : la garde Lohn s'étend aux Vertretungen : oui. Classes cibles de la U-liste : celles du concept, sinon ≤ 1.
30. T14 faux positifs (material_verlust#5, neueinstellung#1/#3) : restent à 1 (prudence paie).

## C4 Tracker & Lose (m10/c-tracker-lose-1204 @ad5aaa9a33 ; rapport C/tracker-lose.md)
31. D1 : comme pt 7 — à la Freigabe, ligne d'Abruf PROPOSÉE dans le Los, confirmée d'un clic par la Leitung. Lien lignes LN → positions : table de correspondance par projet (Tätigkeit du gabarit LN → position du LV), posée une fois par la Leitung ; sans correspondance, la proposition reste « à affecter ». Clé AUS.
32. Structure : 4 projets à 1 Los gardés (aucune donnée restructurée) ; une vue d'ensemble « Offenbach » sur les 4 viendra plus tard, en lecture.
33. Une ligne LN du Tracker = un LN (un poste) ; une même facture peut couvrir plusieurs LN sans passer en « ⚠ Doppelt » (seul un même LN-Nr. deux fois est un doublon). Clé AUS.
34. Budget commandé : quand il est saisi, il devient la référence des alarmes du Los (sinon LV netto) ; AUS = hier. Règle D3a en conséquence.
35. Factures Offenbach : par state:rechnreg, bestätigt avec date (processus existant). La case « Nachtrag-Modell » : cochée par la Leitung seule.
36. D2–D6 sont dans les fichiers de M11 : C5 prépare des corrections minimales sur sa branche, vérifiées par git merge-tree contre M11, listées pour l'arbitrage de M3 au GO (règle POSE-DEUX-COMPTES §4).
37. Saisie des Bestell-Nr. 010–012 et des budgets : donnée de prod → M3 / Leitung.

## T12 fusion modèle ↔ chaîne (A11, m10/a-t12-1204 @fc01fd03f8 ; rapport A/t12.md §8)
38. Cloche de départ et départ de la chaîne = un seul fait (principe « une seule sonnerie »).
39. serverKetten passé à fusionBauen quand T2 est AN : oui, par A1 à l'intégration.
40. Lot « T12-bis » APRÈS l'intégration 5, clé AUS : état d'une étape de chaîne = fait serveur (schritt_ende pour les 11 étapes fusionnées) ; l'étape du dossier se ferme quand l'étape de chaîne se termine ; geste Leitung « als erledigt eintragen », versionné et annulable.
41. Libellés décidés et lisibles pour les chaînes (ex. « TÜV-Erneuerung »), liste dans la fiche : dans T12-bis.
42. Chaîne abwesenheit partie d'une Glocke affichée « läuft ohne Kette » : acceptable pour cette pose.

## G1-bis (A2, m10/a-g1bis-1204 @0a43c1f225 ; rapport A/g1bis.md)
43. Banc ③ (mesure, CPU ×4) : la norme est le passage SEUL sur la machine (banc.sh --seul) — le ralenti CPU ×4 simule l'appareil lent de l'utilisateur, la contention d'autres bancs n'est pas une situation réelle. Vert en --seul UTC+Berlin = exigence remplie (condition 6 de M3), borne 50 ms intacte. M3 peut exiger plus au GO.
44. Greffe historie/summieren/vorbereitenFeinSchritte (reglerSimulation*.js, exclusivité A13) : faite par A1 à l'intégration en un commit si le merge-tree est propre, sinon lot ultérieur ; source f20ec4792b conservée sur origin.

## T6a seuils de signal (A7, m10/a-t6a-1204 @6efe659f62 ; rapport A/t6a.md)
45. Branchement des gardiens TÜV / Führerschein sur netz_signal_regler_tage / _prio : par A1 dans l'intégration 5, sur les DERNIERS corps (ceux de T4+T5), lignes « -- lot T6a », lus seulement sous zwilling:signal_regler_1204 AN (AUS = hier à l'octet), banc gleichlauf ⑦ rejoué.
46. Beleg : reste verrouillé (argent, module Kraftstoff de M9/M13).
47. Retour de matériel : lecture serveur de state:material dans un lot ultérieur (T6a-bis), pas maintenant.
48. Führerschein lu par le juge existant _fz_fs_karte, nombres de jours seulement : accepté.

## Intégration (A1, m10/a-integration-5-1204 @98020ad431, pas encore verte ; rapport A/integration-4.md §9–10)
49. Pose en deux étapes : (a) intégration 5 = son contenu ACTUEL (G2, T2, T4+T5, T9, T10, T0+200010, T13, 201900, T11, T1) rendue verte UTC+Berlin → demande de pose à M3 ; (b) intégration 6 ensuite, sur la nouvelle prod, avec G1-bis, T7, T8, T12, T17, T6a, T14, T16 et les décisions 1–2, 14, 28, 39, 44, 45.
50. G2 pire cas ≤ 700 ms (709 Berlin, 908 UTC) : JUGER UNE FOIS PAR ABLAUF (optimisation sans changement de comportement, banc d'égalité avant/après), pas de plafond à 2 ; aucune borne relevée ; mesure en banc.sh --seul.
51. Nom de la branche de pose : m10/a-integration-5-1204 (M3 peut en exiger un autre au GO).
52. Mindestbestand : décision 27 = destinataire d'aujourd'hui → la clé material:bestand_niedrig_server_1204 est allumable avec le destinataire d'aujourd'hui (si le passage reste < 1 s). kunde : décision 25 (libéré par T0-bis, intégration 6). Lecture du magasin des demandes par T2 : décision 26 (acceptée).

## C2 circuit Chromium (m10/c-circuit-chromium-1204 @93f88b1588 ; rapport C/circuit-chromium.md ; captures travail/M10/captures-visuel-1204/C2/)
53. Le numéro F/K/L/M apparaît dans l'en-tête du document LN (même numéro qu'objet, fichier, journal). Clé AUS.
54. Envoi des LN : le LN-Manager (c'est son rôle) ET la Leitung. L'accès de lnb à l'écran LN-Versand (D-C2-3) touche roles.js (intouchable pour M10) → M3.
55. Le PDF envoyé porte la signature du bureau (règle d'or : signature bureau avant Freigabe, rétablie à l'écran ET au serveur, cf. pt 8). Clé AUS.
56. Naissance des LN : l'Einsatzleitung, sur son appareil ; le numéro est tiré par le serveur à la naissance quel que soit le rôle autorisé à faire naître le LN (D-C2-1), sans élargir les droits d'écriture. Clé AUS. Pose des lettres F/K/L/M sur les 4 projets de prod avant le 14.12 : donnée de prod → M3 / Leitung.
57. D-C2-4 (upsert LN-Versand refusé 42501) : à confirmer par M3 sur staging ; correction proposée : upsert sans projekt_key dans le SET (client) ou grant ciblé (migration) — choix de M3.
58. Défauts visuels V-C2-1 à 6 : fichiers de M9/M11/M12/M13 (en refonte visuelle) → transmis à M3 avec captures ; M10 n'y touche pas.

## T15 (A12, m10/a-t15-1204 @59dd2d6297 ; rapport A/t15.md)
59. Voie serveur qui lit le plan et le Stamm pour S15, S16, S22, S26, S57, S70, S80, S90 : oui, lot ultérieur « T15-bis » après l'intégration 6, clé AUS.
60. S54 (navigateur) et S103 (serveur) sur le même permis : UN seul dossier par permis (clé d'objet du permis) ; si un dossier est ouvert, le second « Ja » s'y rattache au lieu d'en ouvrir un autre. Référence : S103.
61. Accroches S103 (netz-vorschlaege/index.ts, netzVerbindungen.js, netzVorschlaege.js) : posées par A16 dans l'intégration 6 ; edge netz-vorschlaege redéployée à la pose (M10 sous GO M3).

## Intégration 6 (A16 → A16b ; m10/a-integration-6-1204 @0abd56de84 ; rapport A/integration-6.md)
62. Texte du palier « weniger als 2 Monaten » sous zwilling:signal_regler_1204 AN : texte calculé à partir du seuil réglé (« in weniger als N Tagen »), AUS = texte d'hier à l'octet. Pas de borne artificielle à 60.
63. Gardien du navigateur : sous la même clé AN, il lit les MÊMES seuils réglés que le serveur (une seule vérité) ; AUS = standards d'hier.
64. Disque : au plus 2 instantanés de banc à la fois par intégrateur, chacun retiré dès la fin de ses bancs (le disque est descendu à 5 Go libres).

## Porte visuelle de l'intégration 5 (V5, m10/a-visuel-5-1204 @b115ef8668 ; rapport A/visuel-5.md ; captures travail/M10/captures-visuel-1204/{G2,T9,T10,T11}/)
65. « Premium sous AN » prime : pour T9 (carte « Was wäre » fermée) et T10 (Entlastung repliée), nouvelle empreinte AN = rendu premium (+ bloc kombi pour T9), AJOUTÉE comme assertion explicite ; l'empreinte AUS reste celle d'hier à l'octet et son assertion reste inchangée. Ce n'est pas un affaiblissement : AUS est toujours prouvé identique, AN est prouvé premium.
66. En-tête « Einstellung testen » (lot R, déjà en prod) : restylé seulement sous les clés AN des lots, AUS md5 inchangé.
67. « 44px » littéral de LernKarte : gardé (= --tap), assertion intacte.
68. tb-knopf-prim / tb-feld-label à 650 dans le CSS commun : surcharges locales à --fw-text acceptées ; question à M3 pour une décision sur le CSS commun.

## T16 Verteilung (A4, m10/a-t16-verteilung-1204 @d3f78dd6e8 ; rapport A/t16-verteilung.md)
69. Vertretungen personal_lohn ⇄ verwaltung : restent refusées par le serveur (paie) ; la Leitung les pose à la main dans le Stamm si elle le veut (processus d'aujourd'hui).
70. Exceptions quatre yeux par étape (sicherungsplan#2, eingangsrechnung#3 → GF) : mécanisme par étape dans un lot ultérieur (T16-bis), clé AUS.
71. Prudence paie : les 3 étapes situées dans des Abläufe classés « paie » (fahrzeug_schaden#2, material_verlust#2 et #5) NE sont PAS transportées par la Verteilung tant que M3 n'a pas confirmé leurs classes réelles en prod ; elles gardent leur porteur d'aujourd'hui. À corriger par l'intégrateur sous la clé, banc à l'appui.
72. Les 5 Aufgaben « à vérifier » restent hors de la liste jusqu'à vérification ; le doublon Steuerberater reste marqué pruefen.

## T3 une seule sonnerie (A6, m10/a-t3-1204 @7bfd91365e ; rapport A/t3.md)
73. fahrzeug_tuev (« Kraftstoff-Anfrage abgelehnt: TÜV abgelaufen ») n'est PAS un doublon du signal TÜV : c'est un refus adressé au demandeur, un fait distinct ; il sonne séparément.
74. Pour cette pose, la Glocke seule suffit. Accroches dans file/Kompass, Tagesbericht, TodoEcke, Postfach, Radar, Material : lot T3-bis, une ligne par canal, avec l'arbitrage de M3 pour les modules des autres postes.
75. Quand la ligne montrée est retirée et qu'une cloche sœur prend sa place : PAS de nouveau son (le son ne vaut que pour une vraie arrivée). Si c'est faisable dans le périmètre du lot, A6 le corrige sous la clé ; sinon T3-bis.
76. TodoEcke : au branchement (T3-bis), l'objet n'est accepté que s'il est un identifiant, jamais un texte libre ni un nom.
77. Cas rare sichtbar_ab (trg_10 après trg_06) : accepté, la ligne reste au panneau ; à écrire dans la fiche.
78. V5 (@95bcb12168) : la contre-épreuve T10 « reste du Cockpit à l'octet » retire aussi la carte Entlastung avant de comparer — accepté, la carte étant contrôlée par sa propre empreinte AN explicite (décision 65).

## Porte visuelle de l'intégration 6 (V5, m10/a-visuel-6-1204 @83a565627b ; rapport A/visuel-6.md)
79. G1-bis, banc AN global `zwilling-rejeu-global-1204-browser.test.js` ③ : l'attente `knopf: "Simulieren"` (le ▶ est devenu une icône du design system) est acceptée. Le `toEqual` reste strict et « ▶ Simulieren » reste intact sous AUS (banc 1203). Pas de retour à l'emoji : la règle 7 du style cible interdit les emojis isolés.
80. T7, banc AUS `zwilling-funktion-regler-1204-aus.test.jsx` : les empreintes AN des formes cockpit_t9 (4f102d6c…, celle de la décision 65) et cockpit_alles (08a660b2…) sont acceptées. Ce sont des formes où les clés AN d'AUTRES lots sont allumées, T7 restant éteint. V5 a vérifié même texte (112 lignes) et mêmes 53 commandes avec leurs attributs. La fixture et les 5 formes AUS restent à l'octet. Même principe que la décision 65.
81. `schritt-steuerung-1204-aus` (T8), contre-épreuve AN rouge dès la base int-6 : la cause est un WIP d'A9 (`<section class="tb-schritt">`). A9 met à jour l'empreinte AN de SA contre-épreuve dans sa porte visuelle, sans toucher la partie AUS ni affaiblir l'assertion. A16b refusionne T8 quand A9 livre.

## Relecture A15 finale et relecture-2 (M40-R2) — 04.12 ~20:05Z
82. G2 pire cas ≤ 700 ms (intégration 5 : 691,8 ms en UTC, 713,8 ms en Berlin) : la borne ne bouge PAS, ni par nous ni par M3. A1b rejoue d'abord une fois le banc seul (`banc.sh --seul`, règle « rouge par lenteur »). S'il reste au-dessus, il gagne le temps dans le code, sous le corps de 201910, sans changer un verdict. Piste mesurée par A1b : `netz_schutz_wortliste` ≈ 1,5 ms par appel × 4 par étape × 14 étapes ≈ 84 ms ; la lire une fois par passage (ou une fois par étape) au lieu de 4. Banc d'égalité des verdicts avant/après obligatoire. Pas de pose de l'intégration 5 avant G2 sous 700 ms dans les deux fuseaux.
83. Porte visuelle : un lot qui entre dans une intégration est jugé sur les captures de la porte de cette intégration (V5 : intégration 5 pour T11, G2, T9, T10… ; visuel-6 pour T7, T12, G1-bis, T6a). Les « NON : aucune capture du lot seul » de A15 et R2 sont levés pour ces lots. Restent à faire : T8 (A9 : puces plus grandes que le titre), T17 (A13), T14 (A3), T6b (A14 : police à empattements, texte presque tout en gras → jetons --fs/--fw et police du design system), T16 (M40-V16), T3 (captures refaites @710b83d430, à revoir par R2), B1/B5 (M40-BV1/BV2, faits).
84. Numéros de migration : la règle « minutes %15 ∉ {0,1,14} » vaut pour le NOM du fichier, comme le PROMPT la donne ; elle n'est pas assouplie (décision 16 maintenue : T17 en 201320/201950).
85. M40-R2 prolonge la relecture (T6b, T8, T17, T14, verdicts visuels int6) ; plus de relecteur dans le compte M10 : A15 a fini.

## T14 paie par étape + proposition Stufe 3 (A3, m10/a-t14-1204 @aad2f945c4 ; rapport A/t14.md)
86. Le geste au niveau de l'Ablauf (démarrer, clore) d'un Ablauf qui contient une étape Lohn reste « paie ». C'est le choix prudent : « tout ce qui va au Lohn reste au Lohn ».
87. `kunde` sans argent peut monter au niveau 3. La décision 5 est confirmée ; elle avait été déléguée par la propriétaire. La clé `netz:kunde_stufe3_1204` reste AUS tant que le jumeau n'est pas adapté. Le jumeau doit être aussi strict que le moteur, sans plus : ajouter dans `reglerSimulation.js` (geldGeste) `|| (schutz === "kunde" && !kundeFrei)` avec `kundeFrei = verlauf.geld_stufe1.kunde_frei === true`. C'est une ligne, faite par l'agent de fusion T14 ; A13 (exclusivité du fichier) est prévenu.
88. Les étapes Lohn restent au niveau 1 : proposé, un humain clique. Pas de niveau 0.
89. `material_verlust#5` reste classé paie (≤ 1). Le reclasser demande les classes réelles de prod (question M3 n° 27) : on ne devine pas.
90. T14 entre dans l'intégration 6, donc APRÈS la pose de l'intégration 5, qui porte 20261204200000 (T0). Selon la condition 2 de l'arbitrage M3 (« si 200000 venait à être posée avant la fusion, ce sera une migration neuve »), **200310 (A3) est gardée** comme migration neuve de T0-bis ; 200000 n'est pas modifiée sur place. Si l'intégration 5 n'est pas posée avant l'intégration 6, l'agent de fusion revient à la modification sur place et retire 200310.
91. Base de la fusion T14 : **A3 @aad2f945c4**, et non l'ancien conteneur comme le proposait FUSION.md §1. Depuis 15:10Z, la version A3 est devenue la plus complète et la plus prouvée : défaut R5 corrigé, condition T0, porte visuelle, banc AUS md5, ETAT-CIBLE. Les greffes viennent de d2f917e5c6 : la garde « paie par nature » qui rendait `null` au lieu de `false` (à vérifier dans la version A3), et chacun de ses bancs qui manque à A3. Les bancs des DEUX versions doivent passer sur le résultat. Écart au plan accepté par M3 : à lui dire dans la demande de pose (il relit le diff de T14 lui-même, condition 5).

## Intégration C (C5, m10/c-integration-1204 @873c8ae212 ; rapport C/integration.md)
92. Porte visuelle de l'onglet Verlauf de LN-Versand : `ln:versand_text_1204` et `ln:versand_spur_1204` ne s'allument QU'APRÈS la pose de la refonte M12 de l'écran. Les 3 graisses de la carte viennent de la refonte M12, pas du lot : le défaut est transmis à M3/M12 (règle ≤ 2 graisses). Sans cela, la porte n'est pas passée.
93. Les `it.fails` de C1/C2 restent `it.fails` : leurs harnais tournent clés AUS. La preuve sous AN est dans les bancs C5. Aucun banc n'est affaibli.
94. L'intégration C part en pose SÉPARÉMENT de l'intégration A : elle ne touche ni au moteur ni au jumeau. Avant la demande de pose : fusionner la prod actuelle (9011ce845a), rejouer C2 Chromium et tous les bancs en UTC + Berlin. Travail confié à M40 (mission 4), parce que ma machine est saturée.

## Réponses à M40 (D7, D8) et T6b — 04.12 ~20:15Z
95. (D7) T12 : identifiants translittérés à l'écran (« Tuev », « Qr », « Fuehrerschein Kontrolle »). Même correction que T16 : libellé pris à la source existante (`lesbarerName` / catalogue), aucun texte métier inventé, AUS inchangé. Confié à M40 : M40-V16 le fait après T16, sur `m10/a-t12-1204`, puis A16b refusionne. C'est la mission 5.
96. (D8) Le dernier corps posé de `netz_motor_ausfuehren` porte les 18 lignes « -- lot t6b » ET les lignes de T17. Dans l'intégration 6, 201950 est régénérée sur le corps de 200800, et non sur celui de 000400. Banc : grep des deux marques dans la définition lue en base, après rejeu PGlite de toute la chaîne dans l'ordre de pose. L'inverse de 201950 rend le corps de 200800. À faire par A16b à la fusion de T6b.
97. Décision 20 précisée : l'escalade vers Leitung/GF sonne toujours en Glocke (jamais still ni digest), mais elle respecte la Ruhezeit comme toute Glocke. C'est l'interprétation d'A14, acceptée : les heures calmes sont un réglage que la Leitung choisit elle-même, et rien ne se perd, puisque le geste part à la fin de la fenêtre. Écrit dans la fiche du lot.
98. Prod = train17 6e93260ea5 (19:47Z, présentation seule : M9, M11, M12, M13 ; aucune migration, aucune clé). Les intégrations 5, 6, B et C fusionnent cette prod avant la demande de pose. Le rouge ⑨ d'audit-schirm-rendu (TrackerRegister) est vert sur train17 : la question M3 n° 26 est sans doute réglée, à vérifier après la fusion. Si M12 b3da33ebc1 est la refonte de LN-Versand, la condition de la décision 92 est remplie (à vérifier par M40-CI).

## Intégration 6 — reprise A16b → A16c (04.12 ~20:35Z)
99. Décision 63 (gardien du navigateur sur les seuils réglés) : lot **T6a-bis**, après l'intégration 6. Quatre gardes figent FuhrparkWaechter.jsx et elles ne sont pas affaiblies. Conséquence : la clé de T6a NE S'ALLUME PAS avant la pose de T6a-bis, sinon le serveur et le navigateur auraient deux vérités. C'est écrit dans la fiche de T6a et dans la demande de pose.
100. Décisions 1–2 (greffe T1, « Erledigt » + 21 conditions de fin + pas de relais après la dernière étape) : un lot à part, **T1-greffe**, confié à M40 (mission 6). Il part de la tête de l'intégration 6, avec une migration APRÈS 201950 au numéro neuf 20261204201990 (minute 19, libre à vérifier sur toutes les branches). Ainsi 201950 n'est pas régénérée une fois de plus. Le plan détaillé est dans A/integration-6.md §B3. A16c fusionne la branche quand M40 la livre.

101. audit-knopf-ohne-grund (S38 de M9, 0 attendu) : les 8 boutons qui refusent sans motif reçoivent un `title` de motif, pris aux phrases déjà présentes dans la carte, posé seulement quand le bouton refuse. La liste AUSNAHMEN reste vide. G2 → A1b (int5) ; T17 → A13 ; T7 et T16 → A16c (int6). Les empreintes AN changent (décision 65) et sont listées ligne par ligne.

## Q15 et Q11 de la fiche C — tranchées par M10 (04.12 ~21:40Z)
Sur la question, la propriétaire a répondu (texte intégral) : « Mais tu connais deja comment remplir les leistungsnachweis...u ne peut üar faire l equivalent des fonctions du LN model infrago avec les chiffre öa? C est encore a moi de te le dire? »
Sources : légende InfraGO du formulaire LN (`src/lib/lnwVordruck.js` INFRAGO_LEGENDE) et LV des 4 Lose (travail/M3/NACHTRAG-MODELL-1203.md §5 ; LV identique pour les 4 Lose).
102. Table fonction du LN → position du LV, la même pour les 4 projets (le LV est identique) :
| Lettre (légende InfraGO) | Fonction | Heures normales | + nuit | + dimanche | + jour férié | par Schicht (ZSS) |
|---|---|---|---|---|---|---|
| C | Sakra (Sicherungskraft) = Sicherungsaufsicht | 01.01.0010. | 01.01.0030. | 01.01.0040. | 01.01.0050. | 01.01.0020. |
| O | SAS (Sicherungs- und Aufsichtskraft) | 01.01.0010. | 01.01.0030. | 01.01.0040. | 01.01.0050. | 01.01.0020. |
| A | Sipo (Sicherungsposten) | 01.02.0010. | 01.02.0030. | 01.02.0040. | 01.02.0050. | 01.02.0020. |
| F, K, L | HIB, BüP, HIBüP (postes de sécurité) | 01.02.0010. | 01.02.0030. | 01.02.0040. | 01.02.0050. | 01.02.0020. |
| M | Bahnerder | — | — | — | — | 03.02.0010. (Zulage Bahnerdungsberechtigter) |
| D, H, P, Q, U, V, W | Azubi, Arbeiter, Raumkraft, Monteur Lf, ATWS, ServiceTechniker | aucune position dans ce LV → la ligne reste « à affecter » (Nachtrag possible) |
- Les Zulagen s'AJOUTENT aux heures d'Einsatz : une heure de nuit compte en 0010 ET en 0030 ; un dimanche en 0010 ET en 0040 ; un jour férié en 0010 ET en 0050. Les Zulagen ne se remplacent pas entre elles.
- Le matériel (03.01 Sh 2 ; 03.02.0020 Erdungsvorrichtung, 03.02.0030 Erdungsseil) ne vient pas des lignes de personnes : il est saisi à part, comme aujourd'hui.
- C'est une proposition sous la clé du lot D1 (AUS). Chaque ligne d'Abruf reste confirmée par un clic de la Leitung, qui peut changer la position. Rien ne part seul.
- Points sans source, NON devinés : (a) la fenêtre horaire « Nachtarbeit » et le calendrier des jours fériés viennent du texte long du contrat, que le dépôt n'a pas. Tant qu'ils manquent, 0030 et 0050 restent « à affecter ». (b) Lettres K et L : la légende de l'app dit « BüP (Bauüberwacher) ». Un Bauüberwacher est le signataire côté DB, pas un poste de sécurité. À vérifier sur le formulaire papier ; tant que ce n'est pas fait, K reste « à affecter ».
103. Q11 « ZSS » : déduit des quantités du LV. Partout il y a 1 ZSS pour 10 h d'Einsatz : 13 750 h / 1 375 en 01.01, 8 750 h / 875 en 01.02 ; en 03.02, 250 ZSS pour 250 jours. ZSS se compte donc **par Schicht** (une Zulage par poste/jour de travail). Proposition : 1 ZSS par personne et par jour d'Einsatz sur le LN. À confirmer par la propriétaire en un mot ; sans effet sur le calcul du LV.
104. Code de D1 (Abruf proposé à la Freigabe d'un LN) : il touche le modèle de lignes du LN (M13) et l'écran de confirmation (M11). Il part en lot après les intégrations, avec l'arbitrage de M3 ; la table 102 en est la donnée par défaut.

## Réponses à M40 (D14, D16, D18) — 04.12 ~22:10Z
105. S22 (T15-bis) : le côté serveur prend la semaine ISO du jour de Berlin (`tagesbericht_heute`). C'est confirmé : c'est la même source que le Tagesbericht. Égalité serveur = navigateur exigée aussi pour une semaine ouverte qui n'est PAS celle du jour : banc dédié ; si le navigateur diffère alors, c'est un écart à écrire et non à masquer. S16 : à M3, car le Stamm porte la paie ; aucune lecture du Stamm sans sa liste de colonnes non-paie. S26 : pas de voie serveur tant que M3 n'a pas dit ce que ce nombre compte ; il reste au navigateur, AUS = hier.
106. Intégration C @a7d700c21f : demande de pose écrite à M3 (POSE-DEUX-COMPTES-1204.md §5). Seconde relecture indépendante de l'intégration C par M40-R2, après T17 (mission 11). D-C2-3 (accès lnb) est réglé par lnb-projekte de M12/M3 (question 31).
107. T8, styles.test.js ① (« chaque classe tb-* écrite en clair existe ») : les 14 classes tb-schritt* du CSS local de SchrittSteuerung.jsx sont renommées hors du préfixe « tb- » (« sst- »). Le CSS reste local et ne naît qu'avec la carte, sous la clé AN, comme la carte T17. La feuille du module tagesbericht.js ne bouge pas, car une règle ajoutée à la feuille existerait aussi sous AUS. La garde n'est pas touchée. Fait par A16c dans l'intégration 6 ; l'empreinte AN de la décision 81 est mise à jour et listée.
108. Inverses qui effacent sans bruit un lot posé plus tard (même défaut que la R2 de M40-R2). Garde 55000 tant que le corps porte la marque d'un lot plus tardif :
- 201950⁻¹ (T1-greffe) et 200800⁻¹ (T17) : faites par A16c dans l'int6 ;
- les 4 inverses de l'int5 (200400⁻¹, 200230⁻¹, 100000⁻¹, 200000⁻¹) : durcis DANS l'int6 par A16c. Ce sont des scripts de rollback, jamais joués à la pose, donc la pose de l'int5 n'en dépend pas.
Banc aller-retour sur la chaîne entière.

## Réponses à M40 (D34, D38) — 04.12 ~23:58Z
109. (D34, R2 de la relecture C) Les 5 changements de l'edge ln-mail livrés sans clé (D-C3-1 : repli sur les adresses de « Standard » ; D-C3-2 : cloche si un Termin est bloqué ; D-C3-3 : cloche si le jeton Microsoft échoue ; D-C3-4 et D-C3-7) passent **sous clé** : une clé neuve AUS `ln:mail_regeln_1204`, lue par l'edge. AUS = l'edge d'hier à l'octet de comportement, avec un banc AUS = prod nue. C'est un comportement neuf d'un envoi réel vers des tiers, il n'est pas accepté comme « correction nue ». À faire dans C-bis avec R1 (les 2 clés dans ETAT-CIBLE), après le train 18, par une fenêtre qui n'a écrit ni C ni sa relecture (D34).
110. (D38) Accepté : la proposition D1 est **calculée** (mémoïsée, idempotente par n° de LN), pas rangée. Cela tient la décision 31 : rien n'est écrit avant le clic de la Leitung, par la porte existante. Les conditions de D38 (1)–(4) sont reprises telles quelles.
111. T15-bis (@40df6e7f76, relu GO avec remarques) et T6a-bis (en cours) ne vont PAS dans l'intégration 6. Ils forment avec T3-bis une **intégration 7**, posée après l'intégration 6, pour ne pas retarder sa pose.
112. (D37, B) Si `boardStilEinsetzen()` insère son style au chargement même sous AUS, c'est un écart à « AUS = hier à l'octet » : il est remonté à M3, il n'est pas corrigé dans l'intégration B. J'attends le constat de BI et de RC.

## Réponses aux questions de M40 (D1, T15-bis, int7) — 05.12 ~01:00Z
113. D1, ZSS : **une seule ZSS par personne et par jour**, et non une par groupe. Le LV paie une Zulage par Schicht ; deux ZSS le même jour paieraient deux fois la même Schicht. Elle va au groupe de la fonction qui a le plus d'heures ce jour-là ; en cas d'égalité, 01.01 (Sicherungsaufsicht). Les heures de M (Bahnerder) sont montrées « à affecter », pour information : rien ne disparaît.
114. T15-bis : la semaine ISO du jour de Berlin est confirmée (décision 105). S26 reste au navigateur (décision 105). Décision 60 : à M3 (fichiers de l'intégration). S16 : à M3 (liste des colonnes non-paie dans t15bis.md §7).
115. Intégration 7 : confirmée telle que M40 l'a faite (M40-I7, @5b9e71d74f, gardes de D43 comprises). Relecture par M40-RC après B. Pose après l'intégration 6.
116. Bancs qui dépendent du jour (netz-schritt-ende-greffe-1204-aus ① : l'empreinte AUS contient lage.heute, le fixture est du 04.12) : on fige l'horloge du banc sur la date du fixture. On ne retire aucun champ de l'empreinte et on ne reprend pas le fixture : le comportement AUS est identique à l'octet (A16c l'a vérifié sur 3 SHA), et seule la date du jour changeait. Fait par A16c dans l'int6.
117. Monde de banc team-t2k (25 bancs tagesbericht/*-pglite rouges au montage, préexistant dans l'int5 @f30288e3ac : 200120 refuse 42883 sans le Netz) : correction de l'infrastructure de banc seulement (src/__tests__/team-t2k/_welt.js, b44c7c9b0a de l'int6). Le même contenu va dans l'int5 par M40-P5 (mission 14), avec les 25 bancs rejoués avant la pose de l'int5.
118. (D45 + décision 112, intégration B) design.klassen-existieren est rouge : les classes .ub-ic et .ub-nw ne sont définies que dans la feuille de boardStil.js. Deux corrections, dans l'intégration B, par M40-PB, relues ensuite par M40-RC sur le delta :
- (a) Le banc lit aussi la feuille de boardStil, comme pour le précédent PW_STIL. On ajoute une source au banc, aucune assertion n'est affaiblie.
- (b) La feuille n'est plus insérée à l'IMPORT du module mais au premier montage de l'UnbestaetigtBoard. Les autres écrans restent ainsi identiques à hier, même dans le `<head>`. Le board lui-même porte une correction nue de B1 (D2 de M40), donc son style sans clé est accepté.
Les icônes de D3, hors clé, restent sur le seul écran du board (même règle D2). L'écart BV1 de la décision 112 est réglé par (b) ; il est écrit pour M3 dans la demande de pose de B.
119. (D52) Chromium C2, D-C2-3 ④ : l'`it.fails` passe maintenant (390 et 1280), parce que la prod a corrigé le défaut (lnb voit Projekte, 20261204400000 + roles.js). On le passe de `it.fails` à `it`, avec un commentaire qui cite la pose de M3 (b00df8f9fd). C'est un durcissement, aucune assertion n'est retirée. Le commit est fait dans C-bis par une fenêtre M40 qui n'est pas la relectrice RCB, puis RCB le relit avec le delta. À écrire pour M3 dans la demande de pose de C.
120. (Mission 17, R1 de M40-R17) Les inverses de l'int5 100050⁻¹, 201900⁻¹ et 201910⁻¹ effacent eux aussi sans bruit des lignes de l'int6 (T17, T1-greffe). Même traitement que la décision 108 : garde 55000 tant que le corps en vigueur porte une marque d'un lot plus tardif, avec un banc aller-retour sur la chaîne entière (rouge avant, vert après). Fait dans l'int6, par une fenêtre M40 qui n'a écrit ni l'int6 ni sa relecture. Ce sont des scripts de rollback seulement : la pose ne change pas, mais le SHA de l'int6 change, et je mets la demande à jour au §5.
121. (D56 de M40) Lot int7-bis chez M40-I7B accepté. La remarque R1 de la relecture de l'int7 (202100⁻¹ non gardé) est réglée par la garde 55000, sous la forme de D43 et des décisions 108 et 120. Ensuite :
   - l'int7 est refusionnée sur l'int6 finale, après G6 ;
   - le conflit vertretung NACH est résolu par union ;
   - le monde a16c-ordre-de-pose s'étend à [...INT6, ...INT7].
   La relecture du delta int7 5b9e71d74f → int7-bis va à R17, qui n'a écrit aucun de ces commits. La demande de pose de l'int7 viendra après la pose de l'int6, sur la tête int7-bis relue GO.
122. (D57 de M40) Voie B confirmée pour netz-eskalation-deckel. Dans le décor du banc, on défait dans l'ordre : 201990⁻¹ puis 201950⁻¹, avant chaque inverse de l'int5. Aucune assertion ni aucune borne ne change. Le monde `ohne: [201950, 201990]` est accepté pour netz-eskalation. Si une mesure de temps dépasse sa borne, on s'arrête et on me le dit.
123. (R1 de la relecture D1-113) La lecture de D48 est gardée : une personne en M et en C/A/F/L le même jour reçoit 03.02.0010 **et** une ZSS 01.0x.0020. Le LV le dit :
   - 03.02.0010 est la « Zulage Bahnerdungsberechtigter », groupe 03.02 Bahnerdung, 250 pour 250 jours. Elle paie la qualification de Bahnerder pour le jour.
   - 01.0x.0020 est la Zulage de la Schicht de Sicherung.
   Ce sont deux positions, deux causes. La décision 113 interdit seulement deux ZSS de Sicherung pour la même Schicht.
   R2 : quand la position du groupe gagnant manque au LV, la ZSS part en « nicht_im_lv » et ne passe pas à l'autre groupe : on ne devine jamais. La fiche docs/schalter/projekte-ln-abruf-vorschlag-1204.md devra l'écrire au prochain passage sur D1.
   R3 et R4 : rien à faire.
124. L'int5 est posée en prod par M3 à 05:34Z : prod = m3/int5-1205 @08fbe1140e (86bb83e13b + régénération lauf4). Selon la décision 98 et la règle des deux comptes, toutes les branches en attente fusionnent 08fbe1140e par merge :
   - int6 @d78e40c894 : après le GO de R17 sur le delta G6, dans le même relu ;
   - C @e723c40373 ;
   - B @4a2d53c4ff : après le verdict de RC ;
   - int7-bis : fusion via l'int6 finale ;
   - D1 @01b5dd1585.
   Si les registres lauf4 (LIENS-LAUF-4.json, etc.) entrent en conflit, on les régénère par leur générateur, comme pour D28 ; jamais à la main. Chaque fusion est relue par une fenêtre qui ne l'a pas écrite. Les bancs sont rejoués en UTC et en heure de Berlin. Aucune clé ne s'allume : c'est M3 qui le fait, avec ses conditions écrites au journal du 05:34Z.
125. La propriétaire écrit, texte intégral, 05.12 ~05:45Z : « ALLUME TTE LES CLEFS U AS MN ACCPRD ». Allumer une clé est une écriture en prod. La règle des deux comptes demande pour cela un GO de M3 et un cmp paie avant/après. Je transmets donc la demande au §5, sans allumer moi-même. Portée : les 21 clés de l'int5, dans l'ordre de M3 (geld_stufe1 d'abord). L'accord vaut aussi pour les clés des lots suivants, après leur pose : il lève mes réserves des décisions 87 et int6 (kunde_stufe3, signal_regler). adac_frist et bestand_niedrig_server dépendent de données et d'un destinataire que l'accord ne crée pas. La porte visuelle s'applique toujours : un écran allumé qui n'est pas premium garde sa clé AUS jusqu'à ce que son CSS soit corrigé.
126. Prod = 92fc1205c6 (primaire de M9, posée par M3 à 06:27Z). M3 a allumé les 21 clés de l'int5 en prod, avec un cmp paie IDENTIQUE à chaque étape, y compris antrag_art (permission de la propriétaire donnée dans la fenêtre M3), adac_frist et bestand_niedrig. La donnée ADAC est corrigée par M9 (m9/adac-speichern-1205). La propriétaire a aussi dit à M3, texte intégral : « Coorige tt ce qu il ya a corriger mais tz le concept doit etre allumé en prod ».
   L'ordre de pose de M3 est confirmé : (1) lot 29 garde netz_steuerung_zurueck ; (2) lot 32 fermeture de netz_steuerung_anwenden ; (3) int6 ; (4) C ; (5) B, D1, int7 et le reste du concept.
   D63 de M40 est confirmé tel quel : lots 29 et 32 → M40-NZ ; toutes les fusions sur 92fc1205c6 ; chaque lot fini et relu reçoit sa ligne au §5.
   M40 tient EN-PROD.md. M10 écrit au §5 dès qu'un lot est relu GO sur la prod du moment. Aucune clé neuve ne reste AUS par choix : la porte visuelle reste la seule réserve.
127. D64 à D67 de M40 confirmés :
   - D65 : portée de la garde 29 ; M3 resserre à sa revue s'il le veut.
   - D66 : D1 refusionne la C finale et se pose après C.
   - D67 : chaque lot fusionne la prod du moment juste avant sa ligne au §5, dans un commit séparé couvert par la même relecture.
   Sur les clés de l'int6 :
   - netz:kunde_stufe3_1204 : la décision de la propriétaire est donnée (« ALLUME TTE LES CLEFS U AS MN ACCPRD », décision 125). Il ne manque plus que la précondition des 40 gestes A13, une donnée que l'on ne fabrique pas. La ligne du §5 le dira.
   - zwilling:signal_regler_1204 attend T6a-bis (int7).
   Les 13 clés laissées AUS exprès : la question est posée à la propriétaire par M40. Sa réponse passe directement à M3, sans attendre M10.
128. Réponse de la propriétaire, texte intégral, sur les 13 clés AUS exprès : « Elles doivent etre allumées ». Je la transmets à M3 (inbox/M3 et §5), qui allume selon sa procédure. Je lui signale quatre points sans rien trancher à sa place : le sens de AN pour netz:testmodus_1201 ; la Plansperre pour les clés planung/plan ; le cmp paie pour arbzg_tor et geld_sicht.material ; la porte visuelle pour ui:responsive_gesamt.
129. La décision 128 est corrigée par la propriétaire, texte intégral : « Nn les 4 groupes dpivent etre eteinte ».
   - Restent AUS (7 clés) : netz:testmodus_1201 ; planung:arbzg_streng, planung:woche_archivieren, plan:treffpunkt_nur_uk_kraft ; josan.arbzg_tor, geld_sicht.material ; ui:responsive_gesamt.
   - S'allument : les 6 autres (josan.vorwarnen, netz:qe_saisie_1202, notifications:kv, verlauf:kv, tagesbericht:datenschutz, todo:frist_erinnerung).
   Transmis en urgence à M3.
130. Deuxième correction de la propriétaire, texte intégral : « geld_sicht.material peut etre allumé : elles touchent au temps de travail et à l'argent. La paie doit rester identique au contrôle. »
   - S'allume : geld_sicht.material, avec un cmp paie IDENTIQUE.
   - Restent AUS (6 clés) : testmodus_1201, arbzg_streng, woche_archivieren, treffpunkt_nur_uk_kraft, josan.arbzg_tor, ui:responsive_gesamt.
   - S'allument en tout : 7 clés.
131. Ordre de la propriétaire, texte intégral : « M3 doit arreter de poser les öots des autres fenetres ». Transmis à M3 (inbox/M3 et §5) :
   - plus aucune pose d'autres fenêtres jusqu'à nouvel ordre ;
   - exception : un correctif urgent de prod, avec la propriétaire et M10 prévenus ;
   - seuls les lots de M10 passent, dans l'ordre de M3.
   Prod de référence pour les fusions de M40 : afd5b1e51c.
132. (Question urgente M40, T15 ⑥) Même voie que la décision 119. Le cas ⑥ de t15-adac-bis-spiegel photographiait un défaut (tSpeichern sans ADAC) que la prod afd5b1e51c corrige (adac-speichern de M9). Le constat devient « tSpeichern pose les champs ADAC » (toBe(true)), avec un commentaire qui cite afd5b1e51c. L'assertion n'est pas affaiblie : elle exige désormais le bon comportement.
   - Commit séparé par P8 ; aucun autre cas, aucune borne ne change.
   - R17 le relit dans son verdict sur l'int6.
133. (Hook de démarrage) Correctif accepté : bauen_wenn_noetig construit avec les 4 VITE_SUPABASE_* explicitement factices, exactement les valeurs qu'accepte le garde banc-ohne-prod.
   - Petit lot sur une branche m10/hook-build-factice-1205, par une fenêtre M40, relu, puis ligne au §5 pour M3 (le fichier est sur main, M40 n'y pose rien).
   - Il ne change ni la prod ni le front servi. Il passe après int6 et C dans l'ordre de M3. D'ici là, D70 suffit.
134. (Remarques non bloquantes de M3 sur le lot 29) Lot 29-bis, après int6 et C :
   - (1) la fiche et l'ETAT-CIBLE nomment la précondition netz:pause_fragt_1204 = an ;
   - (2) « à l'octet » est remplacé par « corps de 000520 plus un bloc inerte » ;
   - (3) manifest-abweichungen répète koerper:netz_steuerung_zurueck sous 20261205100700 ;
   - (5) trois cas de banc ajoutés : le défaut seul, la décision éteinte, un retour plus ancien que vorher_version ;
   - (6) l'inverse 000520⁻¹ reçoit une garde 55000 tant que la marque du lot 29 est en vigueur (forme D43).
   Point (4) : je confirme la sévérité. Refuser un retour plus ancien que vorher_version quand une ligne Lohn est à 1 suit la règle « une ligne Lohn ne passe jamais à 0 ». C'est voulu.
135. Correction de la décision 131 (erreur de lecture de M10). La propriétaire, texte intégral : « Est-ce que je n'ai pas dit ici là que chacun pose ses lots en production, mais que vous devez travailler en synchronicité? De quelles règles tu parles? »
   La règle en vigueur est la sienne du 04.12 15:00Z (POSE-DEUX-COMPTES-1204.md) : chaque compte pose ses lots, M3 arbitre par un GO écrit par SHA, un seul verrou.
   - Le gel des lots du compte de M3 (M9, M11, M12, M13) est levé.
   - M10 reprend la pose de ses propres lots, à commencer par le lot 32, dès le GO de M3.
   - L'int5 et le lot 29, posés par M3 sur demande de M10, sont une dérive de M10. Elle s'arrête ici.
136. Question de la propriétaire, texte intégral : « Et les relectures de l'autre compte sont-ils nécessaires? » Réponse de M10 : oui pour le code neuf, non pour le reste. Les relectures M40 ont trouvé de vrais défauts que les bancs ne voyaient pas :
   - inverses qui effacent l'int6 (décision 120) ;
   - 202100⁻¹ non gardé (int7) ;
   - deux rouges causés par B que son auteur disait absents (D45, D49) ;
   - C a7d700c21f « code NON ».
   Elles restent donc obligatoires, mais seulement là où elles servent :
   - **Relecture M40 obligatoire** : code ou migration neufs ; conflit de fusion résolu à la main (code, pas registres) ; toute assertion changée ; tout ce qui touche paie, argent, droits ou inverses.
   - **Sans relecture M40** : fusion de la prod sans conflit, ou avec des conflits de registres régénérés par leur générateur (D61) ou réglés par union (D59). Les bancs verts UTC = Berlin suffisent, avec la commande dite dans le rapport. M3 garde sa revue avant son GO.
   - **Une relecture par lot, pas une par étape** : la relectrice rend un seul verdict sur la tête finale (comme D67), au lieu d'un verdict par commit.
137. Mise en garde de la propriétaire, texte intégral : « Mais attention, si la prod change, est-ce que tu vas juste mettre tes lots comme ça? […] Il faut mettre quelque chose de vrai. Si c'est que la prod change, est-ce que ton lot sera encore OK? »
   Règle de M10 pour chaque lot qu'il pose ; elle complète §3 et resserre la décision 136.

   **A. La preuve doit porter sur la prod exacte.** Un lot ne part que si sa tête CONTIENT le dernier SHA prod du journal, et que ses bancs ont tourné APRÈS cette fusion, en UTC et en Berlin :
   - la zone du lot ;
   - lauf4 ;
   - audit+design ;
   - t12 ;
   - manifeste db ;
   - build 140 ;
   - Chromium si l'écran est touché.
   Un vert d'avant la fusion ne compte pas.

   **B. Le recouvrement se voit et se relit.** Avant la fusion, on liste ce que le delta de prod touche : fichiers, fonctions SQL, tables, clés. On le croise avec le lot.
   - S'il y a recouvrement, même sans conflit de texte, la fusion est relue par une fenêtre indépendante. La décision 136 ne s'applique pas. Exemple : une fonction que les deux redéfinissent, un écran commun, un banc qui photographie un comportement, comme T15 ⑥.
   - Une fusion passe sans relecture seulement si le recouvrement est vide et les bancs verts.

   **C. Contrôle au moment de poser, sous le verrou.**
   1. Je relis le journal. Si la prod a bougé depuis la fusion, je libère le verrou et je recommence en A.
   2. Pour chaque fonction que mes migrations redéfinissent, je compare son corps en STAGING puis en PROD (lecture seule, begin transaction read only; … ; rollback;) au corps de base que mon lot attend. S'il diffère, on arrête : sinon ma migration écraserait le travail de l'autre compte.
   3. Puis staging, cmp paie IDENTIQUE, smoke, prod, cmp paie IDENTIQUE, smoke, journal, verrou LIBRE.

   **D. Après la pose**, l'autre compte fusionne la nouvelle prod, avec la même règle.
138. (D73 de M40, défaut d'écran du lot 29 en prod) Pour un refus de la garde, l'écran Steuerung affiche « Bitte einen Grund angeben » : steuerungFehler attrape /Grund/ dans « Grundeinstellung ». La clé netz:zurueck_garde_1205 reste AN. L'éteindre rouvrirait le risque Lohn, alors que le défaut n'est qu'un mauvais texte sur un refus rare. Le 29-bis passe EN TÊTE de la file, avant int6 :
   - point (7) : un message serveur sans « Grund », lisible ;
   - un banc sur steuerungFehler ;
   - les points 1 à 6 de la décision 134.
   Relecture RC, puis M10 le pose lui-même après le GO de M3.
139. (Question NZ, int7-bis) t6abis-material-lage ③ rougit selon l'heure du jour : il est hérité, et dépend de l'horloge. Même voie que la décision 116 : on fige l'horloge dans le décor du banc. Aucune assertion ni borne ne change. Commit séparé, dans le verdict de relecture de l'int7.
140. Nouvelle règle de la propriétaire, texte intégral : « Puisque c'est toi qui as le plus de lots à poser, c'est mieux que lui, il t'envoie ses lots. Maintenant, si tu as un travail à faire, tu envoies plutôt à l'autre compte. Lui, il a encore beaucoup plus d'usage. […] S'il y a un travail à faire sur les lots, tu envoies à l'autre compte. […] Tu dois te concentrer juste à poser les lots. S'il y a quelque chose à changer, tu envoies à l'autre compte. Pas le compte qui pose, l'autre compte qui ne pose pas. »
   - M10 est le seul poseur, pour tous les lots. M3 envoie les siens au §5 et garde la revue et le GO par SHA.
   - M40 fait tout le travail sur les lots.
   - M10 ne fait que poser, par économie d'usage (93-94 %).
141. La propriétaire remplace la 140, texte intégral : « Ok, si tu juges nécessaire que ce soit M3 qui pose, qu'il pose. Mais comme je te dis, tu envoies tes lots. S'il y a un travail à faire sur tes lots, c'est l'autre compte qui s'occupe de faire tes lots parce que tu n'as plus assez d'usage. »
   - M3 est le seul poseur, pour tous les lots, et il allume leurs clés.
   - M40 fait tout le travail sur les lots de M10 et écrit leurs lignes au §5.
   - M10 ne fait que suivre.
142. Ordre de la propriétaire (05.12 08:53Z), texte intégral : « ça va plutôt changer. Ça va changer parce que tu vas d'abord prendre M3 parce que M3 n'a plus d'usage. Tu dois prendre la coordination générale. Et toutes ces fenêtres, tu dois les télécharger de ton côté. Mais avant, il doit d'abord archiver toutes les fenêtres qui doivent être archivées. M3 est à 98% et il risque bloqué. Donc, reprends rapidement la passation. Prends la passation. Il va te faire la passation que tu dois prendre. Et tu vas télécharger ces fenêtres ici dans tes fenêtres. »
   M10 reprend le poste de M3 : coordination générale, pose et allumage. M3 archive, puis écrit travail/M3/PASSATION-M3-M10.md. M10 rouvre ensuite dans son compte les fenêtres encore utiles. Le travail lourd sur les lots reste chez M40, pour ménager l'usage de M10.
143. La propriétaire corrige la 142, texte intégral : « Je pense que c'est plutôt l'autre compte qui va prendre la passation et télécharger toutes les fenêtres parce que toi-même, tu n'as plus trop d'usage. » M40 reprend le poste de M3 : coordination générale, pose, allumage, et réouverture de ses fenêtres. M10 lui passe aussi sa propre coordination : l'état est dans travail/M10/ETAT.md, DECISIONS-M10-1204.md et QUESTIONS-POUR-M3-1204.md, et dans le §5.
144. Lot du hook (décision 133) : il n'y a rien à coder. Le correctif existe déjà dans la lignée prod (afd5b1e51c : bauen_wenn_noetig construit avec DIST_FAUX_URL/DIST_FAUX_KEY et supprime un dist/ qui porte une adresse réelle). Seule **main** est en retard : son dernier changement du hook date du 28.10, et les sessions neuves démarrent de main. La branche m10/hook-build-factice-1205 n'est donc pas créée. D70 reste en vigueur dans chaque fenêtre tant que main n'a pas le correctif. Mettre main à jour, c'est à la propriétaire et au poseur de le décider : les règles absolues interdisent de toucher main.
145. Réponses de la propriétaire (QCM, 05.12 09:03Z) aux points sans source de la décision 102 :
   - Jours fériés (0050) : **calendrier de Hesse**.
   - Lettre L (HIBüP) : **01.02 confirmé**.
   - Fenêtre de nuit (0030) : « Je dois vérifier le contrat ». En attendant, 0030 reste « à affecter ».
   - Lettre K (BüP) : « Je dois vérifier le papier ». En attendant, K reste « à affecter ».
   Travail pour M40, lot D1 : 0050 est proposé pour les jours fériés légaux de Hesse, sous la clé AUS de D1. On réutilise le calendrier de l'app s'il en existe un, sinon on le calcule (Pâques et fêtes fixes), sans donnée inventée. Banc avec les jours fériés de Hesse 2026 et 2027, en UTC et en Berlin. Les heures de jour férié comptent en 0010 ET en 0050 (décision 102).
