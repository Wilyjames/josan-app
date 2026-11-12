# RAPPORT — m1/ba-01-ma-1111 · M1.ba-01, audit métier de l'application Mitarbeiter (téléphone)

Ordre de M1 (ordres-ba/ORDRE-M1.ba-01.md, 11.11 ~21:30Z). Branche neuve depuis `origin/coord/train-ecrans-5` @c15b37dde7 (express 32i),
fusion (merge) de la tête 32j @ba579f7185. Local seulement : aucun geste prod/staging, aucune ouverture de l'app en ligne.
Domaine : Heute, Tabbar, Einsatz du jour (Plan/Schicht), Einreichen, Profil, Suche, Team MA, Tank, Material.

## 1. Ne rien refaire — ce qui était déjà fait (cité, pas refait)
- Responsive / 31 tailles téléphone-iPad-bureau : `a/hotfix-ecrans-ma-1111` (RAPPORT-a-hotfix-ecrans-ma-1111.md), fondu : 633 verts / 15 rouges (recherche Team 40 px, laissée par A).
- Vidéo MA (`a/video-ma-1111:video-ma/Defauts-vus-dans-l-app.md`, 30 défauts V-01…V-30), déjà corrigés au train : V-01 (lot-m, bauAktiv), V-03/V-07/V-08 (t-mateam 5), V-12/V-13 (wagon 32), V-15 (material), V-16 (demo), V-21 (c-antraege), V-25 (l-revue-c 9), V-26 (c2e1af4539 : nom du fichier AU, état, « Datei entfernen » ; texte sous le bouton fixe mesuré vert par le hotfix écrans), V-28 (App.jsx, dae69344b3).
- Vidéo encore ouverte, hors de mes modules (citée, non touchée) : V-22 part App (liens Problem/Kann nicht/Notfall 2000 px plus bas, App.jsx → A.u-app2, bus 20261111T090054Z), V-24 Glocke (notifications), V-27 écran document (dokumentation), V-29/V-30 (Profil chargé ~1 s ; nom réel au pied de la connexion → AuthGate, compte A).
- Fautes reçues par les anciens postes M1.c-ma1 / M1.c-ma2 / M1.t-mateam (jamais traitées, sessions archivées) : reprises ici, voir §3.
- PR-ma-f-03 (retour ferme la feuille) et PR-ma-f-05 : pris par M2.fix-profils-off-ma (bus) — non refaits.
- S-KOMM-30 (team_tausch_lesen sans borne) : appelant `src/modules/anforderungen/tauschRepository.js:87` (pas à moi), migration 20261111423410 de M2.s-chantier pas encore posée par A — rien à faire côté MA avant la pose.
- PR-ma-l-06 (team_fuer_dich_lesen lu deux fois) : au parcours local, 1re ouverture de Team = 1 seul appel `team_fuer_dich_lesen` (walk2) — tenu.

## 2. Audit métier — EXIGENCE → écran → verdict
Profils concernés : Mitarbeiter (tous), Sakra/SAS/BÜP (Mitarbeiter qui portent le LN et l'info complète), vue empruntée (Nur-Ansicht, clause 162). Teamleiter/Dispo/Lohn/GF n'ont pas l'app Mitarbeiter (clause 550 : comptes séparés dès la porte).

| Exigence (Wortlaut) | Écran / fichier | Verdict |
|---|---|---|
| l.10 « chez le mitarbeiter … un menu dédié à l'anfrage du carburant … choisir le Schicht, adresse de départ » | onglet Tank, `src/modules/maB3/TankMa.jsx`, `kraftstoff/components/KraftstoffAnfrage.jsx` | OK |
| l.118/120 Besonderheit : Startadresse, choix libre du véhicule | KraftstoffAnfrage (Startadresse, Fahrzeug) | OK (V-12 : pré-remplissage exact, wagon 32) |
| l.21 Bestätigung versionnée : changement après confirmation → re-confirmer | Plan, `maDesign2/plan/Plan.jsx:414,572,759` (« Geändert — bitte neu bestätigen ») | OK |
| (558) ① rien avant « Plan senden » ; ② passé jamais bestätigbar ; ③ « le geste de la semaine dit toujours Wochenplan bestätigen » | Plan.jsx:236 | **FAUX → corrigé** (disait « Ganze Woche bestätigen ») ; ①② tenus par `einsatzsteuerung` (banc hotfix-0611) |
| l.46 message groupe aux gens de son Schicht, ou privé | Team, fil de Baustelle + « Privat schreiben » (`maTeamB1`), Plan → nom → chat privé (KOMM-12) | OK |
| (552)(554) la Schicht porte le matériel, l'unité, le statut du jour ; qui a la voiture ; Sakra/SAS/BÜP tout | `maDesign2/plan/Plan.jsx:163` → `schichtModell(…, wochen: data.weeks)` (`lib/planNachricht.js:131,205`) | OK (554 sans citation dans WORTLAUT-ABDECKUNG : la preuve est `src/lib/__tests__/wortlaut-552-die-schicht-des-mitarbeiters.test.js`) |
| (331) le Mitarbeiter signale un écart | Heute « Abweichung melden » (feuille, `MaAbweichungMelden`) | OK |
| (209-10) Fahrzeug-Anfrage depuis le profil, le Fuhrpark notifié | Profil, `ma-profil/ProfilMaquette.jsx:284,649` (`fuhrparkRepository.fahrzeugAnfrageStellen`) | OK |
| (197-5) Fahrzeug-QR self-service (Übernahme/Rücknahme par QR) | `?fz=` → `MaFahrzeugPanel` monté hors onglet (App.jsx:20049), feuille protocole | OK |
| Material-QR, Übergabe am Einsatzort, « bei mir » | onglet Material, `maB3/MaterialMa.jsx` | **FAUX → corrigé** : V-14 (MAJEUR, prod) un tap d'aperçu disait « QR-Code ersetzt » ; V-17 saut en haut |
| Heute : portes des tâches (LN, PSA, Unterweisung, Aushang) mènent au geste | `ma-design/heuteBasis.js`, `maHeute/aufgabenQuellen.js`, `ma-design/MaHeuteTor.jsx` | **INCOMPLET → corrigé** côté modules : V-20 (LN → SA Schicht) complet ; V-19 (PSA) et V-18 (Unterweisung/Aushang) prêts, branchement App.jsx routé à A |
| (557) ③ Heute : salutation, prénom, date, prochaine Schicht comme porte | `ma-design/MaKopfTor.jsx:133`, MaHeute « Nächste Schicht » | OK |
| Heute : la carte de la semaine dit vrai | `ma-design/MaHeute.jsx:503` | **FAUX → corrigé** : « Ab morgen · 2 Schichten » un mercredi libre, avec lundi/mardi passés |
| (556) Josan jamais en tête | `JOSAN_IN_DER_REIHE = false` (`lib/planung/dispoReihenfolge.js:102`), bande en fin de page | OK |
| Notfall : « Meinen Standort senden » une fois ; « Kann nicht » sans cloche fantôme (collisions, PR-ma-c-03/-04 MAJEURS) | `maDesign2/plan/planGesten.js` | **FAUX → corrigé** |
| (162) la Mitarbeiter-Ansicht regarde, n'agit jamais | `nurLesen` partout (Plan, Team, Einreichen `NUR_ANSICHT_EINREICHEN`) ; Team : le groupe ne s'ouvre pas en vue empruntée (`teamStartUnter`) | OK |
| (447)(494)(495) barre du bas qui respire, app aérée | Tabbar (`maTabbar`), hotfix écrans MA | OK (validé 498) |
| Einreichen : Krank (AU), Urlaub, Tausch, Problem, Material, Vorschuss, Gespräch, Sonstiges ; pièce jointe envoyée | `ma-einreichen/MaC2Einreichen.jsx`, `ma-c2-verdrahtung.js` | OK |
| l.12 « chaque info importante … aperçu pro Tag, pro Woche, pro Monat » | Stunden (`maDesign2/stunden`, `monate.js` : Woche/Monat), Plan (semaine), .ics | OK |
| Retrouver / exporter : ses Schichten dans son agenda | Plan « .ics » (`Plan.jsx:165`, `buildICS`) | OK |
| Demandé mais absent côté Mitarbeiter (liste de la vidéo) : « Nachrichteninfo » (qui a lu), réglage de langue dans l'app, aide « installer l'app », LN par photo | — | MANQUANT, non tranché ici : aucune clause du Wortlaut ne les exige au Mitarbeiter (la langue suit la fiche, `spracheVon`) ; listés pour M1 |

## 3. Fautes trouvées / corrigées / routées
| n° | Faute | Fichier | Statut | Banc (rouge avant → vert après) |
|---|---|---|---|---|
| PR-ma-c-03 MAJEUR | 3 taps « Meinen Standort senden » = 3 Notfall + 9 cloches | maDesign2/plan/planGesten.js | corrigé : verrou `standortLaeuft`, GPS borné (timeout 15 s, filet 20 s) | `maDesign2/__tests__/ba01-meldung-verrou-verdict.test.js` 3 rouges → 8 verts |
| PR-ma-c-04 MAJEUR | cloche envoyée pour un message refusé (setMsgs false) | planGesten.js | corrigé : verdict attendu ; Absage reproposée avec son texte (`eingabe.vorgabe`, « Erneut senden ») | même banc |
| V-20 | « N Leistungsnachweise offen » → semaine en cours | ma-design/heuteBasis.js, MaHeuteTor.jsx | corrigé (q.onSchicht, déjà câblé par l'hôte) | `ma-design/__tests__/ba01-heute-tueren-v18-v20.test.js` 7 rouges → 8 verts |
| V-19 | PSA : feuille ouverte en haut, section repliée 2000 px plus bas | maHeute/aufgabenQuellen.js, maDesign2/plan/Plan.jsx | modules prêts (abschnitt « psa » → section ouverte et montrée) ; App.jsx doit transmettre `abschnitt` → RENDU FAUTE à A | même banc |
| V-18 | Unterweisung / Aushang « Lesen » → liste Team | maTeamB1/teamZiel.js (`teamStartUnter`), TeamMaB1.jsx, ma-design/MaHeute.jsx, MaHeuteTor.jsx | modules prêts (Team s'ouvre sur le groupe / le Brett) ; App.jsx : `onTeamGruppe`, `onBrett` → RENDU FAUTE à A | même banc + `ba01-app-heute-tueren-patch.test.js` (le patch s'applique une fois) |
| V-14 MAJEUR (prod) | tap d'aperçu Material → « QR-Code ersetzt », rien ne s'ouvre | maB3/MaterialMa.jsx, maB3/materialZiel.js | corrigé : `artOeffnenId` (QR en vigueur) ; scans inchangés | `maB3/__tests__/ba01-material-v14-v17.test.jsx` 4 rouges → 6 verts |
| V-17 | après « Ja, alles erhalten » saut en haut | maB3/MaterialBlattUebergabe.jsx, MaterialMa.jsx | corrigé : `onFertig` → « bei mir » / carte Übergabe | même banc |
| BA-01 (neuve) | Heute « Ab morgen · 2 Schichten » un mercredi libre, Schichten passées | ma-design/MaHeute.jsx | corrigé : « Ab morgen » seulement dimanche libre, sinon « Diese Woche » | `ma-design/__tests__/ba01-heute-ab-morgen.test.jsx` 1 rouge → 2 verts |
| BA-02 (neuve) Wortlaut 558 ③ | « Ganze Woche bestätigen » au lieu de « Wochenplan bestätigen » | maDesign2/plan/Plan.jsx | corrigé (WOCHENPLAN_KNOPF) | `maDesign2/__tests__/ba01-wochenplan-bestaetigen-558.test.js` 1 rouge → 2 verts |
| F22b | `/* global process */` en doublon (no-redeclare) | maDesign2/__tests__/audit1111-wochenbalken-zeitumstellung.test.js | corrigé (commentaire ordinaire) | eslint des 13 modules MA : 0 erreur |
| P007-2 | borne de largeur de la bulle du fil Team | `ma-app.js` généré (styles, compte A) + palette-zu-modul.cjs | non touché : fichier de styles → reste chez A.u-styles | — |

## 4. Erreurs vues — parcours local
Outil : `vite build` (Supabase factice `bank.supabase.co`) + double PGlite `scripts/r33/boot-bank` (monde de banc inventé), Playwright,
compte `p-rolle-mitarbeiter@bank.test`, tout appel hors 127.0.0.1 abandonné et compté. Tailles 390×844, 820×1180, 1440×900.
Onglets : Heute, Plan, Stunden, Team (+ pastille), Tank, Material, Profil (bureau ; au téléphone par le menu de tête).
- Appels hors 127.0.0.1 : **0**. Erreurs console / pageerror : **0** (seul avertissement : « Service Worker registration blocked by Playwright », voulu). Requêtes ≥ 400 : **0**. Défilement horizontal : **0**. Écran blanc / squelette restant : **0**. Textes anglais (Loading, Cancel, Choose File, undefined, NaN, Invalid Date…) : **0**. Dates ISO visibles : **0**.
- Temps jusqu'à l'app après connexion : 821 ms (390), 1 543 ms (820), 1 513 ms (1440) — banc local, sans latence réseau.
- Lectures en double : au démarrage 10× GET app_state + 5× rpc app_state_eigen_viele_lesen (clés différentes, regroupées ; repli RLS « GET puis RPC eigen » de `src/lib/storage`, compte A — voulu, pas une faute) ; Tank : 4 + 3 (même motif).
- Faute vue à l'écran : BA-01 (« Ab morgen »), corrigée.

## 5. Écrans construits
Aucun écran neuf : toutes les exigences du domaine ont leur écran ; les écarts étaient des portes et des mots (§3).

## 6. Bancs joués (codes nus)
- `npx vitest run src/modules/maDesign2/__tests__/ba01-meldung-verrou-verdict.test.js` → rouge avant 1, vert après 0
- `npx vitest run src/modules/ma-design/__tests__/ba01-heute-tueren-v18-v20.test.js` → 1 / 0
- `npx vitest run src/modules/maB3/__tests__/ba01-material-v14-v17.test.jsx` → 1 / 0
- `npx vitest run src/modules/ma-design/__tests__/ba01-heute-ab-morgen.test.jsx` → 1 / 0
- `npx vitest run src/modules/maDesign2/__tests__/ba01-wochenplan-bestaetigen-558.test.js` → 1 / 0
- `npx vitest run src/modules/ma-design/__tests__/ba01-app-heute-tueren-patch.test.js` → 0
- Après fusion de 32j : `npx vitest run` des 13 modules MA (+ src/ma) → 286 fichiers, 1 203 tests verts, code 0
- `npx eslint` des 13 modules MA → 0 erreur
- `vite build` → 0

## 7. Migrations
Aucune.

## 8. POINT D'ARRÊT
Wagon 1 (ba-01 1 → 6) vert sur la tête 32j fusionnée. RENDU FAUTE App.jsx (V-18/V-19 : `abschnitt`, `onTeamGruppe`, `onBrett`, patch dans
`src/modules/ma-design/patchs/ba01-app-heute-tueren.js`) et RENDU WAGON à A sur le bus. Suite possible : rejouer les gestes d'écriture
(Einreichen, Tank, Material) au banc local avec deux appareils (collisions) ; V-22/V-24/V-27/V-29 restent à leurs propriétaires.

## 9. RECENTRAGE TERRAIN (ordre de Wilfrid ~21:40Z, transmis par M1) — les gestes, joués de bout en bout en local
Banc : app bâtie (Supabase factice) + double PGlite, compte Mitarbeiter, Playwright ; outils dans `docs/BA01-MA-1111/outils/`
(`gesten.mjs` + scénarios `g1`…`g6`, `walk.mjs`). Téléphone 390 × 844 d'abord ; confirmer, Krank et « Kann nicht » rejoués en 820 et 1440.
Chaque geste : bouton visible → écriture au serveur (code 200/201) → relu après rechargement → avis à qui doit le voir.

| Geste | Verdict | Ce qui a été vu (390 px sauf mention) |
|---|---|---|
| Se connecter (onglet Mitarbeiter, e-mail, mot de passe) | MARCHE | app prête en 0,8 s ; « Ersteinrichtung ansehen (erste Anmeldung) » au Profil |
| Voir son Einsatz du jour / de la semaine | MARCHE | Heute (prochaine Schicht, semaine), Plan KW par KW, feuille de la Schicht (Sakra, équipe, véhicule, matériel) ; « Ab morgen » faux corrigé (BA-01) |
| CONFIRMER SON PLANNING | MARCHE (390/820/1440) | Plan › « ✓✓ Wochenplan bestätigen » → `state:conf2` + `state:conf` + avis Dispo + Verlauf ; après rechargement « bestätigt », la bande « 2 Schichten warten » a disparu |
| Pointer (heures réelles) | MARCHE, réserve | Schicht passée › « Zeiten erfassen » → « Ist-Zeit gespeichert — Einsatzleitung prüft », relu « Ist wird geprüft ». Réserve : l'écriture annexe `state:zeitbefunde` reçoit 403 (RLS) au banc — clé absente du monde de banc (insertion directe) ; à vérifier sur une base où la clé existe (propriétaire zeitbefund / M2.s-paie). Présence « Ich bin vor Ort » non jouable : aucune Schicht le jour du banc |
| Retard / empêchement | MARCHE (390/820/1440) | « Kann nicht — Einsatzleitung informieren » → Absage dans `state:msgs` + cloche ; « Problem auf dieser Baustelle melden » → message + avis ; chat privé au Sakra : message écrit, relu |
| Urlaub beantragen | MARCHE | Team › Anträge & Belege › Urlaub › dates › « Urlaub beantragen » → `state:antraege`, `team_eingang_melden`, avis |
| Krank melden | MARCHE (390/820/1440) | « Krankmeldung senden » → `state:antraege` + avis « kritisch » à la Dispo ; « gute Besserung » |
| Envoyer photo / justificatif (LN) | MARCHE | Plan › « hochladen » (PDF) → fichier + `state:ln` ; relu « LN: hochgeladen ✓ » après rechargement |
| Joindre le Sakra / Teamleiter | MARCHE | feuille de la Schicht › « Chat » → fil privé, message envoyé ; « Anrufen » (tel:) affiché seulement si la fiche porte un numéro — le Sakra du banc n'en a pas (donnée) |
| Changer son mot de passe | MARCHE | Profil › Neues Passwort › « Passwort speichern » → « Passwort geändert » ; nouvelle connexion avec le nouveau mot de passe : OK |
| Sans réseau puis reconnexion (Krank) | PARTIEL → FAUTE routée | avec le service worker (prod) : Team et le formulaire s'ouvrent hors ligne, « 3 Änderungen warten — nichts geht verloren » ; à la reconnexion la Krankmeldung part UNE fois (pas de doublon) MAIS la ligne de Verlauf mise en file est rejouée en écriture directe de `state:eventlog` → 403 → le Mitarbeiter lit « 1 Eingabe vom Server abgelehnt — Verlauf — keine Berechtigung. Nicht gespeichert » alors que sa Krankmeldung EST enregistrée (risque de la renvoyer) ; l'entrée Verlauf « antrag_eingereicht » est perdue. Cause dans `src/lib/verlauf.js` (logEreignis : le repli « KV refusé → table », l.437-444, ne joue qu'en ligne) et `src/lib/storage.js:2372` (verweigertBeiseitelegen) → RENDU FAUTE à A.chef-lib. Capture : `docs/BA01-MA-1111/offline-reconnexion-faux-refus.png`. Sans service worker (première visite jamais en ligne) Team ne s'ouvre pas hors ligne (`offline-sans-sw-team.png`) : attendu, le Vorrat du SW le couvre |
| Tankbeleg | non joué ici | domaine ba-05 (Tankantrag → Beleg) ; l'entrée « Tankbeleg » de la feuille mène bien à l'onglet Tank |

Aucun geste BLOQUÉ dans les modules MA. Fautes prises en plus (bus « pris par M1.ba-01 », 20261111T215729Z) :
- BA09-F1 (M1.ba-09) : deux fils de la même Baustelle, deux semaines, indiscernables → le titre porte la période (`maTeamB1/chatsZeilen.js:87`) ; vu au banc : « Karlsruhe Gbf · 09.11. – 11.11. » / « Karlsruhe Gbf · 16.11. – 18.11. ».
- T7 (M2.audit-komm) : « Köln » lu comme LN (`chatsZeilen.js:159`, borne Unicode).
- Banc : `maTeamB1/__tests__/ba01-chatszeilen-f1-t7.test.js` rouge avant 1 (2 tests), vert après 0 ; maTeamB1/B2 79 fichiers verts.

Note §7 : les commits ba-01 1 à 7 portent une ligne « Claude-Session » (l'ordre d'origine la permettait ; M1 l'a retirée à 21:33Z). Déjà poussés : laissés (aucun force-push). À partir de ba-01 8, aucune ligne de signature.

## POINT D'ARRÊT (mis à jour)
Wagon 2 = ba-01 8 (F1, T7) + outils et tableau des gestes. FAUTE Verlauf hors ligne → A.chef-lib. Suite : relancer la faute chaque heure jusqu'à « pris » ; rejouer « pointer » sur une base où `state:zeitbefunde` existe.

## 10. Deux points tranchés (demande de M1, 22:19Z)
1. **Ist-Zeit → `state:zeitbefunde` 403 : ARTEFACT DU BANC, pas un refus en prod.** La clé fait partie des clés « en part » du Mitarbeiter
   (`src/lib/kvEigen.js` EIGEN_SCHLUESSEL ; serveur : `app_state_eigen_spec`, lecture/écriture par `app_state_eigen_lesen/_schreiben`, dernière
   règle posée 20261111111700 lot L, projecteur AUS). Le client n'écrit « en part » qu'une clé lue « en part » ; le monde de banc n'avait PAS de
   ligne `state:zeitbefunde` → insertion directe → RLS 403. Rejoué avec la ligne présente (comme en prod, `docs/BA01-MA-1111/outils/g9.mjs`) :
   `app_state_eigen_schreiben state:zeitbefunde` 200, version 1 → 2, l'entrée d'un collègue conservée, `state:ist` porte l'heure saisie, Verlauf
   « zeitbefund_ist_gesetzt ». **Pointer : MARCHE.**
2. **Confirmer son planning et F-PLAN-09** (planKopie.js:51, M2.audit-plan ; correctif A.chef-lib `a/f-plan-09-1111` @c0f20ca59f).
   Mon premier jeu ne passait pas par la copie : le monde de banc n'envoie jamais le plan sous le régime de la copie. Rejoué sur la vraie chaîne
   (kopieStempeln = Plan senden → packWeek → jsonb PGlite → unpackWeek → weltFuerMa / zellUrteil / zelleBestaetigbar), banc
   `docs/BA01-MA-1111/bancs/ba01-fplan09-ma-bestaetigen.rouge-bis-f-plan-09.test.mjs.txt` (4 tests) :
   - sur 32j @ba579f7185 : **2 rouges** — sa case inchangée se juge « kopie » (la Dispo le voit « veraltet », « Plan senden » lui renvoie, et à
     tous) et l'app la reconstitue depuis la copie ; **2 verts** — la case reste confirmable, et ce qu'il confirme a le même contenu que la case
     du plan (sa confirmation tient) ;
   - avec `src/lib/planKopie.js` de a/f-plan-09-1111 (copie locale, non commitée) : **4 verts**.
   Verdict du geste : le Mitarbeiter PEUT confirmer (le bouton agit et la confirmation tient), mais après chaque relecture la Dispo le croit
   « veraltet » et renvoie le plan → renvois et cloches en série, et un refus se rouvre (bestaetigung/logic.js:297, M2). Rien à corriger dans
   les modules MA : le correctif de A suffit ; à fondre au plus tôt.


## 11. Train 32l en prod (M1, 22:28Z) — banc F-PLAN-09 activé
- `git merge origin/coord/train-ecrans-5` @a8a8357607 (express 32l : F-PLAN-09 + hotfix Team) → 8e13926036, sans conflit.
- Banc de preuve remis dans la suite : `src/modules/ma/__tests__/ba01-fplan09-ma-bestaetigen.test.js` (le .txt sous docs/ retiré) :
  **4 verts** sur cette tête (vitest 0). Suites MA (ma, ma-design, maDesign2, maTeamB1, maB3, maHeute) : 441 fichiers, 2921 verts, 0 rouge ; eslint 0.
- Geste « confirmer son planning » après Plan senden + relecture serveur : **MARCHE** (plus de « veraltet » fantôme).

## POINT D'ARRÊT (32l)
Tête = commit « ba-01 11 ». Suite : relancer FAUTE BA01-LIB-1 (Verlauf hors ligne → 403 faux refus) jusqu'à « pris » ; rejouer hors ligne
« confirmer le planning » et « pointer » puis reconnexion (g5 sur le modèle offlineSw).

## 12. Hors ligne puis reconnexion : confirmer et pointer (g10, SW actif, 22:33Z)
| Geste | Verdict | Constat |
|---|---|---|
| Confirmer son planning hors ligne → reconnexion | **PARTIEL** | La confirmation part (state:conf2 201, state:conf 200 en part, reste « bestätigt » après rechargement), MAIS faux « 1 Eingabe vom Server abgelehnt — Verlauf » (même cause que FAUTE BA01-LIB-1). Capture `offline-bestaetigen-faux-refus.png`. |
| Pointer (Ist-Zeit) hors ligne → reconnexion | **BLOQUÉ** | Refus immédiat, rien en file, rien au serveur. Toast de Lohn-Manager (« abgeschlossene Schicht », « Grund ist Pflicht ») : `zeitbefund/repository.js:147` abschlussKontext traite « Monatsabschluss illisible » comme clos, même pour le mois en cours (H3 b). Capture `offline-ist-refus.png`. |
URGENT BLOQUANT TERRAIN envoyé à M1.c-zeit (propriétaire zeitbefund), cc A et M1 (bus 20261111T223423Z), proposition : mois en cours ou futur → pas de lecture du Monatsabschluss (jamais clos). Hors de mes modules : non touché.

## POINT D'ARRÊT (22:35Z)
Ouvert, chez d'autres : BA01-LIB-1 (A.chef-lib) ; pointer hors ligne (M1.c-zeit). Reste à rejouer : Einreichen photo/Beleg hors ligne → reconnexion ; tailles 820 et 1440.

## 13. Pointer hors ligne : corrigé (décision M1 22:37Z) — WAGON EXPRESS
- M1.c-zeit archivée → M1 me confie `zeitbefund/repository.js` abschlussKontext. Branche **m1/ba-01-zeit-offline-1111 @b611892fbc** (depuis 32l, devant 1, merge-tree 0).
- Prémisse corrigée : le mois COURANT peut être fermé (abschluss Q15). Règle posée : mois futur → jamais clos ; mois en cours → relâché seulement
  appareil HORS LIGNE + dernière valeur connue « pas clos » ; mois passé / lecture tombée en ligne → H3 inchangé.
- Banc `zeitbefund/__tests__/ba01-ist-offline-laufender-monat.test.js` 1 → 0 ; voisins 146 fichiers 0 ; suite complète : 16 rouges, tous rouges aussi sur la prod 32l (ou de charge) — aucun propre.
- Navigateur : hors ligne « Noch nicht gesendet » → reconnexion : state:ist et state:zeitbefunde écrits une fois. **Pointer hors ligne : MARCHE** (avec le wagon).

## 14. Einreichen (LN) hors ligne → reconnexion : PARTIEL (g10 offlineLn)
Plan › « hochladen » › formulaire LN › PDF joint, appareil hors ligne → « Keine Verbindung zum Server — bitte Internet prüfen und erneut versuchen »,
rien en file ; reconnexion : rien ne part, « LN: fehlt ». Le refus est honnête (rien de perdu en silence), mais le bandeau « Kein Netz — Deine
Eingaben werden gespeichert und später gesendet » juste au-dessus promet le contraire. Le Mitarbeiter doit refaire le geste avec du réseau.
Formulaire LN = src/legacy/App.jsx (upLn, compte A) → signalé à A ; pas de file d'envoi de fichiers hors ligne (chantier, pas un correctif express).
Capture `offline-ln-keine-verbindung.png`.

## POINT D'ARRÊT (00:35Z)
Ouvert chez d'autres : BA01-LIB-1 (A.chef-lib, Verlauf hors ligne → faux 403) ; LN hors ligne (A, App.jsx). Wagon express zeit-offline chez A.
Reste : gestes en 820 et 1440.

## 15. Gestes en 820 et 1440 (en ligne, même monde de banc, 00:40Z)
| Geste | 820 | 1440 | Preuve |
|---|---|---|---|
| Confirmer le planning (KW 47) | MARCHE | MARCHE | « Alle offenen Schichten bestätigt ✓ », conf2 201 + conf 200 en part |
| Pointer (Ist-Zeit) | MARCHE | MARCHE | « Ist-Zeit gespeichert — Einsatzleitung prüft », zeitbefunde en part 200 |
| Kann nicht | MARCHE | MARCHE | « Absage gemeldet — die Einsatzleitung plant um » |
| Problem melden | MARCHE | MARCHE | « Problem gemeldet — Einsatzleitung & Cockpit sind informiert » |
| Krank | MARCHE | MARCHE | « Krankmeldung gesendet — gute Besserung! » |
| Urlaub | MARCHE | MARCHE | « Antrag gesendet », eigen_schreiben_eintrag state:antraege 200 (1440 rejoué au bouton exact, g11 urlaubExakt : le marcheur g3 ne cliquait pas) |
| LN hochladen | MARCHE | MARCHE | « LN: hochgeladen ✓ », tient au rechargement |
| Chat Teamleiter | MARCHE | MARCHE | message envoyé (chat:konv 201) |
| Passwort | MARCHE | MARCHE | « Passwort geändert » |
Remarque mineure (390 aussi, sans effet pour le Mitarbeiter) : à l'ouverture d'un fil encore vide, `rpc/team_reaktionen_lesen` → 403 (le serveur
refuse un fil qui n'existe pas encore, migration 20261108260700 l.154-156) ; `chat/useReaktionen.js` l'avale en silence ; une ligne rouge en console.
Piste (hors de mes modules) : ne pas lire les réactions d'un fil sans message (`stand === 0`). Scénario `docs/BA01-MA-1111/outils/g11.mjs` chat403.

## POINT D'ARRÊT (00:45Z)
Tous les gestes en ligne MARCHE en 390/820/1440. Hors ligne : Krank et Confirmer PARTIEL (BA01-LIB-1, A.chef-lib), LN PARTIEL (BA01-APP-2, A),
Pointer MARCHE avec le wagon express m1/ba-01-zeit-offline-1111 @b611892fbc (chez A). Rien d'autre d'ouvert dans mes modules.

## 16. T-02b (M2.audit-transverse, reçu 21:58Z, traité 00:45Z) — plancher du mot de passe dans le Profil MA
`ma-profil/ProfilMaquette.jsx:228` savePassword acceptait 6 caractères (AuthGate.jsx:974 : 10). → `p1.length < 10`, « Passwort: mindestens 10 Zeichen ».
Banc `ma-profil/__tests__/profil-maquette.test.jsx` « T-02b » : 1 (9 caractères atteignaient updateUser) → 0 ; la contre-épreuve de la garde savePassword
passe à 11 caractères. Banc de M2 T-02 : ProfilMaquette et AuthGate verts, reste rouge `src/legacy/App.jsx` (~3602, ~21651) = compte A.
Reçu aussi : M1.ba-10 juge « confirmer » PARTIEL (écran figé jusqu'au rechargement, bestaetigung/hooks.js wocheBestaetigen, routé par ba-10) — mon
marcheur relisait après rechargement, d'où MARCHE ici ; à retenir PARTIEL tant que le patch de ba-10 n'est pas fondu.
M1.ba-04 a porté la même règle hors ligne dans durchfuehrung avec une fonction partagée `abschluss/monatUnlesbar.js laufenderMonatOffline`
(m1/ba-04-chantier-2-1111) : au train, une seule des deux formes à garder (A).

## POINT D'ARRÊT (00:50Z)
Wagon 4 = ba-01 16 (T-02b). Ouvert ailleurs : BA01-LIB-1 « pris » par A.chef-lib (→ A.l-refus lot 7), BA01-APP-2 (A), T-02 App.jsx (A).

## 17. Décision (b) du 06.11 (H3) et pointer hors ligne — demande M1 22:44Z
La décision (b) (abschluss/monatUnlesbar.js, en tête) : « un mois qu'on n'a pas pu lire n'est pas un mois ouvert » → règle du mois clos aux gestes.
L'express (m1/ba-01-zeit-offline-1111 @e51ed6b216) la RESPECTE pour les mois passés et pour toute lecture tombée appareil en ligne ; il ne la lève
que pour le mois futur (jamais fermable, Q15) et pour le mois courant appareil hors ligne si la dernière valeur connue ne le dit pas clos
(le mois courant PEUT être fermé, Q15 — d'où la condition). Bancs gardiens : P012-3 et ba01-ist-offline-laufender-monat (3 gardes).
La Durchführung relit elle-même le Monatsabschluss (durchfuehrung/repository.js:167 korrekturKontext) : PAS couverte par mon express ;
M1.ba-04 y a porté la même règle (m1/ba-04-chantier-2-1111 @4024c6ef8c).
BA09-G7b = V-19 (modules faits ; reste la ligne App.jsx BA01-APP-1, signalée à A.u-app1 00:47Z).

## 18. Cas réels du terrain (liste M1 00:41Z) — banc local, 390 px, horloge du navigateur figée (Playwright clock)
| Cas | Verdict | Constat |
|---|---|---|
| 1. Nuit à cheval sur minuit (Di 10.11 20:00–04:30) | **MARCHE** | 19:50 « BEGINN IN 10 MIN » + « Ich bin vor Ort » → check-in sur le jour de DÉBUT (ref `09.11-15.11.26:0:1`) ; 23:30 et 02:30 « LÄUFT · NOCH … » , check-in gardé. Paie (chaîne réelle `lib/lohn.js lohnVoll`, Ist au format écrit par l'app) : Ist 22:00–06:10 → 460 min payées, Nachtzuschlag recalculé sur l'Ist (7,5 h ; plan 6 h) ; un Ist sans `st:"ok"` n'est pas pris (le plan paie). Capture `cas1-nacht-0230.png`, scénario g12. |
| 3. Deux Schichten le même jour, deux Baustellen (Mo 09.11 Karlsruhe 07–15 + BÜ Wiesloch 16–20) | **MARCHE** | 15:30 : Heute montre la suivante (« BEGINN IN 30 MIN. 16:00 – 20:00 BÜ Wiesloch », check-in) et « Weitere Schichten : Karlsruhe 07:00-15:00 » ; Plan : les deux cartes ; deux Ist distincts (`_0_0_0`, `_1_0_0`). Captures `cas3-*.png`, g13. |
| 2a. Planning modifié après confirmation — HEURE seule (07–15 → 06–14) | **MARCHE selon la règle décidée** | Carte « 🕒 Uhrzeit geändert: 07:00 – 15:00 → 06:00 – 14:00 · Bestätigung bleibt gültig » ; pas de reconfirmation demandée. C'est la règle R34 · B5 (bestaetigung/logic.js:216, « réponse du propriétaire 27.10 », ordre du 22.10 : une heure changée ne périme pas la confirmation, elle se VOIT). Si M1/Wilfrid veut une reconfirmation sur l'heure aussi, c'est une décision, pas une faute. Capture `cas2-uhrzeit-geaendert-bleibt-gueltig.png`. |
| 2b. Planning modifié après confirmation — LIEU (Karlsruhe → Bf Bruchsal) | **MARCHE** | Heute « Schicht bestätigen » ; Plan « 1 Schicht wartet auf deine Antwort », carte « neu zu bestätigen · Geändert: Baustelle — bitte neu bestätigen » ; l'ancienne confirmation ne compte plus ; reconfirmation → « bestätigt » aussitôt. Capture `cas2-neu-zu-bestaetigen.png`, g14 (AENDERUNG=ort). |
Limites du banc : la Dispo est jouée par le chemin de données de « Plan an alle senden » (semaine du serveur → `kopieStempeln` → `plan_woche_schreiben` + clé `plan:week`), pas par son bouton : la Mitteilung (state:msgs / push) que ce bouton envoie aussi n'est pas vérifiée ici.
Artefacts du banc (pas des fautes) : (a) `rpc/ma_status_melden` 403 « Nur für Mitarbeiter. » au check-in — la table `public.mitarbeiter` du monde de banc est vide, `profiles.mitarbeiter_uuid` reste nul ; en prod ce statut dépend du lien profil→Mitarbeiter (non lisible d'ici) ; le check-in lui-même s'écrit (sonstige_antraege 200). (b) une Schicht ajoutée à une semaine confirmée « à l'ancienne » (conf v1 seule, graine du monde) s'affiche « bestätigt » ; avec une confirmation faite dans l'app (conf2), elle repart « offen » (logic.js:185).

## POINT D'ARRÊT (01:15Z)
Faits : cas 1, 2, 3. Reste : 4 (MA nouveau, premier jour : onboarding → première Schicht après « Plan an alle senden »), 5 (changement de téléphone / reconnexion : rien perdu, rien en double).

## 19. Cas réels 4 et 5 (liste M1 00:41Z)
| Cas | Verdict | Constat |
|---|---|---|
| 4. MA nouveau, premier jour (« Mia Probe », inventée, setupOk:false + compte) | **MARCHE** | 1er login : FirstLogin « Willkommen, Mia! 👋 » (Geburtstag › Notfallkontakt) → « 🚀 Los geht's! » → « Willkommen an Bord! Profil eingerichtet ✓ », setupOk écrit. Planifiée SANS envoi : rien ne s'affiche (bon). Après « Plan an alle senden » : Heute « Nächste Schicht: Mo., 07:00 · Karlsruhe Gbf », Plan KW 47 carte « offen » → « Wochenplan bestätigen » → « bestätigt ». Captures `cas4-*.png`, g15. |
| 5. Changement de téléphone / reconnexion | **MARCHE pour les données, PARTIEL pour le message** | Téléphone A : Ist + Urlaub en ligne, puis Krankmeldung SANS réseau. Téléphone B (stockage neuf) : voit l'Ist (« Ist wird geprüft ») et l'Urlaub ; la Krank n'y est pas (elle attend sur A). A retrouve le réseau : la Krank part UNE fois ; rechargement de A : rien de rejoué (antraege : Urlaub ×1, Krank ×1 ; Ist 20:15 ×1). MAIS hors ligne A disait « Krankmeldung gesendet — gute Besserung! » (en plus de « Kein Netz ») : le MA qui change de téléphone la croit envoyée. → FAUTE BA01-APP-3 à A.u-app1 (App.jsx:19764), patch d'une ligne VÉRIFIÉ au navigateur sur copie locale non commitée (« Noch nicht gesendet — wird übertragen … » hors ligne, « Antrag gesendet » en ligne inchangé). Capture `cas5-telefon-b.png`, g16. |
Banc : la « Plan an alle senden » du banc écrit aussi `state:wa` (registre « envoyé à », planSenden.js:441) — sans lui une semaine future reste invisible (zellUrteil l.182) ; g14 `dispoAendertUndSendet` le fait désormais.

## POINT D'ARRÊT (01:20Z)
Liste M1 00:41Z faite (cas 1-5). Ouvert chez A : BA01-APP-1 (onBrett, G7b), BA01-APP-2 (LN hors ligne), BA01-APP-3 (Krank hors ligne « gesendet »), T-02 App.jsx ; BA01-LIB-1 pris (A.l-refus lot 7).
Au « TRAIN 33a en prod » : merge + rejeu pointer hors ligne.

## 20. BA06-B2 (M1 00:46Z) — Krank d'un MA sans Vertrag → Lohn-Monat
Un essai valide (g17 krankOhneVertrag). Le navigateur Lohn lit la Krank « genehmigt » 1 s après la confirmation, sans recharger (rpc/app_state_eigen_viele_lesen) :
pas de lecture périmée, src/lib/storage hors de cause. Mais la ligne du Lohn-Monat (November 2026) ne montre ni « 🤒 Krank » ni « unbezahlt (kein Vertrag) »,
même après rechargement → domaine lohn (kategorienAusDaten/katJe → LohnBereich.jsx:1329/1336), trace envoyée à M1.ba-03, M1.ba-06, M1.
Capture `ba06-b2-lohn-nach-reload.png`. (Banc : une Krank seedée de Milan Alder aux mêmes dates — les deux premiers passages l'avaient confirmée par erreur, écartés.)

## 21. Express 2 (décision M1 02:08Z ; fautes trouvées par M1.ba-03b, bus …z2sz) — m1/ba-01-ma-express2-1111 depuis 32q
| Faute | Correctif | Banc | Navigateur (390, monde de banc) |
|---|---|---|---|
| « Meine Vorschüsse » disait « 300,00 € genehmigt » après une coupe partielle | `antraege/logic.js vorschussAbzugText` (sur `abzugStand`, aucun chiffre changé, mots via `t` = tt chez l'écran) ; `MaSonstigeAntraege.jsx` la montre sous le motif (`data-testid="ma-vorschuss-abzug"`) | `antraege/__tests__/ba01-vorschuss-abzug-sichtbar` 4 rouges → 4 verts | « 💶 Vorschuss 300,00 € genehmigt · ✂ 226,81 € abgezogen (11.2026) · 73,19 € offen — fällig 15.12.2026 » — capture `express2-vorschuss-abzug.png` |
| Stunden : le MA voyait 18:57 h, le Lohn-Monat 10:57 h (Nachtschicht 10.11 retenue, D2) | `maDesign2/stunden/Stunden.jsx` : `konstatWartet` (= `lib/lohn.js konstatOffen`, la question de la paie), source « zählt erst nach Prüfung » ; Netto, Gesamt et Stundenkonto sans elle ; part à part `ma-stunden-konstat`. Affichage seul | `maDesign2/__tests__/ba01-stunden-konstat-offen` 4 rouges → 4 verts ; `rmh0-ma-sieht-8h` : 3 textes épinglés mis à jour, même intention (minimum au Netto, jamais au Konto) | « NETTO-ARBEITSSTUNDEN 10:57 h · zählt erst nach Prüfung +8:00 h » = Lohn-Monat 10:57 h ; la ligne du 10.11 « Nacht · zählt erst nach Prüfung 8:00 » — capture `express2-stunden-konstat.png` |
Suites : antraege + maDesign2 + zeitbefund + lohn : 521 fichiers / 4630 verts ; eslint 0. Suite complète : en cours (worktree). Scénario `docs/BA01-MA-1111/outils/g18.mjs`.

## POINT D'ARRÊT (03:55Z)
- EXPRESS2 `m1/ba-01-ma-express2-1111` @a97b2e8c09 (Vorschüsse : ce qui est retenu et quand ; Stunden : les heures en attente de constat). RENDU envoyé à A.chef-train et A à 02:51Z.
- Suite complète sur la tête du wagon : 16 fichiers rouges. 15 sont déjà rouges sur prod 32q (vérifiés sur un worktree prod). Le 16e, ext21/papierkorb-stufe2, est vert seul : il échoue sous la charge. 0 rouge introduit. Résultat envoyé à 03:54Z.
- Ensuite : attendre « TRAIN 33a en prod ». Alors git merge, puis rejeu au banc LOCAL du pointer hors ligne et de Ganze Woche bestätigen.

## 22. TRAIN 33 en prod @8ccb1e3112 — 33a (04:38Z)
- Les deux branches express sont fusionnées avec 8ccb1e3112 (git merge, sans conflit, aucun banc réécrit) et poussées :
  - `m1/ba-01-ma-express2-1111` @38b434b077 : bancs antraege, maDesign2, ma, zeitbefund 575/575 verts ;
  - `m1/ba-01-zeit-offline-1111` @fc5d2885ef : bancs zeitbefund 47/47 verts.
- RENDU envoyé à A.chef-train à 04:38Z, copie à A.
- Rejeu au banc LOCAL (vite + Playwright, monde de banc inventé) sur une tête locale non poussée, ffbe8d7621 = les deux têtes fusionnées :

| Geste | Verdict | Détail |
|---|---|---|
| Ganze Woche bestätigen | MARCHE | « 2 Schichten warten » → « ✓✓ Ganze Woche bestätigen » → « Alle offenen Schichten bestätigt ✓ » ; la bande disparaît et ne revient pas après rechargement. Capture `t33-ganze-woche-nach.png` |
| Pointer hors ligne | MARCHE (saisie) / PARTIEL (reconnexion) | Hors ligne : Ist enregistré, « Noch nicht gesendet — wird übertragen ». En ligne : `state:zeitbefunde` passe en version 2 et l'entrée d'un collègue reste. Reste le faux « 1 Eingabe vom Server abgelehnt — Verlauf » (state:eventlog 403) : c'est BA01-LIB-1, pris par A.chef-lib, non couvert par le TRAIN 33. Capture `t33-pointer-offline.png` |
| Stunden | MARCHE | « zählt erst nach Prüfung +8:00 h » ; la Schicht de nuit du 10.11 est marquée et n'est pas comptée dans le net (10:57 h). Capture `t33-stunden.png` |
| Meine Vorschüsse | MARCHE | « ✂ 226,81 € abgezogen (11.2026) · 73,19 € offen — fällig 15.12.2026 ». Capture `t33-vorschuss.png` |

## POINT D'ARRÊT (04:50Z)
33a rendu, rejeu local fait. Ouvert chez d'autres : LIB-1 (A.chef-lib), APP-2 et APP-3 (A). J'attends le prochain train.
- Fusion de 8ccb1e3112 dans `m1/ba-01-ma-1111` : un conflit dans `src/modules/maDesign2/plan/planGesten.js`. Le TRAIN 33 porte sa propre version de PR-ma-c-03/04 (commits zero 96fa4c97ed et 022f1e2c99) ; ba-01 1 en avait une autre.
  - Résolution : la structure de la prod est gardée (verrou horodaté, `urteil` avec try/catch), et j'y remets ce que vérifie le banc ba-01 : avis « NICHT gespeichert » (err) ; Kann nicht qui se rouvre avec le texte tapé ; filet de 20 s (STANDORT_SPERRE_MS 60000 → 20000, et `timeout: 15000` sur getCurrentPosition).
  - Aucun banc n'est affaibli : les bancs ba01-meldung-verrou-verdict, pr-ma-c-03 et pr-ma-c-04 sont tous verts sans changer leurs expect ; maDesign2 donne 69 fichiers / 250 tests verts.
- 04:47Z, correction demandée par M1 : le passage du verrou Notfall de 60 s à 20 s et le timeout GPS de 15 s étaient MES choix, pas la valeur de la prod. Remis à la valeur de la prod 33 (STANDORT_SPERRE_MS = 60000, pas de timeout).
  - Le banc ba-01 « GPS muet » suit maintenant la valeur de la prod : il avance l'horloge de 60 s au lieu de 20 s, avec le même nombre d'expect. Réécriture déclarée.
  - Ce qui reste de ma fusion par rapport à la prod : sur un refus, un avis err, et Kann nicht qui se rouvre avec le texte tapé.

## 23. Alerte d'A, 06:04Z (HeadlessChrome sur le realtime prod) : vérification
- Ici, rien pendant la fenêtre de l'alerte : aucun navigateur ni vite/preview ne tourne, et le dernier rejeu navigateur s'est arrêté vers 04:43Z.
  Le walker `gesten.mjs` coupe tout sauf 127.0.0.1 et le faux bank.supabase.co (route.abort). Le realtime est simulé par routeWebSocket, sans connectToServer.
- Constat : le conteneur porte des variables VITE_SUPABASE_*_PRODUKTION. Mes builds de banc ne surchargeaient que STAGING, donc les dist locaux contenaient aussi l'URL de prod (jamais appelée, jamais servie hors 127.0.0.1).
  Les 5 dist sont supprimés. Règle de build désormais : `env -u VITE_SUPABASE_URL_PRODUKTION -u VITE_SUPABASE_KEY_PRODUKTION VITE_SUPABASE_URL_STAGING=https://bank.supabase.co VITE_SUPABASE_KEY_STAGING=sb_publishable_bank npx vite build …`.
- Bancs navigateur suspendus jusqu'au feu de M1.
- 06:09Z : M1 donne le feu pour reprendre les bancs navigateur, à des conditions.
  - Les 4 VITE_SUPABASE sont retirées, ou mises sur le faux hôte, au build.
  - Le réseau est coupé hors 127.0.0.1, websockets comprises.
  - `serviceWorkers: "block"` toujours : dans `gesten.mjs`, le mode SW=1 est retiré. Les gestes hors ligne « avec service worker » ne se rejouent donc plus tels quels.
  - Rappel : src/supabase.js garde l'URL de prod en repli ; c'est le blocage réseau qui protège.
- 06:10Z : M1 autorise SW=1, seulement pour les bancs hors ligne qui exigent le service worker. Les 3 conditions sont dans `gesten.mjs` :
  1. SW=1 est refusé (exit 4) si le dist contient un hôte supabase réel. Le build met PRODUKTION ET STAGING (URL et KEY) sur le faux hôte, après `env -u` des 4 variables.
  2. Les routes sont posées au niveau du contexte : `ctx.route` et `ctx.routeWebSocket`.
  3. Les requêtes coupées vers un hôte étranger sont comptées (`fremd`). Le banc échoue (exit 3) si ce compte n'est pas 0, au départ comme à la fin ; le compte est écrit dans gesten.json.
  Essai : g4 offlinekrank avec SW=1 sur un dist « faux hôte » : exit 0, fremd = 0. Partout ailleurs, SW reste bloqué.

## POINT D'ARRÊT (06:33Z)
- Branches toutes vertes :
  - `m1/ba-01-ma-1111` @9114ab7d05 (audit-1111 A3 : fixture de 11 caractères, réécriture déclarée) ;
  - express 33a @38b434b077 et @fc5d2885ef.
- dist/ : après chaque reprise, `rm -rf ./dist`, puis rebâti avec `env -u` des 4 variables et le faux hôte. C'est le hook session-start qui rebâtit dist/ avec les variables du conteneur ; signalé à A.
- À faire au « 33a en prod » :
  - git merge dans les 3 branches ;
  - rejeu local du pointer hors ligne : LIB-1 est dans le 33a (l-refus-7, d603bec26d), donc le faux 403 du Verlauf doit avoir disparu ;
  - rejeu de Ganze Woche, Stunden, Vorschüsse.

## 24. Lot neuf (07:00Z) : défauts 3 et 4, branche `m1/ba-01-edge-version-1112` @cb8c4f9dbd
- **3)** FUNKTION_VERSION montée : admin-accounts v17, notify v13, backfill v2.
  - Registre `supabase/functions/FUNKTION_VERSIONEN.json` : sha256 de chaque source sans sa ligne de version ; la première entrée = la prod 33.
  - Banc `m1-ba01-edge-version` : 4 rouges avant, 19 verts après.
  - AUS-02..05 (@9639cf7574) est fusionné dans le wagon : ces commits ne sont pas dans la prod 33. Ils apportent 2 rouges (rollen-liste, n463 ⑦), signalés à M2.
- **4)** Fiche `docs/ops/auth-uri-allow-list.md` :
  - liste prod exacte : apex et www, chacun nu et en `/**` ;
  - le staging va dans la liste de son propre projet ;
  - commande GET config/auth pour A ; rien lu en prod ;
  - le banc `redirect-ursprung` garde la fiche vraie.
- RENDU WAGON envoyé à A (…070559Z).
- Nouvelle règle navigateur d'A (06:55Z) : `gesten.mjs` n'est plus lancé. Le rejeu du 33a passera par vitest, avec la garde 6dfaaf9adb et `env -u` des 4 variables.

## POINT D'ARRÊT (07:07Z)
J'attends le 33a en prod : fusion dans les branches, puis rejeu vitest du pointer hors ligne (LIB-1 doit avoir disparu) et des autres gestes. J'attends aussi la réponse de M2 sur ses 2 rouges.

## 25. Lot Unterkunft « Problem melden » = cas (07:08Z, ordre de M1, FAUTE de ba-05) — `m1/ba-01-unterkunft-probleme-1112` @1340945cc7
- Interrupteur `unterkunft:probleme_fall` ; fiche `docs/schalter/unterkunft-probleme-fall.md`.
- Migration 20261112071200 (numéro provisoire) : projecteur `uk_probleme`. Le MA ajoute et lit SES cas et ne clôt rien ; le domaine Unterkunft lit et clôt tout.
- Client : melden, erledigen, « Gemeldete Probleme » au bureau, « Meine Meldungen » chez le MA, photo facultative.
- src/lib : kvEigen.js et echtzeitKarte.js, posés avec l'accord d'A.chef-lib.
- Bancs : PGlite 8, client 7, écran 4 (rouge→vert) ; 3 bancs réécrits, déclarés.
- RENDU à A …073703Z. Reste 1 rouge (backup-portee) : porteur de backup.js demandé à A, ainsi que le n° de migration.

## POINT D'ARRÊT (07:40Z)
J'attends d'A le n° de migration et le porteur de backup.js, et de M1 le « 33a en prod » (@bcf6e6d236 ?).
Ensuite : fusion, puis rejeu vitest (Ganze Woche, pointer hors ligne — LIB-1 —, Stunden, Vorschüsse).

## §26 — T03 aligné sur concepts/T03.md (07:50Z)
- Branche m1/t03-1112, même tête que m1/ba-01-unterkunft-probleme-1112 : @b38ad03b14.
  - Sur la prod 33a : 0 derrière, 6 devant. merge-tree propre.
- Interrupteur renommé `unterkunft:meldung_status`.
- Statut `in_bearbeitung` ajouté (Übernehmen, commentaire), ce qui donne le cycle offen → in_bearbeitung → erledigt. Un banc de cycle complet a été ajouté, plus un banc d'écran.
- Bancs : 166 fichiers, 1585 tests verts, sous le piège, 0 sortie.
- ROUGES, à cause de la clé : backup-portee et r25-dichtigkeit. Il manque la clé dans src/lib/backup.js, dont le porteur est inconnu : question posée à A dans le RENDU …074916Z-5y2z, avec le numéro de migration définitif.

## POINT D'ARRÊT (07:50Z)
- T03 : j'attends d'A le porteur de backup.js et le numéro de migration. Le wagon reste bloqué tant qu'il est rouge.
- En cours : T10 (Kaution, Schlüssel, Zustand bei Ein- und Auszug). Lire travail/concepts/T10.md. Branche m1/t10-1112, partie de la prod @bcf6e6d236.
- À suivre : T42, puis nwSendetRef (branche séparée depuis la prod, wagon 34).
- Avant chaque reprise : `rm -rf ./dist`.

## §27 — 12.11, 07:50–10:00Z : T10, T42, banc navigateur MA, ma-propre, eslint
| Ligne | Branche @tête | Base | Verdict | RENDU (bus) |
|---|---|---|---|---|
| T03 | m1/t03-1112 @4611e727c3 | 41e9dfc9f7 | BLOQUÉ : backup.js:279 chez A.chef-lib (FAUTE …ta53) ; migration 20261112418420 | …074916Z-5y2z |
| T10 | m1/t10-1112 @7de99897b9 | 41e9dfc9f7 | prêt, interrupteur éteint | …084139Z-8du0 |
| T42 | m1/t42-1112 @edc16dc1b3 | 41e9dfc9f7 | prêt ; DÉFAUT prod : dossier 4 nuits / prix 5 | …095234Z-t0gi |
| Banc navigateur MA | m1/ba-01-ma-browser-1112 @6274b96da3 | 41e9dfc9f7 | MARCHE (3/3, headless-shell, N=0) | …081333Z-dqoi |
| MA propre | m1/ba-01-ma-propre-1112 @d6037fbe43 | 41e9dfc9f7 | MARCHE ; remplace cette branche (8 signatures) | …095304Z-2xok |
| eslint nwSendetRef | m1/ba-01-eslint-profil-1112 @7c75c0bd7e | 41e9dfc9f7 | MARCHE ; conflit train34 l.129/130 (résolution donnée) | …095956Z-6see |

- Incident 09:15–09:55Z, déclaré (…093436Z-7spn) :
  - Le balayage ma-propre, sous le piège mais avec l'ancien filtre, a lancé le Chrome complet. Il est passé par des aides de la 33b : harnisch.mjs, tank-buehne.mjs, _browser.js.
  - Le piège a refusé 198 CONNECT Google ; 0 vers Supabase.
- Depuis : un filtre transitif des imports, `sans-navigateur.mjs`, s'applique à TOUTE liste, et chaque lot affiche « tentatives sortantes : 0 ».
- A juge l'incident. Les aides de la 33b sont confiées à ba-14.

## POINT D'ARRÊT (10:00Z)
- Tout est poussé, tous les RENDU sont faits sauf T03, qui attend A.chef-lib pour backup.js.
- En attente : la décision d'A sur l'incident, l'accord de backup.js, puis la ligne suivante de la file (ordre de M1).
- À chaque reprise : `rm -rf ./dist`. Toute liste de bancs passe par sans-navigateur.mjs et par le lanceur-piège, avec N=0 exigé.

## §28 — 12.11, 10:00–11:40Z : fiche 10 points, T51 · W5 (NT-Antrag)
- Fiche 10 points : sur le bus à A, au format de la consigne (…ftl7, M1 en copie …qfun). Elle remplace …8jcu.
- W5, branche `m1/t51-w5-1112` @00912d7154 (base prod @41e9dfc9f7, W3 @4a3c363f29 fusionné à la demande de M1). Fichiers : src/modules/projekte seulement.
  - `ntAntrag.js` (pur) : J = max(R, W) lu du Tracker, sans recalcul (E6) ; K = 0 refuse (§8-1) ; arrondi commercial ; pont `ntAntragEingang` vers losTracker.
  - repository.js :
    - nachtragErfassen + nrKunde + clientRequestId ; nachtragAendern + nrKunde ;
    - nachtragStatus = le texte de la prod ;
    - `antragDatumFestschreiben` : la date se fige au PREMIER PDF (E11, propriétaire).
    - Lignes citées conservées (858 = 827 + 31 en fin de fichier).
  - export.js (fin de fichier) : `ntAntragDokument`, `ntAntragPdf`. components/TrackerAntrag.jsx, piloté par ses props.
  - Bancs W5 : 46/46. Après la fusion de W3, 177 fichiers sous le piège, N=0 : 2109 verts.
- Rouges :
  - 4 hérités de W3, prouvés sur W3 seul : datumfeld, wortlaut-459 ×2, n91. M1 les a dispatchés à ba-04, ba-15 et ba-14.
  - sceaux-morts, prouvé sur la prod.
- Fautes à moi, corrigées et déclarées :
  - mon premier jet cassait gate-sweep (DOUBLE CLICK, puis IDEMPOTENCE de nachtragErfassen) ; corrigé avant le push ;
  - le message du commit @1323e81388 donnait de faux nombres d'expects ; un erratum est sur le bus.
- Montage dans LvLosePanel.jsx et section W5 de la fiche de l'interrupteur : ba-04 (décision de M1). Je lui ai envoyé le snippet et le texte (…dn6n).

## POINT D'ARRÊT (11:40Z)
W5 est fini de mon côté (M1, 11:39Z). T03 attend backup.js:279 (A.chef-lib). Le verdict d'A sur l'incident Chrome est en attente. M1 a demandé à A un lot neuf pour moi. En attendant : aucun geste.

## §29 — 12.11.2026, 14:52Z : ordre M1 14:44Z (A, B, C)
- A : filtre-nav (m2/filtre-nav-1112) passé avant chaque course. Aveu fait (…gdxz) : vers 04:52Z, v10.oeil-sol-propre-port-libre a tourné hors piège, avant que la règle existe.
- B : sceau kanalRepository.senden ohne-r2. Décision (2), MORT À DESSEIN : entrée CONNUS sur m1/ba-01-sceau-mort-1112 @c8af81c414, à signer par M2. Rouge 1 → vert 5/5, 0 sortante.
- C : r7xm sur m1/t03-1112 @0b9f60db77 (KOMPLETT_LEEREN, backup.js:279 sous le OUI …tcfm, banc). Rouge 4 → vert 384/384, 0 sortante.
POINT D'ARRÊT (14:52Z) : rien en cours. J'attends la signature de M2 (B) et la relecture de A.chef-lib (C).
