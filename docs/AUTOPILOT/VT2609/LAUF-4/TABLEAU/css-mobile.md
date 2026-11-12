# css-mobile (B.css) — ordre de le propriétaire 06.11 21:14Z, message A 20261106T211436Z-A-B-3hr1

Branche `coord/css-mobile-hf` sur la prod 230b15964 (hotfix accueil, 22:50Z), reprise par cherry-pick de `coord/css-mobile-t23` (dcccbfb32), sans force. Sonde :
`node scripts/css-mobil/sonde.mjs [--tour] --url <serveur de dev local, ?demo=…>`.
Jamais en prod ni en staging.

## Décisions prises seul (autonomie, raison écrite)
1. Double défilement de la file « Anfragen » : au téléphone (≤ 620 px) la file prend sa
   hauteur et la page défile. Au bureau, la borne des longues listes (Wortlaut 437/442,
   scrollFein.js du 04.11) reste. Raison : l'ordre du 06.11 est le plus récent et porte sur cet écran.
2. En-tête ≤ 430 px : « Tutorial » et « Abmelden » se replient dans le tiroir ☰, où
   ils existent déjà. La loi du pouce (44 px) est gardée ; 5 × 44 px ne laissaient
   ~45 px au titre à 360 px.
3. Titre : plus de césure (`hyphens:manual`) ; un titre de plusieurs mots passe à la
   ligne entre les mots (clause 270 ③).
4. Les « 99+ » et les noms longs sont simulés par la sonde (la démo n'en a pas).

## Défauts corrigés (src/styles/mobilFein.js, chargé en dernier par qualitaet.js)
① titre coupé · ①b KW tronquée · ② barre collante (scroll-padding-top) · ③ double
défilement · ④ badges · ⑤ bas sous la barre (vérifié sur chaque écran) · ⑥ « 99+ » ·
⑦ Unterkunft › Bedürfnisse : zones tactiles chevauchantes (tour) · ⑧ portail Mitarbeiter : nom tronqué, pastille, scroll-padding, « Stunden ».

## État
- 06.11 23:45 — ROUGE avant (dcccbfb32) : 102 rouges / 6 cas Mitteilungen. VERT après :
  0 / 6 ; tour 252 écrans (14 rôles + portail MA × 360/390/412 × clair/sombre) : 0.
  Portes liens / refus-motif-leer : 0. ESLint : 0. Build : 0. App.jsx 22520,
  roles.js 1901, styles.js 21440 inchangés. Captures : RAPPORTS/css-mobile/. RENDU à A.rel-dispo.
- 07.11 00:30 — base 230b15964. La sonde n'atteignait PAS le portail MA (sans `mid` : « Kein
  Mitarbeiter-Datensatz ») : le chiffre « 252 écrans » du 1er RENDU ne le contenait pas. Corrigé
  (mid démo, 7 onglets, défilement instantané). ROUGE avant 230b15964 : 1232 / 1179 / 1163
  (360/390/412, 98 écrans chacun). VERT : 0 / 0 / 0 sur 294 écrans. Captures : tour-360-avant-apres.png.
