# fix:planspiel_nicht_eingetragen_1222

**Clé** : `read_from["fix:planspiel_nicht_eingetragen_1222"]` = "an". Livrée AUS. Clé `fix:` : aucune ligne dans plan.js. Client seulement : aucune migration, aucune lecture de plus, aucune écriture, aucun droit élargi.
**Profil** : tout profil qui ouvre un intérieur du Planspiel (`planspiel:innen_1218`).
**Rückweg** : clé absente, illisible ou ≠ "an" → chaque intérieur dit exactement ce qu'il disait hier. SQL : `update public.app_config set value = value - 'fix:planspiel_nicht_eingetragen_1222' where key = 'read_from';`

**Pourquoi** (lu dans le code, h92) : dans les intérieurs de la ville, un champ vide d'une ligne LUE s'affichait « nicht gelesen » : un Fahrzeug sans date de TÜV, un Projekt sans Kunde, un Artikel sans Mindestbestand, une Schicht sans Uhrzeit. L'app a pourtant bien lu la fiche ; personne n'a rempli le champ. Le lecteur cherche alors une panne au lieu de compléter la fiche.

**Ce que la clé fait** (`lesen/innen/_innen.js#leerWort`) : ces champs disent « nicht eingetragen » dans dix intérieurs — Fuhrpark, Kraftstoff, Material, Unterkunft, Fahrgemeinschaft, Projekte, Finanzen, QM, Anträge, Wochenplan.
« nicht gelesen » reste quand : la source est tombée ou refusée ; la ligne lue ne porte pas le champ (un droit a pu le retirer) ; la valeur est illisible. Jamais un 0 à la place.

**Fichiers** : `lesen/innen/_innen.js` et les dix lecteurs du même dossier. Générés : `fichenIndex.json`, `schalterManifest.json`.
**Banc** : `lesen/innen/__tests__/nicht-eingetragen-1222.test.js` (UTC et Europe/Berlin).
**Valeurs par défaut posées** : aucune.

## Pose — Empfehlung

**Empfehlung: an.**
