# planspiel:innen_modell_1222

**Clé** : `read_from["planspiel:innen_modell_1222"]` = "an". Livrée AUS. Clé commune des intérieurs dessinés (contrat `docs/plan-1217/compte2/CONTRAT-INNEN-1222.md` du bus).
**Profil** : tout profil qui ouvre un lieu ayant un bâtiment dessiné et le droit de son écran. Ce lot : l'Einsatzleitung (droit de l'écran Wochenplan). Les autres lieux gardent la vue d'hier.
**Rückweg** : clé absente, illisible ou ≠ "an" → `innenLesen` rend l'intérieur d'hier à l'octet, rien n'est chargé ni posé. SQL : `update public.app_config set value = value - 'planspiel:innen_modell_1222' where key = 'read_from';`

**Prérequis** : les intérieurs du Planspiel et ceux des profils (AN en prod). Les sources (Fuhrpark, Fahrgemeinschaft, Unterkunft, Kraftstoff, Abwesenheiten) viennent par leurs clés de lecture existantes ; l'une absente = « nicht gelesen ».

**Pourquoi** : ordre du Chef, 22.12, 09:08Z : « Les intérieurs doivent être des dessins comme dans le Planspiel : l'intérieur d'un bâtiment normal, avec les vraies données. »

**Ce que la clé fait** :
- Le toit s'ouvre : même perspective et mêmes couleurs que la ville. Une pièce par étape du travail, un couloir de l'une à l'autre, le chemin de l'entrée à la sortie. Einsatzleitung : Bedarf, Besetzung, Bestätigung, Bereitstellung, Durchführung, Nachweis.
- Les objets LUS sont dans la pièce de leur étape : Schicht avec ses personnes, personne libre, véhicule, logement. Bloqué = devant une porte fermée, avec la raison. Plus de quatre objets : un groupe avec son nombre ; la pièce s'ouvre en entier. Le tableau au mur porte une carte par Schicht lue ; aucun autre meuble ne porte de donnée.
- Toucher un objet ou une pièce : ses liens s'allument, sa fiche s'ouvre (cause, responsable, délai, heures, gestes de son ÉTAT, son chemin, ses conditions, les cinq questions). Un geste ouvre le vrai écran sans recharger ; « Zurück zur Einsatzleitung » ou le Retour du navigateur ramènent au même objet. L'entrée et la sortie mènent aux bâtiments voisins.
- Téléphone : le même bâtiment, on glisse, on zoome (boutons ou deux doigts).
- Rien n'est retiré : « Alle bisherigen Angaben zu diesem Ort » ouvre la vue d'hier du même lieu, complète ; « Einstellen » reste en haut.

**Rien d'inventé, rien d'écrit** : une source absente = « nicht gelesen » ; aucune écriture ; aucun motif d'absence, aucun montant.
**Limites dites** : Freigegeben, Bilanz, Eingewiesen et System ne sont pas lus par Schicht. Le Wochenplan s'ouvre sur la semaine et la ligne de la Baustelle ; les autres écrans n'ont pas d'adresse par objet et s'ouvrent sur leur liste.

**Fichiers** : `src/lib/planspielInnenModell1222.js` ; `lesen/innen/modell1222/` (`_vertrag.js`, `register.js`, `einsatzWoche.js`, `einsatzleitung.js`, `bild/`) ; `host/innenModell1222.js`, `host/Modell1222Ansicht.jsx`, `host/innenModellEinsatz1222.js`, `host/rueckweg1222.js` ; retouches : `host/innen.js`, `host/innenAnsichten.js`, `univers/UniversAnsicht.jsx` (export de la barre).
**Un domaine de plus** : un fichier `modell1222/domaenen/<domaene>.js` qui exporte `modell` ; `vertragFehler` (`_vertrag.js`) le contrôle.
**Bancs** : `modell1222/__tests__/einsatzleitung.test.jsx` ; `__tests__/innen-modell-1222-szene.mjs` (Chromium : clavier, étiquettes, mouvement, captures) ; `__tests__/innen-modell-1222-app.mjs` (vraie app sur un monde inventé : aller, retour, clé AUS).
**Captures** (données inventées) : `docs/captures/interieurs-1222/`.
**Valeurs par défaut posées** : aucune.

## Pose — Empfehlung

**Empfehlung: aus** jusqu'à l'accord du Chef sur l'image complète, puis an.
