# concept:kette_im_leitstand_1214

**Clé** : `read_from["concept:kette_im_leitstand_1214"]` = "an" (AUS par défaut), client seulement.
Rückweg : clé absente ou ≠ "an" → le Leitstand premium d'aujourd'hui, au caractère près (banc ① ; HTML comparé, maillons 5, 7
et un maillon qui perd des heures ouverts).

**Pourquoi** (concept CACHÉ, audit AUTO-LN, bus dc5217fce0 puis e211de9f42 groupe 2, n° 20, 161, 167, 194, 361) : l'observateur de l'enveloppe LV
(KettePremium:309), les faits LN-Prüfscore / Postfach-Radar au maillon 5 (StundenKette:206 / KettePremium:325) et
« Schicht ↔ LV-Position » (SchichtLv, monté seulement dans KetteReste:175) ne sont rendus que par la chaîne d'heures
(StundenKette). Avec `zwilling:leitstand_voll_1213`, la Lage montre le Leitstand à la place (Lage.jsx:432) : personne ne les voyait.
De même `RegelkreisFrische` (fraîcheur et source de chaque objectif, n° 194 / 361) n'est montée que par ProfilRegelkreis
(ProfilRegelkreis.jsx:122), remplacé par ProfilZieleVoll (Lage.jsx:435).

**Ce que fait la clé** : dans le détail d'un maillon ouvert du Leitstand premium (sous GliedDetail et PremiumDrill), les
composants d'hier, sans composant d'affichage neuf ni calcul neuf :
- maillon 7 : `LvBeobachter` — l'enveloppe LV estimée, « geschätzt », mêmes chiffres que la chaîne d'heures ;
- maillon 5 : `LnFaktenListe` — les heures encore à prouver rattachées aux faits LN-Prüfscore et Postfach-Radar ;
- tout maillon (sous `zwilling:concept_reste_1213`, comme hier) : `RegelkreisFrische` — « Stand der Messung » et les sources
  des objectifs du profil qui tient ce maillon (`g.profil`) ; le Kompass est celui que la Lage passe au Leitstand (ses Aufgaben ;
  pas lus → « Quelle antwortet nicht »). La liste des règles muettes n'arrive pas jusqu'au Leitstand : pas montrée ici ;
- maillons 2 à 6 qui perdent des heures : les chantiers touchés (le plus touché choisi, un bouton par chantier) et
  `SchichtLv` — chaque Schicht et sa position du LV.

Les clés d'hier gardent la main : `fix:stundenkette_wahrheit_1213` (faits LN), `zwilling:messung_alles_1213` (observateur
LV), `zwilling:q3_konzept_1213` (Schicht ↔ LV), `zwilling:concept_reste_1213` (fraîcheur). Éteintes : rien, même sous cette clé (banc ⑤). Le calcul est
`ketteBerechnen` de la chaîne d'heures, sur la lecture du Leitstand (constats de `daten.wahr` mis à plat). Rien n'est écrit.

Fichiers : `src/modules/zwillingRegler/leitstandPremium/ketteImLeitstand.js` (la clé, le calcul) ; `KetteImLeitstand.jsx`
(le bloc) ; `LeitstandPremium.jsx` (la ligne 171 complétée et l'import ajouté sur la dernière ligne : aucun numéro de
ligne ne bouge). Aucune ligne dans App.jsx ni Lage.jsx.
Bancs : `src/modules/zwillingRegler/__tests__/kette-im-leitstand-1214.test.jsx` (UTC et Europe/Berlin),
`kette-im-leitstand-1214-browser.test.js` (Chromium, 390 / 1440, clair / sombre). Données inventées. Aucune donnée de paie.
