# Le comblement des 383 portes : le plan, par prérequis puis par lots

Demandé par la coordination le 13.10.2026. Écrit par CET, seul écrivain du catalogue, depuis son registre
(`scripts/v10/lauf4/ecran/rezepte/PORTES-SANS-GABARIT.md`) — donc depuis des portes relevées une par une,
pas depuis une estimation.

**L'unité est la PORTE.** 517 relevées, 114 écrites, 383 à combler,
plus 20 non jouables par dessein qui ne sont pas du travail (elles ont leur propre section au registre).
Le compteur « gestes à couvrir » du TABLEAU est un autre dénominateur et ne se compare pas à celui-ci.

**LE PLAN EST GROUPÉ PAR PRÉREQUIS, ET C'EST LE POINT.** Découper 383 portes en lots de douze et les
distribuer donnerait trente lots dont la plupart seraient impossibles le jour où une fenêtre les ouvre :
la porte attend une clef, une ancre ou un appelant que la fenêtre ne peut pas fabriquer elle-même. Le
prérequis décide donc de l'ordre, et le poids ne décide qu'à l'intérieur d'un groupe. Une porte qui cumule
deux obstacles est rangée au plus lourd des deux, jamais au plus léger : promettre le contraire ferait
rendre un lot à zéro gabarit, comme W30 l'a montré.

| Prérequis | Portes | Fautes | Qui le lève | Prêt à produire ? |
|---|---|---|---|---|
| IV | 150 | 986 | l'app | NON — tant que le prérequis tient |
| II | 102 | 635 | K4 | NON — tant que le prérequis tient |
| V | 48 | 267 | l'app | NON — tant que le prérequis tient |
| I | 38 | 215 | K4 ou K9 | NON — tant que le prérequis tient |
| III | 30 | 196 | K4 | NON — tant que le prérequis tient |
| VI | 15 | 81 | à instruire | porte par porte |

## Ce qui se produit AUJOURD'HUI, sans rien attendre : rien de ces 383

Aucune porte de ce reste n'est libre : chacune porte au moins un obstacle mesuré, sinon elle serait déjà
écrite — les 114 du catalogue sont exactement celles dont l'obstacle était tombé. La leçon de R1 est là :
ses 19 portes ont été écrites EN UN PAQUET le jour où l'interpolation de K9 est arrivée, pas avant. Le
comblement ne se planifie donc pas en lots de production, il se planifie en LEVÉES DE PRÉREQUIS, et chaque
levée rend un paquet d'un coup.

## Les groupes, et ce qu'il faut demander pour chacun

### IV · l'app doit poser une ancre (ou un id lisible) sur l'objet

**150 portes, 986 fautes.** Les plus lourdes d'abord :

- `rechte.schreibrechtSetzen` — 82 fautes · case de la Rechte-Matrix sans ancre (App.jsx:18935) ; un clic inverse la case. Routé le 13.10 : ancre data-anker schreibrecht.<b>.<r> → K14 ; eingabe.
- `lnManagementRepository.akzeptieren` — 9 fautes · Les cartes « Nach Tag » n'ont pas de clé à l'écran (div.ln-card, src/modules/ln/components/LnManagementView.jsx:502) : le bon jour ne se vise que par 
- `sonstigeAntraegeRepository.checkinKorrigieren` — 9 fautes · eingabe.checkinId = « {checkinId de M01, rendu par checkinBuchen} » (remplacement) ; les cartes du CHECK-IN-PROTOKOLL (src/modules/antraege/components
- `materialRepository.rueckgabeNeuEntscheiden` — 8 fautes · matverfolgung › onglet « Prüfung » sans ancre (src/modules/material/components/MaterialVerfolgung.jsx:755-770) › « Zuletzt entschieden », ligne .kf-it
- `verwaltungRepository.psaBestellungLoeschen` — 8 fautes · Lignes de Bestellung <tr key={b.id}> sans id ni filtre (VerwaltungBereich.jsx:2692), 🗑 l.2719 ; eingabe ne porte que l'id ; les variantes ohne-r0|psa
- `lnManagementRepository.boxZuordnungAufheben` — 8 fautes · La BoxCard n'a pas de clé à l'écran (div.ln-card, src/modules/ln/components/LnManagementView.jsx:795) et les boxes confirmées sont dans un dépliant (d
- `bueroRepository.pruefungAufheben` — 8 fautes · eingabe.id est un texte de remplacement (« <id de la ligne Büro validée de m01 du 26.11> ») et eingabe ne porte ni maId, ni datum, ni monat ; les lign
- `sonstigeAntraegeRepository.tauschKollegeAntwortZuruecknehmen` — 7 fautes
- `distanzRepository.setzen` — 7 fautes · lignes .dist-korr-z sans clé (DistanzKorrektur.jsx:86), filtre sous-chaîne von OU nach (logic.js:2652) ne garantit pas la première ligne ; ohne-g0 san
- `koordinationRepository.zielStatus` — 7 fautes · le bouton dépend de status (TeamleiterBereich.jsx:1191-1196) ; ohne-r2 joué par einsatzleiter sans vue ziele
- `dokumentAblage.korrigieren` — 7 fautes · champs lnw-bearbeiten.feld sans clé de champ (LnwBearbeiten.jsx:186-189), aenderungen de longueur variable
- `verwaltungRepository.schulungLoeschen` — 7 fautes · lignes sans id (VerwaltungBereich.jsx:1504), 🗑 sans ancre (l.1520)
- … et 138 autres, toutes au registre avec leur relevé et, quand elle est connue, leur recette

### II · K4 doit faire porter au geste la clef que l'écran montre (FAKTEN)

**102 portes, 635 fautes.** Les plus lourdes d'abord :

- `koordinationRepository.berichtWiederherstellen` — 9 fautes · Deux appelants (gf/qm : vue berichte, GfCockpit.jsx:812-826, 946-972 ; teamleiter : vue koord, TeamleiterBereich.jsx:253) et des variantes rueckweg d'
- `kraftstoffRepository.belegverlustZuruecknehmen` — 8 fautes · appelant LeitstandBelege.jsx:292 seulement ; verlustId de remplacement
- `dossierRepository.wiederOeffnen` — 8 fautes · Chemin UI réel : src/modules/smart/components/DossierSchirm.jsx:208 (bouton [data-anker="dossier.geste"][data-geste="wieder"]) puis textarea Grund (.d
- `projekteRepository.nachtragStatus` — 8 fautes · eingabe.id = « <id du Nachtrag N-001 de VT2609-B03> » — valeur de remplacement.
- `fahrgemeinschaftenRepository.empfangZurueckziehen` — 7 fautes
- `fuhrparkRepository.fahrzeugAnfrageErledigen` — 7 fautes · variantes ok jouées par un Mitarbeiter (aucun appelant dans son app) et par un profil de bureau (FuhrparkBereich.jsx:1178) ; id de remplacement
- `fuhrparkRepository.panneStatusSetzen` — 7 fautes · appelants bureau seulement (FuhrparkBereich.jsx:1614, 1628) ; variantes Mitarbeiter ; id de remplacement
- `kraftstoffRepository.belegPruefen` — 7 fautes · kraftstoff.beleg-uebernehmen (LeitstandBelege.jsx:161) identique sur chaque carte [data-anker=kraftstoff.beleg] (l.239) sans id ; {belegId}
- `kraftstoffRepository.lohnabzugVorschlagen` — 7 fautes · bouton « 💶 Vom Lohn abziehen » sans ancre (l.525-530) ; recette [data-anker="kraftstoff.saldo"]:has-text("${eingabe.maName}") button:has-text("Vom Lo
- `kraftstoffRepository.rueckzahlungErledigen` — 7 fautes · recette .kf-item.orange:has-text("${eingabe.maName}") button:has-text("${eingabe.artLabel}") (l.184-194)
- `kraftstoffRepository.vorschussFehlend` — 7 fautes · carte .kf-item.orange (l.196-197) + Grund obligatoire (l.54-61) ; {transaktionId}
- `kraftstoffRepository.lohnabzugAblehnen` — 7 fautes · recette : fuelle input.inp.search[placeholder="Mitarbeiter suchen …"] = $eingabe.maName (LohnBereich.jsx:2317) ; klick .kf-saldozeile button:has-text(
- … et 90 autres, toutes au registre avec leur relevé et, quand elle est connue, leur recette

### V · aucun appelant d'écran : il faut d'abord que l'app en ait un, ou la porte sort de la mesure

**48 portes, 267 fautes.** Les plus lourdes d'abord :

- `dokumentregisterZeigerRepository.zeigerSchliessen` — 8 fautes · src/modules/datencenter/registerRepository.js:474-477 (vorschlagVerwerfen) délègue à _registerZeigerRoh.zeigerSchliessen EN INTERNE : aucun écran n'ap
- `dokumentregisterRepository.ficheZuruecknehmen` — 8 fautes · Alias vérifié : aucun appelant nulle part (même liste complète que ablegen) — confirme « porte de retour sans bouton ».
- `distanzRepository.setzenViele` — 7 fautes · seul appelant écran : runner géo « Matrix füllen » (GeoLauf.jsx:226) qui prend ses paires et km chez Nominatim/OSRM ; ou Säen du panneau SAAT (saat.js
- `statistikRepository.rechnungZeitraumSetzen` — 7 fautes · Statistik › Rentabilität (vue rentab, StatistikBereich.jsx:1897-1900 → RentabilitaetTab l.1079) › panneau « RECHNUNGEN — LEISTUNGSZEITRAUM (VORSCHLAG)
- `kettenRepository.abbrechen` — 7 fautes · Recherche exhaustive dans src/ (grep kettenRepository.abbrechen) : aucun appelant hors de src/lib/ketten/repository.js elle-même et de src/diagnose/ga
- `befundRepository.aufgabeTrennen` — 7 fautes · Recherche exhaustive dans src/ (grep befundRepository.aufgabeTrennen) : aucun appelant hors de la définition (src/modules/statistik/repository.js). Co
- `befundRepository.befundWiedereroeffnen` — 7 fautes · Recherche exhaustive dans src/ (grep befundRepository.befundWiedereroeffnen) : aucun appelant hors de la définition. Confirmé par le dossier et par Wi
- `aktenRepository.setzen` — 7 fautes · Alias vérifié : AUCUN appelant nulle part dans src/ hors sa propre définition — confirme le schirmHint « aucun appelant dans l'app hors tests (le regi
- `todoRepository.aufgabeErinnerungenZuruecknehmen` — 7 fautes · Même vérification : aucun appelant .jsx — cohérent avec aufgabeErinnerungenSenden qui n'a elle-même aucun déclencheur d'écran (on ne retire pas ce qu'
- `distanzRepository.entfernenWo` — 6 fautes · seul appelant distanzenPurgieren (saat.js:304-313), panneau SAAT master ?saat=1, motif en dur
- `verwaltungRepository.einsatzFreigabeAnfordern` — 6 fautes · Aucun bouton propre : effet chaîné de « Genehmigen » d'un Urlaub, après urlaubVerbuchen et seulement si des Schichten sont touchées (App.jsx:12865-128
- `materialRepository.nichtErhaltenZuruecknehmen` — 6 fautes · Aucun appelant écran : seul le hook src/modules/material/hooks.js:69-70 câble la porte ; aucun composant n'appelle .nichtErhaltenZuruecknehmen( (seul 
- … et 36 autres, toutes au registre avec leur relevé et, quand elle est connue, leur recette

### I · la valeur ne se construit pas : sous-chaîne, date calculée, pager — il faut la donnée toute faite, ou un pas qui transforme

**38 portes, 215 fautes.** Les plus lourdes d'abord :

- `funktionenRepository.funktionenBestaetigen` — 8 fautes · codes est une liste entière alors que l écran n ajoute que (FunktionsListe.jsx:185) : les variantes qui retirent un code sont injouables par cette por
- `kettenRepository.schrittZurueckziehen` — 8 fautes · Même obstacle d'ouverture que starten/freigeben/schrittAusfuehren (ketteId composite indécomposable), PLUS un second obstacle indépendant et suffisant
- `rechnungRepository.aufheben` — 7 fautes · src/legacy/App.jsx:16754,16805 (auditZuordnung/auditManuellWeg) : le SEUL chemin vers cette porte écrit TOUJOURS grund="In der Statistik manuell entfe
- `lnDossierRepository.phaseSetzen` — 7 fautes · Appelant réel trouvé (App.jsx:14523, LnDossier.jsx:181-187) : écran « LN-Dossier » (clause 237), PAS bound au WeekPicker (un dossier par Baustelle, po
- `lnDossierRepository.phaseZuruecknehmen` — 7 fautes · Même écran et même obstacle que phaseSetzen : aucun champ lisible pour choisir le bon dossier, key composite non découpable.
- `lnAnfrageRepository.erledigen` — 7 fautes · hooks.js:691/733 : SEUL appelant, avec grund TOUJOURS littéral ("aus_datencenter" ou "hochgeladen") — jamais saisi. eingabe={key,grund:"hochgeladen"} 
- `nichtkonformitaetenRepository.sofortmassnahme` — 6 fautes · Le registre (vue abweichungen, src/legacy/App.jsx:5976-5980 (vue abweichungen monte NkRegister)) liste TOUS les dossiers, du plus récent au plus ancie
- `nichtkonformitaetenRepository.erklaerungAbgeben` — 6 fautes · App du Mitarbeiter, onglet antr (src/legacy/App.jsx:19721 monte MaNkErklaerungen) : chaque question de la personne est un div ma.nk-erklaerung data-er
- `nichtkonformitaetenRepository.wirksamkeitPruefen` — 6 fautes · Dossier visé par data-nk seulement (src/modules/audit/components/NkRegister.jsx:280-281 (li nk.dossier, l'id n'est que dans l'attribut data-nk) ; src/
- `notationRepository.regelnSpeichern` — 6 fautes · Le champ à remplir est désigné par la CLEF de eingabe.deltas (ln_verspaetung pour gf, tankbeleg_fehlt pour teamleiter|veraltet), pas par une valeur : 
- `nichtkonformitaetenRepository.bewerten` — 6 fautes · Le dossier ne se désigne que par data-nk (src/modules/audit/components/NkRegister.jsx:280-281), sans recherche ; eingabe.wesentlich est un booléen alo
- `dokumentAblage.rueckgabe` — 6 fautes · Dokument-Ansicht › 📎 Unterschriebene Datei hinterlegen ouvre un sélecteur de fichier (DokumentAnsicht.jsx:1575-1578, dateiGewaehlt :754-766) : aucun 
- … et 26 autres, toutes au registre avec leur relevé et, quand elle est connue, leur recette

### III · K4 doit choisir la famille par la valeur du geste (une par variante)

**30 portes, 196 fautes.** Les plus lourdes d'abord :

- `durchfuehrungRepository.setzen` — 12 fautes · Gabarit de S2 RETENU par CET, et le motif vaut pour la famille entière. La porte sert TROIS actions par TROIS boutons mutuellement exclusifs, chacun r
- `planungRepository.writeWeek` — 10 fautes · Appelants UI : copyWeek (bouton « Woche kopieren → +7 Tage », App.jsx:10873, via persistAll) et addWeek (nécessite une date neuve saisie — ne peut êtr
- `notificationsRepository.sende` — 9 fautes · Au moins CINQ chemins RÜCKWEG mesurés dans son propre dossier : des variantes ok dont l'id nomme verwaltungRepository.dokumentAblaufMelden, datencente
- `dokumentationRepository.archivieren` — 9 fautes · src/modules/dokumentation/repository.js:1031 (archivieren) est appelée en cascade par TROIS chemins UI incompatibles, confirmé par les eingabeKeys de 
- `materialRepository.verbrauchsartSetzen` — 7 fautes · L'id est réel (vt2609-art-verbrauch) mais l'ancre le compose : mat-verbrauchsart-<id>-wahl (src/modules/material/components/MaterialVerbrauchsart.jsx:
- `dokumentAblage.akzeptieren` — 7 fautes · RÉGRESSION mesurée : le seul gabarit possible exige id, et le geste 2026-12-09|k10-material-refus-postfach-dokumentablage-akzeptieren#deckung (jouable
- `dokumentAblage.korrekturAnfordern` — 7 fautes · Deux chemins selon la variante : 2026-11-28|lnb|rueckweg|dokumentAblage.akzeptieren#kontrolle passe par ln › Postfach › ✎ Korrektur anfordern, dont le
- `dokumentAblage.freigeben` — 7 fautes · RÉGRESSION mesurée : braucht [id] ferait tomber 2026-12-08|k10-material-refus-postfach-dokumentablage-freigeben#deckung (jouable, eingabe = basis seul
- `kontrolleRepository.setzen` — 7 fautes · Déclinée par S2 et vérifiée : troisième porte de la famille « branchement de statut sans filet », après durchfuehrungRepository.setzen (retenue) et sa
- `sonstigeAntraegeRepository.tauschKollegeAntwort` — 6 fautes · ja = button.bst-ok, nein = button.bst-nein + Grund en .frage-box (MaSonstigeAntraege.jsx:293-307, 390-392) ; cartes sans id
- `sonstigeAntraegeRepository.tauschZurueckziehen` — 6 fautes · Mitarbeiter ma/antr (MaSonstigeAntraege.jsx:441-447, 328-341) contre bureau antr (SonstigeAntraegeBereich.jsx:248-261)
- `verwaltungRepository.psaArtikelSpeichern` — 6 fautes · La variante 2026-11-26|verwaltung|ohne-r0|verwaltungRepository.psaArtikelLoeschen#kontrolle (ok, eingabe id/grund/akteur) porte cette porte mais se jo
- … et 18 autres, toutes au registre avec leur relevé et, quand elle est connue, leur recette

### VI · autre, à instruire porte par porte

**15 portes, 81 fautes.** Les plus lourdes d'abord :

- `verwaltungRepository.urlaubVorlageSetzen` — 7 fautes · seul chemin : un fichier par input[type=file] caché (VerwaltungBereich.jsx:1771-1772) ; pas de pas d upload dans le DSL ; fileId fabriqué par Date.now
- `unterkunftRepository.nachfassBestaetigen` — 6 fautes · le gabarit figeait la maison « VT2609-U01 Mannheim » en dur ; aucune ligne ne rend l'id de la maison ni belegungId (UnterkunftUebersicht.jsx:765-776)
- `zeitbefundRepository.kastenNachPlanZuruecknehmen` — 6 fautes · seul chemin : pile d annulation de la session (ze-ruecknahme, Zeiterfassung.jsx:930-934, état React l.159-168) : n annule que la dernière entrée de la
- `zeitbefundRepository.qualifizierungZuruecknehmen` — 6 fautes · même pile d annulation de session (Zeiterfassung.jsx:560-575)
- `verwaltungRepository.schulungSpeichern` — 6 fautes · le formulaire ne pose pas d id (VerwaltungBereich.jsx:1414 ; repository.js:1704 uid()) : la variante de mise à jour créerait un doublon
- `kraftstoffRepository.belegEinreichen` — 6 fautes · ticket par input[type=file] caché (MeineAnfragen.jsx:120) : pas de pas d upload ; transaktionId de remplacement ; deux chemins (ma/antr, ln)
- `fuhrparkRepository.versicherungSpeichern` — 6 fautes · Le chemin est complet et toutes ses valeurs sont dans eingabe, MAIS le geste 2026-12-04|k10-kraftstoff-refus-fzversicherung-fuhrparkrepository-versich
- `statistikRepository.zuordnungenZuruecksetzen` — 6 fautes · DESTRUCTRICE (réinitialise EN MASSE). Le seul appelant écran, « ↩ Alle Zuordnungen zurücksetzen » (StatistikBereich.jsx:579), envoie TOUTES les positi
- `bueroRepository.konditionSetzen` — 6 fautes · eingabe.patch est imbriqué et ses sous-clefs varient d'une variante ok à l'autre (passage : modus, fixgehalt, stundenTag, notiz ; veraltet : modus, st
- `lnRepository.einreichen` — 6 fautes · Appelant réel trouvé (hooks.js:66-88, écran ma:plan, upLn à App.jsx:20866), eingabe riche et lisible (baustelle, datumLabel, zeitraum, wer) — structur
- `lohnExportRepository.hinterlegen` — 6 fautes · Aucun appelant .jsx trouvé en première passe ; eingabe.eintrag.pruefsumme = « {somme FNV du CSV}-{longueur} », une valeur CALCULÉE à partir du contenu
- `kraftstoffRepository.belegErgaenzen` — 5 fautes · fichier obligatoire par input caché (MeineAnfragen.jsx:277, 290) ; transaktionId de remplacement
- … et 3 autres, toutes au registre avec leur relevé et, quand elle est connue, leur recette

## Le levier le moins cher : UNE expérience, et le dépôt de fichier cesse d'être un inconnu

**8 portes (48 fautes) butent sur le DÉPÔT DE FICHIER lui-même**, dont
**3 n'ont que cet obstacle** — les autres cumulent une clef ou une ancre manquante et ne tomberaient pas seules.
- `verwaltungRepository.urlaubVorlageSetzen` — 7 fautes · cause vi
- `kraftstoffRepository.belegEinreichen` — 6 fautes · cause vi
- `kraftstoffRepository.tankbelegDirektAnlegen` — 6 fautes · cause vi+ii
- `lnManagementRepository.lnHochladen` — 6 fautes · cause vi+iii+i
- `fuhrparkRepository.fahrzeugDokumentAnlegen` — 5 fautes · cause i+vi
- `dateienRepository.fotoHinzufuegen` — 5 fautes · cause iv
- `lnRepository.einreichen` — 6 fautes · cause vi
- `lnAnfrageRepository.erledigen` — 7 fautes · cause i

Et ce n'est PAS un trou d'outil : le pas `lade` existe et sa sémantique se lit dans le code
(`seite.mjs:599-627`) — `name` est un simple NOM DE FICHIER, le joueur fabrique le contenu lui-même
(`probeDatei` : un vrai petit PDF, un PNG 1×1 ou un texte selon l'extension), et l'ancre n'a PAS besoin
d'être visible, parce que les apps cachent ces champs derrière un bouton. Zéro gabarit du catalogue ne
l'utilise encore, et c'est la seule raison pour laquelle personne n'ose s'en servir.

**La question qui reste, et elle est unique :** sur ces écrans, la cible du dépôt est posée par un bouton
qui appelle lui-même `fileRef.current.click()` — donc qui ouvre la boîte de dialogue du système
(`SakraLnBereich.jsx:85-86`). Sans ce clic, la cible reste nulle et l'app abandonne ; avec lui, on ouvre
une boîte native au milieu du jeu. Savoir si `setInputFiles` survit à cela **ne se lit pas dans le code,
il faut l'exécuter une fois**. Une seule expérience au banc, sur une seule porte, répond pour les
8 — et rend 3 portes écrivables le jour même, comme l'interpolation en a rendu 19.

## Comment découper en lots le jour où un prérequis tombe

La forme qui a marché pour W21 à R2 : **douze portes par lot, un lot par fenêtre, commits par porte**, avec
le registre écrit AU FIL du travail et non à la fin. Elle tient parce qu'un lot de douze portes d'un même
module partage son écran et ses sélecteurs — le douzième coûte beaucoup moins que le premier. Trois règles
tirées de la campagne, à redonner avec chaque lot :

1. **Grouper par MODULE, pas par poids.** Les six portes de `auditMappe` ont été écrites ensemble en un
   paquet ; six portes de six modules auraient coûté six découvertes d'écran.
2. **Un lot qui rend zéro gabarit avec ses douze causes vérifiées est un bon lot** (W30). Le mesurer comme
   un échec pousse à écrire des gabarits qui cliquent à côté.
3. **Avant de livrer une couverture partielle, regarder si un geste non servi attend un REFUS.** Si oui,
   c'est un faux vert et on ne pose pas (durchfuehrungRepository.setzen, paquet 19). Sinon le trou est
   bruyant, et il se pose en se nommant (wirtschaftRegelnRepository.setzen, paquet 21).

## Ce que CET demande, dans l'ordre où cela rendrait le plus

1. **À K4, les clefs (groupe II).** C'est le plus gros groupe et le moins cher à lever : il s'agit de faire
   porter au geste la valeur que l'écran montre déjà — un nom, un libellé, une date — au lieu d'un id de
   remplacement entre chevrons. Chaque clef posée rend une porte écrivable sans toucher à l'app.
2. **À K4, la famille par valeur (groupe III).** Trois portes mesurées l'attendent
   (`durchfuehrungRepository.setzen`, `sakraMeldung`, `kontrolleRepository.setzen`) et la convention de
   nommage est déjà rendue, avec la preuve que l'axe « rôle de mesure » ne peut pas la porter.
3. **À l'app, les ancres (groupe IV).** Plus cher, parce qu'il faut toucher des composants ; mais une seule
   forme répétée — le sélecteur de mois à saut direct — débloquerait `lohnRepository.freigeben` et
   `befundRepository.befundAnlegen` d'un coup, et la preuve que cela suffit est leur voisine
   `lohnRepository.nachweisErzeugt`, écrivable précisément parce que son onglet a sa propre liste de mois.
4. **Le groupe V ne se comble pas, il se tranche.** Une porte sans appelant d'écran n'est pas un trou de
   gabarit : soit l'app lui donne un chemin, soit elle sort de la mesure. La trancher fait baisser le reste
   sans écrire une ligne, et c'est une décision de la coordination, pas de la fenêtre.
