# fix:feld_cursor_1223 — un curseur posé dans un champ ne défait plus ce qu'un collègue vient d'y écrire

**Clé** : `read_from["fix:feld_cursor_1223"] = "an"` — **livrée AUS** (absente). Aucune migration, rien sur la paie.

**Rückweg** : « aus » ou absente → le champ d'hier, à l'identique.

**Pourquoi** : mesuré sur la version en service (c38833ce6b3), sans aucune coupure : B a seulement le curseur dans « Ansprechpartner » et ne tape rien ;
A change ce champ ; B clique ailleurs → l'ancien texte repart au serveur et efface celui de A, sans un mot. Le champ gardait son texte dès qu'il avait
le focus, et la sortie prenait la différence pour une saisie.

**Ce que fait la clé** (`feldHaelt`, `src/lib/geduldigesFeld.js`) : sans frappe, le champ suit la valeur du serveur même avec le curseur dedans. Dès
qu'on a tapé, rien ne change : le texte reste et la collision se dit. Vaut pour tous les champs `GeduldigesFeld`, pas seulement le Wochenplan.

**Empfehlung: an**

**Banc** : `src/lib/__tests__/feld-cursor-1223.test.js`.
