# RAPPORT — m3/css-cibles-1111 (poste M3.css-divers, wagon W5-cibles)

Branche créée depuis `origin/coord/train-ecrans-5` @a6d314d568 (12.11). Base : `origin/m3/css-balayage-1111` → `defauts-v3-clair.json` (fam cible<44).
Règle : cible tactile ≥ 44 px (ordre du propriétaire, WCAG 2.5.5 ; 2.5.8 AA = 24 px).

## 1. Corrigé

### ①② Coquille — `src/modules/navigation/zielZonen.css` (importée par `Tastenblatt.jsx`, que App.jsx importe de façon statique : chargée partout)
Zone de toucher `::after` transparente. La taille VISIBLE ne bouge pas : aucun interrupteur.
La zone est posée par `inset: min(0, (100 % − 44 px) / 2)` (et 1 px de plus sur les côtés pour la bordure). Elle ne grandit donc QUE sous 44 px et n'empiète jamais sur une voisine collée.
Cibles couvertes :
- menu : entrées `menue-eintrag-*` (simples et groupées `.side-grp-items>button`), `menue-suche`, `menue-tutorial`, `menue-ordnung-schalter` ;
- pied : `.ui-ic`, `.fs-btn`, `.jw-knopf` (la boîte `.jw` ne rogne plus sa zone : `overflow:visible`, et l'arrondi passe au bouton ; à la photo, aucun changement visible), `.side-out` / `.side-wechsel` ;
- tête : `.mainbar-tools>.mbt` (Team, recherche, autres outils), cloche `.nbell`, `tutorial.anstoss` ;
- semaine : `.wp>button` ‹ › et `.wp .jw-knopf`.
La liste du menu défile et rognait les 2 px du haut de la première entrée. Je lui donne `padding-top:2px`, compensé par `margin-top:-2px` : rien ne bouge à l'œil.
Tranché, sans borne `(pointer:coarse)` : la zone est invisible et vaut pour un iPad de 1180 ou 1366 px. Le hotfix bureau ① (`styles/bueroEcrans.js`) ne couvre en tactile que la tête, pas le menu latéral ni son pied.

### ③ ⓘ des titres
- `audit/components/nkInfoZiel.css` (NkRegister.jsx) : `.nk-info` passe de 12×13 px (8 points ratés sur 8) à une zone de 44 px.
- `koordination/components/entscheidungsfeldZiel.css` (Entscheidungsfeld.jsx, import l.46, loin de celui de W4 à la l.63) : `.ef-info` idem.
Ils restaient à 12×13 px même en tactile.

## 2. Tranché « faux positif de méthode » (pas corrigé)
La sonde tourne avec un pointeur FIN. Le hotfix bureau ① met déjà 44 px sous `@media (pointer:coarse)` pour : `.fsearch-bar input` (msuche), `.lfilter-feld`, `.jd-g`, `.seg2 button`, `.wp`, `.mbt`. C'est mesuré en tactile (Chromium hasTouch) : msuche 709×44, lfilter 742×44, jd-g 96×44.
À la souris, ces 32 à 34 px sont la taille « bureau » voulue par la maison et passent le seuil AA (24 px). J'avais grandi la barre de filtre (38 → 46 px visibles) : changement annulé, il ne gagnait rien en tactile.
Autre faux positif de la sonde : les entrées d'un groupe de menu REPLIÉ (`.mvs-grp .side-grp-items`, 0 px de haut, `overflow:hidden`) sont comptées comme cibles alors qu'elles sont invisibles.

## 3. Constats
- `.amp-info` (auditmappe) : AuditMappe.jsx est pris par m2/audit-parcours(-2). La correction est la même que pour `.nk-info`.
- `.seg2 button` à 820 px en tactile : 26×44 (largeur < 44 malgré `min-width` dans bueroEcrans) : à voir avec le porteur de fzfahrten.
- Menu au bureau, sur la prod : entrées de 40 px espacées de 2 px, soit un pas de 42 px. Deux zones de 44 px empilées se partagent cet écart de 2 px, sans jamais toucher l'entrée voisine visible. Pour atteindre 44 px pleins, il faut changer la hauteur VISIBLE (interrupteur AUS, A) ; le lot :has de M3 le fait déjà (entrées de 44 px, 0 px d'écart, banc vert sur cet arbre).
- Les autres cibles de la liste (`kompass-aufgabe-oeffnen` 36, `sx-link`, `assistent.*`, `team.*` de KommTeam = exclu, `kf-lt` = exclu fuhrpark) sont des écrans de module, hors coquille, et ne font pas partie de ce sous-wagon.

## 4. Bancs
- `src/__tests__/css-cibles-1111/coquille-ziele-browser.test.js` : VRAI TOUCHER (elementFromPoint) sur les points d'un carré de 44 px pris hors de la boîte de la cible ; 9 écrans (admin, gf, dispo, buero ; 768 à 1920 ; lage et plan) + une garde « aucun point ne touche une AUTRE entrée ». Rouge 9/10 sur a6d314d568, vert 10/10. Vert aussi sur prod + `m3/has-invalidation-1111`.
- `…/info-ziele-browser.test.js` : ⓘ, tactile et souris. Rouge 4/4, vert 4/4.

## 5. Contrôles
(voir RENDU)

## POINT D'ARRÊT
①② et ⓘ livrés, tête poussée. Restent hors coquille (modules) : kompass, assistent, sx-link. J'attends le chef.
