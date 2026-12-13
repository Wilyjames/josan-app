# zwilling:eine_verteilung_1213

**Clé** : `read_from["zwilling:eine_verteilung_1213"] = "an"` (AUS par défaut). Z1 · HF4, contre-audit de la section
« Mission Z1 » (tableau final, lignes 181-182 ; AUFTRAG-Z1 §4 étape 1 : « une seule fonction de distribution côté serveur…
les quatre mécanismes lisent cette fonction »). Suppose `zwilling:katalog_verteilung_1213` allumée (le catalogue lu).

**Pourquoi** : la règle « quels profils un compte porte pour la distribution » est la fonction serveur
`zwilling_verteil_profile` (121300 ; avec `fix:nur_hauptprofil_1213` : le Träger résolu — choisi par la propriétaire, sinon
profil principal, sinon secondaire hors direction). Meine Schritte (`zwilling_meine_ablaeufe`), la Vertretung
(`zwilling_vertreten_von`) et les cloches la lisent au serveur. Le Kompass et la bande « Josan denkt mit », eux, la
refaisaient dans le navigateur avec le seul profil de session (`stand.js` `empfangsProfile`) : un compte que la propriétaire
choisit comme Träger d'un autre profil ne recevait pas, dans sa file, ce que le serveur lui donne ailleurs.

**Ce qui change, clé AN** :
- serveur (`20261213690000_zwilling_eine_verteilung.sql`) : `zwilling_katalog_stand()` rend en plus `meine` =
  `zwilling_verteil_profile(moi)` ; le reste de la sortie est celui d'hier ;
- client (`src/modules/zwillingRegler/stand.js`) : quand le profil calculé est l'un de MES profils de distribution selon le
  serveur, il reçoit au nom de tous ceux-là, et des profils qu'ils couvrent en Vertretung. La règle est LUE, plus refaite.
  Un autre profil (aperçu, Leitung qui regarde un profil) : la ligne d'hier.

**Ce qui ne change pas** : les droits (`regelDarf` sur le profil réel), les faits de paie et d'absence
(`ZWILLING_GESCHUETZT` : jamais au-delà de l'écran d'origine), le catalogue (aucune ligne modifiée, `eig` intouché),
aucune lecture de `droles` ni de `.drole` dans le SQL neuf (garde transversale HF2), aucune table de paie lue.

**Clé AUS** : `zwilling_katalog_stand()` rend sa sortie d'hier à l'octet, `stand.js` ne lit ni ne garde `meine` :
`empfangsProfile` rend exactement ce qu'il rendait.

**Bancs** : `src/modules/zwillingRegler/__tests__/eine-verteilung-1213-pglite.test.js` (AUS à l'octet ; AN `meine` =
`zwilling_verteil_profile` avec et sans `fix:nur_hauptprofil_1213`, Träger choisi par la propriétaire ; inverse),
`src/modules/zwillingRegler/__tests__/eine-verteilung-1213.test.js` (stand.js : AUS identique, AN la règle lue).

**Limite nommée** : le moteur des Abläufe du Netz ne lit pas le catalogue (il distribue par Funktion) ; il n'est filtré
qu'à l'affichage de « Meine Schritte » (étape 8). Le faire lire la règle demande de toucher au moteur du Netz (session N1).

**Inverse** : `supabase/rollback/20261213690000_zwilling_eine_verteilung_inverse.sql`.
