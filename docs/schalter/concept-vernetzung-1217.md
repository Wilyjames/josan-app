# concept:vernetzung_1217

**Clé** : `read_from["concept:vernetzung_1217"]` = "an". La clé est AUS par défaut. C'est la clé maîtresse de la VERNETZUNG (`docs/ablaeufe-1217/VERNETZUNG.md`) : chaque lot V2–V12 a en plus sa propre clé (`vernetzung:<lot>_1217`) et n'agit que si les deux sont « an ».

**Pourquoi** : le niveau d'autonomie vit aujourd'hui à quatre endroits qui ne se parlent pas (Katalogzeile, domaine de l'autopilote, Netz-Steuerung 0–3, constantes de `katalog.js`). Les dissections D1–D5 et D-LOHN montrent que presque aucun réglage n'agit (2 245 « Regler ohne Wirkung »). Il faut un seul point de lecture.

**Lot V1 (17.12.2026)** — le lecteur unique, sans appelant :
- client : `src/lib/vernetzung/stufe.js` (`stufeFuer`, pur) et `src/lib/vernetzung/domaenen.gen.js` (généré par `scripts/vernetzung/domaenen-bauen.mjs` depuis `docs/ablaeufe-1217/KATALOG.json`) ;
- serveur : `public.vernetzung_stufe` et `public.vernetzung_netz_zu_stufe` (migration ÉCRITE `20261217120000_vernetzung_stufe.sql`, inverse `supabase/rollback/20261217120000_vernetzung_stufe_inverse.sql`) ; additive, aucune table, aucune clé lue, fermée à anon et authenticated.
- Ordre : pas → Katalogzeile → Ablauf → chaîne → domaine → défaut ; plafond : ligne Netz (paie 0, autre Schutz 2, sinon 4), sinon `zwilling_autonomie_grenze`, sinon paie 0. Netz 0–3 → 0, 2, 4, 4 (3 = 4 sans Einspruch).

**Ce que la clé ne fait PAS (V1)** : rien. Aucun fichier de l'app n'importe `src/lib/vernetzung/`, aucune fonction serveur n'appelle `vernetzung_stufe` : clé AUS ou AN, l'app est identique. Les lecteurs d'aujourd'hui sont branchés par V2 (`vernetzung:leser_1217`).

**Retour en arrière** : clé absente → rien ne change. La migration s'enlève par son inverse (deux `drop function`).

**Bancs** (UTC et Europe/Berlin) : `src/lib/vernetzung/__tests__/stufe-v1.test.js` (client) et `stufe-v1-pglite.test.js` (monde PGlite, toutes les migrations) rejouent les mêmes 17 cas (`_faelle-v1.js`) : serveur = client = attendu.
