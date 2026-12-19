# fix:schluss_veraltet_1219

**Clé** : `read_from["fix:schluss_veraltet_1219"]` = "an", lue dans la carte que l'hôte passe à `zeit/lage.js#abhaengigeSchluesse` (option `readFrom`). Livrée AUS.
**Profil** : jedes Profil, dem eine Schlussfolgerung des Zwillings mit ihren Quellen gezeigt wird (Lage, Vergleich) — heute ruft noch kein Bildschirm `abhaengigeSchluesse` auf.
**Rückweg** : clé absente, illisible ou différente de "an" → `abhaengigeSchluesse` rend exactement le résultat d'avant (tout état ≠ « gelesen » = « wartet ») ; banc ①.

**Pourquoi** : CORRECTIONS-AUDIT A16 (DOSSIER 13-21) — une source PÉRIMÉE mettait une décision « en attente » au lieu de l'invalider ; la règle du ch. 13.3 (`zeit/audit13.js#schluesseNachQuellen`) n'avait aucun appelant.

**Ce que fait la clé** : les états des sources passent par `schluesseNachQuellen` (nouveau `zeit/schlussFolge.js`, la règle n'est pas recopiée) :
- veraltet + condition ferme (`braucht: [{ quelle, fest: true }]`) → **ungültig** ; veraltet sans condition ferme → gilt, « nur Geschichte » dit ;
- widerspruch → ausgesetzt (Abgleich nötig) ; teilweise → begrenzt ; nicht gelesen → wartet ; nicht erlaubt → wartet, sans nommer la source.

**Fichiers** : `src/modules/v2/zeit/schlussFolge.js` (nouveau) ; `zeit/lage.js` : 2 lignes complétées (import, première ligne de `abhaengigeSchluesse`), aucune ajoutée.

**Ce que la clé ne fait PAS** : aucune lecture, aucune écriture, aucune horloge ; aucun écran branché (aucun appelant aujourd'hui) ; aucune paie.

**Banc** : `src/modules/v2/zeit/__tests__/a16-a20-quellen-1219.test.js` (A16 ①–⑤).
