# BANCS LENTS — Z5, 24.12.2026, 17:00

Branche `c4/z5-rouges-1224`, tête `5e48e405209`, posée sur zug18b (7eedd166187). Aucun essai ni contrôle retiré.

## À prendre d'abord
Le train 25 porte 9964ef3dc16. Ce commit rend rouge `v2/ansicht/__tests__/ecrans-172-1217-chromium` (4 essais) : mon chargement rapide
faisait partir trois `import()` relatifs sur le réseau du banc. L'app n'est pas touchée. **Réparé dans 8e02e10c57d.**
Deuxième rouge de la même cause : `terrain-bancs-1219-chromium`, l'essai à connexion lente. **Réparé dans 5e48e405209**, prends donc cette tête.

## Gagné
Temps relevés sur une machine chargée différemment d'une fois à l'autre : ordre de grandeur, pas chronométrage.

| Quoi | Avant | Après | Où |
|---|---|---|---|
| Démarrage de vitest, à chaque lancement | 28 s | 2 s | `vite.config.js` (même sélection : 11 595 fichiers comparés) |
| Préparation de chaque fichier de banc | 0,7 s | 0,3 s | `setup-banc-ohne-prod.mjs` (Playwright gardé au chargement) |
| c2-zugang-1219 | 556 s | 150 à 224 s | `_playwright-schnell.js` |
| c2-recette-an / c2-recette-pose-n | 493 / 515 s | 212 / 209 s | même outil |
| KontoView (kontoview-team-rollen) | 161 s | 36 s ; 89 s avec la réparation, machine chargée | même outil |
| lauf4/m4-rejeu-des-presumes | 687 s | 272 s | `sandkasten.mjs` |
| lauf4/liens (relevé, fait deux fois) | 293 s | 151 s | `liens.mjs`, résultat identique |
| tagesbericht/styles | 151 s | 15 s | `_kaskade.js` |
| lauf4/harmonie-* (4 mesurés) | 36 à 43 s | 4 à 11 s | `_kaskade.js` |
| registre-1217 | 98 s | 28 à 43 s | `registre.mjs` |

Les chiffres de `_playwright-schnell.js` datent d'avant la réparation de 16:48 ; à remesurer.

## Reste rouge ou à voir
- `serveur-ausschluss-1219` ① et ② : cinq bancs ne sont pas dans la liste. À trancher pour chacun : exclure ou prouver.
  hotfix-lexoffice-vorschau-1214/zuschneiden-im-blatt-1224 (A), gemeinsam/ein-block-1224 (B), schwellen-zahlen-1224-browser (B),
  playwright-schnell-1224 (N, le mien), parcours-015-1111/garde-p015 (P). Garde-p015 doit rester en marche.
  Il y en avait 176 : 924dde797f7 nommait une fonction « exec », la garde y voyait un lancement de programme ; renommée.

## Reste lent (mesuré aujourd'hui)
- ma-optionen-1219 : 620 s (relit tous les commits d'App.jsx avec git).
- perf-lauf-worker 158 s, lage-schnell4 149 s, terrain-bancs 147 s, seiten-1221 137 s.
- banc-spielen 173 s, t4-fachbereiche 125 s (207 s machine chargée) et namen-releve 68 s : la feuille de 3,3 Mo est reposée à chaque page ;
  garder la page et changer seulement le corps.
- pas encore regardés : zwilling-rejeu-global 357 s, audit-schirm-rendu 110 s, ablauf-ohne-pfad 101 s, gesten-null 94 s.
- Import des modules : 61 % du temps. `--experimental.fsModuleCache` : 25 s → 12 s au deuxième lancement sur trois bancs. Pas mis dans la
  configuration ; à décider (le dossier `node_modules/.experimental-vitest-cache` grossit).

## Séries
- r3a (1 077 essais hors src/modules), sur d7d587b595f : 1 076 verts, 1 rouge (inventar C2-SICHT-MA-TETE), réparé depuis.
- lauf4 sur d7d587b595f : 2 083 verts, 4 rouges, réparés.
- s04 sur 9964ef3dc16 : 2 296 verts. s05 : 1 719 verts. s06 sur 38ee5b4e62c : 2 878 verts. s07 : 2 848 verts, 4 rouges (ecrans-172, réparé).
- Pas rejoués sur la tête neuve : s00, s01, s02, s03, s08 à s11, r3a, lauf4.
- Pas rejoués après `_kaskade.js` : une grande partie des 77 fichiers qui le lisent.
- `pg.config` hors dépôt qui filtre la liste des exclus : mettre `BANK_AUSSCHLUSS_EINZELN=an` avant de lire `vite.config.js`.
