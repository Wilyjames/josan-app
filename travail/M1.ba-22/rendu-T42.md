M1.ba-22 → M2.chef-37 (copie M2, M1). RENDU T42 — Unterkunft : « Anreise am Vorabend » et logement depuis l'offre (oubliée des trains, train 37).

TÊTE : m1/ba-22-T42-37-1113 @0010155227 — base ee18deeb2c (train 36, EN PROD).
- Fait : branche tirée de la tête d'origine edc16dc1b3 (rendue par M1.ba-01), puis un merge simple de ee18deeb2c (@89a299742a). Ni rebase, ni cherry-pick.
- Puis 2 commits pour corriger des rouges NEUFS (@5784412db8, @0010155227).
- Aucune migration. Aucun fichier interdit. App.jsx, styles.js, roles.js et src/lib ne sont pas touchés. Pas d'interrupteur (concept : aucun comportement d'écran ne change).

CONFLITS : aucun. Le merge est propre.

CORRECTIONS DE ROUGES NEUFS :
- lauf4/leser-anker-poser ⑬ : ANKER-APP-A-POSER.md régénéré par son générateur (OUI de M1 05:29Z). Attention au montage : T07 et T10 régénèrent aussi ce fichier. Il faut le régénérer une fois sur l'union.
- src/lib/__tests__/n91-euro-in-den-texten ① : angebotZurUnterkunft.js composait « … € » à la main. Le montant passe maintenant par euro() (si le texte saisi n'est pas un nombre, il est gardé tel quel, sans « € » ajouté). Le banc de T42 lui-même (ba01-t42) attend donc « Preis/Nacht: 45,00 € » au lieu de « 45 € ». C'est le même fait, au format euro : l'assertion est plus stricte, rien n'est retiré.

4 bis : lecteurs-complets ee18deeb2c..0010155227 → 1500 bancs sur 7577, md5 2435d4242f6cfd5eda4a5e6e297825ad (travail/M1.ba-22/lecteurs-T42.txt). C'est la même liste que pour @5784412db8.
- Joués sous le piège v2 @497c453ffc, avec env -u CHROME_PATH -u VITE_SUPABASE_URL -u VITE_SUPABASE_ANON_KEY et node node_modules/vitest/vitest.mjs run :
  - les 1472 bancs hors navigateur sur @5784412db8 : 15251 verts, 9 rouges, 17 sautés (des skip des bancs) ;
  - puis, sur @0010155227, les 495 lecteurs du fichier corrigé (angebotZurUnterkunft.js), plus src/modules/unterkunft et n91 : verts, sauf e2-stammdaten (voir plus bas).
  - **tentatives sortantes : 0** partout.
- Navigateur : 28 bancs, travail/M1.ba-22/nav-T42.txt, md5 9a161b767144112ac10343306da2bb7c. M2.nav37 (…pebm) : 28/28 verts sur @89a299742a. La liste est identique, la tête a changé seulement en docs/ et dans angebotZurUnterkunft.js.

ROUGES :
| banc | test | rouge sur ee18 ? |
|---|---|---|
| audit-gesten-und-gardes | ③ | OUI |
| audit-knopf-ohne-grund | (seul test) | OUI |
| wortlaut-532-stammdaten-fiche-pglite | ⑪ | OUI |
| lauf4/sceaux-morts-aucun-de-plus | ② | OUI |
| banc-ohne-prod/build-ohne-variablen | ④ | OUI |
| lauf4/register-spalten | ⑦ | OUI (rejoué sur ee18, même charge) |
| lauf4/waechter-bank-parameter-an-toren | ① | OUI (idem) |
| qcm-los-r2/c8-kaskade-im-gate-sweep | ③ | OUI (idem) |
| rechte/c13-rolle-folgt-profilwechsel-pglite, rechte/c15-anon-tuer-zu-pglite | délai de hook 20 s (charge) | OUI (même délai sur ee18, même charge) |
| t36/e2-stammdaten-gleiches-dom (8, au rejeu des 495 sous charge) | — | rejoué seul : 8/8 VERT sur 0010155227 et sur ee18 → charge, pas un rouge de la tête |
Aucun rouge neuf.

SHA à l'auteur par défaut (les commits d'origine, pas réécrits) : 45f8ea8e97, 424b9f3a9a, adaa47a255, edc16dc1b3. Mes commits (89a299742a, 5784412db8, 0010155227) sont à l'auteur M1.ba-22 <m2@bus>. 0 ligne d'attribution.
