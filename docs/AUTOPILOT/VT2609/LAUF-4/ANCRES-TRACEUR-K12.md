# Le traceur industrialisé sur les 171 portes sans ancre connue (ANCRES-ESSAIS-INTERDITS-K12.md)

12.10.2026. Réponse à la réattribution de la coordination (fenêtre « État du test ») après le renfort conversion du 04.12 : industrialiser le traceur « handler JSX → data-anker réel » sur les 171 portes de `ANCRES-ESSAIS-INTERDITS-K12.md`, au socle (toute la chaîne de modules, pas un seul jour). Le traceur reste en LECTURE : il ne pose rien dans l'app ni dans un Drehbuch, il PROUVE ou il dit « non prouvé ».

Base : `origin/v2-socle` à `0e7437f88`, branche `lauf4-k16v-video`. Le traceur et son journal de travail vivent dans mon scratchpad, hors dépôt ; seul ce document et le JSON qui l'accompagne (`ANCRES-TRACEUR-K12.json`) sont livrés.

## Ce que le traceur fait, et comment il a été tenu honnête

Pour chaque porte, le traceur part de `src/diagnose/gate-sweep.json` (repository, module, fichier, ligne de la définition), cherche l'appel réel de cette fonction dans le module (puis, à défaut, dans tout `src/`), remonte de gestionnaire en gestionnaire (`onClick={…}`, prop transmise `x={handler}`, clé d'objet `onX: handler`) jusqu'au premier `data-anker` ou `anker=` rencontré, et rend soit une ancre, soit la trace de ce qu'il a essayé.

**Trois fautes trouvées DANS LE TRACEUR LUI-MÊME en le vérifiant à la main, corrigées avant toute livraison :**

1. Un gestionnaire choisi par PROXIMITÉ DE TEXTE plutôt que par CONTENANCE RÉELLE : un appel vraiment en ligne (sans nom), proche d'un gestionnaire nommé plus haut mais SANS lien avec lui, se faisait attribuer l'ancre de ce gestionnaire étranger (`verwaltungRepository.dokumentWiederherstellen` aurait pris l'ancre de `dokumentPruefen`). Corrigé : un gestionnaire ne compte que si son appel tombe VRAIMENT entre ses accolades (comptées, pas devinées).
2. Un ternaire `condition ? null : gestionnaire` lu comme une transmission `clé: gestionnaire`, avec `null` pris pour le nom de la clé, puis `null` retracé comme un identifiant JSX (il l'est, partout) : `baremRepository.wechseln` se faisait attribuer une ancre sans rapport. Corrigé : les mots clés JS (`null`, `undefined`, `true`…) sont exclus.
3. Un verbe partagé par PLUSIEURS repositories (`aendern` : sept repositories, `freigeben` : cinq, `speichern` : trois — mesuré dans `gate-sweep.json`) : une recherche élargie à tout le module, faute de l'appel exact, empruntait le bouton d'un AUTRE repository portant le même verbe. Corrigé : un verbe partagé ne se cherche plus qu'au mot pour mot `repository.fonction(` ; seul un verbe UNIQUE à un seul repository peut passer par un alias de la maison (`vw.` pour `verwaltungRepository`, confirmé dans `src/modules/verwaltung/hooks.js`).

Chaque porte retenue « RÉSOLUE » a en plus été relue à la main, source ouverte, après ce nettoyage — pas seulement passée par l'outil.

## Le compte, sur les 171

| État | Portes | Ce que ça veut dire |
|---|---|---|
| **RÉSOLU** | 14 | Ancre vérifiée en source, à la main, preuve `fichier:ligne` |
| **CHAÎNE NON RÉSOLUE** | 135 | Un appel réel de la porte existe (fichier:ligne donné), mais le fil jusqu'au bouton n'a pas pu être suivi à coup sûr — une ancre existe très probablement, à vérifier à la main avant de la poser |
| **SANS ANCRE DANS L'APP** | 22 | Aucun appel de cette porte nulle part dans `src/` (hors sa propre définition) : la fonction n'est appelée par aucun écran — ligne d'app à construire, pas ancre à trouver |

Le fichier `ANCRES-TRACEUR-K12.json` porte les 171 entrées complètes (porte → état, ancre ou appel(s), module). Les trois tableaux ci-dessous en sont la vue lisible.

### 14 portes résolues, ancre vérifiée en source

| Porte | Ancre | Preuve (fichier:ligne) |
|---|---|---|
| `dokumentAblage.zustand` | `ln-postfach.archivieren` | `src/modules/ln/components/LnPostfach.jsx:643` |
| `dokumentregisterZeigerRepository.vorschlagVerwerfen` | `datencenter.vorschlag.verwerfen` | `src/modules/datencenter/components/DatencenterSituationen.jsx:126` |
| `lehrenRepository.lehreWiederoeffnen` | `erfahrung.lehre-wiederoeffnen` | `src/modules/erfahrung/components/ErfahrungAbschnitt.jsx:350` |
| `lnPostfachRepository.ausnahmeSetzen` | `ln-postfach.ausnahme-setzen` | `src/modules/ln/components/LnPostfach.jsx:1041` |
| `lnPostfachRepository.ausnahmeZuruecknehmen` | `ln-postfach.ausnahme-zuruecknehmen` | `src/modules/ln/components/LnPostfach.jsx:1046` |
| `lnPostfachRepository.erwartungZuruecknehmen` | `ln-postfach.erw-zuruecknehmen` | `src/modules/ln/components/LnPostfach.jsx:1036` |
| `verwaltungRepository.dokumentAnfordern` | `verwaltung.dokument-anfordern` | `src/modules/verwaltung/components/VerwaltungBereich.jsx:127` |
| `zeitbefundRepository.abrechnungZuruecknehmen` | `ze-abr-zurueck` | `src/modules/zeitbefund/components/Zeiterfassung.jsx:1505` |
| `zeitbefundRepository.abwesenheitEintragen` | `ze-abwesenheit` | `src/modules/zeitbefund/components/Zeiterfassung.jsx:926` |
| `zeitbefundRepository.abwesenheitZuruecknehmen` | `ze-ruecknahme` | `src/modules/zeitbefund/components/Zeiterfassung.jsx:930` |
| `zeitbefundRepository.durchfuehrungSetzen` | `ze-kasten-durchgefuehrt` | `src/modules/zeitbefund/components/Zeiterfassung.jsx:862` |
| `zeitbefundRepository.korrekturAlsGelesen` | `ze-abr-gesehen` | `src/modules/zeitbefund/components/Zeiterfassung.jsx:1413` |
| `zeitbefundRepository.korrigieren` | `ze-korrektur` | `src/modules/zeitbefund/components/Zeiterfassung.jsx:1145` |
| `zeitbefundRepository.qualifizierungZuruecknehmen` | `ze-ruecknahme` | `src/modules/zeitbefund/components/Zeiterfassung.jsx:930` |### 22 portes sans ancre dans l'app (aucun appel trouvé, nulle part dans src/)

| Porte | Module | Porte définie (fichier:ligne) |
|---|---|---|
| `auditMappeRepository.wiederherstellen` | data | `src/data/repositories/auditMappe.js:320` |
| `befundRepository.befundWiedereroeffnen` | statistik | `src/modules/statistik/befunde.js:234` |
| `befundRepository.befundZuruecknehmen` | statistik | `src/modules/statistik/befunde.js:168` |
| `dokumentAblage.speichern` | lib | `src/lib/dokument/ablage.js:563` |
| `dokumentationRepository.archivieren` | dokumentation | `src/modules/dokumentation/repository.js:1031` |
| `dokumentregisterRepository.ablegen` | datencenter | `src/modules/datencenter/registerRepository.js:221` |
| `dokumentregisterRepository.ficheZuruecknehmen` | datencenter | `src/modules/datencenter/registerRepository.js:268` |
| `dokumentregisterZeigerRepository.zeigerWiederOeffnen` | datencenter | `src/modules/datencenter/registerRepository.js:425` |
| `fahrgemeinschaftRepository.fahrerZurueck` | fahrgemeinschaft | `src/modules/fahrgemeinschaft/repository.js:478` |
| `fahrgemeinschaftenRepository.fahrerAusgefallen` | fahrgemeinschaft | `src/modules/fahrgemeinschaft/repository.js:1037` |
| `fahrgemeinschaftenRepository.fahrerZurueck` | fahrgemeinschaft | `src/modules/fahrgemeinschaft/repository.js:1074` |
| `fgVorschlagRepository.entfernen` | fahrgemeinschaft | `src/modules/fahrgemeinschaft/repository.js:688` |
| `kettenRepository.schrittWiederholen` | lib | `src/lib/ketten/repository.js:879` |
| `nichtkonformitaetenRepository.erklaerungAnfordern` | lib | `src/lib/audit/nichtkonformitaeten.js:716` |
| `nichtkonformitaetenRepository.erklaerungZurueckziehen` | lib | `src/lib/audit/nichtkonformitaeten.js:755` |
| `nichtkonformitaetenRepository.korrekturMelden` | lib | `src/lib/audit/nichtkonformitaeten.js:625` |
| `nichtkonformitaetenRepository.massnahmeZurueckziehen` | lib | `src/lib/audit/nichtkonformitaeten.js:596` |
| `nichtkonformitaetenRepository.wiedereroeffnen` | lib | `src/lib/audit/nichtkonformitaeten.js:822` |
| `todoRepository.aufgabeErinnerungenSenden` | todo | `src/modules/todo/repository.js:97` |
| `todoRepository.aufgabeErinnerungenZuruecknehmen` | todo | `src/modules/todo/repository.js:131` |
| `unterkunftVertragRepository.aendern` | unterkunft | `src/modules/unterkunft/repository.js:1228` |
| `unterkunftZahlungRepository.planen` | unterkunft | `src/modules/unterkunft/repository.js:1342` |### 135 portes à chaîne non résolue automatiquement (un appel réel existe, l'ancre précise reste à vérifier à la main)

| Porte | Module | Premier appel (fichier:ligne) | Autres appels |
|---|---|---|---|
| `anschlaegeRepository.lesungZuruecknehmen` | anschlaege | `src/modules/anschlaege/hooks.js:194` | `src/modules/anschlaege/hooks.js:194` |
| `anschlaegeRepository.loeschen` | anschlaege | `src/modules/anschlaege/hooks.js:149` | `src/modules/anschlaege/hooks.js:149` |
| `auditMappeRepository.befundSetzen` | data | `src/lib/demo/auditMappe.demodata.js:69` |  |
| `auditMappeRepository.gleisSetzen` | data | `src/lib/demo/auditMappe.demodata.js:78` | `src/lib/demo/auditMappe.demodata.js:83` |
| `auditMappeRepository.umfangSetzen` | data | `src/lib/demo/auditMappe.demodata.js:61` |  |
| `auditMappeRepository.zurueckziehen` | data | `src/lib/demo/auditMappe.demodata.js:55` |  |
| `baremRepository.wechseln` | einsatzsteuerung | `src/legacy/App.jsx:7624` | `src/legacy/App.jsx:11124` |
| `befundRepository.aufgabeVerknuepfen` | statistik | `src/modules/statistik/components/Wirtschaft.jsx:603` | `src/modules/statistik/components/Wirtschaft.jsx:603`, `src/modules/statistik/components/Wirtschaft.jsx:603` |
| `befundRepository.befundAbschliessen` | statistik | `src/modules/statistik/components/Wirtschaft.jsx:621` | `src/modules/statistik/components/Wirtschaft.jsx:621`, `src/modules/statistik/components/Wirtschaft.jsx:621` |
| `bestaetigungRepository.bloeckeVerschieben` | bestaetigung | `src/legacy/App.jsx:8410` |  |
| `bueroRepository.konditionEntfernen` | lohn | `src/modules/lohn/components/BueroTab.jsx:418` | `src/modules/lohn/components/BueroTab.jsx:418`, `src/modules/lohn/components/BueroTab.jsx:418` |
| `bueroRepository.wiederherstellen` | lohn | `src/modules/lohn/components/BueroTab.jsx:760` | `src/modules/lohn/components/BueroTab.jsx:760` |
| `chatRepository.abteilungPosteingang` | chat | `src/modules/chat/hooks.js:109` | `src/modules/chat/hooks.js:109`, `src/modules/chat/hooks.js:109` |
| `chatRepository.archivieren` | chat | `src/modules/chat/components/DispoPosteingang.jsx:82` | `src/modules/chat/components/DispoPosteingang.jsx:82` |
| `chatRepository.bloeckeVerschieben` | chat | `src/legacy/App.jsx:8398` |  |
| `chatRepository.lesungZuruecknehmen` | chat | `src/modules/chat/hooks.js:68` | `src/modules/chat/hooks.js:68` |
| `chatRepository.reaktivieren` | chat | `src/modules/chat/components/DispoPosteingang.jsx:89` | `src/modules/chat/components/DispoPosteingang.jsx:89`, `src/modules/chat/components/DispoPosteingang.jsx:89` |
| `dateienRepository.fotoLoeschen` | dateien | `src/modules/dateien/components/BaustellenPostfach.jsx:811` | `src/modules/dateien/components/BaustellenPostfach.jsx:811`, `src/modules/dateien/components/BaustellenPostfach.jsx:811` |
| `dateienRepository.fotoVerschieben` | dateien | `src/modules/dateien/components/BaustellenPostfach.jsx:886` | `src/modules/dateien/components/BaustellenPostfach.jsx:886`, `src/modules/dateien/components/BaustellenPostfach.jsx:886` |
| `dateienRepository.fotoWiederherstellen` | dateien | `src/modules/dateien/components/BaustellenPostfach.jsx:846` | `src/modules/dateien/components/BaustellenPostfach.jsx:846`, `src/modules/dateien/components/BaustellenPostfach.jsx:846` |
| `dateienRepository.statusSetzen` | dateien | `src/modules/anschlaege/repository.js:305` | `src/modules/datencenter/repository.js:286` |
| `datencenterRepository.einstellungenSpeichern` | datencenter | `src/modules/datencenter/hooks.js:178` | `src/modules/datencenter/hooks.js:179`, `src/modules/datencenter/hooks.js:178`, `src/modules/datencenter/hooks.js:179` |
| `distanzRepository.adresseGeaendert` | einsatzsteuerung | `src/modules/einsatzsteuerung/logic.js:2690` | `src/legacy/App.jsx:8621`, `src/legacy/App.jsx:18196` |
| `distanzRepository.entfernenWo` | einsatzsteuerung | `src/modules/einsatzsteuerung/saat.js:309` | `src/modules/einsatzsteuerung/saat.js:309` |
| `distanzRepository.setzen` | einsatzsteuerung | `src/modules/einsatzsteuerung/components/DistanzKorrektur.jsx:63` | `src/lib/demo/unterkunftPruefung.demodata.js:218`, `src/modules/einsatzsteuerung/components/DistanzKorrektur.jsx:63`, `src/modules/unterkunft/components/UnterkunftBereich.jsx:272` |
| `distanzRepository.setzenViele` | einsatzsteuerung | `src/modules/einsatzsteuerung/components/GeoLauf.jsx:192` | `src/modules/einsatzsteuerung/saat.js:297`, `src/modules/einsatzsteuerung/components/GeoLauf.jsx:192`, `src/modules/einsatzsteuerung/saat.js:297` |
| `dokumentAblage.entwurfAnlegen` | lib | `src/lib/demo/dokumente.demodata.js:69` | `src/lib/demo/dokumente.demodata.js:122`, `src/lib/demo/kontrolle.demodata.js:40` |
| `dokumentAblage.exportieren` | lib | `src/modules/phasec/PhaseCSchirme.jsx:674` | `src/modules/phasec/PhaseCSchirme.jsx:802` |
| `dokumentAblage.geteilt` | lib | `src/modules/phasec/PhaseCSchirme.jsx:595` |  |
| `dokumentAblage.rueckgabe` | lib | `src/modules/phasec/PhaseCSchirme.jsx:830` | `src/modules/phasec/PhaseCSchirme.jsx:972` |
| `dokumentAblage.versionAnlegen` | lib | `src/modules/phasec/PhaseCSchirme.jsx:831` | `src/modules/phasec/PhaseCSchirme.jsx:973` |
| `dokumentationRepository.archivMitBelegen` | dokumentation | `src/modules/dokumentation/components/DokumentationBereich.jsx:146` | `src/modules/dokumentation/components/DokumentationBereich.jsx:146`, `src/modules/dokumentation/components/DokumentationBereich.jsx:146` |
| `dokumentationRepository.monatArchivieren` | dokumentation | `src/modules/abschluss/repository.js:291` |  |
| `dokumentationRepository.postfachArchiv` | dokumentation | `src/modules/dokumentation/components/DokumentationBereich.jsx:453` | `src/modules/dokumentation/components/DokumentationBereich.jsx:453`, `src/modules/dokumentation/components/DokumentationBereich.jsx:453` |
| `dokumentationRepository.senden` | dokumentation | `src/modules/dokumentation/components/DokumentationBereich.jsx:188` | `src/modules/dokumentation/components/DokumentationBereich.jsx:188` |
| `dokumentkatalogRepository.katalogBeobachten` | datencenter | `src/modules/datencenter/nachweisPaketVorbereiten.js:120` | `src/modules/datencenter/nachweisPaketVorbereiten.js:120`, `src/modules/datencenter/nachweisPaketVorbereiten.js:120` |
| `dokumentregisterRepository.ablegenViele` | datencenter | `src/modules/datencenter/registerSaat.js:188` |  |
| `dokumentregisterZeigerRepository.zeigerSchliessen` | datencenter | `src/modules/datencenter/planAusfuehrung.js:58` |  |
| `dokumentregisterZeigerRepository.zeigerSetzen` | datencenter | `src/modules/datencenter/planAusfuehrung.js:62` | `src/modules/datencenter/vorschlagLauf.js:73` |
| `dokumentregisterZeigerRepository.zeigerSetzenViele` | datencenter | `src/modules/datencenter/registerSaat.js:195` |  |
| `dossierRepository.abgleichen` | smart | `src/modules/smart/hooks.js:86` | `src/modules/smart/hooks.js:86`, `src/lib/demo/smart.demodata.js:155`, `src/modules/smart/hooks.js:86` |
| `dossierRepository.anlegen` | smart | `src/modules/smart/hooks.js:85` | `src/lib/demo/smart.demodata.js:114`, `src/lib/demo/smart.demodata.js:124`, `src/lib/demo/smart.demodata.js:133` |
| `dossierRepository.aufschieben` | smart | `src/modules/smart/hooks.js:87` | `src/modules/smart/hooks.js:87`, `src/lib/demo/smart.demodata.js:127`, `src/modules/smart/hooks.js:87` |
| `dossierRepository.entscheiden` | smart | `src/modules/smart/hooks.js:88` | `src/lib/demo/smart.demodata.js:116`, `src/lib/demo/smart.demodata.js:135`, `src/modules/smart/hooks.js:88` |
| `dossierRepository.ketteVermerken` | smart | `src/modules/smart/hooks.js:92` | `src/modules/smart/hooks.js:92`, `src/modules/smart/hooks.js:92` |
| `dossierRepository.loesungBestaetigen` | smart | `src/modules/smart/hooks.js:89` | `src/modules/smart/hooks.js:89`, `src/modules/smart/hooks.js:89` |
| `dossierRepository.weitergeben` | smart | `src/modules/smart/hooks.js:91` | `src/modules/smart/hooks.js:91`, `src/lib/demo/smart.demodata.js:118`, `src/modules/smart/hooks.js:91` |
| `dossierRepository.wiederOeffnen` | smart | `src/modules/smart/hooks.js:90` | `src/modules/smart/hooks.js:90` |
| `durchfuehrungRepository.sakraMeldung` | durchfuehrung | `src/legacy/App.jsx:20650` |  |
| `faelleRepository.antworten` | einsatzsteuerung | `src/legacy/App.jsx:11433` |  |
| `faelleRepository.entfernenWo` | einsatzsteuerung | `src/modules/einsatzsteuerung/components/SaatPanel.jsx:296` | `src/modules/einsatzsteuerung/components/SaatPanel.jsx:296` |
| `fahrgemeinschaftRepository.aendern` | fahrgemeinschaft | `src/modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx:186` | `src/modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx:186` |
| `fahrgemeinschaftRepository.mitarbeiterEntfernt` | fahrgemeinschaft | `src/modules/verwaltung/repository.js:1127` |  |
| `fahrgemeinschaftenRepository.aktualitaetPruefen` | fahrgemeinschaft | `src/modules/fahrgemeinschaft/components/FgVorschlaege.jsx:62` | `src/modules/fahrgemeinschaft/components/FgVorschlaege.jsx:62`, `src/modules/fahrgemeinschaft/components/FgVorschlaege.jsx:62` |
| `fahrgemeinschaftenRepository.mitarbeiterEntfernt` | fahrgemeinschaft | `src/modules/verwaltung/repository.js:1131` |  |
| `fahrgemeinschaftenRepository.statusSetzen` | fahrgemeinschaft | `src/modules/fahrgemeinschaft/components/FgVorschlaege.jsx:486` | `src/modules/fahrgemeinschaft/components/FgVorschlaege.jsx:563`, `src/modules/fahrgemeinschaft/components/FgVorschlaege.jsx:592`, `src/modules/fahrgemeinschaft/components/FgVorschlaege.jsx:486` |
| `fahrgemeinschaftenRepository.stornoKaskade` | fahrgemeinschaft | `src/legacy/App.jsx:8820` |  |
| `kanalRepository.pinnen` | ln | `src/modules/ln/hooks.js:1197` | `src/modules/ln/components/SakraKanal.jsx:61`, `src/modules/ln/hooks.js:1197`, `src/modules/ln/hooks.js:1197` |
| `kettenRepository.freigeben` | lib | `src/modules/ketten/components/ErsatzKetteHost.jsx:108` |  |
| `kettenRepository.schrittAusfuehren` | lib | `src/modules/ketten/components/ErsatzKetteHost.jsx:109` |  |
| `kettenRepository.schrittZurueckziehen` | lib | `src/modules/ketten/components/ErsatzKetteHost.jsx:111` |  |
| `kettenRepository.starten` | lib | `src/modules/ketten/components/ErsatzKetteHost.jsx:107` |  |
| `kettenRepository.vorbereiten` | lib | `src/lib/demo/zwillingKette.demodata.js:53` | `src/modules/ketten/components/ErsatzKetteHost.jsx:99`, `src/modules/ketten/components/ErsatzKetteHost.jsx:105` |
| `koordinationRepository.berichtAnlageEntfernen` | koordination | `src/modules/koordination/hooks.js:106` | `src/modules/koordination/components/GfCockpit.jsx:851`, `src/modules/koordination/components/TeamleiterBereich.jsx:273`, `src/modules/koordination/hooks.js:106` |
| `koordinationRepository.berichtGelesen` | koordination | `src/modules/koordination/hooks.js:99` | `src/modules/koordination/hooks.js:99`, `src/modules/koordination/hooks.js:99` |
| `koordinationRepository.berichtStatusSetzen` | koordination | `src/modules/koordination/hooks.js:98` | `src/modules/koordination/components/GfCockpit.jsx:766`, `src/modules/koordination/components/TeamleiterBereich.jsx:233`, `src/modules/koordination/hooks.js:98` |
| `koordinationRepository.entscheidungAblehnen` | koordination | `src/modules/koordination/hooks.js:115` | `src/modules/koordination/hooks.js:115`, `src/modules/koordination/hooks.js:115` |
| `koordinationRepository.entscheidungAufschubZuruecknehmen` | koordination | `src/modules/koordination/hooks.js:116` | `src/modules/koordination/hooks.js:116`, `src/modules/koordination/hooks.js:116`, `src/modules/smart/dossierRepository.js:226` |
| `koordinationRepository.entscheidungSchliessen` | koordination | `src/modules/koordination/hooks.js:110` | `src/modules/koordination/hooks.js:110`, `src/modules/koordination/hooks.js:110`, `src/modules/smart/dossierRepository.js:179` |
| `koordinationRepository.entscheidungVertagen` | koordination | `src/modules/koordination/hooks.js:114` | `src/modules/koordination/hooks.js:114`, `src/modules/koordination/hooks.js:114`, `src/modules/smart/dossierRepository.js:158` |
| `koordinationRepository.entscheidungZuruecknehmen` | koordination | `src/modules/koordination/hooks.js:111` | `src/modules/koordination/hooks.js:111`, `src/modules/smart/dossierRepository.js:224` |
| `lehrenRepository.lehreSchreiben` | lib | `src/lib/demo/erfahrung.demodata.js:56` | `src/modules/erfahrung/components/ErfahrungAbschnitt.jsx:411` |
| `lnAnfrageRepository.erledigen` | ln | `src/modules/ln/hooks.js:691` | `src/modules/ln/hooks.js:733`, `src/modules/ln/hooks.js:691`, `src/modules/ln/hooks.js:733` |
| `lnDossierRepository.phaseSetzen` | ln | `src/modules/ln/components/LnDossier.jsx:180` | `src/legacy/App.jsx:14498` |
| `lnDossierRepository.phaseZuruecknehmen` | ln | `src/legacy/App.jsx:14499` |  |
| `lnManagementRepository.dateiWiederherstellen` | ln | `src/modules/ln/hooks.js:513` | `src/modules/ln/components/LnManagementView.jsx:1386`, `src/modules/ln/hooks.js:513`, `src/modules/ln/hooks.js:513` |
| `lnManagementRepository.tankbelegDateiLoeschen` | ln | `src/modules/ln/hooks.js:835` | `src/modules/ln/components/LnManagementView.jsx:1406`, `src/modules/ln/components/LnManagementView.jsx:1636`, `src/modules/ln/hooks.js:835` |
| `lnManagementRepository.tankbelegMehrfachZuordnen` | ln | `src/modules/ln/hooks.js:925` | `src/modules/ln/hooks.js:944`, `src/modules/ln/hooks.js:925`, `src/modules/ln/hooks.js:944` |
| `lnManagementRepository.tankbelegZuordnungFreigeben` | ln | `src/modules/ln/hooks.js:897` | `src/modules/ln/components/LnManagementView.jsx:1683`, `src/modules/ln/hooks.js:897`, `src/modules/ln/hooks.js:897` |
| `lnManagementRepository.tankbelegZuordnungVerwerfen` | ln | `src/modules/ln/hooks.js:912` | `src/modules/ln/components/LnManagementView.jsx:1685`, `src/modules/ln/hooks.js:912`, `src/modules/ln/hooks.js:912` |
| `lohnKlaerungRepository.verwerfenZuruecknehmen` | lohn | `src/modules/lohn/components/KlaerungTab.jsx:493` | `src/modules/lohn/components/KlaerungTab.jsx:493`, `src/modules/lohn/components/KlaerungTab.jsx:493` |
| `lohnRepository.konditionenZuruecknehmen` | lohn | `src/modules/lohn/components/KonditionenGueltigAb.jsx:124` | `src/modules/lohn/components/KonditionenGueltigAb.jsx:124`, `src/modules/lohn/components/KonditionenGueltigAb.jsx:124` |
| `lohnRepository.vmaRegelSetzen` | lohn | `src/modules/lohn/components/LohnBereich.jsx:1852` | `src/modules/lohn/components/LohnBereich.jsx:1852`, `src/modules/lohn/components/LohnBereich.jsx:1852` |
| `materialRepository.bewegungenLeeren` | material | `src/modules/material/hooks.js:77` | `src/modules/material/components/MaterialVerfolgung.jsx:495`, `src/modules/material/hooks.js:77`, `src/modules/material/hooks.js:77` |
| `materialRepository.verbrauchBuchen` | material | `src/modules/material/hooks.js:63` | `src/modules/material/hooks.js:63`, `src/modules/material/hooks.js:63` |
| `materialRepository.verbrauchZuruecknehmen` | material | `src/modules/material/hooks.js:65` | `src/modules/material/hooks.js:65`, `src/modules/material/hooks.js:65` |
| `materialRepository.verbrauchsartSetzen` | material | `src/modules/material/hooks.js:75` | `src/modules/material/hooks.js:75`, `src/modules/material/hooks.js:75` |
| `notationRepository.bewertungEinmalig` | notation | `src/modules/notation/hooks.js:50` | `src/modules/notation/hooks.js:50`, `src/modules/durchfuehrung/repository.js:403`, `src/modules/notation/hooks.js:50` |
| `notationRepository.bewertungZuruecknehmen` | notation | `src/modules/durchfuehrung/repository.js:118` |  |
| `notationRepository.ereignisEntscheiden` | notation | `src/modules/notation/hooks.js:60` | `src/modules/notation/components/StellungnahmeBereich.jsx:693`, `src/modules/notation/components/StellungnahmeBereich.jsx:806`, `src/modules/notation/hooks.js:60` |
| `notationRepository.puenktlichkeitBuchen` | notation | `src/modules/notation/hooks.js:51` | `src/modules/notation/hooks.js:51`, `src/modules/antraege/repository.js:1475`, `src/modules/antraege/repository.js:1560` |
| `notationRepository.puenktlichkeitStornieren` | notation | `src/modules/notation/hooks.js:55` | `src/modules/notation/hooks.js:55`, `src/modules/antraege/repository.js:1558`, `src/modules/notation/hooks.js:55` |
| `notationRepository.regelnSpeichern` | notation | `src/modules/notation/hooks.js:47` | `src/modules/notation/hooks.js:47` |
| `notationRepository.regelnZuruecksetzen` | notation | `src/modules/notation/hooks.js:48` | `src/modules/notation/components/StellungnahmeBereich.jsx:739`, `src/modules/notation/hooks.js:48`, `src/modules/notation/hooks.js:48` |
| `notationRepository.stellungnahmeLoeschen` | notation | `src/modules/notation/hooks.js:69` | `src/modules/notation/components/StellungnahmeBereich.jsx:769`, `src/modules/notation/hooks.js:69`, `src/modules/notation/hooks.js:69` |
| `notationRepository.stellungnahmeStatus` | notation | `src/modules/notation/hooks.js:64` | `src/modules/notation/components/StellungnahmeBereich.jsx:660`, `src/modules/notation/hooks.js:64`, `src/modules/notation/hooks.js:64` |
| `notificationsRepository.ablehnungGrundKorrigieren` | notifications | `src/modules/notifications/hooks.js:118` | `src/modules/notifications/components/NotificationBell.jsx:208`, `src/modules/notifications/hooks.js:118`, `src/modules/notifications/hooks.js:118` |
| `notificationsRepository.erinnern` | notifications | `src/modules/notifications/hooks.js:97` | `src/modules/notifications/hooks.js:97` |
| `notificationsRepository.letzteLesemarkierungZuruecknehmen` | notifications | `src/modules/notifications/hooks.js:113` | `src/modules/notifications/components/NotificationBell.jsx:221`, `src/modules/notifications/hooks.js:113`, `src/modules/notifications/hooks.js:113` |
| `notificationsRepository.markAlleGelesen` | notifications | `src/modules/notifications/hooks.js:90` | `src/modules/notifications/hooks.js:90`, `src/modules/notifications/hooks.js:90` |
| `notificationsRepository.zurueckziehen` | notifications | `src/modules/notifications/aufraeumen.js:114` | `src/modules/notifications/components/NotificationBell.jsx:189`, `src/legacy/App.jsx:8793`, `src/legacy/App.jsx:8842` |
| `notificationsRepository.zurueckziehenAlle` | notifications | `src/modules/chat/repository.js:689` | `src/modules/diagnose/components/DiagnoseView.jsx:190`, `src/modules/fahrgemeinschaft/repository.js:583`, `src/modules/material/components/MaterialWaechter.jsx:144` |
| `planungRepository.vormerkenWeek` | data | `src/legacy/App.jsx:2356` |  |
| `projekteRepository.varianteVerwerfen` | projekte | `src/modules/projekte/components/MachbarkeitPanel.jsx:402` | `src/modules/projekte/components/MachbarkeitPanel.jsx:402`, `src/modules/projekte/components/MachbarkeitPanel.jsx:402` |
| `rechnungRepository.ablehnen` | ln | `src/modules/ln/hooks.js:995` | `src/modules/ln/hooks.js:995` |
| `rechnungRepository.vorschlagWiederherstellen` | ln | `src/modules/ln/hooks.js:1004` | `src/modules/ln/hooks.js:1004`, `src/modules/ln/hooks.js:1004` |
| `rueckRepository.abwesenheitAbgleichen` | bestaetigung | `src/legacy/App.jsx:7556` |  |
| `rueckRepository.zuruecknehmen` | bestaetigung | `src/modules/bestaetigung/befehle.js:326` | `src/modules/bestaetigung/befehle.js:326` |
| `sonstigeAntraegeRepository.antragLoeschen` | antraege | `src/modules/antraege/hooks.js:45` | `src/modules/antraege/hooks.js:45`, `src/modules/antraege/hooks.js:45` |
| `sonstigeAntraegeRepository.antragWiederherstellen` | antraege | `src/modules/antraege/hooks.js:66` | `src/modules/antraege/components/SonstigeAntraegeBereich.jsx:322`, `src/modules/antraege/hooks.js:66`, `src/modules/antraege/hooks.js:66` |
| `sonstigeAntraegeRepository.genehmigungZuruecknehmen` | antraege | `src/modules/antraege/hooks.js:58` | `src/modules/antraege/components/SonstigeAntraegeBereich.jsx:118`, `src/modules/antraege/hooks.js:58`, `src/modules/antraege/hooks.js:58` |
| `sonstigeAntraegeRepository.tauschKollegeAntwortZuruecknehmen` | antraege | `src/modules/antraege/hooks.js:68` | `src/modules/antraege/components/SonstigeAntraegeBereich.jsx:150`, `src/modules/antraege/hooks.js:68`, `src/modules/antraege/hooks.js:68` |
| `unterkunftEntscheidungRepository.entscheidungZuruecknehmen` | unterkunft | `src/modules/unterkunft/components/UnterkunftEntscheidung.jsx:446` | `src/modules/unterkunft/components/UnterkunftEntscheidung.jsx:446` |
| `unterkunftEntscheidungRepository.kandidatEntfernen` | unterkunft | `src/modules/unterkunft/components/UnterkunftEntscheidung.jsx:412` | `src/modules/unterkunft/components/UnterkunftWaechter.jsx:168`, `src/modules/unterkunft/components/UnterkunftEntscheidung.jsx:408`, `src/modules/unterkunft/components/UnterkunftEntscheidung.jsx:412` |
| `unterkunftEntscheidungRepository.rueckblickSetzen` | unterkunft | `src/modules/unterkunft/components/UnterkunftEntscheidung.jsx:434` | `src/modules/unterkunft/components/UnterkunftEntscheidung.jsx:434`, `src/modules/unterkunft/components/UnterkunftEntscheidung.jsx:434` |
| `unterkunftEntscheidungRepository.schrittSetzen` | unterkunft | `src/modules/unterkunft/components/UnterkunftEntscheidung.jsx:422` | `src/modules/unterkunft/components/UnterkunftEntscheidung.jsx:422`, `src/modules/unterkunft/components/UnterkunftEntscheidung.jsx:422` |
| `unterkunftRepository.tagSetzen` | unterkunft | `src/legacy/App.jsx:10638` |  |
| `unterkunftZahlungRepository.klaerung` | unterkunft | `src/modules/unterkunft/components/UnterkunftVertraege.jsx:123` | `src/modules/unterkunft/components/UnterkunftVertraege.jsx:123`, `src/modules/unterkunft/components/UnterkunftVertraege.jsx:278`, `src/modules/unterkunft/components/UnterkunftVertraege.jsx:279` |
| `unterkunftZahlungRepository.planErzeugen` | unterkunft | `src/modules/unterkunft/components/UnterkunftVertraege.jsx:70` | `src/modules/unterkunft/components/UnterkunftVertraege.jsx:70`, `src/modules/unterkunft/components/UnterkunftVertraege.jsx:297`, `src/lib/demoWeltRest.js:149` |
| `unterkunftZuordnungRepository.aendern` | unterkunft | `src/modules/unterkunft/components/UnterkunftZuordnungen.jsx:61` | `src/modules/unterkunft/components/UnterkunftZuordnungen.jsx:61` |
| `verwaltungRepository.dokumentTypEndgueltigLoeschen` | verwaltung | `src/modules/verwaltung/hooks.js:66` | `src/modules/verwaltung/components/VerwaltungBereich.jsx:857`, `src/modules/verwaltung/hooks.js:66`, `src/modules/verwaltung/hooks.js:66` |
| `verwaltungRepository.dokumentTypWiederherstellen` | verwaltung | `src/modules/verwaltung/hooks.js:65` | `src/modules/verwaltung/components/VerwaltungBereich.jsx:848`, `src/modules/verwaltung/hooks.js:65`, `src/modules/verwaltung/hooks.js:65` |
| `verwaltungRepository.dokumentWiederherstellen` | verwaltung | `src/modules/verwaltung/hooks.js:94` | `src/modules/verwaltung/components/VerwaltungBereich.jsx:1324`, `src/modules/verwaltung/hooks.js:94`, `src/modules/verwaltung/hooks.js:94` |
| `verwaltungRepository.kostenWiederherstellen` | verwaltung | `src/modules/verwaltung/hooks.js:130` | `src/modules/verwaltung/components/VerwaltungBereich.jsx:2265`, `src/modules/verwaltung/hooks.js:130`, `src/modules/verwaltung/hooks.js:130` |
| `verwaltungRepository.psaArtikelLoeschen` | verwaltung | `src/modules/verwaltung/hooks.js:133` | `src/modules/verwaltung/components/VerwaltungBereich.jsx:2515`, `src/modules/verwaltung/hooks.js:133`, `src/modules/verwaltung/hooks.js:133` |
| `verwaltungRepository.psaArtikelWiederherstellen` | verwaltung | `src/modules/verwaltung/hooks.js:134` | `src/modules/verwaltung/components/VerwaltungBereich.jsx:2745`, `src/modules/verwaltung/hooks.js:134`, `src/modules/verwaltung/hooks.js:134` |
| `verwaltungRepository.psaBestellungWiederherstellen` | verwaltung | `src/modules/verwaltung/hooks.js:138` | `src/modules/verwaltung/components/VerwaltungBereich.jsx:2769`, `src/modules/verwaltung/hooks.js:138`, `src/modules/verwaltung/hooks.js:138` |
| `verwaltungRepository.schulungWiederherstellen` | verwaltung | `src/modules/verwaltung/hooks.js:116` | `src/modules/verwaltung/components/VerwaltungBereich.jsx:1556`, `src/modules/verwaltung/hooks.js:116`, `src/modules/verwaltung/hooks.js:116` |
| `verwaltungRepository.uebertragVerfallBuchen` | verwaltung | `src/modules/verwaltung/hooks.js:103` | `src/modules/verwaltung/components/VerwaltungBereich.jsx:1667`, `src/modules/verwaltung/hooks.js:103`, `src/modules/verwaltung/hooks.js:103` |
| `verwaltungRepository.urlaubStornieren` | verwaltung | `src/legacy/App.jsx:13102` |  |
| `verwaltungRepository.urlaubVorlageEntfernen` | verwaltung | `src/modules/verwaltung/hooks.js:102` | `src/modules/verwaltung/components/VerwaltungBereich.jsx:1769`, `src/modules/verwaltung/hooks.js:102`, `src/modules/verwaltung/hooks.js:102` |
| `woerterbuchRepository.ablehnen` | smart | `src/modules/smart/hooks.js:32` | `src/modules/smart/hooks.js:32` |
| `woerterbuchRepository.annehmen` | smart | `src/modules/smart/hooks.js:31` | `src/lib/demo/smart.demodata.js:187`, `src/modules/smart/hooks.js:31` |
| `woerterbuchRepository.vorschlagen` | smart | `src/modules/smart/hooks.js:30` | `src/lib/demo/smart.demodata.js:185`, `src/lib/demo/smart.demodata.js:188`, `src/modules/smart/hooks.js:30` |
| `zeitbefundRepository.abrechnungSetzen` | zeitbefund | `src/modules/zeitbefund/components/Zeiterfassung.jsx:396` | `src/modules/zeitbefund/components/Zeiterfassung.jsx:396`, `src/modules/zeitbefund/components/Zeiterfassung.jsx:396` |

## Ce que la coordination peut faire de chaque état

- **RÉSOLU** : la ligne est prête à entrer dans le générateur K4 (inheritance par porte) ou dans un gabarit `scripts/v10/lauf4/ecran/rezepte/<famille>.json` — l'ancre et sa preuve sont données, rien à rechercher de plus.
- **CHAÎNE NON RÉSOLUE** : le fichier et la ligne de l'appel réel raccourcissent la recherche à UNE lecture ciblée (le composant est identifié) plutôt qu'à un grep du dépôt entier. Je n'ai pas posé l'ancre faute d'être sûr à 100 % du bouton exact — la règle de la maison (« un gabarit faux est pire qu'un gabarit absent ») l'interdisait.
- **SANS ANCRE DANS L'APP** : ce ne sont pas des portes à chercher plus longtemps, mais des écrans à construire. La ligne (fichier:ligne de la définition de la porte) dit où la fonction attend son appelant.

## Ce qui n'a pas été touché

Aucun fichier de `scripts/v10/lauf4/ecran/rezepte/`, aucun Drehbuch, aucun fichier d'app : le traceur a seulement lu. Rien n'a été écrit hors de ce document et de son JSON.
