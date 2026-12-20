# fix:knopf_grund_1220

**Clé** : `read_from["fix:knopf_grund_1220"]` = "an". Livrée AUS.
**Profil** : jedes Profil, das die betroffenen Knöpfe sieht — Planspiel (Inneres: Abläufe-Woche, Zurück, Univers-Seiten) und V2 (Quellen-Stempel „Neu lesen“).
**Rückweg** : clé absente, illisible ou différente de "an" → `knopfGrund(…)` (src/lib/fixKnopfGrund1220.js) rend `undefined`, l'attribut `title` n'est pas rendu → le HTML d'avant, à l'octet.

**Pourquoi** : banc S38 `src/__tests__/audit-knopf-ohne-grund.test.js` (« un bouton qui refuse doit dire pourquoi ») rouge sur la tête du train 7 (8446186d8e) : 14 boutons (8 traités ici) `disabled` sans `title` ni `aria-label`. K-CORR-PREEX-A (mission n°66).

**Ce que fait la clé** (AN, bouton refusé seulement ; bouton actif : aucune infobulle) :
- Planspiel `AblaufAnsicht.jsx` : « Keine frühere Woche verfügbar » / « Keine spätere Woche verfügbar ».
- Planspiel `QuartiereAnsicht.jsx`, `ZentraleAnsicht.jsx`, `univers/UniversAnsicht.jsx` (Zurück) : « Schon auf der obersten Ebene ».
- Planspiel `univers/nurBild.jsx` : « Schon die erste Seite » / « Schon die letzte Seite ».
- V2 `quellen/QuellStempel.jsx` (Neu lesen) : « Wird gerade gelesen ».

**Fichiers** : `src/lib/fixKnopfGrund1220.js` (nouveau) ; lignes complétées, aucune ajoutée, dans les 6 fichiers ci-dessus (une importation sur une ligne d'import existante, un `title={knopfGrund(cond, "…")}` sur la ligne du bouton).

**Ce que la clé ne fait PAS** : aucune lecture, aucune écriture, aucun bouton ajouté ni retiré, aucun fichier épinglé touché. NON traités (BESOIN, 6 boutons) : « Zwilling-Steuerung » de `v2/ansicht/zwilling/V2Zwilling.jsx` (écran R3 steuerung, reste OFF) ; le Zurück de `planspiel1215/lesen/innen/ansicht/InnenAnsicht.jsx` (lignes changées figées par `src/lib/__tests__/fix-planspiel-laufend-null-1219.test.jsx` ①) ; les 4 boutons de `v2/ansicht/inverse/InverseEcht.jsx` et `StrategieGF.jsx` (hôtes figés par `inverse-reel-1219` et la liste fermée de `entlastung-belegt-1219`).

**Banc** : `src/lib/__tests__/fix-knopf-grund-1220.test.jsx` (① AUS : undefined et HTML sans title ; ② AN : le motif sur le bouton refusé, rien sur le bouton actif).
