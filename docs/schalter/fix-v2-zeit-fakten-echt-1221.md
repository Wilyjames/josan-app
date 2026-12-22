# fix:v2_zeit_fakten_echt_1221

**Clé** : `read_from["fix:v2_zeit_fakten_echt_1221"]` = "an". Livrée AUS. Agit seulement avec `concept:v2_echte_daten_1217` ET `concept:v2_vier_daten_basis_1220` AN (le bloc réel « Vier Daten je Fakt »). Clé `fix:` : aucune ligne dans plan.js. Client seulement : aucune migration, aucune écriture, aucune lecture de plus.
**Profil** : tout profil qui voit l'écran Zeit du Wochenplan V2 (GF, Einsatzleitung, Verwaltung).
**Rückweg** : clé absente, illisible ou ≠ "an" → l'écran d'hier à l'octet (« Fakten: nicht gelesen »). SQL : `update public.app_config set value = value - 'fix:v2_zeit_fakten_echt_1221' where key = 'read_from';`

**Pourquoi** : recensement C2-NICHT-GELESEN (22.12, app montée, monde PGlite inventé et complet, clés de prod AN), n° 63 : « Fakten: nicht gelesen » sur /plan pour GF, Einsatzleitung et Verwaltung (12 mentions). La liste « Vier Daten je Fakt » de l'écran Zeit (`ansicht/zeit/V2ZeitBand.jsx`) n'a qu'une source de COPIE (`kopie.js`) : en données réelles elle est vide. Les faits réels existent (`zwilling_fakten_lesen`) et un lecteur les montre déjà sous l'écran : `ansicht/zeitluecken1220/vierDaten.js` (clé `concept:v2_vier_daten_basis_1220`).

**Ce que la clé fait** : clé AN, données réelles et bloc réel monté → la ligne vide de la copie dit « Fakten aus den echten Daten: siehe „Vier Daten je Fakt“ weiter unten. » au lieu de « Fakten: nicht gelesen ». Le bloc réel garde sa propre règle (porte absente ou en erreur → « Fakten: nicht gelesen ») : jamais deviné. Copie de référence : inchangée.

**Dépendance** : sans `concept:v2_vier_daten_basis_1220` AN, cette clé ne fait rien. La fiche de cette clé dit « aus tant que la migration n'est pas posée » (docs/plan-1217/compte3/besoins/concept-v2-vier-daten-basis-1220.sql) ; le code marche sans elle (dates absentes : « nicht hinterlegt »). Décision COORD2 : allumer `concept:v2_vier_daten_basis_1220` (et/ou poser sa migration), puis cette clé.

**Fichiers** : `src/modules/v2/ansicht/zeit/faktenEcht1221.js` (nouveau) ; `src/modules/v2/ansicht/zeit/V2ZeitBand.jsx` : 4 lignes complétées en place (import, signature de `ZeitAnsicht`, ligne vide des faits, montage dans `v2ZeitDazu`), 0 ajoutée. Générés : `fichenIndex.json`, `schalterManifest.json`.
**Bancs** : `src/modules/v2/ansicht/zeit/__tests__/zeit-fakten-echt-1221.test.jsx` (UTC et Europe/Berlin) : porte (3 clés « an » strict) ; AUS à l'octet ; AN seule la ligne vide change ; copie inchangée ; hôte (lignes en place).
**Valeurs par défaut posées** : aucune.

## Pose — Empfehlung

**Empfehlung: an** (avec `concept:v2_vier_daten_basis_1220`).
