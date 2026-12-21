# concept:vernetzung_1217

**Clé** : `read_from["concept:vernetzung_1217"]` = "an". La clé est AUS par défaut. C'est la clé maîtresse de la VERNETZUNG (`docs/ablaeufe-1217/VERNETZUNG.md`) : chaque lot V2–V12 a en plus sa propre clé (`vernetzung:<lot>_1217`) et n'agit que si les deux sont « an ».

**Profil** : Kein Bildschirm: Hauptschalter der Vernetzung (eine Lesefunktion für Client und Server, ohne eigenen Aufrufer); wirkt nur zusammen mit den Schaltern der einzelnen Lots. Rechte unverändert.

**Pourquoi** : le niveau d'autonomie vit aujourd'hui à quatre endroits qui ne se parlent pas (Katalogzeile, domaine de l'autopilote, Netz-Steuerung 0–3, constantes de `katalog.js`). Les dissections D1–D5 et D-LOHN montrent que presque aucun réglage n'agit (2 245 « Regler ohne Wirkung »). Il faut un seul point de lecture.

**Lot V1 (17.12.2026)** — le lecteur unique, sans appelant :
- client : `src/lib/vernetzung/stufe.js` (`stufeFuer`, pur) et `src/lib/vernetzung/domaenen.gen.js` (généré par `scripts/vernetzung/domaenen-bauen.mjs` depuis `docs/ablaeufe-1217/KATALOG.json`) ;
- serveur : `public.vernetzung_stufe` et `public.vernetzung_netz_zu_stufe` (migration ÉCRITE `20261217120000_vernetzung_stufe.sql`, inverse `supabase/rollback/20261217120000_vernetzung_stufe_inverse.sql`) ; additive, aucune table, aucune clé lue, fermée à anon et authenticated.
- Ordre : pas → Katalogzeile → Ablauf → chaîne → domaine → défaut ; plafond : ligne Netz (paie 0, autre Schutz 2, sinon 4), sinon `zwilling_autonomie_grenze`, sinon paie 0. Netz 0–3 → 0, 2, 4, 4 (3 = 4 sans Einspruch).

**Ce que la clé ne fait PAS seule** : rien. Chaque lot n'agit qu'avec sa propre clé en plus. V1 n'a aucun appelant.

**Lot V2 (17.12.2026)** : les quatre lecteurs passent par le lecteur unique sous `vernetzung:leser_1217` (fiche `docs/schalter/vernetzung-leser-1217.md`). Importeurs de `src/lib/vernetzung/` : liste FERMÉE dans `stufe-v1.test.js`. La migration `20261217120100` lit cette clé maîtresse (`vernetzung_leser_an`), d'où son entrée dans `ETAT-CIBLE.json`.

**Retour en arrière** : clé absente → rien ne change. La migration s'enlève par son inverse (deux `drop function`).

**Bancs** (UTC et Europe/Berlin) : `src/lib/vernetzung/__tests__/stufe-v1.test.js` (client) et `stufe-v1-pglite.test.js` (monde PGlite, toutes les migrations) rejouent les mêmes 17 cas (`_faelle-v1.js`) : serveur = client = attendu.

**Lot V3 (17.12.2026)** : les Schutz deviennent des Regler, sous `vernetzung:schutz_regler_1217` (fiche `docs/schalter/vernetzung-schutz-regler-1217.md`). La table `zwilling_schutz_regler` porte 388 lignes d'inventaire et 6 plafonds lus.

**Lot V4 (17.12.2026)** : héritage le long des chaînes (88 chaînes), sous `vernetzung:kette_1217` (fiche `docs/schalter/vernetzung-kette-1217.md`).

**Lot V5 (17.12.2026)** : exécuteurs communs des niveaux 2, 3 et 4 (ordres, Ja, Einspruch, Rückgängig, tic), sous `vernetzung:ausfuehrer_1217` (fiche `docs/schalter/vernetzung-ausfuehrer-1217.md`).
