# UPLOADS-1214 — relevé des dépôts de fichiers et de leur lien au Zwilling (ULTRA, mission 3, étape 1)

Base : prod `dfa3a8d662`. Lecture seule.
Vérifiés par ULTRA en relisant le code : candidat 1 (`kraftstoff/repository.js:844` et suivantes, Beleg direct sans Transaktion), candidat 3 (`ma/MaPlan.jsx:87-99`, écriture directe de `state:ln` sans `lnRepository.einreichen`), candidat 2 (`fuhrpark/repository.js:1156-1179`, une pièce « tuev » ne touche pas `tuevBis`).


Worktree en lecture seule, commit `dfa3a8d662`. Point de départ : `git grep -nE 'type="file"|capture=|\.upload\(|onDrop='` sur `src` et `supabase/functions` (tests exclus), complété par `document.createElement("input")` (FuhrparkBereich.jsx:1776) et par la lecture des gestionnaires.

## 0. Repères communs (cités dans le tableau)

- **Binaire** : presque tous les dépôts passent par `saveFile`/`anhangOderOhneNetz`/`dateiAblegen` (src/lib/files.js:103). La clé app_state est `file:<id>`. Elle est recopiée dans le bucket Storage **`kv-dateien`** (src/lib/dateienSpeicher.js:60 et `.upload(` l.162) quand `read_from.dateien` vaut dual ou storage. Seule exception : le Tagesbericht, qui utilise le bucket `tagesbericht-anhang` (src/modules/tagesbericht/anhangRepository.js:123-124).
- **Chemin a) Kompass** : les sources sont posées dans `src/legacy/App.jsx:4559-4577`, `src/hooks/useC2Quellen.js`, `src/hooks/useQmQuellen.js`, `src/modules/verwaltung/radarSchale.js` et `src/modules/*/hooks.js`. Le client publie ce qu'il mesure par `zwilling_fakten_melden` (migration 20261213050000:112).
- **Veille `dokument_auffaelligkeit`** : `src/modules/datencenter/veilleQuelle.js:32-41` lit `datencenterRepository.quellen()` (src/modules/datencenter/repository.js:168-204). Les clés lues sont `state:ln`, `fuelreq`, `fuhrpark`, `verwaltung`, `antraege`, `qualis`, `baustellenfotos`, `rechnungzuordnung`, `anschlaege`, `koordination`, `dateien_archiv`, `dokumentationen` et `dokumente`. Cette veille ne remonte que des **anomalies** : doublon, pièce sans pointeur, retour non conforme (src/lib/dokument/veille.js:37-45). Elle n'ouvre ni ne ferme aucune attente. Dans le tableau, elle est notée « veille seule ».
- **Chemin b) Netz** : les chaînes `state:ketten` (src/lib/ketten/*.js) avancent par des **tâches** (`tor: todoRepository.todoSpeichern`, erneuerung.js:43). Aucun dépôt ne ferme une étape de chaîne directement.
  - Les Abläufe du Tagesbericht-Netz sont recopiés dans `zwilling_fakten` par `zwilling_netz_spiegeln` (20261213050000:250-286, lit `state:koordination` et `state:ketten`). Ils réagissent à des **Glocken** :
    - les étapes fermées par une Glocke sont dans `ENDE_FAKT` (src/lib/zwilling/katalog.js:134-147) ;
    - les liens Glocke → Ablauf sont dans src/lib/zwilling/drahtVorschlaege.js, avec la décision « ja » de chaque lien dans draht-entscheidungen-20261128.json.
  - Le serveur émet aussi des événements `zwilling_ereignis_melden` (n3Emittenten1213.js:34-64).
- **Chemin c) Catalogue** : les lignes « modell » de `zwilling_anker` sont posées par 20261213030000:89-91.

## 1. Tableau par type de document

Légende colonne Zwilling : **oui** = la donnée écrite est lue par une source qui ouvre ou ferme le fait ; **partiel** = seulement une Glocke ou un Netz-Draht, une veille, une mesure, ou une étape manuelle entre deux ; **non**.

### Tankbeleg / Kraftstoff (objet : MA + Schicht/Baustelle, Fahrzeug)
| Point de dépôt | Ce qui est écrit (preuve) | Zwilling ? | Objet |
|---|---|---|---|
| kraftstoff/components/MeineAnfragen.jsx:208 (`BelegUpload` l.56) | `belegEinreichen` (kraftstoff/hooks.js:71-72 → repository.js:704 KV, :2906 + RPC `tankbeleg_einreichen` :2729) → `state:fuelreq`.belege (repository.js:67) | **oui**. a) `belegFehlt` lit `anfrage.beleg` (logic.js:288-294, jointure repository.js:530) → `belegeFehlen` (App.jsx:4564) → **beleg_fehlt** se ferme. b) Glocke `tankbeleg_eingereicht` (repository.js:816) → Draht R12 → `tankbeleg#2` (drahtVorschlaege.js:176). Anforderung « Tankbeleg senden » fermée (hooks.js:73, interrupteur `kraftstoff:anforderung_schliessen`, AUS par défaut). | MA, Schicht |
| maB3/TankBlattBeleg.jsx:146 | même porte (`kf.belegEinreichen` / `belegErgaenzen`, maB3/TankMa.jsx:370) | **oui** (comme ci-dessus) | MA, Schicht |
| kraftstoff/components/BelegStellvertretend.jsx:72 | `saveFile` + `repo.belegEinreichen` (belegStellvertretend.js:174-189) | **oui** (même source beleg_fehlt) | MA, Schicht |
| kraftstoff/components/Teilbelege.jsx:135 | `belegTeilHinzufuegen` (repository.js:4129) → partie de `belege[]` | **partiel** : Glocke `tankbeleg_eingereicht` (repository.js:4162). Le Beleg est déjà là, beleg_fehlt est déjà fermé. | MA |
| kraftstoff/components/MeineAnfragen.jsx:409 (`BelegNachreichen` l.288) | `belegErgaenzen` (repository.js:1436) → complète un Beleg existant | **partiel** (Glocke `tankbeleg_ergaenzt`, ancre glocke seulement) | MA |
| kraftstoff/components/KraftstoffAnfrage.jsx:1120 (`dateiWaehlen` l.512, envoi l.637) | `kraftstoff.einreichen` (repository.js:552) → `fuelreq.anfragen` + `dateiIds` | **oui** pour la demande : `kraftstoffOffenZahl` (logic.js:388-391, App.jsx:4563) → **kraftstoff_offen**. La pièce jointe n'est pas lue. | MA, Schicht |
| maB3/TankNachtraeglich.jsx:79 (Notfall) | `notfallEinreichen` → `kraftstoffRepository.einreichen` (kraftstoff/maNachtraeglich.js:87-106) | **oui** (kraftstoff_offen, comme ci-dessus) | MA |
| dateien/components/BaustellenPostfach.jsx:657 (`addTankbeleg` l.449) | `tankbelegDirektAnlegen` (kraftstoff/repository.js:844) → `belege[]` avec **`transaktionId: null`** (l.~876) + `tankbelegMehrfachZuordnen` vers une LN-Box | **partiel** : la pièce n'est rattachée à aucune Anfrage ni Transaktion, donc **beleg_fehlt ne se ferme pas**. Veille seule. | Baustelle |

### Leistungsnachweis (objet : Schicht/Baustelle, Zeitraum)
| Point de dépôt | Ce qui est écrit | Zwilling ? | Objet |
|---|---|---|---|
| ma/MaPlan.jsx:760 (`upLn` l.87-99) et maDesign2/plan/Plan.jsx:816 (même `upLn`, l.811) | `saveFile` + **écriture directe** `setLnState(...)` vers `state:ln` (MaPlan.jsx:96-97) | **oui** : `lnOffen` lit `state:ln` (App.jsx:4339-4348) → `lnFehlt` (App.jsx:4533) → **ln_fehlt**. **Pas** de Glocke `ln_eingereicht` (contourne `lnRepository.einreichen`), donc ni Draht R03 ni fermeture d'Anforderung. | Schicht, Baustelle |
| ln/components/SakraLnBereich.jsx:266 (`dateiWaehlen` l.71) | `einreichen` (ln/hooks.js:97) → `lnRepository.einreichen` (ln/repository.js:303 → KV l.71, RPC `ln_einreichen` l.246) | **oui**. a) ln_fehlt (même source). b) Glocke `ln_eingereicht` (ln/repository.js:383-403) → Draht R03 → `ln_anforderung#3` (drahtVorschlaege.js:167). Anforderung LN fermée (ln/repository.js:184, interrupteur `ln:anforderung_schliessen`). | Schicht |
| ln/components/LnManagementView.jsx:566 (`onFilePicked` l.540) | `lnSelbstHochladen` (ln/hooks.js:794-806) ou `lnPapierMehrfachHochladen` → `lnManagementRepository.lnHochladen` (managementRepository.js:852) → `state:ln` | **oui** (ln_fehlt). Glocke R03 non vérifiée. | Baustelle-Box |
| dateien/components/BaustellenPostfach.jsx:608 (`addLn` l.340) | `saveFile` + `lnHochladen` + `alsErhalten` (BaustellenPostfach.jsx:356-371) → `state:ln` | **oui** (ln_fehlt) | Baustelle |
| ln/components/LnPostfach.jsx:931 (`papierAnlegen` l.429) | `dokumentAblage.papierLnAnlegen` (lib/dokument/ablage.js:1525) → `state:dokumente` (ablage.js:109) | **oui** : `lnScanOhneZuordnung` (ln/postfach.js:1443) **ouvre ln_scan_ohne_zuordnung** jusqu'à la Zuordnung. `lnLeistungOhneNachweis` (l.1452) est lu via l'attente. | Baustelle, Zeitraum |
| dateien/components/DokumentAnsicht.jsx:1739 (`dateiGewaehlt` l.911, retour signé) | `onRueckgabe` → `dokumentAblage.rueckgabe` (phasec/PhaseCSchirme.jsx:913, 1058) → `state:dokumente` | **oui** : `lnRuecklaufZuPruefen` (postfach.js:1448) → ln_ruecklauf_zu_pruefen ; ferme `lnUnterschriftFehlt` (l.1447). Veille RUECKGABE_* (veille.js:43-44). | LN-Dokument |
| supabase/functions/ln-mail/index.ts:313-361 (`eingang`, pièces jointes PDF par Graph) | RPC `ln_mail_eingang_ablegen` → table `ln_mail_eingang` | **partiel** : le fait `ln_ruecklauf_bestaetigt` ne naît qu'après confirmation manuelle. Ses Drähte (drahtLnOffenbach1208.js:4-17) **ne sont importés nulle part**. | LN |

### Rechnung (objet : Baustelle/Projekt, Fahrzeug)
| Point de dépôt | Ce qui est écrit | Zwilling ? | Objet |
|---|---|---|---|
| legacy/App.jsx:17577 (`upReg` l.17219, xlsx Rechnungsausgang) | `setRechnreg` (App.jsx:17227) → `state:rechnreg` (App.jsx:1987) | **oui sous interrupteurs n3** : `rechnungFehlt` lit `rechnreg` (useC2Quellen.js:96, 127-128) → **rechnung_fehlt** ; `rechnungUeberfaellig` (l.129). Également lu par `lvCockpitLesen` (projekte/lvCockpit.js:17). | Baustelle |
| fuhrpark/components/FuhrparkBereich.jsx:1776 (input créé en JS, Werkstattrechnung d'une Panne) | `fp.panneStatusSetzen({rechnungDateiId})` → `state:fuhrpark.ereignisse` | **non** (`rechnungDateiId` n'est lu par aucune source ; la mesure 20261213630300 lit `panneStatus`, pas la facture) | Fahrzeug |
| fuhrpark/components/FuhrparkBereich.jsx:1165, art « rechnung » (DOK_ARTEN l.1030-1032) | `fahrzeugDokumentAnlegen` (fuhrpark/repository.js:1156-1179) → `fuhrpark.dokumente` | **non** (veille seule) ; modèle `eingangsrechnung`=150f82a44b sans lien | Fahrzeug |
| verwaltung/components/VerwaltungBereich.jsx:2371 (`onBeleg` l.2181, Kostenposition) | `vw.kostenSpeichern` (verwaltung/repository.js:2874) → `state:verwaltung.kostenPositionen` | **non** (veille seule) | Baustelle |

### LV / Aufmaß / Nachtrag (objet : Projekt / LV)
| Point de dépôt | Ce qui est écrit | Zwilling ? | Objet |
|---|---|---|---|
| projekte/components/LvDbPanel.jsx:130 (import LV-DB `.json`) | `projekteRepository.aendern` / `nachtragErfassen` → `state:projekte` | **oui (C2 / n3)** : `lvCockpitLesen` (lvCockpit.js:15-18) → **lv_alarm** (useC2Quellen.js:114-115), **stunden_ohne_lv** (l.130) | Projekt, LV |
| projekte/components/NachtragModellPanel.jsx:54 (xlsx Mengenermittlung) | `nachtragErfassen` / `aendern` → `state:nachtraege` et `state:projekte` | **oui** (lv_alarm lit aussi `nachtraege`, lvCockpit.js:17) | Projekt, LV |
| projekte/components/NachtragNachweis.jsx:67 | `nachtragNachweisSetzen` (projekte/repository.js:917) → pièces d'un Nachtrag | **partiel** : la Glocke `nachtrag_eingereicht` naît au changement de statut (repository.js:690, 728), pas au dépôt. Draht R09 → `nachtrag#4`. | Projekt |
| projekte/components/MehrleistungMelden.jsx:99, NachtragTerrainKarte.jsx:74 | `nachtragTerrainRepository` → Glocke `mehrleistung_gemeldet` | **partiel** (ancre glocke seulement, aucun Draht) | Schicht, Projekt |
| GAEB (.x8x) | aucun point de dépôt trouvé | — | — |

### Bautagebuch / Baustellenfotos (objet : Schicht / Baustelle)
| Point de dépôt | Ce qui est écrit | Zwilling ? | Objet |
|---|---|---|---|
| bautagebuch/components/BautagebuchEintrag.jsx:159 (capture) | `anhangOderOhneNetz` (l.77) + `bautagebuchRepository.speichern` → RPC `bautagebuch_schreiben` (bautagebuch/repository.js:66) → table `bautagebuch_eintraege` (migration 20261113432760:42) | **partiel** : Glocke `bautagebuch_behinderung` (bautagebuch/logic.js:157) → Draht S25 → `problem_baustelle`. Les photos ne sont lues par aucune source. `berichtKritisch` n'a **aucun producteur**. | Schicht |
| dateien/components/BaustellenPostfach.jsx:674 (`addFoto` l.517) | `dateienRepository.fotoHinzufuegen` (dateien/repository.js:374) → `state:baustellenfotos` | **non** (veille seule) | Baustelle |

### Nachweis / Zertifikat (objet : MA)
| Point de dépôt | Ce qui est écrit | Zwilling ? | Objet |
|---|---|---|---|
| ma-profil/ProfilMaquette.jsx:616 (l.289-292) et l.617 (Datei nachreichen, l.303-305) | `setQualis(qualisMit(...))` → `state:qualis` + Glocke `nachweis_eingereicht` (nachweisEingangGlocke.js:42) | **oui** pour l'échéance : `ablaufVorschau({qualis})` (verwaltung/radarSchale.js:25-27) → **nachweis_laeuft_ab** ; événement n3 `nachweis_ablauf` (n3Emittenten1213.js:54-64) ; Kette `erneuerung_nachweis` (ketten/erneuerung.js:115). **ma_nicht_planbar** ne lit que `verwaltung.maDokumente` (radarSchale.js:23-24), qui n'est alimenté qu'après « Übernahme » manuelle (verwaltung/nachweisUebernahme.js:30). Pour ce fait, donc **partiel**. | MA |
| legacy/App.jsx:21768 (`addQuali` l.21618-21623) | même écriture `state:qualis` | **oui / partiel** (comme ci-dessus) | MA |
| Verwaltung Unterlagenkasten (`dokumentSpeichern`, VerwaltungBereich.jsx:1145) | **aucun champ fichier** : métadonnées seules | n/a. ma_nicht_planbar y est branché, mais sans pièce. | MA |

### Führerschein / TÜV / Fahrzeug (objet : Fahrzeug, MA)
| Point de dépôt | Ce qui est écrit | Zwilling ? | Objet |
|---|---|---|---|
| Führerschein | **aucun dépôt de fichier** : `fuehrerscheinSetzen` ne porte que des métadonnées (fuhrpark/repository.js:1111) | n/a | MA |
| fuhrpark/components/FuhrparkBereich.jsx:1165 (`upload` l.1100, Fahrzeug-Postfach : TÜV/HU, Fahrzeugschein, Versicherung, ADAC, Übergabeprotokoll) | `fahrzeugDokumentAnlegen` → `fuhrpark.dokumente` (repository.js:1178) | **partiel** : un **TÜV-Bericht ne met pas à jour `tuevBis`**, or `fahrzeugTuevQuelle` lit `f.tuevBis` (lib/vorschau/fuhrpark.js:47-51), donc fahrzeug_tuev_laeuft_ab reste ouvert. Un Übergabeprotokoll papier émet `fz_protokoll` (fahrzeugAkte.js:268-270, sous `fahrzeugAkteAn`). | Fahrzeug |
| fuhrpark/components/FahrzeugProtokollSheet.jsx:212 et fuhrpark/josanSheet.jsx:190 (photos du protocole) | `fotosAblegen` + `fp.protokollAnlegen` (fuhrpark/repository.js:1310) → `fuhrpark.protokolle` | **oui (Netz)** : Glocke `fz_protokoll` (repository.js:1393) = `ENDE_FAKT` de `fahrzeug_nehmen#2` et `fahrzeug_rueckgabe#1` (katalog.js:138-139 ; Drähte R17/R18 l.181-182). Le défaut constaté n'est pas un fait (S62, drahtVorschlaege.js:88, 241). | Fahrzeug, MA |
| fuhrpark/components/SchadenMelden.jsx:76 et ma-profil/ProfilMaquette.jsx:783 (photo de panne, `panneMelden` l.380) | `schadenMelden` (repository.js:2100, RPC `fuhrpark_schaden_melden`, schadenMelden.js:24-28) / `panneMelden` (l.1492) → `fuhrpark.ereignisse` | **partiel** : Glocke `fz_panne` (repository.js:1543, 2128) → Draht S60 → `fahrzeug_schaden`. Mesure `zwilling_messung_q_schaden` (20261213630300). La photo n'est pas lue. | Fahrzeug |
| fuhrpark/components/FuhrparkBereich.jsx:1836 (`onFile` l.1723, EreignisseTab) | pièce attachée à `fp.ereignisSpeichern` → `fuhrpark.ereignisse` | **non** (non vérifié pour les types autres que panne) | Fahrzeug |

### Checkliste / Kontrolle QM / Aufgaben (objet : Baustelle / Projekt)
| Point de dépôt | Ce qui est écrit | Zwilling ? | Objet |
|---|---|---|---|
| projekte/components/KontrolleErfassung.jsx:205 (capture) | `onFoto` → `saveFile`, puis `kontrolleErfassungSpeichern` → `dokumentAblage` (`state:dokumente`) + registre NK (phasec/PhaseCSchirme.jsx:1027) | **oui** : `kontrolleOffenZahl` lit l'état du Bogen (lib/smart/qmQuellen.js:66-79, useQmQuellen.js:22) → **kontrolle_offen** ; défauts → `nk_*` (lib/audit/nichtkonformitaeten.js:362-363) | Baustelle |
| audit/components/MaAbweichungMelden.jsx:222 | champ **jamais rendu** : il exige `onFoto`, qu'aucun appelant ne passe (App.jsx:19991, ma-design/MaHeute.jsx:518). Le signalement va au registre NK (l.127). | photo : **non** (inactive) ; signalement : oui (nk_bewertung_offen + S28) | Baustelle |
| koordination/components/TeamleiterBereich.jsx:574 (AufgabeFormular), :885 (AufgabeZeile) ; todo/components/TodoEcke.jsx:299, :709 | `saveFile` + `ko.todoSpeichern` (koordination/repository.js:250) → tâches | **partiel** : la tâche alimente `todosUeberfaellig` / `todosBlockiert` et les étapes de Kette. La pièce ne ferme rien. | Baustelle / variable |
| koordination/components/BerichtLeser.jsx:482 (Anlage nachreichen) | `onAnlageNachreichen` → `state:koordination` + Glocke `bericht_anlage_nachgereicht` | **partiel** (ancre glocke 20261213740100) | Bericht |

### Material / Mietvertrag (objet : Baustelle, MA)
| Point de dépôt | Ce qui est écrit | Zwilling ? | Objet |
|---|---|---|---|
| maB3/MaterialBlattUebergabe.jsx:106 ; material/components/MaterialMaBereich.jsx:271 (MaterialFotoAnhang:26) | `mat.uebergabeBestaetigen` (material/repository.js:1256 ; maB3/MaterialMa.jsx:414) → `bewegungen` | **oui (par le mouvement)** : `materialNichtBereitQuelle` (material/hooks.js:129-136), `nichtErhaltenGemeldet` (App.jsx:19638) → **material_nicht_bereit**. La photo n'est pas lue. | Baustelle, MA |
| material/components/MaterialMaBereich.jsx:696 (retour, l.594-596) | `mat.rueckgabeEinreichen` (repository.js:1876) → `rueckgaben` | **oui** : **material_rueckgabe_ueberfaellig** (material/hooks.js:154-158) | MA |
| material/components/MaterialAktionSheet.jsx:382, AusgabeArtWahl.jsx:41 (via MaterialBaustellen.jsx:206), MaterialVerfolgung.jsx:278 (`transferBuchen` l.299-304) | `bewegungBuchen` (repository.js:923) / `transferBuchen` (l.1667) → `bewegungen` | **oui** par le mouvement (material_nicht_bereit). AusgabeArtWahl : appel exact non vérifié. | Baustelle |
| MaterialFotoAnhang dans VerlustMaMelden.jsx:95 / VerlustMelden.jsx:116 | `verlustMaMelden` / `verlustFeststellen` → registre de pertes | **partiel** (Glocke `material_verlust_ma`, ancre glocke seulement) | MA |
| material/components/MaterialMiete.jsx:295 | `mieteSpeichernGeste` (material/mieteGesten.js:65-77) → `mat.mieteSpeichern` (repository.js:3369) → `state:material.miete` | **partiel** : seulement la mesure `zwilling_messung_q_miete` (20261213630400, lit `rueckgabeGeplant`). Aucune règle Kompass. Modèle `mietmaterial`=62cdfd28dc sans lien. | Baustelle |

### Anträge / Schwarzes Brett / Dokumente MA (objet : MA)
| Point de dépôt | Ce qui est écrit | Zwilling ? | Objet |
|---|---|---|---|
| antraege/components/MaSonstigeAntraege.jsx:317 (tausch) | `sa.antragStellen` (antraege/repository.js:302) → `state:sonstige_antraege` (l.122) | **oui** pour la demande : `tauschOffenQuelle` (lib/c2Quellen.js:35-40) → tausch_offen. La pièce n'est pas lue. | MA, Schicht |
| legacy/App.jsx:22028 (Urlaub), :22056 (sonstige) ; ma-einreichen/MaC2Einreichen.jsx:316 (C2Sonst) | `submit` (App.jsx:19658) → `state:antraege` + Glocke `antrag_neu` (App.jsx:19758) | **partiel** : Drähte S08 / S10 (drahtVorschlaege.js:38, 40) ; abwesenheit_offen pour l'Urlaub. Veille. Pièce non lue. | MA |
| anschlaege/components/SchwarzesBrett.jsx:297, :442 | `saveFile` (l.132) + `an.erstellen` (l.158) → `state:anschlaege` | **partiel** : seulement si une Anforderung « Aushang lesen » est posée → anforderung_ueberfaellig_anschlaege (entscheidungen.js:1695) ; veille | Team |

### Imports et autres
| Point de dépôt | Ce qui est écrit | Zwilling ? | Objet |
|---|---|---|---|
| legacy/App.jsx:3095, :3295 (xlsx Dispo) | `loadFile` (App.jsx:2722) → `persistAll(nd)` (l.2804) → weeks / stammdaten | **oui (indirect)** : les weeks nourrissent einweisungFehlt (qmQuellen.js:30-41), lnFehlt (App.jsx:4339), rechnungFehlt (todo/logic.js:328) | Woche, Schicht |
| projektierung/components/ProjektierungBereich.jsx:648, :697 (onDrop), BetraAbschnitt.jsx:116, LageplanAbschnitt.jsx:119, :151 (+ lageplanVorher :81, :104), LfAbschnitt1.jsx:250, ErgebnisSeite.jsx:143, AustauschAbschnitt.jsx:86 | lecture du PDF dans le navigateur → `projektierungRepository.speichern` (`state:projektierung_*`, projektierung/repository.js:86-92) | **non** (aucune source ne lit projektierung) ; modèle `sicherungsplan`=89dbfbc526 | Projekt |
| unterkunft/components/KautionSchluessel.jsx:108 | `protokollAnlegen` (unterkunft/kautionSchluessel.js) | **non** (non vérifié en détail) | Unterkunft |
| tagesbericht/components/AnhaengeBlock.jsx:113 | `anhangRepository.hochladen` (l.71) → bucket `tagesbericht-anhang` + RPC `tagesbericht_anhang_anmelden` / `_bestaetigen` | **non vérifié** | Tagesbericht |

Einweisung : **aucun dépôt de fichier**. L'état se règle dans le Schicht-Detail, et `einweisungFehlt` lit `D.z` (qmQuellen.js:30-41).

## 2. Hors périmètre (listés, non analysés)

- **Chat, avatars, pièces jointes de messagerie** : chat/MaChatSchichten.jsx:819 ; dispoteam/komm/KommTeam.jsx:247-249 ; dispoteam/components/DispoTeamPanel.jsx:588 ; maTeamB1/TeamFil.jsx:165, :167 ; chat/TeamGruppen.jsx:195 ; dispoteam/komm/DispoGruppeProfil.jsx:62 ; dispoteam/komm/NeueGruppe.jsx:42.
- **Diagnose / sauvegarde JSON** : diagnose/components/DiagnoseView.jsx:1399.
- **Photo de profil** : legacy/App.jsx:17991, :21661 ; ma-profil/ProfilMaquette.jsx:487.
- **Lohn / paie** (non ouverts au-delà du grep) :
  - lohn/components/RechnungsausgangImport.jsx:35 (xlsx Rechnungsausgang dans le module lohn) ;
  - legacy/App.jsx:13917 (champ « Monat / Datei » du bloc lohn) ;
  - ma-einreichen/MaC2Einreichen.jsx:459 (Vorschuss) ;
  - zeitMeldung/ZeitMeldung.jsx:61 (réclamation d'Ist-Zeit, circuit zeitbefund / Lohn).
- **Santé** : abwesenheit/components/AbwesenheitenView.jsx:442 ; abwesenheit/components/MaAuNachreichen.jsx:63 ; arbeitsunfall/components/ArbeitsunfallMelden.jsx:111 ; ma-einreichen/MaC2Einreichen.jsx:224 (C2Krank) ; legacy/App.jsx:22036 (AU dans l'AntragModal) ; verwaltung/components/VerwaltungBereich.jsx:2604 (MedizinischTab).
- **Gabarit, pas une pièce** : verwaltung/components/VerwaltungBereich.jsx:1935 (Urlaubsantrag-Vorlage).
- **Infrastructure** : lib/dateienSpeicher.js:162 (miroir générique `kv-dateien`) ; edge `lexoffice-tankbeleg` (envoi sortant vers Lexware, ne reçoit rien) ; material/MaterialScan.jsx:76 (caméra QR, aucun fichier).

## 3. Non branchés — candidats (par valeur métier)

1. **Tankbeleg déposé au Baustellen-Postfach** (BaustellenPostfach.jsx:657) : la pièce entre avec `transaktionId: null`.
   - Fait à produire : « Tankbeleg reçu pour la Transaktion X ».
   - Effet attendu : **beleg_fehlt se ferme** et l'étape `tankbeleg#2` se ferme (R12).
   - Moyen : rapprocher la pièce d'une Transaktion ouverte (montant, date, MA).
2. **TÜV / HU-Bericht déposé dans le Fahrzeug-Postfach** (FuhrparkBereich.jsx:1165, art `tuev`).
   - Fait à produire : nouvelle `tuevBis`.
   - Effet attendu : **fahrzeug_tuev_laeuft_ab se ferme**, l'étape 1 de la Kette `erneuerung_tuev` se ferme, la cloche est retirée par `n3_fz_tuev_aufraeumen` (20261213200400).
3. **LN déposé depuis MaPlan / Plan** (MaPlan.jsx:96-97, écriture directe de `state:ln`). Passer par `lnRepository.einreichen`.
   - Effet attendu : Glocke `ln_eingereicht`, puis **`ln_anforderung#3` se ferme** (R03) et **anforderung_ueberfaellig_ln se ferme**, comme pour SakraLnBereich.
4. **Nachweis déposé par le MA** (ProfilMaquette.jsx:616 et App.jsx:21768) : entrée automatique dans `verwaltung.maDokumente`, ou fait « Nachweis reçu, à contrôler ».
   - Effet attendu : **ma_nicht_planbar** et **pflicht_vor_einsatz** se ferment ; `nachweis_ablauf#3` se ferme (ENDE_FAKT `glocke:dokument_freigegeben`, katalog.js:143).
   - Aujourd'hui, une « Übernahme » manuelle est nécessaire (nachweisUebernahme.js:30).
5. **Führerschein** : aucun point de dépôt.
   - À créer : un scan rattaché à `fuehrerscheine[maId]`.
   - Effet attendu : **fuehrerschein_laeuft_ab se ferme**, la Kette `erneuerung_fuehrerschein` (étape 1) se ferme, le modèle `fuehrerschein_kontrolle`=73ae34271f est servi.
6. **Rechnung fournisseur ou Werkstatt** (FuhrparkBereich.jsx:1776, Postfach art `rechnung`, Kostenposition VerwaltungBereich.jsx:2371).
   - Fait à produire : « Eingangsrechnung reçue ».
   - Effet attendu : ouvre ou fait avancer le modèle **`eingangsrechnung`**=150f82a44b (étape 1), aujourd'hui sans aucun lien.
7. **Mietvertrag** (MaterialMiete.jsx:295).
   - Fait à produire : « Mietmaterial, Rückgabe fällig » sous forme de règle Kompass ou d'événement (aujourd'hui seulement une mesure, 20261213630400).
   - Effet attendu : démarrer l'Ablauf **`mietmaterial`**=62cdfd28dc.
8. **Protocole de restitution du véhicule avec défaut** (FahrzeugProtokollSheet / josanSheet).
   - Fait à produire : « Rückgabe mit Mangel ».
   - Effet attendu : démarre **`fahrzeug_schaden`** (S62 est marqué « heute nicht verdrahtet », drahtVorschlaege.js:88, 241).
9. **Photo du signalement d'écart MA** (MaAbweichungMelden.jsx:222) : champ inactif.
   - Branchement : passer `onFoto`, pour joindre la preuve au dossier NK.
   - Effet attendu : la preuve accompagne `nichtkonformitaet#2` (R27).
10. **Photos Bautagebuch / Baustellenfotos** (BautagebuchEintrag.jsx:159, BaustellenPostfach.jsx:674).
    - Fait à produire : « Leistung dokumentiert », comme preuve de prestation.
    - Effet attendu : pourrait alimenter l'attente de `lnLeistungOhneNachweis` ou l'Ablauf `qualitaet_baustelle`=acb0659f80.
    - Valeur plus faible ; la règle `bericht_kritisch` n'a d'ailleurs aucun producteur.
11. **Retour signé reçu par e-mail** (edge ln-mail, `ln_mail_eingang`) : brancher `drahtLnOffenbach1208.js`, qui n'est importé nulle part.
    - Effet attendu : **ln_ruecklauf_zu_pruefen**, puis démarrage de `einsatz_zur_rechnung`.
