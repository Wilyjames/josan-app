# PLAN SMART 12.11 — « une autre dimension »

Porteur : M2 (campagne josan-app). Base lue : `origin/coord/train-ecrans-5` @bcf6e6d236 (train33a, au-dessus de la prod 33 @8ccb1e3112). Travail en lecture seule du code ; ce document ne change rien au code.

Ce qui fait foi :

- **Wortlaut 268** (`docs/ANFORDERUNGEN-WORTLAUT.md:5953`) : « L'APPLICATION ENTIÈRE EST ORIENTÉE « SMART » : ELLE MITDENKT AVEC L'USAGER. [...] elle prévoit, réfléchit, mitdenkt, propose des solutions de façon proactive, prévient, et assiste l'usager dans tous les domaines. [...] elle propose et prévient, l'humain décide, rien n'est inventé. »
- **Wortlaut 274** (`docs/ANFORDERUNGEN-WORTLAUT.md:6104`) : « LES VERSIONS 1 FONT FOI, LES VERSIONS 2 SONT REFUSÉES. »
- **Wortlaut 290** (`docs/ANFORDERUNGEN-WORTLAUT.md:6357`) : « LE CONCEPT SMART REVIENT À SES SEPT DIMENSIONS, ET C'EST LA VERSION 1 QUI FAIT FOI. [...] sa section « 3 bis » ajoute dix dimensions au soir du 30.09. Ce sont ces dix qui tombent. » Les sept : le jumeau numérique, les horizons, l'assistant qui parle, la mémoire d'expérience, le compas de chaque rôle, l'autopilote avec des freins, le bouclier de conformité à boucle fermée.
- **Concept V5** : `docs/KONZEPT-JOSAN-ASSISTENT-V5-SMART-2026-10-07-V2.md` (accepté, réponses du propriétaire au §15). Cité « V5 §x » ci-dessous.
- `docs/KONZEPT-SMART-MITDENKEN-2026-09-30.md` : version 1 seulement, la section « 3 bis » (dix dimensions) est abandonnée et n'est pas reprise ici.

Profils de l'app (`src/lib/roles.js:42`, `DROLE_LABEL`) : Administrator (`master`), Geschäftsführung (`chefin`), Teamleiter, Einsatzleitung, Statistiker, Kraftstoff, Fuhrpark, Verwaltung, Lohnbuchhaltung, Materialwirtschaft, LN-Management (`lnb`), Projektmanager, Unterkunft, Fahrgemeinschaft, Qualitätsmanagement (`qm`) — quinze profils de bureau — plus le Mitarbeiter (coque à part). Seize en tout, comme le V5 §5.

Vocabulaire : « AUS » = un interrupteur serveur `read_from["…"]` à « aus » par défaut, sur le modèle existant (`src/lib/roles.js:966`, `rollenSchalterAn`, fiches `docs/schalter/*.md`). **Constat de départ : sur les 77 fiches de `docs/schalter/`, aucune ne concerne SMART.** Toute la couche SMART en prod est donc toujours allumée, sans repli serveur ; le seul repli est local à l'appareil (`ma.heute=alt`, `src/modules/ma-design/heuteSchalter.js:1-5`).

---

## 1. ÉTAT DES LIEUX

### 1.0 Couche transversale V5 (§2, §7, §8)

**FAIT**

- **Bouton Josan avec pastille** sur chaque écran du bureau : `src/legacy/App.jsx:6152-6156` (`josanZahlHier` puis `<JosanKnopf zahl={hier}>` et `<JosanTiroir>`). La pastille compte les phrases de la file pour CET écran (`src/lib/smart/tiroir.js:25-36`). Le tiroir reçoit le contexte de l'écran (`tiroirKontext`, `src/lib/smart/tiroir.js:38-46`) et le nom du poste (`assistentBeruf(drole)`). Pour les quinze profils de bureau.
- **Bande « Josan denkt mit »** : `src/legacy/App.jsx:6140` (en bas de page, compacte et repliée — ordre du propriétaire « JOSAN NIE OBEN », Wortlaut 556, r363.8) ; au téléphone sur le Wochenplan dans la rangée des dépliants (`src/legacy/App.jsx:5214-5215`, `5725`). Calcul : `beifahrerFuer` (`src/lib/smart/beifahrer.js:177`), au plus trois phrases (`BEIFAHRER_MAX`, `beifahrer.js:35`).
- **Bande du Mitarbeiter** : `src/legacy/App.jsx:19573` (`beifahrerMitarbeiterBand`, `src/lib/smart/beifahrerMitarbeiter.js`).
- **Lage** = écran d'arrivée (V5 §15 réponse 1) : `src/lib/roles.js:650-672` (`startAnsicht`, commentaire « LA LAGE EST L'ÉCRAN ») ; `lage` est dans le socle commun (`src/lib/roles.js:191-197`). Montage `src/legacy/App.jsx:5683-5690`. L'écran : `src/modules/smart/components/Lage.jsx` — Kompass (`:298`), trois horizons (`:312`), dossiers (`:336`), sept dimensions (`:354`), bilan (`:361`), ordres (`:363`). Calcul : `lageFuer` (`src/lib/smart/lage.js:141-206`). Pour les quinze profils de bureau.
- **Lage du Mitarbeiter** dans Heute : `src/legacy/App.jsx:19961` (`LageMitarbeiter`, chargé à la demande `:225`), calcul `src/lib/smart/lageMitarbeiter.js`.
- **Groupe SMART au menu** : `src/legacy/App.jsx:3440` (Lage, Josan-Assistent, Entscheidungen).
- **Verbunden** : le calcul connaît huit objets — personne `src/lib/smart/verbunden.js:1202`, Baustelle `:1220`, Schicht `:1237`, LN `:1257`, Fahrzeug `:1267`, Monat `:1276`, Dossier `:1285`, Dokument `:1293`.
- **Dossier de décision** : page `DossierSchirm` (`src/legacy/App.jsx:252`, `5662`), liste `DossierListe` (`:5674`), calcul `src/lib/smart/dossier.js`, `src/lib/smart/dossierBestand.js` (lien chaîne ↔ fait : `ketteFuerFakt`, `dossierBestand.js:723`). Persistance serveur : `supabase/migrations/20261026230500_kvs_dossiers.sql`.
- **Herkunft** (« Warum ? ») : composant `src/modules/smart/components/Herkunft.jsx`, calcul `src/lib/smart/herkunft.js` ; monté au moins sur « Optimierbar » (`src/legacy/App.jsx:11527`) et « Plan / Ist » (`:11776`).
- **Catalogue « Was kann ich fragen »** : `KatalogSchirm` sur l'écran assistent (`src/legacy/App.jsx:6006`), table `src/lib/smart/katalog.js`.
- **Livre des ordres** : liste `AuftraegeListe` dans la Lage (`src/modules/smart/components/Lage.jsx:363-366`), données `src/lib/assistent/auftraege.js`.
- **Relais entre profils** (Staffelstab) : `src/lib/assistent/staffelstab.js`, utilisé par la cloche (`src/modules/notifications/components/NotificationBell.jsx`), le Planungsassistent et `AssistentFrage.jsx` ; porteur du droit dans `src/lib/assistent/faktenraum.js:1071-1158`.
- **Wörterbuch** : `WoerterbuchSchirm` (`src/legacy/App.jsx:225`), serveur `supabase/migrations/20261007050000_woerterbuch_der_maison_nur_administrator.sql`.

**MANQUE (par rapport au V5)**

- **Audit-Probe absent du groupe SMART** : V5 §15 réponse 2 dit « Lage, Josan-Assistent, Entscheidungen, Audit-Probe » ; le menu n'a que les trois premiers (`src/legacy/App.jsx:3436-3440`, le commentaire le laisse dans la QM-Übersicht).
- **Verbunden monté sur deux objets sur huit** : Schicht (`src/legacy/App.jsx:12248-12249`) et personne (`:19372`). Baustelle, LN, Fahrzeug, Monat, Dossier, Dokument sont calculés mais jamais montrés (V5 §2.4, §12 point 3).
- **Ordres permanents** (V5 §7.2 règle 6, §15 réponse 3 « oui, avec un oui à chaque fois ») : `src/lib/assistent/dauerauftraege.js` n'est utilisé que par `HeuteReiter.jsx` et `AssistentFrage.jsx` ; aucun moteur serveur ne prépare à l'heure dite.
- **Matin / soir pour chaque profil** (V5 §4.3 « lire le matin… rendre compte le soir ») : `src/lib/assistent/morgen.js` et `abend.js` ne sont lus que via `src/lib/assistent/heute.js:19-20`, lui-même seulement par `HeuteReiter.jsx` et `AssistentFrage.jsx` : la Lage du bureau ne dit pas « par quoi commencer ».
- **Mesure du §12** : aucun banc ne compte écrans avec bande, profils avec Lage complète, objets avec Verbunden, taux de silence.

**FAIBLE**

- **Livre des ordres sur l'appareil seulement** : clé `josan:assistent:auftraege` (`src/lib/assistent/auftraege.js:32`, lue `:85-88`) dans `geraeteSpeicher()` = `localStorage` (`src/modules/smart/speicher.js:3-10`). Changer de téléphone ou de poste = ordres perdus ; le relais ne peut pas montrer l'ordre chez l'autre profil (V5 §7.2 règle 5 « sans rien perdre »).
- **« Später » sur l'appareil seulement** : `src/lib/smart/aufschub.js:35` (`localStorage`). Un report fait au bureau ne vaut pas au téléphone.
- **La bande parle surtout Kompass** : `beifahrerFuer` part de `kompassFuerProfil` (`beifahrer.js:184`), ajoute l'Erfahrung sur les écrans de planification (`beifahrer.js:201-202`) et les phrases du plan sur le plan seulement (`beifahrer.js:197-200` env.). Vorschau, Kette, Radar, Zwilling n'y entrent que s'ils sont déjà une règle de la file (`src/lib/smart/dimensionen.js:91-111`). Et la bande se tait sur la Lage et les Entscheidungen (`beifahrer.js:76-88`).
- **Pastille absente pour le Mitarbeiter** : `<JosanKnopf rolltWeg zahl={null}>` (`src/legacy/App.jsx:20076`) — le bouton du MA ne compte rien, il ramène à Heute.
- **Aucun interrupteur SMART** (voir plus haut) : pas de AUS serveur pour la bande, la Lage, Verbunden, les ordres.

### 1.1 Dimension 1 — Zwilling (`src/lib/zwilling`)

**FAIT**
- Calcul : `machbarkeit()` `src/lib/zwilling/machbarkeit.js:328`, variantes `src/lib/zwilling/variante.js`.
- Écran : `MachbarkeitPanel` dans les Projekte (`src/modules/projekte/components/ProjekteBereich.jsx:781`, calcul `MachbarkeitPanel.jsx:192`) — profils qui ont `projekte` (Projektmanager, GF, Admin, Teamleiter selon `DISPO_ALLOW`).
- Planungsassistent : bulle Zwilling (`src/legacy/App.jsx:523`, `useZwillingBlase`), « le Zwilling ne s'arrête que sur Zwilling fertig ».
- Lage : compte « Varianten offen » (`src/lib/smart/lage.js:184`, source `lageQuellenAus` `:220`, montée `src/legacy/App.jsx:4594`, `5687`).
- Verbunden est le Zwilling « rendu navigable » (V5 §2.4) — voir 1.0.

**MANQUE**
- « Machbarkeit : diese Woche prüfen » depuis le Wochenplan (V5 §3 ligne 1).
- « Was wäre, wenn » depuis tout nombre (V5 §3, §9) : `Herkunft` ne propose pas de variante.
- Les Ketten ne simulent pas leurs étapes sur le Zwilling avant le oui (V5 §3 « ce qu'elle donne aux autres »).
- La Vorschau ne lit pas le Zwilling à une date future.

**FAIBLE**
- Visible dans deux écrans (Projekte, plan) ; DIMENSION_ZIELE ne mène qu'à `projekte` ou `plan` (`src/lib/smart/dimensionen.js:128-140`).
- Pas relié à l'Erfahrung : `machbarkeit.js` n'importe aucune leçon.

### 1.2 Dimension 2 — Vorschau / Horizonte (`src/lib/vorschauAblauf.js`)

**FAIT**
- Calcul des échéances de pièces : `ablaufVorschau` `src/lib/vorschauAblauf.js:506`, horizon réglable 1-365 j (`:160-179`), gestes `VORSCHAU_AKTION` (`:199-223`), renouvellement `ERNEUERUNG` (`:146`), responsable fixe `VORSCHAU_VERANTWORTLICH = "verwaltung"` (`:155`).
- Vorschau étendue au Fuhrpark, Material, Lohn : `src/lib/vorschau/fuhrpark.js`, `material.js`, `lohn.js` ; règles `fahrzeug_tuev_laeuft_ab`, `fuehrerschein_laeuft_ab`, `material_rueckgabe_ueberfaellig`, `monat_nicht_abschliessbar` rattachées à la Vorschau (`src/lib/smart/dimensionen.js:98-101`) ; sources branchées `src/legacy/App.jsx:4427-4433`.
- Lage : trois horizons heute / Woche / Monat (`src/lib/smart/lage.js:38-48`, `82`, `150-153` ; écran `Lage.jsx:312`).
- Mitarbeiter : `vorschauFuerPerson` (`src/lib/smart/vorschauMitarbeiter.js`, importé `src/legacy/App.jsx:231`).

**MANQUE**
- Capacité par fonction / Bedarfsprognose (« Was fehlt uns in KW 44 ? », V5 §3 ligne 2) : aucun calcul.
- « Une échéance ouvre une Kette (renouvellement ou remplacement) » (V5 §3) : `ERNEUERUNG` décrit le geste, aucune chaîne ne démarre.
- Unterweisungen et contrats comme échéances (V5 §3) : non vus dans `vorschauAblauf.js`.

**FAIBLE**
- Les horizons de la Lage ne rangent que les tâches de la file (`lage.js:150-153`) : une échéance pas encore devenue règle n'y est pas.
- Responsable unique Verwaltung (`vorschauAblauf.js:155`) : le Fuhrpark, le Material, le Lohn reçoivent la phrase sans être le responsable nommé.

### 1.3 Dimension 3 — Assistent Josan (`src/modules/assistent`)

**FAIT**
- Écran assistent + catalogue (`src/legacy/App.jsx:6006`), tiroir sur chaque écran (`:6156`), onglet Heute du MA (`src/modules/assistent/components/HeuteReiter.jsx`).
- Grammaire, sens lu, ordres : `src/lib/assistent/grammatik.js`, `lesart.js`, `auftragAusSatz.js`, `auftragKatalog.js`, `auftragLauf.js` (exécution, utilisé par `PlanungsPanel.jsx`, `AuftragKarte.jsx`), retour arrière du plan `planZurueck.js` (`src/legacy/App.jsx`), mémoire `gedaechtnis.js`, veilles `veille.js` (`src/legacy/App.jsx:257`), relais `staffelstab.js`.
- Trois niveaux d'ordre zeigen / vorbereiten / ausführen, oui obligatoire sur les deux derniers (`src/lib/assistent/auftraege.js:38-46`).
- Appel IA serveur : `src/modules/assistent/ki.js:1-25` (posé le 27.10) appelle la fonction serveur `assistent-ki` après pseudonymisation (`src/lib/ki/pseudonym.js`) ; sans serveur ou sur 503 il rend `null` et l'assistant répond comme avant. **Tension avec V5 §15 réponse 4 (« aucun modèle », 07.10)** : à faire trancher par le propriétaire (chantier 13).

**MANQUE**
- Ordres permanents serveur (voir 1.0).
- Matin / soir pour les quinze profils de bureau (voir 1.0).

**FAIBLE**
- Livre des ordres local (voir 1.0).
- Le tiroir reçoit le contexte, mais la pastille ne compte que la file (`tiroir.js:25-36`) : les six autres dimensions ne font pas monter la pastille.

### 1.4 Dimension 4 — Erfahrung (`src/modules/erfahrung`)

**FAIT**
- Composant `ErfahrungAbschnitt` (`src/modules/erfahrung/components/ErfahrungAbschnitt.jsx:460`) monté dans trois métiers : Material (`src/modules/material/components/MaterialVorschlaege.jsx:199`), LN (`src/modules/ln/components/LnwTab.jsx:511`), Unterkunft (`src/modules/unterkunft/components/UnterkunftEntscheidung.jsx:666`).
- Leçons de la semaine pour la Lage et la bande : `useErfahrungLageQuellen` (`src/legacy/App.jsx:230`), phrases `src/lib/smart/erfahrungSaetze.js`, branchées dans la bande (`src/lib/smart/beifahrer.js:201-202`) et dans le compte de la Lage (`src/lib/smart/lage.js:185`).

**MANQUE**
- Section Erfahrung dans Verbunden (personne, Baustelle, client) (V5 §3 ligne 4).
- « Les Ketten ajoutent une étape si une leçon l'exige » (V5 §3) : aucune lecture de leçon dans `src/lib/ketten/*`.
- Le Prüfassistent ne cite pas les mois passés (V5 §7.5.6).
- Écriture des leçons par le Teamleiter et le QM depuis leur écran (V5 §5) : pas de point d'entrée hors des trois métiers ci-dessus.

**FAIBLE**
- Dans la bande, seulement sur cinq vues (`ERFAHRUNG_VIEWS` = plan, projekte, ln, unterkunft, material, `src/lib/smart/erfahrungSaetze.js:59`) ; rien sur la Verwaltung, le Lohn, le Fuhrpark, le QM.
- Le lien de la Lage mène à `projekte` ou `postfach` (`DIMENSION_ZIELE`, `src/lib/smart/dimensionen.js:128-140`), pas à l'écran Material / LN / Unterkunft où les leçons sont écrites.

### 1.5 Dimension 5 — Kompass (`src/lib/kompass.js`, la file unique)

**FAIT**
- `kompassFuerProfil` (`src/lib/kompass.js:388`), condition de clôture par règle (`ABSCHLUSS_BEDINGUNG` `:73`, textes de manque `:128-132`), report et refus avec empreinte du fait (`AUFSCHUB_ART` `:243`, `faktHatSichGeaendert` `:285`), poids par profil (`KOMPASS_SCHWERPUNKT` `:148`), Sakra-Mappe (`mappeKopf` `:511`, profils `:569`).
- Règles : la file unique `src/lib/entscheidungen.js` (`ALLE_REGEL_CODES`, `kompass.js:573`) ; le V5 en compte 29, la base en porte davantage depuis la Vorschau étendue (quatre règles neuves, `dimensionen.js:98-101`).
- Montré en tête de la Lage de chaque profil de bureau (`Lage.jsx:298`) et pour le MA via la Lage MA.
- Ligne du compas du Lohn (`src/legacy/App.jsx:2556`, `3074`).

**MANQUE**
- « Chaque étape d'une Kette nourrit le Kompass de son responsable » (V5 §3 ligne 6) : une seule règle est rattachée à la Kette (`fahrt_nach_planaenderung`, `dimensionen.js:109`).
- « Une tâche d'un autre profil se relaie » depuis la ligne du Kompass (V5 §3 ligne 5 et §7.3) : le relais existe dans l'assistant, pas en geste sur la ligne.

**FAIBLE**
- Report local à l'appareil (`aufschub.js:35`) — voir 1.0.
- Statistiker sans règle propre (V5 §5) : sa Lage n'a que les comptes, ce qui est attendu, mais aucun « anomalie de série » ne remonte.

### 1.6 Dimension 6 — Ketten / Autopilot avec freins (`src/lib/ketten`)

**FAIT**
- Moteur : `src/lib/ketten/kette.js`, persistance serveur `state:ketten` (`src/lib/ketten/repository.js:85`, `94`), push de livraison `supabase/migrations/20260925090000_push_kette_zustellung.sql`, `20260925090100_push_kette_die_uhr.sql`.
- Cinq chaînes écrites : absence `abwesenheit.js` + `planErsatz.js`, nouveau chantier `neuerAuftrag.js`, fin de chantier `baustellenende.js`, entrée d'une personne `aufnahme.js`, Audit-Probe `auditProbe.js`.
- Hôtes : remplacement `ErsatzKetteHost` (`src/legacy/App.jsx:681`, monté `:12230`) ; chaînes à tâches `AufgabenKetteBlock` (dans `src/modules/projekte/components/AkteAnsicht.jsx` et `src/modules/verwaltung/components/VerwaltungBereich.jsx`) ; pilotage `KetteSteuerung.jsx`.
- Signe sur le Kasten du plan : `ketteOffenFuer` (`src/legacy/App.jsx:6994`).
- Lage : compte des chaînes qui courent (`lage.js:166-170`, source `src/legacy/App.jsx:4590`, `4594`).

**MANQUE**
- Vue « Ketten » dans la Lage : « ce qui court, ce qui attend qui, depuis quand » (V5 §3 ligne 6) — seul un nombre est montré.
- Les étapes ne deviennent pas des tâches de la file du responsable (voir 1.5).
- « La boucle fermée mesure la chaîne ; l'Erfahrung lit ce qui a échoué » (V5 §3).
- Freins visibles : le oui et la Vorschau der Ausführung existent dans l'assistant (V5 §7.2 règle 1) ; une chaîne ne montre pas ses freins (garde, porte, personne) avant de courir.

**FAIBLE**
- Branche `origin/smart-ketten-hosts` (3 commits, 07.10) non fusionnée : à vérifier si son contenu est repris autrement (les hôtes à tâches existent en prod).

### 1.7 Dimension 7 — Compliance-Radar (`src/lib/audit/probe.js`)

**FAIT**
- Calcul : `auditProbe` (`src/lib/audit/probe.js:360`), points `PROBE_PUNKTE` (`:46`), manques `probeMaengel` (`:411`).
- Écran : dans l'Akte d'un chantier (`src/modules/projekte/components/AkteAnsicht.jsx:481`, `498`) et la QM-Übersicht (`src/legacy/App.jsx:3438-3439`, `DROLE_DESC.qm` `src/lib/roles.js:99`). Source Radar de la Verwaltung : `radarQuellenFuerSchale` (`src/legacy/App.jsx:431`).
- Règles rattachées au Radar : `nk_wirksamkeit_offen`, `nk_frist_ueberschritten`, `dokument_auffaelligkeit`, `bericht_kritisch` (`dimensionen.js:104-107`).
- Bilan « Was hat Josan verhindert ? » : `src/lib/smart/bilanz.js`, `bilanzWoche.js`, `BilanzWoche` dans la Lage (`src/legacy/App.jsx:5688`) pour `BILANZ_PROFILE`.

**MANQUE**
- Audit-Probe dans la Lage de GF, Teamleiter, QM, LN-Management, Projektmanager (V5 §3 ligne 7) et dans le groupe SMART (V5 §15 réponse 2).
- Score par chantier dans Verbunden (V5 §3).
- « Ses trous ouvrent des Ketten ; ses mesures nourrissent l'Erfahrung » (V5 §3).

**FAIBLE**
- Le compte Radar de la Lage vient des règles de la file (`lage.js:164-171`, `zahlAusFile`), pas du score de la dernière Audit-Probe : la Lage ne dit pas « 82 %, 4 Lücken ».
- Le résultat d'une probe n'est pas rangé côté serveur pour être relu ailleurs (calcul à la demande dans l'Akte).
- Lecture du bilan : `origin/m2/zero-smart-bilanz-lesen-1111` (2 commits, migration `20261111429930_smart_bilanz_lesen_recht.sql`, interrupteur `read_from[smart.bilanz_lesen_recht]` AUS) et `origin/m2/zero-smart-rolle-1111` (1 commit, bancs JWT) ne sont pas en prod.

### 1.8 Branches en cours (git log contre `origin/coord/train-ecrans-5`)

| Branche | Avance | Contenu | Lecture |
|---|---|---|---|
| `a/mod-smart-1111`, `a/rev-smart-1111` | 0 | — | déjà dans la base |
| `smart-v2`, `smart-plan-beifahrer` | 0 | — | déjà dans la base |
| `m2/zero-smart-bilanz-lesen-1111` | 2 | droit de lecture du bilan, AUS par défaut | à livrer (chantier 12) |
| `m2/zero-smart-rolle-1111` | 1 | bancs Bilanz / Wörterbuch gardés par le compte du JWT | à livrer (chantier 12) |
| `smart-vorschau`, `smart-ketten`, `smart-ketten-hosts`, `smart-lage-ma`, `smart-pruefassistent`, `smart-bilanz`, `smart-woerterbuch` | 1 à 3 | lots du 07.10 | les fichiers visés existent en prod (`src/lib/vorschau/*`, `src/lib/ketten/*`, `LageMitarbeiter.jsx`, `src/modules/lohn/pruefassistent.js`, `bilanz.js`, `woerterbuch.js`) : contenu repris par un autre chemin ; à confirmer fichier par fichier avant de les fermer, aucune ne se fusionne telle quelle |

---

## 2. PLAN « AUTRE DIMENSION » — 14 chantiers

Règle commune à tous (V5 §11, Wortlaut 268) : Josan propose et prévient, l'humain décide ; trois états (lu, vide, non lu), jamais un zéro inventé ; un oui avant toute écriture ; les menus ne perdent rien. Chaque chantier a son interrupteur serveur AUS (nouvelle fiche `docs/schalter/<nom>.md`) : AUS = comportement d'aujourd'hui, au bit près.

Propriétaires des fichiers : `src/legacy/App.jsx`, `src/styles.js`, `src/lib/roles.js` = A.chef-uniques ; `src/lib/**` = A.chef-lib ; `supabase/migrations` = A.mig/serveur ; `src/modules/**` = M1/M2 ; CSS et vitesse = M3. (Section 3 : tout est développé par M2, avec patchs et jetons.)

### CH1 — La bande parle les sept dimensions
- **But** : chaque écran reçoit une à trois phrases venant de N'IMPORTE quelle dimension (pas seulement la file), marquée de son nom, avec Warum / Erledigen / Später.
- **Dimensions** : toutes (Vorschau, Kette, Radar, Zwilling, Erfahrung, Kompass, Assistent).
- **Profils** : les seize.
- **Fichiers** : `src/lib/smart/beifahrer.js` (A.chef-lib), nouveau `src/lib/smart/bandQuellen.js` (A.chef-lib), `src/legacy/App.jsx:5216-5218`, `6152-6153` (A.chef-uniques, remplacement des options), `src/modules/smart/components/JosanBand.jsx` (M2).
- **AUS** : `smart.band_sieben`.
- **Fin** : sur un monde de banc, chaque dimension produit au moins une phrase sur au moins un écran, et la marque de la phrase = sa dimension ; AUS = sortie identique à aujourd'hui.
- **Banc** : `src/lib/smart/__tests__/band-sieben.test.js` — rouge aujourd'hui (Vorschau hors règle, Kette, Radar, Zwilling = 0 phrase), vert après.
- **Taille** : M. **Dépend de** : CH6 (score Radar), CH8 (Vorschau → Kette) pour les phrases les plus riches ; utile seul.

### CH2 — Pastille et bande du Mitarbeiter
- **But** : le bouton Josan du MA compte ce qui l'attend (signer, confirmer, pièce qui expire) au lieu de `zahl={null}`.
- **Dimensions** : Kompass, Vorschau, Assistent.
- **Profils** : Mitarbeiter.
- **Fichiers** : `src/legacy/App.jsx:20076` (A.chef-uniques), `src/lib/smart/beifahrerMitarbeiter.js` (A.chef-lib), `src/modules/smart/components/JosanKnopf.jsx` (M2).
- **AUS** : `smart.ma_pastille`.
- **Fin** : pastille = nombre de phrases de la bande MA, « nicht gelesen » sans chiffre si non lu.
- **Banc** : `src/modules/smart/__tests__/ma-pastille.test.jsx` (rouge : `zahl` nul).
- **Taille** : S. **Dépend de** : rien.

### CH3 — Livre des ordres et reports côté serveur
- **But** : l'Auftragsbuch et les « Später » vivent sur le compte, pas sur l'appareil ; rien ne se perd en changeant de poste.
- **Dimensions** : Assistent, Kompass.
- **Profils** : les seize.
- **Fichiers** : migration `state:smart-auftraege` + `state:smart-aufschub` par compte, RLS sur le JWT (A.mig) ; `src/lib/assistent/auftraege.js:32-88`, `src/lib/smart/aufschub.js:35` (A.chef-lib) ; `src/modules/smart/speicher.js`, nouveau `src/modules/smart/auftragRepository.js` (M2).
- **AUS** : `smart.auftragsbuch_server` (AUS = `localStorage` comme aujourd'hui).
- **Fin** : un ordre posé sur l'appareil A se lit sur l'appareil B du même compte, jamais sur un autre compte ; migration rejouable.
- **Banc** : `src/__tests__/smart-srv/auftragsbuch-pglite.test.js` (deux sessions, deux comptes).
- **Taille** : M. **Dépend de** : numéro de migration.

### CH4 — Le relais visible dans la Lage du profil compétent
- **But** : « Das darf ich nicht — soll ich die Verwaltung fragen ? » arrive dans la Lage du profil cible comme une ligne « wartet auf dich », et la réponse revient dans le fil du demandeur.
- **Dimensions** : Assistent, Kompass, Kette.
- **Profils** : les quinze de bureau (+ MA comme demandeur).
- **Fichiers** : `src/lib/assistent/staffelstab.js` (A.chef-lib), `src/lib/smart/lage.js` (A.chef-lib), `src/modules/smart/components/Lage.jsx` (M2), table de relais (A.mig).
- **AUS** : `smart.staffelstab_lage`.
- **Fin** : un relais demandé par un profil apparaît dans la Lage du profil cible et sa clôture se lit chez le demandeur.
- **Banc** : `src/__tests__/smart-srv/staffelstab-lage-pglite.test.js`.
- **Taille** : M. **Dépend de** : CH3.

### CH5 — Verbunden sur les huit objets
- **But** : Baustelle, LN, Fahrzeug, Monat, Dossier, Dokument ouvrent leur volet Verbunden, comme la personne et la Schicht.
- **Dimensions** : Zwilling (rendu navigable), Erfahrung, Radar, Kette.
- **Profils** : tous ceux qui voient ces objets (PM, TL, Einsatzleitung, LN-Management, Fuhrpark, Lohn, Verwaltung, GF, Admin, QM).
- **Fichiers** : `src/modules/projekte/components/AkteAnsicht.jsx`, `src/modules/ln/components/LnwTab.jsx`, écran Fuhrpark, `src/modules/lohn/components/LohnBereich.jsx`, `DossierSchirm.jsx`, écran Dokumente (M2) ; montage hôte si l'objet vit dans `src/legacy/App.jsx` (A.chef-uniques). Aucun calcul neuf : `src/lib/smart/verbunden.js:1202-1293` sert déjà.
- **AUS** : `smart.verbunden_alle`.
- **Fin** : `verbunden-montage` compte 8 objets montés sur 8 (aujourd'hui 2).
- **Banc** : `src/modules/smart/__tests__/verbunden-acht.test.jsx` (source : chaque écran rend `data-anker="verbunden"`).
- **Taille** : M. **Dépend de** : rien ; CH6 et CH10 l'enrichissent.

### CH6 — Le Radar devient une dimension vivante
- **But** : la dernière Audit-Probe d'un chantier est rangée côté serveur ; son score entre dans la Lage (GF, TL, QM, LN-Management, PM), dans Verbunden de la Baustelle, et l'Audit-Probe entre au groupe SMART.
- **Dimensions** : Radar, Kompass, Zwilling (Verbunden), Kette (ses trous).
- **Profils** : GF, TL, QM, LN-Management, PM, Admin.
- **Fichiers** : `src/lib/audit/probe.js` (A.chef-lib, lecture seule du calcul), `src/lib/smart/lage.js:164-171` (A.chef-lib), `src/legacy/App.jsx:3440` (A.chef-uniques), migration `state:audit-probe` (A.mig), `AkteAnsicht.jsx` (M2).
- **AUS** : `smart.radar_lage`.
- **Fin** : la Lage dit « Radar : <score> %, <n> Lücken » quand une probe existe, « nicht gemessen » sinon ; le menu SMART a 4 entrées.
- **Banc** : `src/lib/smart/__tests__/radar-lage.test.js` + `src/__tests__/smart-srv/audit-probe-ablage-pglite.test.js`.
- **Taille** : M. **Dépend de** : numéro de migration.

### CH7 — Les étapes des Ketten deviennent des tâches du Kompass
- **But** : chaque étape qui attend quelqu'un devient une ligne du Kompass de son responsable, avec la chaîne en lien, et la Lage montre une vue « Ketten : läuft / wartet auf dich / seit ».
- **Dimensions** : Kette, Kompass.
- **Profils** : Einsatzleitung, Verwaltung, Material, Unterkunft, LN-Management, PM, TL, QM.
- **Fichiers** : `src/lib/entscheidungen.js` (règle `kette_schritt_wartet`), `src/lib/smart/dimensionen.js:91-111`, `src/lib/ketten/kette.js` (A.chef-lib) ; `Lage.jsx` (M2).
- **AUS** : `smart.kette_kompass`.
- **Fin** : une chaîne de banc à trois étapes produit exactement une ligne Kompass chez le responsable de l'étape en cours, qui disparaît sur le fait de clôture.
- **Banc** : `src/lib/ketten/__tests__/kette-kompass.test.js`.
- **Taille** : M. **Dépend de** : rien.

### CH8 — Une échéance propose sa chaîne
- **But** : une pièce, un TÜV, un permis, un matériel dû qui expire propose « Renouvellement » ou « Ersatz » comme Kette, avec oui.
- **Dimensions** : Vorschau, Kette, Kompass.
- **Profils** : Verwaltung, Fuhrpark, Material, Einsatzleitung.
- **Fichiers** : `src/lib/vorschauAblauf.js:146` (`ERNEUERUNG`), `src/lib/vorschau/*.js`, nouveau `src/lib/ketten/erneuerung.js` (A.chef-lib) ; hôte `src/modules/ketten/components/AufgabenKetteBlock.jsx` (M2).
- **AUS** : `smart.vorschau_kette`.
- **Fin** : sur le banc, chaque échéance à J-30 avec Schicht touchée rend une proposition de chaîne ; rien ne démarre sans oui.
- **Banc** : `src/lib/ketten/__tests__/erneuerung.test.js`.
- **Taille** : M. **Dépend de** : CH7.

### CH9 — Zwilling depuis le plan et « Was wäre, wenn »
- **But** : « Diese Woche prüfen » au Wochenplan, « Was wäre, wenn » depuis la Herkunft d'un nombre, et une Kette simulée sur le Zwilling avant son oui.
- **Dimensions** : Zwilling, Vorschau, Kette, Assistent.
- **Profils** : Einsatzleitung, PM, GF, TL, Statistiker.
- **Fichiers** : `src/lib/zwilling/machbarkeit.js`, `variante.js`, `src/lib/smart/herkunft.js` (A.chef-lib) ; `src/modules/smart/components/Herkunft.jsx`, `src/modules/einsatzsteuerung/zwillingBlase.js` (M2) ; ligne de montage au plan (A.chef-uniques).
- **AUS** : `smart.zwilling_woche`.
- **Fin** : la machbarkeit d'une semaine du plan rend ses lignes ; une chaîne de remplacement montre « simulé : n conflits » avant le oui.
- **Banc** : `src/lib/zwilling/__tests__/woche-pruefen.test.js`.
- **Taille** : L. **Dépend de** : CH7.

### CH10 — L'Erfahrung reliée partout
- **But** : leçons dans Verbunden (personne, Baustelle, client), une étape ajoutée à la Kette quand une leçon l'exige, le Prüfassistent cite le mois passé, le TL et le QM écrivent une leçon depuis leur écran.
- **Dimensions** : Erfahrung, Kette, Zwilling (Verbunden), Radar (mesures → leçons).
- **Profils** : TL, QM, LN-Management, Lohn, Einsatzleitung, PM, Material, Unterkunft.
- **Fichiers** : `src/lib/smart/verbunden.js`, `src/lib/ketten/kette.js`, `src/lib/smart/erfahrungSaetze.js` (A.chef-lib) ; `src/modules/erfahrung/*`, `src/modules/lohn/pruefassistent.js` (M2).
- **AUS** : `smart.erfahrung_verbunden`.
- **Fin** : une leçon de banc liée à une Baustelle apparaît dans son Verbunden, dans la chaîne de fin de chantier comme étape, et dans la bande de planification.
- **Banc** : `src/modules/erfahrung/__tests__/erfahrung-verbunden.test.js`.
- **Taille** : M. **Dépend de** : CH5, CH7.

### CH11 — Le matin et le soir pour chaque profil
- **But** : la Lage de chaque profil de bureau commence par « Heute zuerst » (`morgenLage`) et propose le soir « Was heute erledigt ist, was offen bleibt » (`abendBericht`).
- **Dimensions** : Assistent, Kompass, Vorschau, Kette.
- **Profils** : les quinze de bureau (le MA l'a déjà par Heute).
- **Fichiers** : `src/lib/assistent/morgen.js`, `abend.js`, `heute.js` (A.chef-lib, lecture) ; `src/modules/smart/components/Lage.jsx` (M2) ; style de la tête (M3 si besoin).
- **AUS** : `smart.morgen_abend`.
- **Fin** : la Lage de chacun des quinze profils rend la ligne « Heute zuerst » (ou « nicht gelesen »).
- **Banc** : `src/modules/smart/__tests__/lage-morgen-15.test.jsx`.
- **Taille** : S. **Dépend de** : rien.

### CH12 — Ordres permanents préparés par le serveur, bilan protégé
- **But** : « jeden Freitag um 15 Uhr: bereite die LN der Woche vor » prépare à l'heure dite côté serveur et attend un oui ; le bilan « Was hat Josan verhindert » reste lisible seulement par le droit `sonder.josan_bilanz`.
- **Dimensions** : Assistent, Kette, Radar (bilan).
- **Profils** : les seize (ordre), GF/TL/QM (bilan).
- **Fichiers** : `src/lib/assistent/dauerauftraege.js` (A.chef-lib) ; migration + RPC de préparation planifiée (A.mig) ; livraison des branches `m2/zero-smart-bilanz-lesen-1111` et `m2/zero-smart-rolle-1111`.
- **AUS** : `smart.dauerauftrag_server` ; `smart.bilanz_lesen_recht` (déjà écrit, AUS).
- **Fin** : un ordre permanent de banc produit une préparation « wartet auf Ja » à l'heure dite, et aucune écriture sans oui ; un compte sans droit lit « verweigert » sur le bilan.
- **Banc** : `src/__tests__/smart-srv/dauerauftrag-pglite.test.js` + bancs des deux branches m2/zero-smart-*.
- **Taille** : L. **Dépend de** : CH3.

### CH13 — Frontière des données : trancher puis tenir par un banc
- **But** : faire trancher par le propriétaire la tension entre « aucun modèle » (V5 §15 réponse 4, 07.10) et l'appel `assistent-ki` pseudonymisé du 27.10 (`src/modules/assistent/ki.js:1-25`), puis prouver par un banc que rien ne part sans pseudonymisation et que l'interrupteur coupe tout.
- **Dimensions** : Assistent.
- **Profils** : les seize.
- **Fichiers** : `src/modules/assistent/ki.js`, `kiFluss.js` (M2), import `kiUmschreiben` `src/legacy/App.jsx:236` (A.chef-uniques si retrait).
- **AUS** : `smart.ki` à créer (AUS = `kiBereit()` faux, aucun appel ; aujourd'hui seul le 503 du serveur éteint l'appel, `ki.js:8-10`).
- **Fin** : décision écrite ; banc source : avec `smart.ki` AUS, zéro appel à `supabase.functions` depuis `src/modules/assistent` ; avec EIN, chaque corps envoyé passe par `pseudonymisieren`.
- **Banc** : `src/modules/assistent/__tests__/kein-modell.test.js`.
- **Taille** : S. **Dépend de** : rien.

### CH14 — « On ressent le SMART » devient un chiffre (V5 §12)
- **But** : un banc de couverture qui compte : écrans avec bande et bouton (cible : tous), profils avec Lage complète (cible : 16), objets avec Verbunden (cible : 8), dimensions avec au moins un lien vers une autre (cible : 7 × ≥ 2), taux de silence de la bande.
- **Dimensions** : toutes.
- **Profils** : tous.
- **Fichiers** : nouveau `src/__tests__/smart-mass/abdeckung.test.js` (M2), lecture seule de tout le reste ; captures 375 / 1440 / 2560 px par M3.
- **AUS** : aucun (banc).
- **Fin** : le banc publie ses chiffres ; chaque chantier CH1 à CH11 fait monter au moins un chiffre.
- **Banc** : lui-même ; rouge aujourd'hui sur « objets Verbunden 2/8 », « Radar dans la Lage 0/5 », « pastille MA 0/1 ».
- **Taille** : S. **Dépend de** : rien (à poser en premier).

---

## 3. DÉCOUPAGE EN LOTS M2 (ordre du propriétaire du 12.11, 07:20Z)

M2 développe tout le chantier SMART de bout en bout. Les fichiers des autres équipes ne sont pas écrits directement :
- `src/legacy/App.jsx`, `src/styles.js`, `src/lib/roles.js` : **PATCH pour A.chef-uniques** (remplacements seulement, lignes citées) ;
- `supabase/migrations` : **migration, numéro à A.mig** ;
- `src/lib/**` : **jeton demandé à A** (M2 l'a demandé).

Quatre fenêtres M2, par groupe de dimensions. Ordre de livraison = ordre des lots dans chaque fenêtre ; les fenêtres F1 et F2 partent en même temps, F3 après CH7, F4 après CH3.

### Fenêtre M2-F1 — Couche visible et mesure (transversal, Assistent)

| Ordre | Chantier | Fichiers (et part tierce) | AUS | Banc | Fin | Dépend |
|---|---|---|---|---|---|---|
| 1 | CH14 mesure | `src/__tests__/smart-mass/abdeckung.test.js` | — | lui-même | chiffres publiés | — |
| 2 | CH2 pastille MA | `JosanKnopf.jsx` ; `beifahrerMitarbeiter.js` (jeton demandé à A) ; `App.jsx:20076` (PATCH pour A.chef-uniques) | `smart.ma_pastille` | `ma-pastille.test.jsx` | pastille ≠ null | — |
| 3 | CH11 matin / soir | `Lage.jsx` ; `morgen.js`/`abend.js` lus (jeton demandé à A si retouche) | `smart.morgen_abend` | `lage-morgen-15.test.jsx` | 15/15 profils | — |
| 4 | CH1 bande à sept voix | `JosanBand.jsx` ; `beifahrer.js`, `bandQuellen.js` (jeton demandé à A) ; `App.jsx:5216-5218`, `6152-6153` (PATCH pour A.chef-uniques) | `smart.band_sieben` | `band-sieben.test.js` | 7/7 dimensions parlent | CH6, CH8 pour l'enrichir |
| 5 | CH13 frontière des données | `ki.js`, `kiFluss.js` ; `App.jsx:236` (PATCH pour A.chef-uniques si retrait) | `smart.ki` | `kein-modell.test.js` | décision écrite ; 0 appel si AUS | décision du propriétaire |

### Fenêtre M2-F2 — Serveur : ordres, relais, Radar (Assistent, Kompass, Radar)

| Ordre | Chantier | Fichiers (et part tierce) | AUS | Banc | Fin | Dépend |
|---|---|---|---|---|---|---|
| 1 | CH3 Auftragsbuch serveur | migration `state:smart-auftraege`/`state:smart-aufschub` (migration, numéro à A.mig) ; `auftraege.js`, `aufschub.js` (jeton demandé à A) ; `speicher.js`, `auftragRepository.js` | `smart.auftragsbuch_server` | `auftragsbuch-pglite.test.js` | lu sur 2 appareils, 0 fuite entre comptes | n° migration |
| 2 | CH6 Radar vivant | migration `state:audit-probe` (migration, numéro à A.mig) ; `lage.js:164-171` (jeton demandé à A) ; `App.jsx:3440` (PATCH pour A.chef-uniques) ; `AkteAnsicht.jsx` | `smart.radar_lage` | `radar-lage.test.js`, `audit-probe-ablage-pglite.test.js` | score dans 5 Lagen, menu SMART à 4 | n° migration |
| 3 | CH4 relais dans la Lage | table de relais (migration, numéro à A.mig) ; `staffelstab.js`, `lage.js` (jeton demandé à A) ; `Lage.jsx` | `smart.staffelstab_lage` | `staffelstab-lage-pglite.test.js` | aller et retour visibles | CH3 |
| 4 | CH12 ordres permanents + bilan | RPC planifiée (migration, numéro à A.mig) ; `dauerauftraege.js` (jeton demandé à A) ; branches `m2/zero-smart-bilanz-lesen-1111`, `m2/zero-smart-rolle-1111` | `smart.dauerauftrag_server`, `smart.bilanz_lesen_recht` | `dauerauftrag-pglite.test.js` + bancs existants | préparation « wartet auf Ja », 0 écriture sans oui | CH3 |

### Fenêtre M2-F3 — Autopilot relié : Ketten, Vorschau, Zwilling (Kette, Vorschau, Zwilling, Kompass)

| Ordre | Chantier | Fichiers (et part tierce) | AUS | Banc | Fin | Dépend |
|---|---|---|---|---|---|---|
| 1 | CH7 étapes → Kompass | `entscheidungen.js`, `dimensionen.js`, `kette.js` (jeton demandé à A) ; `Lage.jsx` (vue Ketten) | `smart.kette_kompass` | `kette-kompass.test.js` | 1 ligne par étape en attente, fermée sur le fait | — |
| 2 | CH8 échéance → chaîne | `vorschauAblauf.js`, `vorschau/*.js`, `ketten/erneuerung.js` (jeton demandé à A) ; `AufgabenKetteBlock.jsx` | `smart.vorschau_kette` | `erneuerung.test.js` | proposition sur chaque échéance touchée, 0 départ sans oui | CH7 |
| 3 | CH9 Zwilling du plan | `machbarkeit.js`, `variante.js`, `herkunft.js` (jeton demandé à A) ; `Herkunft.jsx`, `zwillingBlase.js` ; montage au plan (PATCH pour A.chef-uniques) | `smart.zwilling_woche` | `woche-pruefen.test.js` | semaine vérifiable, chaîne simulée avant oui | CH7 |

### Fenêtre M2-F4 — Tout relié : Verbunden et Erfahrung (Zwilling navigable, Erfahrung, Radar)

| Ordre | Chantier | Fichiers (et part tierce) | AUS | Banc | Fin | Dépend |
|---|---|---|---|---|---|---|
| 1 | CH5 Verbunden × 8 | `AkteAnsicht.jsx`, `LnwTab.jsx`, Fuhrpark, `LohnBereich.jsx`, `DossierSchirm.jsx`, Dokumente ; hôtes dans `App.jsx` (PATCH pour A.chef-uniques) | `smart.verbunden_alle` | `verbunden-acht.test.jsx` | 8/8 objets | — |
| 2 | CH10 Erfahrung reliée | `verbunden.js`, `kette.js`, `erfahrungSaetze.js` (jeton demandé à A) ; `src/modules/erfahrung/*`, `pruefassistent.js` | `smart.erfahrung_verbunden` | `erfahrung-verbunden.test.js` | leçon visible à 3 endroits | CH5, CH7 |

Pour tous les lots : fiche `docs/schalter/<nom>.md` (AUS par défaut, ROLLBACK en une ligne), bancs à deux étages, CSS de la couche Josan relue par M3 (vitesse, rendu, captures 375 / 1440 / 2560 px), puis train.

Tableau de synthèse (chantier → fenêtre → part tierce) :

| Chantier | Fenêtre | PATCH A.chef-uniques | Migration (n° A.mig) | Jeton src/lib (A) | Taille |
|---|---|---|---|---|---|
| CH1 | F1 | oui | — | oui | M |
| CH2 | F1 | oui | — | oui | S |
| CH3 | F2 | — | oui | oui | M |
| CH4 | F2 | — | oui | oui | M |
| CH5 | F4 | oui | — | — | M |
| CH6 | F2 | oui | oui | oui | M |
| CH7 | F3 | — | — | oui | M |
| CH8 | F3 | — | — | oui | M |
| CH9 | F3 | oui | — | oui | L |
| CH10 | F4 | — | — | oui | M |
| CH11 | F1 | — | — | lecture | S |
| CH12 | F2 | — | oui | oui | L |
| CH13 | F1 | si retrait | — | — | S |
| CH14 | F1 | — | — | — | S |

---

## 4. RESTE NON FAIT DE L'APP (hors Smart)

Rempli par M2.chef-preuves (fichier séparé)

---

## 5. JOSAN ASSISTANT — nouvelle dimension

Ordre du propriétaire (12.11) : emmener le Josan Assistant dans une « nouvelle dimension ». M2 le développe de bout en bout, dans le cadre SMART. Code lu sur `origin/coord/train-ecrans-5` (prod 33a, `bcf6e6d236`). Lecture seule.

### 5.0 Constats de A, vérifiés

| Constat | Vérifié | Précision |
|---|---|---|
| Manuels cités en français (`src/lib/assistent/handbuchIndex.js:15-16`, `handbuch.js:18-24`) | **oui, en partie** | 35 manuels, 784 sections. **17 manuels sont en français** (« Notice d'utilisation » ×16, « Notice générale »), **546 sections**. Mais 18 sont en allemand : `mitarbeiter-de` (« Handbuch ») **et les 17 « Unterweisung … »** du 12.09, soit 238 sections. Le problème réel : l'assistant ne préfère pas l'allemand ; une question allemande peut tomber sur « Index par tâche » ou « Prise en main ». |
| `auditKennzahlen` sans écran (`src/lib/audit/kennzahlen.js:130`) | **oui** | aucun importeur hors du fichier (hors bancs). |
| Matrice des responsabilités sans lecteur (`src/lib/zustaendigkeit.js:117`) | **oui** | `zustaendigkeitLesen` n'a aucun importeur ; seul `src/lib/audit/db-anforderungen.js:111,227` nomme la clé `zustaendigkeit` comme source attendue. |
| ArbZG refuse en logique mais n'est appelé nulle part (`src/lib/arbzg.js:482`, `:580`) | **oui** | `arbzgPruefung` et `arbzgAusnahme` : aucun importeur hors du fichier. |
| `src/modules/smart/tagesvers.js` et `src/modules/ma/maVers.js` sans importeur | **oui** | seuls leurs bancs les importent (`src/modules/smart/__tests__/tagesvers.test.js:2`, `src/modules/ma/__tests__/maVers.test.js:2`) ; le mot « maVers » dans `src/lib/lohn.js` n'est pas un import. |
| CH13 : `src/lib/ki.js:1-25` | **chemin corrigé** | le fichier est `src/modules/assistent/ki.js:1-25` (`KI_FUNKTION = "assistent-ki"`, pseudonymisation par `src/lib/ki/pseudonym.js`) ; importé par `src/legacy/App.jsx:236` (`kiUmschreiben`), `AssistentFrage.jsx`, `kiFluss.js`. Tension avec V5 §15 réponse 4 (« aucun modèle ») : **décision du propriétaire**, voir CH13. |

### 5.a Ce que l'assistant sait faire AUJOURD'HUI, par profil

Rôles : `src/lib/roles.js:7` (`ROLLEN_DEF`, 14 rôles de bureau : chefin, teamleiter, einsatzleiter, statistiker, kraftstoff, fuhrpark, verwaltung, lohn, material, lnb, projektmanager, unterkunft, fahrgemeinschaft, qm) + `master` (`roles.js:1028`) + le Mitarbeiter = 16 profils.

**Commun aux profils de bureau (15)**
- Bouton Josan sur chaque écran avec compteur : `src/legacy/App.jsx:6155` (`JosanKnopf zahl={hier} beruf={assistentBeruf(drole)}`), tiroir qui ouvre `AssistentFrage` : `App.jsx:6164`.
- Écran « assistent » plein : `App.jsx:5969`.
- Bande Josan (beifahrer) en bas de l'écran : `App.jsx:5725`.
- Questions sur les faits : `src/lib/assistent/faktenraum.js:1064` (`FRAGEN`), chaque réponse filtrée par le droit du profil (`faktenraum.js:1239`, `:1268`, `def.darf(kontext)`) ; refus motivés `REFUS` (`:352`) ; six langues (`:65`).
- Ordres en phrase : `auftragAusSatz.js`, catalogue `auftragKatalog.js:36-49` (trois portes seulement : SENDE, LOG, GEH_ZU), exécution avec retour arrière `auftragLauf.js` (importé par `AssistentFrage.jsx:42`).
- Relais à un collègue : `staffelstab.js` (`AssistentFrage.jsx:41`).
- Manuels : `handbuch.js` + `handbuchIndex.js` (35 manuels, 784 sections, 546 en français).
- Mémoire, avis, veilles : **seulement dans le navigateur** — `gedaechtnis.js:14-17` (`josan:assistent:verlauf`), `rueckmeldung.js:30-38` (avis « hilfreich / nicht »), `veille.js:61` (`josan:assistent:veilles`). Rien ne remonte au serveur, rien n'apprend.
- Reformulation par modèle : `kiUmschreiben` (`App.jsx:236`) passé à chaque `AssistentFrage` ; éteint seulement par un 503 du serveur (`src/modules/assistent/ki.js:8-10`).

**Einsatzleitung / Dispo** : en plus, un panneau « Frage an Josan » dans la Dispo avec exemples `tageslage`, `wer_kann`, `ln_vorbe…` (`App.jsx:11214`).

**Mitarbeiter** : onglet Heute avec `AssistentFrage` et un seul exemple `was_fehlt` (`App.jsx:19984`) ; bouton sans compteur (`App.jsx:20076`, `zahl={null}`, voir CH2) ; bande MA (`App.jsx:19573`). Le vers du jour (`tagesvers.js`, `maVers.js`) est écrit mais pas monté.

**Ce qui manque pour tous** : l'assistant **répond**, il **n'agit pas** (pas de Schicht, pas d'Antrag, pas de relance préparés), il **ne prévient pas** (les veilles restent locales, `auditKennzahlen` n'est lu par personne), il **ne dit pas d'où vient un chiffre** dans ses réponses (Herkunft existe à part, `App.jsx:236`), il **n'apprend pas** des refus, et il parle souvent **français** en citant les manuels.

### 5.b Ce qu'il DOIT savoir faire (nouvelle dimension)

1. **Répondre en allemand sur les vraies données du profil** : manuel allemand d'abord (Unterweisung du profil, puis `mitarbeiter-de`), français seulement en dernier recours et dit comme tel ; chiffres pris dans les données que le profil a le droit de lire.
2. **Agir, toujours avec oui** : préparer une Schicht, un Antrag, une relance ; montrer le brouillon, attendre « Ja », écrire, garder le retour arrière. Jamais seul. Une Schicht passe par la porte ArbZG (`arbzg.js:482`) avant le oui.
3. **Prévenir avant qu'on demande** : veilles et anomalies (`veille.js`, `anomalien.js`) et les chiffres d'audit (`kennzahlen.js:130`) parlent dans la bande et la Lage du bon profil.
4. **Expliquer chaque chiffre** : toute réponse chiffrée porte « Woher? » (source, date, filtre), avec le lien Herkunft.
5. **Apprendre des refus** : un « nein » ou « nicht hilfreich » est gardé côté serveur, par profil ; la proposition refusée trois fois descend, et le banc le prouve.
6. **Relié aux 7 dimensions** :
   - **Kompass** : chaque proposition d'action devient une ligne « wartet auf Ja » du Kompass ;
   - **Ketten** : une relance ou un Antrag préparé peut lancer une Kette (CH7, CH8) ;
   - **Radar** : les écarts ArbZG et `auditKennzahlen` deviennent des avertissements de l'assistant (CH6) ;
   - **Zwilling** : une Schicht préparée est d'abord simulée (« simulé : n conflits ») (CH9) ;
   - **Vorschau** : « was kommt diese Woche » répond depuis les échéances (`vorschauAblauf.js`) ;
   - **Erfahrung** : la réponse cite la leçon liée (CH10) ;
   - **Verbunden** : chaque réponse mène à l'objet (personne, Baustelle, véhicule) et à ses liens (CH5) ;
   - **Responsabilité** : la relance va à la personne responsable selon `zustaendigkeit.js:117`.

### 5.c Les étapes JA1 à JA9

Règle des parts : `src/lib/**` = **jeton demandé à A** ; `src/legacy/App.jsx`, `src/styles.js`, `src/lib/roles.js` = **PATCH pour A.chef-uniques** ; `supabase/migrations` = **numéro à A.mig** ; le reste = M2. Chaque étape : fiche `docs/schalter/<nom>.md`, AUS par défaut.

#### JA1 — Le banc « Josan × 16 profils » (mesure d'abord)
- **But** : un banc qui pose, pour chacun des 16 profils, cinq questions types et compte : réponse en allemand, réponse chiffrée avec source, action proposée, avertissement spontané, refus appris.
- **Profils** : les seize.
- **Fichiers** : nouveau `src/__tests__/josan-mass/josan-16.test.js` (M2) ; lecture seule du reste.
- **AUS** : aucun (banc).
- **Fin** : le banc publie 5 chiffres sur 16 profils ; chaque JA fait monter au moins un chiffre.
- **Banc** : lui-même ; rouge aujourd'hui sur « allemand d'abord 0/16 », « action préparée 0/16 », « Woher 0/16 ».
- **Taille** : S. **Dépend de** : CH14 (même méthode).

#### JA2 — Deutsch zuerst
- **But** : une question allemande (ou un profil réglé en allemand) cite d'abord la Unterweisung du profil puis `mitarbeiter-de` ; un manuel français n'est cité qu'en dernier, avec la mention « nur auf Französisch vorhanden » ; titres de sections allemands dans la réponse.
- **Profils** : les seize.
- **Fichiers** : `src/lib/assistent/handbuch.js`, `handbuchIndex.js` (jeton demandé à A) ; `AssistentFrage.jsx` (M2, rendu de la mention).
- **AUS** : `josan.deutsch_zuerst`.
- **Fin** : sur 30 questions allemandes de banc, 0 citation d'un titre français quand une section allemande existe.
- **Banc** : `src/lib/assistent/__tests__/handbuch-deutsch-zuerst.test.js`.
- **Taille** : S. **Dépend de** : rien.

#### JA3 — « Woher? » sur chaque chiffre
- **But** : toute réponse du Faktenraum qui contient un nombre porte sa source (table, date, filtre) et le lien Herkunft.
- **Profils** : les seize.
- **Fichiers** : `src/lib/assistent/faktenraum.js`, `formulierung.js`, `src/lib/smart/herkunft.js` (jeton demandé à A) ; `AssistentFrage.jsx`, `src/modules/smart/components/Herkunft.jsx` (M2).
- **AUS** : `josan.woher`.
- **Fin** : 100 % des réponses chiffrées du banc ont un champ `herkunft` non vide.
- **Banc** : `src/lib/assistent/__tests__/woher-jede-zahl.test.js`.
- **Taille** : M. **Dépend de** : CH9 (Herkunft navigable) pour le lien, pas pour le champ.

#### JA4 — Porte ArbZG sur le chemin d'écriture
- **But** : toute Schicht écrite (par le plan ou par l'assistant) passe par `arbzgPruefung` ; refus clair en allemand, exception seulement par `arbzgAusnahme` avec motif et droit.
- **Profils** : Einsatzleitung, PM, TL, Verwaltung, GF.
- **Fichiers** : `src/lib/arbzg.js` (lecture) ; nouvelle garde `src/lib/planung/arbzgTor.js` appelée par `planSatz.js` (phrase → Schicht) (jeton demandé à A) ; l'écriture du plan elle-même vit dans `src/legacy/App.jsx` (à localiser par le lot, PATCH pour A.chef-uniques). Note : l'assistant ne fait aujourd'hui que déposer la phrase au plan (`satzPost.js:23`, `AssistentFrage.jsx:745`), il n'écrit pas la Schicht.
- **AUS** : `josan.arbzg_tor`.
- **Fin** : sur le banc, une Schicht de 11 h ou sans repos de 11 h n'est pas écrite (0 écriture), avec exception motivée elle l'est.
- **Banc** : `src/lib/planung/__tests__/arbzg-tor.test.js` (rouge aujourd'hui : la Schicht est écrite).
- **Taille** : M. **Dépend de** : rien ; **préalable à JA5**.

#### JA5 — Agir avec oui : Schicht, Antrag, Relance préparés
- **But** : trois nouvelles portes dans le catalogue : `SCHICHT_VORBEREITEN`, `ANTRAG_VORBEREITEN`, `NACHFASSEN`. L'assistant montre le brouillon, la simulation Zwilling et la porte ArbZG, puis attend « Ja ». Rien n'est écrit sans oui ; retour arrière par `auftragLauf`.
- **Profils** : Einsatzleitung, PM, TL, Verwaltung, LN-Management (Schicht, relance) ; Mitarbeiter (Antrag : Urlaub, Krank, Material).
- **Fichiers** : `src/lib/assistent/auftragKatalog.js:36-49`, `auftragLauf.js`, `auftragAusSatz.js` (jeton demandé à A) ; `AuftragKarte.jsx`, `AssistentFrage.jsx` (M2) ; hôte MA `App.jsx:19984` (PATCH pour A.chef-uniques si props).
- **AUS** : `josan.handeln`.
- **Fin** : banc : chaque porte rend un brouillon « wartet auf Ja » ; 0 écriture sans oui ; 1 écriture et 1 retour arrière avec oui.
- **Banc** : `src/lib/assistent/__tests__/handeln-mit-ja.test.js`.
- **Taille** : L. **Dépend de** : JA4, CH3 (livre des ordres serveur), CH7 (Kompass), CH9 (simulation).

#### JA6 — La relance va au responsable
- **But** : lire la matrice `zustaendigkeitLesen` pour savoir à qui va une relance ou un relais ; « niemand zuständig » est dit comme un manque.
- **Profils** : les quinze de bureau.
- **Fichiers** : `src/lib/zustaendigkeit.js:117` (lecture), `src/lib/assistent/staffelstab.js` (jeton demandé à A) ; `Lage.jsx` (M2).
- **AUS** : `josan.zustaendig`.
- **Fin** : sur le banc, 100 % des relances ont un destinataire tiré de la matrice ou la mention « niemand zuständig ».
- **Banc** : `src/lib/assistent/__tests__/nachfassen-zustaendig.test.js`.
- **Taille** : S. **Dépend de** : CH4 (relais visible).

#### JA7 — Prévenir avant qu'on demande
- **But** : veilles et anomalies (`veille.js`, `anomalien.js`), `auditKennzahlen` (`kennzahlen.js:130`) et les écarts ArbZG deviennent des phrases de la bande et de la Lage du profil qui doit agir, avec « Woher? ».
- **Profils** : GF, QM, TL, Einsatzleitung, Lohn, Verwaltung, Statistiker.
- **Fichiers** : `src/lib/assistent/veille.js`, `anomalien.js`, `src/lib/audit/kennzahlen.js`, `src/lib/smart/beifahrer.js` (jeton demandé à A) ; `Lage.jsx`, `JosanBand.jsx` (M2).
- **AUS** : `josan.vorwarnen`.
- **Fin** : sur le banc, chaque anomalie de banc donne exactement une phrase chez le bon profil ; `auditKennzahlen` lu par au moins 1 écran (0 aujourd'hui).
- **Banc** : `src/modules/smart/__tests__/josan-vorwarnen.test.js`.
- **Taille** : M. **Dépend de** : CH1 (bande à sept voix), CH6 (Radar vivant).

#### JA8 — Apprendre des refus
- **But** : les avis et les « nein » (`rueckmeldung.js:30-38`, aujourd'hui dans le navigateur) sont gardés côté serveur par compte et profil ; une proposition refusée trois fois descend dans l'ordre ; le profil voit « weniger davon, weil du 3× nein gesagt hast » et peut annuler.
- **Profils** : les seize.
- **Fichiers** : migration `state:josan-rueckmeldung` (numéro à A.mig) ; `src/lib/assistent/rueckmeldung.js`, `gedaechtnis.js` (jeton demandé à A) ; `RueckmeldungLeiste.jsx` (M2).
- **AUS** : `josan.lernen`.
- **Fin** : banc : 3 refus → rang qui descend ; lu sur deux appareils ; 0 fuite entre comptes.
- **Banc** : `src/__tests__/smart-srv/josan-rueckmeldung-pglite.test.js`.
- **Taille** : M. **Dépend de** : CH3 (même modèle de stockage serveur).

#### JA9 — Le Mitarbeiter a son Josan complet
- **But** : l'onglet Heute du MA reçoit plus que `was_fehlt` : « meine Schicht », « mein Antrag », « was kommt » ; le vers du jour (`tagesvers.js`, `maVers.js`, écrits et testés) est monté ; le bouton porte un compteur (avec CH2).
- **Profils** : Mitarbeiter.
- **Fichiers** : `src/modules/smart/tagesvers.js`, `src/modules/ma/maVers.js`, `HeuteReiter.jsx` (M2) ; `App.jsx:19984`, `:20076` (PATCH pour A.chef-uniques).
- **AUS** : `josan.ma_heute`.
- **Fin** : Heute du MA rend 4 exemples et le vers du jour ; `tagesvers.js` et `maVers.js` ont un importeur hors banc.
- **Banc** : `src/modules/assistent/__tests__/ma-heute-josan.test.jsx`.
- **Taille** : S. **Dépend de** : CH2.

### 5.d Fenêtre M2 : recommandation **F5 Josan Assistant**

Une 5e fenêtre est plus juste : les neuf étapes forment une seule chaîne (mesurer → parler allemand → expliquer → porte légale → agir → bon destinataire → prévenir → apprendre), touchent surtout `src/lib/assistent` et `src/modules/assistent`, et chargeraient trop F1 (déjà CH14, CH2, CH11, CH1, CH13). CH13 reste dans F1 mais **sa décision bloque JA3 et JA5 seulement si le propriétaire garde le modèle** (alors chaque phrase préparée passe aussi par la pseudonymisation).

#### Fenêtre M2-F5 — Josan Assistant (Assistent + liens vers les 6 autres dimensions)

| Ordre | Étape | Fichiers (et part tierce) | AUS | Banc | Fin | Dépend | Taille |
|---|---|---|---|---|---|---|---|
| 1 | JA1 banc 16 profils | `josan-16.test.js` | — | lui-même | 5 chiffres × 16 | CH14 | S |
| 2 | JA2 Deutsch zuerst | `handbuch.js`, `handbuchIndex.js` (jeton demandé à A) ; `AssistentFrage.jsx` | `josan.deutsch_zuerst` | `handbuch-deutsch-zuerst.test.js` | 0 titre FR si DE existe | — | S |
| 3 | JA9 MA complet | `tagesvers.js`, `maVers.js`, `HeuteReiter.jsx` ; `App.jsx:19984`, `:20076` (PATCH pour A.chef-uniques) | `josan.ma_heute` | `ma-heute-josan.test.jsx` | 4 exemples + vers | CH2 | S |
| 4 | JA3 Woher | `faktenraum.js`, `formulierung.js`, `herkunft.js` (jeton demandé à A) ; `Herkunft.jsx` | `josan.woher` | `woher-jede-zahl.test.js` | 100 % chiffres sourcés | CH9 (lien) | M |
| 5 | JA4 porte ArbZG | `arbzg.js`, `planung/arbzgTor.js`, `planSatz.js` (jeton demandé à A) ; `App.jsx` (PATCH pour A.chef-uniques) | `josan.arbzg_tor` | `arbzg-tor.test.js` | 0 Schicht illégale écrite | — | M |
| 6 | JA6 responsable | `zustaendigkeit.js`, `staffelstab.js` (jeton demandé à A) ; `Lage.jsx` | `josan.zustaendig` | `nachfassen-zustaendig.test.js` | 100 % destinataires | CH4 | S |
| 7 | JA7 prévenir | `veille.js`, `anomalien.js`, `kennzahlen.js`, `beifahrer.js` (jeton demandé à A) ; `Lage.jsx`, `JosanBand.jsx` | `josan.vorwarnen` | `josan-vorwarnen.test.js` | 1 phrase par anomalie, Kennzahlen lues | CH1, CH6 | M |
| 8 | JA8 apprendre | migration `state:josan-rueckmeldung` (numéro à A.mig) ; `rueckmeldung.js`, `gedaechtnis.js` (jeton demandé à A) ; `RueckmeldungLeiste.jsx` | `josan.lernen` | `josan-rueckmeldung-pglite.test.js` | rang qui descend, 0 fuite | CH3 | M |
| 9 | JA5 agir avec oui | `auftragKatalog.js`, `auftragLauf.js`, `auftragAusSatz.js` (jeton demandé à A) ; `AuftragKarte.jsx`, `AssistentFrage.jsx` | `josan.handeln` | `handeln-mit-ja.test.js` | 0 écriture sans oui | JA4, CH3, CH7, CH9 | L |

Départ : F5 part avec F1 et F2 (JA1, JA2, JA9 sans attente) ; JA4 en parallèle ; JA6 après CH4, JA7 après CH1 + CH6, JA8 après CH3 ; JA5 en dernier, après F3 (CH7, CH9).

---

## 6. LIGNES travail/FILE.md (SMART-*)

Format de `travail/FILE.md` (`origin/coord/bus-1111`) : `| id | compte | prio | état | prérequis | concept |` (la 5e colonne s'appelle « prérequis » dans le fichier). À coller sous la ligne `SMART-*`.

```
| SMART-CH01 | M2 | haute | PRIS par M2.smart-f1 | CH6, CH8 pour l'enrichir | docs/PLAN-SMART-1112.md §2 CH1 — la bande parle les sept dimensions (smart.band_sieben) |
| SMART-CH02 | M2 | haute | PRIS par M2.smart-f1 | — | docs/PLAN-SMART-1112.md §2 CH2 — pastille et bande du Mitarbeiter (smart.ma_pastille) |
| SMART-CH03 | M2 | haute | PRIS par M2.smart-f2 | n° migration A.mig | docs/PLAN-SMART-1112.md §2 CH3 — livre des ordres et reports côté serveur (smart.auftragsbuch_server) |
| SMART-CH04 | M2 | haute | PRIS par M2.smart-f2 | SMART-CH03 | docs/PLAN-SMART-1112.md §2 CH4 — relais visible dans la Lage (smart.staffelstab_lage) |
| SMART-CH05 | M2 | haute | PRIS par M2.smart-f4 | — | docs/PLAN-SMART-1112.md §2 CH5 — Verbunden sur les huit objets (smart.verbunden_alle) |
| SMART-CH06 | M2 | haute | PRIS par M2.smart-f2 | n° migration A.mig | docs/PLAN-SMART-1112.md §2 CH6 — le Radar devient une dimension vivante (smart.radar_lage) |
| SMART-CH07 | M2 | haute | PRIS par M2.smart-f3 | — | docs/PLAN-SMART-1112.md §2 CH7 — étapes des Ketten → tâches du Kompass (smart.kette_kompass) |
| SMART-CH08 | M2 | haute | PRIS par M2.smart-f3 | SMART-CH07 | docs/PLAN-SMART-1112.md §2 CH8 — une échéance propose sa chaîne (smart.vorschau_kette) |
| SMART-CH09 | M2 | haute | PRIS par M2.smart-f3 | SMART-CH07 | docs/PLAN-SMART-1112.md §2 CH9 — Zwilling depuis le plan, « Was wäre, wenn » (smart.zwilling_woche) |
| SMART-CH10 | M2 | haute | PRIS par M2.smart-f4 | SMART-CH05, SMART-CH07 | docs/PLAN-SMART-1112.md §2 CH10 — l'Erfahrung reliée partout (smart.erfahrung_verbunden) |
| SMART-CH11 | M2 | haute | PRIS par M2.smart-f1 | — | docs/PLAN-SMART-1112.md §2 CH11 — le matin et le soir pour chaque profil (smart.morgen_abend) |
| SMART-CH12 | M2 | haute | PRIS par M2.smart-f2 | SMART-CH03, n° migration A.mig | docs/PLAN-SMART-1112.md §2 CH12 — ordres permanents serveur, bilan protégé (smart.dauerauftrag_server) |
| SMART-CH13 | M2 | haute | PRIS par M2.smart-f1 | décision du propriétaire | docs/PLAN-SMART-1112.md §2 CH13 — frontière des données, modèle oui/non (smart.ki) |
| SMART-CH14 | M2 | haute | PRIS par M2.smart-f1 | — | docs/PLAN-SMART-1112.md §2 CH14 — « on ressent le SMART » devient un chiffre (banc) |
| SMART-JA01 | M2 | haute | LIBRE | SMART-CH14 | docs/PLAN-SMART-1112.md §5 JA1 — banc Josan × 16 profils (F5) |
| SMART-JA02 | M2 | haute | LIBRE | jeton src/lib (A) | docs/PLAN-SMART-1112.md §5 JA2 — Deutsch zuerst dans les manuels (josan.deutsch_zuerst, F5) |
| SMART-JA03 | M2 | haute | LIBRE | jeton src/lib (A) ; SMART-CH09 pour le lien | docs/PLAN-SMART-1112.md §5 JA3 — « Woher? » sur chaque chiffre (josan.woher, F5) |
| SMART-JA04 | M2 | haute | LIBRE | jeton src/lib (A) ; PATCH A.chef-uniques | docs/PLAN-SMART-1112.md §5 JA4 — porte ArbZG sur le chemin d'écriture (josan.arbzg_tor, F5) |
| SMART-JA05 | M2 | haute | LIBRE | SMART-JA04, SMART-CH03, SMART-CH07, SMART-CH09 | docs/PLAN-SMART-1112.md §5 JA5 — agir avec oui : Schicht, Antrag, relance (josan.handeln, F5) |
| SMART-JA06 | M2 | normale | LIBRE | SMART-CH04 | docs/PLAN-SMART-1112.md §5 JA6 — la relance va au responsable (josan.zustaendig, F5) |
| SMART-JA07 | M2 | haute | LIBRE | SMART-CH01, SMART-CH06 | docs/PLAN-SMART-1112.md §5 JA7 — prévenir avant qu'on demande (josan.vorwarnen, F5) |
| SMART-JA08 | M2 | normale | LIBRE | SMART-CH03, n° migration A.mig | docs/PLAN-SMART-1112.md §5 JA8 — apprendre des refus, côté serveur (josan.lernen, F5) |
| SMART-JA09 | M2 | normale | LIBRE | SMART-CH02 ; PATCH A.chef-uniques | docs/PLAN-SMART-1112.md §5 JA9 — le Mitarbeiter a son Josan complet (josan.ma_heute, F5) |
```
