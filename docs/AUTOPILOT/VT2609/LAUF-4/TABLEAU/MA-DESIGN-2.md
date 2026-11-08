# MA-DESIGN-2 — Plan et Stunden de l'app Mitarbeiter, à l'identique de la maquette

Fenêtre : `session_016ocQJY7YHEWzCRW2xWFYkG` · branche `claude/ma-design-2` (de `coord/hotfix-accueil` d74040e7a0).
Coordinateur : A (`session_016ocQJaH35WqXWHrxctauHm`). Jeton App.jsx : L376, L20005 (Plan), L20011 (Stunden).

Méthode (ordre de Wilfrid relayé par A) : `scripts/maquette/ma2-konvertieren.mjs <écran>` convertit la
maquette (coord/uebergabe) en JSX et recopie son CSS (préfixe md-, portée .mad) ; commit « conversion
brute » ; à la main ensuite, seulement les données et les boutons existants. Visuel seulement.

## État
- 08.11 · 88ffc4ed47 · Tank fait avant la réduction de périmètre, NON monté — à transmettre à B (ma-design-b1).
- 08.11 · 2d9a55cf28 · Stunden : conversion brute.
- 08.11 · 8606ce0923 · Stunden branché, monté derrière MQ2.stunden. RENDU envoyé. Suite : Plan.
- 08.11 · 4ec9074c45 · Plan : conversion brute (7 états : semaine en cours / passée / vide ; panneau Schicht heute / à confirmer / passée / Ausfall).

- 08.11 · MA-DESIGN-2b · Plan branché (Plan.jsx + planGesten.js, classes mx- de la palette, script scripts/maquette/md-zu-mx.mjs ; PlanBrut converti md→mx). App.jsx L20784/L21217/L376 (jeton A), 22520 lignes, repli MaPlan. Banc mq2-plan. En attente : palette de MA-DESIGN-1b (claude/ma-design) → fusion, Stunden/Blatt md→mx, porte < 5 % à 390/1440.
- 08.11 · MA-DESIGN-2b · palette fusionnée, Stunden/Blatt en mx- (script corrigé : contexte bloc/modificateur), Stunden bureau en 2 .mx-col, fragments seedPalette.plan/.stunden, harnais vorschau-uhr + vergleich. Porte mesurée : Plan 17,3/17,9 %, Stunden 17,4/16,6 % — non atteinte (1 px de décalage = 6–7 %), voir RAPPORTS/MA-DESIGN-2/MA-DESIGN-2b-porte.md.
- 08.11 · MA-DESIGN-2b · décisions A 04:08Z : ecart.cjs --tolerance (b937a3e4f9), avatars par jetons, seed Stunden (Ist KW40–44, Urlaub/Krank AU, Vertrag 40 h), Verlauf nowrap. Porte bandes+tol3 : Plan 6,58/10,00 %, Stunden 5,38/7,16 % — toujours > 5 %. Contrôles sombre/768/1024 OK.
- 08.11 · MA-DESIGN-2b · claude/ma-design fusionnée (assembleur, .mx-sdt 50 px → nowrap en ligne retiré). Harnais coque entière `captures/app-uhr.cjs` (?dev=ma&welt=palette&mid=ma-13, horloge figée). Fragment `waPalette` (Plan senden KW 40–47). Bloqué : le chargeur démo d'App.jsx ne verse pas conf2 / zeitbefunde / urlaubKonto / vertragsWochenstunden du monde palette (et seedeDemoBestaetigung écrase state:conf2) → Plan tout « offen », Stunden 0 Einsätze. Demandé à A.
- 08.11 · MA-DESIGN-2b · « Meine Fahrgemeinschaft » en palette (Plan.jsx + gestes planGesten, seed Mi. 11.11.), pastille auto masquée. Porte bandes120+tol3 : Plan 6,58/9,72 %, Stunden 5,61/7,02 %. Images app|palette.
- 08.11 · MA-DESIGN-2b · jeton A : App.jsx L1458 → paletteVersen.js (générique, DEV + paletteWelt). conf2 Stunden fusionné. Bancs prod-bundle/contre-preuve verts. Coque entière tél. : Plan 16,97 %, Stunden 10,42 % (en-tête 1b, sakraTeil, zeitbefunde au démarrage).
- 08.11 · MA-DESIGN-2b · Plan bureau : cadre .sel = Schicht ouverte, Funktion + Name, Sakra ⭐ + Chat (si k.onChat). Plan 1440 9,37 %.
- 08.11 · MA-DESIGN-2b · Fahrzeug-Start (fiche MA-13 par le fragment), LN fehlt masqué, sakraTeil gardé. Coque tél. : Plan 12,34 %, Stunden 10,42 %. Chat : signature MaPlan L20494 hors jeton.
- 08.11 · MA-DESIGN-2b · Chat du Sakra branché (jeton A : App.jsx L20005 prop onChat après lnZeile, L20494 signature onChat=null, L20784 k.onChat) → onglet Team. 22520. (liste « écarts acceptés » ANNULÉE 06:07Z — Wilfrid : tout se corrige).
- 08.11 · MA-DESIGN-2b · banc rouge coquille-app-schichtkarte (A 04:50Z) → ligne LN par carte (jour même et passé) ; 3/3 vert. Plan 390 9,99 %.
- 08.11 · MA-DESIGN-2b · fusion claude/ma-design 3869d1c000 (coque : titre d'écran, marges, menu avatar). Coque tél. bandes120+tol3 : Plan 5,74 %, Stunden 10,95 %. Attente : .mx-side (B2) pour la mesure finale + RENDU à C.
- 08.11 · MA-DESIGN-2b · MESURE FINALE coque complète 70a027a442 : tél. Plan 5,74 % / Stunden 10,93 % ; bureau Plan 10,96 % / Stunden 10,38 %. Images coque-*-390/1440.jpg. RENDU → A (relecture C).
- 08.11 · MA-DESIGN-2b · coque 0908ee339e (marges) ; Stunden : verplant, Stundenkonto 1 ligne, Baustelle « … ». Stunden tél. 12,11 % ; bureau liste 7,66 / panneau 9,39 %.
- 08.11 · MA-DESIGN-2b · contrôle sombre 390/1440 + clair 768/1024 (casses = palette 1b : .mx-sc-a, .mx-mst, .mx-num) ; lignes App.jsx : L376, L1458, L20005, L20011, L20494, L20784, L21217.
- 08.11 · MA-DESIGN-2b · 410d2a6bc3 · coque f34eb327dd fusionnée ; useBreit (breit.js) 1024 → 1200 px : une colonne de 1024 à 1199, deux dès 1200 ; sombre 1100/1440 vérifié. Bancs 59/59, ESLint 0, App.jsx 22520.
- 08.11 · MA-DESIGN-2b · titres KPI Stunden : césure douce + solde à l'échelle (plus rien de rogné de 320 à 1440). Stunden 390 coque 9,57 %.
- 08.11 · MA-DESIGN-2b · Genommen/2026 sur une rangée (palette) ; vide sous Urlaub : 20 px à moi retirés, 120 px = maPremium.js:41 (coque, non touché). Stunden 390 : 9,83 %.
- 08.11 · MA-DESIGN-2b · Plan remesuré coque entière : 390 6,97 % ; bureau liste 4,43 / panneau 4,32 %. Icônes des liens du panneau + PSA (collision .acc). r3638 ③ = 2bbbc4ad4b (MA v22 P3).
- 08.11 · MA-DESIGN-2b · « TOUT CORRIGER » (A 06:05Z) · porte BRUTE bandes120+tol3 : Stunden 390 4,70 % · bureau liste 4,95 / panneau 3,96 % ; Plan 390 6,17 % · bureau liste 4,13 / panneau 4,19 %.
  Reste (propriétaire) : Plan/Stunden en-tête 10–15 px plus bas (.mx-top + .macontent pt 16 px) — 1b ; rangée Ablehnen/Noch unsicher/Bestätigen rognée (ma-app.js:1128–1129) — 1b ;
  `.acc` legacy (styles.js:848) — 1b ; Fr 06.11 « abgerechnet » + Ist-Zeit fehlt 1 : App.jsx L1446 setZeitbefundeS (jeton demandé à A) ;
  héros « Gesamt Okt.–Nov. 73:05 » et Stundenkonto « +3:30 » : incompatibles avec les barres de la même image (période prod maStundenZeitraum, 12 semaines) — A.
- 08.11 · MA-DESIGN-2b · jeton L1445 zeitbefunde (banc + mutant) ; monde selon l'heure (frei/vor/Plan) ; « Genommen 2026 » sans <br> ni style en ligne (coque .mx-ur : 2 lignes à 390, 1 ligne au bureau).
- 08.11 · MA-DESIGN-2b · coque 471f0f9266 fusionnée ; plus AUCUN style en ligne (sauf largeurs des barres) → src/modules/maDesign2/stil.js (mx-q-*, jetons --mx-fs-*/--sp-*/--st-*) ; Vormonat/Nächster 44 px ; banc mq2-keine-px (+ mutant) ; ébauches mortes retirées (PlanBrut, StundenBrut, Tank). Brut : Stunden 390 3,47 % · bureau 2,96/2,62 % ; Plan 390 5,41 % · bureau 3,55/3,28 %.
- 08.11 · MA-DESIGN-2b · .mx-q-ziel rétabli ; mq2-keine-px resserré (kto8 : largeur seule, style={variable}, rem/em/pt/vw dans stil.js) + 3 mutants de source ; solde KPI en jeton seul (plus de vw).
- 08.11 · MA-DESIGN-2b · coque 1b c73f71bfb1 fusionnée (sans réécriture ; KW 46/47 du seed intactes, seule la KW 49 s'ajoute). Brut : Plan 390 5,67 % · bureau 3,54/3,31 % ; Stunden 390 2,91 %. Contrôle sombre 16 tailles : aucun débordement ; sous-ligne Verlauf coupée comme la palette (DÉCIDÉ : gardée, le retour à la ligne porte Stunden 390 à 8,45 %). La rangée Ablehnen/Noch unsicher/Bestätigen n'est PAS dans c73f71bfb1 (ma-app.js:1173 inchangé) — 1b.
- 08.11 · MA-DESIGN-2b · coque 1b 2cc5c306a8 fusionnée ; rangée KW : écart titre/date au pas de l'image (.mx-q-wk, line-height 1.2 — tél. et bureau à ±1 px). Brut : Plan 390 5,74 % · bureau 4,57/3,31 % ; Stunden 390 2,91 %. Reste 1b : rangée de réponse (≈10 % ×3 bandes à 390), lien « Nur unbestätigte zeigen » sorti du flux → bureau −20 px dès le bandeau (bande 240 : 12,4 %), en-tête tél. +1/2 px.
- 08.11 · MA-DESIGN-2b · avatars Plan sur les jetons 1b : MA-15 → --mx-team-held-b, MA-17 → --mx-team-unterweisung ; MA-14 (#576CD7), MA-16 (#CA7ED8), MA-18 (#917067) sans jeton — liste remise à A pour 1b. Plan 390 brut 5,62 %.
- 08.11 · MA-DESIGN-2b · base staging coord/hotfix-accueil fe359b50aa fusionnée (conflits App.jsx salutation+nurLesen et design.klassen-existieren réunis ; App.jsx 22520 ; build vert). Brut : Plan 390 5,62 % · Stunden 390 2,87 %.
- 08.11 · MA-DESIGN-2b · 1b 694c7650dc fusionné ; avatars MA-14/16/18 sur jetons C.teamMa* (tokens.js, clair = image, sombre ≥ 4,5:1 : 5,84/5,70/6,10) → --mx-team-ma14/16/18 ; Tankbeleg du monde palette (seedPalette.tank.js → state:fuelreq, DEV seul, 0 trace dans dist ; banc mq2-tank-palette + mutant) : Heute frei « Für dich 3 offen » comme l'image. Brut : Plan 390 4,64 % ✓ · bureau 3,59/3,17 % · Stunden 390 2,87 %.
- 08.11 · MA-DESIGN-2b · ti4p (C.rel-k4) : rangée Problem/Kann nicht/Notfall du panneau — hauteur auto, texte replié dans le bouton (.mx-q-links, min-height en jetons), « nicht — » insécable ; sonde ma-plan-psa-knoepfe.mjs 1024/1280/1440 : 0 rouge, mutant (height:40px) 24 rouges ; banc mq2-psa-rangee (+ mutant de source). Brut : Plan 390 4,64 % · bureau 3,59/4,23 %.
- 08.11 · MA-DESIGN-2b · coque 1b b2a76a1ed5 fusionnée (SEED_PALETTE_NAV hors dist) : seed-prod-banc EXIT=0 (8 marques), dist sans SEED_PALETTE_NAV ni KA-118 ; sonde PSA 0 rouge. Brut : Plan 390 4,64 % · Stunden 390 2,92 %.
- 08.11 · MA-DESIGN-2b · qs0z (Heute nach, données palette) : 1b 41b64f68ed fusionné ; FG du mardi répondue lun. 16:05 (plus de « Ich komme? » à nach, gardée à vor/läuft) ; LN BS-014 Mo/Di KW 46 digital (3, pas 4) ; Schicht-Chat BS-014 : 3 non lus (seedPalette.chat.js → chat:konv:, paletteVersen) ; banc mq2-heute-nach + mutants. Règles (A tranche) : PSA/Präsenz retirés après la Schicht (aufgabenQuellen.js:94) ; « 5 offen » = 3 du Plan (plan.png). Brut Heute : vor 3,69 · läuft 4,34 · nach 12,13 · frei 5,53 %.
- 08.11 · MA-DESIGN-2b · 1l5g (C.rel-css) : P2 flèches de semaine 44 × 44 en jetons (.mx-q-wkziel : bord transparent, fond au padding-box, marge négative — rond de 40 et page inchangés) ; P3 « A-2291 » entier à 320 (.mx-q-kunde : repli, .mx-q-anr insécable) ; sonde ma-plan-ziel-kunde.mjs 320/360/390 : 0 rouge, mutant 18 rouges ; banc mq2-ziel-kunde (+ mutants de source). Brut : Plan 390 4,72 % · bureau 3,60/4,23 % · Stunden 390 2,92 %.
- 08.11 · MA-DESIGN-2b · coque f1147cd749 fusionnée ; avatars de Plan en sombre ≥ 4,5:1 sous l'initiale (--flaeche sombre) : MA-15 3,02 → 6,02 (C.teamMa15Nacht), MA-17 4,68 → 5,87 (C.teamMa17Nacht), MA-14 5,84, MA-16 5,70, MA-18 6,10 (mesuré à l'écran) ; clair inchangé ; banc mq2-kontrast-dunkel (+ 2 mutants). Plan 390 brut 4,72 %.
- 08.11 · MA-DESIGN-2b · inventaire MA (A 10:06Z) — jetons A : App.jsx L1442 (chargeur démo/palette : semaine du jour, weekIndexForDate comme la prod L1528) et L20011 (<Stunden onUrlaub={nurLesen?null:()=>setModal("urlaub")}>) ; 22520 lignes. Plan s'ouvre sur KW 46 sans action (sonde ma-plan-woche-heute : vorher KW 41 ×4 rouge → KW 46 ×4) ; Stunden « Urlaub beantragen » ouvre AntragModal « Urlaub / Abwesenheit an Verwaltung » (sonde ma-stunden-urlaub) ; « wird geprüft » = Ist déclaré par le MA (meldung) sans tampon Lohn (geprueft), lu par befund.istFuer ; bancs mq2-woche-urlaub-app + mq2-stunden-pruef-urlaub (+ mutants). Brut : Plan 390 4,70 % · Stunden 390 2,92 %.
- 08.11 · MA-DESIGN-2b · 1b d6d16e7dcc fusionné (tokens.js : réunion des deux côtés) ; « Neu in Team » (dk-heute.png) : fil d'Abteilung Einsatzleitung (MA-2, 06:31, lu), message Dispo (gestern, lu), Schicht-Chat BS-014 (dernier : MA-14, gestern ; 3 non lus) → 3 entrées dans l'ordre de l'image, « 3 ungelesen » ; banc mq2-neu-in-team (+ mutants) ; 0 trace dans dist. Heute 390 inchangé (3,69 / 4,34 / 12,13 / 5,50 %).
- 08.11 · MA-DESIGN-2b · M6 (jeton A 10:25Z : App.jsx L20005/L20492/L20784, 22520) — Plan semaine vide : « Meine Verfügbarkeit » → onProfil("ma-verfuegbarkeit"), même chemin que Heute ; cible 44 px en jetons ; M7 gardé dans MQ2_MANQUE_PLAN (tranché A). Banc mq2-plan-verfuegbarkeit (rendu SSR + mutants). Mesures brutes : Plan 390 4,70 % · dk-plan liste 3,60 / panneau 4,23 % · dk-heute (1b, 06:40) liste 5,00 / panneau 8,52 %. Bancs 40/40, seed-prod-banc, ESLint, build verts.
- 08.11 · MA-DESIGN-2b · M20 — coque 1b 5635f4d2a8 fusionnée (jeton --mx-ziel) ; zone invisible ::after max(100%, --mx-ziel) sur pied du Plan (Wecker / Push / Notfall), liens du panneau de Schicht, « kopieren » (.mx-cpy), Tag / Woche / Monat (+ largeur vraie --mx-ziel + --sp-1 : segments collés). Sonde ma-ziel-44.mjs (elementFromPoint ±21,5, 320/360/390/1269) : avant 19 rouges, après 0, mutant 24. Banc mq2-ziel-44 + mutants. Brut 390 : Plan 4,70 % · Stunden 2,94 %.
- 08.11 · MA-DESIGN-2b · M16 — « 150 SA » (.mx-fnc.v) et « vorbei » de la KW (.mx-wk-c b i) : mesurés à l'écran (sonde ma-plan-gold-kontrast.mjs, KW 45) en sombre déjà 8,54 / 5,45:1 ; en CLAIR 3,75:1 → 4,91:1 par le jeton C.maGoldText (#7A6229, tokens.js), règle en clair seulement. Sonde : 0 rouge clair+sombre à 390/1269, mutant 6. Banc mq2-gold-kontrast + mutants. Brut 390 : Plan 4,70 % · Stunden 2,94 %. DÉCIDÉ : corrigé en clair, le sombre passait déjà.
- 08.11 · MA-DESIGN-2b · M26 — banc croisé mq2-seeds-kreuz : tous les seedPalette.*.js par le glob et l'assembleur de l'app ; ① aucun fragment n'efface/change ce qu'un autre a posé, même nom par id ; ② Verfügbarkeit ma-13 : Heute (verfuegbarkeitOffen) ⇔ Profil (0 jour en 3 semaines), et dk-heute.png (« Verfügbarkeit pflegen ») ; ③ Plan ouvert sur la semaine du jour (règle L1442 sur le monde de tous). Mutants : msgs remplacé, ma-13 renommé, jour posé le 12.11, ancienne L1442. Vert ici ; essai à blanc avec c1 + b1/b2 + b3 : ① ③ verts, ② ROUGE — PROFIL_VERF (c1) pose 18/21/22.11 dans les 3 semaines → Heute perd « Verfügbarkeit pflegen » de dk-heute.png (signalé à A).
- 08.11 · MA-DESIGN-2b · viewAs (k4 48pl) + M17 — sous nurLesen « Urlaub beantragen » (Stunden : {onUrlaub && …}) et « Meine Verfügbarkeit » (Plan : Leer sans onProfil si k.nurLesen) ABSENTS ; banc mq2-nurlesen-absent (rendu SSR des vrais composants) + mutants. Coque 1b 692116408c fusionnée ; espaceur .mx-q-luft retiré : fin de page Plan 50 → 32 (= Stunden), sonde ma-plan-ende.mjs + mutant 50, banc mq2-plan-ende. Brut 390 : Plan 4,39 % · Stunden 2,94 %. ESLint : 2 erreurs dans ma-design/MaHeute.jsx (1b, reçu tel quel par la fusion).
- 08.11 · MA-DESIGN-2b · M26 ② règle tranchée (A, M2 option c) — 1b 8f4f3740cb fusionné ; mq2-seeds-kreuz ② : « pflegen » tant qu'une des 3 semaines calendaires n'a aucun jour (c1 18/21/22.11 en KW 47 → reste ; 3 semaines tenues → part ; dk-heute → reste) ; mutant ancienne règle « aucun jour » → rouge. Essai à blanc avec c1 + b1/b2 + b3 : 4/4 vert.
- 08.11 · MA-DESIGN-2b · 7wro (C.aud-droits, décision C ③) — jeton A 11:21Z App.jsx L20011 : <Stunden … nurLesen={nurLesen}/> (22520). Sous nurLesen : tuile « Ist-Zeit fehlt » sans libellé « Jetzt nachtragen › » (compte visible) ; feuille du jour sans aucune saisie (seul « Im Plan öffnen », lecture) ; Plan : champs Ist readOnly, « speichern » désactivé + geste qui refuse ; saveIst d'App refuse déjà (L20582). Stunden ne lit que le MA regardé (maByName(sd, name), aucune identité de l'observateur). Semaine vide : Urlaub / Meine Verfügbarkeit absents. Banc mq2-nurlesen-schreiben + mutants.
- 08.11 · MA-DESIGN-2b · seed qui ment (A) — seedPalette.chat.js daté RELATIVEMENT à l'horloge du monde (chatPalette(jetzt = horloge de la page)) : MA-2 = maintenant − 9 min, Schicht-Chat et Dispo = la veille 17:10/18:05/19:20/19:45. Banc mq2-chat-relativ (neuInTeamGemischt + neuZeit de 1b) sous deux horloges : monde 09.11 06:40 → 06:31 / gestern / gestern ; réelle 08.11 15:00 (et 01.12) → hh:mm / gestern / gestern, aucun futur ; mutant date absolue → « 09.11. » dans le futur, rouge. mq2-seeds-kreuz : une seule horloge (vi.setSystemTime).
- 08.11 · MA-DESIGN-2b · n301 ④ (essai de train 1b) — 1b 10789cc699 fusionné ; portail de maDesign2/Blatt.jsx déclaré dans le tableau de n301 (uni à MaKopfSlot) avec sa raison : un seul appel, cible = racine .maapp, jamais le corps (repli vers le corps retiré : sans racine la feuille reste en place). Banc mq2-blatt-portail + mutants (repli corps, portail corps, 2e appel, raison ôtée). n301 11/11 ; sonde 44 px (feuille ouverte) 0 rouge.
- 08.11 · MA-DESIGN-2b · 9nzm (C.rel-css) — ① sélecteur de jours de Heute = WocheKarte de 1b (ma-design/MaHeute.jsx:372, coque ma-app.js:141-144) : pas chez 2b, signalé à A. ② rangée « PSA & Sicherheit » (Plan.jsx:665, 20–23 px) : zone invisible centrée --mx-ziel (::after, M20), sans hauteur fixe ni rognage. DÉCIDÉ : zone plutôt que vraie hauteur 44, parce que 44 réels poussaient le panneau dk-plan de 4,23 à 5,02 % (> seuil). Sonde ma-plan-psa-summary.mjs (320/360/390/1024/1280/1440) 0 rouge, mutant 6 ; banc mq2-psa-summary + mutants. Brut : Plan 390 4,39 % · dk-plan 3,60 / 4,23 %. gate-sweep : rouge hérité identique sur 180ab61a4f (dokumentAblage.unterschreiben), pas de 2b.

## Décisions A
- Stunden « Geplant » = Schichten planifiées confirmées OU en attente (`geplanteSchicht`), comme le Plan (« 5 Einsätze ») — option (a) SIGNÉE par A (06:46Z), vaut aussi en prod. Le Konto n'est pas touché : maStundenTeilen ne compte que le geleistet, une Schicht passée non confirmée est écartée.
- Monde palette selon l'heure (avant lundi : tout confirmé ; dès lundi : Mi/Fr/Sa en attente) — A 06:35Z.
- Jetons --mx-fs-* REDÉFINIS sous `@media (min-width:1024px)` (échelle bureau, ma-app.js:9–10, 1b) — DÉCIDÉ OK par A (07:11Z) : bonne méthode, à condition que les valeurs restent dans les définitions de jetons et qu'aucune règle n'ait de px.
- Stunden : `.mx-q-ziel` (44×44, rond visible 32) rétabli tel que 844afa89d3 — A 07:11Z (1b ne touche plus .mx-mnav pour Stunden).

## Écarts tolérés (A)
- T7 · Heute « Schichten bestätigen · 5 offen » (heute-waehrend/nach.png) contre « 3 Schichten warten auf deine Antwort »
  (plan.png) — DÉCIDÉ A 08:54Z : les images se contredisent ; Plan et Heute lisent la même marque `unbestaetigt`
  (porte weekEinsaetze → lageMitarbeiter) ; Plan fait foi, la donnée commune ne bouge pas (Heute affiche 3).
  Côte à côte (heute-nach | plan) : `RAPPORTS/MA-DESIGN-2/t7-heute-nach-vs-plan.png`.
- T1 (rappel A 08:54Z) : PSA & Kleidung / Präsenz retirés après la Schicht (maHeute/aufgabenQuellen.js:94, règle gardée) —
  couvre aussi « 6 offen » contre 8 à nach. T2/T3 : cartes « Zur Unterschrift » à frei.
- Plan 390 : rangées de réponse (bandes 960/1320/1680, ≈ 10 % chacune) — DÉCIDÉ A 07:59Z : l'image a des boutons plus larges et
  « Bestätigen » rogné par la carte ; l'app tient tout dans la carte, sans rien rogner. Rogner serait un défaut de beauté.
  Côte à côte (image | app) : `RAPPORTS/MA-DESIGN-2/plan-390-reponse-toleree.png`.
- Plan tél. : rangée KW 1 px plus bas que l'image (suit l'en-tête 1b) — DÉCIDÉ A 07:59Z : pas de @media en px brut dans stil.js.
- Stunden : heure coupée dans la sous-ligne du Verlauf (320–430), identique à la palette ; l'heure entière s'ouvre au toucher — DÉCIDÉ A 07:39Z.
- Stunden : héros « Gesamt Okt.–Nov.: 73:05 h » et Stundenkonto « +3:30 h » de l'image — DÉCIDÉ A 06:24Z : la règle de prod
  `maStundenZeitraum` (12 semaines closes, « seit … ») gagne ; l'image se contredit (barres ≈ 221 h, Soll 240 h).

## PASSATION (RECYCLE après 4ec9074c45) — reprendre ici
1. **Branchement du Plan, sans dupliquer la logique** : MaPlan (App.jsx L20492–L21218) garde TOUS ses hooks et
   fonctions (antworte, wocheOk, saveIst, upLn, sendProblem, askNotif, best = useBestaetigung, lnForm, prob/ptxt,
   istOpen, mcAuf, sakraHeute + Zeiterfassung…). Seul son rendu bascule :
   - L20784 `  return(<>` → `  return MQ2.plan?<Plan k={{…état et fonctions de MaPlan…}}/>:(<>`
   - L21217 `  </>);` → `  </>));`
   - L376 : ajouter `Plan` à l'import `{ MQ2, Stunden }` de ../modules/maDesign2/index.js.
   L'appel L20005–L20010 n'a PAS besoin de changer. Jeton demandé à A pour L20784 + L21217 (L376 déjà accordé).
2. `src/modules/maDesign2/plan/Plan.jsx` (à créer) : partir de PlanBrut.jsx — structure et classes de la conversion,
   valeurs → données de MaPlan (`k`), répétitions → map(), boutons → fonctions de MaPlan. Aucun nouveau branchement
   (A : « visuel seulement jusqu'à la carte des interactions »). Ce que la maquette montre sans source → case vide +
   `MQ2_MANQUE_PLAN`. Inventaire A (maquettes/INVENTAIRE-MA.md) : Fahrgemeinschaft dans la Schicht = vit dans Profil,
   bouton Verfügbarkeit de la semaine vide = nouveau branchement → inertes, listés.
3. Panneau : `Blatt.jsx` (.scrim/.sheet en portail). CSS : `maquette-ruecksetzung.css` AVANT, `plan/maquette-plan.css`
   (AUTO, ne pas éditer), `maquette-anpassung.css` APRÈS. Dark : jetons dans anpassung.
4. Banc à calquer : `__tests__/mq2-stunden.test.js` (aucune classe md- hors de la conversion ; repli MaPlan dans App.jsx ;
   pas d'auth). Bancs Plan existants : src/__tests__/r3637-ma-plan-schirm.test.jsx, r3638-ma-plan-blick.test.jsx,
   hotfix-0311-ma-woche.test.jsx, design-0311/ma-plan-design.test.jsx, lib/__tests__/n303-…, n320-…
5. Captures : `scripts/maquette/captures/` (app, maquette, viewAs, côte à côte) ; vite : `npx vite --port 5179`.
   Résultats dans docs/AUTOPILOT/VT2609/LAUF-4/RAPPORTS/MA-DESIGN-2/.
6. Rouge préexistant sur la base : src/__tests__/r355-ma-schlank-einstieg.test.js ② (signalé à A).
