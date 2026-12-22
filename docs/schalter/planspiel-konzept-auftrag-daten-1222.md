# planspiel:konzept_auftrag_daten_1222

**Clé** : `read_from["planspiel:konzept_auftrag_daten_1222"]` = "an". AUS par défaut. Lue par le CLIENT (écrans) **et par le SERVEUR** (`public.konzept_auftrag_daten_an()`, migration `20261222126000_konzept_auftrag_daten_1222.sql`) : AUS → les deux tables ne se lisent ni ne s'écrivent (RLS), la lecture par projet rend un tableau vide, aucun écran ne change.
Retour : clé absente ou différente de "an" → Projekte, Lage, Pilot et Planspiel d'hier, à l'octet (rendu) ; les valeurs saisies restent en base, invisibles.

**Profil** : saisie Art + priorité : qui a `projekte.write` (Geschäftsführung, Administrator, Projektmanager) ; lecture : `projekte.select`. Stand der Lose : Geschäftsführung et Administrator seulement (Vertretung comprise). Lohn / Projekte « manuell » (plan du pilote) : cette clé n'est pas au plan automatique du pilote.

**Pourquoi** : mission COORD2 22.12.2026 (ordre du Chef : le Planspiel contient tout le concept). Le relevé C2-NICHT-GELESEN (`docs/plan-1217/compte2/NICHT-GELESEN-1221.md`, lignes 46, 75, 85–92) : trois données que le concept demande n'existaient nulle part en base.

**Les trois données, d'après le concept V2** :
- **Art des Auftrags** (ch. 2, question 1 : « Distinguer une commande ferme, une enveloppe contractuelle, un besoin demandé et une hypothèse commerciale ») → `fest` (feste Bestellung) · `rahmen` (Vertragsrahmen) · `angefragt` · `hypothese` ; les valeurs de `v2/modell/auftrag.js` (AUFTRAGSARTEN). Par projet (le contrat client).
- **Vertragspriorität** (5.1 Engagement « priorité », 7.6 « sa priorité contractuelle ») → entier ≥ 1, 1 = la plus haute (la forme de `v2/modell/auftrag.js` et `audit54.js`) ; l'écran propose 1 à 5, la base admet 1 à 99. Par projet.
- **Stand d'un Los L0–L7** (17.1 livrable et validation avant d'élargir ; 17.4 « la direction arbitre l'ouverture au lot suivant ») → `offen` · `in_arbeit` · `geliefert` · `geprueft` (validation faite), avec un Nachweis facultatif (sans nom).
Vide = « nicht hinterlegt » partout : jamais de valeur par défaut, aucune donnée posée par la migration.

**Stockage** : `public.projekt_auftrag` (une ligne par projet, `projekt_kv_id` = l'`id` du projet dans `state:projekte` ; RLS `projekte.select` / `projekte.write` comme les tables `projekt_*` ; classe `betrieb`) ; `public.v2_los_stand` (une ligne par Los ; RLS direction ; classe `system`) ; `public.konzept_auftrag_je_projekt()` (lecture seule : une ligne par projet non archivé de `state:projekte`, ses numéros et ses chantiers, Art et priorité ; sans `projekte.select` : refus 42501, l'écran dit « nicht gelesen »). Qui et quand posés par la base. Inverse : `supabase/rollback/20261222126000_konzept_auftrag_daten_1222_inverse.sql`.

**Saisie (là où le concept la place)** :
- Projekte › détail d'un projet › « AUFTRAG — ART UND VERTRAGSPRIORITÄT » (`projekte/components/ProjektAuftrag.jsx`) : des boutons, jamais de `<select>`.
- Zwilling-Steuerung › « Pilot » (écran de la décision de passage, 17.4 ; clé hôte `concept:v2_pilot_1219`) › « Stand der Lose L0–L7 » (`v2/ansicht/pilot/losStand1222.jsx`). Le même écran monté dans le Planspiel (PilotPult) est en lecture seule.

**Lecture (là où l'écran disait « nicht gelesen »)** :
- Lage › « Fünf Fragen » › 1 « Was müssen wir zusichern? » : « Art des Auftrags: 3 feste Bestellung, 1 Vertragsrahmen, 2 nicht hinterlegt » compté sur les Einsätze de la Lage ; un Einsatz trouve son projet par la règle de l'app (Projekt-Nr d'un Los, Projekt-Nr, A-Nummer, nom de la Baustelle : `projekte/einsatzProjekt.js`) (`v2/ansicht/lage/auftragArt1222.js`). À allumer avec `concept:v2_fuenf_fragen_1220` (et la Lage V2 complète : `concept:v2_ecran_lage_1217`, `concept:v2_ecran_lage_voll_1218`).
- Planspiel › fiche (« Was ist das? ») › « Vertragspriorität » : en mots (für alle / einen Teil der / keine Projekte hinterlegt) (`planspiel1215/host/vertragPrioritaet1222.js`). À allumer avec `planspiel:fiche_vertrag_1221`.
- Planspiel › Steuerpult › « Pilot der V2 » › « Reihenfolge L0–L7 » : « Stand: geliefert » … ou « nicht hinterlegt » (`planspiel1215/host/pupitre/losStandLesen1222.js`). À allumer avec `planspiel:v2_pilot_pult_1221`.

**Dans la ville (I.15c, 22.12.2026)** : aussi `planspiel:plan_konzept_1222` AN.
- Planspiel › « Baustellen » › un projet › « Vertrag » (`host/plan1222/dinge/VertragTeil.jsx`) : Art des Auftrags et Vertragspriorität, lues pour qui a `projekte.select`, réglées par qui a `projekte.write`. Le choix passe par la main commune « Übernehmen » (`host/plan1222/hand/handgriffe/auftrag.js`) : liste, Ja, Rückgängig, ligne au Verlauf. Refus de lecture → « nicht gelesen ».
- Au même endroit, Geschäftsführung et Administrator : « Stand der Lose L0 bis L7 », vu et réglé.
- « Wenn? » (`planspiel:wenn_eins_optionen_1222`) : le contrat départage à heures égales (`host/vertragsRang1222.js`). Les heures d'abord, puis aucune annulation, puis l'Art (Hypothese, angefragt, le reste), puis la priorité. Un échange à heures égales est proposé s'il protège un contrat plus engagé. Chaque possibilité dit ce qui reste ungedeckt. Rien de saisi → le classement d'avant.
- Même règle dans le moteur commun SIM-KERN / OPTIMUM (`vertragGewicht`), comparée à la recherche exhaustive.

**Ce que la clé ne fait PAS** : aucune écriture depuis le Planspiel sans le Ja de la personne, aucune décision automatique sur l'Art ou la priorité, aucun montant, aucun nom de personne, aucune donnée de paie. Hors de « Wenn? », le moteur de la semaine (Lage V2) ne classe pas encore d'après ces valeurs.

**Bancs** : `src/__tests__/c2-konzept-daten-1222/auftrag-daten-1222-pglite.test.js` (arbre entier, droits de production, 19 comptes : AUS, droits, valeurs, qui/quand, lecture par projet, classes, inverse) ; `src/__tests__/c2-konzept-daten-1222/vertrag-stadt-1222.test.jsx` (ville et classement) ; `src/__tests__/c2-konzept-daten-1222/ecrans-1222.test.jsx` (AUS à l'octet et AN des quatre écrans), en `TZ=UTC` et `TZ=Europe/Berlin` ; app montée : `scripts/planspiel-konzept-1221/echt.mjs --pruefung scripts/konzept-daten-1222/pruefung-daten.mjs --seed scripts/konzept-daten-1222/seed.sql`.

Empfehlung: an

**Standardwerte** : Keine einstellbaren Werte: die Clé schaltet nur ein oder aus. Die Werte selbst setzt das Büro (leer = nicht hinterlegt).
**Rückweg** : `update public.app_config set value = value - 'planspiel:konzept_auftrag_daten_1222' where key = 'read_from';` (Daten bleiben, unsichtbar) ; Struktur entfernen : `supabase/rollback/20261222126000_konzept_auftrag_daten_1222_inverse.sql`.
