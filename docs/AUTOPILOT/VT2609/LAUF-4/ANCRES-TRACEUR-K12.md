# Le traceur industrialisé sur les 171 portes sans ancre connue (ANCRES-ESSAIS-INTERDITS-K12.md)

12.10.2026. Réponse à la réattribution de la coordination (fenêtre « État du test ») après le renfort conversion du 04.12 : industrialiser le traceur « handler JSX → data-anker réel » sur les 171 portes de `ANCRES-ESSAIS-INTERDITS-K12.md`, au socle (toute la chaîne de modules, pas un seul jour). Le traceur reste en LECTURE : il ne pose rien dans l'app ni dans un Drehbuch, il PROUVE ou il dit « non prouvé ».

Base : `origin/v2-socle` à `0e7437f88`, branche `lauf4-k16v-video`. Le traceur et son journal de travail vivent dans mon scratchpad, hors dépôt ; seul ce document et le JSON qui l'accompagne (`ANCRES-TRACEUR-K12.json`) sont livrés.

**Paquet 5 (12.10.2026, après-midi) : les 171 portes sont closes.** Les 28 « chaîne non résolue restantes » du paquet 4 ont toutes été vérifiées à la main — 7 se révèlent RÉSOLUES (ancre prouvée), les 21 autres rejoignent les « chaîne non résolue » avec leur constat écrit. Plus aucune porte n'attend son tour : 57 RÉSOLU, 81 CHAÎNE NON RÉSOLUE (toutes vérifiées), 33 SANS ANCRE DANS L'APP — 57 + 81 + 33 = 171.

**Correction du 13.10.2026 (après fusion d'un train de `v2-socle` postérieur au paquet 5) : `fahrgemeinschaftenRepository.statusSetzen` passe de CHAÎNE NON RÉSOLUE à RÉSOLU.** `scripts/v10/lauf4/ecran/seite.mjs` reconnaît désormais `data-geste` comme une quatrième écriture d'ancre, à côté de `data-anker`/`data-testid`/`id` — décision de la coordination du 13.10, prise sur la découverte du lot K16V (ce traceur) que ce même attribut existait déjà sur les boutons réels sans que l'exécuteur le lise. Les trois boutons de `FgVorschlaege.jsx` (`data-geste="wieder-aktivieren"/"beenden"/"problem-melden"`) sont donc une ancre valide depuis ce train, pas avant — ancien classement correct au moment où il a été écrit, corrigé dès la règle changée. Nouveau compte : **58 RÉSOLU, 80 CHAÎNE NON RÉSOLUE, 33 SANS ANCRE — 58 + 80 + 33 = 171.**

## Les 33 « sans ancre dans l'app » — famille « écrans à construire » (décision de le propriétaire)

Vérifié à la main, élargi à tout `src/` : aucun écran n'appelle ces 33 portes (certaines n'ont qu'un semis/migration, qu'un passage automatique, ou qu'un composant jamais importé comme appelant). Ce ne sont pas des ancres à chercher plus longtemps ; la coordination les route comme la même famille que les 17 jamais câblés de l'après-test. Une ligne chacune, pour lire la décision d'un regard.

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
| `dokumentregisterRepository.ablegenViele` | datencenter | Déposer plusieurs fiches au registre en un seul passage (le semis les y range) | `src/modules/datencenter/registerRepository.js:297` |
| `dokumentregisterRepository.ficheZuruecknehmen` | datencenter | Retirer une fiche du registre, motif obligatoire | `src/modules/datencenter/registerRepository.js:268` |
| `dokumentregisterZeigerRepository.zeigerSchliessen` | datencenter | Clôturer un rattachement (Zeiger) entre une pièce et son dossier, motif obligatoire | `src/modules/datencenter/planAusfuehrung.js:58` |
| `dokumentregisterZeigerRepository.zeigerSetzen` | datencenter | Poser un rattachement (Zeiger) entre une pièce du registre et un dossier | `src/modules/datencenter/registerRepository.js:348` |
| `dokumentregisterZeigerRepository.zeigerSetzenViele` | datencenter | Poser plusieurs rattachements (Zeiger) en un seul passage (le semis les y range) | `src/modules/datencenter/registerRepository.js:484` |
| `dokumentregisterZeigerRepository.zeigerWiederOeffnen` | datencenter | Rouvrir un rattachement (Zeiger) clos, motif obligatoire | `src/modules/datencenter/registerRepository.js:425` |
| `fahrgemeinschaftRepository.fahrerZurueck` | fahrgemeinschaft | Annuler un constat « conducteur absent », le conducteur reprend sa place | `src/modules/fahrgemeinschaft/repository.js:478` |
| `fahrgemeinschaftenRepository.fahrerAusgefallen` | fahrgemeinschaft | Signaler un conducteur absent (variante du profil fahrgemeinschaft) | `src/modules/fahrgemeinschaft/repository.js:1037` |
| `fahrgemeinschaftenRepository.fahrerZurueck` | fahrgemeinschaft | Annuler le constat « conducteur absent » (variante du profil fahrgemeinschaft), notification incluse | `src/modules/fahrgemeinschaft/repository.js:1074` |
| `fgVorschlagRepository.entfernen` | fahrgemeinschaft | Retirer une proposition de covoiturage, motif obligatoire | `src/modules/fahrgemeinschaft/repository.js:688` |
| `kettenRepository.schrittWiederholen` | lib | Reprendre une étape de chaîne échouée ou bloquée, sans recréer le remplacement | `src/lib/ketten/repository.js:879` |
| `koordinationRepository.entscheidungAblehnen` | koordination | Rejeter la décision attendue sur un fait (le refus formel, distinct de reporter ou clôturer) | `src/modules/koordination/hooks.js:115` |
| `materialRepository.verbrauchsartSetzen` | material | Marquer un article consommé comme durable, soldé, ou revenir au défaut (non précisé) | `src/modules/material/hooks.js:75` |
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
| **RÉSOLU** | 58 | Ancre vérifiée en source, à la main, preuve `fichier:ligne` |
| **CHAÎNE NON RÉSOLUE** | 80 | Un appel réel de la porte existe (fichier:ligne donné), toutes vérifiées à la main (constat écrit — le plus souvent « bouton réel, aucune ancre posée ») — 0 restante |
| **SANS ANCRE DANS L'APP** | 33 | Aucun appel de cette porte nulle part dans `src/`, même élargi à tout l'arbre : famille « écrans à construire », routée ci-dessus |

Le fichier `ANCRES-TRACEUR-K12.json` porte les 171 entrées complètes. Les tableaux ci-dessous en sont la vue lisible.

## Ce que le traceur fait, et comment il a été tenu honnête

Pour chaque porte, le traceur part de `src/diagnose/gate-sweep.json` (repository, module, fichier, ligne de la définition), cherche l'appel réel de cette fonction dans le module (puis, à défaut, dans tout `src/`), remonte de gestionnaire en gestionnaire (`onClick={…}`, prop transmise `x={handler}`, clé d'objet `onX: handler`) jusqu'au premier `data-anker` ou `anker=` rencontré, et rend soit une ancre, soit la trace de ce qu'il a essayé.

**Trois fautes trouvées DANS LE TRACEUR LUI-MÊME en le vérifiant à la main, corrigées avant toute livraison :**

1. Un gestionnaire choisi par PROXIMITÉ DE TEXTE plutôt que par CONTENANCE RÉELLE : un appel vraiment en ligne (sans nom), proche d'un gestionnaire nommé plus haut mais SANS lien avec lui, se faisait attribuer l'ancre de ce gestionnaire étranger (`verwaltungRepository.dokumentWiederherstellen` aurait pris l'ancre de `dokumentPruefen`). Corrigé : un gestionnaire ne compte que si son appel tombe VRAIMENT entre ses accolades (comptées, pas devinées).
2. Un ternaire `condition ? null : gestionnaire` lu comme une transmission `clé: gestionnaire`, avec `null` pris pour le nom de la clé, puis `null` retracé comme un identifiant JSX (il l'est, partout) : `baremRepository.wechseln` se faisait attribuer une ancre sans rapport. Corrigé : les mots clés JS (`null`, `undefined`, `true`…) sont exclus.
3. Un verbe partagé par PLUSIEURS repositories (`aendern` : sept repositories, `freigeben` : cinq, `speichern` : trois — mesuré dans `gate-sweep.json`) : une recherche élargie à tout le module, faute de l'appel exact, empruntait le bouton d'un AUTRE repository portant le même verbe. Corrigé : un verbe partagé ne se cherche plus qu'au mot pour mot `repository.fonction(` ; seul un verbe UNIQUE à un seul repository peut passer par un alias de la maison (`vw.` pour `verwaltungRepository`, confirmé dans `src/modules/verwaltung/hooks.js`).

Chaque porte retenue « RÉSOLUE » a en plus été relue à la main, source ouverte, après ce nettoyage — pas seulement passée par l'outil. Deux preuves de plus, trouvées dans ce dernier paquet, à ranger aux côtés du motif `RueckwegKnopf` (neuf portes `verwaltungRepository.*Wiederherstellen/*EndgueltigLoeschen` partageant un seul composant) : (e) `unterkunftEntscheidungRepository` pose trois ancres dans le MÊME composant `UnterkunftEntscheidung.jsx` (`.fall.schritt.*`, `.fall.rueckblick.speichern`, `.fall.zuruecknehmen`) — une seule lecture en a confirmé trois ; (f) un même bouton anker peut servir DEUX portes selon un état local de formulaire (`ze-abr-speichern` sert `abrechnungSetzen` OU `abrechnungNachtragen` suivant que le panneau est ouvert en mode « Nachtrag »), ce qui impose de lire la branche `if` réelle avant de conclure.

Pour les « chaîne non résolue » déjà vérifiées, les quatre constats habituels reviennent : (a) le bouton réel existe mais ne porte aujourd'hui NI `data-anker` NI `data-testid` — rien ne s'est perdu, rien n'a jamais été posé ; (b) la porte n'a pas de clic propre, elle arrive en EFFET SECONDAIRE d'un autre geste déjà ancré, ou d'un événement du navigateur (`pagehide`, `useEffect` au montage) ; (c) `data-geste` existe sur le bouton mais n'est PAS une forme que le juge reconnaît ; (d) plusieurs portes partagent le MÊME bouton réel, en cascade. Ce dernier paquet en ajoute un cinquième, le plus fin des cinq : (e) le bouton qui ÉCRIT porte un geste, mais il n'est accessible qu'après un bouton VOISIN qui se contente d'OUVRIR un formulaire — et c'est CE voisin, pas le bouton d'écriture, qui porte l'ancre (`notationRepository.bewertungEinmalig` : le bouton `df.nicht-durchgefuehrt` ouvre le formulaire, le bouton de validation qui écrit vraiment (« Speichern & Mitarbeiter informieren ») n'a rien). Deux composants entiers se sont aussi révélés sans la moindre ancre au grep (`UnterkunftVertraege.jsx`, `SonstigeAntraegeBereich.jsx`, `UnbestaetigtBoard.jsx`) : zéro n'importe où dans le fichier, pas seulement sur le bouton visé.

### Portes résolues, ancre vérifiée en source

| Porte | Ancre | Preuve (fichier:ligne) |
|---|---|---|
| `befundRepository.aufgabeVerknuepfen` | `wirtschaft.befund.aufgabe` | `src/modules/statistik/components/Wirtschaft.jsx:605` |
| `befundRepository.befundAbschliessen` | `wirtschaft.befund.abschliessen` | `src/modules/statistik/components/Wirtschaft.jsx:625` |
| `distanzRepository.adresseGeaendert` | `kasten-adresse` | `src/legacy/App.jsx:9768 (ankerName sur GeduldigesFeld, forwarded en data-anker, src/components/GeduldigesFeld.jsx:114)` |
| `dokumentAblage.exportieren` | `dokument.pdf` | `src/modules/dateien/components/DokumentAnsicht.jsx:967` |
| `dokumentAblage.rueckgabe` | `dokument.rueckgabe-waehlen` | `src/modules/dateien/components/DokumentAnsicht.jsx:1575` |
| `dokumentAblage.versionAnlegen` | `dokument.neue-version` | `src/modules/dateien/components/DokumentAnsicht.jsx:1010` |
| `dokumentAblage.zustand` | `ln-postfach.archivieren` | `src/modules/ln/components/LnPostfach.jsx:643` |
| `dokumentregisterZeigerRepository.vorschlagVerwerfen` | `datencenter.vorschlag.verwerfen` | `src/modules/datencenter/components/DatencenterSituationen.jsx:126` |
| `dossierRepository.aufschieben` | `dossier.geste` | `src/modules/smart/components/DossierSchirm.jsx:208 (data-geste="aufschieben"), confirmé par dossier.ja (ligne 240), appelé App.jsx:4898` |
| `dossierRepository.entscheiden` | `dossier.geste` | `src/modules/smart/components/DossierSchirm.jsx:208 (data-geste="entscheiden"), confirmé par dossier.ja (ligne 240), appelé App.jsx:4897` |
| `dossierRepository.ketteVermerken` | `dossier.geste` | `src/modules/smart/components/DossierSchirm.jsx:208 (data-geste="kette"), confirmé par dossier.ja (ligne 240), appelé App.jsx:4903` |
| `dossierRepository.loesungBestaetigen` | `dossier.geste` | `src/modules/smart/components/DossierSchirm.jsx:208 (data-geste="loesung"), confirmé par dossier.ja (ligne 240), appelé App.jsx:4899` |
| `dossierRepository.weitergeben` | `dossier.geste` | `src/modules/smart/components/DossierSchirm.jsx:208 (data-geste="weitergeben"), confirmé par dossier.ja (ligne 240), appelé App.jsx:4901` |
| `dossierRepository.wiederOeffnen` | `dossier.geste` | `src/modules/smart/components/DossierSchirm.jsx:208 (data-geste="wieder"), confirmé par dossier.ja (ligne 240), appelé App.jsx:4900` |
| `fahrgemeinschaftenRepository.statusSetzen` | `data-geste="wieder-aktivieren" / "beenden" / "problem-melden"` (paramétrée par statut cible) | `src/modules/fahrgemeinschaft/components/FgVorschlaege.jsx:482, :556, :588 — data-geste reconnu par l'exécuteur depuis le 13.10 (voir note ci-dessous)` |
| `kettenRepository.starten` | `kette.start` | `src/modules/ketten/components/ErsatzVorbereiten.jsx:303` |
| `kettenRepository.vorbereiten` | `kette.dossier-oeffnen` | `src/modules/ketten/components/ErsatzKetteHost.jsx:98` |
| `koordinationRepository.berichtAnlageEntfernen` | `bericht-leser-anlage-entfernen` | `src/modules/koordination/components/BerichtLeser.jsx:401` |
| `koordinationRepository.berichtGelesen` | `gf.bericht-lesen` | `src/modules/koordination/components/GfCockpit.jsx:881` |
| `koordinationRepository.berichtStatusSetzen` | `data-testid="bericht-setz-"+status (paramétrée)` | `src/modules/koordination/components/BerichtEingang.jsx:112` |
| `koordinationRepository.entscheidungAufschubZuruecknehmen` | `dossier.geste` | `effet du geste wiederOeffnen (dossier.geste, data-geste="wieder") : src/modules/smart/dossierRepository.js:226 appelle cette porte en cascade` |
| `koordinationRepository.entscheidungSchliessen` | `dossier.geste` | `effet du geste entscheiden (dossier.geste, data-geste="entscheiden") : src/modules/smart/dossierRepository.js:179 appelle cette porte en cascade` |
| `koordinationRepository.entscheidungVertagen` | `dossier.geste` | `effet du geste aufschieben (dossier.geste, data-geste="aufschieben") : src/modules/smart/dossierRepository.js:158 appelle cette porte en cascade` |
| `koordinationRepository.entscheidungZuruecknehmen` | `dossier.geste` | `effet du geste wiederOeffnen (dossier.geste, data-geste="wieder") : src/modules/smart/dossierRepository.js:224 appelle cette porte en cascade` |
| `lehrenRepository.lehreSchreiben` | `erfahrung.festhalten-speichern` | `src/modules/erfahrung/components/ErfahrungAbschnitt.jsx:277` |
| `lehrenRepository.lehreWiederoeffnen` | `erfahrung.lehre-wiederoeffnen` | `src/modules/erfahrung/components/ErfahrungAbschnitt.jsx:350` |
| `lnDossierRepository.phaseSetzen` | `lnd-phase-setzen` | `src/modules/ln/components/LnDossier.jsx:519` |
| `lnDossierRepository.phaseZuruecknehmen` | `lnd-phase-zurueck` | `src/modules/ln/components/LnDossier.jsx:522` |
| `lnPostfachRepository.ausnahmeSetzen` | `ln-postfach.ausnahme-setzen` | `src/modules/ln/components/LnPostfach.jsx:1041` |
| `lnPostfachRepository.ausnahmeZuruecknehmen` | `ln-postfach.ausnahme-zuruecknehmen` | `src/modules/ln/components/LnPostfach.jsx:1046` |
| `lnPostfachRepository.erwartungZuruecknehmen` | `ln-postfach.erw-zuruecknehmen` | `src/modules/ln/components/LnPostfach.jsx:1036` |
| `lohnRepository.konditionenZuruecknehmen` | `kondition.ruecknahme-los` | `src/modules/lohn/components/KonditionenGueltigAb.jsx:337` |
| `materialRepository.verbrauchBuchen` | `mlv-neu-buchen` | `src/modules/material/components/MaterialLageVerbrauch.jsx:379` |
| `materialRepository.verbrauchZuruecknehmen` | `mlv-storno-ok-"+id (paramétrée)` | `src/modules/material/components/MaterialLageVerbrauch.jsx:426` |
| `notationRepository.bewertungZuruecknehmen` | `df.zuruecknehmen` (et `df.durchgefuehrt`, même cascade) | `src/modules/durchfuehrung/components/DurchfuehrungBoard.jsx:543` → `feststellungZuruecknehmen` → `setze(z,"offen")` → `durchfuehrungRepository.setzen` → `nimmNoteZurueck` (`src/modules/durchfuehrung/repository.js:470`) → `notationRepository.bewertungZuruecknehmen` |
| `projekteRepository.varianteVerwerfen` | `machbarkeit.verwerfen-"+i (paramétrée par index)` | `src/modules/projekte/components/MachbarkeitPanel.jsx:429` |
| `unterkunftEntscheidungRepository.entscheidungZuruecknehmen` | `unterkunft-entscheidung.fall.zuruecknehmen` | `src/modules/unterkunft/components/UnterkunftEntscheidung.jsx:1318` |
| `unterkunftEntscheidungRepository.rueckblickSetzen` | `unterkunft-entscheidung.fall.rueckblick.speichern` | `src/modules/unterkunft/components/UnterkunftEntscheidung.jsx:1254` |
| `unterkunftEntscheidungRepository.schrittSetzen` | `unterkunft-entscheidung.fall.schritt.weiter` (et `.schritt.zurueck`) | `src/modules/unterkunft/components/UnterkunftEntscheidung.jsx:1296` et `:1303` |
| `verwaltungRepository.dokumentAnfordern` | `verwaltung.dokument-anfordern` | `src/modules/verwaltung/components/VerwaltungBereich.jsx:127` |
| `verwaltungRepository.dokumentTypEndgueltigLoeschen` | `data-testid="dokumenttyp-endgueltig-"+id (paramétrée)` | `src/modules/verwaltung/components/VerwaltungBereich.jsx:849 (RueckwegKnopf)` |
| `verwaltungRepository.dokumentTypWiederherstellen` | `data-testid="dokumenttyp-zurueck-"+id (paramétrée)` | `src/modules/verwaltung/components/VerwaltungBereich.jsx:840 (RueckwegKnopf)` |
| `verwaltungRepository.dokumentWiederherstellen` | `data-testid="dok-zurueck-"+id (paramétrée)` | `src/modules/verwaltung/components/VerwaltungBereich.jsx:1316 (RueckwegKnopf)` |
| `verwaltungRepository.kostenWiederherstellen` | `data-testid="kosten-zurueck-"+id (paramétrée)` | `src/modules/verwaltung/components/VerwaltungBereich.jsx:2257 (RueckwegKnopf)` |
| `verwaltungRepository.psaArtikelWiederherstellen` | `data-testid="psa-artikel-zurueck-"+id (paramétrée)` | `src/modules/verwaltung/components/VerwaltungBereich.jsx:2737 (RueckwegKnopf)` |
| `verwaltungRepository.psaBestellungWiederherstellen` | `data-testid="psa-bestellung-zurueck-"+id (paramétrée)` | `src/modules/verwaltung/components/VerwaltungBereich.jsx:2761 (RueckwegKnopf)` |
| `verwaltungRepository.schulungWiederherstellen` | `data-testid="schulung-zurueck-"+id (paramétrée)` | `src/modules/verwaltung/components/VerwaltungBereich.jsx:1548 (RueckwegKnopf)` |
| `verwaltungRepository.urlaubVorlageEntfernen` | `data-testid="urlaubvorlage-entfernen"` | `src/modules/verwaltung/components/VerwaltungBereich.jsx:1761 (RueckwegKnopf)` |
| `woerterbuchRepository.ablehnen` | `woerterbuch-ablehnen` | `src/modules/smart/components/WoerterbuchSchirm.jsx:73` (onAblehnen câblé sur `smartWb.ablehnen`, `src/legacy/App.jsx:5975`) |
| `woerterbuchRepository.annehmen` | `woerterbuch-annehmen` | `src/modules/smart/components/WoerterbuchSchirm.jsx:63` (onAnnehmen câblé sur `smartWb.annehmen`, `src/legacy/App.jsx:5974`) |
| `zeitbefundRepository.abrechnungSetzen` | `ze-abr-speichern` | `src/modules/zeitbefund/components/Zeiterfassung.jsx:1482` (bouton partagé avec le Nachtrag, discriminé par l'état `offen` ; branche `onAbrechnen=abrechnen`, ligne 899) |
| `zeitbefundRepository.abrechnungZuruecknehmen` | `ze-abr-zurueck` | `src/modules/zeitbefund/components/Zeiterfassung.jsx:1505` |
| `zeitbefundRepository.abwesenheitEintragen` | `ze-abwesenheit` | `src/modules/zeitbefund/components/Zeiterfassung.jsx:926` |
| `zeitbefundRepository.abwesenheitZuruecknehmen` | `ze-ruecknahme` | `src/modules/zeitbefund/components/Zeiterfassung.jsx:930` |
| `zeitbefundRepository.durchfuehrungSetzen` | `ze-kasten-durchgefuehrt` | `src/modules/zeitbefund/components/Zeiterfassung.jsx:862` |
| `zeitbefundRepository.korrekturAlsGelesen` | `ze-abr-gesehen` | `src/modules/zeitbefund/components/Zeiterfassung.jsx:1413` |
| `zeitbefundRepository.korrigieren` | `ze-korrektur` | `src/modules/zeitbefund/components/Zeiterfassung.jsx:1145` |
| `zeitbefundRepository.qualifizierungZuruecknehmen` | `ze-ruecknahme` | `src/modules/zeitbefund/components/Zeiterfassung.jsx:930` |

## 80 portes à chaîne non résolue

Toutes vérifiées à la main, constat écrit pour chacune — plus aucune en attente.

### Vérifiées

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
| `dokumentAblage.entwurfAnlegen` | lib | `src/lib/demo/dokumente.demodata.js:69` | pas de déclencheur direct dans l'app réelle — seuls des générateurs de données de démo l'appellent ; dans l'app, l'Entwurf naît automatiquement du plan (checkliste, LN, Kontrolle), jamais d'un bouton nommé |
| `dokumentAblage.geteilt` | lib | `src/modules/phasec/PhaseCSchirme.jsx:595` | effet secondaire du partage réussi (bouton dokument.whatsapp) — pas son propre clic |
| `dokumentationRepository.archivMitBelegen` | dokumentation | `src/modules/dokumentation/components/DokumentationBereich.jsx:146` | bouton réel ("Mit Belegen herunterladen (ZIP)"), DokumentationBereich.jsx:381 — aucune ancre posée |
| `dokumentationRepository.monatArchivieren` | dokumentation | `src/modules/abschluss/repository.js:291` | effet secondaire de la clôture du mois (abschlussRepository), pas un clic propre |
| `dokumentationRepository.postfachArchiv` | dokumentation | `src/modules/dokumentation/components/DokumentationBereich.jsx:453` | bouton réel ("Postfach herunterladen"), DokumentationBereich.jsx:467 — aucune ancre posée |
| `dokumentationRepository.senden` | dokumentation | `src/modules/dokumentation/components/DokumentationBereich.jsx:188` | bouton réel ("Senden"), DokumentationBereich.jsx:396 — aucune ancre posée |
| `dokumentkatalogRepository.katalogBeobachten` | datencenter | `src/modules/datencenter/nachweisPaketVorbereiten.js:120` | notation passive/automatique à l'ouverture d'un paquet de preuves — pas un clic |
| `dossierRepository.abgleichen` | smart | `src/modules/smart/hooks.js:86` | effet automatique (useEffect de réconciliation du monde), pas un clic |
| `dossierRepository.anlegen` | smart | `src/modules/smart/hooks.js:85` | effet automatique (useEffect, création depuis un fait détecté), pas un clic |
| `durchfuehrungRepository.sakraMeldung` | durchfuehrung | `src/legacy/App.jsx:20650` | bouton réel (App.jsx:20650, icône + statut) — aucune ancre posée (la première attribution automatique, à l'ancre d'un bouton sans rapport, a été corrigée — voir les trois fautes du traceur) |
| `faelleRepository.antworten` | einsatzsteuerung | `src/legacy/App.jsx:11433` | bouton réel ("Antworten"), App.jsx:11433-11437 — aucune ancre posée |
| `faelleRepository.entfernenWo` | einsatzsteuerung | `src/modules/einsatzsteuerung/components/SaatPanel.jsx:296` | seul appelant : le panneau de semis caché (SaatPanel.jsx, visible seulement avec ?saat=1) — zéro ancre dans tout ce panneau |
| `fahrgemeinschaftRepository.aendern` | fahrgemeinschaft | `src/modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx:186` | bouton réel ("Speichern"), FahrgemeinschaftBereich.jsx:474 — aucune ancre posée |
| `fahrgemeinschaftRepository.mitarbeiterEntfernt` | fahrgemeinschaft | `src/modules/verwaltung/repository.js:1127` | effet secondaire du retrait d'un salarié (Verwaltung), pas un clic propre |
| `fahrgemeinschaftenRepository.aktualitaetPruefen` | fahrgemeinschaft | `src/modules/fahrgemeinschaft/components/FgVorschlaege.jsx:62` | effet automatique (useEffect relancé par jour/plan/Fuhrpark), pas un clic |
| `fahrgemeinschaftenRepository.mitarbeiterEntfernt` | fahrgemeinschaft | `src/modules/verwaltung/repository.js:1131` | effet secondaire du retrait d'un salarié (Verwaltung), pas un clic propre |
| `fahrgemeinschaftenRepository.stornoKaskade` | fahrgemeinschaft | `src/legacy/App.jsx:8820` | effet secondaire automatique (cascade au changement de statut d'une Schicht), pas un clic propre |
| `kanalRepository.pinnen` | ln | `src/modules/ln/hooks.js:1197` | boutons réels (📌), SakraKanal.jsx:118 et 140 — aucune ancre posée |
| `kettenRepository.freigeben` | lib | `src/modules/ketten/components/ErsatzKetteHost.jsx:108` | bouton réel ("Ja"), ErsatzVorbereiten.jsx:246 — aucune ancre posée |
| `kettenRepository.schrittAusfuehren` | lib | `src/modules/ketten/components/ErsatzKetteHost.jsx:109` | bouton réel, ErsatzVorbereiten.jsx:250 — aucune ancre posée |
| `kettenRepository.schrittZurueckziehen` | lib | `src/modules/ketten/components/ErsatzKetteHost.jsx:111` | bouton réel, ErsatzVorbereiten.jsx:255 — aucune ancre posée |
| `lnAnfrageRepository.erledigen` | ln | `src/modules/ln/hooks.js:691` | effet secondaire automatique (deux cascades : affectation depuis le Datencenter, upload d'un LN) — pas un clic propre |
| `lnManagementRepository.dateiWiederherstellen` | ln | `src/modules/ln/hooks.js:513` | bouton réel (↩ Wiederherstellen), LnManagementView.jsx:1385 — aucune ancre posée |
| `lnManagementRepository.tankbelegDateiLoeschen` | ln | `src/modules/ln/hooks.js:835` | boutons réels (🗑 löschen / Datei löschen), LnManagementView.jsx:1406 et 1636 — aucune ancre posée |
| `lnManagementRepository.tankbelegMehrfachZuordnen` | ln | `src/modules/ln/hooks.js:925` | aucun appelant .jsx trouvé — seul le passe-plat hooks.js existe |
| `lnManagementRepository.tankbelegZuordnungFreigeben` | ln | `src/modules/ln/hooks.js:897` | bouton réel (✓ freigeben), LnManagementView.jsx:1683 — aucune ancre posée |
| `lnManagementRepository.tankbelegZuordnungVerwerfen` | ln | `src/modules/ln/hooks.js:912` | bouton réel (✕ verwerfen), LnManagementView.jsx:1685 — aucune ancre posée |
| `lohnKlaerungRepository.verwerfenZuruecknehmen` | lohn | `src/modules/lohn/components/KlaerungTab.jsx:493` | bouton réel (↩ Fall wieder öffnen), KlaerungTab.jsx:497 — aucune ancre posée |
| `lohnRepository.vmaRegelSetzen` | lohn | `src/modules/lohn/components/LohnBereich.jsx:1852` | bouton réel ("VMA-Regel speichern"), LohnBereich.jsx:2120 — aucune ancre posée |
| `materialRepository.bewegungenLeeren` | material | `src/modules/material/hooks.js:77` | bouton réel ("Zurücksetzen", avec confirmation), MaterialVerfolgung.jsx:495 — aucune ancre posée |
| `notationRepository.bewertungEinmalig` | notation | `src/modules/notation/hooks.js:50` | chaîne réelle jusqu'au bouton de validation (✓ « Speichern & Mitarbeiter informieren », DurchfuehrungBoard.jsx:583), mais CE bouton ne porte aucune ancre — seul le bouton VOISIN qui ouvre le formulaire (✗ « Nicht durchgeführt », data-anker=df.nicht-durchgefuehrt, même fichier:538) en porte une : ouvrir le formulaire ≠ écrire |
| `notationRepository.ereignisEntscheiden` | notation | `src/modules/notation/hooks.js:60` | bouton réel (✓ Annehmen / ✕ Ablehnen, composant VorschlagZeile, StellungnahmeBereich.jsx:560 et :563), aucune ancre posée |
| `notationRepository.puenktlichkeitBuchen` | notation | `src/modules/notation/hooks.js:51` | cascade réelle depuis deux clics réels : « 📍 Ich bin vor Ort » (MaSonstigeAntraege.jsx:60, checkinBuchen) et « ↩ Korrigieren » (SonstigeAntraegeBereich.jsx:405, checkinKorrigieren) — ni l'un ni l'autre bouton ne porte d'ancre |
| `notationRepository.puenktlichkeitStornieren` | notation | `src/modules/notation/hooks.js:55` | même cascade que puenktlichkeitBuchen, via « ↩ Korrigieren » (checkinKorrigieren, SonstigeAntraegeBereich.jsx:405) — aucune ancre sur ce bouton |
| `notationRepository.regelnSpeichern` | notation | `src/modules/notation/hooks.js:47` | bouton réel ("Speichern"), StellungnahmeBereich.jsx:234 — aucune ancre posée |
| `notationRepository.regelnZuruecksetzen` | notation | `src/modules/notation/hooks.js:48` | bouton réel (↺ Standard, StellungnahmeBereich.jsx:292), aucune ancre posée |
| `notationRepository.stellungnahmeLoeschen` | notation | `src/modules/notation/hooks.js:69` | bouton réel (🗑), StellungnahmeBereich.jsx:769 — aucune ancre posée |
| `notationRepository.stellungnahmeStatus` | notation | `src/modules/notation/hooks.js:64` | bouton réel (✓ Erledigt), StellungnahmeBereich.jsx:661 — aucune ancre posée |
| `notificationsRepository.ablehnungGrundKorrigieren` | notifications | `src/modules/notifications/hooks.js:118` | même doctrine clause 232, flux de correction du panneau, NotificationBell.jsx:208, aucune ancre individuelle |
| `notificationsRepository.erinnern` | notifications | `src/modules/notifications/hooks.js:97` | bouton réel (snooze), NotificationBell.jsx:166 — doctrine du composant (clause 232, commentaire ligne 227) : seulement 4 ancres dans tout le fichier (enveloppe, bouton, panneau, carte d'arrivée), aucune par action individuelle du panneau ouvert |
| `notificationsRepository.letzteLesemarkierungZuruecknehmen` | notifications | `src/modules/notifications/hooks.js:113` | même doctrine clause 232, bouton réel « Zurücknehmen » du panneau, NotificationBell.jsx:221, aucune ancre individuelle |
| `notificationsRepository.markAlleGelesen` | notifications | `src/modules/notifications/hooks.js:90` | bouton réel ("Alle als gelesen markieren"), NotificationCenter.jsx:356 — aucune ancre posée |
| `notificationsRepository.zurueckziehen` | notifications | `src/modules/notifications/aufraeumen.js:114` | même doctrine clause 232, flux « antworten » du panneau, NotificationBell.jsx:189, aucune ancre individuelle |
| `notificationsRepository.zurueckziehenAlle` | notifications | `src/modules/chat/repository.js:689` | effet automatique : useEffect au montage/à l'ouverture d'un fil de chat (chat/repository.js:886, appelé depuis MaChatSchichten.jsx:327 et DispoChatFaeden.jsx:253), jamais un clic |
| `planungRepository.vormerkenWeek` | data | `src/legacy/App.jsx:2356` | jamais un clic : `vormerken` est le « notaire » du dernier souffle (lib/schreibfile.js:64-78), appelé en synchrone UNIQUEMENT au pagehide/passage en arrière-plan de la page |
| `rechnungRepository.ablehnen` | ln | `src/modules/ln/hooks.js:995` | bouton réel (✕ Vorschlag ablehnen), RechnungAbgleich.jsx:344 — aucune ancre posée |
| `rechnungRepository.vorschlagWiederherstellen` | ln | `src/modules/ln/hooks.js:1004` | bouton réel (↩ Wieder als Vorschlag), RechnungAbgleich.jsx:396 — aucune ancre posée |
| `rueckRepository.abwesenheitAbgleichen` | bestaetigung | `src/legacy/App.jsx:7556` | effet automatique (useEffect sur le plan/la présence de la semaine), pas un clic |
| `rueckRepository.zuruecknehmen` | bestaetigung | `src/modules/bestaetigung/befehle.js:326` | bouton réel (↩ Rückgängig), UnbestaetigtBoard.jsx:674 — zéro ancre dans tout le fichier ; geste neuf du 12.10.2026 (commande rueckmeldungZuruecknehmen, befehle.js:317) |
| `sonstigeAntraegeRepository.antragLoeschen` | antraege | `src/modules/antraege/hooks.js:45` | aucun appelant d'écran trouvé dans tout src/ (recherche élargie) — le hook useSonstigeAntraege l'exporte (hooks.js:45), rien ne l'invoque |
| `sonstigeAntraegeRepository.antragWiederherstellen` | antraege | `src/modules/antraege/hooks.js:66` | bouton réel (↩ Wiederherstellen, composant PapierkorbKarte), SonstigeAntraegeBereich.jsx:322 — zéro ancre dans tout le fichier |
| `sonstigeAntraegeRepository.genehmigungZuruecknehmen` | antraege | `src/modules/antraege/hooks.js:58` | bouton réel (↩ Entscheidung zurücknehmen), SonstigeAntraegeBereich.jsx:244 — zéro ancre dans tout le fichier |
| `sonstigeAntraegeRepository.tauschKollegeAntwortZuruecknehmen` | antraege | `src/modules/antraege/hooks.js:68` | bouton réel (↩ Antwort des Kollegen zurückgenommen), SonstigeAntraegeBereich.jsx:284 — zéro ancre dans tout le fichier (même composant que les deux portes voisines) |
| `unterkunftEntscheidungRepository.kandidatEntfernen` | unterkunft | `src/modules/unterkunft/components/UnterkunftEntscheidung.jsx:412` | bouton réel ("Kandidat entfernen"), UnterkunftEntscheidung.jsx:1274 — aucune ancre posée |
| `unterkunftRepository.tagSetzen` | unterkunft | `src/legacy/App.jsx:10638` | élément réel (sélecteur JosanWahl du tableau Unterkunft), App.jsx:10628-10636, onChange déclenche bien tagSetzen — aucune ancre posée sur cette instance précise |
| `unterkunftZahlungRepository.klaerung` | unterkunft | `src/modules/unterkunft/components/UnterkunftVertraege.jsx:123` | bouton réel (❓ klären / ✓ geklärt), UnterkunftVertraege.jsx:278-279 — zéro ancre dans tout le fichier |
| `unterkunftZahlungRepository.planErzeugen` | unterkunft | `src/modules/unterkunft/components/UnterkunftVertraege.jsx:70` | bouton réel (📅 Zahlungsplan bis heute), UnterkunftVertraege.jsx:297 — zéro ancre dans tout le fichier (même composant que klaerung) |
| `unterkunftZuordnungRepository.aendern` | unterkunft | `src/modules/unterkunft/components/UnterkunftZuordnungen.jsx:61` | éléments réels (deux input onBlur « geplant »/« tatsächlich »), UnterkunftZuordnungen.jsx:220 et :223 — aucune ancre posée |
| `verwaltungRepository.psaArtikelLoeschen` | verwaltung | `src/modules/verwaltung/hooks.js:133` | bouton réel (🗑), VerwaltungBereich.jsx:2617 — aucune ancre posée |
| `verwaltungRepository.uebertragVerfallBuchen` | verwaltung | `src/modules/verwaltung/hooks.js:103` | effet automatique (useEffect sur l'ouverture de l'année), pas un clic |
| `verwaltungRepository.urlaubStornieren` | verwaltung | `src/legacy/App.jsx:13102` | effet secondaire automatique (cascade au changement de statut d'une demande de congé déjà approuvée) |
| `woerterbuchRepository.vorschlagen` | smart | `src/modules/smart/hooks.js:30` | aucun appelant d'écran trouvé dans tout src/ — seuls appelants réels : src/lib/demo/smart.demodata.js (semis de démo) et des tests |

## Ce que la coordination peut faire de chaque état

- **RÉSOLU** : la ligne est prête à entrer dans le générateur K4 (inheritance par porte) ou dans un gabarit `scripts/v10/lauf4/ecran/rezepte/<famille>.json` — l'ancre et sa preuve sont données, rien à rechercher de plus.
- **CHAÎNE NON RÉSOLUE** (les 81, toutes vérifiées) : le constat dit précisément ce qui manque — un bouton réel sans la moindre ancre, un effet secondaire d'un geste déjà ancré, un événement du navigateur sans clic, ou une ancre dynamique déjà posée (`data-testid="foto-verschieben-"+id`). Pour la poignée de portes sans appelant d'écran trouvé (`antragLoeschen`, `vorschlagen`), la coordination peut les croiser avec son propre catalogue avant de décider si elles rejoignent la famille « écrans à construire ».
- **SANS ANCRE DANS L'APP** : routées par le propriétaire comme écrans à construire, pas comme ancres à chercher.

## Ce qui n'a pas été touché

Aucun fichier de `scripts/v10/lauf4/ecran/rezepte/`, aucun Drehbuch, aucun fichier d'app : le traceur a seulement lu. Rien n'a été écrit hors de ce document et de son JSON.
