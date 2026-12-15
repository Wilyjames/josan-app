# hotfix:kette_kopf_1215

**Clé** : `read_from["hotfix:kette_kopf_1215"]` = "an" (AUS par défaut), client seulement.
Rückweg : clé absente ou ≠ "an" → le Leitstand premium d'aujourd'hui, au caractère près (banc ① ; 16 rendus — fermé et
chaque maillon ouvert, avec et sans les clés de détail — identiques octet pour octet à la base 7596edb5c0).

**Pourquoi** (demande de la propriétaire, 15.12 : « remets ma Kette der Stunde ») : avant `zwilling:leitstand_premium_1213`,
la Kette der Stunde était en tête de la Lage, horizontale, 7 maillons côte à côte (StundenKette, zsk). Le Leitstand premium
l'avait descendue dans `.zls-raster`, en colonne verticale, sous les quatre tuiles.

**Ce que fait la clé** (LeitstandPremium) :
- la chaîne revient EN TÊTE, après le héros (qui porte le choix de la période) et AU-DESSUS des quatre tuiles ;
- HORIZONTALE, au style de l'ancienne chaîne zsk de StundenKette (choisie sur captures contre zlv de Leitstand.jsx et
  zkp de KettePremium : c'est la seule qui mettait les 7 maillons sur une ligne à 1440 avec le menu) : 7 cartes côte à côte
  dès 60 rem de large (1440 et plus : une ligne), 4 par ligne entre 40 et 60 rem, une colonne en dessous (390) ;
- chaque carte : n° en pastille, nom, valeur en Std. en grand, « Soll x % » / « geschätzt » / « nicht gemessen », la barre
  Ist contre Soll (même composant, même repère Soll), le profil ; le goulot en fond et bord rouges ;
- la perte entre deux maillons reste écrite entre eux (« ohne Verlust », « − 67,2 Std. · Engpass », « … noch nicht erfasst »),
  sur une rangée commune au-dessus des cartes ; un filet relie les cartes sur une ligne ;
- un clic ouvre le détail d'aujourd'hui (GliedDetail, PremiumDrill, KetteImLeitstand — le MÊME code, `gliedAuf`), en pleine
  largeur sous la chaîne ; un second clic le referme ;
- plus de doublon : la colonne de `.zls-raster` n'est plus rendue ; exceptions, poids des profils et conditions reprennent
  la place (deux colonnes dès 1000 de large).
Même lecture, mêmes calculs (`leitstandRechnen` : kette, soll ; `verlusteJeGlied`) : aucun calcul neuf.

Fichiers : `src/modules/zwillingRegler/leitstandPremium/ketteKopf.js` (la clé), `KetteKopf.jsx` (la chaîne et sa feuille,
jetons --tbd-*, clair et sombre, aucun px hors filets 1px) ; `LeitstandPremium.jsx` : 7 lignes existantes complétées
(124, 138, 150, 151, 171, 176, 236), aucune ligne ajoutée (236 lignes ; 193, 231, 235 épinglées par kette-reste-1214 intactes).
Aucune ligne dans App.jsx, AssistentFrage.jsx ni Lage.jsx.
Bancs : `src/modules/zwillingRegler/__tests__/kette-kopf-1215.test.jsx` (UTC et Europe/Berlin ; rouge à 7596edb5c0, 6/7) ;
`kette-kopf-1215-browser.test.js` (Chromium, Inter, 390 / 1440 / 1920, clair / sombre). Données inventées. Aucune donnée de paie.
