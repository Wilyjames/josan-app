# hotfix:kette_kopf_1215

**Clé** : `read_from["hotfix:kette_kopf_1215"]` = "an" (AUS par défaut), client seulement.
Rückweg : clé absente ou ≠ "an" → le Leitstand premium d'aujourd'hui, au caractère près (banc ① ; 16 rendus — fermé et
chaque maillon ouvert, avec et sans les clés de détail — identiques octet pour octet à la base 32e078af07).

**Pourquoi** (demande de la propriétaire, 15.12 : « remets ma Kette der Stunde », puis, sur les captures de comparaison,
« la version de kette d'avant était mille fois plus belle » et « où sont les flèches ? ») : avant
`zwilling:leitstand_premium_1213`, le Leitstand premium D1 (`premium/LeitstandPremium.jsx`, clé
`zwilling:premium_ueberall_1213`) montrait en tête la frise ZpKette, horizontale. Le Leitstand premium l'a remplacée par une
colonne verticale, sous les quatre tuiles. Les cartes de bec9bc2251 (style zsk) sont abandonnées.

**Ce que fait la clé** (LeitstandPremium) :
- la chaîne revient EN TÊTE, après le héros (qui porte le choix de la période) et AU-DESSUS des quatre tuiles ;
- c'est la frise ZpKette de D1, le MÊME composant (`premium/Teile.jsx`, intouché) et la MÊME feuille (`premium/stil.js`,
  intouchée) : 7 pastilles reliées par un trait ; la forme dit l'état (rond = sans perte, losange = perte, carré rouge =
  Engpass, pointillé = nicht gemessen) ; sous chaque pastille, le nom et le chiffre fort. Les données des pastilles sont
  celles de `premium/LeitstandPremium.jsx` l.74-90, recopiées sans changement (`dGlieder`) : chaque pastille est, à
  l'octet, celle de D1 (banc ③), sauf le pied de perte des maillons 2 à 7, qui passe sur la flèche ;
- **les flèches** : le trait entre deux pastilles se termine par une pointe → contre la pastille d'arrivée (au sommet du
  losange pour une perte). La pointe qui entre dans le goulot est rouge (`--st-gefahr`), et elle seule. Une perte sans
  goulot donne un rouge atténué, un maillon sans perte du gris, un maillon non mesuré une pointe pâle. La perte du passage est écrite sur la flèche, entre
  les deux pastilles, avec le texte de D1 au caractère près (« ohne Verlust », « − 67,2 Std. · Engpass », « − 40 Std. ·
  176 Std. offen »). Le statut ne tient jamais à la seule couleur : la forme de la pastille et ce texte le disent aussi ;
- 390 (frise ≤ 560 de ZpKette) : les pastilles seules, avec leurs flèches, la légende du goulot de D1, et le chiffre du
  maillon ouvert sous la frise ; 768 et 1100 : une ligne, les noms coupés par césure ; 1440 et 1920 : une ligne ;
- un clic sur une pastille ouvre le détail d'aujourd'hui (GliedDetail, PremiumDrill, KetteImLeitstand — le MÊME code,
  `gliedAuf`), en pleine largeur sous la frise ; un second clic le referme ;
- plus de doublon : la colonne de `.zls-raster` n'est plus rendue ; exceptions, poids des profils et conditions reprennent
  la place (deux colonnes dès 1000 de large).
Même lecture, mêmes calculs (`leitstandRechnen` : kette, soll ; `gliedAnzeige`) : aucun calcul neuf.

Fichiers : `src/modules/zwillingRegler/leitstandPremium/ketteKopf.js` (la clé), `KetteKopf.jsx` (la frise, ses flèches
et leur feuille ; jetons de l'app, clair et sombre, aucun px hors filets 1px) ; `LeitstandPremium.jsx` : 7 lignes existantes
complétées (124, 138, 150, 151, 171, 176, 236), aucune ligne ajoutée (236 lignes ; 193, 231, 235 épinglées par
kette-reste-1214 intactes). Aucune ligne dans App.jsx, AssistentFrage.jsx, Lage.jsx, premium/Teile.jsx ni premium/stil.js.
Bancs : `src/modules/zwillingRegler/__tests__/kette-kopf-1215.test.jsx` (UTC et Europe/Berlin) ;
`kette-kopf-1215-browser.test.js` (Chromium, Inter, 390 / 768 / 1100 / 1440 / 1920, clair / sombre ; ⑤ pointe contre la
pastille d'arrivée, à la hauteur du trait, rouge au goulot seul, perte au-dessus). Rouges à 32e078af07 (7 sur 13).
Scène : `browser/kette-kopf.jsx` (`?v=d1` : la frise D1 d'hier, pour la comparaison). Données inventées. Aucune donnée de paie.
