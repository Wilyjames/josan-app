# fix:planspiel_innen_verwaltung_lesen_1220

**Clé** : `read_from["fix:planspiel_innen_verwaltung_lesen_1220"]` = "an". Livrée AUS.
**Profil** : jedes Büro-Profil mit Planspiel, das die Ansicht des Lesers hat — Verwaltung („dokumente“ oder „stamm“), Material nur mit dem Bildschirm „PSA & Kleidung“ (`psakleidung`) — „Mein Zwilling“, Reiter „Planspiel“, Inneres eines Elements. Ein Mitarbeiter hat kein Planspiel. Wirkt nur mit `planspiel:innen_quellen_1218` (Quellen der Inneren) UND dem jeweiligen `planspiel:innen_verwaltung_1218` / `planspiel:innen_material_1218`.
**Rückweg** : clé absente, illisible ou différente de "an" → `host/innenQuellenJe.js#innenQuellenJe` ne consulte pas la lecture ajoutée : le plan de lecture est celui d'avant, l'objet reçu est rendu tel quel, rien n'est lu, l'intérieur est celui d'avant, à l'octet (banc ①, empreintes de l'état 437ee538df, TZ=UTC et TZ=Europe/Berlin).

**Pourquoi** : rapport `docs/plan-1217/audit/PLANSPIEL-PROD-1220.md` § 2.3 et § 4, point 11 (manque de type c) — `verwaltungRepository.uebersicht()` fusionne la Personalakte ; l'hôte ne l'appelait donc pas (`NICHT_HIER.verwaltung` et `.schulungen` de `innenQuellenJe.js`), et l'intérieur Verwaltung (34 éléments) et la partie PSA de Material (27) restaient vides en prod : « nicht gelesen » pour toujours.

**Ce que fait la clé** : à l'ouverture d'un intérieur Verwaltung ou Material, l'hôte lit `state:verwaltung` UNE fois (`sGet`, la porte de lecture de l'app, les droits serveur de l'écran Verwaltung) et passe un EXTRAIT à liste blanche sous le nom `verwaltung` que le lecteur attend, avec l'heure de lecture (tampon `Stand hh:mm`). L'extrait contient aussi les `schulungen` (id, personne, date, échéance), pour le lot suivant (QM) ; aucun lecteur ne les reçoit ici.
- Verwaltung reçoit `typen` (nom, Pflicht) et `dokumente` (type, statut de contrôle, date d'émission, échéance).
- Material reçoit `psaArtikel` (nom, catégorie, taille, stock, minimum, unité, remises agrégées : quantité, déduite, rendue) et `psaBestellungen` (article, quantité, état, date).
- Lecture non sûre (réseau, droit refusé, lecture tombée) → source non posée → « nicht gelesen », jamais 0. Registre absent sur le serveur ou tables vides → liste vide : « 0 … » réel, pas un défaut.

**Ce que la clé ne fait PAS** : jamais `state:personalakte` ; jamais le fichier, son nom, la note, la note de contrôle (`dateiId`, `fname`, `notiz`, `pruefung.notiz`) ; jamais un type médical ni ses documents ; jamais un coût, un prix, un montant, un fournisseur, ni la remise de PSA à une personne (nom + taille) ; jamais de paie ni de Projekte ; aucune écriture, aucun rpc, aucune file d'envoi, aucune minuterie, aucun Schicht-Abgleich. Aucun fichier épinglé touché (`PlanspielTor.jsx`, `App.jsx` inchangés ; `styles.js` inchangé). Le lecteur garde ses règles : un Mitarbeiter ne voit que SES documents, les types sensibles sont retirés une seconde fois, aucune ville, aucun id technique à l'écran.

**Fichiers** : `src/modules/planspiel1215/host/verwaltungLesen1220.js` (nouveau : la clé, l'extrait, la lecture, `jeNeuBauen`) ; `src/modules/planspiel1215/host/innenQuellenJe.js` (lignes complétées : import, le plan ajouté). `fichenIndex.json` et `schalterManifest.json` : à régénérer au train (scripts C).

**Bancs** : `src/modules/planspiel1215/host/__tests__/verwaltung-lesen-1220.test.jsx` (① AUS = l'octet d'avant pour Verwaltung ×2 profils et Material, aucune lecture ; ② AN : Verwaltung et PSA se remplissent, rien du sensible à l'écran, Material sans l'écran PSA ne lit pas ; ③ lecture tombée → « nicht gelesen », registre vide → 0 réel ; ④ liste blanche ; ⑤ un seul `sGet`, sur `state:verwaltung`, jamais `state:personalakte`, lecture non sûre → null ; ⑥ le fichier n'a aucune écriture, aucun import hors lecture). Existants relancés : `host/__tests__/innen-quellen-je-1218.test.js`, `host/__tests__/innen-quellen-stempel-1218.test.jsx`, `lesen/innen/__tests__/verwaltung.test.js`, `lesen/innen/__tests__/material.test.js`.

**Valeurs par défaut posées** : aucune (aucune ligne écrite en base ; aucune migration).

## Pose — Empfehlung (ordre COORD2 n°71, 20.12.2026)

**Empfehlung: an** — rend réels l'intérieur Verwaltung et la partie PSA de Material, en lecture seule, sans Personalakte. Rien d'inventé : « nicht gelesen » quand la lecture manque, « 0 … » quand le registre est vide. Hors R3.
**À allumer avec** : `planspiel:innen_quellen_1218` (la porte des Quellen) ; sans elle, la clé n'agit pas. N'agit que sous `concept:planspiel_1215` (déjà « an » en prod) et avec `planspiel:innen_verwaltung_1218` / `planspiel:innen_material_1218` (déjà « an » depuis n°65). Suite : `fix:planspiel_innen_qm_lesen_1220` (QM, Schulungen) lit le même extrait.
**Rückweg** : `update public.app_config set value = value - 'fix:planspiel_innen_verwaltung_lesen_1220' where key = 'read_from';`
**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Ne lit aucun montant ni aucune paie ; ni projet.
