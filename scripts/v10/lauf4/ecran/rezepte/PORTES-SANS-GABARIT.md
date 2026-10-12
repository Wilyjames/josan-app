# Les portes relevées sans gabarit, et pourquoi

Registre du catalogue des gabarits de porte (seul écrivain du catalogue sur décision de la coordination, 13.10.2026).
Un gabarit de porte (`<familie>.json`, champ `toren`) s'applique à tout geste sans famille ni pas propres
dont `tor` vaut cette porte (`rezeptFuerGeste`, `../rezepte.mjs`). Ce fichier n'est pas lu par le catalogue
(il ne lit que les `.json`) : il dit, porte par porte, ce qui a été relevé dans la source et ce qui manque
pour écrire un gabarit qui ne clique pas à côté. « Fautes » = « aucune recette » + « essai interdit sans
ancre » sur la fenêtre, au juge, à la mesure du relevé.

Portes relevées : 76 ; gabarit écrit : 6 ; sans gabarit : 70.

## Les causes

- (i) l'objet ne se vise qu'en interpolant une valeur du geste au milieu d'une ancre — K9 (wertAufloesen ne remplace qu'une chaîne entière, schritte.mjs:96-103)
- (ii) eingabe porte un id de remplacement ou ne porte pas la clef que l'écran montre (nom, libellé) — K4 (FAKTEN)
- (iii) la porte a plusieurs chemins d'écran selon la variante — K4 (rezept.familie par variante) ou K9
- (iv) l'objet n'a ni ancre ni id à l'écran — app
- (v) aucun appelant à l'écran pour le profil du geste (runner, panneau caché, hook)
- (vi) autre

Pour (i) à (iv), la colonne « recette » donne les pas qui marcheraient une fois l'obstacle levé, `${eingabe.x}`
marquant la valeur à interpoler.

## Les portes sans gabarit

| Porte | Fautes | Cause | Relevé | Recette si l'obstacle tombe |
|---|---|---|---|---|
| `rechte.schreibrechtSetzen` | 82 | i+iv | case de la Rechte-Matrix sans ancre (App.jsx:18935) ; un clic inverse la case. Routé le 13.10 : ancre data-anker schreibrecht.<b>.<r> → K14 ; eingabe.zelle en une valeur → K4 ; zustand lu depuis eingabe et « unchecked » → K9. En attente du signal de la coordination | `geh stamm ; lies $eingabe.zelle zustand $eingabe.vorher ; klick $eingabe.zelle` |
| `dokumentAblage.archivieren` | 9 | i |  | `geh datencenter ; klick [data-testid="dokument-ausgangsdokument:${eingabe.id}"] nav ; klick dokument.archivieren ; fuelle .frage-box textarea.frage-voll $eingabe.grund ; bestaetige (DatencenterView.jsx:638 ; DokumentAnsicht.jsx:806-813, 972-975)` |
| `dokumentAblage.versionAnlegen` | 8 | i |  | `geh datencenter ; klick [data-testid="dokument-ausgangsdokument:${eingabe.id}"] nav ; klick dokument.neue-version ; fuelle .frage-box .frage-voll $eingabe.grund ; bestaetige (DokumentAnsicht.jsx:820-827, 1009-1011)` |
| `funktionenRepository.funktionenBestaetigen` | 8 | i+vi | codes est une liste entière alors que l écran n ajoute que (FunktionsListe.jsx:185) : les variantes qui retirent un code sont injouables par cette porte | `klick [data-testid="fnl-wahl-${eingabe.maId}-<code>"] par code ; klick [data-testid="fnl-zuordnen-${eingabe.maId}"]` |
| `kraftstoffRepository.belegverlustZuruecknehmen` | 8 | iii+ii | appelant LeitstandBelege.jsx:292 seulement ; verlustId de remplacement |  |
| `distanzRepository.setzen` | 7 | iv | lignes .dist-korr-z sans clé (DistanzKorrektur.jsx:86), filtre sous-chaîne von OU nach (logic.js:2652) ne garantit pas la première ligne ; ohne-g0 sans grund alors que le bouton l exige | `klick .dist-korr-auf nav ; klick .dist-korr-z:has(.dist-korr-s:has-text("${eingabe.kriterien.von} → ${eingabe.kriterien.nach}")) button.btn-ghost.sm nav ; fuelle .dist-korr-km ${eingabe.eintrag.km} ; fuelle .dist-korr-g ${eingabe.grund} ; klick .dist-korr-z button.btn-prim` |
| `distanzRepository.setzenViele` | 7 | v | seul appelant écran : runner géo « Matrix füllen » (GeoLauf.jsx:226) qui prend ses paires et km chez Nominatim/OSRM ; ou Säen du panneau SAAT (saat.js:296) |  |
| `dokumentAblage.korrigieren` | 7 | i+iv | champs lnw-bearbeiten.feld sans clé de champ (LnwBearbeiten.jsx:186-189), aenderungen de longueur variable | `… klick dokument.bearbeiten ; fuelle input[data-anker="lnw-bearbeiten.feld"][data-feld="${feld}"] ; klick lnw-bearbeiten.speichern` |
| `fahrgemeinschaftenRepository.empfangZurueckziehen` | 7 | i+ii |  | `geh ma/profil ; klick .kf-item:has(.kf-item-t:has-text("· ${eingabe.datum}")) button:has-text("↩") (App.jsx:19990) ; fuelle .frage-box textarea.frage-voll $eingabe.grund ; bestaetige` |
| `fuhrparkRepository.fahrzeugAnfrageErledigen` | 7 | iii+ii | variantes ok jouées par un Mitarbeiter (aucun appelant dans son app) et par un profil de bureau (FuhrparkBereich.jsx:1178) ; id de remplacement |  |
| `fuhrparkRepository.panneStatusSetzen` | 7 | iii+ii | appelants bureau seulement (FuhrparkBereich.jsx:1614, 1628) ; variantes Mitarbeiter ; id de remplacement |  |
| `koordinationRepository.zielStatus` | 7 | iii+iv | le bouton dépend de status (TeamleiterBereich.jsx:1191-1196) ; ohne-r2 joué par einsatzleiter sans vue ziele |  |
| `kraftstoffRepository.belegPruefen` | 7 | ii | kraftstoff.beleg-uebernehmen (LeitstandBelege.jsx:161) identique sur chaque carte [data-anker=kraftstoff.beleg] (l.239) sans id ; {belegId} |  |
| `kraftstoffRepository.lohnabzugAblehnen` | 7 | ii | recette : fuelle input.inp.search[placeholder="Mitarbeiter suchen …"] = $eingabe.maName (LohnBereich.jsx:2317) ; klick .kf-saldozeile button:has-text("Ablehnen") (LohnabzuegeTab.jsx:127-142) ; fuelle textarea ; klick « Ablehnung senden » — eingabe ne porte que {lohnabzugId} |  |
| `kraftstoffRepository.lohnabzugVorschlagen` | 7 | ii | bouton « 💶 Vom Lohn abziehen » sans ancre (l.525-530) ; recette [data-anker="kraftstoff.saldo"]:has-text("${eingabe.maName}") button:has-text("Vom Lohn abziehen") |  |
| `kraftstoffRepository.rueckzahlungErledigen` | 7 | ii | recette .kf-item.orange:has-text("${eingabe.maName}") button:has-text("${eingabe.artLabel}") (l.184-194) |  |
| `kraftstoffRepository.tankbelegDirektLoeschen` | 7 | ii | postfach › Kasten › button[title="Tankbeleg entfernen"] (BaustellenPostfach.jsx:1274, 992-1004) ; {belegId} |  |
| `kraftstoffRepository.vorschussFehlend` | 7 | ii | carte .kf-item.orange (l.196-197) + Grund obligatoire (l.54-61) ; {transaktionId} |  |
| `sonstigeAntraegeRepository.tauschKollegeAntwortZuruecknehmen` | 7 | iv |  | `.kf-item:has-text("Schicht-Tausch — ${eingabe.antragstellerName}") .antrag-kollege-antwort textarea = $eingabe.grund ; button:has-text("Antwort des Kollegen zurücknehmen") (SonstigeAntraegeBereich.jsx:164-170, 279-285)` |
| `verwaltungRepository.schulungLoeschen` | 7 | iv | lignes sans id (VerwaltungBereich.jsx:1504), 🗑 sans ancre (l.1520) |  |
| `verwaltungRepository.urlaubVorlageSetzen` | 7 | vi | seul chemin : un fichier par input[type=file] caché (VerwaltungBereich.jsx:1771-1772) ; pas de pas d upload dans le DSL ; fileId fabriqué par Date.now() |  |
| `woerterbuchRepository.ablehnen` | 7 | i |  | `fuelle [data-anker="woerterbuch-vorschlag"][data-id="${eingabe.id}"] [data-anker="woerterbuch-grund"] = ${eingabe.grund} ; klick … ablehnen (WoerterbuchSchirm.jsx:68-76)` |
| `distanzRepository.entfernenWo` | 6 | v | seul appelant distanzenPurgieren (saat.js:304-313), panneau SAAT master ?saat=1, motif en dur |  |
| `entscheidungRepository.statusSetzen` | 6 | iv | carte div.uk-karte sans ancre ni id (WirtschaftCockpit.jsx:718), eingabe.id de remplacement ; ohne-r2 demande un statut qu'aucun bouton ne pose |  |
| `fahrgemeinschaftenRepository.mitfahrtAbsagen` | 6 | i+ii |  | `geh ma/profil ; klick .kf-item:has(.kf-item-t:has-text("· ${eingabe.datum}")) button:has-text("✗") (App.jsx:20011) ; fuelle .frage-box textarea.frage-voll $eingabe.grund ; bestaetige` |
| `fuhrparkRepository.fahrzeugAnfrageStellen` | 6 | vi | gabarit relu, retenu : son braucht ferait tomber en « exige des valeurs » des refus #deckung aujourd hui jouables (eingabe = basis seule) ; à poser quand K9 n exigera plus braucht d un essai interdit ; les variantes veraltet et ohne-m2 écrivent au nom du compte connecté (m10), pas de eingabe.maId | `geh ma/profil ; klick 🙋 nav (App.jsx:20094/20099) ; fuelle ma-anfrage-grund $eingabe.grund ; klick .modal:has(#ma-anfrage-grund) .m-actions button.btn-prim (App.jsx:20128-20135)` |
| `funktionenRepository.funktionenZuruecknehmen` | 6 | i |  | `klick [data-testid="fnl-weg-${eingabe.maId}-${eingabe.codes.0}"] (l.309) ; fuelle [data-testid="fnl-grund-${eingabe.maId}"] $eingabe.grund (l.426) ; klick [data-testid="fnl-zurueck-ok-${eingabe.maId}"] (l.434)` |
| `kraftstoffRepository.anfrageWiederOeffnen` | 6 | ii | carte sans id (LeitstandAnfragen.jsx:383-384) ; {anfrageId} |  |
| `kraftstoffRepository.aufrechnungFreischalten` | 6 | ii | case label.kf-frei-tgl input (l.505-506) : un clic l inverse ; eingabe n a que maId |  |
| `kraftstoffRepository.belegEinreichen` | 6 | vi | ticket par input[type=file] caché (MeineAnfragen.jsx:120) : pas de pas d upload ; transaktionId de remplacement ; deux chemins (ma/antr, ln) |  |
| `kraftstoffRepository.chatSenden` | 6 | ii | fil par carte (l.360-362, TransaktionsChat.jsx:53-76) ; {transaktionId} |  |
| `kraftstoffRepository.erinnern` | 6 | ii | kraftstoff.beleg-erinnern (l.313) sur chaque carte ; {belegId} |  |
| `kraftstoffRepository.freigabeKorrigieren` | 6 | ii | carte kraftstoff.anfrage sans id (LeitstandAnfragen.jsx:220, 386-404) ; {anfrageId} |  |
| `kraftstoffRepository.rueckzahlungAnfordern` | 6 | ii | recette .kf-item.rot:has-text("${eingabe.maName}") button.fp-einst-btn (LeitstandRueckzahlungen.jsx:106-116) |  |
| `lnManagementRepository.tankbelegDateiLoeschen` | 6 | iv | cartes .ln-card sans belegId ni filtre (LnManagementView.jsx:1303, 1617-1638) | `… .ln-card[data-beleg="${eingabe.belegId}"] .linkbtn.del ; fuelle .frage-box .frage-voll $eingabe.grund ; bestaetige` |
| `materialRepository.verbrauchZuruecknehmen` | 6 | i+ii |  | `… mlv-storno-${eingabe.id}, mlv-storno-grund-${eingabe.id}, mlv-storno-ok-${eingabe.id} (MaterialLageVerbrauch.jsx:421-437) ; eingabe.id de remplacement` |
| `projekteRepository.aendern` | 6 | ii | carte [data-anker=projekte.projekt] sans id (ProjekteBereich.jsx:505), eingabe.id = « <id du projet VT2609-B03 Karlsruhe> » ; le patch change de champ selon la variante |  |
| `projekteRepository.katalogSetzen` | 6 | iv | cellule de code sans ancre (ProjekteBereich.jsx:626-630), code variable (250/275) |  |
| `projekteRepository.loeschen` | 6 | ii | ouvrir le bon projet impossible (id de remplacement) ; suite : 🗑 Löschen l.666, boîte LÖSCHEN + motif (Bestaetigen.jsx:106-115) |  |
| `sonstigeAntraegeRepository.tauschKollegeAntwort` | 6 | iii | ja = button.bst-ok, nein = button.bst-nein + Grund en .frage-box (MaSonstigeAntraege.jsx:293-307, 390-392) ; cartes sans id | `.kf-item.orange:has-text("${eingabe.antragstellerName}") button.bst-ok\|bst-nein` |
| `sonstigeAntraegeRepository.tauschZurueckziehen` | 6 | iii | Mitarbeiter ma/antr (MaSonstigeAntraege.jsx:441-447, 328-341) contre bureau antr (SonstigeAntraegeBereich.jsx:248-261) |  |
| `unterkunftRepository.nachfassBestaetigen` | 6 | vi (gabarit écarté) | le gabarit figeait la maison « VT2609-U01 Mannheim » en dur ; aucune ligne ne rend l'id de la maison ni belegungId (UnterkunftUebersicht.jsx:765-776) | `.drow.nachfass:has(.wchip.amber):has-text("${eingabe.hausName}") [data-anker="unterkunft.uebersicht.nachfassen.geste"] — eingabe ne porte que l'id vt2609-uk-01` |
| `verwaltung.dokumentRegelSetzen` | 6 | iv (gabarit écarté) | le radio n a ni value ni ancre (App.jsx:18870-18872) : le gabarit figeait « auch_fehlend » en dur | `geh stamm ; klick input[name="dokregel"][value="${eingabe.regel}"] ; bestaetige (demande value={r} côté app)` |
| `verwaltungRepository.dokumentEndgueltigLoeschen` | 6 | i+ii |  | `waehle verwaltung.ma-wahl wert $eingabe.maId ; klick summary nav (l.1307) ; klick [data-testid="dok-endgueltig-${eingabe.id}"] (l.1334), id à résoudre` |
| `verwaltungRepository.kostenLoeschen` | 6 | ii+iv | lignes sans id (VerwaltungBereich.jsx:2198), 🗑 sans ancre (l.2213), eingabe.id symbolique |  |
| `verwaltungRepository.kostenWiederherstellen` | 6 | i+ii |  | `klick summary nav (l.2247) ; klick [data-testid="kosten-zurueck-${eingabe.id}"] (l.2257), id à résoudre` |
| `verwaltungRepository.schulungSpeichern` | 6 | vi | le formulaire ne pose pas d id (VerwaltungBereich.jsx:1414 ; repository.js:1704 uid()) : la variante de mise à jour créerait un doublon |  |
| `verwaltungRepository.schulungWiederherstellen` | 6 | i |  | `klick summary du Papierkorb nav (l.1538) ; klick [data-testid="schulung-zurueck-${eingabe.id}"] (l.1548)` |
| `verwaltungRepository.urlaubSpeichern` | 6 | ii+iv |  | `klick .vw-tbl tr:has(td.b:text-is("🏖 ${eingabe.name}")) [data-anker="verwaltung-urlaubskonto-bearbeiten"] (VerwaltungBereich.jsx:1924, 1962)` |
| `zeitbefundRepository.kastenNachPlanZuruecknehmen` | 6 | vi | seul chemin : pile d annulation de la session (ze-ruecknahme, Zeiterfassung.jsx:930-934, état React l.159-168) : n annule que la dernière entrée de la même session |  |
| `zeitbefundRepository.korrigieren` | 6 | i+iv |  | `klick [data-anker="ze-kasten"]:has(.ze-kasten-tag:has-text("${eingabe.tagDE}")) [data-anker="ze-zeile"]:has(.ze-name:has-text("${eingabe.person.name}")) [data-anker="ze-korrektur"] ; fuelle .frage-box input.frage-voll $eingabe.kategorie ; bestaetige ; fuelle .frage-box textarea.frage-voll $eingabe.text ; bestaetige` |
| `zeitbefundRepository.qualifizierungZuruecknehmen` | 6 | vi | même pile d annulation de session (Zeiterfassung.jsx:560-575) |  |
| `backup.adminProtokolleLoeschen` | 5 | vi | action destructrice du monde de test en pleine fenêtre : gabarit relu et prêt, retenu en attente de décision de la coordination (vide protocoles et Verlauf que l AUDIT des autres gestes relit, DiagnoseView.jsx:838-859) | `klick .mat-admin-danger button.btn-mini.red:has-text("Nur Protokolle leeren") ; fuelle .frage-box textarea.frage-voll $eingabe.grund ; bestaetige` |
| `backup.dashboardsZuruecksetzen` | 5 | vi | action destructrice du monde de test en pleine fenêtre : gabarit relu et prêt, retenu en attente de décision de la coordination (vide toutes les tables opérationnelles, DiagnoseView.jsx:737-751) | `klick .mat-admin-danger button.btn-mini.red:has-text("Alle Dashboards zurücksetzen") ; fuelle .frage-box textarea.frage-voll $eingabe.grund ; bestaetige` |
| `dokumentAblage.entwurfAnlegen` | 5 | v | seules les graines de démo l appellent (dokumente.demodata.js:69,122 ; kontrolle.demodata.js:40) ; le bouton LNW appelle nachfuehren (LnwTab.jsx:321-325) |  |
| `dokumentAblage.geoeffnet` | 5 | i | porte appelée par useEffect au montage de MaDokument (MaDokument.jsx:165-169), pas en lecture seule | `geh ma/heute ; klick [data-anker="sakra-mappe-dokument-oeffnen"][data-dokument="${eingabe.id}"] ; warte [data-anker="ma-dokument"][data-dokument="${eingabe.id}"]` |
| `dokumentAblage.speichern` | 5 | v | aucun appelant écran ; « Entwurf speichern » passe par nachfuehren (PhaseCSchirme.jsx:332) |  |
| `entscheidungRepository.wirkungErfassen` | 5 | iv | même carte ; bouton 📏 WirtschaftCockpit.jsx:759-760 ; ohne-r2 par ✏ Messung korrigieren l.766-768 |  |
| `fahrgemeinschaftenRepository.empfangBestaetigen` | 5 | i+ii | eingabe.id de remplacement ; la carte ne se reconnaît que par « 🚗 <Baustelle> · <date> » (App.jsx:19932) | `geh ma/profil ; klick .kf-item:has(.kf-item-t:has-text("· ${eingabe.datum}")) .kf-lt-akt button:has-text("✓") (App.jsx:19961)` |
| `fuhrparkRepository.panneMelden` | 5 | vi | gabarit relu, retenu : son braucht ferait tomber en « exige des valeurs » des refus #deckung aujourd hui jouables (eingabe = basis seule) ; à poser quand K9 n exigera plus braucht d un essai interdit | `geh ma/profil ; klick .kf-item:has(button:has-text("🙋")) .kf-lt-akt button:has-text("⚠") ; fuelle .frage-box textarea.frage-voll $eingabe.beschreibung ; bestaetige (App.jsx:20049, 20088-20094)` |
| `koordinationRepository.zielLoeschen` | 5 | ii+iv |  | `geh ziele ; klick .kf-item:has(b.kf-item-t:has-text("${eingabe.titel}")) .kf-lt-akt button.linkbtn[title="Löschen"] ; fuelle .frage-box input.frage-voll $eingabe.grund ; bestaetige` |
| `koordinationRepository.zielRueckmelden` | 5 | ii+iv | tuiles sans id (MeineZiele.jsx:174), eingabe sans titre | `geh todos ; klick .kf-item:has(b.kf-item-t:has-text("${eingabe.titel}")) .kf-lt-akt button.btn-ghost.sm ; fuelle .frage-box textarea.frage-voll $eingabe.notiz ; bestaetige` |
| `kraftstoffRepository.belegErgaenzen` | 5 | vi | fichier obligatoire par input caché (MeineAnfragen.jsx:277, 290) ; transaktionId de remplacement |  |
| `materialRepository.verbrauchBuchen` | 5 | ii | la Schicht se choisit par libellé « VT2609-B01 Frankfurt · Fr 27.11.26 » (App.jsx:15125-15130) ; eingabe ne porte que baustelle + tag ISO | `klick mat-volet-verbrauch nav ; waehle mlv-schicht-wahl text=${eingabe.schichtLabel} ; waehle mlv-neu-artikel text=$eingabe.name ; fuelle mlv-neu-menge-f $eingabe.menge ; klick mlv-neu-buchen` |
| `zeitbefundRepository.kastenNachPlan` | 5 | ii+iv |  | `klick df-volet-zeit nav ; klick [data-anker="ze-gruppe"]:has(.ze-gruppe-name:has-text("${eingabe.baustelle}")) [data-anker="ze-kasten"]:has(.ze-kasten-tag:has-text("${eingabe.tagDE}")) [data-anker="ze-nach-plan"] ; bestaetige` |
| `backup.backupWiederherstellen` | 4 | vi | action destructrice du monde de test en pleine fenêtre : gabarit relu et prêt, retenu en attente de décision de la coordination (écrase toute l application par la photo vor_monat_oeffnen, DiagnoseView.jsx:819-830) | `klick button.btn-ghost:has-text("Stand vor Monats-Wiedereröffnung wiederherstellen") ; bestaetige` |
| `baustelleCascade.verwaisteBaustellendatenBereinigen` | 4 | vi | action destructrice du monde de test en pleine fenêtre : gabarit relu et prêt, retenu en attente de décision de la coordination (purge tout ce qui n est pas dans les semaines chargées, DiagnoseView.jsx:873-910) | `warte dg.master-schalter ; klick .mat-admin-danger .dg-tools button.btn-mini.red:has-text("Verwaiste Baustellendaten löschen") ; bestaetige` |
| `dokumentAblage.unterschreiben` | 4 | i+vi | la signature exige un trait dessiné (DokumentAnsicht.jsx:1508) : aucun pas de dessin dans le DSL | `geh ma/heute ; klick [data-anker="sakra-mappe-dokument-oeffnen"][data-dokument="${eingabe.id}"] ; klick [data-anker="dokument.unterschrift-zone"][data-zone="${eingabe.zone}"] [data-anker="dokument.unterschrift-oeffnen"] ; (trait) ; klick dokument.unterschrift-speichern` |
| `woerterbuchRepository.annehmen` | 4 | i |  | `geh assistent ; klick [data-anker="woerterbuch-vorschlag"][data-id="${eingabe.id}"] [data-anker="woerterbuch-annehmen"] (WoerterbuchSchirm.jsx:56-64)` |
| `woerterbuchRepository.vorschlagen` | 4 | v | exposée seulement par src/modules/smart/hooks.js:30 ; WoerterbuchSchirm ne reçoit que onAnnehmen/onAblehnen (App.jsx:5972-5975) |  |

## Les portes qui ont leur gabarit

- `dokumentAblage.nachfuehren` (6 fautes)
- `projekteRepository.anlegen` (5 fautes)
- `unterkunft.problemMelden` (6 fautes)
- `verwaltungRepository.kostenSpeichern` (5 fautes)
- `verwaltungRepository.uebertragVerfallAufheben` (6 fautes)
- `verwaltungRepository.urlaubVorlageEntfernen` (6 fautes)
