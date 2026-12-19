# hotfix:antraege_css_1217

**Clé** : `read_from["hotfix:antraege_css_1217"]` = "an" (AUS par défaut), lue par le client (`schalterAn`).

**Profil** : Mitarbeiter (Mitarbeiter-App, Blatt „Anträge & Belege“): nur Darstellung. Rechte unverändert.

**Rückweg** : clé AUS. `MaC2EinreichenBlatt.jsx` ne pose plus l'attribut `data-hotfix1217="an"` sur l'hôte, et aucune règle de
`src/modules/ma-einreichen/ma-c2-1217.css` ne s'applique : la feuille « Anträge & Belege » est celle d'hier, à l'octet
(banc ①).

**Ce que fait la clé** (hotfix 17.12, capture de la Chefin, téléphone) :
1. Les 4 tuiles « Häufig » sont en 2 × 2 sous 44rem, en 4 colonnes au-delà. Elles ont toutes la même hauteur ; le titre
   et le destinataire sont posés en bas, au même endroit dans chaque tuile.
2. Les titres ne sont plus coupés par césure (« Leistungsnachweis », « Krankmeldung » entiers). Le destinataire tient sur
   une ligne, coupé par « … » : la liste complète (« an Verwaltung, Lohnbuchhaltung, … ») reste dans la feuille ouverte.
3. L'en-tête « Anträge & Belege » a un seul fond, celui de la feuille. Il est pleine largeur et collant, la croix alignée
   sur le bord du contenu.

Aucune valeur en px (1px seul admis), aucune couleur en dur. Passe aussi devant la couche Telefon-Premium.

**Mode d'emploi** : allumer la clé. Banc (Chromium, 390 / 650 / 800, avec et sans Telefon-Premium) :
`src/modules/ma-einreichen/__tests__/c25-antraege-css-chromium.test.jsx`.
