# fix:quellen_widerspruch_1219

**Clé** : `read_from["fix:quellen_widerspruch_1219"]` = "an", lue dans la carte passée par l'hôte (option `readFrom` de `zeit/widerspruch.js#widersprueche`). Livrée AUS.
**Profil** : jedes Profil, dem Quellen des Zwillings gezeigt werden (Lage, Vergleich) — heute ruft noch kein Bildschirm den Detektor auf.
**Rückweg** : clé absente, illisible ou différente de "an" → `widersprueche` rend [] et `mitWiderspruch` rend les mêmes objets : rien n'est marqué, l'app est celle d'avant ; banc ①.

**Pourquoi** : CORRECTIONS-AUDIT A20 (DOSSIER 13-22) — aucun détecteur de sources contradictoires : `zeitachse.quelleBewerten` savait dire « widerspruch », mais rien ne posait `widerspruch`.

**Ce que fait la clé** (nouveau `src/modules/v2/zeit/widerspruch.js`) :
- `widersprueche(lesungen)` : pour chaque fait lu par au moins deux sources, deux valeurs différentes (tolérance pour un nombre) → un constat avec **les deux sources, leur valeur et leur heure de lecture** (« Stand 09:00 » le jour même, sinon la date ; inconnue → « Stand nicht gemessen ») ; ni choix silencieux, ni moyenne ; la dernière lecture de chaque source compte ;
- `widerspruchText` : « Widerspruch · <Gegenstand>: 4 (Einsatztabelle, Stand 10:30) ≠ 6 (Wochenplan, Stand 09:00) · Abgleich nötig » ;
- `mitWiderspruch(quellen, befunde)` : les sources en cause reçoivent `widerspruch: true` → quelleBewerten « widerspruch » → la conclusion qui en dépend est « ausgesetzt » (13.3).
- Une lecture sans valeur n'est pas une contradiction (« nicht gelesen ») ; une source protégée (`erlaubt: false`) n'est jamais comparée ni nommée.

**Ce que la clé ne fait PAS** : aucune lecture, aucune écriture, aucune horloge, aucun fichier existant modifié ; aucun écran branché ; aucune paie.

**Banc** : `src/modules/v2/zeit/__tests__/a16-a20-quellen-1219.test.js` (A20 ①–④).
