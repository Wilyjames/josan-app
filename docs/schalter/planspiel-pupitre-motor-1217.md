# planspiel:pupitre_motor_1217

**Clé** : `read_from["planspiel:pupitre_motor_1217"]` = "an". AUS par défaut, côté client seulement (aucune fonction serveur neuve, aucune migration).
Retour : clé absente ou différente de "an" → le Steuerpult tel quel, à l'octet (rendu), aucune écriture.
N'agit que là où `planspiel:pupitre_1217` est « an » (le Steuerpult sous la ville du Planspiel).

**Profil** : Einstellen des Motors nur Geschäftsführung (`chefin`, mit Freigabe des Servers); andere Büro-Profile mit Steuerpult sehen „Einstellen: nur die Geschäftsführung.“ ohne Knopf. Rechte unverändert.

**Pourquoi** : ordre de la Chefin (17.12, plan 1217, fenêtre P, lot P3) — « Sur le Planspiel, on doit pouvoir régler tout le système, tout le moteur également. C'est ça le but du jumeau numérique. » Seule la Geschäftsführung règle.

**Ce que fait la clé** (lot P3, RÉGLER LE MOTEUR) : sous la liste des Abläufe, la partie « Motor einstellen ».
- Qui : profil « chefin » ET `darf` du serveur (`zwilling_ablauf_stufen_lesen`) ; tout autre profil voit « Einstellen: nur die Geschäftsführung. » et aucun bouton. Les refus du serveur restent (42501, 22023, 55000, PT409).
- Netz-Motor (la Netz-Steuerung M9, lue par `steuerungRepository.verlauf(28)`) : Testmodus an/aus, höchste erlaubte Stufe 0–3, Einspruchsfrist 1–168 Std., Stufe de chaque signal déclencheur 0 … son garde-fou (Schutz : 1, Lohn : 0). Un brouillon, un Grund, « Probe (nichts wird gespeichert) » puis « Übernehmen » : le geste « netz » existant (`src/modules/planspiel1215/gesten/netzSteuerung.js` : `netz_steuerung_simulation_melden` puis `netz_steuerung_anwenden`). « Netz auf Maximum (Entwurf) » remplit le brouillon : chaque signal à son garde-fou, höchste Stufe 3, Testmodus aus ; rien ne part sans Probe et Übernehmen. Rückgängig : retour à la version d'avant (`netz_steuerung_zurueck`) ; si le serveur exige une simulation, la phrase renvoie à la Netz-Steuerung.
- Ketten (enchaînements V4, `src/lib/vernetzung/ketten.gen.js`) : Stufe 0 … 4 d'une chaîne entière par `zwilling_kette_stufe_setzen` (lignes « kette » des membres hors paie ; une ligne « eigen » jamais touchée) ; « Alle Ketten auf Maximum » avec aperçu et « Ja, anheben (n) » ; une chaîne lue à 5 n'est jamais baissée ; arrêt au premier refus ; Rückgängig vers la valeur commune d'avant (une chaîne « gemischt » ne se remet pas : la phrase le dit).
- Lohn : jamais réglé.

**Ce que la clé ne fait PAS** : aucune clé du moteur (`vernetzung:*`) allumée ou éteinte (elles restent l'affaire de la pose), aucune fonction serveur neuve, aucune écriture directe, jamais la paie. Les Fristen restent réglées dans la ville (fiche « Einstellen », geste « fristen »).

**Fichiers** : `src/modules/planspiel1215/host/pupitre/{motor.js, MotorPult.jsx}`, `src/modules/zwillingRegler/vernetzung/pultPorten.js` (porte `kette`), `host/pupitre/pupitreDaten.js` (lecture brute `netzVerlauf` jointe), `host/schalter.js` (`pupitreMotorAn`).

**Bancs** : `src/modules/planspiel1215/host/pupitre/__tests__/pupitre-motor-1217.test.jsx`, `pupitre-regeln-1217.test.jsx`, `pupitre-1217.test.jsx`, gardes `planspiel-1215-garde/*`, `host/__tests__/planspiel-1215-sicherheit.test.js`, en `TZ=UTC` et `TZ=Europe/Berlin`.

## Pose N — Empfehlung (DOSSIER, 19.12.2026, ordre COORD 08:38Z)

**Empfehlung: an** — réglage du Netz-Motor et des Ketten, Geschäftsführung seule (`chefin` ET `darf` du serveur), par les gestes existants. Une Probe et un Grund sont exigés avant « Übernehmen » ; il y a un Rückgängig. Rien d'inventé ; la paie n'est jamais réglée (garde-fou Lohn : 0) ; hors R3. Ordre de la Chefin : « depuis le Planspiel régler tout le moteur ».
**À allumer avec** : `planspiel:pupitre_1217` (obligatoire) et `planspiel:pupitre_probe_1218` (la Probe avant chaque réglage).
**Rückweg** : `update public.app_config set value = value - 'planspiel:pupitre_motor_1217' where key = 'read_from';` (les réglages déjà posés restent ; « Rückgängig » les défait).
**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Les Ketten touchent les membres hors paie ; la Projekte-Stufe reste plafonnée à 2 par le serveur (migration 600000 de la pose n).

## Ergänzung K-FICHES (compte 3, 19.12.2026)
- **Standardwerte** : Netz-Motor liest die letzten 28 Einträge des Verlaufs (`steuerungRepository.verlauf(28)`, siehe oben).
