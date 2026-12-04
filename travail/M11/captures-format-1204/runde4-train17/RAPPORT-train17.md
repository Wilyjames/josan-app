# PROJEKT-FORMAT — train 17 (revue de M3, 04.12 15:45Z) — branche m11/projekt-format3-1204

Base : 4b0dad7fb4 (déjà dans train16). Commit du train : **f07e0ac701**.
Captures : app réelle (`?demo=dispo` → Projektmanager → Projekte), carte des clés de PROD (`ui:entete_alle_1123`, `ui:entete_modell_1123`, `ln:struktur_1203`, `ui:zentrale_kopf` = an), 16 fichiers `t17-{liste,register,katalog,projekt}-{1280,390}-{hell,dunkel}.png`. Sonde sur chacun : `header.mod-kopf` = 0, débordement = 0, erreurs console = 0.

| # | Défaut (M3) | Cause trouvée | Corrigé | Capture |
|---|---|---|---|---|
| 17 | btn-prim beige pâle en sombre | la règle prenait bien, mais `--akzent` sombre = primSoft #D4BC85, et ce beige se lit « désactivé » | or PLEIN de la palette (C.prim #C9A44C, via `tokens.js`, jeton local `--pj-prim`), texte `--akzent-tinte` : **7,3:1** (AA), opacité 1. « Als Nachtrag erfassen » reste secondaire (#15 : une seule action principale par carte) | t17-projekt-*-dunkel |
| 11 | propositions 28 px ; « zuordnen » seul sous la bulle J | règle maison `.fgrid .fakt{grid-column:1/-1}` | propositions 44 px ; « zuordnen » dans la colonne à droite de son champ (grisé seulement quand le champ est vide : désactivé réel) | t17-projekt-* |
| 16 | « Nachtrag frei erfassen » 28 px | `.btn-ghost.sm` | 44 px (comme les boutons voisins) | t17-projekt-* |
| 22 | Kunde du Preiskatalog 38 px | règle refonte de même poids (0,5,0) chargée après la mienne | sélecteur `input.inp` (0,5,1) → 44 px | t17-katalog-* |
| A | Kandidaten défile dans sa carte (4 annoncés, 3 visibles) | borne maison `.kf-liste{max-height:min(60vh,560px)}` | levée pour les listes des cartes du projet (comme `.pj-zeilen`) : les 4 visibles | t17-projekt-1280-* |
| C | dates : bord teinté, indication en italique ; aide collée aux dates | la refonte exclut `.datum-feld` de son bord ; `.datum-feld.leer` en italique | même bord `--rf-qm-feld` et rayon que les autres champs, indication droite `--tx-muted` ; un pas avant la ligne d'aide | t17-projekt-* |
| D | 390 : « A-2270,   A-2305 » étalé | la cellule en carte est un flex `space-between` | les numéros restent ensemble à droite de leur étiquette | (Register déplié, banc t17) |
| E | recherche globale absente du Register | je la masquais (#20, « un seul champ ») | rendue, comme sur les autres écrans ; le champ du Register reste : il filtre son tableau (44 px, même style) | t17-register-* |
| B | titre LN-Versand en casse normale | — | chez M12 (LnVersandSchirm), comme dit M3 | — |

Banc nouveau `projekt-format-t17-browser` (6 cas : projet 1280/390 clair/sombre, Register + Katalog 1280/390). Contre-preuve : sur la feuille de 4b0dad7fb4 il rougit 6/6 (#17, A, C, E).
Bancs : voir bas de page.

## Fusion de la prod et suites (16:02Z → 17:25Z)
- Prod b0470d0c47 fusionnée (99fa1aa400, fusion propre, signée M11) ; captures refaites sur l'arbre fusionné (16 écrans, 0 ModulKopf, 0 débordement, 0 erreur).
- audit-schirm-rendu ⑨ (relevé par M13 en prod) : `projekte/TrackerRegister` vide par dessein (registre sans ligne → null ; l'état vide est porté par la section Nachträge ; peint nourri dans t51-w3-register) — c37bf14071.
- design.klassen-existieren : `.pj-hilfe-k` définie — 0570c073a1 (les 5 classes de projektDetailStil.js : M12).
- v10.ein-wort : mes 5 `overflow-wrap:anywhere` → `break-word` (bancs navigateur verts, aucun débordement) ; v10.loi : WORTLAUT-ABDECKUNG régénéré (459 : 76 → 77) — 54a100b748.
- Patchs tagesbericht (app-kopplung ①, erfassungs-stand ⑤, todo tb-ersatz ⑪, rouges en prod à cause de mon #2) : enteteModell.js ramené à 58 lignes (même code) — 54a100b748 ; empreintes réépinglées dans _patchStand.js avec accord M3 — 787f36a719.

## SHA et bancs
Branche `m11/projekt-format3-1204`, **787f36a719**.
- Dossier projekte (191 fichiers, un par un) : vert en UTC et Berlin sur l'arbre fusionné.
- 951 bancs qui lisent App.jsx (24 lots, Berlin) : verts.
- Passe ciblée (568 bancs : feuille entière, mes fichiers, import.meta.glob) puis rejeu des fichiers touchés depuis : verts, sauf deux rouges qui ne sont pas à moi (attribués par M3) — design.klassen-existieren (5 classes de M12) et v10.ein-wort (`.ln-contact-zu>a`, M13) ; wortlaut-444 (rgb 610 > 608, déjà rouge sur 3e526ed356) en recherche chez M3.
- `_patchStand` (4 bancs, 111 cas) : verts.
