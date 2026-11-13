# RAPPORT — M1.ba-19 · arbeitsunfall v2 (t01 + FAUTE-ARBEITSUNFALL-01) · train 37

Branche : m1/ba-19-arbeitsunfall-v2-1113, depuis origin/a/train36-1112 @ee18deeb2c (base provisoire du 37). Jamais de rebase.

## Fait
1. **Revert du revert** 78f2ef5565 (94b4747be5). Origine : m1/ba-04-arbeitsunfall-36-1112 @165f71c162.
   Conflits : manifest-abweichungen.json (côté train36 + blocs ausstehend 418460 et 418640 identiques à 165f71c162 ; bloc 418650 écarté, migration absente) ; LohnBereich.jsx (import wurzelMarke écarté : fichier absent, inutilisé).
2. **Cibles des cloches** (src/modules/arbeitsunfall/logic.js, 3dab6ced13) :
   - Verwaltung : `{ view: "verwaltung", tab: "verbandbuch" }` → `{ view: "medizinisch" }`. Pourquoi : « verwaltung » n'est pas une vue ; « tab » est l'espace des onglets Mitarbeiter. Le Verbandbuch est rendu dans VerwaltungBereich, case « medizinisch », et « medizinisch » est dans l'allow de verwaltung.
   - Einsatzleitung : `{ view: "dispo" }` → `{ view: "plan" }`. Pourquoi : « dispo » n'est pas une vue. La cible exacte (« Einsatz prüfen ») n'existe pas comme écran ; la plus proche est la Planung (« plan »), dans STATS_BASE donc ouvrable par tout profil Dispo. Le Wortlaut ne nomme pas de cible pour l'Arbeitsunfall (grep : 0 occurrence) ; choix par analogie avec bestaetigung/absenz.js et fahrgemeinschaft (même cible « plan » pour l'Einsatzleitung).
   - Banc neuf : src/modules/arbeitsunfall/__tests__/ba19-glocken-ziele.test.js (cibles exactes + zielErreichbar par profil).
3. **Rouges neufs trouvés au balayage, corrigés dans mon module** :
   - wortlaut-459 : `<select>` natif dans KrankUnfallFeld.jsx → JosanWahl (f5cfa9b786). PLAFOND=4 inchangé.
   - audit-knopf-ohne-grund : bouton PDF du Verbandbuch sans motif → title (a685c08791). 5 → 4 (= prod 35).
   - v10.loi ③c : WORTLAUT-ABDECKUNG.md recalculé par l'instrument seul (08fedfd774) : 459, 36 → 37 preuves.

Rien écrit dans App.jsx, styles.js, roles.js, src/lib, ni dans une migration posée. FAUTE-ARBEITSUNFALL-01c reste chez M2.s-lib37 (src/lib/files.js) ; je ne la touche pas.

## Migrations (corps jamais réécrit)
Renumérotées par A.mig (…p1rb, 04:10Z), git mv, md5 avant = md5 après (60430e8abd) :
- 20261112418460 → **20261113432240** md5 04b5b8b668639cbf7496e189a0ad436b
- 20261112418640 → **20261113432250** md5 1062f70422ed784069c1d77b5d79124c (après 432240)
Manifeste : commande d'A.mig, absentes : [] ; `db-manifest.mjs vergleich` sous le piège : 0 écart, rc 0, 0 sortante.
Références suivies : ETAT-CIBLE.json, fiches schalter, bancs t01/fix-au01/w4/l9-l15, commentaires du module. Les commentaires DANS les deux migrations gardent l'ancien numéro (corps intact).

## Bancs (lanceur-sur.sh @fe84f2af50, env -u VITE_SUPABASE_URL -u VITE_SUPABASE_ANON_KEY, node node_modules/vitest/vitest.mjs run)
Ensemble : 750 du balayage (interaktion.*, wortlaut-*, sim5-*, k1676-*, lohn, ma-einreichen, verwaltung, arbeitsunfall, t01, fix-au01) + les 62 (balayage-62.txt ac11a7ec) + x31b + v10.loi* + src/lib/__tests__ + src/modules/diagnose + rechte* + 285 lecteurs (grep) des fichiers touchés, SANS les bancs navigateur.
- 1385 fichiers, 14716 tests : 14714 verts, 2 rouges. **tentatives sortantes : 0**. EXIT=1 (les 2 hérités).

| Banc | ba-19 | vert sur a5949920d9 (prod) ? |
|---|---|---|
| interaktion.notif-ziele-existent ② ③ | rouge → vert | oui (vert) |
| wortlaut-459 | rouge → vert | oui (vert) |
| v10.loi ③c | rouge → vert | oui (vert) |
| audit-knopf-ohne-grund (5 → 4) | rouge, 4 boutons hors arbeitsunfall | NON : rouge, mêmes 4 → hérité |
| wortlaut-532 ⑪ (smart_konto_schreiben) | rouge | NON : rouge, même empreinte → hérité |
| lohn2-nachweis-schirm N-0 | vert (rouge seulement sans la ref origin/coord/train-ecrans-5 : fetch) | — |
| banc-ohne-prod/build-ohne-variablen | rouge (joué avant l'interdiction) | NON : rouge sur la prod 35 et la base ee18deeb2c → hérité |

## Bancs navigateur — à jouer par chef-preuves (M2), sur ma tête et sur @a5949920d9
Liste : travail/… de ce rapport, ci-dessous (48 fichiers). Avant l'interdiction de M1 (03:41Z), j'en ai joué 4 sous le piège (corr-verwaltung-1111/r29a, design.scroll-ueberall, hotfix-ecrans-bureau-1111/h7, parcours-076-1111/qm-lage) : 28/28 verts sur ma tête et sur la prod 35 ; sondes Chromium vers google (accounts, update, www, content-autofill, android.clients) toutes REFUSÉES par le piège, 0 acceptée (ma tête 50, prod 35 13 ; même nature des deux côtés).
```
src/__tests__/banc-ohne-prod
src/__tests__/corr-verwaltung-1111/r29a-ehrlich-offline-browser.test.js
src/__tests__/design-0311
src/__tests__/design.c2-schoenheit.test.js
src/__tests__/design.kein-backtick-in-styles.test.js
src/__tests__/design.klassen-existieren.test.js
src/__tests__/design.klassen-profil-mx.test.js
src/__tests__/design.kontrast-kopfzeile.test.js
src/__tests__/design.px-brut-c2host.test.js
src/__tests__/design.px-brut-profil.test.js
src/__tests__/design.schrift-einheitlich.test.js
src/__tests__/design.scroll-ueberall.test.js
src/__tests__/design.sektionen-koerper.test.js
src/__tests__/design.tap-c2-quelle.test.js
src/__tests__/design.tap-profil-quelle.test.js
src/__tests__/hotfix-0211-empfang-fuer-alle.test.js
src/__tests__/hotfix-0211-empfang-kennzahlen.test.jsx
src/__tests__/hotfix-0211-ma-kw-aktuell.test.js
src/__tests__/hotfix-0211-zeile-ids-eindeutig.test.js
src/__tests__/hotfix-0211-ziele-alle-abteilungen-empfang.test.jsx
src/__tests__/hotfix-0311
src/__tests__/hotfix-0311-ma-woche.test.jsx
src/__tests__/hotfix-0311-update-jeder-browser.test.js
src/__tests__/hotfix-0711-logo-chargement-statique.test.js
src/__tests__/hotfix-1011-quelle-fehlt-vor-profil.test.jsx
src/__tests__/hotfix-dark-lnpostfach-1112
src/__tests__/hotfix-ecrans-bureau-1111
src/__tests__/hotfix-ecrans-bureau-1111/h7-datencenter-tablette.test.js
src/__tests__/hotfix-ecrans-bureau-1111/lot1.test.js
src/__tests__/hotfix-flotte-1111
src/__tests__/hotfix-flotte-ort
src/__tests__/hotfix-fuhrpark-kw-1111
src/__tests__/hotfix-heute-ordre-1111
src/__tests__/hotfix-kaskade-tour5-tabellen-relues-pglite.test.js
src/__tests__/hotfix-kraft-css-1111
src/__tests__/hotfix-kraft-scroll-css-1111
src/__tests__/hotfix-kraftstoff-adr-1111
src/__tests__/hotfix-krank-offline-1111
src/__tests__/hotfix-lohn-pa-1111
src/__tests__/hotfix-material-1111
src/__tests__/hotfix-nav-1111
src/__tests__/hotfix-plan-senden-stille.test.js
src/__tests__/hotfix-plansenden
src/__tests__/hotfix-postfach-1112
src/__tests__/hotfix-sperre-1011
src/__tests__/hotfix-tank-fuss-1111
src/__tests__/hotfix-team-css-1111
src/__tests__/parcours-076-1111/qm-lage-und-vorschau-browser.test.js
```

## Commits à l'auteur m1@bus (avant la règle m2@bus, non réécrits)
94b4747be5, 3dab6ced13, f5cfa9b786, a685c08791. Suivants : m2@bus. Aucune ligne Co-Authored-By ni Claude-Session.

## Rejeu après renumérotation (60430e8abd)
Même ensemble sans navigateur : 1385 fichiers, 14714/14716 verts, tentatives sortantes : 0. Mêmes 2 rouges hérités (audit-knopf 4, 532 ⑪), déclarés sur ee18deeb2c et rouges sur a5949920d9.
Navigateur, joué par M2.nav37 (…ej5r) sur @e7e28274da : 72 fichiers, 71 verts, 1 rouge hérité (build-ohne-variablen ④, rouge sur ee18 et a5949920d9), 0 sortie.

## POINT D'ARRÊT
Livré (RENDU 4 bis à M2.chef-37). Le 36 est en prod @ee18deeb2c = ma base : rien à fusionner. En attente du VERDICT.
