# Le traceur industrialisé sur les 171 portes sans ancre connue (ANCRES-ESSAIS-INTERDITS-K12.md)

12.10.2026. Réponse à la réattribution de la coordination (fenêtre « État du test ») après le renfort conversion du 04.12 : industrialiser le traceur « handler JSX → data-anker réel » sur les 171 portes de `ANCRES-ESSAIS-INTERDITS-K12.md`, au socle (toute la chaîne de modules, pas un seul jour). Le traceur reste en LECTURE : il ne pose rien dans l'app ni dans un Drehbuch, il PROUVE ou il dit « non prouvé ».

Base : `origin/v2-socle` à `0e7437f88`, branche `lauf4-k16v-video`. Le traceur et son journal de travail vivent dans mon scratchpad, hors dépôt ; seul ce document et le JSON qui l'accompagne (`ANCRES-TRACEUR-K12.json`) sont livrés.

## Les 27 « sans ancre dans l'app » — famille « écrans à construire » (décision de Wilfrid)

Vérifié à la main, élargi à tout `src/` : aucun écran n'appelle ces 27 portes. Ce ne sont pas des ancres à chercher plus longtemps ; la coordination les route comme la même famille que les 17 jamais câblés de l'après-test. Une ligne chacune, pour lire la décision d'un regard — le geste, le module, la porte qui l'attend.

| Porte | Module | Le geste voudrait… | Porte définie (fichier:ligne) |
|---|---|---|---|
| `auditMappeRepository.befundSetzen` | data | Enregistrer le constat (stand) d'un point d'audit sur une pièce de la Mappe (betra, sicherungsplan, kontrolle, matériel) | `src/data/repositories/auditMappe.js:229` |
| `auditMappeRepository.gleisSetzen` | data | Enregistrer la Gleissicherung d'une Baustelle dans la Mappe d'audit (plan attendu/posé, postes et habilitations) | `src/data/repositories/auditMappe.js:257` |
| `auditMappeRepository.umfangSetzen` | data | Fixer le périmètre d'une Mappe d'audit (les Baustellen, la période) | `src/data/repositories/auditMappe.js:192` |
| `auditMappeRepository.wiederherstellen` | data | Rétablir une Mappe d'audit retirée ; le motif du retrait reste au Verlauf | `src/data/repositories/auditMappe.js:320` |
| `auditMappeRepository.zurueckziehen` | data | Retirer une Mappe d'audit créée par erreur, avec motif | `src/data/repositories/auditMappe.js:300` |
| `befundRepository.befundWiedereroeffnen` | statistik | Rouvrir un Befund clos, motif obligatoire | `src/modules/statistik/befunde.js:234` |
| `befundRepository.befundZuruecknehmen` | statistik | Retirer un Befund posé à tort ; il reste marqué, jamais effacé | `src/modules/statistik/befunde.js:168` |
| `distanzRepository.entfernenWo` | einsatzsteuerung | Retirer en masse les distances correspondant à un filtre donné, motif obligatoire | `src/modules/einsatzsteuerung/repository.js:319` |
| `dokumentAblage.speichern` | lib | Mettre à jour un brouillon de fiche déjà composée (refuse un document figé/signé) | `src/lib/dokument/ablage.js:563` |
| `dokumentationRepository.archivieren` | dokumentation | Archiver une Dokumentation (dépose le PDF au Datencenter) | `src/modules/dokumentation/repository.js:1031` |
| `dokumentregisterRepository.ablegen` | datencenter | Déposer une fiche au registre de documents (rejoué = complète, ne recrée rien) | `src/modules/datencenter/registerRepository.js:221` |
| `dokumentregisterRepository.ficheZuruecknehmen` | datencenter | Retirer une fiche du registre, motif obligatoire | `src/modules/datencenter/registerRepository.js:268` |
| `dokumentregisterZeigerRepository.zeigerWiederOeffnen` | datencenter | Rouvrir un rattachement (Zeiger) clos, motif obligatoire | `src/modules/datencenter/registerRepository.js:425` |
| `fahrgemeinschaftRepository.fahrerZurueck` | fahrgemeinschaft | Annuler un constat « conducteur absent », le conducteur reprend sa place | `src/modules/fahrgemeinschaft/repository.js:478` |
| `fahrgemeinschaftenRepository.fahrerAusgefallen` | fahrgemeinschaft | Signaler un conducteur absent (variante du profil fahrgemeinschaft) | `src/modules/fahrgemeinschaft/repository.js:1037` |
| `fahrgemeinschaftenRepository.fahrerZurueck` | fahrgemeinschaft | Annuler le constat « conducteur absent » (variante du profil fahrgemeinschaft), notification incluse | `src/modules/fahrgemeinschaft/repository.js:1074` |
| `fgVorschlagRepository.entfernen` | fahrgemeinschaft | Retirer une proposition de covoiturage, motif obligatoire | `src/modules/fahrgemeinschaft/repository.js:688` |
| `kettenRepository.schrittWiederholen` | lib | Reprendre une étape de chaîne échouée ou bloquée, sans recréer le remplacement | `src/lib/ketten/repository.js:879` |
| `nichtkonformitaetenRepository.erklaerungAnfordern` | lib | Demander une explication à une personne sur une non-conformité | `src/lib/audit/nichtkonformitaeten.js:716` |
| `nichtkonformitaetenRepository.erklaerungZurueckziehen` | lib | Retirer une demande d'explication pas encore répondue, motif obligatoire | `src/lib/audit/nichtkonformitaeten.js:755` |
| `nichtkonformitaetenRepository.korrekturMelden` | lib | Déclarer qu'une correction a été faite (ne dit pas si elle a marché, ne ferme rien) | `src/lib/audit/nichtkonformitaeten.js:625` |
| `nichtkonformitaetenRepository.massnahmeZurueckziehen` | lib | Retirer une mesure corrective déclarée, motif obligatoire | `src/lib/audit/nichtkonformitaeten.js:596` |
| `nichtkonformitaetenRepository.wiedereroeffnen` | lib | Rouvrir une non-conformité clôturée, motif obligatoire | `src/lib/audit/nichtkonformitaeten.js:822` |
| `todoRepository.aufgabeErinnerungenSenden` | todo | Envoyer les rappels dus pour les tâches en retard | `src/modules/todo/repository.js:97` |
| `todoRepository.aufgabeErinnerungenZuruecknehmen` | todo | Retirer un rappel envoyé par erreur, motif obligatoire | `src/modules/todo/repository.js:131` |
| `unterkunftVertragRepository.aendern` | unterkunft | Modifier un contrat de logement existant (patch de champs) | `src/modules/unterkunft/repository.js:1228` |
| `unterkunftZahlungRepository.planen` | unterkunft | Planifier un paiement de logement pour un mois (anti-doublon par contrat+mois) | `src/modules/unterkunft/repository.js:1342` |

## Le compte, sur les 171

| État | Portes | Ce que ça veut dire |
|---|---|---|
| **RÉSOLU** | 17 | Ancre vérifiée en source, à la main, preuve `fichier:ligne` |
| **CHAÎNE NON RÉSOLUE** | 127 | Un appel réel de la porte existe (fichier:ligne donné) ; 18 déjà vérifiées à la main dans ce paquet (constat écrit — souvent « bouton réel, aucune ancre posée »), 109 restantes au même traitement |
| **SANS ANCRE DANS L'APP** | 27 | Aucun appel de cette porte nulle part dans `src/`, même élargi à tout l'arbre : famille « écrans à construire », routée ci-dessus |

Le fichier `ANCRES-TRACEUR-K12.json` porte les 171 entrées complètes. Les tableaux ci-dessous en sont la vue lisible.

## Ce que le traceur fait, et comment il a été tenu honnête

Pour chaque porte, le traceur part de `src/diagnose/gate-sweep.json` (repository, module, fichier, ligne de la définition), cherche l'appel réel de cette fonction dans le module (puis, à défaut, dans tout `src/`), remonte de gestionnaire en gestionnaire (`onClick={…}`, prop transmise `x={handler}`, clé d'objet `onX: handler`) jusqu'au premier `data-anker` ou `anker=` rencontré, et rend soit une ancre, soit la trace de ce qu'il a essayé.

**Trois fautes trouvées DANS LE TRACEUR LUI-MÊME en le vérifiant à la main, corrigées avant toute livraison :**

1. Un gestionnaire choisi par PROXIMITÉ DE TEXTE plutôt que par CONTENANCE RÉELLE : un appel vraiment en ligne (sans nom), proche d'un gestionnaire nommé plus haut mais SANS lien avec lui, se faisait attribuer l'ancre de ce gestionnaire étranger (`verwaltungRepository.dokumentWiederherstellen` aurait pris l'ancre de `dokumentPruefen`). Corrigé : un gestionnaire ne compte que si son appel tombe VRAIMENT entre ses accolades (comptées, pas devinées).
2. Un ternaire `condition ? null : gestionnaire` lu comme une transmission `clé: gestionnaire`, avec `null` pris pour le nom de la clé, puis `null` retracé comme un identifiant JSX (il l'est, partout) : `baremRepository.wechseln` se faisait attribuer une ancre sans rapport. Corrigé : les mots clés JS (`null`, `undefined`, `true`…) sont exclus.
3. Un verbe partagé par PLUSIEURS repositories (`aendern` : sept repositories, `freigeben` : cinq, `speichern` : trois — mesuré dans `gate-sweep.json`) : une recherche élargie à tout le module, faute de l'appel exact, empruntait le bouton d'un AUTRE repository portant le même verbe. Corrigé : un verbe partagé ne se cherche plus qu'au mot pour mot `repository.fonction(` ; seul un verbe UNIQUE à un seul repository peut passer par un alias de la maison (`vw.` pour `verwaltungRepository`, confirmé dans `src/modules/verwaltung/hooks.js`).

Chaque porte retenue « RÉSOLUE » a en plus été relue à la main, source ouverte, après ce nettoyage — pas seulement passée par l'outil. Le paquet 1 des « chaîne non résolue » (18 portes) est passé par la même lecture à la main : pour la plupart, le bouton réel existe mais ne porte aujourd'hui NI `data-anker` NI `data-testid` — ce n'est pas que le fil s'est perdu, c'est que rien n'a été posé sur ce bouton.

### 17 portes résolues, ancre vérifiée en source

| Porte | Ancre | Preuve (fichier:ligne) |
|---|---|---|
| `befundRepository.aufgabeVerknuepfen` | `wirtschaft.befund.aufgabe` | `src/modules/statistik/components/Wirtschaft.jsx:605` |
| `befundRepository.befundAbschliessen` | `wirtschaft.befund.abschliessen` | `src/modules/statistik/components/Wirtschaft.jsx:625` |
| `distanzRepository.adresseGeaendert` | `kasten-adresse` | `src/legacy/App.jsx:9768 (ankerName sur GeduldigesFeld, forwarded en data-anker, src/components/GeduldigesFeld.jsx:114)` |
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
| `zeitbefundRepository.qualifizierungZuruecknehmen` | `ze-ruecknahme` | `src/modules/zeitbefund/components/Zeiterfassung.jsx:930` |

## 127 portes à chaîne non résolue

18 vérifiées à la main dans ce paquet (constat écrit) ; 109 attendent leur tour, même méthode, par paquets de 20-30.

### Vérifiées (paquet 1)

| Porte | Module | Appel (fichier:ligne) | Constat |
|---|---|---|---|
| `anschlaegeRepository.lesungZuruecknehmen` | anschlaege | `src/modules/anschlaege/hooks.js:194` | bouton réel (↩), MaAnschlaege.jsx:136 et SchwarzesBrett.jsx:424 — aucune ancre posée |
| `anschlaegeRepository.loeschen` | anschlaege | `src/modules/anschlaege/hooks.js:149` | bouton réel (×), SchwarzesBrett.jsx:323 — aucune ancre posée |
| `baremRepository.wechseln` | einsatzsteuerung | `src/legacy/App.jsx:7624` | deux boutons réels (sélecteur de stratégie App.jsx:11101, et « Speichern » de BaremEditor.jsx:139) — ni l'un ni l'autre ne porte d'ancre |
| `bestaetigungRepository.bloeckeVerschieben` | bestaetigung | `src/legacy/App.jsx:8410` | effet secondaire de la duplication d'un jour du plan (⧉, ancre wochenplan.duplizieren) — pas un clic propre |
| `bueroRepository.konditionEntfernen` | lohn | `src/modules/lohn/components/BueroTab.jsx:418` | bouton réel, BueroTab.jsx:418 — aucune ancre posée |
| `bueroRepository.wiederherstellen` | lohn | `src/modules/lohn/components/BueroTab.jsx:760` | bouton réel (↩ Wiederherstellen), BueroTab.jsx:759-763 — aucune ancre posée |
| `chatRepository.abteilungPosteingang` | chat | `src/modules/chat/hooks.js:109` | hook de LECTURE (useQuery) — pas une action à bouton, hors champ pour une ancre d'action |
| `chatRepository.archivieren` | chat | `src/modules/chat/components/DispoPosteingang.jsx:82` | bouton réel (🗃 Archivieren), DispoPosteingang.jsx:156 — aucune ancre posée |
| `chatRepository.bloeckeVerschieben` | chat | `src/legacy/App.jsx:8398` | effet secondaire de la duplication d'un jour du plan (⧉, ancre wochenplan.duplizieren) — pas un clic propre |
| `chatRepository.lesungZuruecknehmen` | chat | `src/modules/chat/hooks.js:68` | bouton réel (↩ gelesen), MaChatSchichten.jsx:467 — aucune ancre posée |
| `chatRepository.reaktivieren` | chat | `src/modules/chat/components/DispoPosteingang.jsx:89` | bouton réel (↩ Wieder öffnen), DispoPosteingang.jsx:154 — aucune ancre posée |
| `dateienRepository.fotoLoeschen` | dateien | `src/modules/dateien/components/BaustellenPostfach.jsx:811` | bouton réel (🗑 entfernen), BaustellenPostfach.jsx:1327 — aucune ancre posée |
| `dateienRepository.fotoVerschieben` | dateien | `src/modules/dateien/components/BaustellenPostfach.jsx:886` | ancre dynamique data-testid="foto-verschieben-"+id (paramétrée par photo), BaustellenPostfach.jsx:1348 |
| `dateienRepository.fotoWiederherstellen` | dateien | `src/modules/dateien/components/BaustellenPostfach.jsx:846` | ancre dynamique data-testid="foto-zurueck-"+id (paramétrée par photo), BaustellenPostfach.jsx:1371 |
| `dateienRepository.statusSetzen` | dateien | `src/modules/anschlaege/repository.js:305` | chaîne longue (deux passe-plats, anschlaege/repository.js puis datencenter/repository.js) — non suivie jusqu'au bout dans ce paquet |
| `datencenterRepository.einstellungenSpeichern` | datencenter | `src/modules/datencenter/hooks.js:178` | boutons réels (tri du Datencenter), DatencenterView.jsx:470-476 — aucune ancre posée |
| `distanzRepository.setzen` | einsatzsteuerung | `src/modules/einsatzsteuerung/components/DistanzKorrektur.jsx:63` | bouton réel (Speichern), DistanzKorrektur.jsx:107 — aucune ancre posée |
| `distanzRepository.setzenViele` | einsatzsteuerung | `src/modules/einsatzsteuerung/components/GeoLauf.jsx:192` | bouton réel (Matrix füllen), GeoLauf.jsx:227 — aucune ancre posée |

### Restantes (prochains paquets)

| Porte | Module | Premier appel (fichier:ligne) |
|---|---|---|
| `dokumentAblage.entwurfAnlegen` | lib | `src/lib/demo/dokumente.demodata.js:69` |
| `dokumentAblage.exportieren` | lib | `src/modules/phasec/PhaseCSchirme.jsx:674` |
| `dokumentAblage.geteilt` | lib | `src/modules/phasec/PhaseCSchirme.jsx:595` |
| `dokumentAblage.rueckgabe` | lib | `src/modules/phasec/PhaseCSchirme.jsx:830` |
| `dokumentAblage.versionAnlegen` | lib | `src/modules/phasec/PhaseCSchirme.jsx:831` |
| `dokumentationRepository.archivMitBelegen` | dokumentation | `src/modules/dokumentation/components/DokumentationBereich.jsx:146` |
| `dokumentationRepository.monatArchivieren` | dokumentation | `src/modules/abschluss/repository.js:291` |
| `dokumentationRepository.postfachArchiv` | dokumentation | `src/modules/dokumentation/components/DokumentationBereich.jsx:453` |
| `dokumentationRepository.senden` | dokumentation | `src/modules/dokumentation/components/DokumentationBereich.jsx:188` |
| `dokumentkatalogRepository.katalogBeobachten` | datencenter | `src/modules/datencenter/nachweisPaketVorbereiten.js:120` |
| `dokumentregisterRepository.ablegenViele` | datencenter | `src/modules/datencenter/registerSaat.js:188` |
| `dokumentregisterZeigerRepository.zeigerSchliessen` | datencenter | `src/modules/datencenter/planAusfuehrung.js:58` |
| `dokumentregisterZeigerRepository.zeigerSetzen` | datencenter | `src/modules/datencenter/planAusfuehrung.js:62` |
| `dokumentregisterZeigerRepository.zeigerSetzenViele` | datencenter | `src/modules/datencenter/registerSaat.js:195` |
| `dossierRepository.abgleichen` | smart | `src/modules/smart/hooks.js:86` |
| `dossierRepository.anlegen` | smart | `src/modules/smart/hooks.js:85` |
| `dossierRepository.aufschieben` | smart | `src/modules/smart/hooks.js:87` |
| `dossierRepository.entscheiden` | smart | `src/modules/smart/hooks.js:88` |
| `dossierRepository.ketteVermerken` | smart | `src/modules/smart/hooks.js:92` |
| `dossierRepository.loesungBestaetigen` | smart | `src/modules/smart/hooks.js:89` |
| `dossierRepository.weitergeben` | smart | `src/modules/smart/hooks.js:91` |
| `dossierRepository.wiederOeffnen` | smart | `src/modules/smart/hooks.js:90` |
| `durchfuehrungRepository.sakraMeldung` | durchfuehrung | `src/legacy/App.jsx:20650` |
| `faelleRepository.antworten` | einsatzsteuerung | `src/legacy/App.jsx:11433` |
| `faelleRepository.entfernenWo` | einsatzsteuerung | `src/modules/einsatzsteuerung/components/SaatPanel.jsx:296` |
| `fahrgemeinschaftRepository.aendern` | fahrgemeinschaft | `src/modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx:186` |
| `fahrgemeinschaftRepository.mitarbeiterEntfernt` | fahrgemeinschaft | `src/modules/verwaltung/repository.js:1127` |
| `fahrgemeinschaftenRepository.aktualitaetPruefen` | fahrgemeinschaft | `src/modules/fahrgemeinschaft/components/FgVorschlaege.jsx:62` |
| `fahrgemeinschaftenRepository.mitarbeiterEntfernt` | fahrgemeinschaft | `src/modules/verwaltung/repository.js:1131` |
| `fahrgemeinschaftenRepository.statusSetzen` | fahrgemeinschaft | `src/modules/fahrgemeinschaft/components/FgVorschlaege.jsx:486` |
| `fahrgemeinschaftenRepository.stornoKaskade` | fahrgemeinschaft | `src/legacy/App.jsx:8820` |
| `kanalRepository.pinnen` | ln | `src/modules/ln/hooks.js:1197` |
| `kettenRepository.freigeben` | lib | `src/modules/ketten/components/ErsatzKetteHost.jsx:108` |
| `kettenRepository.schrittAusfuehren` | lib | `src/modules/ketten/components/ErsatzKetteHost.jsx:109` |
| `kettenRepository.schrittZurueckziehen` | lib | `src/modules/ketten/components/ErsatzKetteHost.jsx:111` |
| `kettenRepository.starten` | lib | `src/modules/ketten/components/ErsatzKetteHost.jsx:107` |
| `kettenRepository.vorbereiten` | lib | `src/lib/demo/zwillingKette.demodata.js:53` |
| `koordinationRepository.berichtAnlageEntfernen` | koordination | `src/modules/koordination/hooks.js:106` |
| `koordinationRepository.berichtGelesen` | koordination | `src/modules/koordination/hooks.js:99` |
| `koordinationRepository.berichtStatusSetzen` | koordination | `src/modules/koordination/hooks.js:98` |
| `koordinationRepository.entscheidungAblehnen` | koordination | `src/modules/koordination/hooks.js:115` |
| `koordinationRepository.entscheidungAufschubZuruecknehmen` | koordination | `src/modules/koordination/hooks.js:116` |
| `koordinationRepository.entscheidungSchliessen` | koordination | `src/modules/koordination/hooks.js:110` |
| `koordinationRepository.entscheidungVertagen` | koordination | `src/modules/koordination/hooks.js:114` |
| `koordinationRepository.entscheidungZuruecknehmen` | koordination | `src/modules/koordination/hooks.js:111` |
| `lehrenRepository.lehreSchreiben` | lib | `src/lib/demo/erfahrung.demodata.js:56` |
| `lnAnfrageRepository.erledigen` | ln | `src/modules/ln/hooks.js:691` |
| `lnDossierRepository.phaseSetzen` | ln | `src/modules/ln/components/LnDossier.jsx:180` |
| `lnDossierRepository.phaseZuruecknehmen` | ln | `src/legacy/App.jsx:14499` |
| `lnManagementRepository.dateiWiederherstellen` | ln | `src/modules/ln/hooks.js:513` |
| `lnManagementRepository.tankbelegDateiLoeschen` | ln | `src/modules/ln/hooks.js:835` |
| `lnManagementRepository.tankbelegMehrfachZuordnen` | ln | `src/modules/ln/hooks.js:925` |
| `lnManagementRepository.tankbelegZuordnungFreigeben` | ln | `src/modules/ln/hooks.js:897` |
| `lnManagementRepository.tankbelegZuordnungVerwerfen` | ln | `src/modules/ln/hooks.js:912` |
| `lohnKlaerungRepository.verwerfenZuruecknehmen` | lohn | `src/modules/lohn/components/KlaerungTab.jsx:493` |
| `lohnRepository.konditionenZuruecknehmen` | lohn | `src/modules/lohn/components/KonditionenGueltigAb.jsx:124` |
| `lohnRepository.vmaRegelSetzen` | lohn | `src/modules/lohn/components/LohnBereich.jsx:1852` |
| `materialRepository.bewegungenLeeren` | material | `src/modules/material/hooks.js:77` |
| `materialRepository.verbrauchBuchen` | material | `src/modules/material/hooks.js:63` |
| `materialRepository.verbrauchZuruecknehmen` | material | `src/modules/material/hooks.js:65` |
| `materialRepository.verbrauchsartSetzen` | material | `src/modules/material/hooks.js:75` |
| `notationRepository.bewertungEinmalig` | notation | `src/modules/notation/hooks.js:50` |
| `notationRepository.bewertungZuruecknehmen` | notation | `src/modules/durchfuehrung/repository.js:118` |
| `notationRepository.ereignisEntscheiden` | notation | `src/modules/notation/hooks.js:60` |
| `notationRepository.puenktlichkeitBuchen` | notation | `src/modules/notation/hooks.js:51` |
| `notationRepository.puenktlichkeitStornieren` | notation | `src/modules/notation/hooks.js:55` |
| `notationRepository.regelnSpeichern` | notation | `src/modules/notation/hooks.js:47` |
| `notationRepository.regelnZuruecksetzen` | notation | `src/modules/notation/hooks.js:48` |
| `notationRepository.stellungnahmeLoeschen` | notation | `src/modules/notation/hooks.js:69` |
| `notationRepository.stellungnahmeStatus` | notation | `src/modules/notation/hooks.js:64` |
| `notificationsRepository.ablehnungGrundKorrigieren` | notifications | `src/modules/notifications/hooks.js:118` |
| `notificationsRepository.erinnern` | notifications | `src/modules/notifications/hooks.js:97` |
| `notificationsRepository.letzteLesemarkierungZuruecknehmen` | notifications | `src/modules/notifications/hooks.js:113` |
| `notificationsRepository.markAlleGelesen` | notifications | `src/modules/notifications/hooks.js:90` |
| `notificationsRepository.zurueckziehen` | notifications | `src/modules/notifications/aufraeumen.js:114` |
| `notificationsRepository.zurueckziehenAlle` | notifications | `src/modules/chat/repository.js:689` |
| `planungRepository.vormerkenWeek` | data | `src/legacy/App.jsx:2356` |
| `projekteRepository.varianteVerwerfen` | projekte | `src/modules/projekte/components/MachbarkeitPanel.jsx:402` |
| `rechnungRepository.ablehnen` | ln | `src/modules/ln/hooks.js:995` |
| `rechnungRepository.vorschlagWiederherstellen` | ln | `src/modules/ln/hooks.js:1004` |
| `rueckRepository.abwesenheitAbgleichen` | bestaetigung | `src/legacy/App.jsx:7556` |
| `rueckRepository.zuruecknehmen` | bestaetigung | `src/modules/bestaetigung/befehle.js:326` |
| `sonstigeAntraegeRepository.antragLoeschen` | antraege | `src/modules/antraege/hooks.js:45` |
| `sonstigeAntraegeRepository.antragWiederherstellen` | antraege | `src/modules/antraege/hooks.js:66` |
| `sonstigeAntraegeRepository.genehmigungZuruecknehmen` | antraege | `src/modules/antraege/hooks.js:58` |
| `sonstigeAntraegeRepository.tauschKollegeAntwortZuruecknehmen` | antraege | `src/modules/antraege/hooks.js:68` |
| `unterkunftEntscheidungRepository.entscheidungZuruecknehmen` | unterkunft | `src/modules/unterkunft/components/UnterkunftEntscheidung.jsx:446` |
| `unterkunftEntscheidungRepository.kandidatEntfernen` | unterkunft | `src/modules/unterkunft/components/UnterkunftEntscheidung.jsx:412` |
| `unterkunftEntscheidungRepository.rueckblickSetzen` | unterkunft | `src/modules/unterkunft/components/UnterkunftEntscheidung.jsx:434` |
| `unterkunftEntscheidungRepository.schrittSetzen` | unterkunft | `src/modules/unterkunft/components/UnterkunftEntscheidung.jsx:422` |
| `unterkunftRepository.tagSetzen` | unterkunft | `src/legacy/App.jsx:10638` |
| `unterkunftZahlungRepository.klaerung` | unterkunft | `src/modules/unterkunft/components/UnterkunftVertraege.jsx:123` |
| `unterkunftZahlungRepository.planErzeugen` | unterkunft | `src/modules/unterkunft/components/UnterkunftVertraege.jsx:70` |
| `unterkunftZuordnungRepository.aendern` | unterkunft | `src/modules/unterkunft/components/UnterkunftZuordnungen.jsx:61` |
| `verwaltungRepository.dokumentTypEndgueltigLoeschen` | verwaltung | `src/modules/verwaltung/hooks.js:66` |
| `verwaltungRepository.dokumentTypWiederherstellen` | verwaltung | `src/modules/verwaltung/hooks.js:65` |
| `verwaltungRepository.dokumentWiederherstellen` | verwaltung | `src/modules/verwaltung/hooks.js:94` |
| `verwaltungRepository.kostenWiederherstellen` | verwaltung | `src/modules/verwaltung/hooks.js:130` |
| `verwaltungRepository.psaArtikelLoeschen` | verwaltung | `src/modules/verwaltung/hooks.js:133` |
| `verwaltungRepository.psaArtikelWiederherstellen` | verwaltung | `src/modules/verwaltung/hooks.js:134` |
| `verwaltungRepository.psaBestellungWiederherstellen` | verwaltung | `src/modules/verwaltung/hooks.js:138` |
| `verwaltungRepository.schulungWiederherstellen` | verwaltung | `src/modules/verwaltung/hooks.js:116` |
| `verwaltungRepository.uebertragVerfallBuchen` | verwaltung | `src/modules/verwaltung/hooks.js:103` |
| `verwaltungRepository.urlaubStornieren` | verwaltung | `src/legacy/App.jsx:13102` |
| `verwaltungRepository.urlaubVorlageEntfernen` | verwaltung | `src/modules/verwaltung/hooks.js:102` |
| `woerterbuchRepository.ablehnen` | smart | `src/modules/smart/hooks.js:32` |
| `woerterbuchRepository.annehmen` | smart | `src/modules/smart/hooks.js:31` |
| `woerterbuchRepository.vorschlagen` | smart | `src/modules/smart/hooks.js:30` |
| `zeitbefundRepository.abrechnungSetzen` | zeitbefund | `src/modules/zeitbefund/components/Zeiterfassung.jsx:396` |

## Ce que la coordination peut faire de chaque état

- **RÉSOLU** : la ligne est prête à entrer dans le générateur K4 (inheritance par porte) ou dans un gabarit `scripts/v10/lauf4/ecran/rezepte/<famille>.json` — l'ancre et sa preuve sont données, rien à rechercher de plus.
- **CHAÎNE NON RÉSOLUE, vérifiée (18)** : le constat dit précisément ce qui manque — le plus souvent un bouton réel sans la moindre ancre (`data-anker` ni `data-testid`), parfois un effet secondaire d'un autre geste déjà ancré (ex. `wochenplan.duplizieren`), parfois une ancre dynamique déjà posée (`data-testid="foto-verschieben-"+id`).
- **CHAÎNE NON RÉSOLUE, restante (109)** : le fichier et la ligne de l'appel réel raccourcissent la recherche à UNE lecture ciblée. Prochains paquets, même méthode.
- **SANS ANCRE DANS L'APP (27)** : routées par Wilfrid comme écrans à construire, pas comme ancres à chercher.

## Ce qui n'a pas été touché

Aucun fichier de `scripts/v10/lauf4/ecran/rezepte/`, aucun Drehbuch, aucun fichier d'app : le traceur a seulement lu. Rien n'a été écrit hors de ce document et de son JSON.
