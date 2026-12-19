# PLANSPIEL-2 — état (lecteurs des intérieurs, 6 domaines)

Branche : reprise/planspiel2-innen-1218 (depuis origin/reprise/pose-1217-k @ 84201a787f).
Mission : lesen/innen/<domaene>.js (Kraftstoff, Fuhrpark, Material, Unterkunft, Fahrgemeinschaft, Anträge) + bancs lesen/innen/__tests__/.

## Journal
- 18.12 18:45Z : contrat du modèle d'intérieur (10 lignes) envoyé à PLANSPIEL (session_016ocQJZkqe4dYh21s4VM5P4), copie COORD. En attente d'accord.
- 18.12 18:58Z : étude des sources Kraftstoff (leitstandAus de fuelreqRein.js, catalogue kraftstoff_ablauf_*, liens profonds par src/lib/navigation/adresse.js adresseBauen/linkAdresse — module pur vérifié par regelLeserTransitiv). logic.js du Kraftstoff NON importable (tire src/lib/woche.js, interdit) → lecteur autonome.

- 18.12 19:15Z : PLANSPIEL sans réponse (relancé une fois) → Kraftstoff codé sur le contrat proposé (adaptable).
- 18.12 19:25Z : LOT 1 KRAFTSTOFF PRÊT. lesen/innen/_innen.js (aide commune du contrat) + lesen/innen/kraftstoff.js (lesenInnenKraftstoff, clé planspiel:innen_kraftstoff_1218 AUS) + banc lesen/innen/__tests__/kraftstoff.test.js 17/17 UTC et Berlin ; garde-lecteurs 6/6, garde-paie 4/4, garde-cles 4/4 UTC et Berlin ; build factice 142 assets, 0 hôte réel. Sources : kraftstoffRepository.leitstand() (anfragen, rueckzahlungen, belegverluste, tankbelegPapierkorb ; JAMAIS lohnabzuege/konten/bewegungen), fahrzeuge(), file des signaux.

- 18.12 19:20Z : COORD fixe le partage : PLANSPIEL-2 = Kraftstoff, Fuhrpark, Material ; PLANSPIEL-3 = Unterkunft, Fahrgemeinschaft, Anträge (il importe _innen.js). Branche PLANSPIEL-3 (reprise/planspiel3-profile-1218 @ 11455404df) fusionnée ici pour kw.js (une seule source).
- 18.12 19:23Z : règle de la Chefin « le bureau voit le nom de tous les Mitarbeiter » → _innen.js#namenRegel (BUERO de lesen/signale.js = BUERO_LISTE de leserRpc.js, vérifié par banc ; leserRpc.js non importable : tire Supabase). MA : « Du » pour lui-même seulement.
- 18.12 ~19:45Z : LOT 2 FUHRPARK PRÊT + Kraftstoff aligné (liens Baustelle par baustelleId via quellen.baustellen, stand.kw via kw.js, nichtGelesen [{id,text}], liens profonds linkAdresse, clés INNEN_<D>_SCHALTER littérales, manifeste des clés régénéré par script). Bancs kraftstoff 20/20, fuhrpark 10/10, baustelle/mitarbeiter/profil-innen 8/11/13, garde-lecteurs 6/6, garde-paie 4/4, garde-cles 4/4, messung-alles 25/25 — UTC et Berlin. Build factice 142 assets, 0 hôte.

- 18.12 19:29Z : LOT 3 MATERIAL PRÊT. lesen/innen/material.js (articles + Mindestbestand, chaque pièce par n° d'inventaire = dernier mouvement, Ausgaben/Übergaben, Verlust/Schaden, Rückgaben à contrôler, nicht erhalten, Verbrauch ; aucun prix). Bancs UTC et Berlin : material 10/10, kraftstoff 20/20, fuhrpark 10/10, baustelle-innen 8/8, mitarbeiter-innen 11/11, profil-innen 13/13, garde-lecteurs 6/6, garde-paie 4/4, garde-cles 4/4, messung-alles 25/25. Manifeste des clés régénéré par script (1135, --pruefen 0). Build factice 142 assets, 0 hôte.
- NB : l'heure « 19:48 » de la SYNC précédente était fausse (horloge machine 19:25) ; heures prises désormais par `date -u`.

- 18.12 19:36Z : ordre COORD LOT 4 — inventaire des éléments cliquables de la ville (pose-1217-l @ 657fa6e8c1).
- 18.12 19:45Z : LOT 4 INVENTAIRE FAIT → docs/plan-1217/PLANSPIEL-INNEN-INVENTAR.md (1 412 éléments de fiche.gen.json : 346 servis, 1 046 MANQUE, 20 paie sans intérieur), régénérable par scripts/planspiel-1218/{inventar,md}.py. Partage : P3 = Wochenplan (84), Tagesberichte/LN (48), Projekte (39) ; P2 = Signale/Koordination (163), QM (55), Finanzen+Statistik (45), Verwaltung (35), Kommunikation (12), Zwilling-Maschinerie (565).

- 18.12 19:45Z : LOT 5 SIGNALE PRÊT. lesen/innen/signale.js (clé planspiel:innen_signale_1218 AUS) : catalogue V2 des signaux (signale1216/signalPlan.js, module de données pur) sans la paie, canal/délai/paliers/destinataires, état allumé/éteint par la carte read_from ; messages en attente de la Glocke (id, typ, an, dates — jamais titel/text/details) liés au profil ou au Mitarbeiter, au type, à l'Ablauf et au pas ; absences comptées seulement ; gestes du catalogue avec lien. Bancs UTC et Berlin : signale-innen 9/9 + les 10 autres (voir LOT 3) verts ; manifeste 1136 (--pruefen 0) ; build 142 assets, 0 hôte.

- 18.12 19:46Z : COORD : QM, Verwaltung et Kommunikation passent à PLANSPIEL-3. Ma suite : finanzen.js, puis zwilling par familles.
- 18.12 19:49Z : LOT 6 FINANZEN PRÊT. lesen/innen/finanzen.js (clé planspiel:innen_finanzen_1218 AUS ; écrans finanzen, rentab, bilanz, monat, quartal) : chaque facture du Rechnungsausgang (rechnreg.rows) — état offen/überfällig/bezahlt/storniert/Gutschrift, montants de facture, échéance, client, Baustelle (id), Objekte (A-Nr.) ; Ablauf Zahlungseingang ; signal Rechnung fehlt. Aucune paie même agrégée : n'importe ni lib/geld.js ni ln/rechnung.js (tous deux tirent lohn.js) ; règles Storno/Gutschrift recopiées. Banc paie-ohne-innen : les éléments de paie du Planspiel n'ont aucun intérieur (aucun écran, signal, Ablauf ni import de paie dans lesen/innen/). Bancs UTC et Berlin : 13 fichiers verts (finanzen 7/7, paie-ohne-innen 3/3, + les 11 précédents) ; manifeste 1137 ; build 142 assets, 0 hôte.

- 18.12 19:52Z : LOT 7 ZWILLING PRÊT. lesen/innen/zwilling.js (clé planspiel:innen_zwilling_1218 AUS) : UN intérieur par famille (15 quartiers : 7 Organe, Regler, Netz, Katalog, Zeit, Umsetzung, Störungen, Fenster, Kanal), choisi par `ziel` (clé de famille ou id du quartier) ; chaque maison du quartier (relevé fiche.gen.json, heim) : phrase (klar() de fiche.js), programmiert/geplant, lien vers l'écran, liens, univers du domaine (récursion innen) ; paie retirée et comptée ; Live-Zustand « nicht gelesen ». Bancs UTC et Berlin : 14 fichiers verts (zwilling-innen 7/7 + les 13 précédents) ; manifeste 1138 ; build 142 assets, 0 hôte.
- Inventaire mis à jour : 1 060 servis, 271 MANQUE (tous P3 sauf Statistik : 1), 20 paie, 61 sans maison dans la ville (heim vide).

- 18.12 19:54Z : inventaire mis à jour — PLANSPIEL-3 a livré wochenplan, berichte, projekte, qm, verwaltung, kommunikation (reprise/planspiel3-profile-1218 @ 99a52f1eee ; _innen.js et kw.js identiques aux miens, vérifié). ww.1309 (Statistik) habite le quartier Gedächtnis → servi par zwilling.js (tranché). Bilan : 1 331 servis, 0 MANQUE, 20 paie sans intérieur, 61 sans maison dans la ville. Partiels connus : Finanzen (Kosten, Defizit, Eingangsrechnungen), Fuhrpark (6 écrans), Material (PSA).

## Prochain point
Tous mes lots livrés ; en attente d'ordre de COORD.

- 18.12 20:08Z : LOT 8 « combler les partiels » PRÊT @ 6575a4567e. Fuhrpark : Versicherung (Beitrag, Laufzeit, Status ; jamais la Nummer ; Ablauf einstellungen = assurances qui expirent), ADAC (ja/nein, bis), Fahrten (quellen.fahrten = fahrtenJeFahrzeug de l'hôte, somme seulement), Fahrzeugpostfach (art + date), Kfz-Kosten (art, Betrag, Datum ; Lohn/Abzug/Bußgeld écartés) ; Führerschein = stand.keinInneres « persönliches Dokument ». Material : PSA & Kleidung (Bestand, Ausgaben agrégées, Größen ; jamais de nom). Statistik kosten/statkosten/defizit/rentab/statzuord = « kein Inneres (Lohnanteil) » (StatistikBereich lit lohnkosten.js/firmenkosten.js). abl.eingangsrechnung = MANQUE (aucune source). zwilling.js : ziel accepte l'id de tout élément (→ son heim). Inventaire : 1324 servis, 1 MANQUE, 6 kein Inneres, 20 PAIE, 61 NK. Bancs innen 10 fichiers UTC+Berlin verts (206 tests/TZ) ; garde lecteurs/paie/cles/epingles/serveur verts ; garde-ecran ROUGE sur baustelle.js:110 de PLANSPIEL-3 (« ?? 0 » dans un tri) — signalé à PLANSPIEL-3 ; mes 2 cas material.js corrigés. Manifeste à jour ; build factice 142 assets, 0 hôte.

- 18.12 20:31Z : LOT 9 VUE D'UN INTÉRIEUR PRÊT @ 1341927234. lesen/innen/ansicht/InnenAnsicht.jsx (sans hook, sans état, sans import de react/supabase ; clé planspiel:innen_ansicht_1218 AUS ; rien monté dans la ville) + stil.js (jetons de host/planspiel.gen.js sombre et .pl-in-app clair / tokens.js ; bascule = une ligne JETONS). Fil d'Ariane + Zurück + KW ; objets en cartes (≤ 12 par sorte) ou liste ; grand intérieur (> 24) : première sorte dépliée ; Abläufe laufend / ruhend ; Signale actifs / sans signal ; gestes = liens profonds existants ; liens → onZiel(id) ou « innen:<domaine> » ; noms seulement par innen.namen. Banc innen-ansicht 14/14 UTC+Berlin ; innen 10 fichiers verts ; gardes cles/lecteurs/paie/epingles vertes, garde-ecran rouge seulement sur baustelle.js de PLANSPIEL-3 (corrigé chez lui 164ecefb93, pas encore fusionné ici). 16 captures (4 domaines × 390/1280 × clair/sombre) : 0 défilement horizontal, 0 cible < 44 px, focus visible. Build factice 142 assets, 0 hôte. Interface publiée à PLANSPIEL-3.

- 18.12 20:35Z : LOT 9b PRÊT @ b3c1102588 : vue tolérante aux sorties de PLANSPIEL-3 (objekte objet → section sautée ; chaînes « nicht gelesen » affichées ; objektRender d'abord), état = icône + mot + couleur, palette NACHT de PLANSPIEL (prop nacht, jetons ba8ccee193 recopiés dans stil.js), 20 captures (dont 4 nuit). Banc innen-ansicht 16/16 UTC+Berlin ; build factice 142 / 0 hôte. Export + props envoyés à PLANSPIEL et PLANSPIEL-3.

- 18.12 20:42Z : LOT 10 PRÊT @ 7734b6ca17 : branche de PLANSPIEL-3 fusionnée (71e40a9940 ; manifeste régénéré par script) → garde-ecran VERTE. 11 intérieurs de plus dessinés (material, finanzen, unterkunft, fahrgemeinschaft, antraege, berichte, projekte, qm, verwaltung, kommunikation, profil/einsatzleiter) sur des données de démo GÉNÉRÉES (scripts/planspiel-1218/demo-bauen.py → ansicht/__tests__/_demo.js, recopiées des bancs). 64 captures (15 domaines × 390/1280 × clair/sombre + 4 nuit) : 0 défilement horizontal, 0 cible < 44 px, focus visible. Défaut corrigé : un lien non-adresse (« nicht gelesen », objet des profils) ne devient plus un href. Bancs : 28 fichiers × UTC/Berlin verts (456 tests au total), garde ecran/lecteurs/cles/paie/epingles vertes ; build factice 142 / 0 hôte.

- 18.12 20:49Z : LOT 10b PRÊT @ 38bb649c3a : libellés allemands par table (sortes + champs des 15 domaines, majuscule, ä/ö/ü/ß ; banc : aucune clé brute), tuile/section Objekte absente quand objekte n'est pas une liste (jamais 0), clés React uniques (banc : 0 avertissement), « Zurück » toujours présent (onZurueck, sinon étape précédente, sinon inerte), « Fällig », preuve « Du » (captures fuhrpark-ma, profil-ma), banc Finanzen sans droit (mitarbeiter, material, lohn, fuhrpark → verweigert). 72 captures, 0 défilement, 0 cible < 44 px, focus visible. 28 fichiers × UTC/Berlin verts (466 tests) ; build factice 142 / 0 hôte.

- 18.12 20:54Z : LOT 10c @ d3e35accbb : props anker (section dépliée, id pi-<anker>) / filter (ligne zuordnung : éléments marqués et en tête) / aktionen ; ZIEL_DOMAENE + zielDomaene (liens cliquables seulement vers un intérieur, sinon « Kein eigenes Inneres ») ; umlautText (liste de mots sûrs) ; libellés Wochenplan ; nuit héritée des variables de la porte (repli recopié) + var(--jf). 28 fichiers × UTC/Berlin verts (474 tests), build factice 142 / 0 hôte, 72 captures (16 changées).

## LOT E5 — quartiers V2 réels (branche reprise/planspiel2-e5-1218)
- 18.12 21:04Z : correctif catalogue 7844664e72 (innen) : SCHRITT_TEXT + schrittText, étapes « ersatz_schichten_suchen (Kern) » → « Ersatz für die Schichten suchen (Kern) ». PLANSPIEL-3 prévenu.
- Lecteur pur lesen/quartiere.js : lesenQuartiere({ lauf, mitarbeiter, baustellen }, { profil, heute, rechte, selbst }) → six quartiers Woche (personnel), Garage (véhicules), Gästehäuser (lits), Lager (matériel), Rathaus (bureau), Katalog (catalogue, Leitung seule). Chaque `innen` suit le contrat des intérieurs (InnenAnsicht).
- Vue sans état lesen/innen/ansicht/QuartiereAnsicht.jsx : props quartiere, auswahl, onAuswahl(id|null), onZiel, onZurueck, pfad, thema, nacht, aktionen.
- Clés : planspiel:quartiere_echt_1218 (AUS) ET concept:v2_echte_daten_1217 — les deux lues par l'hôte ; l'une éteinte = pas de quartier.
- CE QUE PLANSPIEL (hôte) DOIT PASSER :
  - `lauf` = résultat de `lauf(stand, { heute })` de src/modules/v2/anschluss/echt.js (cache + drapeaux : c'est l'hôte qui l'appelle, jamais le lecteur).
  - Les juges qualifikationFuer et abwesenheitAm sont injectés DANS echt.js#lauf : `richter: RICHTER_OHNE_LOHN` (src/modules/v2/anschluss/juges/index.js, juges sans paie). Si l'hôte appelle anschlussLesen lui-même, il DOIT passer `richter: RICHTER_OHNE_LOHN` ; sans juges, le quartier Woche écrit « Daten fehlen: Qualifikationen, Abwesenheiten » (jamais 0, jamais un motif).
  - `mitarbeiter` = [{ id, name }] (pour la règle des noms : bureau BUERO = tous les noms ; compte MA = « Du » seulement) ; `baustellen` = [{ id, name }].
  - `profil`, `rechte` (ansichten), `selbst` (maId du compte MA), `heute` (ISO).
- Règles : aucun motif d'absence (seulement « nicht verfügbar » en nombre et en lien), aucun texte `gruende` du moteur, aucune paie, aucun prix ni occupant de lit ; source non lue → « nicht gelesen » / zaehler null, jamais 0.
- Bancs UTC et Berlin : quartiere 9/9, quartiere-ansicht 4/4 (Leitung, bureau einsatzleiter = noms, compte MA = « Du »).
- Captures : docs/planspiel-1215/jumeau-1218/captures/quartiere/ (36 : 390/1280, hell/dunkel/nacht ; Leitung, fuhrpark, bureau, MA) — 0 défilement horizontal, 0 cible < 44px, focus visible.

## LOT E6 — quartier « Autopilot / Vernetzung » (branche reprise/planspiel2-e6-1218, depuis e5 5d5a356e3e)
- 18.12 21:20Z : état des lieux envoyé à COORD (10 lignes).
- Lecteur pur lesen/zentrale.js : lesenZentrale(quellen, { profil, heute }) → { domaene "zentrale", titel, stand, quartiere: [Eingestellt, Getan] } (contrat des quartiers E5, `seite` = eingestellt | getan).
  - Eingestellt (réglé) : par Bereich la Selbstständigkeit, l'état du Stopp (règle de host/pupitre/stopp.js#stoppZustand recopiée), Abläufe au plafond ou dessous, Wirkung an/aus ; Lohn « manuell », kein Stopp ; Schutz-Regler (plafonds réels par netzDeckel).
  - Getan (fait) : ordres du Zwilling, 10 états → offen / ausgeführt / abgelehnt / Fehler / zurückgenommen ; « ausgeführt » seulement avec ausgefuehrt_am (sinon « nicht belegt ») ; jour de Berlin ; « n heute angelegt » (0 heute si lu et vide).
  - Jamais entwurf, ergebnis ni grund ; un Ablauf d'absence → « Schritt einer Abwesenheit » (jamais le texte du pas) ; ordre de la paie → « Lohn: manuell ». Leitung seule.
- Vue sans état lesen/innen/ansicht/ZentraleAnsicht.jsx : props zentrale, auswahl, onAuswahl(id|null), onZiel, onZurueck, pfad, thema, nacht, aktionen. Deux bandes séparées (trait plein = réglé, trait double = fait), 2 colonnes dès 60rem.
- Clé : planspiel:quartier_autopilot_1218 (AUS), exportée QUARTIER_AUTOPILOT_SCHALTER.
- CE QUE PLANSPIEL (hôte) DOIT PASSER : les MÊMES lectures que host/pupitre/pupitreDaten.js#pultLesen —
  { pupitreGen: lesen/pupitre.gen.json, karte: readFromKarte(), ablaufStufen: zwilling_ablauf_stufen_lesen, autopilotStufen: autopilot_stufen_lesen (Leitung),
    auftraege: zwilling_auftraege_lesen (tableau brut, null si non lu), netzVerlauf: steuerungRepository.verlauf(28), schutzRegler: schutzRegler() de src/lib/vernetzung/leser.js } ;
  + { profil, heute }. Le banc host/__tests__/planspiel-1215.test.jsx (app.lesen) est à mettre à jour par PLANSPIEL s'il ajoute `zentrale`.
- Libellés ajoutés à InnenAnsicht (ART_TEXT bereich ; WERT_TEXT selbststaendigkeit…ablaeufe) ; tons : gestoppt = gefahr, teilweise gestoppt / nicht belegt / Einspruch / fällig / Vorschlag = warn, läuft / ausgeführt / eingestellt = ok.
- Bancs : zentrale 9/9, zentrale-ansicht 4/4 (UTC et Berlin). Captures : docs/planspiel-1215/jumeau-1218/captures/zentrale/ (22 : 390/1440, hell/dunkel/nacht ; Leitung et hors Leitung) — 0 défilement, 0 cible < 44px, focus visible.

## LOT AUDIT PROFOND DU PLANSPIEL (branche reprise/audit-planspiel-1218)
- 18.12 21:31Z : ordre COORD. Arbre d'intégration de toutes les branches poussées : e9 (⊃ pose l, e8, profile, innen) + planspiel-v2 (ba8ccee193) + e6 (6565bec98f) ; seuls conflits : fichenIndex.json et schalterManifest.json, refaits par script.
- Rapport : docs/plan-1217/audit/AUDIT-PLANSPIEL.md (modèle TERRAIN) : 7 ordres du Chef, lots E1-E10, exigences du concept.
- Écarts majeurs : montage des intérieurs/quartiers/Zentrale non poussé (HOST) ; deux catalogues d'Abläufe (1216 : 533 ; 1217 : 700 ; 0 id commun) → décision D1 ; E8 maquette encore lue (108 « Übungswelt / erfunden » dans planspiel.gen.js ; ohne_maquette lu par fiche.js seul) ; E3 et E4 sans lecteur.
- Corrigé (clé planspiel:audit_1218, AUS ; lecteurs purs, non montés) : C1 lesen/fil.js (E3), C2 lesen/quellenStand.js (E4, 6 états), C3 banc audit-rechte-1218 (E7 : MA, bureau, Leitung, noms, motif, paie).
- Liste HOST pour PLANSPIEL : H1-H7 (§5 du rapport).

## LOT D1 — un seul catalogue d'Abläufe pour la ville (branche reprise/planspiel2-d1-1218, depuis l'audit)
- 18.12 21:55Z : décision COORD D1 = catalogue 1217 (700) pour la ville + table 1216 → 1217 générée ; D2 : planspiel:quartier_autopilot_1218 reste AUS jusqu'après la pose m.
- Générateur scripts/planspiel-1218/katalog1217-bauen.mjs (--check) → lesen/ablaeufeKatalog1217.gen.json (700 Abläufe au format de ablaeufeV2_1216 ; titres des pas = pupitre.gen ; paie : titre seul, aucun pas ; table `passage` : 499/533 par gestes communs, 34 « ohne Gegenstück » (Abläufe 1216 sans pas : paie), 4 « mehrdeutig » marqués).
- Lecteur lesen/katalog1217.js : KATALOG_1217_SCHALTER = "planspiel:katalog_1217_1218" (AUS), verteilungFuer(an, heute) (AUS = même référence), passage1216(id), id1217(id), lesenKatalog1217.
- POUR PLANSPIEL (host/quellenLeser.js:155) : `const KAT = verteilungFuer(katalog1217An(), v2An ? V2_1216 : V2);` avec katalog1217An = schalterAn("planspiel:katalog_1217_1218") dans host/schalter.js. Suites possibles (hors ce lot) : _innen.js et profil/kern.js lisent encore le 1216 pour les ablaufId des intérieurs → id1217().
- H7 (audit) : V2StadtSchicht.jsx se retire sous planspiel:ohne_maquette_1218 (AN) ; AUS = la couche d'hier à l'octet (banc ohne-maquette-1218, 6/6 ; stadt-1217 10/10).
- Bancs : katalog1217 6/6 ; ensemble lesen + innen + ansicht + gardes 54 fichiers × UTC/Berlin = 108/108 ; gardes refaites après H7 ; v2 ecrans-172 24/24, krise-selbst 22/22 ; manifeste aktuell ; build factice 142 assets, 0 hôte réel.
- 18.12 22:08Z : D1b (ordre COORD) — les intérieurs sur le 1217 sous la MÊME clé (quellen.katalog1217 === true) : _innen.js#katalogAblaeufe(ids, quellen) traduit par id1217, garde `alte` (ids 1216) et `alt` par pas (même geste) → objets et « offen » indexés en 1216 toujours comptés ; profil/kern.js : katalogFuer sur katalog1217Angereichert() (écran, droit, déclencheur, auch repris du pas 1216 du même geste). 15 lecteurs de domaine : un argument de plus (quellen). Paie : titre seul, aucun pas. Banc katalog1217-innen 5/5 (AN : chaque ablaufId ∈ 700 ; AUS = octet). Ensemble 55 fichiers × UTC/Berlin = 110/110 ; manifeste aktuell ; build 142 assets, 0 hôte. Hôte : passer `katalog1217: katalog1217An()` dans les quellen des intérieurs (host/innenMotor.jsx).
- 18.12 22:25Z : e9 (50cf7a5205) fusionnée dans d1 sans conflit ; InnenAnsicht : prop standZusatz (nœud sous « Stand: gelesen am … · KW », demande PLANSPIEL pour les tampons de source concept:v2_quellen_1218 ; absente = octet), banc innen-ansicht 39/39 ; ensemble 110/110. fil.js (C1) : décision COORD 22:18, le lecteur du fil est celui de V2 (E3), je n'y touche plus.
- 18.12 22:37Z : fusion v2-e3-seit-1218 dans d1 → 042613382f (fil.js/fil.test.js de E3, AUDIT_PLANSPIEL_SCHALTER dans quellenStand.js, audit-rechte sur la signature E3 ; gen régénérés) ; 112/112.

## LOT ROUGES POSE M (branche reprise/pose-m-rouges-p2-1218, depuis 708cfca6f6) — a3830bcbfd
- stufe-v1 : zentrale.js déclaré dans V2_LESER ; commentaires _innen.js / mitarbeiter.js sans chemin → 24/24.
- zeit : V2_HOSTS lesen/quartiere.js → kern/zeit.js → 33/33.
- design.klassen-existieren : stil.js (.pi-*) et _spezial.js (.p3a-*) lus dans STYLE_MA + témoin .pi-krumel → 7/8 ; le rouge restant n'est pas à moi : V2Ausfuehrung.jsx .zp-felder (5eb0235223, AUDIT §19 G3).
- UTC et Berlin. PRÊT envoyé à COORD et RECETTE.

- 18.12 22:44Z : points V2 sur D1+E3 → e454bb7716 : vonFuer + MARGE_MINUTEN=2 (C1) dans fil.js, garde H4 au banc de fil, raison écrite (règle des noms) dans audit-rechte, _innen.js = pose m à l'octet (ligne 22), kw.js identique. fil 27/27, audit-rechte 7/7.

## LOT 700 INTÉRIEURS (ordre COORD 22:31) — reprise/planspiel2-ablauf-innen-1218 @ 3250f1c3e0 (depuis pose m 2a5c88e806) — PRÊT 22:51Z
- Clé planspiel:ablauf_innen_1218 (AUS) ; fiche docs/schalter/planspiel-ablauf-innen-1218.md ; manifeste +1 (script).
- lesen/innen/ablauf.js#lesenInnenAblauf : pas (écran, droit, déclencheur, porteur par namenRegel, Obergrenze, wirksam, Rückweg, Aufträge offen) ; Ablauf (Stufe/wirksam de pupitreLesen) ; semaine KW ; ordres offen (jamais entwurf/ergebnis/grund ; absence = « Schritt einer Abwesenheit ») ; signal ; liens. Paie (72) = titre seul, « Lohn: manuell ». ablaufInnen(id) / ablaufInnenId(id).
- Vue lesen/innen/ansicht/AblaufAnsicht.jsx (curseur KW, « Danach ») ; libellés ajoutés à InnenAnsicht.
- Bancs UTC + Berlin : ablauf-innen 8/8, ablauf-ansicht 5/5, ensemble 114/114, stufe-v1 24/24, zeit 33/33, design 8/8 ; build factice 156 assets, 0 hôte réel.
- Lignes hôte (liste.js, montage) envoyées à PLANSPIEL et COORD.

## LOT KW DES 6 LECTEURS (ordre COORD 22:52) — reprise/planspiel2-kw-leser-1218 @ 60c7125eed (depuis 3250f1c3e0) — PRÊT
- lesen/innen/_kw.js (mitKw, kwFenster, tagVon, standTag) ; finanzen, fuhrpark, kraftstoff, material, signale, zwilling : enveloppe + KW_REGEL, corps inchangé.
- Sans kw = octet ; actuelle = état + woche ; passée = daté ; future = plan, sinon « plan: nicht gelesen ». Banc kw-leser-1218 33/33 ; ensemble 116/116 ; stufe-v1/zeit/design verts (UTC + Berlin).

## LOT6 POSE M (urgent) — reprise/pose-m-lot6-1218 @ e6fca1e540 (depuis cea0b203ea) — PRÊT 19.12 ~23:05Z
- lot6-konvergenz : quartiere.js exception nommée (berlinTeile pur), verrouillée sur cet import. lot6 10/10, zeit 33/33.

## F43 (relecture compte 2) — reprise/planspiel2-f43-1218 @ 596332e33f (depuis cea0b203ea + 8d21596ce2) — PRÊT 23:10Z
- B5 finanzen : « offen » vide/null ≠ bezahlt ; `.fails` retiré. B3 : garde commune _innen.js (istAbwesenheitsAblauf, ablaufTitelSicher, ablaufSicher, ABWESENHEIT_TITEL), API à PLANSPIEL-3 (branche mitarbeiter.js / baustelle.js). Banc abwesenheit-garde 3/3 ; ensemble 112/112.

## 18.12 nuit (suite)
- KW 6 lecteurs : ddaa7e6a87 (stand.kw porte le curseur, relevé de couverture PLANSPIEL-3).
- Q9 pose m : reprise/pose-m-q9-1218 @ 19d8d4f304 — 22 tailles → var(--fs-*), piles de polices → var(--jf)/var(--jf-mono) ; q9 11/11, schrift-einheitlich 9/9 (avec b1c98ba0d1), Chromium verts. PRÊT.
- ROLLEN pose m : reprise/pose-m-rollen-1218 @ c7874cccb6 poussé AVANT le STOP COORD (lot confié à QUELLEN) ; à prendre ou jeter par COORD.
- NURSELBST (C2-SICHT-MA M1–M9) : reprise/planspiel2-nurselbst-1218 @ 9f6a7ec25c (depuis e862459bef + 4532401f26) — _innen.js#nurSelbst/bueroSicht ; 9 lecteurs ; sicht-ma-innen 19/19, ensemble 114/114. PRÊT 23:52Z.

- 00:04Z SIGNALE PRÊT reprise/planspiel2-signale-szene-1218 32efa4d44d — 42 sig.* → intérieur Signale filtré sur leur type (zuordnung.py §2c, table régénérée) ; banc 4/4 UTC+Berlin ; Chromium 47/47 maisons, 44 intérieurs, 42 sur leur type, suivent la KW ; build 187 fichiers, 0 vrai hôte. Attendu : 5 entrées de PLANSPIEL (signalOhneAblauf.js), branche absente.
- 00:09Z ABLAUF-LISTE PRÊT reprise/planspiel2-ablauf-innen-1218 69fbf7081e — « Ablauf öffnen » dans la liste Abläufe des intérieurs (prop ablaufZiel, clé AN) ; 8/8 + 37/37 + 8/8 + gardes 11/11 UTC+Berlin ; build 187.
- 00:41Z ABDECKUNG PRÊT reprise/planspiel2-abdeckung-haeuser-1218 d64fed23ef — innen-abdeckung compte les maisons du canevas + clic réel ; 1304 dessinés, 1217 clic → lui, 1181/1181 Innen au clic ; 87 maisons masquées (PLANSPIEL, p3-karte).
- 02:20Z WENN PRÊT reprise/planspiel2-wenn-390-1219 c9992ec3b3 (base prod cff1236f3d) — « Was wäre, wenn? » à 390 : pastille sous la ligne, phrase = effet, 0 défilement ; pl-wenn-* seulement (autres écrans à l octet prouvé) ; wenn-browser 16/16 UTC+Berlin, sécurité Berlin 9/9, gardes 11/11, build 187.
- 02:20Z KLICKZONEN (wt-abd, reprise/planspiel2-klickzonen-1219, non poussé) : 1304/1304 atteints au clic ; reste audit-gesten 1 échec à analyser + sécurité.

## 19.12 matin
- 02:5xZ INNEN-ABLAUF reprise/planspiel2-innen-ablauf-titel-1219 8067cb0c6d + 199e8e25b0 : en prod (hotfix).
- 03:38Z QUELLE-WORT PRÊT reprise/planspiel2-quelle-wort-1219 056ae1ff0f (base prod c9992ec3b3 ; essai 5b7489ad20 introuvable) — lesen/innen/quelleWort.js, sources non lues en mots allemands ; #188.
- 04:26Z QUELLE-WORT-2 PRÊT reprise/planspiel2-quelle-wort-2-1219 c52c81a218 (base essai B 9a6aa98285) — ablaufStufen, auftraege, plan ; #238.
- 04:26Z INNEN-BROWSER-SKIP PRÊT reprise/planspiel2-innen-browser-skip-1219 00b83b59ad (base essai d1aefc2cd5) — ⑪ « Südtor » ne saute plus ; 11/11 ; #249.
- 04:00Z FIL PRÊT reprise/planspiel2-fil-1219 481fcbdc76 (base e454bb7716) — rolleText (DROLE_LABEL), aktionText (mots du Verlauf de l'app) ; #250.
- 05:10Z KRUMEL PRÊT reprise/planspiel2-innen-krumel-1219 3af9ad53c7 (base essai d3a0217aac) — fil d'Ariane sans ellipse, flèche « weiter » dans son bouton ; banc Chromium neuf.
- 05:15Z SIGNALE-§2d PRÊT reprise/planspiel2-signale-szene-1218 6daa38939e — refait sur P ae2f463136 ; table identique ; banc §2d.
- 05:45Z GESTEN reprise/planspiel2-ablauf-gesten-1219 c004a40634 (base essai d3a0217aac) — l'intérieur d'un Ablauf montre ses gestes (plus « 0 Gesten ») ; à annoncer.
- KLICKZONEN PRÊT unique en cours : reprise/planspiel2-klickzonen-1219 dac7bbed79 = Klickzonen + A62 PLANSPIEL-3 14a187a933 + quelle-wort (+3 mots) + prod 0cfa530676 + Auslöser ([object Object] → art allemand). AUS = ordre A62 à l'octet ; AN = forme exacte puis repli .treffer puis zelleBei. klick 48/48 voisin 0 volées 0 ; démo 0 ; 1304/1304 & 1303/1303.
- ABANDONNÉS : wt-ablauf (titres « weiter », couvert par 199e8e25b0) ; ROLLEN (QUELLEN).
- Relevé CSS des intérieurs : 1er passage dépassé (rien écrit) → relancé par domaine (--dazu), puis VERDICTS-CLES-PLANSPIEL2.md.
- 06:35Z KLICKZONEN PRÊT UNIQUE reprise/planspiel2-klickzonen-1219 39289e771c (base prod 1ec2cda549) — Klickzonen + A62/visuel P3 14a187a933 + quelle-wort (+3 mots) + Auslöser ; série UTC+Berlin verte (klick 48/48, volées 0, démo 0, 1304/1304, sicherheit 9), build 187.
- 06:35Z GESTEN PRÊT reprise/planspiel2-ablauf-gesten-1219 278f189417 — sous fix:planspiel_gesten_null_1219 (AUS octet ; AN 0 « 0 Gesten » sur 5 profils ; zwilling.js inclus).
- TEXTE (« läuft im Code », « (Innen) ↗ ») : wt-tx sous fix:planspiel_texte_1219, NON poussé — touche InnenAnsicht.jsx (fichier du hotfix ROUGES) : attend l'accord de COORD.
- Relevé CSS : relancé par domaine (iv-lauf2.log), ~2 h.

## 09:05 UTC
- HOTFIX-FINAL banc `reprise/planspiel2-hotfix-final-1219` 0fb6eacd32 : VERT sur reprise/hotfix-planspiel-1219 @ 2d7f0da252 (36 OK, 0 ROT).
- TEXTE PRÊT `reprise/planspiel2-innen-texte-1219` ef95112a76 (fix:planspiel_texte_1219, fiche, UTC+Berlin verts) — B pose après la prod.
- GESTEN-FICHE PRÊT `reprise/planspiel2-gesten-fiche-1219` 4d27a2a3ff ; MÉNAGE PRÊT `reprise/planspiel2-menage-releves-1219` acc4708ade (posé par B).
- VERDICTS-CLES PRÊT `reprise/planspiel2-innen-visuel-1219` f8c2e03643 (MD seulement) : clés intérieurs saines en CSS ; restent ids bruts (proposé sous TEXTE), doublon Fahrgemeinschaft (P3), Anträge non cliquable avant KLICKZONEN.
- Abandonnées : wt-ablauf (couvert par 199e8e25b0), ROLLEN (QUELLEN).

## 09:40 UTC
- TEXTE PRÊT `reprise/planspiel2-innen-texte-prod-1219` 6fa429174c (base prod 21309d3a82) ; l'ancienne `reprise/planspiel2-innen-texte-1219` (cf8b0b5b1c) est REMPLACÉE, à ne pas poser. Banc innen-ids-1219 VERT 28/28, tests UTC+Berlin verts, build faux 187.
- Clic Anträge (KLICKZONEN en prod) : aucun élément du domaine antraege n'a de lieu peint propre (64/64) → question de placement pour PLANSPIEL-3 (zuordnung), rapportée à COORD.
