# projektierung:abschnitt1_offen

- **Carte** : `read_from` (app_config), valeur `"an"`. Absente = éteinte. Dépend de `projektierung:modul`.
- **Lecteur** : `abschnitt1OffenAn()` — `src/modules/projektierung/schalter.js`. Pas de lecteur serveur.
- **AN** : dans l'Abschnitt 1 « Auf- und Abbau Feste Absperrung » (`FaAbschnitt1.jsx`) et « Auf- und Abbau Lf-Signale »
  (`LfAbschnitt1.jsx`), TOUTES les lignes sont des champs de saisie, et les points d'un plan Lf aussi. Le bouton
  « Angaben ändern » disparaît ; une phrase dit que chaque valeur se règle.
- **AN, sans valeur de la maison** (ordre du 20.11.2026, second temps : « c'est l'usager qui doit mettre ça, ou bien ça
  doit être pris du document qui est upload ») : option `ohneVorgaben` de `lfAbschnitt1()` / `faAbschnitt1()`.
  Règle (ordre du 20.11.2026, troisième temps : « il y a des informations que tu tires du document automatiquement ») :
  tout ce que le document chargé porte est pris automatiquement ; seul ce qu'il ne porte pas reste vide.
  - Lf : la durée et « in / außer Kraft » sont la période EXACTE de la Betra, avec ses heures si elle en porte (plus de
    jour ajouté de chaque côté, plus de « zu jeder Zeit … ») ; 1.7 est le numéro de la Betra ; 1.2 découle du document
    (une Betra de Langsamfahrstelle). La Betra ne porte ni Beschäftigte, ni Arbeitsbreite, ni longueur des points : ces
    champs sont VIDES, réclamés (« bitte eintragen »).
  - FA : la durée, les Beschäftigte (1.5.1) et la Räumzeit sont ceux du plan d'origine, tels quels (plus de + 5 jours,
    plus de « 6 ») ; la voie de la FA vient du plan. Un plan sans Beschäftigte : champ vide, réclamé.
- **AUS** : l'écran d'avant — les valeurs proposées se lisent, « Angaben ändern » les ouvre.
- **Ce qui ne change pas** : le calcul, le PDF, ce que le dossier garde (optionen.faAbschnitt1, optionen.lfAbschnitt1).
  Un dossier archivé reste fermé. Clé éteinte : les valeurs de la maison d'avant, à l'identique.
- **Origine** : ordre du propriétaire, 20.11.2026 — « Rien ne doit être fermé, tout doit être ouvert et réglable par
  l'usager de l'application », les valeurs dépendant de la situation (voie de la FA, Beschäftigte, durée, longueur d'un
  point, 1.7, Arbeitsbreite, 1.2).
- **Restent du formulaire de la maison** (aucun document ne les porte) : la durée par point Lf (10 / 15 min), le texte 1.2
  de la FA, l'Arbeitsbreite de la FA (0,00 / 2,50) et les lignes fixes (« nicht zutreffend », Zugang …). Tous modifiables.
- **Banc** : `src/modules/projektierung/__tests__/abschnitt1Offen.test.js`. Parcours réel local 390 / 1280 : 37 lignes sur 37
  ouvertes (Lf et FA), champs sans valeur vides, valeurs tapées présentes sur le PDF.
- **Retour en arrière** : retirer la clé.
