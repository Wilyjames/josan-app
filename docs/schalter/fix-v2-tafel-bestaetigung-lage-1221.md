# fix:v2_tafel_bestaetigung_lage_1221

**Clé** : `read_from["fix:v2_tafel_bestaetigung_lage_1221"]` = "an". Livrée AUS. Agit seulement avec `concept:v2_echte_daten_1217` AN (données réelles). Clé `fix:` : aucune ligne dans plan.js. Client seulement : aucune migration, aucune écriture en base, aucune lecture de plus (la Tafel lit le résultat que la Lage a déjà reçu de son hôte).
**Profil** : tout profil qui voit le tableau de bord V2 (concept 6.4) sous la Lage ou dans le GF-Cockpit — Geschäftsführung, Administrator, Einsatzleitung.
**Rückweg** : clé absente, illisible ou ≠ "an" → rien n'est gardé, la Tafel est celle d'hier (« Bestätigung des Plans » : nicht gelesen). SQL : `update public.app_config set value = value - 'fix:v2_tafel_bestaetigung_lage_1221' where key = 'read_from';`

**Pourquoi** : recensement C2-NICHT-GELESEN (22.12, app montée, monde PGlite inventé et complet, clés de prod AN) : sur la Lage et le GF-Cockpit, la ligne « Bestätigung des Plans » de la Tafel restait « nicht gelesen » (Zähler, Nenner, quote, puis l'axe « — (Quelle nicht gelesen) · trägt keine Entscheidung ») alors que la Lage, juste au-dessus, lit ces mêmes Schichten et leur confirmation (maillon 3, `lage.einsaetze[].stufen[3]`, résultat déposé par l'hôte Leitstand). Cause : lecteur absent — `tafel/tafelWelt.js` `tafelEingabe` ne remplit que `bedarf`, `dienste` et `dokumente` ; `schichten` n'était jamais donné.

**Ce que la clé fait** :
- `ansicht/lage/V2LageVoll.jsx` (deux lignes complétées) dépose le résultat de la Lage qu'il reçoit déjà dans un relais (`ansicht/tafelBestaetigung1221/relais.js`) ;
- `ansicht/tafel/V2Tafel.jsx` (une ligne complétée, la porte de la Tafel) passe SES options (6.6 Lücke, audit 5.4, fraîcheur) sur sa `quelle` (`tafelOptionen`) ; `ansicht/tafelZusatz/TafelZusatz.jsx` (`useTafelZusatz`) lit le relais et rend la Tafel recalculée avec `schichten` et ces options, recalculée dès que la Lage change ; la ligne épinglée `{ ...bild, ...zusatz }` de V2Tafel fait le reste ; `tafel/tafelWelt.js` (une ligne complétée) : une source qui porte `schichten` remplace la seule ligne « bestaetigung » ;
- `schichten` = les Schichten planifiées de la Lage, même règle que `lage/modell.js#offeneSchichten` : 34,9 % en haut de la Lage = 34,9 % dans la Tafel.
- Jamais un faux chiffre : la porte de confirmation est respectée (`quote/quoteEcht.js#ohneUngeleseneBestaetigung` : porte non chargée → pas de Schichten → « nicht gelesen ») ; copie 17.2 : rien ; aucune Schicht planifiée lue : liste lue et vide.
- Les quatre autres lignes non lues de la Tafel (Nachweis im Zeitraum, Festgestellter Verlust, Mobilisierbare Reserve, Mehrkosten) ne changent pas : aucune source datée ne les porte, « nicht gelesen » y reste vrai.

**Fichiers** : `src/modules/v2/ansicht/tafelBestaetigung1221/bestaetigungLage1221.js`, `…/relais.js` (nouveaux), `src/modules/v2/ansicht/lage/V2LageVoll.jsx`, `src/modules/v2/ansicht/tafel/V2Tafel.jsx`, `src/modules/v2/ansicht/tafel/tafelWelt.js` (lignes complétées seulement), `src/modules/v2/ansicht/tafelZusatz/TafelZusatz.jsx`. Générés : `fichenIndex.json`, `schalterManifest.json`, `src/modules/v2/ansicht/__tests__/_montagesFremd.js` (`node scripts/c2-montages-fremd.mjs`).
**Bancs** : `src/modules/v2/ansicht/tafelBestaetigung1221/__tests__/tafel-bestaetigung-lage-1221.test.jsx` (UTC et Europe/Berlin) : AUS null et Tafel d'hier ; AN 34,9 % comme la Lage, seule la ligne « bestaetigung » change ; porte non chargée → null ; copie → null ; relais AUS ne garde rien ; hôtes épinglés (lignes complétées seulement). Gardes : tafel, tafelZusatz, lage, karte, fermeture, datum-anzeige, montages-c2-1219, audit06-1219, audit54, c2-cles-2bis-1219, architektur, reinheit-paie : verts.
**App montée** (`scripts/c2-nicht-gelesen/bank.mjs`, monde inventé complet, clés de prod AN) : GF, Lage et GF-Cockpit, 390 et 1280, UTC et Berlin (8 relevés) : AUS = avant à l'octet des mentions ; AN : les 3 mentions « Bestätigung des Plans » partent, 0 mention nouvelle, 0 erreur.
**Valeurs par défaut posées** : aucune.

## Pose — Empfehlung

**Empfehlung: an** (avec `concept:v2_echte_daten_1217`, déjà AN en prod).
