# concept:leitstand_kette_reste_1214

**Clé** : `read_from["concept:leitstand_kette_reste_1214"]` = "an" (AUS par défaut), client seulement.
Rückweg : clé absente ou ≠ "an" → le Leitstand premium d'aujourd'hui, au caractère près (banc ①).

**Pourquoi** (audit Konzept AUTO-LN, bus e211de9f42, groupe 2 : n° 15, 24, 26, 30, 48, 54) : avec `zwilling:leitstand_voll_1213`
et `zwilling:leitstand_premium_1213` allumées, la Lage monte le Leitstand premium à la place de la StundenKette (Lage.jsx:432) et
de la vue Leitstand d'hier (Leitstand.jsx:341). Six choses qu'elles montraient n'étaient plus visibles nulle part.

**Ce que fait la clé** — une carte « Kette der Stunde · Ampel, Vertrag, LN-Schritte und Quellen » sous la chaîne, dans le kit :
- n° 15 : le feu de chaque maillon contre son Soll (vert / orange / rouge, `conceptReste/ampel.js`), même chaîne, même Soll et
  même période que le curseur du Leitstand ;
- n° 26 : le Soll du contrat par projet et par fonction en face du plan (`VertragListe`, `vertragFenster`) — affichage seul, la
  chaîne (maillon 1 = plan, MESURE 44-bis) ne change pas ;
- n° 30 : les heures du maillon 5 par étape du LN et leur Quelle, puis les faits de la LN-Prüfung (`LnFaktenListe`) ;
- n° 54 : la source de chaque maillon et le Stand de la mesure ; « veraltet » au-delà du seuil ;
- n° 24 : le goulot du Soll part vers les listes des Abläufe (`useEngpassMelden`, clé `n3:q2_reste_1213` en plus) ;
- n° 48 : sous les options d'une exception, le texte de leur effet sur les maillons (`wirkungText`, clé Q1 en plus).
Les n° 26, 30 et 54 viennent de la lecture de la StundenKette (`useStundenKetteDaten`, mêmes magasins), sur SA période
(lundi dernier → aujourd'hui), dite en clair dans la carte : elle n'est jamais présentée comme celle du curseur.
Coût : sous la clé, la Lage relit ce que lisait la StundenKette (plan, état LN, Soll, magasins de la mesure, étapes LN).

Fichiers : `src/modules/zwillingRegler/ketteReste1214/` (neufs) ; `leitstandPremium/LeitstandPremium.jsx` : trois lignes
existantes complétées (193, 231, 235), aucune ligne ajoutée. RegelkreisFrische (le Regelkreis par profil) n'est pas monté ici.
Banc : `src/modules/zwillingRegler/ketteReste1214/__tests__/kette-reste-1214.test.jsx` (UTC et Europe/Berlin). Aucune donnée de paie.
