# planspiel:innen_modell_einsatzleitung_1222

**Clé** : `read_from["planspiel:innen_modell_einsatzleitung_1222"]` = "an". Livrée AUS.
**Profil** : tout profil qui ouvre l'intérieur « Einsatzleitung » du Planspiel ET a le droit de l'écran Wochenplan (`plan`). Les autres gardent la vue d'hier.
**Prérequis** : `planspiel:innen_ansicht_1218` et `planspiel:innen_profile_1218` (AN en prod). Les sources Fuhrpark, Fahrgemeinschaft, Unterkunft, Kraftstoff, Abwesenheiten viennent par les clés de lecture existantes ; une clé absente = « nicht gelesen ».
**Rückweg** : clé absente, illisible ou ≠ "an" → `innenLesen` rend l'intérieur d'hier, rien n'est chargé ni posé, le bouton « Zurück zur Einsatzleitung » n'existe pas. SQL : `update public.app_config set value = value - 'planspiel:innen_modell_einsatzleitung_1222' where key = 'read_from';`

**Pourquoi** : avis du Chef (22.12) : les intérieurs ne sont pas dignes d'un jumeau numérique (une tour et des cubes sans nom). UN intérieur modèle, mené à fond ; les autres attendent son avis.

**Ce que la clé fait** :
- La semaine est un lieu : une voie par Baustelle, une colonne par jour ; sur la voie, les Schichten avec leurs personnes nommées, leur véhicule, leur logement ; dessous Mannschaft, Fahrzeuge, Unterkünfte. Ce qui bloque est en rouge et en tête. Au téléphone : un jour à la fois.
- Toucher un objet allume ses liens, ses maillons de l'heure (7) et, pour une Schicht, ses conditions (8), avec le profil qui les tient.
- La fiche répond aux cinq questions ; chaque point porte sa cause, son responsable, son délai, ses heures.
- Les gestes viennent de l'ÉTAT de l'objet et des droits de celui qui regarde (sans le droit : le nom de celui qui le tient). Un geste ouvre le vrai écran sans recharger ; « Zurück zur Einsatzleitung » ou le Retour du navigateur ramènent au même objet, fiche ouverte.
**Rien d'inventé, rien d'écrit** : une source absente = « nicht gelesen » ; aucune écriture ; aucun motif d'absence, aucun montant.

**Limites dites** : Freigegeben, Bilanz, Eingewiesen et System ne sont pas lus par Schicht (« nicht gelesen »). Le Wochenplan s'ouvre sur la semaine et la ligne de la Baustelle ; les écrans Fuhrpark, Unterkunft, Bestätigung, Durchführung et Leistungsnachweise n'ont pas d'adresse par objet : ils s'ouvrent sur leur liste.

**Fichiers** : `src/lib/planspielInnenModell1222.js`, `lesen/innen/leitung/einsatzModell1222.js` (pur), `lesen/innen/ansicht/leitung/` (vue, dessins, feuille), `host/innenModellEinsatz1222.js` (lectures), `host/rueckweg1222.js` (aller et retour) ; retouches : `host/innen.js`, `host/innenAnsichten.js`, `host/PlanspielTor.jsx`, `univers/UniversAnsicht.jsx` (export de la barre).
**Bancs** : `lesen/innen/ansicht/leitung/__tests__/einsatzModell1222.test.jsx` ; `__tests__/innen-modell-1222-szene.mjs` (Chromium : clavier, largeur, mouvement, captures) ; `__tests__/innen-modell-1222-app.mjs` (vraie app sur un monde inventé : aller, retour, clé AUS).
**Captures** (données inventées) : `docs/captures/interieurs-1222/`.
**Valeurs par défaut posées** : aucune.

## Pose — Empfehlung

**Empfehlung: aus** jusqu'à l'avis du Chef sur les captures, puis an.
