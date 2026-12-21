# concept:v2_modell_ebenen_1219 — V2 · niveaux du modèle, cinq raisons avant décision, schéma « Warum? » côté moteur (compte 2, C2-MODELL)

**Clé** : `read_from["concept:v2_modell_ebenen_1219"] = "an"` — AUS par défaut. Lue par `src/modules/v2/modell/schalterEbenen.js` (`v2ModellEbenenAn`).
**Empfehlung: an** — les moteurs sont purs, sans écriture ni réseau ; aucun réglage à faire par l'utilisateur.

**Profil** : kein Bildschirm — alle Profile des Büros über die künftigen V2-Hosts; die Anzeige „Warum?" bleibt beim Bildschirm `ansicht/warum` (Konto 1) und läuft über den Rechtefilter der V2 (`src/modules/v2/anschluss/sicht.js`).

**Rückweg** : clé absente ou ≠ "an" → aucun hôte n'appelle les moteurs ; `dossier/index.js` et `modell/index.js` ne les réexportent pas → app identique à l'octet (banc `modell/__tests__/schalter-ebenen-1219.test.js`).
En base : rien n'est écrit, aucune migration ni table — après l'arrêt de la clé, rien ne reste et rien n'est à défaire.

## Ce que la clé ouvre
- **Concept 5.1 · `modell/ebenen.js`** : les 14 niveaux du tableau 5.1 (identité, faits, relation, moteur V2 qui tient la règle) ;
  `ebenePruefen` (geprüft / offen / unbekannt, jamais inventé), `modellStand` (« nicht gelesen » pour un niveau vide),
  `dokumentBedingt` (une vacation devient conditionnelle avant le jour d'expiration), `fahrzeugDoppelt` (deux trajets
  incompatibles). Le motif d'absence et la ville d'un Mitarbeiter ne sont jamais conservés : seulement « abwesend ».
  Banc : `modell/__tests__/ebenen-1219.test.js`.
- **Concept 3.2 · `modell/fuenfGruende.js`** : les cinq raisons A–E réunies en un contrôle avant décision (affectation
  commune, jours communs, nuitées-personnes, gain mesuré avant/après, deux preuves début/résultat). Une raison sans données
  reste « nicht gemessen », jamais « ok ». Banc : `modell/__tests__/fuenf-gruende-1219.test.js` (cas chiffrés du concept).
- **Concept 5.2 · `dossier/warumSchema.js`** (ajout dans dossier, aktiviert : aucun fichier existant modifié) : amont
  (contrat, lot, besoin, engagement), conditions de la vacation par famille, réserve partagée, suite (exécution, LN,
  validation, bilan ; facture, encaissement — « nicht gemessen » si rien n'est relié), clic sur le véhicule, source de
  chaque conclusion, retour au point de départ. Banc : `dossier/__tests__/warum-schema-1219.test.js`.
- **Concept 3.3** : les six essais sont déjà rejoués par `l0/__tests__/sechs-versuche.test.js` (non refait).

## Valeurs par défaut posées (sources)
- États : `geprueft` / `offen` / `unbekannt` = `dossier/beziehung.js` PRUEFUNGEN (concept 5.2 « vérifiées, ouvertes et inconnues »).
- Validité d'un document : jusqu'à 24:00 Europe/Berlin du jour `gueltigBis` (kern/zeit.js `berlinMinuten`, concept 5.1).
- Seuils des raisons A–C : ceux de `l0/regeln.js` (aktiviert, inchangé) ; D : gain seulement si mêmes engagements avant/après
  (concept 3.2 D) ; E : « ok » seulement exécution attestée (T-A `bestaetigt` daté) ET résultat mesuré (concept 3.2 E).
- Aucun signal créé : rien à relier dans `signale1216/signalPlan.js`.

**Lohn/Projekte : manuell, auf Wunsch des Chefs** — aucun moteur de cette clé n'écrit ni ne déclenche rien sur la paie ou les projets.
