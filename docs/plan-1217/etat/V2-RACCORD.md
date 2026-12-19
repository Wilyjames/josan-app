# État · fenêtre V2-RACCORD (plan 1217)

Session : session_016ocQJZAfZzfrqrDHY3B5dx · branche reprise/v2-raccord-1217 (depuis reprise/v2-ecrans-1217 @ 1b1bd2249e)
Coordination : session_016ocQJatBBaZirdExaWcnyL

## PASSÉ
- 18.12 ~14:55 : lecture REPRISE-PROMPT (00, §1, §2bis), concept ch. 04 et 16, CONTRAT, ADAPTATION §3, COUVERTURE ;
  lecteurs existants (personal/lesen, ressourcen/lesen, dossier/lesen, ziel/lesen), écrans (tranche172.js, kriseWelt.js).

- LOT 1 (§16.7) PRÊT @ 918983f5fe : src/modules/v2/anschluss/ (quellen.js registre de 15 sources, lesen.js `anschlussLesen`
  → eingabe (Personal) + welt (gesamt/Krise/Vergleich) + katalog + stand par source + basis.versionen ; datenFehlen.js
  `mitDatenstand` → « zu bestätigen · Daten fehlen: … » ; schalter.js concept:v2_echte_daten_1217 AUS, `datenWahl` ;
  fingerabdruck.js). Fiche docs/schalter/concept-v2-echte-daten-1217.md ; fichenIndex régénéré par script.
  Tests : anschluss-lesen-1217.test.js 18/18 UTC, 18/18 Berlin ; v2/__tests__/keine-paie 124/124 UTC.
  Build factice : rc 0, 139 assets, 0 hôte.

- LOT 2 (§16.8, 16.4) PRÊT @ 742a00a64f : anschluss/neuberechnen.js — neuRechnenNoetig (versions/horizon), rechnungsId/ergebnisGilt
  (résultat tardif ignoré), aenderungenErkennen (objet par objet → ligne 16.8 : zeit_quali/bestand/befund/recht/bezeichnung),
  invalidierung (directs + voisins < 11 Std. + concurrents pour zeit_quali ; consommations aux mêmes dates pour bestand),
  freigabePruefen → T-A vorAnwendung (op touchée = neue Freigabe ; libellé garde ; source non relue bloque ; LN = révision ;
  concurrence via belegt), ausgangAus (dossier T-A depuis une lecture réelle).
  Tests : anschluss-neuberechnen-1217 18/18 UTC, 18/18 Berlin ; anschluss-lesen-1217 19/19 UTC/Berlin ; keine-paie 125/125 UTC/Berlin.

- LOT 3 (§4.4) PRÊT @ 93d2127881 : scripts/v2-registre/registre.mjs → docs/v2-1216/REGISTRE-LIVRAISON.md (GÉNÉRÉ ; `--check`).
  22 fonctions (lots v2 + 6 écrans + registre) × colonnes 4.4 ; 106 sections ; échelle dokumentiert→beobachtet (beobachtet
  jamais déduit). read_from : instantané filtré docs/v2-1216/registre/read_from.json (21 clés citées par la V2, prod + staging,
  lu en LECTURE SEULE le 18.12 15:40 par qfull.mjs ; régénérer : `registre.mjs --schnappschuss prod.raw staging.raw <date>`).
  Options : --prod/--integration (défaut pose-1217-j / pose-1217-k), --c26 <rapport C26>, --tests <r-utc,r-ber>.
  Constat : 13 lots moteurs « aktiviert » (code en prod, clé an) mais sans écran ; 6 écrans + anschluss « codiert »
  (pas en prod, clés AUS) ; autonomie, kern, recette « getestet » (sans clé).
- Contrôle final (tête 93d2127881) : anschluss-lesen 19/19, anschluss-neuberechnen 18/18, registre 6/6, keine-paie 125/125,
  f2b-leitstand-1213 16/16, vergleich-1217 15/15, ecrans-172-1217 24/24 — UTC ET Berlin, 0 rouge.
  Générés à jour (fichen-index, manifest, echtzeit, rassembler --check 0), git status vide. Build factice rc 0, 139 assets, 0 hôte.
  Aucune migration, aucun fichier interdit (App.jsx, AssistentFrage, paie, woche.js, ansicht/** : intouchés).

- LOT 4 (écrans sur données réelles) PRÊT @ b69249ce32, branche reprise/v2-raccord-ecrans-1218 (depuis pose-1217-k 6ac04942a6).
  anschluss/appStand.js (le relais du Wochenplan dépose weeks/sd/verf/antraege/qualis/week ; clé AUS : rien), echt.js (moteurs V2
  sur la semaine lue), QuellenBand.jsx (bandeau des sources au lieu de « Kopie »), EchtAnsicht.jsx (Lage useV2Verdikte, EchtWochenplan,
  EchtDossier = Doppelbelegungen réelles, EchtVergleich P0/P1 + Verstärkung fictive, EchtKrise). Écrans de v2/ansicht : lignes
  existantes complétées (Teile, V2LageKopf, V2WochenplanBand, V2Dossier, V2Vergleich, V2Krise, planHost), 0 ligne ajoutée.
  Limite : juges de la maison (qualifikationFuer, abwesenheitAm) non injectés (chaîne paie) → Qualifikationen/Abwesenheiten
  « nicht gelesen » → aucun « bereit » réel ; Fahrzeug/Unterkunft/Material/Büro/Katalog non passés au relais → dit à l'écran.
  Tests UTC + Berlin : ecrans-echt-1218 20/20, ecrans-echt-1218-chromium 4/4, ecrans-172-1217-chromium 4/4, ecrans-172 24/24,
  vergleich-1217 15/15, krise-selbst 22/22, anschluss-lesen 19/19, neuberechnen 18/18, registre 6/6, keine-paie 127/127.
  Captures : docs/v2-1217/ecrans/captures-echt (20). Build factice rc 0, 139 assets, 0 hôte. Générés à jour.

- LOT 5 (12.3 + 15.3), branche reprise/v2-raccord-l5-1218 (depuis 5e018910da).
  12.3 : anschluss/signale.js (pur : verdict personal « nicht möglich » → événement nicht_verfuegbar → dossier → signaleBilden →
  lignes « Meine Signale » canal still, sans nom ni motif) ; signaleTor.js `v2MeineSignale` ; porte EXISTANTE SIGNALE
  (signale1216/anbindung.js `meinZwillingSignale`, ligne de retour complétée + import sur ligne existante) ; clé
  concept:v2_signale_1218 AUS → []. Aucun envoi : ni Push, ni son, ni écriture.
  15.3 : anschluss/assistent.js domaine Josan « v2_verdikte » (vue plan, lecture, cadre T-D antwortRahmen, ausgefuehrt false,
  limites dites) ; porte wissen/stellen.js `aktiveDomaenen` complétée par v2DomaeneDazu ; clé concept:v2_assistent_1218 AUS →
  même liste (même objet). AssistentFrage.jsx, MeinZwilling.jsx, App.jsx : intouchés. Fiches + fichenIndex (script), REGISTRE régénéré.
  Tests UTC + Berlin : lot5-signale-assistent-1218 17/17, anbindung-1216 7/7, signalPlan-1216 43/43, katalog-ziel-1214 6/6,
  keine-paie 130/130, jumeau-fonctions-1216 20/20, wissen gruppe-betrieb 102/102, kaufmaennisch 78/78, ressourcen 123/123,
  eine-skala 6/6, anschluss-lesen 19/19, neuberechnen 18/18, registre 6/6, ecrans-echt-1218 20/20.
  Rouge PRÉEXISTANT hors périmètre : hotfix-profil-1213-transversal-pglite 1 failed/21 (garde « droles » : adminTuer.js,
  vernetzung/ich.js, zugangTuer.js — fichiers de la base, non touchés). Build factice rc 0, 139 assets, 0 hôte.

- 18.12 15:44 : reçu (en retard) « LOT 4b avant LOT 6 » ; LOT 6 (ee056bbba6) et LOT 7 (b4d6821fb0) déjà livrés, signalés.
- LOT 4b parties 1–2, branche reprise/v2-raccord-juges-1218 (depuis pose-1217-k 0879ecaa5a) : anschluss/juges/ — qualifikationAm,
  abwesendAm (oui/non, jamais le motif), inSchulungAm, sans paie (briques pures funktionen/scheinTitel/sipo425/abwesenheit-regeln/format/
  dates), table FUNKTION_SCHEIN recopiée + gardée contre le texte source ; 55 cas d'équivalence à attendus explicites (_faelle.js :
  Q01–Q22, A01–A24, S01–S09) ; RICHTER_OHNE_LOHN injecté dans echtLesen → Qualifikationen/Abwesenheiten « gelesen ».
  « bereit » encore impossible : Mitarbeiter-Dokumente (maPlanbar) et Schulungen (données hors hôte) ; bandeau + Krise + Josan le disent.
  registre.mjs : sous-dossiers ansicht/<x>/schalter.js → une fonction (ansicht/selbst de V2-SELBST).
  Tests UTC + Berlin : juges 58/58, ecrans-echt 21/21, ecrans-echt chromium 4/4, lot5 17/17, anschluss-lesen 19/19, registre 6/6.
  Rouge PRÉEXISTANT : keine-paie × ansicht/selbst/porten.js (V2-SELBST cd0f8379ba → modules/lohn/lohnGruppeQuelle.js…).
  Build rc 0, 139 assets, 0 hôte.

- LOT 4b partie 3 : appStand `appStandTeilMelden` (parts d'autres hôtes, fusion stable) ; anschluss/zusatz.js lit state:fuhrpark,
  state:material, state:unterkunft par la porte sGet INJECTÉE + le Katalog (file de zwillingRegler/stand.js), 1×/5 min, clé AUS = rien ;
  hôte zwillingRegler/leitstand/laden.js (ligne sGet complétée + import sur ligne existante ; 314 lignes gardées). Vertretungsplan
  (Büro) non lu (source via woche.js/vertretungQuelle.js). NICHT_GEPRUEFT → « in den Verdikten noch nicht geprüft (nur Personal) ».
  Tests UTC + Berlin : zusatz-relais 6/6, 25 bancs Leitstand chargeant laden.js 50/50, juges 58/58, ecrans-echt 21/21, chromium 4/4,
  lot5 17/17, anschluss-lesen 19/19, neuberechnen 18/18, registre 6/6 ; keine-paie 138/139 (rouge préexistant ansicht/selbst/porten.js).
  Build rc 0, 139 assets, 0 hôte.

- LOT 6 PRÊT @ ee056bbba6 (reprise/v2-raccord-l6-1218), signalé.
- LOT 7 (16.4), branche reprise/v2-raccord-l7-1218 (depuis ee056bbba6) : rechnen.js `rechnenSchrittweise` (premier résultat,
  Doppelbelegungen une à une, Vergleich P1, Krise ; pause entre étapes, progression, Abbrechen → Teilergebnis qualifié,
  neueAnfrage → veraltet, durées) ; cache des dérivés (doppelt, P1 ; P1 = P0 sans poste ouvert) ; Fortschritt.jsx (bande,
  Abbrechen / Weiter rechnen ; ≤ 40 Schichten : direct) ; mess/grosseWelt.js (état inventé déterministe) ;
  scripts/v2-mess/messen.mjs → docs/v2-1217/perf/MESSUNG-16-4.md (20 runs/taille) : premier résultat p95 134 ms / 1184 ms /
  2718 ms (klein / réaliste 30 Baustellen-90 pers. / groß) < 5 s ; relecture cache p95 ≤ 7 ms ; bloc le plus long p95 1184 ms
  (réaliste) : cible 300 ms NON atteinte (pas « Plan prüfen » d'un tenant → Worker ou recalcul partiel 16.8).
  Tests UTC + Berlin : lot7-rechnen 8/8, lot7-fortschritt chromium 4/4 (12 captures fortschritt-*), ecrans-echt chromium 4/4,
  ecrans-echt 20/20, lot6 10/10, lot5 17/17, keine-paie 133/133, registre 6/6, anschluss-lesen 19/19. Build rc 0, 139 assets, 0 hôte.

- Décision coordination 18.12 : partie 3 = lecture dédiée côté anschluss (porte storage existante), aucune ligne dans les hôtes →
  laden.js rendu à l'identique ; déclencheur `zusatzAnstossen` dans anschluss/QuellenBand.jsx (import dynamique storage + stand.js).
  Branche 4b @ 8ea4b51578.
- BRANCHE FINALE reprise/v2-raccord-final-1218 = 4b + LOT 6 + LOT 7 rebasés (cherry-pick) ; echt.js réconcilié (`lauf` lit avec
  RICHTER_OHNE_LOHN + parts du relais, clé de cache étendue) ; lage.kopf.fehlend = obligatoires + sources « nicht gelesen » des verdicts ;
  grosseWelt porte un registre de titres ; MESSUNG-16-4 régénérée (p95 premier résultat 115 / 1133 / 2900 ms ; bloc 1133 ms réaliste).
  Tests UTC + Berlin : anschluss-lesen 19, neuberechnen 18, ecrans-echt 21, lot5 17, lot6 10, lot7 8, registre 6, zusatz 6, juges 58,
  ecrans-echt chromium 4, lot7-fortschritt chromium 4, anbindung-1216 7, katalog-ziel 6 — tous verts ; keine-paie 141/142 (rouge
  préexistant ansicht/selbst/porten.js, confié à V2-SELBST). Build rc 0, 139 assets, 0 hôte. App.jsx, laden.js, MeinZwilling.jsx intouchés.

- LOT 4c, branche reprise/v2-raccord-dokumente-1218 (depuis final 9c804ba8ac) : juges/dokumente.js maPlanbarOhneLohn (règle locale
  de maPlanbar sans paie + enveloppe Sipo⇒425 de la maison ; empreinte des fonctions sources) ; 32 cas D01–D32 ; RICHTER_OHNE_LOHN.maPlanbar ;
  relais state:verwaltung (dokumentTypen, schulungen ; maDokumente seulement si pièces médicales visibles, via medizinUrteil chargé à la
  demande par QuellenBand.jsx). Effet : « bereit » réel possible quand tout le personal est lu.
  Tests UTC + Berlin : dokumente 38/38, juges 58/58, zusatz 6/6, anschluss-lesen 19, neuberechnen 18, ecrans-echt 21, lot5 17, lot6 10,
  lot7 8, registre 6, anbindung-1216 7, katalog-ziel 6, chromium ecrans-echt 4 + lot7-fortschritt 4 ; keine-paie 142/143 (rouge V2-SELBST).
  Build rc 0, 139 assets, 0 hôte. App.jsx, laden.js intouchés.

- LOT 4d (écart ÉTUDE-V2-1, §4.3), branche reprise/v2-raccord-abdeckung-1218 (depuis 800fb75b29) : hotfix:abdeckung_1214 appliqué
  sur le chemin réel (echt.js lauf → abdeckungAn lu par schalterKarte, clé dans la clé du cache) ; juges/abdeckung.js scheinLage +
  nurNichtGeprueft sans paie (3 états ja / offen / abgelaufen), empreinte de lib/hotfixAbdeckung1214.js ; S01–S16, N01–N06 ; bout en bout AN/AUS.
  Tests UTC + Berlin : abdeckung 30/30 + toute la batterie anschluss/juges/chromium verte ; keine-paie 143/144 (rouge V2-SELBST, corrigé
  sur sa branche). Build rc 0, 139 assets, 0 hôte.

- LOT 4e (sécurité, préalable à l'allumage de tout écran V2), branche reprise/v2-raccord-rechte-1218 (depuis e3b8bcbfbb) :
  anschluss/sicht.js = filtre de droits du profil courant (droits du Verlauf par domaine, verlauf_domaene_recht recopié et vérifié,
  table role_permissions de l'app via lib/rechteSpeicher.js, profil via lib/akteurKarte.js, sans paie) sur Lage, Wochenplan,
  Dossier, Vergleich, Krise, bande des sources, Josan, Meine Signale. Jamais montant de paie ni motif d'absence (pour tous).
  Sans profil ou sans table : rien. Banc sicht-1218 17/17 (un cas par profil + rendu), ecrans-echt 21/21, chromium 4/4 + 4/4,
  lot5 17/17, lot6 10/10, toute la batterie anschluss/juges verte UTC + Berlin ; keine-paie 144/145 (porten.js V2-SELBST, connu).
  Build rc 0, 139 assets, 0 hôte.

- LOT 4f, branche reprise/v2-raccord-gesamt-1218 (depuis origin/reprise/pose-1217-k 533fe87f9c) :
  (1) useLeser dans leserHook.js : lint de QuellenBand/EchtAnsicht = base (3 et 1, anciens) ;
  (2) gesamtEcht.js + werkzeugTor.js : gesamtPruefen sur le chemin réel, besoins tirés de l'app (Zuordnung du Fuhrpark,
  maison rattachée à la Baustelle, lignes de matériel du Kasten), Büro par fonction × jour, « Geprüft / nicht geprüft
  (raison) » au lieu de « nur Personal », lecture J−1/J+1 (affichage : la semaine), V1 wochePruefen à côté, mêmes ids
  partout, P1 sur tous les domaines, sicht par domaine (Fahrzeug/Unterkunft/Material/Büro) ;
  (3) fiche : Planspiel hors écrans (3 voies : état en argument, zusatzLesen, relais ; outils par v2WerkzeugeSetzen).
  Tests UTC + Berlin : gesamt-1218 14/14, sicht-1218 17/17, ecrans-echt 21/21, lot5 17/17, lot6 10/10, toute la batterie
  anschluss/juges/ansicht/propagation/szenario + anbindung-1216 + katalog-ziel verte. keine-paie 1 rouge de la base
  (ansicht/terrain/maEcht.js, V2-TERRAIN, bestaetigung/logic.js). Bancs chromium « skipped » sur la base pose-1217-k
  (depuis 156cfe0c9a : rolldown sort un 2e chunk durchfuehrung/kontrolle + lohn/stammdatenRueckleser + data/broadcast,
  IIFE refusé) — non causé par 4f, non réparé (zone paie). Build rc 0, 142 assets, 0 hôte.

- LOT 4g PRÊT (ordre de la Chefin : n'écarter que ce que l'app dit gesperrt) — branche reprise/v2-raccord-sperre-1218
  (pose-1217-k 92e21a201f + 4f 3d890c3ea4). personenLesen `nurAppSperre` (défaut vrai via anschlussLesen) : titre
  périmé/absent → « offen » + remarque (NACHWEIS_ABGELAUFEN_OFFEN / NACHWEIS_FEHLT_OFFEN, zu bestätigen) ; maPlanbar
  (réglages sd) consulté même titre périmé ; plan.sperre_serveur → gesperrteFunktionen ferme ; clé du cache = clés Plansperre.
  V2LageVoll.jsx → lageTor.js (filtre des droits ; rouge sicht-1218 ④ de la base). Fiche concept §4g ; REGISTRE régénéré.
  Tests : sperre-1218 36/36 (2688 combinaisons + D01–D31) ; batterie v2 (anschluss, juges, personal, ansicht, propagation,
  szenario, keine-paie 164/164) 33 fichiers, 1384 tests UTC+Berlin, 0 rouge ; ziel/reinheit, recette/rejeu verts.
  Build factice rc 0, 142 assets, 0 hôte. Lint : V2LageVoll.jsx garde l'erreur Date.now() de la base (non introduite).

- R4 PRÊT (LISTE-RESTE §3.E, signaux complets, concept 12.2/12.3) — branche reprise/v2-raccord-signale-1218 (ff5f0ed15b +
  merge pose k 84201a787f). Migration 20261218170000_v2_signal_marken (+ inverse rollback/, liste NACH) ; marken.js,
  SignalMarken.jsx (4 gestes dans le dossier = verdict de la Schicht du Wochenplan V2), Meine Signale : état + lien (plan seul),
  cloche V1 EL avec identifiant de Schicht sous clé (décision COORD), rattachement par identifiant seulement.
  Clé concept:v2_signal_zustaende_1218 AUS. Bancs verts UTC+Berlin ; build rc 0, 142 assets, 0 hôte.

- PRIORITÉ 1 panel Mitarbeiter (19:10, COORD) — branche reprise/v2-raccord-ma-panel-1218 (depuis pose-1217-k 84201a787f).
  Rejeu Chromium ?dev=dispo : clé AUS, le nom tient si le champ est quitté ; cause prod (Verlauf COORD) : nom dans le brouillon
  StammTextFeld, écrit seulement au blur → perdu sans blur ; invitation en parallèle du blur ; Geburtstag écrit à chaque chiffre.
  Clé stammdaten:ma_anlage_1218 (AUS) : maAnlage.js, MaNameFeld.jsx (blur/Entrée/démontage/pagehide, refus dit, droit dit),
  MaEntwurf.jsx (brouillon, fiche née avec le nom), GeburtstagFeld.jsx (une écriture), inviteMA attend les écritures,
  Einladen fermé sans nom+e-mail, « Ein neuer Link ersetzt den alten ». 11 endroits du Schirm + paires t36/_1218-ma-anlage-stamm.js.
  PRÊT @ c57124c2f5. 0 ligne ajoutée au Schirm (f5b : 1341), cellule Name et bouton Einladen d'avant intacts (S21),
  « + Mitarbeiter » et « Einladen » captés au document sous la clé ; paires de retour lues par E1 et konten-hotfix.
  Bancs (50 fichiers × UTC+Berlin, tous verts) : ma-anlage-1218-browser 15/15 (vue quittée, ligne démontée, pagehide,
  Einladen pendant l'écriture, nom vide refusé dit, sans droit dit, Geburtstag 1 écriture + témoin AUS, brouillon),
  t36 E1 3/3, k4-einladung 14/14, sim5 8/8, agenten-r22 11/11, S21 17/17, konten-hotfix 17/17, f5b 15/15, Abläufe 22/22.
  Rejeu app (?dev=dispo) clé AN et AUS. Build factice rc 0, 142 assets, 0 hôte.

- 18.12 ~20:50 : LADEWACHE ⑦ PRÊT reprise/raccord-ladewache-l-1218 @164d54c901 (onClickCapture local au lieu d'un écouteur document) — intégré pose l.
- R7 (A) PRÊT-en-cours reprise/v2-raccord-r7-1218 @f79e20668d : scripts/recette-r7-1218/rechnen-blockiert-nicht.mjs (+ buehne.html, rechnen-pruefung.mjs,
  ziel.mjs), banc rechnen-blockiert-nicht-trocken. CONSTAT : le pas 1 (lauf/Lage) bloque l'écran d'un bloc (CPU×1 : 0,33 / 0,88 / 2,8 s ;
  ×4 : 1,6 / 3,6 / 12 s) → COORD : lot PERF-LAUF après (B).
- 21:20 : KLASSEN PRÊT reprise/raccord-klassen-l-1218 @4d335bf1ec (.ma-name-feld dans styles.js, 2 lignes remplacées 1:1) ; design.klassen
  reste rouge pour 8 classes v2e-eg-* (R9.3 Ergebniskontrolle, pas à moi) — dit à COORD.
- R7 (B)+(C) : scripts/recette-r7-1218/zwei-tabs.mjs + zwei-tabs-pruefung.mjs + banc zwei-tabs-trocken (double PGlite r33, deux onglets,
  semaine de test 06.01-12.01.31). CONSTAT à sec : même champ → STILLER VERLUST (le texte du second onglet disparaît sans message, aucun
  envoi) ; simultané → idem ; Kästen différents → vert ; onglet fermé < 400 ms après la frappe → VERLOREN ; fermé pendant l'envoi → vert.

- 21:26 R7 PRÊT f9301fa7a9 (A + B/C). COORD 21:31 : rouges ①②(C) → lot R7-FIX chez ROUGES ; staging lancé par COORD après correctif.
- PERF-LAUF (branche reprise/v2-raccord-perf-lauf-1218, depuis R7) : paie vérifiée absente des graphes (lauf 54, rechnen 61, Worker) ;
  gesamtPruefen (pas 1 + Vergleich P1) dans laufWorker.js via laufHintergrund.js, clé perf:lauf_worker_1218 AUS ; echt.js lauf en trois
  temps (AUS = octet) ; Fortschritt/QuellenBand ne calculent plus au rendu sous AN. CPU×1 AUS→AN : plus longue tâche 342/893/3109 →
  0/0/157 ms ; Lage 395/868/2668 ms (gross > 2 s = temps du moteur) ; texte final identique. Banc perf-lauf-worker 12/12 ×2 TZ, voisins verts,
  build 143 assets 0 hôte.

- 21:54 PERF-LAUF PRÊT 0213a2c6aa (→ pose m). 22:24 styles-pin PRÊT 728bd2d8f4 (styles.js à l'octet de 7eb635dc20, .ma-name-feld posée
  par MaNameFeld.jsx) — ma classe dans styles.js cassait 3 gardes épinglées (leçon : chercher les gardes à l'octet avant de toucher styles.js).
- AUDIT-16 (branche reprise/v2-raccord-audit16-1218) : zwei-tabs-schirme.mjs + juge + banc à sec 8/8 ×2 TZ. Constats à sec : Fuhrpark même
  réglage ROUGE, même Fahrzeug ROUGE (écrasé sans message), Material même Artikel JAUNE (sans effet ni message), ajouts distincts VERTS
  (Fahrzeuge, Artikel, Unterkünfte) → donnés à TERRAIN (fix:fuhrpark_gleichzeitig_1218). 16.6 : constat + proposition
  docs/plan-1217/audit/V2-RACCORD-16-6-ausfuehrer.md (mains V2 = ordres Vernetzung, dossier gardé par zwilling_auftraege, sans migration).

- 18.12 22:45 : AUDIT-16(a) Unterkunft. Faux rouge « même maison » = INSTRUMENT (maison test à 0 Plätze, refusée par
  Ändern « Plätze: positive Zahl ») → défaut 2 Plätze ; juge : geste raté partout = « nicht gemessen ». À sec : même lit VERT
  (règle 15, B averti « ⚠ Bett B1 ×2 »), deux maisons VERT, même maison ROUGE réel (A écrasé par B sans message).
  Remarques TERRAIN intégrées : Verbrauch vise « Auto » (plus `following::` → Bus) ; MELDUNG + « inzwischen geändert / bitte neu öffnen ».
  16.6 classé par DOSSIER : (a)(b) couverts, (c) vorAnwendung vrai écart → lot G7 proposé à COORD.

- 18.12 23:00 : AUDIT-16(a) PRÊT. Banc zwei-tabs-schirme-trocken 10/10 UTC + Berlin ; build 143 assets, 0 hôte.
  Instrument corrigé : material-gleicher-artikel passe VERT (B voit « inzwischen geändert »). Rouge « même maison » donné à TERRAIN.

- 18.12 22:52 : COORD → staging NON (aucun identifiant transmis) ; lot AUDIT-16(b) : domaines restants qui écrivent, à sec.
- 18.12 23:45 : AUDIT-16(b), cinq cas nouveaux, tous VERTS à sec :
  Lagerort (Standort im Lager du même Artikel ; B « inzwischen geändert — bitte neu öffnen ») ;
  Fahrgemeinschaft (Fahrt à 1 place posée à sec ; B « Kein freier Platz — Auto ist voll ») ;
  Anträge (demande d'absence démo, A genehmigt / B lehnt ab ; B « inzwischen auf einem anderen Gerät entschieden » ;
  seule la décision est lue, pas de motif, aucune capture, aucun fichier paie) ;
  Kraftstoff (même Tankanfrage posée à sec, A nimmt an / B lehnt ab ; B « Anfrage bereits bearbeitet »).
  Instrument : entrée de menu d'un groupe replié (clic JS), question de confirmation (FrageHost) répondue,
  juge complété de ces textes. Vorlagen Fahrt/Antrag/Anfrage = à sec seulement (staging : « nicht gemessen »).

- 18.12 23:38 UTC : AUDIT-16(b) PRÊT. Les 5 cas joués ensemble à sec : tous VERTS. Banc 12/12 UTC + Berlin ; build 143 assets, 0 hôte.

- 18.12 23:39 UTC : ordre C1 (défauts prouvés par le compte 2, F48, ZWEI-TABS-C1.md) : branche reprise/raccord-zwei-tabs-c1-1218
  depuis reprise/pose-1218-m @e94a98fb28.
  (a) Selbst Stopp : « Rückgängig » versionné — migration 20261218580000 (fonction neuve zwilling_selbststaendigkeit_zuruecknehmen,
      version attendue, 40001), clé fix:selbst_rueckgaengig_1218 ; banc ① passé en it (ZWEI_TABS_AUS=1 : it.fails).
  (b) Ausführung : réserver avant de défaire — migration 20261218581000 (statut rueckgaengig_laeuft, réserver/conclure),
      clé fix:vernetzung_rueckgaengig_1218 ; banc ② passé en it.
  (c) Material : refus déjà montré (garde _fp + toast d'erreur invSpeichern) — aucun code, garde source.
  Bancs voisins : g6 SANS_AUCH +580000 ; vertretung NACH +2 ; ausfuehrer-v5 ④ défait 581000 avant l'inverse de 120400.

- 19.12 00:15 UTC : C1 PRÊT. Bancs C1 UTC + Berlin (raccord 9, ausführung 5, selbst 4) ; 58 suites voisines UTC vertes
  (vernetzung, v2 ausführung/selbst/dossier, autopilot, b55/b56) ; g6 10, vertretung 24, v5 4 en UTC et Berlin ;
  build 156 assets, 0 hôte.
- 19.12 C2-PATCHS-JS (ordre COORD : les 9 patchs JS du compte 2) : branche reprise/raccord-c2-patchs-js-1218 (pose m @e1543740a3) :
  01 F39 BETRAG_TEXT 7cfe26673e (identique à l'octet à DOSSIER dossier-c2-patchs-1218@da0351a8bd → « déjà fait » chez DOSSIER),
  02 isoTag Berlin a47b028686, 04 DossierWarum 0rem e9f1364222, 05 pi-pfad dc0770de58, 06 Einstellen Kontrast c9334e8903,
  07 pl-zu 2.75rem + planspiel.gen.js (app-bauen, octet) 753ac4a57d ; bancs de preuve du compte 2 (geld-sicht 6/6, relecture-pose-m
  6 + 6 attendus, zugang V2 9/9 restreint au patch 04, zugang Planspiel 4/4) ; compat-ios 5/5 UTC+Berlin (copies temporaires).
  03 (cas MA) déjà fait planspiel3-f43 @e862459bef ; 03b (bureau + ma choisi) sur base f43 → reprise/raccord-c2-patchs-js-03b-1218
  @e3cd0ff9a9, preuve compteurs-bureau-ma-03b rouge sans / vert avec, voisins innen 6 fichiers UTC+Berlin. 08 déjà fait DOSSIER @50213c418f.
  Fusion : relecture-pose-m.test.js ajouté aussi par DOSSIER (bascule B6) → conflit add/add, union.
- 19.12 01:00-01:45 UTC : voisins pose m 59/59 UTC + 59/59 Berlin (Pupitre rouge une fois sous charge, 4/4 au rejeu) ; build 156 assets 0 hôte.
  Relecture _c2-maquette-gemeinsam (essai 2e526b7e7b) : OK, lookbehind remplacé (7c0066b881). Banc zugang V2 sur l'essai : init_logic$18 avant
  sa définition — cause : import JSON de src/lib/fix403.js (fusion 27 rouges-403, premier rouge 8d6415a2ad) ; remède banc einSkript + .json
  en module JS → eb79ee2b76, 9/9 pose m et essai UTC+Berlin. A36 : fiche concept:v2_audit16_1218 « Empfehlung: aus » sur
  reprise/v2-raccord-audit16-1218 @9ffa4fd3f6.
- 19.12 01:38 UTC : A44 PRÊT reprise/raccord-zwei-tabs-c1-1218 @d2211dd0b6 — garde client rueckRecht.js (règle zwilling_regler_garde :
  profils de bureau), « Nur für das Büro … » sans code, 42501 → kein_recht ; banc rueck-recht-a44 9/9 (3 rouges sans) UTC+Berlin, voisins verts,
  build 156 assets 0 hôte. F12 (question COORD) : répondu, classé par COORD.
- 19.12 ~02:00 UTC : ROUGES-BASE-N PRÊT reprise/raccord-rouges-base-n-1219 @276014a48f (depuis essai c66236039a) : ecrans-172 App.jsx = R7-FIX
  (3 lignes complétées, 0 ajoutée, AUS inchangé) → base 7c9d345f77 + preuve ; Profil parallel + vertraege-echt (depuis le code), modell remonté
  (rueckweg-16-6) ; bancs verts UTC+Berlin.
- 19.12 ~02:45 UTC : HEUTE-ZUERST PRÊT reprise/raccord-heute-zuerst-1219 @f172f69a52 (essai c66236039a) : HeuteZuerst.jsx du compte 2 monté par
  tagesbericht/index.js (mitAudit104 autour de mitV2Mz, 0 ligne ajoutée), concept:v2_audit_10_4_1219 AUS = même HTML ; rôle de l'acteur ;
  banc hôte + Chromium 390/1280 7/7 UTC+Berlin ; build 161 assets 0 hôte. Rouges préexistants signalés (mz-1218, mz-audit104, zeit, app-kopplung).
- 19.12 ~02:00-02:40 UTC : JSON-CHROMIUM PRÊT b8cee05d40 (greffon commun, garde ; cause déjà retirée par ROUGES b19a244ce1) ;
  ROUGES-BASE-N2 PRÊT 17037b8945 (zeit V2_HOSTS useC2Quellen/innenMotor, app-kopplung réépinglé après R7-FIX) ; URGENT #104 PRÊT fab3d265e3
  (HeuteZuerst sans fixProfileSicht1216 → akteurKarte ; keine-paie vert pour lui) ; alerte keine-paie zweiterStand (A60, PLANSPIEL-3) ;
  A52 (a) T08 PRÊT c99ec46e67 (banc largeur bande premium 17/17) ; (b) n°25 BLOQUÉ : r33 sans données tagesbericht (0 ligne) — 3 voies proposées.

- 19.12 ~02:40 UTC : A52 (b) n°25 PRÊT reprise/raccord-buero-listen-1219 @a96ee906bb (base 436faa2846, voie 3 validée COORD) :
  relais hors V2 tagesbericht/v2BueroRelais.js (planLesen + fristen woche, 1 ligne complétée chacun) → appStandTeilMelden ;
  v2/resilienz/bueroEcht.js (traeger lu dans les cases serveur, sans traegerAm ; « Bearbeitungsdauer nicht gemessen ») ;
  anschluss/bueroListen.js + lage.js sous concept:v2_buero_listen_1219 AUS ; banc PGlite 4/4 UTC+Berlin (rouge sans relais) ;
  voisins verts ; préexistants : keine-paie zweiterStand (A60), zeit bestaetigung/hooks.js (QUELLEN 87096688a2).

- 19.12 ~03:20 UTC : ZEIT-DOUBLON+REVUE-145 PRÊT reprise/raccord-zeit-doublon-1219 @357d51b842 (essai be3f104c90 ; zeit 33/33,
  audit-10-4 26/26, heute-zuerst-host 7/7, keine-paie : seul zweiterStand). VERDICTS-CLÉS PRÊT : bus d84f81076e
  (einstellung/VERDICTS-CLES-RACCORD.md), banc reprise/raccord-verdicts-cles-1219 @95265d8b45 (16/16 UTC+Berlin) :
  ALLUMER fix:planungspanel_1218, fix:zeit_berlin_ma_1218, netz:app_config_wache ; 0 CORRIGER ; NON lohn_seg, material_klassement ; 35 pas des clés.

- 19.12 ~03:55 UTC : §B nettoyé (35 « pas des clés », bus 91202e5f29) ; relecture anticipée 4cf7d4cb31 (audit-10-4 21/21, suite 13/13,
  heute-zuerst 7/7) ; Z1-ZÉRO-OUBLI PRÊT reprise/raccord-z1-docs-bancs-1219 @80fd4872af + §A bis (bus b32005581d) : 16 z1/* jugés
  (7 dedans, 6 remplacées, 3 docs/bancs livrés, lohn-pruefung abandonnée).

- 19.12 ~04:20 UTC : précédence §A-z1 écrite (bus 417ade3f99) ; ANCIENNES-BRANCHES PRÊT reprise/raccord-anciens-docs-1219 @765d260e4b
  + §A-anciennes (bus af25f9f682) : 24 branches (9 dedans, 3 remplacées, 11 docs/outils livrés, coord/bus rien à livrer).
- 19.12 ~04:50 UTC : AUDIT104-GARDE PRÊT reprise/raccord-audit104-garde-1219 @df12fd0f26 (garde bornée au diff de f172f69a52/fab3d265e3, 21/21).


- 04:25Z : oublis 04:20Z classés (17 : 10 LIVRER P-3..P-12, 6 DÉJÀ DEDANS, 1 = #208-final), bus 3d8ee8dc4d ; série 2/2 à ~71 fichiers par TZ, rouges attribués (TERRAIN, compte 2, RECETTE/QUELLEN, MZ, P).


- 04:40Z : oublis PROD 0cfa530676 : 5 (P-9b, P-13..P-16) puis 9 (P-17..P-24, 1 DÉJÀ DEDANS) classés, bus 05aedbac0b ; série 2/2 UTC 151, Berlin 136, rouges re-vérifiés seuls sur l'essai.


- 05:26Z : série shard 2/2 FINIE (UTC 333/333, Berlin 204/204), rouges confirmés seuls sur l'essai et attribués ; oublis classés jusqu'à P-34 (bus 3060e6a05b) ; reste : relance seule planspiel-1215-sicherheit (45 min), ergebnis/tafel sur essai.


- 05:42Z : rejeu des rouges seuls sur 05c243159a → 8 résiduels attribués ; #287 vérifié (speicher-r6 10/10, ergebnis 5/5) ; listes de fiches envoyées à C ; oublis 05:45Z classés P-35..P-48 (bus c96af885d2) ; sicherheit seul en cours.


- 06:50Z : PRÊT reprise/raccord-ziele-porte-1219 01c42051d0 (ziele-pglite ⑨ réparé par une porte) ; RESTE-POSE-N.md tenu sur le bus (b58f6c4499) ; oublis jusqu'à P-67 ; sicherheit vert seul (UTC 1356 s, Berlin 1332 s).

- 19.12 06:47Z : P-71 vérifié (V2Tafel absent de la prod 1ec2cda549 → NON, pose n) ; RESTE-POSE-N (A6–A10 posés, A13–A17 rouges B, E écartés) et REPONSES compte 2 (rouges B, I150e/02 écarté) poussés sur le bus ba2c3ae97f.
- LOT c1-i162-i158c : branche reprise/raccord-c1-i162-i158c-1219 @ ea2ea6ad5d (I162 42096e8a0b + I158c : fix:ausfuehrung_anzeige_1219, fix:v2_glossar_leer_1219, vorpruefen suit la carte) ; banc i158c 10/10 UTC+Berlin.

- 19.12 06:52–07:00Z : contrôle paie I162/I158c (0 import paie) ; tri compte 2 (I161c, I160b patch, P-73, I158f 01 → B ; 02/03 → COORD) ; REPONSES et RESTE-POSE-N poussés ; A2 et A9 réglés ; oublis P-74…P-80 (bus 128fe121cb).
- 19.12 07:25Z : LOT c1-i162-i158c PRÊT @ f9dc3b92f2 (essai a75a845981 fusionné, générés par script) ; série 154 fichiers seuls UTC+Berlin, rejeux seuls verts, build 170 assets 0 hôte. Oublis P-81…P-86, A22 pilot-173-174 (préexistant). Bus 289ba4abda.

- 19.12 07:25–07:47Z : I162+I158c f9dc3b92f2 POSÉ ; A22 pilot-manuell b3ccc7f817 POSÉ ; ziele-paie 9a1cec7170 + pilot-1218 643d9432fd POSÉS (aveu : pilot-1218 lancé 2× avant correctif). Tri compte 2 06:50→07:37 (20 en (a) à B, 2 refus, 3 rebases, patchs C1 + I165 à COORD). Oublis P-87…P-91. Bus ebfb7e03a1.

- 19.12 07:48–08:10Z : HOTFIX I165 PRÊT reprise/hotfix-i165-1219 a103c886b1 (base prod e4371fd176). I163d PRÊT reprise/raccord-i163d-1219 0be600e355. Besoins C1 distribués (C, MZ, SELBST).

- 19.12 07:56Z : HOTFIX I165 a103c886b1 EN PROD (COORD 07:53Z). I163d PRÊT 0be600e355 (à B).
  Règle COORD « ne plus exécuter un module qui charge woche.js ou la paie » : parcours statique des imports (noms seuls) →
  backendFlag.js l.413 charge lohnEntscheide1111.js + lohn/lohnGruppeQuelle.js ; supabase.js → … → lib/woche.js.
  Bancs touchés : namen-hotfix-i165, ecran-regeln-1219 (37 modules de paie), ueberwachung-datum.chromium (styles/refonte/lohn.js).
  Propres : i158c-anzeige, ziele-pglite, pilot-1218. Constat + aveu envoyés à COORD ; bus 7381b83a2e (RESTE + REPONSES).

- 19.12 07:58Z : COORD valide la répartition (moi : I166b puis R09 ; MZ voie vi.mock) ; PROD = 5ad3b1a410. REPONSES : rebase i161g2, PAIE_NAME
  dans 7 bancs c2, scripts sous paie-garde.wache. Tri PRÊTS c2 07:37→07:55 envoyé à B (6 à poser, 2 rebase).
- 08:2xZ : I166b PRÊT reprise/raccord-i166b-1219 69f71ea64d (sur I161g 912973fd03) : hôte §13.4 dans l'écran Zeit
  (prognose134/dazu.js, PrognoseEchtHost.jsx, hostLesen.js ; V2ZeitBand 2 lignes complétées, 188 l.). Banc 20/20 UTC+Berlin, graphe 0 paie ;
  voisins sans paie verts ; bancs atteignant la paie NON lancés (liste à COORD). Build 170 assets, 0 hôte.

- ~08:45Z : I160e R09 PRÊT reprise/raccord-r09-fahrer-1219 fae50f4bb0 (patch c2 appliqué, clé fix:v2_fahrer_echt_1219 AUS ; banc neuf
  sans paie 9/9 UTC+Berlin, AUS empreinte 8b8cd60d379ebef6 re-mesurée ; c2-cles 72 ; 40 voisins sans paie verts, f4-bearbeitet-gerade rouge
  préexistant ; build 170, 0 hôte). Origine echt-r33-i160d non lancé (paie).

- 08:00Z COORD voie (a) : exécution transitive tolérée ; lire/afficher la paie interdit ; PAIE_NAME pour tout parcours.
- 08:2xZ HOTFIX UUID PRÊT reprise/hotfix-uuid-vide-1219 cea3d43f3d (base PROD 5ad3b1a410 ; namenRest1219.js + namenSicht 5 lignes
  complétées, 100 l. ; banc namen-uuid 15/15 UTC+Berlin, contre-épreuve 10 rouges ; 12 voisins verts ; build 156, 0 hôte).
- 08:3xZ suivis PRÊT reprise/raccord-suivis-1219 56c0ca6bb7 (fiche I163d sha d5a6880a2cb28d0b ; banc prognose-echt : hôte I166b admis
  sous clé AUS, 12/12). Bus 65705cc47d (RESTE + REPONSES 08:00-08:12).

- 08:28Z HOTFIX UUID EN PROD (caa573cb95). R09, suivis, sicht-paie (3a017686e3, aveu sicht-1218 lu sans filtre, correction validée) POSÉS.
- 08:5xZ relances tolérées : 12/13 bancs COORD 08:05 verts (c2-zugang 8 rouges préexistants → compte 2, non bloquant) ;
  18/18 voisins R09/UUID verts UTC+Berlin. Bus 28faa70422.

- 09:1xZ fiches DOSSIER PRÊT reprise/raccord-fiches-dossier-1219 4879b592dc (16 clés V2/anschluss : 15 AN, rollen_recht AUS) → B.
  AVEU à COORD : scripts/echtzeit-karte.mjs lit tout src sans PAIE_NAME (lancé aux lots I163d, I166b, R09) ; périmé sur l'essai, non régénéré.

- 19.12 09:28Z : SUIVI compte 2 (ordre COORD 09:25Z) écrit : bus reprise/plan-1217 29b37e3499, docs/plan-1217/compte2/SUIVI-1219.md ;
  essai f6a860c6f8 ; 75 branches : INTÉGRÉ 15, REMPLACÉ 2, MANQUE 58 (raison par ligne). Signalé à COORD.

- 19.12 09:50Z (ordre COORD 09:29Z) : REPONSES (6 demandes de rebase réelles ; 4 déjà résolues par le compte 2) et SUIVI
  avec colonne « tête actuelle » → bus f7209c1bb6. Liste des 27 bancs sans filtre de paie envoyée à C (famille 2).

## PRÉSENT
- juges/index.js → juges/richter.js (feu vert COORD) dans wt-p (reprise/raccord-signaletor-barrel-1219) : index.js = réexportation,
  4 importeurs de la Hülle → richter.js, registre régénéré. Bancs UTC+Berlin en cours ; puis build, commit, ligne REPONSES (cycles-scenes l.49/116).

## FUTUR
- PRÊT barrel complété ; SUIVI rejoué à chaque pose de B (script suivi_maj).
