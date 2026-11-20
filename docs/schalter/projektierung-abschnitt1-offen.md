# projektierung:abschnitt1_offen

- **Carte** : `read_from` (app_config), valeur `"an"`. Absente = éteinte. Dépend de `projektierung:modul`.
- **Lecteur** : `abschnitt1OffenAn()` — `src/modules/projektierung/schalter.js`. Pas de lecteur serveur.
- **AN** : dans l'Abschnitt 1 « Auf- und Abbau Feste Absperrung » (`FaAbschnitt1.jsx`) et « Auf- und Abbau Lf-Signale »
  (`LfAbschnitt1.jsx`), TOUTES les lignes sont des champs de saisie, et les points d'un plan Lf aussi. Le bouton
  « Angaben ändern » disparaît ; une phrase dit que chaque valeur est une proposition. Les valeurs proposées restent
  celles de la maison, pré-remplies ; « Vorschlag wiederherstellen » y revient.
- **AUS** : l'écran d'avant — les valeurs proposées se lisent, « Angaben ändern » les ouvre.
- **Ce qui ne change pas** : les valeurs proposées, le calcul, le PDF, ce que le dossier garde (optionen.faAbschnitt1,
  optionen.lfAbschnitt1). Un dossier archivé reste fermé.
- **Origine** : ordre du propriétaire, 20.11.2026 — « Rien ne doit être fermé, tout doit être ouvert et réglable par
  l'usager de l'application », les valeurs dépendant de la situation (voie de la FA, Beschäftigte, durée, longueur d'un
  point, 1.7, Arbeitsbreite, 1.2).
- **Pas encore fait** : régler la valeur PROPOSÉE elle-même une fois pour toute la maison (elle est dans le code :
  `FA1_ABBAU_TAGE`, `LF1_RAND_TAGE`, `LF1_PUNKT_LAENGE_M`, `LF1_ARBEITEN`, …). Il y faut une clé de stockage et son droit serveur.
- **Banc** : `src/modules/projektierung/__tests__/abschnitt1Offen.test.js`. Parcours réel local 390 / 1280 : 37 lignes sur 37
  ouvertes (Lf et FA), valeurs changées présentes sur le PDF.
- **Retour en arrière** : retirer la clé.
