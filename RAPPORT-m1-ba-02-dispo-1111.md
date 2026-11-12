# RAPPORT M1.ba-02 — audit métier : disposition et planification

Branche `m1/ba-02-dispo-1111`, neuve depuis `origin/coord/train-ecrans-5` @c15b37dde7 (express 32i, en prod).
Modules à moi : `src/modules/einsatzsteuerung`, `dispoteam`, `koordination`, `ketten`, `pflichten`, `gemeinsam`.
Local seulement : build `vite build` sur l'adresse factice `https://bank.supabase.co`, double PostgREST sur PGlite
(`scripts/r33/boot-bank`), Playwright, réseau coupé hors 127.0.0.1. Aucun geste prod ni staging.

## 0. Tâche en plus de M1 : « agenten-responsive-planung »
VERT 11/11 sur la tête de prod (`npx vitest run src/modules/datencenter/__tests__/agenten-responsive-planung.test.jsx`, code 0).
Les deux rouges (a) MaterialWocheRecap et (b) Kraftstoff px sont déjà en prod (train 32d, fontes 15 et 16 : m1/zero-responsive-material @0308fc5d94, m1/zero-responsive-kraft @a1c1bd1c5a).
Rien n'est refait et aucune FAUTE n'est envoyée.

## 0 bis. RECENTRAGE TERRAIN (ordre de Wilfrid, ~21:40Z) : les gestes de la Dispo, de bout en bout
Joués en local, plusieurs profils sur LA MÊME base (PGlite), à 390 px, sur la prod @a8a8357607 (32l). Outil : `scripts/ba-02-dispo/rundgang-dispo.mjs --schritte` (étapes par passage, compteur d'écritures).

| geste | profils | résultat | étapes / preuve |
|---|---|---|---|
| faire le plan de la semaine | Einsatzleiter | MARCHE | Wochenplan KW 46/47, Kasten, Schicht, Planungsassistent ouverts à 390/820/1440 ; « Woche kopieren » refuse proprement une semaine qui existe (« Zielwoche existiert bereits ») |
| ENVOYER le plan | Einsatzleiter | MARCHE | KW 47 : « 4 / 5 haben den Plan noch nicht erhalten » → « Plan an alle senden (4) » → feuille « Einsatzplan an alle Eingeplanten senden? » → Senden. Bandeau soldé en 360–400 ms (3 mesures), écritures 200, 0 erreur |
| voir qui a confirmé / pas | Einsatzleiter + Mitarbeiter | MARCHE | MA › Plan › Nächste Woche › Bestätigen → Dispo : Bestätigungen « Dorian 1/2 · 1 bestätigt », plan « ✓ 0/5 bestätigt · 7:30 h » (0/5 = hommes tout verts, voulu par `wochenBilanz`). Pas de renvoi en boucle : 0 écriture en 20 s après reconnexion (contrôle F-PLAN-09 côté Dispo) |
| refus d'une Schicht → Dispo informée | Mitarbeiter + Einsatzleiter | MARCHE | MA « ✕ Ablehnen » → « Grund (Pflicht) » « Privater Termin. » → Dispo : Team « ✕ ABGELEHNT · Karlsruhe Gbf · Dienstag 17.11.26: Privater Termin. », Bestätigungen « ✕ Abgelehnt: 1 » |
| remplacer un absent | Einsatzleiter | **PARTIEL → corrigé (module) + FAUTE App.jsx** | sans remplaçant proposé nulle part (« Zu tun » : « nichts offen », Planungs-Fälle 0, aucun bouton Ersatz). F-BA02-02 ci-dessous. Avec la ligne App.jsx (worktree local) : « Ersatz vorschlagen » → « → Milan Alder » → « Ersetzen » → plan écrit → le MA voit mardi « frei » |
| déplacer un Einsatz (heure) | Einsatzleiter + Mitarbeiter | MARCHE (règle du 22.10) | 07:00-15:00 → 08:00-16:00 : MA « 🕒 Uhrzeit geändert: 07:00 – 15:00 → 08:00 – 16:00 · Bestätigung bleibt gültig » ; Dispo « ⚠ 1 Änderung noch nicht gesendet », « Plan an alle senden (1) ». Le scénario 09.08 §7 (« ancienne confirmation annulée ») est amendé par l'ordre de Wilfrid du 22.10 (src/lib/woche.js:110, commit f152655bd5) |
| la personne voit le changement | Mitarbeiter | MARCHE | heure changée et Schicht remplacée (« frei ») visibles au téléphone après reconnexion |
| Teamleiter : équipe du jour | Teamleiter | MARCHE | Lage « Heute im Einsatz » (jeudi 12.11 : la seule Schicht est « Ausfallschicht », donc « niemand eingeplant » est juste, vérifié sur la semaine de la bank), Wochenplan en lecture « 🔒 Nur Lesen », Ziele (double clic → 1 Ziel), Überwachung |
| Plan senden HORS LIGNE → reconnexion | Einsatzleiter + Mitarbeiter | MARCHE (une remarque mineure) | réseau coupé dans le banc (requêtes refusées) : toast « Plan für 5 Mitarbeiter: Noch nicht gesendet — wird übertragen, sobald wieder Netz da ist. » ; à la reconnexion, state:msgs part UNE fois (app_state ×3, 0 doublon) ; le MA peut ensuite confirmer. Remarque O2 : la Sendekopie (`planSenden.js:444`, `plan_woche_schreiben_zeile`) n'est pas rejouée. C'est voulu (commentaire l.442 : « un échec … se DIT, et l'homme reste veraltet jusqu'au prochain envoi »), mais le toast dit « bitte erneut versuchen » en même temps que « wird übertragen ». Suggestion, pas faute : rejouer la copie à l'événement `online` |
| avis d'affectation au bon jour | Dispo → MA | FAUX → corrigé par A (047fe30ce) | F-PLAN-11 : mon express est retiré, c'est un doublon |

## 0 ter. RÈGLE BANC NAVIGATEUR (alerte d'A 06:04Z, via M1 ; vérifiée « propre » chez ba-02)
- Le conteneur fournit lui-même VITE_SUPABASE_URL/KEY _PRODUKTION et _STAGING. Tout vite / build / preview / Playwright passe donc par `env -u` de ces 4 variables ; seul STAGING est remis sur l'hôte factice du banc.
- Banc : PGlite seulement, et dans le contexte du navigateur :
  - `page.route` aborte tout hors 127.0.0.1 et l'hôte factice
  - `routeWebSocket(/.*/)` répond lui-même, sans connectToServer
  - `serviceWorkers: "block"`
- Les dist construits sans cette précaution sont supprimés (12.11 06:10Z), y compris le dist/ racine ignoré, daté du 06.11.
- `src/supabase.js:43` met l'URL de prod en repli dans tout bundle : transmis à A par M1 (…ktd6).

## 1. Ne rien refaire : ce qui existe déjà
- Branches vivantes sur mes modules (commits absents de la prod) : a/rev-dispoteam-1111 (14), a/rev-koordination-1111 (L2-1, PR-gf-c-05), m1/t-dispoteam-postfach-1111 (P067-2/3, P057-1), m2/zero-pr-dispo-c-07-1111 (MaFaden), m2/zero-pr-dispo-f-05-1111 (kommRahmen.css), m2/zero-pr-dispo-l-04-1111.
  Je ne touche pas aux fichiers qu'elles modifient. Une faute dans ces fichiers part en FAUTE à leur porteur.
- Les audits de profils de M2 (m2/p-dispo-c, -f, -l) ont déjà trouvé et routé les collisions de la disposition.
  Encore rouges au 32h : PR-dispo-c-01…04 (Fahrgemeinschaft → M1.c-flotte), -05 (planung.js → A.l-f19), -06 (bestaetigung → M1.c-antraege), -07 (MaFaden : branche vivante m2/zero-pr-dispo-c-07), -08 (storage.js → A.l-storage), -09…11 (Unterkunft → M1.r28), -12 (Zeiterfassung → M1.c-zeit), -13 (geduldigesFeld.js → A.l-revue-b) ; PR-dispo-l-01/03 (planung.js → A.l-f19), -02 (supabase.js → A.l-supakv), -04 (useFirmenErgebnisse → M1.c-stat).
  Une seule tombe dans mes modules : PR-dispo-c-07, et elle a déjà sa branche. Je n'en refais aucune.

## 2. Audit métier (Wortlaut → écran)
Source : `docs/ANFORDERUNGEN-WORTLAUT.md`, §« 09.08.2026 — Test final orienté usages réels » (l. 2554–2800, scénarios de l'Einsatzleitung), clause 11 (l. 213), clause 30.

| exigence (Wortlaut) | écran | état | preuve |
|---|---|---|---|
| « ouvrir `Planning semaine` ; aller à la semaine ; ouvrir la Baustelle ; ajouter MA-01…03 ; attribuer la fonction SAKRA ; enregistrer » (l. 2557–2562) | Disposition › Wochenplan | OK | ouvert à 390/820/1440 (einsatzleiter, teamleiter, chefin, master, lohn) ; App.jsx (hors poste) ; NamensWahl `einsatzsteuerung/components/NamensWahl.jsx` |
| « Les trois noms sont non confirmés » (l. 2567) | Wochenplan, compteur « ✓ 0/5 bestätigt » ; Lage « 0/7 Schichten bestätigt » | OK | rundgang 390 px |
| « Refuser uniquement cette Schicht … Einsatzleitung est informée » (l. 2590–2613) | Bestätigungen | OK, une faute connue | PR-dispo-c-06 (bestaetigung, M1.c-antraege) |
| « modifie l'heure 20:00 → 22:00 : ancienne confirmation annulée, Mitarbeiter repasse rouge » (l. 2705–2725) | Wochenplan › Schicht | OK | bancs existants des modules (2956 tests verts) ; hors de mes modules : bestaetigung |
| « Krank → Einsatzleitung = kritisch … choisit un remplaçant » (l. 2737–2759) | Lage « Jetzt erledigen », Ersatzkette | OK | `ketten/components/ErsatzKetteHost.jsx`, bancs ketten verts |
| « Planifier une équipe avec un véhicule dont le TÜV expire … depuis Planung : affectation impossible » (l. 2763–2790) | Fahrgemeinschaft, Auto ↔ Mitarbeiter, QR | OK | `fuhrpark/logic.js` fahrzeugNutzungssperre, appelée par Fahrgemeinschaft (FgVorschlaege, repository.js:84) ; le Wochenplan n'attribue pas de véhicule lui-même |
| clause 11 : « en planifiant, le planner VOIT : qui a le FÜHRERSCHEIN, voiture PRIVÉE, FIRMENWAGEN, voiture VERFÜGBAR » | Wochenplan | OK | App.jsx:7239, :7519, :10467 (puce « kein Führerschein ») |
| clause 30 : « les noms proposés doivent correspondre à la fonction voulue » | NamensWahl, Planungsassistent | OK | bancs einsatzsteuerung verts |
| Koordination : « Aufgabe zuweisen » (créer → valider → retrouver) | Koordination › Alle Aufgaben | OK | geste joué à 390 : formulaire, refus « Titel ist Pflicht » sur formulaire vide, garde `busy` |
| Wortlaut 374/375 : « une fonction requise qui manque rend la Schicht incomplète » ; Planungsassistent « pour chaque poste ouvert, une personne » (concept V2 §3) | Wochenplan › Planungsassistent › Zu tun | **FAUX → corrigé (écran)**, INCOMPLET (calcul, routé) | F-BA02-01 ci-dessous |
| Teamleiter / GF : Ziele « Tag & Woche » (anlegen, abhaken) | Koordination › Ziele | OK | geste joué à 390 (teamleiter) : double clic « Speichern » → 1 seul Ziel (`clientRequestId` gardé) |
| Team Dispo : Chats, Ganzes Team, Alle Mitarbeiter, Schwarzes Brett, Baustellen | bouton du haut « Dispo-Team » | OK | 390 px, 0 débordement, 0 erreur |
| GF : Koordination › Zahlen-Cockpit, Berichte, Überwachung | Koordination | OK (ouverture) | rundgang chefin/master 3 largeurs |
| Wochenplan › Schicht-Details (`SchichtDetail.jsx`) | Wochenplan | NON JOUÉ | le bouton n'est pas atteint depuis la vue téléphone ; prochain tour |

(Le tableau s'allonge au fil des gestes joués : voir §3.)

## 3. Erreurs vues (local, 390 / 820 / 1440 px)
Outil : `scripts/ba-02-dispo/rundgang-dispo.mjs` (rundgang par menu + mode `--schritte` pour jouer des gestes ; erreurs console, requêtes ≥ 400, débordement, écran vide, texte anglais).

Rundgang : 6 profils × 3 largeurs, toutes les vues de planification (einsatzleiter 17, teamleiter 19, chefin 22, master 22, lohn 14, mitarbeiter 3) :
- requêtes en échec (≥ 400) : **0** ;
- erreurs JS / pageerror : **0** ;
- débordement horizontal de la page : **0** (la bande `ZentraleBand` de `gemeinsam` dépasse dans son propre défilement, la page reste à 390) ;
- écrans vides : 0. Boot jusqu'au menu : 0,5 à 1,3 s (bank sans latence).
- Seule console « ERR_FAILED » : Nominatim / Photon (géocodage), coupés par le banc. C'est attendu.

Observations :
- O1 (mineur, hors poste) : à chaque connexion d'un profil Dispo, le toast « Aus dem Wochenplan abgeleitet: 2 Leistungsnachweis(e) · 2 Checkliste(n) » couvre la barre du bas à 390 px pendant quelques secondes (App.jsx:1382, planFolger). Il est passager, et la décision KOMM-11 le tait déjà dans Team. Je ne le route pas.

- O3 (**MAJEURE au téléphone**, hors poste : styles.js) : Schicht-Details à 390 px. Le dialogue (`.modal-bg`, z 50) s'ouvre SOUS la feuille du Kasten (`.k2-detail`, fixed, z 70, @media ≤620px). Or le seul bouton « Schicht-Details » est dans cette feuille. Au téléphone, on ne peut donc saisir ni Kontakte, ni Hinweise, ni Einweisung, ni Unterlagen. Preuve : `elementFromPoint` = `.k2-detail`. FAUTE à A.chef-uniques (bus …232758Z-8o7b) puis v2 (…8o7b remplacé) : `.modal-bg{z-index:80}.phc-voile{z-index:90}` dans le même @media. La v1 seule cachait « Checkliste » et « Kontrolle vorbereiten » (`.phc-voile`, z 60) sous le dialogue. Essayé en local dans un worktree jetable : le dialogue, la Checkliste et Kontrolle vorbereiten passent chacun devant ; 0 erreur.

  - **O3 → MARCHE en prod 32q @d191601795** (express d'A). Rejoué en local à 390 sur 32q fusionné :
    - Schicht-Details : `.modal-bg[z80]`
    - Checkliste : `.phc-voile[z90]` / SECTION.ckl
    - Kontrolle vorbereiten : `.phc-voile[z90]` / SECTION.kvb-block
    - 0 requête ≥ 400, 0 message console

### F-BA02-03 · MAJEURE au téléphone (faute terrain de ba-04, routée par M1) · le plan non envoyé ne se voit pas
- À 390 px (einsatzleiter, chefin, master ; 32q) :
  - « Plan an alle senden (4) » est dans un dépliant FERMÉ, après la grille (y≈1877), sans un mot en haut
  - sans envoi, personne ne voit sa Schicht (planKopie)
  - le bouton existe bien (le geste « Plan senden » marchait déjà, MARCHE plus haut) ; c'est sa visibilité qui manque
- Mon module (`PlanSendenKnopf.jsx`) :
  - au téléphone, le dépliant s'ouvre de lui-même quand n>0
  - nouveau `PlanNichtGesendetHinweis` : « 📨 Plan noch nicht gesendet (n) », même garde et même compte que la ligne ; un clic ouvre le dépliant et amène le bouton
- Banc `ba02-plan-noch-nicht-gesendet-telefon` : 3/4 rouges avant, 4/4 verts après. einsatzsteuerung entier vert.
- Wagon express m1/ba-02-plan-gesendet-1111 @40b030c75c, m1/ba-02-f6-quelle-1111 @264285ad83 (sur 32q, à A : …gehz).
- FAUTE App.jsx de 2 lignes à A.u-app1 (…wpkr) pour monter le signal sous la pill bestätigt. Essayé en local : y=470 sur le premier écran, le clic amène le bouton, le signal disparaît après Senden, teamleiter ne voit rien.

### BA07-F6 · MINEURE (relevée par M1.ba-07) · Entscheidungen : clé brute « dokumente » dans le bandeau « Quelle schweigt »
- Nouveau `koordination/quelleLabel.js` : libellé du menu (`ANSICHT_LABEL`), traduit. Banc rouge → 4/4 vert. koordination 83 fichiers / 883 tests verts.
- Wagon express m1/ba-02-f6-quelle-1111 @264285ad83 (sur 32q).

### Train 33 @8ccb1e3112 (12.11 04:33Z) : fusion et rejeu au banc local
- Les 4 express sont fusionnés avec 33, sans conflit, bancs verts, poussés. RENDU à A.chef-train (…j7jq, 04:41Z) :
  - ersatz c7376e1bec
  - vt26 bbfbd49376
  - plan-gesendet 81e57b2722
  - f6-quelle b45261ecb6
- Rejeu sur 33 + mon lot (390 px, einsatzleiter → mitarbeiter → einsatzleiter) :
  - « Plan noch nicht gesendet » : PARTIEL. Le dépliant est ouvert et le bouton visible sans clic (y=1960), mais il n'y a pas de signal en haut : le montage App.jsx (…wpkr) n'est pas dans 33.
  - remplacer un absent : toujours PARTIEL. Le refus du MA passe (mardi « abgelehnt »), mais le Planungsassistent dit « Zu tun 0 · nichts offen », parce qu'App.jsx ne passe pas `statusVon` à PlanungsPanel (ligne F-BA02-02 chez A).
  - 0 requête ≥ 400.

### Décision d'A (04:57Z, via M1)
- Le 33a est FERMÉ @980ef8b394, pas encore en prod. Il contient ersatz @c7376e1bec, vt26 et la lib l-refus-8 (477, G23).
- Passent au 34, après relecture d'A.chef-uniques et d'A.u-app3 :
  - la ligne App.jsx `statusVon` (F-BA02-02)
  - le montage de PlanNichtGesendetHinweis, avec plan-gesendet @81e57b2722
- « Remplacer un absent » reste PARTIEL jusqu'au 34.
- Quand le 33a sera en prod :
  - git merge
  - poser ma part 477-7.3 (PlanungsPanel `konto`) avec un banc rouge → vert, en express, et citer e10e47c7cd
  - rejeu local de 477-7.3

### 33a / 34 · ersatz sorti, puis ZÉRO ROUGE (12.11 06:20–06:45Z)
- ersatz sorti du 33a (4a6ad7958b) : « der Zähler … zählt den Mangel mit » donnait 3.
  - Cause : double compte. L-REFUS-7 (`sollPostenAnhaengen`) porte un poste virtuel par place manquante (2), et PlanungsPanel y ajoutait son propre manque (1).
  - Corrigé dans m1/ba-02-ersatz2-1111 @509bbfcd03 (avant : @518bb70e88), sur le 33a : revert du revert, puis une seule source de compte. Banc 1 → 2, réécriture déclarée (2 places = 2 points), décision acceptée par M1 ; expect ajouté : une seule liste « Laut Sollbesetzung ».
- Rouges préexistants de mes modules, corrigés (wagons au 34) :
  - ~~m1/ba-02-rot-0611-1111 @8ba5d79afb~~ ANNULÉ : doublon de la réécriture de M1 pour ba-10 (@0bdfd0bc15, déjà dans le 33a @07932fa883, où hotfix-0611 est vert 29/29). La branche ne bouge plus.
  - m1/ba-02-rot-p047-1111 @4fed1d1b5d : p047 rouvre la barre de rubriques que replie le hotfix 88504a86bd (aucune assertion changée) ; son build interne filtre ^VITE_SUPABASE_ et ne réutilise qu'un dist marqué
- Contrôle : 33a + ersatz2 + rot-0611 → einsatzsteuerung + koordination 210 / 2143 verts ; p047 2/2 ; les autres modules du lot étaient verts.
- Bus à A.chef-train : …mlf4 (ersatz2, rot-0611), …ra81 (rot-p047), puis …dymk (les 2 mises à jour).
- 12.11 ~07:10Z · rot-p047 v2 @4abd4751e5 (signalé par M3.chef-perf …qmek : 39 sorties Google du Chromium COMPLET) : executablePath retiré → headless-shell par défaut ; fusion 33a → garde @6dfaaf9adb dans l'arbre ; sous env -u + lanceur-sur.sh (M2) : 2/2 vert, tentatives sortantes : 0. RENDU A.chef-train …6wj1, copie M3.chef-perf …95s5.

### En attente : FAUTE 477-7.3 (de A.chef-lib, à moi)
- `einsatzsteuerung/components/PlanungsPanel.jsx:283` (268 sur prod) : ajouter `konto: ein.relais.kontoId` à `relaisVorschlagen`, pour que la réponse à un relais aille au compte qui a posé la question.
- À POSER SEULEMENT après la mise en prod de la lib a/l-refus-8-1111 @685dc66baf. Au 12.11 00:15Z, elle n'est pas dans le train.
- Reprise de ba-07 (M1, 02:29Z), à rendre à A EN MÊME TEMPS que ma part, sans le réécrire :
  - le commit de ba-07 e10e47c7cd (AssistentFrage.jsx:534, `konto: kontext && kontext.kontoId`, banc ba07-07), sur m1/ba-07-terrain-1111 @300607f811
  - la ligne App.jsx chez A.u-app1 : kontoId dans les 3 `kontext={{…}}`, App.jsx:5971/6165/11215
- Contrôle à 02:30Z : prod = 32q @d191601795, la lib n'y est pas → j'attends.

- Planungsassistent à 820 px (einsatzleiter, 33 + lot) : MARCHE.
  - page 820/820, aucun débordement, 0 erreur
  - 4 onglets (Zu tun, Vorschlag, Vergleich, Einstellungen), chacun ≥ 96×44 px (cibles tactiles bonnes)
- Wochenbilanz à 390 px (einsatzleiter, KW 46) : MARCHE.
  - page 390/390 ; seul défilement propre : la bande ZentraleBand, voulue ; 0 erreur
  - « 4 Erfolgreich · 1 Kritisch » sur 7 Schichten = statut de Durchführung. Ce n'est pas la confirmation (« 1/5 bestätigt » dans le Wochenplan), donc pas de contradiction.

- Rundgang refait sur 33 + lot (12.11 ~05:00Z), einsatzleiter et teamleiter à 390 et 820 :
  - 51 et 53 vues ; 0 requête ≥ 400, 0 erreur JS, 0 débordement de page, 0 écran vide, 0 texte non allemand
  - einsatzleiter à 390 : « PLANUNG › » et « Baustellen-Postfach » marqués non ouverts par le walker. Rejoué en geste direct, le Postfach s'ouvre (Karlsruhe Gbf · KW 46). C'est l'ordre de clic du walker, pas une faute.

## 4. Corrections
### F-BA02-01 · MAJEUR · le Planungsassistent dit « nichts offen » quand la Sollbesetzung n'est pas atteinte
- Vu : Wochenplan KW 46 à 390 px (einsatzleiter). Le plan affiche « ⛔ 7 Schichten unvollständig », et le Planungsassistent « Zu tun 0 · Für diese Woche ist nichts offen. ».
- Cause : « Zu tun » ne lit que les lignes posées avec une fonction et sans nom (`offenePosten`, src/lib/planung/wochenVorschlag.js:62-89). Une fonction de la Sollbesetzung sans ligne n'y entre pas, alors que `schichtLuecken` (src/lib/schichtVollstaendig.js:86) la compte comme un manque. Le cas est prouvé sans réseau : Kasten « 3 × 100 SI », un seul SI nommé → `schichtLuecken` rend « soll · 100 SI · fehlt 2 », `zuTun` rend `punkte: []`.
- Correction (mon module) : `src/modules/einsatzsteuerung/sollZuTun.js` (`sollLueckenDerWoche`, même règle que le rouge du plan). `PlanungsPanel.jsx` nomme le manque (jour, Baustelle, fonction, « n fehlen »), le compte dans le badge « Zu tun », ne dit plus « nichts offen », et indique le geste (« Lege im Plan eine Zeile mit dieser Funktion an … »). Rien n'est écrit, rien n'est retiré : aucun interrupteur nécessaire.
- Banc : `src/modules/einsatzsteuerung/__tests__/ba02-planungsassistent-soll-luecke.test.jsx`, ROUGE 3/5 avant (2 témoins verts), VERT 5/5 après.
- Routé : la partie calcul (le Vorschlag devrait proposer une personne pour ce manque) est dans src/lib → FAUTE F-BA02-01b à A.l-revue-d (bus 20261111T220604Z-M1_ba-02-A_l-revue-d-kclf). Annonce « pris » à A : 20261111T220540Z-M1_ba-02-A-xz4c.

### F-PLAN-11 · MINEURE (geste faux) · l'avis d'affectation pointe sur le mauvais jour — PRIS de M2.audit-plan
- Cause : `src/modules/einsatzsteuerung/planStille.js:73` `const e = alle[0]` ; `weekEinsaetze` suit les Kästen, pas les dates.
- Correction : tri jour → Kasten → ligne avant de prendre le premier Einsatz ; la liste des Schichten de la cloche suit le même ordre.
- Banc : `src/modules/einsatzsteuerung/__tests__/f-plan-11-avis-erster-tag.test.js` rouge 2/4 → vert 4/4 ; le cas de M2 (`woche-ics-avis-fingerprint.rouge.test.js`, partie F-PLAN-11) vert.
- WAGON EXPRESS : m1/ba-02-avis-tag-1111 @07776d297c (bus 20261111T223442Z-M1_ba-02-A-r99l). « pris » : …A-m1em, …M2-h599.

### F-BA02-02 · MAJEURE (geste PARTIEL) · Schicht refusée : aucun remplaçant proposé
- Joué : la Dispo envoie, le MA refuse (Grund), la Dispo est informée, mais rien ne propose de remplaçant.
- Correction (mon module) : `sollZuTun.js` `abgelehnteDerWoche(week, statusVon)` ; `PlanungsPanel` accepte `statusVon` et met la Schicht refusée dans « Zu tun » comme point à remplacer (« Ersatz vorschlagen » → « Ersetzen », écrit en « abgerechnet als », Wortlaut 378). Sans la prop : inchangé.
- Banc : `ba02-abgelehnt-ersatz-zutun.test.jsx` rouge 2/4 → vert 4/4.
- FAUTE à A.chef-uniques (bus 20261111T225534Z-…-mp68) : 1 ligne App.jsx:11324 `statusVon={best.statusVon}`. Preuve faite avec elle dans un worktree local jeté.
- WAGON EXPRESS (F-BA02-01 + F-BA02-02) : m1/ba-02-ersatz-1111 @9a670b300f (bus …A-xh34).

### VT2609 #26 · la ligne Mitarbeiter du Zahlen-Cockpit n'ouvre pas la personne (routée par M1)
- `koordination/components/GfCockpit.jsx` (ex-l.722) : `oeffne("stamm")` sans but, les Stammdaten s'ouvraient sur la liste entière (règle (2) de Wilfrid du 04.09, C-17).
- Mon module : `koordination/stammZiel.js` `stammZielFuer(m)` → `oeffne("stamm", { maId, name })`. Banc `ba02-vt26-cockpit-zeile-zur-person.test.js` vert 3/3 ; avant, le helper n'existait pas et l'appel n'avait pas de but. Le banc C-17 (`agenten-bauD-koordination-frage-und-kacheln.test.js`) est transposé : même porte « stamm », plus la personne ; il n'est pas affaibli.
- FAUTE à A.u-app1 (bus 20261111T231922Z-…-mw5a) : patch App.jsx de 5 lignes, essayé en local (recherche des Stammdaten préremplie « Bertil Bornemann »).

### F-PLAN-11 : express RETIRÉ (décision de M1, 23:02Z)
- Le correctif d'A.l-audit-mix (047fe30ce) part à sa place. Message « RETIRÉ » à A : …A-0s9t. La branche m1/ba-02-avis-tag-1111 reste telle quelle.
- Dans m1/ba-02-dispo-1111, la fusion du doublon est annulée (`git revert -m 1 a3f169dfb2`) : planStille.js = prod, aucun conflit à venir avec 047fe30ce.

### Contrôles demandés par M1
- F-PLAN-09 côté Dispo (32l) : MARCHE (bus …A_chef-lib-n9ik, …A-7im2).
- FAUTE src/lib F-BA02-01b renvoyée à A.chef-lib (A.l-revue-d archivée) : …A_chef-lib-2982, copie A …A-jffa.
- Fautes de m2/audit-plan-1111 hors de mes modules : F-PLAN-01/02/08 sur m2/fix-plan-1111 ; 03–07, 10, 12 chez A.chef-lib. Non refaites.

## 5. Bancs joués
- `npx vitest run src/modules/datencenter/__tests__/agenten-responsive-planung.test.jsx` → 0 (11/11)
- `npx vitest run src/modules/{einsatzsteuerung,dispoteam,koordination,ketten,pflichten,gemeinsam}` → 0 (303 fichiers, 2956 tests, 1 skipped)
- `npx vitest run src/modules/einsatzsteuerung/__tests__/ba02-planungsassistent-soll-luecke.test.jsx` → 1 avant (3 rouges), 0 après (5/5)
- `npx vitest run src/modules/einsatzsteuerung` après correction → 0 (127 fichiers, 1260 tests)
- `npx eslint` sur les 3 fichiers touchés → 0
- `node scripts/v10/lauf4/kontrollen.mjs` → 0 (aucun fichier changé)

### Rouge déjà présent en prod (pas de moi)
- `src/__tests__/lauf4/sceaux-morts-aucun-de-plus.test.js` ② : 3 sceaux morts nouveaux (kanalRepository.senden, unterkunftVertragRepository.stornieren, BEWEIS-* du 26.11 et du 04.12). ROUGE aussi sur origin/coord/train-ecrans-5 @c15b37dde7 nu (worktree séparé). Ce n'est pas mon domaine et je ne touche pas aux fichiers BEWEIS. Signalé à M1.

## POINT D'ARRÊT
(État 4, 12.11 ~00:30 heure locale.)
- Wagons express : m1/ba-02-ersatz-1111 @9a670b300f, m1/ba-02-vt26-1111 @b882114f19, m1/ba-02-plan-gesendet-1111 @40b030c75c, coupé de 32p. L'express avis-tag est retiré.
- En attente chez A : la ligne App.jsx de F-BA02-02, VT26 App.jsx (A.u-app1 …mw5a), O3 styles.js (A.chef-uniques …8o7b), F-BA02-01b.
- Fait : Schicht-Details à 390 (Checkliste et Kontrolle vorbereiten joués, couverts par O3 v2).
- Suivant : le Planungsassistent à 820, puis la Wochenbilanz à 390.
Avant : (État 3, 12.11 ~00:05 heure locale.) Gestes de la liste du RECENTRAGE : tous joués. Wagons express : m1/ba-02-avis-tag-1111 @07776d297c, m1/ba-02-ersatz-1111 @9a670b300f. En attente : la ligne App.jsx de F-BA02-02 (A.chef-uniques), F-BA02-01b (A.chef-lib). Suivant : relancer chaque heure les FAUTES sans « pris » ; gestes hors ligne → reconnexion côté Dispo (Plan senden hors ligne) ; Schicht-Details à 390.
Avant : Fait : bus, ordre, tâche « responsive-planung », carte des branches vivantes, rundgang des 6 profils sur 3 largeurs, geste Koordination. Suivant : gestes du Wochenplan (Planungsassistent, Plan senden, Konflikte), GfCockpit, Teamleiter › Ziele, Team Dispo au téléphone.

### Rejeu sur la prod 33a @bcf6e6d236 (12.11 ~07:30–07:45Z, garde dedans, env -u + piège M2 : N=0)
- Prod fusionnée sur les branches vivantes : plan-gesendet 2e4974398f, f6-quelle b50ebcd30f, ersatz2 c0becf8479, rot-p047 0fa6c08396 ; vt26 déjà en prod.
- vt26 : MARCHE (stammZiel + ba02-vt26 + lv-lose-cockpit, 3 fichiers / 19 verts).
- 477-7.3 : PARTIEL. m1/ba-02-477-73-1112 @0519a771b5 : PlanungsPanel.jsx:268 `konto: ein.relais.kontoId` + cherry-pick -x de ba-07 e10e47c7cd (2a6aa43dc2). Banc ba02-477-73-relais-konto : rouge → vert ; einsatzsteuerung + assistent 139 / 1373 verts. WAGON 34 : A.chef-train …m4ef ; info A.chef-lib …ebqv. Il manque kontoId dans l'objet relais de l'hôte (legacy/App.jsx:11349) : FAUTE à A.u-app1 …lypq. Sans lui, la lib retombe sur le profil.
- conf2 : AD-5 @92e8e9dabf hors prod ; sa fusion sur 33a entre en conflit sur supabase/baseline/manifest-abweichungen.json (union de clés). Fusion annulée ; question à A …s02j. Lecture : ps01 ne refuse la procuration qu'en session MA. J'attends le scénario, le n° de migration et la base.

### T09 · coût sur une Baustelle archivée (FILE commune, 12.11 ~07:45–07:50Z)
- m1/ba-02-t09-1112 @30ffa7dd36 (prod @bcf6e6d236 : devant 1 / derrière 0, merge-tree propre). Interrupteur read_from["verwaltung:kosten_archiviert"], AUS.
- Verwaltung · Kosten : « auch archivierte » + recherche, option et badge « archiviert ». L'imputation n'écrit pas les Stammdaten ; la Rentabilität compte le coût. VerwaltungBereich.jsx garde ses 3113 lignes. Ni App.jsx ni src/lib touchés.
- Banc ba02-t09 : 4 rouges → 6/6 verts. verwaltung + lecteurs de VerwaltungBereich : 196 fichiers / 2096 verts, N=0. RENDU A.chef-train …99mn ; info ba-04 …ejz1.

### T06 · Urlaub accordé : raccourcir ou annuler (FILE commune, voie (A) choisie par M1, 12.11 ~07:55–08:40Z)
- m1/ba-02-t06-1112 @f8eea211cc (base 33b @ed6b4c7ad0). Interrupteur read_from["abwesenheit:aenderung_nach_genehmigung"], AUS par défaut.
- Logique pure aenderung.js (8/8). Portes abwesenheitAenderungTor en fin de repository.js (7 rouges → 7/7). Solde par urlaubStornieren puis urlaubVerbuchen (wirkung.js). Écrans MA et bureau (5/5). Suite large : 3665 verts, N=0.
- Reste : la migration de la garde trg_15v (geste d). Brouillon et banc PGlite prêts (4 rouges → 8/8, les 3 voisins verts) ; j'attends le n° d'A (…a8la). Les liens ④⑧⑩ attendent les artefacts refaits par la chaîne.
- Incident déclaré : 2 bancs de prod parcours-015 lancent le Chromium complet. Sous le piège : 61 sorties Google, 0 Supabase, toutes refusées. Signalé à M3.chef-perf …9kb9 ; ces bancs sont exclus de mes listes depuis. Un build de contrôle a été fait sans env -u (scratch, non servi, supprimé).
- 12.11 ~08:43Z · T06 complet @c328204190 : migration 20261112418450 (n° d'A) et banc PGlite (4 rouges → 8/8) ; voisins de la garde, manifest et migrations : 29 fichiers / 258 verts, N=0 ; écart déclaré dans manifest-abweichungen.json ; doc de l'interrupteur. WAGON 34 à A.chef-train …irui ; relecture A.mig …1bjm.
- conf2 : n° 20261112418430 attribué ; j'attends AD-5 dans origin/a/train34-1112 (absent à @ef68b8ae51). Lecture du scénario à confirmer avec M1.

### conf2 · accord en double (12.11 ~09:10–09:30Z)
- m1/ba-02-conf2-double-1112 @45578705b4, sur origin/a/train34-1112 (AD-5 dedans) : devant 2 / derrière 0, merge-tree propre.
- Migration 20261112418430 (n° d'A) : conf2_stellvertretend_ad5_garde() + trg_15z, sous l'interrupteur AD-5 (AUS = rien n'est lu). Scénario (a) + décision d'A (09:07Z) : procuration nouvelle, ts qui recule et contenu réécrit refusés ; renumérotation, ligne supprimée, ts qui avance et entrée ordinaire passent ; avec schreiben.bestaetigung, tout passe.
- Banc : 9 rouges → 16/16. Voisins : 89 fichiers / 1851 verts, N=0. Manifest déclaré ; conflit d'union résolu à la fusion du 34.
- Laissé à A : c-eventlog ⑤ 82 → 83 (acte de registre). Les écarts m02 qui restent viennent du 34. WAGON …p8fy ; A.mig …zl83.

### Passation et conf2 R2 (12.11 10:30–11:03Z)
- FICHE 10 points envoyée au bus A (lot passation, urgente) : 20261112T103009Z-M1_ba-02-A-7qct, id remis à M1.
- R2 (A.mig …55c5, A.chef-train …xlit, bloquant avant le montage au 35) : sous EIN, un Teamleiter COPIAIT une procuration sur une autre Schicht (la source la gardait). Corrigé : règle ⑤ « déplacée, jamais dupliquée » (pour un même contenu hors ts/quelle, le nombre de Schichten qui le portent dans la clé ne monte pas ; 42501).
- m1/ba-02-conf2-double-1112 @95ccb58dee (ls-remote). 418430 : nouveau md5 7a6c55eaa412d776ea39a17936b6aab5 (ancien a39f3d6b…), non posée.
- Banc : it R2 copie rouge avant (1 rouge / 17 verts), 18/18 après ; déplacement honnête et renumérotation ④ verts avant et après. Voisins 283 fichiers (filtre transitif : 0 navigateur), piège N=0 : 4670 verts ; 2 rouges connus (c-eventlog ⑤ 82 → 83, m02 venant du 34).
- RENDU : A.chef-train …d3wn, A.mig …4aqb (relecture demandée).
- 12:05Z (M1) : A.mig OUI sur 418430 v2 (md5 7a6c55ea…, @95ccb58dee), R2 levée. conf2 FINI de mon côté ; la migration n'est plus touchée. Le rouge c-eventlog ⑤ vient de l'acte de registre du train 35 (trg_15z).
- 12:11Z (M1, règle du propriétaire) : A n'est plus coordinateur. RENDUs et questions : bus --a M2, et M1. A.chef-train, A.mig et A.chef-lib gardent leurs relectures.
- 12:27Z : RENDU conf2 pour le train 35 → A.chef-train …ahfo, copie M2 …i5s0 (tête @95ccb58dee, md5 7a6c55ea…). ba-02 libre.
- 13:10Z : conf2 fusionnée sur la prod @ed7fbec01e → tête @644bf47bd8, md5 418430 inchangé ; 287 fichiers sous le piège, N=0, 4707 verts, 2 rouges déjà connus. RENDU A.chef-train …ig0v, M2 …ul62.
- 13:17Z : NOUVEAU LOT it.fails C, 1re moitié (M2, 13:00Z). Branche m1/ba-02-itfails-c1-1112 sur @ed7fbec01e. PLAN envoyé (M1 …pild, M2 …bo89, A.mig …34zy) : 5 cas sur 11 déjà corrigés en prod (ln-03 par 421930 ; dat-01/02/03 par 421300 derrière interrupteur ; dat-05 par 421970/980) ; 3 migrations neuves (418540 dat-04, 418550 ln-04 ±ln-02, 418560 ln-07) ; décisions attendues : dat-03, dat-05, ln-02, ln-05, ln-07. J'attends le OUI.
### it.fails C, 1re moitié (12.11 13:18–13:35Z), branche m1/ba-02-itfails-c1-1112 @dcb7d1ddac
- OUI de M1 sur le plan. Périmètre (M1 13:19Z) : dat-01 à dat-05, ln-02, 03, 04, 05, 07, 09, 09bis, 10.
- Tests seuls, rouges sans leur migration en prod, verts avec ; sous le piège, N=0 :
  · ln-03 (421930) ;
  · dat-01, dat-02, dat-03 (421300 sous chantier:spiegel_fest) ; dat-03 a son attendu aligné sur 421300 ;
  · ln-09, ln-09bis (421800 sous sakra:schreiben_fest) et ln-10 (421300).
- 418550 ln-04 : migration neuve, greffe des 6 RPC ln_* sur un LN existant, ancienne clé consultée. md5 665f6dea7d17ec24b6b37d86a1cc6028. Banc neuf 9/9 (7 rouges sans le fichier). Voisins 37 fichiers, 374 verts. En relecture chez A.mig (…gmgc).
- 418540 dat-04 : en attente d'A.mig (…iwno). stammdaten.write n'existe pas ; je propose mitarbeiter.write.
- ln-05 : la preuve que le miroir est mort est IMPOSSIBLE (drapeau localStorage par appareil, prod illisible). Rien écrit ; renvoyé à M1.
- dat-05 : diagnostic envoyé (…rzkb). Le banc éteint le déclencheur 421970 (roh = replica), et « = any(segmente) » croît avec le blob (5,9 → 101,8 ms pour 240 appels). Correctif à numéroter.
- ln-02 et ln-07 : décisions du propriétaire, demandées par M1 à M2. Rien écrit.
- 13:40Z : ln-05 reste it.fails, reclassé D (décision M1), constat en commentaire (@d51d057a6b).
- dat-05 : banc corrigé, bloecke() passe par le déclencheur 421970 (@728635d01d). Re-mesure, piège N=0 : MA 43 → 136 ms à vide (3,16), 3,4 sous charge ; l'it reste rouge, donc option (ii). Numéro 20261112418600 (M1). Plan envoyé à A.mig (…083s) : segments en lignes, kommt_vor ne lit plus le tableau. Rien d'écrit avant son OUI.
- 14:26Z : ln-07 418560 (@7b1db602a4, md5 957c37d4…) et ln-02 418610 (@c904f085c8, md5 89e94bdc…, ln_pruefen seule) écrits, chacun sous son interrupteur AUS (chantier:ln_anfrage_empfaenger, chantier:ln_gf_pruefen), avec sa fiche docs/schalter. Bancs rouge → vert, sous le piège, N=0. Voisins : 92 fichiers (0 rouge) et 197 fichiers (0 rouge). lauf4/kontrollen 15/15. En relecture chez A.mig (…gfbr, …p795) ; RENDU à M2.
- dat-05 : banc @728635d01d reverté (@b1dc5d9ff3) car il rendait le CONSTAT instable ; mesure par buffers avec 418600. dat-04 : j'attends le OUI de M2.
### it.fails C · 418540 dat-04 (12.11 14:44–14:58Z), branche m1/ba-02-itfails-c1-1112 @6c5a8c1e81
- Ordre M1 14:44Z (OUI de M2) : portrait d'autrui sous l'interrupteur chantier:foto_eigen, AUS = aujourd'hui.
- EIN : foto:<maId> exige mitarbeiter.write ; foto:d:<email> au titulaire ou à sonder.vollzugriff ; règle MA inchangée.
- KV : déclencheur BEFORE sur app_state (c-eventlog ⑤ +1, 77 → 78, nommé au RENDU) ; bucket : une clause à kv_dateien_schreibbar, corps vérifié avant.
- md5 70182497151e898a6e0876d8b6d95e68 à A.mig (…xe07) ; RENDU M2 (…re6v) et M1 (…gf83).
- Bancs sous le piège, N=0 : foto-eigen 12 verts, dat-storage-bucket 13 verts (dat-04 ×2 retournés), 11 rouges sans le fichier ; m02 vert (9 clés) ; voisins 45 fichiers.
- Verdicts A.mig reçus (…asrd) : 418560 OUI, 418610 OUI. Plan 418600 OUI (…bh3g) : à écrire.
### it.fails C · 418600 dat-05 (12.11 15:00–15:13Z), branche m1/ba-02-itfails-c1-1112 @43f4fdbe10
- Plan OUI d'A.mig (…bh3g). Une table dérivée app_state_datei_segment, tenue par diff ; segmente est gardé ; create or replace des 3 fonctions. md5 cae5029f07dd5a6c967a600354be2475, envoyé à A.mig (…f9ee).
- Lecture par le Mitarbeiter, 60 empreintes : 43 → 42 ms avec 418600 ; 41 → 126 ms sans (contrôle). En buffers : +240 avec, +1440 sans, même compte sur deux runs.
- Écriture de state:lohn : +40 à 60 ms à cause du diff ; signalé à A.mig.
- Banc de parité neuf : 7 rouges sans le fichier. Le CONSTAT de dat-dateien-perf compte maintenant des buffers (les assertions en ms étaient instables, c'est dit au RENDU). L'it.fails de dat-05 est retourné.
- Défaut trouvé : w4-reihenfolge était rouge depuis 418550 (dans l'ordre B, lot L 111200 écrasait la greffe de ln_einreichen). Corrigé dans le banc (NACH_32), sans changer de migration.
- 69635980a8 : la fiche ln-07 dit qu'EIN ouvre une vraie lecture (note d'A.mig). c-eventlog ⑤ : la ligne 418540 a été envoyée à A.chef-train (…v0q5).
- Les 14 cas sont traités. Tous les md5 sont chez A.mig ; restent en attente les verdicts sur 418540 et 418600.
- 15:17Z, 418600 v2 (@d955be1bf5, md5 c23a65bd0397312b0f4a98e9a9c38177, remplace …f9ee) :
  · Question de M1 sur le coût d'écriture de la paie. 418600 n'a pas d'interrupteur ; le coût touche les 12 clés du WHEN.
  · v1 : 18 418 blocs par écriture de state:lohn, contre 311 sans 418600. v2, diff par except : 508 (réécriture identique) et 773 (1 % d'ids changés). Un banc vérifie au plus 3 fois le monde sans 418600.
  · Les anciennes assertions en ms restent en commentaire.
  · Acte de registre envoyé à A.chef-train (…8nhq) : c-eventlog ⑤ +1 et w4 NACH_32 +418550 +418600. Je ne le valide pas.
  · J'attends les verdicts.
- 15:30Z, 418600 v3 (@0bce51dbd2, md5 a9d3beeaec7ec5198a1aa4d81c9ceb1a, remplace v1 et v2) :
  · Garde posée (OUI de M1) : la réécriture identique de state:lohn lit 335 blocs, contre 319 sans 418600 (1,05×).
  · 1 % d'ids changés : 810 blocs contre 300. Une autre clé : 194 contre 191.
  · 68 voisins : 873 verts. Le seul rouge est c-eventlog, avec le +1 de 418540 déjà inscrit à l'acte de registre.
  · J'attends les verdicts d'A.mig sur 418540 et 418600 v3.
- 16:00–16:25Z, base du train 35 (a/train34-1112 @c502a3e5b3) fusionnée par merge dans itfails-c1 (@bb24837776). Conflits : w4 NACH_32 et le manifeste ; les deux côtés gardés.
  · Règle M1 16:00Z : plus jamais npx. Je l'ai déclarée : un téléchargement de vitest 5.1.0 à 07:09Z, dans un worktree sans node_modules (faux 0 du piège). Cache supprimé ; lock et node_modules inchangés.
  · 136 voisins, lancés par ./node_modules/.bin/vitest, proxys des outils retirés, piège à 0 : 1 875 verts. Le seul rouge est c-eventlog, 83 au lieu de 82, le +1 de 418540.
  · Borne M2 en buffers (@645825f8b0) : la lecture avec 418600 reste sous 1,2 × la prod nue (2862 / 2407 = 1,19). Écriture de state:lohn, en blocs : identique 340 / 324, 1 % changé 815 / 305.
  · Les md5 n'ont pas changé : 418540 70182497…, 418600 a9d3beea…. J'attends les OUI d'A.mig avant le RENDU 35.
### Lot p099 parcours-015 (12.11 16:36–16:42Z), branche m1/ba-02-p099-parcours015-1112 @eb39276c6f (depuis la prod c502a3e5b3)
- La garde _garde-p015.mjs est la 1re ligne du beforeAll des 2 bancs navigateur parcours-015. Elle refuse : hors du lanceur-piège ; un proxy d'outil à côté du piège ; une VITE_SUPABASE_* réelle ou de staging.
- Banc garde-p015 (node, jsdom absent du dépôt) : 17 verts, 2 rouges sans la garde. Piège : 0. Les bancs navigateur n'ont pas été lancés.
- RENDU 35 envoyé à A.chef-train, copie M2 et M1 (…xvit). 418600 v3 y est marquée « à ne pas monter » tant qu'A.mig n'a pas rendu son verdict.
- Deux points signalés : conflit prévisible avec m1/ba-14-p015-garde-1112 (mêmes fichiers) ; « npx vite build » reste dans ces 2 bancs (hors lot).
### Train 36 · union des gardes parcours-015 (12.11 17:16–17:20Z), m1/ba-02-p015-union-1112 @b7701b1567 (sur c502)
- Fusion par merge de ma garde p099 (@8fd65bcd40) et de celle de ba-14 (@76c86006ba). Le conflit d'une ligne par banc est résolu en gardant gardeP015() en 1re ligne.
- Les bancs ne lancent plus « npx vite build » : ils passent par ./node_modules/.bin/vite build (viteBin, avec test -x). L'env du build sort de bauUmgebung : proxys d'outils retirés, piège gardé, NODE_USE_ENV_PROXY=1.
- Banc de garde : 23 verts, 2 rouges quand les bancs passent encore par npx. Piège : 0. Bancs navigateur non lancés.
- Avant : 418540 OUI d'A.mig (…g5ke). p099 @8fd65bcd40, la garde refuse aussi sans NODE_USE_ENV_PROXY=1. Mon lanceur est vérifié : bon ordre, piège gardé.
- Fichiers gardés en lecture seule dans $S/garder-rt/ (39 fichiers, sha256).
