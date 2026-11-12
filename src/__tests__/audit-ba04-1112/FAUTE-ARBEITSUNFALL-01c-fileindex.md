# FAUTE-ARBEITSUNFALL-01c · state:fileindex liste la photo d'une blessure (src/lib — pour A.chef-lib)

- **Gravité :** moyenne. Après le correctif serveur 418640 sous AN, l'id se voit encore mais le contenu ne se lit plus. Avant 418640, elle est HAUTE, voir FAUTE-ARBEITSUNFALL-01.
- **Fichier:ligne :** `src/lib/files.js` l.31-36 (`saveFile`) → `dateiIndexieren` (l.135-157). Tout dépôt `file:<id>` ajoute son id à `state:fileindex`, l'index commun du backup.
- **Geste :** un MA déclare un accident avec photo (`ArbeitsunfallMelden.jsx` sur 308c57ca17, `anhangOderOhneNetz("unfall-" + uuid)`).
- **Obtenu :** les 11 profils Dispo sans `lesen.verbandbuch` lisent `state:fileindex` et y voient l'id `unfall-<uuid>`. L'id dit lui-même qu'il s'agit d'un accident : c'est une pièce de santé, nommée.
- **Attendu :** une pièce de santé (photo d'accident, et selon A les AU/Atteste) n'apparaît pas dans un index lisible par tous les Dispo. Il faut soit un index à part, soit pas d'index pour ces préfixes, soit un index filtré par le juge des fichiers.
- **Cause :** `saveFile` indexe sans distinguer le genre de pièce ; `state:fileindex` est lu par les 15 Dispo.
- **Correction (1-3 lignes, A.chef-lib) :**
  - option `saveFile(id, f, { ohneIndex: true })`, ou préfixe `unfall-` exclu dans `dateiIndexieren` ;
  - le backup prend ces pièces par le registre (`arbeitsunfaelle.foto_datei`) ;
  - ou bien le serveur projette `state:fileindex` sans les ids que le juge refuse.
- **AUS :** oui. Sous `ma:arbeitsunfall` AUS, rien n'est déposé. Avec le repli (a) `m1/fix-arbeitsunfall-01-1112` @05f3c72e71, aucune photo ne part, même sous AN. Le point ne revient que si le champ photo revient.
- **Banc rouge :** `src/__tests__/audit-ba04-1112/faute-arbeitsunfall-01-foto.rouge.test.js`, test 3, « hors lesen.verbandbuch, personne ne voit l'id « unfall-… » dans state:fileindex » : 11 profils en trop.
- **Connue ?** Non. Seule ma note …fq6s l.40 (RENDU t01) en parlait.
