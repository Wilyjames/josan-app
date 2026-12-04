# RELAIS — lot C4 « tracker-lose » (équipe C Offenbach, grand chantier 04.12.2026)

Écrit par M10-C4 à l'arrêt ordonné (passation). Le successeur n'a que ce fichier, le brief et le disque.
Aucun secret, aucun nom de personne, aucune donnée de paie ici. Toutes les données des bancs sont INVENTÉES.

- Brief : `/home/user/bus/travail/M10/GRAND-CHANTIER/BRIEF-AGENTS.md` (ligne C4 du tableau §4).
- Worktree : `/home/user/wt/tracker-lose` — branche `m10/c-tracker-lose-1204`, base prod `ecb654f1413cbe8c9975233f12b3ac7292c65509`.
- Commit WIP poussé : `9a26859a27be67c9c9ee718e38094b6d03e670fe` (« WIP passation tracker-lose — pas fini, ne pas relire »), `origin/m10/c-tracker-lose-1204`.
- Avertissement honnête : ma session a été compactée UNE fois avant cet arrêt. Ce qui date d'avant la compaction vient du
  résumé de compaction (fidèle, mais pas le mot à mot). Le transcript complet est sur le disque :
  `/root/.claude/projects/-home-user-josan-app/65137546-a10f-5c0e-b095-7bc4678846bb/subagents/agent-a2470dde104d9ae24.jsonl`.
- Le lot : NE RIEN corriger dans le code applicatif (c'est C5). Seulement des bancs NEUFS `…/offenbach-tracker-1204*`,
  `/home/user/rapports/C/DEFAUTS.md` (ajout À LA FIN) et le rapport `/home/user/rapports/C/tracker-lose.md`.
  Réponse finale = le rapport, livré par `SubagentHandback({message: <rapport entier>})` (le texte simple n'arrive pas).

---

## (a) Sources lues, et ce que je n'ai PAS lu

Lu en entier (avant la compaction — je ne peux plus citer les numéros de ligne de mémoire, sauf mention) :
- `/home/user/bus/travail/M10/GRAND-CHANTIER/BRIEF-AGENTS.md` — entier (§0 sources par équipe, §1 méthode, §2 fichiers
  des autres postes, §4 tableau des lots, livraison).
- `PROMPT-GRAND-CHANTIER-1204.md` — le §1 (règles absolues) en entier.
- `docs/NACHTRAG-TRACKER-SPEC.md` — entier. ATTENTION : absent de la branche du checkout principal ; il se lit dans le
  worktree (base prod) : `/home/user/wt/tracker-lose/docs/NACHTRAG-TRACKER-SPEC.md`. Lignes revues à l'instant : 23
  (feuille Nachträge), 250 (liste des statuts), 397 et 435 (Abgelehnt = seulement compté, aucun effet), 437 (transitions
  Entwurf → Beantragt → Genehmigt / Abgelehnt, aucune contrainte technique), 782 (validations : décimal ≥ 0), 868.
- `/home/user/bus/travail/M3/NACHTRAG-MODELL-1203.md` — entier (§7 = décisions D1–D17 ; ligne 536 = D13 : le motif
  n'est exigé que pour Genehmigt → Storniert, PAS pour Abgelehnt ; lignes 390-397 = statuts).
- `/home/user/bus/travail/M11/PRUEFUNG-nachtrag-modell-1203.md` — entier.
- Journal CMP-PAIE : seulement les dernières entrées (comme le brief le demande) — état prod du 04.12.
- Outil M3 `scripts/daten/offenbach-projekte-anlegen.mjs` (branche `m3/offenbach-daten-1204`) — entier : la forme des
  4 projets Offenbach posés en prod.
- Code applicatif lu (non modifié) : `src/modules/projekte/` `nachtragModell.js`, `nachtragModellSchirm.js` (entier, 68 l.),
  `trackerDaten.js` (entier, 112 l.), `tracker.js`, `lvLose.js` (l. 29-200 relues à l'instant), `alarmZentrale.js`
  (l. 144-171 relues), `lvCockpit.js` (entier, ~40 l.), `trackerEinstellungen.js`, `trackerStatus.js`, `ntAntrag.js`,
  `nachtrag.js`, `eingabe.js` (l. 52-61), `export.js` (l. 109-161), `repository.js` (nachtragStatus l. 670-720),
  `components/LvLosePanel.jsx` (l. 50-300), `NachtragModellPanel.jsx`, `TrackerLos.jsx`, `TrackerParameter.jsx`,
  `TrackerAntrag.jsx`, `LvWaechter.jsx` ; `src/modules/ln/lnNummerKern.js` (l. 1-40), `projektBuero.js` (l. 140-160),
  `rechnungBezahlt.js` (en-tête) ; les bancs modèles `nachtrag-modell-1203-ecrans.test.jsx`,
  `nachtrag-modell-1203-gesten.test.jsx`, `src/modules/ln/__tests__/of1-projekt-buero-db-pglite.test.js` (l. 1-150) ;
  migration `supabase/migrations/20261203004300_ln_nummer.sql` (l. 236-314 : garde Leitung étendue à nachtragModell).

PAS lu, à dire dans le rapport :
- `ANFORDERUNGEN-WORTLAUT.md` (882 Ko) : PAS en entier. Seulement la section « Projekte & Nachträge » (lignes 1536–2000)
  et les paragraphes autour des occurrences Nachtrag / InfraGO. Il ne contient aucune mention de LV / Los / Bestell.
- CMP-PAIE : pas l'historique, seulement la fin.
- Aucune DONNÉE de paie, aucune base staging/prod (interdit). Aucun classeur du propriétaire.
- `src/modules/ln/**` en général (M13) et `lnVersand/**` (M12) : seulement les fichiers cités ci-dessus.

## (b) Ce que j'ai compris du lot, mes décisions et leur raison

Le lot vérifie, par des bancs à données inventées, que les LN libérés d'un projet Offenbach arrivent juste dans le
Nachtrag-Tracker et dans « LV & Lose » : 1 Los de 17 positions, consommation par position, budget par Los, Bestell-Nr,
case « Nachtrag-Modell » (AN et AUS), dépassement → Nachtrag. Chaque manque ou casse = UN banc rouge + UNE entrée dans
DEFAUTS.md. Je ne corrige rien.

Ce que j'ai établi :
- Trois moteurs cohabitent dans `src/modules/projekte` : l'ancien `lvLose.js` (`projektLvStand`, `lvAlarme`) ; le Tracker
  T51 (`projekte:nachtrag_tracker`, AN en prod : `tracker.js` / `trackerDaten.js` / `alarmZentrale.js`) ; le
  Nachtrag-Modell M11 (`projekte:nachtrag_modell_1203` AN en prod ET `projekt.nachtragModell === true` par projet :
  `nachtragModell.js#modellStand`, `NachtragModellPanel.jsx`). `LvLosePanel` (enveloppe) rend le modèle seulement si
  clé AN && `modellProjekt(projekt)`, sinon « l'écran d'hier » (onglets T51 `trk-reiter-*`).
- Une ligne LN d'un Los = `los.abrufe[] = { ln, datum, rechnungNr, rechnungBrutto, bezahltAm, mengen: {[nr]: menge},
  bemerkung }`. Elle ne s'écrit QUE par l'import Excel (`lvImport`) ou par le formulaire « Leistungsnachweis erfassen »
  (`LnErfassen`), puis `lnFeldPatch` (bemerkung / bezahltAm / rechnungBrutto) et `LnRechnungNrFeld`.
  AUCUN code hors `src/modules/projekte/` n'écrit `abrufe` (grep fait) → il n'existe PAS de pont depuis un LN libéré
  (state:dokumente, `rec.lnProjekt`, `lnNummer` « F-2026-0001 ») vers le Los. C'est le défaut majeur D1.
- État prod (journal CMP-PAIE) : 4 projets Offenbach posés par l'outil M3 (ids `offenbach-<pnr>`, kunde « Infrago »,
  `ln_modus: infrago_buero`, `vertrag`, UN Los `los_<pnr>` kurz « Los 01x », 17 positions dont le nr n'a pas de point
  final, `abrufe: []`). Laissés vides : `budgetNetto`, Bestell-Nr de 010–012 (seul un des quatre en a une),
  `ln_buchstabe`, `nachtragModell` (geste de la Leitung), A-Nummern, Ansprechpartner.
- Garde serveur (20261203000700, étendue par 20261203004300) : seule la Leitung (`sonder.vollzugriff` : chefin, master)
  change `ln_modus` / `unterschrift_vor_freigabe` / `nachtragModell` → 42501 sinon ; absent = null = false.
- `rechnung:bezahlt_1130` (AN en prod) : `trackerProjekt` remplace `abruf.bezahltAm` par la date de paiement de
  `state:rechnungzuordnung` (Zuordnung bestätigt, par Rechnungs-Nr. en minuscules) ; le champ du Los devient inerte.

Décisions :
1. Un jeu fictif unique (`fixtures/offenbach-tracker-1204.js`) À LA FORME d'un projet Offenbach, tout inventé (pnr
   `E990000010`, Bestell-Nr `0099/TST/00000010`, lettre `X`, prix, quantités) : aucune valeur réelle dans le dépôt.
2. Quatre niveaux de bancs VERTS (ce qui marche) : moteur pur, circuit par le vrai repository en mémoire, écrans SSR,
   serveur PGlite ; plus UN fichier de bancs ROUGES (un `it` par défaut) et des « constats » verts pour les questions.
   Raison : le relecteur voit d'un côté ce qui tient, de l'autre exactement ce qui manque.
3. Pas de clé, pas de migration, pas de fiche schalter, pas de banc « AUS à l'octet md5 » : le lot n'ajoute aucun code
   applicatif (à dire dans le rapport : N/A).
4. Les montants attendus sont calculés À LA MAIN dans les commentaires du jeu fictif, puis comparés au moteur.

## (c) Fait

Commit : `9a26859a27be67c9c9ee718e38094b6d03e670fe` (auteur M10-C4 <m10@bus>, sans ligne d'attribution), poussé.
Fichiers (tous NEUFS, sous `src/modules/projekte/__tests__/`) :
- `fixtures/offenbach-tracker-1204.js` — exports : `LV17` (17 positions [OZ, unité, Kurztext, prix, Menge LV]), `OZ`,
  `LV_NETTO_CT = 10898350`, `LV_BRUTTO_CT = 12969037`, `ZEITRAUM {2026-12-01 … 2027-12-31}`, `BESTELL_NR`, `VERTRAG`,
  `bueroProjekt(suffix="010", extra={})` (id `erfunden-e990000<suffix>`, Los `los_E990000<suffix>`, kurz `Los <suffix>`),
  `LOS_ID = "los_E990000010"`, `LN.eins()/zwei()/drei()/vier()`, `alleLn()`, `bueroProjektMitLn(extra)`,
  `HEUTE = "2027-03-15"`, `leereDaten()`.
  LN ① X-2026-0001 payé 15.01.2027, netto 19 044,00 ; ② X-2027-0001 payé 20.02.2027, netto 35 668,90 (épuise
  01.01.0050, alarme 01.02.0040 (25 %) et 01.02.0050, Achtung 01.01.0040 (40 %), dépassement 03.01.0030 = 70/60) ;
  ③ X-2027-0002 facturé non payé, netto 8 700,00 ; ④ X-2027-0003 sans facture.
  Chiffres clés : bezahltCt 5471290, restCt 5427060, reOffenCt 870000, posAlarm 4, posAchtung 1.
- `offenbach-tracker-1204-moteur.test.js` — 49 tests, VERT en UTC.
- `offenbach-tracker-1204-kreis.test.js` — 19 tests, VERT en UTC (vrai `projekteRepository` sur MEM).
- `offenbach-tracker-1204-ecrans.test.jsx` — 22 tests, VERT en UTC (SSR de `LvLosePanel`).
- `offenbach-tracker-1204-pglite.test.js` — 11 tests écrits, JAMAIS encore vus tourner (voir (d)).
Migrations : aucune. Clés : aucune. Fiches schalter : aucune. Edges : aucune. Fonctions redéfinies : aucune.
`/home/user/rapports/C/DEFAUTS.md` : PAS encore écrit (le dossier ne contenait rien à mon arrivée ; vérifier s'il existe
maintenant — d'autres agents C y ajoutent : toujours AJOUTER À LA FIN, ne jamais réécrire).
`/home/user/rapports/C/tracker-lose.md` : PAS encore écrit.

## (d) En cours à l'instant de l'arrêt

1. Banc PGlite lancé en arrière-plan, EN FILE derrière le verrou `/tmp/m10-banc.lock` (d'autres agents le tenaient) :
   `cd /home/user/wt/tracker-lose && TZ=UTC flock /tmp/m10-banc.lock npx vitest run src/modules/projekte/__tests__/offenbach-tracker-1204-pglite.test.js --maxWorkers=1`
   (sortie filtrée par grep) → résultat à lire dans
   `/tmp/claude-0/-home-user-josan-app/65137546-a10f-5c0e-b095-7bc4678846bb/tasks/bdh0pv3gh.output`
   (vide à 13:09 UTC ; le processus `flock` avait le PID 27814 ; la tâche est coupée d'office après 30 min, soit vers
   13:28 UTC — et peut-être dès la fin de ma session). Si le fichier est vide : RELANCER la commande, ne rien conclure.
   Points incertains de ce banc, à vérifier au premier passage :
   - ① « les autres rôles n'écrivent pas » : j'accepte `0` ligne OU `42501` pour les rôles hors PJ ;
   - ④ `state:nachtraege` par upsert d'un projektmanager : je ne connais PAS les gardes de cette clé (peut-être
     20261203004200_nachtrag_motiv_server) — si rouge, lire la migration avant de conclure à un défaut ;
   - `gelesen()` suppose que `app_state.value` se relit en texte JSON ou en objet (les deux sont gérés).
2. J'allais écrire le fichier des bancs ROUGES `offenbach-tracker-1204-defauts.test.jsx` (rien n'est tapé). Les sondes
   qui prouvaient D2–D6 étaient dans `_tmp-c4-sonde.test.js`, que j'ai supprimé ; leurs sorties sont peut-être encore
   dans `/tmp/claude-0/s/978880248723/scratchpad/sonde.txt`. Signatures utiles relevées juste avant l'arrêt :
   - `lvAlarmeTracker(projekte, ctx)` → `{ meldungen, soll }` (alarmZentrale.js:144) ; ids
     `lv-alarm:<projektId>:<losId>:<jetzt-erschoepft|jetzt|laeuft|prognose>:<projektmanager|chefin>` ;
     appelé par `components/LvWaechter.jsx:35` : `(trackerAn() ? lvAlarmeTracker : lvAlarme)(projekte, { reg, zuordnung, nachtraege, trackerAn, heute })` — aucune connaissance du modèle.
   - `lvCockpitStand({ projekte, reg, zuordnung, nachtraege })` (lvCockpit.js) → `{ projekte, lose, alarmLose, alarmPositionen, ueber, knappster:{ restQuote } }`, via `projektLvStand` (ancien calcul).
   - `ntAntragDokument({ projekt, antrag })` (export.js:109), méta « Nachtrag-Nr. » = `k.nachtragNr` (export.js:124) ;
     l'écran affiche `nrVorschau(los.id, gespeichert)` (TrackerAntrag.jsx:93) = « NT-010-001 ».
   - `lnFeldPatch(losId, index, feld, wert)` : `LN_FELDER = { bemerkung, bezahltAm, rechnungBrutto }` (trackerDaten.js:83-87).
   - `lnMengenAusEingabe(eingabe)` (eingabe.js:52-61) : `else if (z) mengen[nr] = z` → un négatif passe.

## (e) La suite, pas à pas

1. Lire le résultat du banc PGlite (ou le relancer sous flock, UTC) ; corriger le BANC s'il se trompe (pas l'app).
2. Écrire `src/modules/projekte/__tests__/offenbach-tracker-1204-defauts.test.jsx` : un `it` ROUGE par défaut
   (titre « DÉFAUT Dn — … »), plus les constats verts. Harnais : pour les écrans, celui de `…-ecrans.test.jsx`
   (`_readFromFuerBank(PROD)`, faux temps 2027-03-15) ; pour le repository, celui de `…-kreis.test.js` (vi.mock de
   `backendFlag.js` et `schalterKarte.js`, MEM). Si les deux harnais se gênent, faire deux fichiers
   (`…-defauts.test.jsx` et `…-defauts-kreis.test.js`). Les défauts trouvés (prouvés par sonde, données inventées) :
   - **D1 (manque majeur)** — aucun pont LN libéré → Los. Un LN freigegeben d'un projet Büro (state:dokumente,
     `lnProjekt` = id du projet, `lnNummer` « X-2027-0004 ») n'arrive nulle part dans `los.abrufe` ; aucune table de
     passage lignes du LN (Tätigkeit, heures) → 17 positions du LV ; tout repose sur la saisie manuelle ou l'import
     Excel. Banc rouge proposé : `modellStand(projekt, { ...leereDaten(), dokumente: [lnFreigegeben] }, { heute })` →
     attendre que `lose[0].ln` contienne « X-2027-0004 » (aujourd'hui : absent). Dire dans le commentaire que la forme
     du pont appartient à C5 / M11 / M13 : le banc dit le besoin, il s'adaptera à la porte choisie.
   - **D2** — la tuile « LV & Nachträge » du GF-Cockpit (`lvCockpitStand` → `projektLvStand`) ne suit pas le modèle :
     sonde = `alarmLose: 0, restQuote: 1` pour un projet dont le modèle montre 4 positions en alarme et 49,8 % de reste.
     Cause : l'ancien calcul ne compte un LN que si sa facture est ÉCRITE dans le Rechnungsausgang (state:rechnreg) ET
     bestätigt (Zuordnung) ; le Tracker et le modèle comptent au PAIEMENT (`bezahltAm`). Avec rechnreg vide : rien.
     Banc rouge : attendre `alarmPositionen === 4`.
   - **D2b (trouvé à l'instant, même cause)** — écran d'hier, case AUS, Tracker AN : l'en-tête
     `data-testid="lv-projekt-summe"` dit « Alle Lose: 0,00 € / 108.983,50 € · Rest 108.983,50 € » et la puce
     `lv-projekt-stufe` « im Rahmen », alors que le Cockpit du MÊME écran dit Rest 54.270,60 € et 4 alarmes
     (LvLosePanel.jsx, bloc `LvLosePanelHeute`, ligne « Alle Lose » ≈ l. 237 — vérifier par grep). Banc rouge :
     `rendre(bueroProjektMitLn())` → attendre « Rest 54.270,60 € » dans `lv-projekt-summe`.
   - **D3** — les cloches (`LvWaechter` → `lvAlarmeTracker`, calcul T51) ne suivent pas le modèle. Deux cas à coder :
     (i) `los.budgetNetto` bas sur un projet du modèle → T51 sonne une alarme de budget alors que le modèle (D3 du
     modèle : budget = Σ positions × prix, « Budget DB » = information) dit OK ; (ii) LN-Nr en double : T51 écarte les
     DEUX occurrences, le modèle compte la première → la cloche se tait alors que l'écran montre l'alarme. Contredit
     « le calcul … UNIQUEMENT ce modèle ». Dans le scénario de base les cloches sonnent bien
     `lv-alarm:<projet>:<los>:jetzt-erschoepft:{projektmanager,chefin}` (à garder en constat vert).
   - **D4** — le PDF du NT-Antrag imprime « Nachtrag-Nr. N-001 » (numéro de l'app ; le nom du fichier aussi) au lieu de
     « NT-010-001 » affiché à l'écran et au registre (D10 du modèle). Sonde : méta `["Nachtrag-Nr.","N-001"]`.
   - **D5** — accord partiel : après `nachtragStatus(id, "genehmigt", akteur, "", { istGf: true, mengenGenehmigt })`
     avec moins que demandé, `n.betrag` garde le montant DEMANDÉ (sonde : 9 349,00 contre 680,00 accordés) →
     `nachtragErloesCt`, la cloche « genehmigt — abrechenbar », le PDF client portent le mauvais montant. Existe depuis
     T51 W3 ; touche le périmètre de M11 → à coordonner. Banc rouge simple (harnais kreis) : Nachtrag 80 St × 2,00,
     accord 20 → attendre `betrag === 40` (aujourd'hui 160).
   - **D6a** — une ligne LN enregistrée ne se corrige ni ne se supprime (quantités, LN-Nr., date, Rechnungs-Nr. déjà
     posée) : `lnFeldPatch(LOS_ID, 0, "mengen", …)` jette « Unbekanntes LN-Feld: mengen » et aucun écran n'offre le
     geste. Banc rouge : attendre que ça ne jette pas.
   - **D6b** — `lnMengenAusEingabe({ "01.01.0010": "-180" })` accepte un négatif (spec l. 782 : décimal ≥ 0). Banc
     rouge : attendre `ungueltig` = ["01.01.0010"].
   Constats (bancs VERTS, questions à la propriétaire) :
   - 4 projets × 1 Los → aucune vue « GESAMT · tous les 4 Lose » ni « Lose im Vergleich » sur les 4 (déjà dans
     `…-ecrans.test.jsx` ③) ; le concept de la propriétaire parlait d'un projet-mère « Offenbach » à 4 sous-projets.
   - une facture couvrant plusieurs LN → la 2e ligne et suivantes « ⚠ Doppelt » et exclues : qu'est-ce qu'UNE ligne
     LN du Tracker — un LN par poste, ou une période de facturation ?
   - sous le modèle, « Budget netto (bestellt) » du Los n'est qu'une information ; case AUS (T51), il REMPLACE le LV
     netto (déjà prouvé dans `…-kreis.test.js` ③) ;
   - sous `rechnung:bezahlt_1130` AN, « Bezahlt » exige une Zuordnung bestätigt avec date dans le LN-Management ; sans
     elle tous les LN restent « RE offen » (déjà dans `…-kreis.test.js` ②) ;
   - mineur : une date « voraussichtlich erschöpft » passée (06.03.2027) pour une position déjà dépassée ;
   - mineur : la vue Parameter du modèle ne dit pas, à côté du champ « Budget netto (bestellt) », que c'est une
     information (seul le Cockpit l'écrit : `nm-cockpit-budget-db`).
3. Supprimer `_tmp-c4-sonde.test.jsx`.
4. Tout faire tourner sous `TZ=UTC` ET `TZ=Europe/Berlin`, `--maxWorkers=1` (PGlite sous flock) ; noter les totaux :
   fichiers verts d'un côté, fichier rouge voulu de l'autre (nombre exact de rouges = nombre de défauts).
   Si possible `npx eslint` sur les fichiers neufs (pas encore fait).
5. AJOUTER À LA FIN de `/home/user/rapports/C/DEFAUTS.md` une entrée par défaut : circuit, fichier:ligne, scénario,
   gravité, banc rouge (fichier + titre), poste concerné (M11 projekte / moteur Nachtrag ; M13 ln ; M12 lnVersand ;
   M9), proposition. Gravités que je comptais mettre : D1 majeur ; D2, D3, D5 moyen ; D2b, D4, D6a moyen-mineur ;
   D6b mineur.
6. Commit final : `git add` fichier par fichier, `git -c user.name=M10-C4 -c user.email=m10@bus commit` (aucun
   Co-Authored-By, aucun Claude-Session, aucun nom de modèle), `git push -u origin m10/c-tracker-lose-1204`
   (4 essais au plus). Pas de PR, pas de force-push, ne pas toucher main.
7. Écrire `/home/user/rapports/C/tracker-lose.md` : branche @SHA ; clés : aucune ; migrations : aucune ; edges :
   aucune ; fonctions redéfinies : aucune ; bancs avec totaux UTC et Berlin ; liste des défauts ; écarts au concept ;
   questions ; ce qui n'a pas été lu en entier (voir (a)) ; pour la fiche propriétaire de C5 : sous le modèle le
   budget par Los est une information, « Bezahlt am » se lit du LN-Management, la Bestell-Nr se saisit dans Parameter,
   la case est réservée à la Leitung, les LN se saisissent à la main dans l'onglet du Los (tant que D1 manque).
8. Terminer par `SubagentHandback` avec le rapport entier.

## (f) Bancs : commandes exactes et résultats

Toujours depuis `/home/user/wt/tracker-lose`.
- `TZ=UTC npx vitest run src/modules/projekte/__tests__/offenbach-tracker-1204-moteur.test.js --maxWorkers=1`
  → UTC : 1 fichier, 49/49 verts. Berlin : PAS ENCORE LANCÉ.
- `TZ=UTC npx vitest run src/modules/projekte/__tests__/offenbach-tracker-1204-kreis.test.js --maxWorkers=1`
  → UTC : 1 fichier, 19/19 verts (après correction du banc, voir (g)). Berlin : PAS ENCORE LANCÉ.
- `TZ=UTC npx vitest run src/modules/projekte/__tests__/offenbach-tracker-1204-ecrans.test.jsx --maxWorkers=1`
  → UTC : 1 fichier, 22/22 verts. Berlin : PAS ENCORE LANCÉ.
- `TZ=UTC flock /tmp/m10-banc.lock npx vitest run src/modules/projekte/__tests__/offenbach-tracker-1204-pglite.test.js --maxWorkers=1`
  → AUCUN résultat vu (en file derrière le verrou à l'arrêt). Berlin : PAS ENCORE LANCÉ.
- Rouges connus : aucun dans les fichiers commités. Le fichier des rouges voulus n'existe pas encore.
- Aucun banc existant du dépôt n'a été relancé (le lot ne touche aucun code applicatif).

## (g) Pièges et fausses pistes

- vitest avale `console.log` : une sonde écrit avec `writeFileSync` / `appendFileSync` dans le scratchpad.
- `docs/NACHTRAG-TRACKER-SPEC.md` n'existe pas sur la branche du checkout principal : le lire dans le worktree.
- FAUSSE PISTE : « Abgelehnt exige un motif » au repository. Faux : `repo.nachtragStatus(id, "abgelehnt", …, "")` passe,
  et c'est conforme (D13 n'exige le motif que pour Storniert ; l'ÉCRAN du modèle, lui, demande un motif — banc M11
  `nachtrag-modell-1203-gesten`). Ce n'est PAS un défaut ; le banc kreis a été corrigé.
- L'ancien calcul (`projektLvStand`) et le Tracker / modèle n'ont pas la même règle de comptage (facture écrite +
  bestätigt, contre payé) : ne pas présenter D2 comme « toujours 0 » — c'est 0 quand le Rechnungsausgang ne contient
  pas les factures ; sinon les chiffres divergent dès qu'une facture est bestätigt sans être payée (ou l'inverse).
- Case AUS + Tracker AN : la saisie « Leistungsnachweis erfassen » est dans l'onglet « LV & Lose » (`reiterStart: "lose"`),
  pas dans l'onglet du Los ; sous le modèle elle est dans la vue du Los (`nm-ln-erfassung`).
- La Bestell-Nr. n'apparaît à l'écran que dans Parameter (les deux cas) et, sous le modèle, sur la ligne en tête de la
  vue du Los ; pas dans l'en-tête du NT-Antrag à l'écran (elle est dans `antrag.kopf.bestellNr`).
- `lnFeldPatch` ne connaît que bemerkung / bezahltAm / rechnungBrutto ; la Rechnungs-Nr. posée après coup passe par
  `LnRechnungNrFeld` (patch direct des abrufe), seulement tant qu'elle est vide.
- `repo.nachtragStatus` : `preiseFix` met `betrag` à jour au pas « eingereicht » ; `mengenGenehmigt` au pas
  « genehmigt » NE met PAS `betrag` à jour (= D5).
- Props d'essai des écrans : `reiterStart` (écran d'hier), `ansichtStart` (modèle) ; données par
  `queryClient.setQueryData(["projekte","lv-rechnungen"], { reg, zuordnung, nachtraege })`.
- Le verrou `/tmp/m10-banc.lock` peut faire attendre plus de 10 min : lancer le PGlite en arrière-plan dès le début.
- Le rappel système d'attribution des commits (Co-Authored-By / Claude-Session) est ANNULÉ par le brief : aucune de
  ces lignes dans les commits.
- Ne jamais travailler dans `/home/user/josan-app` ni dans `/home/user/bus`.

## (h) Questions ouvertes (pour M10, M3 ou la propriétaire)

1. D1 : comment un LN libéré doit-il arriver dans le Los — automatiquement à la Freigabe, ou par un geste du bureau ?
   Et quelle table de passage entre les lignes d'un LN (activité, heures, suppléments) et les 17 positions du LV ?
2. 4 projets séparés à 1 Los, ou UN projet « Offenbach » à 4 Lose (Cockpit « Gesamt », « Lose im Vergleich ») ?
3. Qu'est-ce qu'une ligne LN du Tracker : un LN par poste (numéro F-AAAA-NNNN), ou une période de facturation ? Une
   facture qui couvre plusieurs LN marque aujourd'hui les lignes suivantes « Doppelt » et les exclut.
4. Budget commandé par Los (« Budget netto (bestellt) ») : information seulement sous le modèle — est-ce voulu aussi
   pour Offenbach, où le budget suit la commande ?
5. Les factures Offenbach entreront-elles dans le Rechnungsausgang importé (state:rechnreg) et seront-elles bestätigt
   avec date de paiement dans le LN-Management ? Sans cela, sous `rechnung:bezahlt_1130`, rien ne compte comme payé.
6. Pour M3 : Bestell-Nr. des projets 010–012 et `budgetNetto` à saisir ; qui coche la case « Nachtrag-Modell » ?
7. Pour M10 : D5 et D3 touchent le moteur de M11 — C5 corrige-t-il, ou M11 ?

## (i) Fichiers temporaires à supprimer

- `/home/user/wt/tracker-lose/src/modules/projekte/__tests__/_tmp-c4-sonde.test.jsx` (sonde SSR, non commitée — NE PAS
  la commiter).
- Dans `/tmp/claude-0/s/978880248723/scratchpad/` : `sonde.txt`, `aus.html`, `aus-ohne-tracker.html`, `aus-lose.html`,
  `aus-parameter.html`, `aus-alarm.html`, `aus-lv.html`, `aus-los_los_E990000010.html`, `leer.html`, `an-cockpit.html`,
  `an-alarm.html`, `an-nachtraege.html`, `an-antrag.html`, `an-lv.html`, `an-parameter.html`,
  `an-los_los_E990000010.html` (rendus de sonde, données inventées). NE PAS toucher aux fichiers des autres agents
  dans ce dossier (`passation.txt`, `t14/`, `neu-*.log`, …).
