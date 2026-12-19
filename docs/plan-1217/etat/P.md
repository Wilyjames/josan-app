# LOT gesten (URGENT pose m) + liste : design.klassen et bouton « Innen » (19.12.2026, ~00:00 UTC)

## PASSÉ
- URGENT : reprise/pose-m-gesten-1218 76a0f941e5 (depuis cea0b203ea) — V2Zwilling.jsx:95, la Ergebniskontrolle non disponible est un
  <span aria-disabled> (plus de <button> sans geste) ; stil.js:34, le même gris ; bancs d2/suite. audit-gesten 6/6 + 11 bancs zwilling UTC+Berlin.
- Liste (reprise/p-liste-1218, PLANSPIEL-2 3250f1c3e0 fusionnée) : design.klassen lit liste/stil.js (l.99 complétée + témoin, 207 lignes) ;
  bouton « Innen » sur une ligne d'Ablauf si ablaufInnen(id) et clé planspiel:ablauf_innen_1218 AN → innen("ablauf.<id 1217>").
- Bancs UTC + Berlin : liste 30, liste-1218 18, Chromium 8, design.klassen 9, ablauf-innen 8, ablauf-ansicht 5, gardes ×11, baustellen 21, signale 27.
  Build factice 156, 0 hôte.

## PRÉSENT
- PRÊT rendus (RECETTE + COORD).

## FUTUR
- PLANSPIEL : lignes appDaten (couche) et innen.was("ablauf.<id>") → l'intérieur de PLANSPIEL-2.

---

# LOT « LA LISTE SUIT LA KW » + MODE COUCHE (18.12.2026, ~23:25 UTC)

Branche : reprise/p-liste-1218 (pose m 2a5c88e806 fusionnée, sans conflit). Même clé planspiel:liste_1218 (AUS = octet).

## PASSÉ
- La liste suit le curseur KW de la ville (PL.bauWoche ; ‹ › dans la liste = même curseur) ; aucune relecture au changement de KW.
  Baustellen : la semaine lue ; Abläufe : Fristen des dossiers en cours (verpasst / offen · laufen / geplant ; Erledigtes « nicht gelesen ») ;
  Ereignisse : starts lus (Berlin ; au-delà des 50 derniers « nicht gelesen » ; futur « noch nicht geschehen ») ; Signale : « Auftreten nicht gelesen » ;
  Lohn : « Lohn: manuell », sans compte.
- Mode couche (décision COORD : PlanspielTor.jsx intact) : liste/schicht.js listeSchichtSetzen(ort, { profil }) ; API envoyée à PLANSPIEL.
- Poids : ListeTor léger (tor.js, stadt.js, stil.js) ; ListeInhalt.jsx + lecteur + catalogues par import() au 1er clic « Liste ».
- Bancs UTC + Berlin : liste 26, liste-1218 17, Chromium 8 (couche ×4, enveloppe ×4 ; KW 50/51/52 ; 0 requête), gardes ×11, baustellen 21,
  signale 27. Build factice 156, 0 hôte. Aucune migration.

## PRÉSENT
- PRÊT rendu à COORD.

## FUTUR
- PLANSPIEL pose les lignes appDaten (import, app.gelesenAm, listeSchichtSetzen) ; PLANSPIEL-2 : app.ablaufInnen(id).

---

# LOT H6 AUDIT PLANSPIEL — vue Liste + bandeau Echt / Simulation (18.12.2026, ~22:55 UTC)

Branche : reprise/p-liste-1218, depuis origin/reprise/pose-1218-m (7d53278782).

## PASSÉ
- Clé AUS planspiel:liste_1218 (fiche docs/schalter/planspiel-liste-1218.md) ; AUS = ListeTor rend ses enfants, à l'octet.
- Lecteur pur lesen/liste.js (lesenListe, sortiere, filtere, arbeitsStand, ablaufInnen(id) optionnel pour PLANSPIEL-2) :
  Baustellen de la KW montrée, Abläufe du catalogue de la ville, Signale ; noms selon namenRegel ; « nur in der Liste » sans intérieur.
- Composant hors host/** : liste/PlanspielListe.jsx (+ stadt.js, stil.js) — bascule Karte | Liste, tri par boutons, recherche,
  une ligne ouvre PL_SEITE.innen(id) sinon la fiche ; bandeau « Echt · Stand hh:mm » / « Simulation · keine Änderungen am Einsatzplan ».
- Bancs UTC + Berlin : liste 18, liste-1218 12, Chromium 4 (390/1280 clair/sombre), gardes ×11 vertes, baustellen 21, signale 27.
  Captures docs/planspiel-1215/jumeau-1218/captures/liste/. Build factice 156, 0 hôte. Aucune migration.

## PRÉSENT
- PRÊT rendu à COORD ; lignes host/** données à PLANSPIEL (PlanspielTor.jsx l.18 et l.177, appDaten.jsx l.61).

## FUTUR
- Quand PLANSPIEL-2 pose app.ablaufInnen(id) : les 700 Abläufe s'ouvrent depuis la liste, sans changement ici.
# LOTS URGENTS POSE M (ergebnis, rollen) + (a) allumage + (b) F37 (19.12.2026, ~00:10 UTC)

## PASSÉ
- reprise/pose-m-ergebnis-1218 b208e89f60 : ergebnis-1218 ① classe V2Zwilling.jsx comme hôte nommé (liste exacte) ; 0 ligne ajoutée.
- reprise/pose-m-rollen-p-1218 7ead2b8dd1 : zwilling_buero_offen_lesen l.23-24 classées kein_recht (filtre qui exclut la paie) ;
  le banc reste rouge par 50 stellen d'autres équipes (signalé à COORD + RECETTE).
- (a) allumage-pose-n §11 : réponse à C (ordre D-2 → suite → ergebnis ; geld_sicht + krise_finition avant krise_voll ; + mes clés echt/audit).
- (b) F37 reprise/p-f37-1218 (depuis cea0b203ea) : module ansicht/verantwortlich/** (compte 2, ed3e45d052) ; KriseChronik.jsx 6 lignes
  complétées, 0 ajoutée ; banc ① sur la base cea0b203ea (rendu identique pas 0–9 pour chaque AUS) ; Chromium sur le vrai KriseChronik.
  UTC + Berlin : verantwortlich 14 + 4, krise-voll 24 + 6, ecrans-172 24, keine-paie 225, zeit 33, design.klassen 8, finition 15,
  geld-sicht 15/23/4 ; audit-gesten : seul rouge = V2Zwilling:95 de la base (corrigé par 76a0f941e5). Build 156, 0 hôte.

## PRÉSENT
- PRÊT F37 rendu.
# LOT P-A Probe du pupitre (18.12.2026, ~22:55 UTC)
Branche : reprise/p-lots-09-1218 (après P-B fdd0b7c3a4). Option (A) décidée par COORD.
- Clé AUS planspiel:pupitre_probe_1218 (fiche docs/schalter/planspiel-pupitre-probe-1218.md ; fichenIndex et schalterManifest régénérés).
- Code : planspiel1215/host/pupitre/probe.js (pur, sans nouveau moteur) et Probe.jsx ; lignes complétées dans PultRegler, MotorPult,
  StoppLeiste (même nombre de lignes). Probe avant tout appel ; limite « Kein Nachspielen … » ; (B) reste proposé dans l'audit.
## PRÊT : voir le message à COORD.
# LOT signal-innen PRÊT · puis AUDIT A13/A18/A22/A17 · puis H6 (19.12.2026, ~01:20 UTC)
- reprise/p-signal-innen-1218 @ 970820391b : la garde kv_spiegel_fehler suit les destinataires du catalogue (signalPlan `an`), aucun nom de rôle ; fusion QUELLEN 069ceafdd9 puis 39742937cf ; rollen-inventar --neu = 0.
- Bancs UTC+Berlin verts : signal-ohne-ablauf 13, signale-innen 9, paie-ohne-innen 3, profil-innen 13, innen-1218 13, rechte-matrix 16, gardes ×11, keine-paie 224, rollen-inventar-wache 13/13. Build 157, 0 hôte. Sécurité Planspiel 9/9 UTC+Berlin (avant fusion) ; relance après fusion en cours.
- H6 préparé (worktree, non poussé) : wip-h6 def606e0e8 sur p-liste-1218 + planspiel3-sicht-ma-1218 ; appDaten.jsx 2 lignes complétées ; banc liste-h6-appdaten à lancer.
- Corrections d'audit A13, A18, A22, A17 (AVANT H6), chacune derrière une clé AUS avec banc ; puis H6 PRÊT.
# LOT « les 5 signaux sans Ablauf ont un intérieur » (19.12.2026, ~00:45 UTC)
Branche : reprise/p-signal-innen-1218 (sur planspiel3-abdeckung b89a76fbd4) @ f76fea00b4.
- lesen/innen/signalOhneAblauf.js : un lecteur par type (bg_anzeige_frist, push_fehlt, kv_spiegel_fehler, dauerauftrag, nachricht),
  la définition du catalogue + ses Glocken déjà lues (sortie de lesenInnenSignale resserrée, KW incluse) ; accident sans personne,
  Spiegel pour l'Admin seul, jamais titel/text/details. Re-export par signale.js (1 ligne complétée, noms signalInnen*).
- Clé existante planspiel:innen_signale_1218 ; fiche planspiel-innen-signale-ohne-ablauf-1218.md.
- Bancs UTC + Berlin : signal-ohne-ablauf 13, signale-innen 9, paie-ohne-innen 3, profil-innen 13, innen-1218 13, rechte-matrix 16,
  gardes ×11, keine-paie 224 ; sécurité Planspiel 9/9 UTC (Berlin en fond).
- PLANSPIEL / PLANSPIEL-2 : dessiner sig.<typ> et poser les 5 entrées de table (LESER_JE_TYP).

---

# LOT P-B finitions crise (18.12.2026, ~22:40 UTC)

Branche : reprise/p-lots-09-1218 = 6a43136fc0 (pose l finale) + merge de reprise/p-audit-09-10-1218 (c876b4e0f6 ; conflits NACH,
ETAT-CIBLE, design.klassen, fichenIndex résolus) + P-B.

## PASSÉ
- Clé AUS concept:v2_krise_finition_1218 (fiche docs/schalter/concept-v2-krise-finition-1218.md). Code : zwilling/kriseFinition.js et .jsx ;
  lignes complétées (sans ligne ajoutée) dans V2Krise.jsx, krise/Krise1640.jsx, KriseChronik.jsx, KriseBelastung.jsx.
- Une seule vérité : profil Geld → exemple marqué « Beispielpreis (Testdaten) » (320/465/545 €) ; hors Geld (fix:v2_geld_sicht_1218,
  GELD_PROFILE) → aucun € dans Krise, 16:40 (vue sans montant), chronologie, Belastung, Drei Pläne, Ziel suchen, Strategie.
- Finitions : « A oder B » (9.2) ; dieselbe Lösung + « vorher +225 € » (9.4) ; repli + prix dès 16:25 (9.5) ; titres en mots (9.6).
- Garde zeit (pose l) : mes hôtes D-2 ReglerSeite et TagesberichteTeam → V2Zwilling.jsx inscrits (ligne complétée).
- Bancs UTC + Berlin : finition 15/15, finition Chromium 4/4, audit 14/14 + 4/4, d2 21, suite 14, echt 16, Chromium ×3, buero 5,
  krise-voll 24 + 6, ecrans-172 4, krise-selbst 22, zeit 33, ecrans-echt 21 + 4, lot7 4, r34 19, geld-sicht 4, sicht 17,
  keine-paie 200, design.klassen 7/7, vertretung 24, t12 6. Build factice 143, 0 hôte.

## PRÉSENT
- PRÊT P-B rendu ; état des lieux P-A (rejeu des niveaux du pupitre).

---

# LOT E1-393 → AUDIT §09/§10 (18.12.2026, ~21:30 UTC)

Branche : reprise/p-audit-09-10-1218, depuis reprise/p-buero-strategie-1218 (b88110eda9).

## PASSÉ
- E1-393 « modification préparée avec rejeu » : déjà couvert par le rejeu V1 en prod (rejeu_reglage_1203 / rejeu_global_1204 AN,
  NetzRegelTest) → dit à COORD en 3 lignes ; seul écart : pas de rejeu des niveaux V2 du pupitre (lot P-A proposé).
- Audit docs/plan-1217/audit/AUDIT-09-10.md (modèle TERRAIN) : §9.1–9.6, §10.1, 10.3, 10.6, 10.7 ; chiffres du §9 vérifiés en
  exécutant les moteurs. Lots proposés P-A à P-F.
- Corrigé sous concept:v2_audit_zwilling_1218 (AUS) : 9.3 « Drei Pläne nebeneinander » + lecture de direction ; Büro « Gelesen um »
  + « Erneut lesen » ; doc 10.6. Fiche docs/schalter/concept-v2-audit-zwilling-1218.md, fichenIndex régénéré. Aucune migration.

- Bancs UTC + Berlin : audit 14/14, audit Chromium 4/4, d2 21/21, suite 14/14, echt 16/16, trois Chromium 4/4, buero pglite 5/5,
  keine-paie 199/199 ; design.klassen : le seul rouge connu (v2e-eg-*, ma-name-feld, donné à V2/RACCORD). Build factice 143, 0 hôte.

## PRÉSENT
- PRÊT rendu à COORD.

## FUTUR
- Lots P-A à P-F selon le choix de COORD.

---

# LOT D-2 (18.12.2026, ~18:45 UTC) — Digitaler Zwilling 4 modes, Szenarien, Steuerung

Branche : reprise/p-lotd-1218, depuis origin/reprise/pose-1217-k (ff5f0ed15b). Dernier push : edb31fab22.

## PASSÉ
- Découpe envoyée à COORD (D2-1 Steuerung 4 choix + gleiches Ziel ; D2-2 Szenarien entrée unique ; D2-3 4 modes ; D2-4 lecture pure du Stopp).
- Codé : src/modules/v2/ansicht/zwilling/ (schalter, modell PUR, stil, V2Zwilling.jsx) ; 3 clés AUS concept:v2_ecran_steuerung/szenarien/modi_1218 ;
  hôtes = lignes existantes (ReglerSeite 524, TagesberichteTeam 573, aucune ligne ajoutée) ; pupitre/lesenPur.js (lecture pure du Stopp pour TERRAIN) ;
  3 fiches docs/schalter + fichenIndex régénéré. Aucune migration. Données : moteurs V2 sur le monde d'exercice kriseWelt (« erfunden »), sans source « nicht gemessen ».
- Bancs : zwilling-d2-1218 21/21 UTC+Berlin ; lesen-pur-1218 4/4 UTC+Berlin ; Chromium 390/1280 clair/sombre 4/4 (0 requête, 0 erreur, pas de défilement en largeur, focus visible).
- Build factice : 142 assets (≤ 400, base sw-assets), 0 hôte.
- Rouge ANTÉRIEUR vu : chiffres-einsatz-1215 « fichiers épinglés » (11 fichiers Lohn de la pose k dans le diff : vernetzung_lohn, juges V2) — pas à moi, non touché.

## PASSÉ (suite, 18.12 ~20:20 UTC)
- Fusion pose k (84201a787f, en prod) dans reprise/p-lotd-1218 : sans conflit. Ergebniskontrolle → bouton vers l'écran V2 « v2.ergebnis »
  (V2ErgebnisTor, branche reprise/v2-modell-1218), DÉSACTIVÉ « noch nicht verfügbar » tant qu'il n'est pas dans la base.
- Série voisine 259 fichiers sur l'arbre final 2eea965e07 : UTC 259/259, Berlin 259/259 (chiffres-einsatz corrigé par k) ; Chromium 4/4 UTC+Berlin ; build 142, 0 hôte.
- À côté (ordre COORD) : reprise/p1-pupitre-1217 @ 53179076ba — fusion pose k (NACH, SANS_AUCH, ETAT-CIBLE réconciliés) + commentaire 450000 corrigé
  (_basis = corps en place, en prod 202300 ; SQL inchangé) ; banc ⑥ 202300 → 450000 → inverse = corps de 202300. 6/6 UTC+Berlin ; t12, g6, vertretung, pupitre verts.

## PRÉSENT
- LOT D-2 PRÊT, rendu à COORD.

## FUTUR
- Quand reprise/v2-modell-1218 sera dans ma base : rendre <V2ErgebnisTor onGehZu> et activer le bouton (ancre ERGEBNIS_ANKER).
- Büro / Ziel suchen / Strategie : brancher leurs entrées (aujourd'hui « noch nicht angeschlossen »).

---

# État P (fenêtre P, pupitre Planspiel 1217) — 17.12.2026, 14:55 UTC

Branche : reprise/p1-pupitre-1217, depuis reprise/pose-1217-i (f0f94a710b). Sha : voir `git log -1` de la branche (commit WIP P1 qui suit ce fichier).

## Mission
Le Planspiel (src/modules/planspiel1215/**) devient le PUPITRE du jumeau, clé neuve `planspiel:pupitre_1217` (AUS par défaut).
P1 VOIR · P2 RÉGLER par Ablauf / domaine / « Alles auf Maximum » (Lohn: manuell), borné au plafond, chefin seule · P3 RÉGLER le moteur.

## PASSÉ
- 08f59e707a : branche + état ; ad057753ad, 2fd513e992 : états.
- Lu : PlanspielTor.jsx (non épinglé), gardes H4 (_regeln.js : .rpc limité au relevé 6346443653, lecteurs purs, UI, épinglés,
  AUS-octet), gestes existants (autonomie/selbst/netz/soll/fristen), gestenBruecke A3, appDaten.jsx, quellen*.js ;
  src/lib/vernetzung (stufe.js lecteur unique, leser.js clés V2–V8, gesten.js plafonds gesteDeckel, ausfuehren.js ordres
  zwilling_auftraege, lauf.js, ketten/ereignisse/luecken .gen, wirkung/* 10 domaines), KettenRegler.jsx
  (zwilling_ablauf_stufe_setzen / zwilling_kette_stufe_setzen : chefin, Grund 3–300, refuse la paie, NE borne PAS au plafond),
  migrations 120300/120400, KATALOG.json (700 Abläufe), état de B (LOT 36–49 plafonds par domaine).
- Décisions : panneau « Steuerpult des Zwillings » SOUS la ville (onglet Planspiel), SON morceau par import() (clé AUS : rien
  téléchargé) ; relevé généré scripts/pupitre-1217/bauen.mjs → lesen/pupitre.gen.json ; lecteur pur lesen/pupitre.js ;
  lectures par `tor` / AUFTRAG_PORTEN / steuerungRepository (RPC existants, servant déjà KettenRegler et appDaten).
- Écrit (commit WIP P1) : host/PlanspielTor.jsx (PultPlatz), host/schalter.js (PUPITRE_SCHALTER, pupitreAn),
  host/pupitre/{Pupitre.jsx, pupitreDaten.js, __tests__/pupitre-1217.test.jsx}, lesen/{pupitre.js, pupitre.gen.json,
  __tests__/pupitre.test.js}, scripts/pupitre-1217/bauen.mjs, docs/schalter/planspiel-pupitre-1217.md, fichenIndex.json et
  schalterManifest.json (régénérés par leurs scripts).
- Vérifié : bancs pupitre 11+8 verts ; gardes planspiel-1215-garde 8 fichiers verts UTC et Berlin ; build factice 140 assets,
  0 hôte réel ; morceau spaet (chargé clé AUS) inchangé en taille ; générateur --check à jour ; echtzeit-karte et rassembler --check OK.

## PRÉSENT (18.12, 13:50 UTC — fenêtre P relancée, session_016ocQJbcY8Busuxhj93vzqZ)
Sha de test : **4b5d042964** (P1 + P2 + P3, toutes les nouveautés derrière des clés AUS).
- Fusion de origin/reprise/pose-1217-j (de7348af1b) : 461c85f5f8.
- P1 purge v1 côté hôte : PlanspielTor.jsx `altLaden` (clé pupitre AN → app.ohneAlt = Set(altWeg1217.gen.json .alt) avant
  planspielStarten ; AUS : rien). ROUGE trouvé clé AN : couche « netz » tombait (Züge d'exemple sur des Abläufe v1) →
  corrigé dans la SOURCE docs/planspiel-1215/stadt/schicht-netz.js (ZUEGE filtré dans lesen), gen régénéré
  (`node scripts/planspiel-1215/app-bauen.mjs <sortie>` : PAS de --check, l'argument est le fichier écrit ; régénération = octet).
  Banc sicherheit ÉTENDU (test « chefin · pupitre AN » : parcours entier, erreurs console, aucun abl.<ancien>) : test seul vert UTC.
- P2 (clé planspiel:pupitre_regeln_1217) : host/pupitre/{regeln.js, PultRegler.jsx}, zwillingRegler/vernetzung/pultPorten.js
  (zwilling_ablauf_stufe_setzen, selbstPorten ; hors planspiel1215 car garde H4 ③ figée à 6346443653), fiche docs/schalter.
  Par Ablauf 0…plafond (≤ 4) ; Bereich 1…4 (7 Bereiche de la ville, Geld jamais) ; « Alles auf Maximum (außer Lohn) » et
  « <Bereich>: auf Maximum » avec aperçu + « Ja, anheben (n) » ; jamais baisser ; arrêt 1er refus ; Rückgängig ; chefin + darf.
- P3 (clé planspiel:pupitre_motor_1217) : host/pupitre/{motor.js, MotorPult.jsx}, porte `kette` (zwilling_kette_stufe_setzen).
  Netz-Motor : Testmodus, höchste Stufe 0–3, Einspruchsfrist 1–168 Std., Stufe de chaque signal 0…garde-fou (garde-fou 0 =
  Lohn : jamais réglé) ; brouillon → Probe → Übernehmen (geste « netz » existant) ; « Netz auf Maximum (Entwurf) » ;
  Rückgängig = netz_steuerung_zurueck vers la version d'avant. Ketten 0–4, « Alle Ketten auf Maximum », Rückgängig si valeur
  commune avant. Fristen : restent dans la ville (geste fristen). Fiche docs/schalter/planspiel-pupitre-motor-1217.md.
- Vérifié à 4b5d042964 : build factice 140 assets (base sans sw-assets → ≤ 140), 0 hôte ; générés à jour (index, manifest,
  echtzeit, rassembler --check, pupitre --check, gen ville = octet). Bancs : pupitre-1217 10/10, pupitre-regeln-1217 17/17,
  pupitre-motor-1217 13/13 en UTC et Berlin ; gardes planspiel-1215-garde 8/8 fichiers + lecteurs UTC et Berlin (d73daa64c8).
- Captures (scène navigateur, données inventées, scratchpad de la session) : P1, P2 (barre, aperçu, après), P3 (moteur, Probe,
  après) en 390/1280 clair/sombre ; parcours P2 (78 réglages puis Rückgängig) et P3 (Netz 6 changements → version 4 ; 82 Ketten) OK.
- planspiel-1215-sicherheit (sha 4b5d042964) : UTC 9/9 (1 079 s), Berlin 9/9 (1 079 s) — 8 profils + parcours clé pupitre AN.
- Série 92 fichiers (tests touchés depuis la prod, gardes Planspiel, vernetzung, signale1216, chiffres-einsatz, vertretung-pglite,
  alt-weg, pupitre) : verts UTC et Berlin SAUF :
  · stufe-v1 (liste fermée des lecteurs de src/lib/vernetzung : les lecteurs du pupitre manquaient, déjà depuis P1) → corrigé ;
  · audit-gesten-und-gardes ③ (repli `ALT.ma_zu || {}` dans src/lib/altWeg1217.js, rouge DÉJÀ sur pose-1217-j) → corrigé sans
    changement de réponse ; les deux : 24/24 et 6/6 UTC+Berlin ; + alt-weg-1217 6/6, chiffres-zwilling (+chromium) 18/8,
    ma-mindestens 8/8 UTC+Berlin (7d33544958) ;
  · signale1216/tagesbericht-erinnerung-buero-1217-pglite ② (1 376 vs 1 377 lignes après 201600) : rouge DÉJÀ sur pose-1217-j
    (vérifié dans un worktree de de7348af1b), hors périmètre P (migrations) → signalé à la coordination, non touché.
- Build factice 7d33544958 : 140 assets, 0 hôte. Aucune migration, aucun App.jsx/AssistentFrage, aucune paie dans le diff.
- RENDU : « P LOT 1/2/3 PRÊT » reprise/p1-pupitre-1217 (code 7d33544958).

- LOT 4 (demandé par la coordination 14:51 UTC : manque (b) relevé par B) : « Stopp je Bereich », clé planspiel:pupitre_stopp_1217
  AUS. host/pupitre/{stopp.js, StoppLeiste.jsx} ; portes existantes (Abläufe du Bereich → 0 par zwilling_ablauf_stufe_setzen ;
  Selbstständigkeit du Bereich → 1 par zwilling_selbststaendigkeit_setzen, Geld jamais) ; état lu (gestoppt = toutes les lignes
  propres à 0) ; « Wieder starten » exact dans la session, sinon au plafond + Bereich 4 (dit dans l'aperçu) ; Lohn « kein Stopp
  nötig » ; Geschäftsführung seule ; aucune migration. Limite écrite dans la fiche : une ligne Netz d'un PAS ou une Katalogzeile
  passent avant l'Ablauf (vernetzung_stufe). Banc pupitre-stopp-1217 11/11 UTC+Berlin ; build 140 / 0 hôte ; captures 390/1280
  clair/sombre (Stopp → gestoppt → Wieder starten : Bereich 2→1→2). Sha cbe3a69ba5.
  Résultats (cbe3a69ba5) : 17 fichiers (pupitre ×4, gardes ×8, lesen pupitre, stufe-v1, audit-gesten, planspiel-1215,
  chiffres-einsatz) verts UTC et Berlin ; planspiel-1215-sicherheit UTC 9/9 (1 060 s), Berlin 9/9 (1 054 s). → « P LOT 4 PRÊT ».

- Rouge design.klassen-existieren (demandé par la coordination 15:32) : CORRIGÉ 380d05ec87 — le banc lit PULT_CSS (Pupitre.jsx) et
  REGELN_CSS (PultRegler.jsx), sur la ligne existante (195 lignes) ; 7/7 UTC+Berlin.
- LOT 5 (coordination 15:38 : « un Stopp doit tout arrêter », état d'avant gardé côté serveur) : 646816066f.
  Migration supabase/migrations/20261218450000_bereich_stopp.sql + inverse supabase/rollback/20261218450000_bereich_stopp_inverse.sql :
  table zwilling_bereich_stopp ; vernetzung_stufe d'avant RENOMMÉE vernetzung_stufe_basis (inchangée) ; nouvelle vernetzung_stufe :
  clé planspiel:pupitre_stopp_1217 AN + Bereich stoppé (p_domaene ou zwilling_ablauf_domaene) → 0 « stopp » à p_tiefe 0, sinon basis ;
  gestes zwilling_bereich_stopp_setzen / _aufheben / _lesen (chefin, Lohn 0A000) ; aucune ligne de réglage touchée → « Wieder
  starten » exact. Ajoutée à NACH de vertretung-pglite ; clé dans ETAT-CIBLE.json. Écran StoppLeiste réécrit sur le serveur
  (le LOT 4 « Abläufe à 0 » est remplacé). Bancs : bereich-stopp-pglite 5/5 UTC ; pupitre-stopp-1217 8/8 UTC ; build 140 / 0 hôte ;
  captures 390/1280 clair/sombre (Stopp → gestoppt · seit … → Wieder starten). Limite écrite : moteur Netz v1 (netz_motor_stufe).
  Série 111 fichiers (vernetzung dont pglite, pupitre, gardes Planspiel, vertretung-pglite, t12, tests lisant les migrations,
  design.klassen, audit-gesten, signale1216…) : UTC (646816066f) 4 rouges + 1 connu, tous corrigés et rejoués UTC+Berlin :
  g6-inverse-gardes (20261218450000 ajoutée à SANS_AUCH sur sa ligne, même règle) 10/10 ; stufe-v1 (commentaire du banc stopp)
  24/24 ; pupitre-regeln (liste des RPC + 3 gestes) 17/17 ; t12-etat-cible (entrée hotfix:alt_weg_1217 manquante, rouge DÉJÀ
  sur pose j) 6/6. Berlin (arbre corrigé) : 110/111, seul rouge = signale1216 tagesbericht-erinnerung-buero (connu, corrigé
  par V2 1089c3e20f). Sha code 817138b754.
  planspiel-1215-sicherheit (arbre 817138b754, client = 646816066f) : UTC 9/9 (1 049 s), Berlin 9/9 (1 044 s).
  → « P LOT 5 PRÊT ». Pose : migration 20261218450000 staging puis prod (clé AUS = sans effet), puis la clé quand voulue.

## FUTUR
1. Résultats du banc et de la série → consigner ici → « P LOT 1 PRÊT », « P LOT 2 PRÊT », « P LOT 3 PRÊT » (même sha).
2. Pour la pose : clés à allumer dans l'ordre planspiel:pupitre_1217, puis _regeln_1217, _motor_1217, _stopp_1217 (chacune AUS = octet).
