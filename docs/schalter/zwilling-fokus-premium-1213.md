# zwilling:fokus_premium_1213

**Clé** : `read_from["zwilling:fokus_premium_1213"] = "an"` (client, AUS par défaut). Ne vaut que sous
`zwilling:mein_fokus_1208` (l'écran « Mein digitaler Zwilling · Fokus »). Z1 HOTFIX 2, 13.12.2026.

**Pourquoi** (propriétaire, capture prod « Was bei dir liegt · nach Frist ») : cartes par Vorgang de hauteurs disparates
qui laissent des trous ; on ne voit pas pourquoi une étape est chez soi ; exigence « ultra premium » pour tous les écrans.

**AN** (`src/modules/tagesbericht/components/FokusPremium.jsx`, logique pure dans `meinZwillingFokus.js`) :
- groupé par **urgence**, en retard d'abord : Überfällig · Heute · Diese Woche · Später · Ohne Frist (groupe vide non
  rendu), chaque groupe avec son chiffre et une phrase ; les tuiles de tête comptent exactement ce qui est listé ;
- **une ligne par étape** (pas de cartes par Vorgang) : bureau ≥ 760 px de conteneur = trois colonnes alignées
  (Frist · pourquoi + fil Ablauf → Schritt n von m + titre · action), téléphone = carte empilée, action pleine largeur ;
  aucune case vide possible ;
- **le pourquoi** sur chaque ligne : « Dein Profil: X », « In Vertretung für X », « Von der Inhaberin zugeteilt: X »,
  « Deine Funktion: … », « Auftrag der Geschäftsführung » ;
- l'**action principale** évidente (Erledigt / Übernehmen pleins) ; « Zur Kenntnis · der Träger schließt ab » quand le
  catalogue ne donne pas le droit de fermer ; le relais (« … weitergeben ») dans le menu, comme hier ;
- état vide centré, élégant ; 390 et 1440 px, clair et sombre ; seulement les jetons `--tbd-*` (préfixe `tb-wbl-`).

**AUS** : l'écran Fokus d'hier à l'octet (banc `hotfix-profil-1213.test.jsx`, empreinte
`fixtures/hotfix-profil-1213-aus.json` prise sur le composant d'avant le hotfix). Les gestes sont les mêmes fonctions.

**Bancs** : `src/modules/tagesbericht/__tests__/hotfix-profil-1213.test.jsx`, `hotfix-profil-1213-browser.test.js`
(scène `browser/hotfix-profil-1213.jsx` ; `HF2_CAPTURES=<dossier>` pour les captures).

**Retour** : `read_from` sans la clé.
