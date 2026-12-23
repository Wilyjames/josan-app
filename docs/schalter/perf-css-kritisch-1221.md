# `perf:css_kritisch_1221` — la feuille de l'app en deux temps (interrupteur de BUILD)

C2-VITESSE P4, 22.12.2026. Ordre du Chef (via COORD2) : « la Lage en moins de 3 s au téléphone ». Interrupteur de
**build** `VITE_PERF_CSS_KRITISCH_1221`, lu par `scripts/lib/css-kritisch-1221.mjs` (branché dans `vite.config.js`) :
aucune lecture d'`app_config`, aucune migration, aucune donnée, aucun droit.

## Le défaut (performance seulement, mesuré)
La feuille de l'app (`src/styles.js` → `<style id="josan-app-stil">`, posée par `hooks/useAppStil.js`) fait 2,44 Mo
(21 700 règles, 353 Ko gz) et voyage dans la coque d'App, avant le premier écran. Le premier écran d'un compte n'en
emploie qu'≈ 1 100 règles (≈ 5 %). Au téléphone (CPU ×4), l'analyse de la feuille (≈ 0,3 s) et chaque recalcul de style
sur 21 700 règles (≈ 0,7 s en tout avant la Lage) passent avant la Lage ; à froid, ses 353 Ko gz aussi.

## Ce que fait l'interrupteur
| valeur au build | effet |
|---|---|
| **AUS** (défaut ; variable absente ou autre que `an`) | `cssKritischPlugin()` ne rend **aucun plugin** : même code servi qu'h85 : comparé fichier par fichier (noms sans empreinte), la seule différence est l'entrée `"perf:css_kritisch_1221": true` que cette fiche ajoute à `fichenIndex.json` (et les empreintes qui en découlent) |
| **AN** (`VITE_PERF_CSS_KRITISCH_1221=an` dans l'environnement du build, ou la ligne dans `build-schalter.json`) | ① `src/styles.js`, pour tout importeur, devient un module virtuel : les **mêmes jetons** (C, FONT_STACK… ré-exportés de `styles/tokens.js` ; un écart arrête le build) et `css` = la **feuille critique** ; ② `hooks/useAppStil.js` devient `hooks/useAppStilKritisch1221.js` ; ③ la feuille entière (le vrai `styles.js`) devient un morceau à part, chargé par `import()` |

La feuille critique : les règles listées dans `scripts/lib/css-kritisch-1221.gen.json`, **dans l'ordre de la feuille**,
avec leurs @media / @supports ; toutes les @keyframes et @font-face. La liste est générée par
`scripts/c2-vitesse/css-kritisch.mjs --abdeckung` depuis le banc `scripts/c2-vitesse/app.mjs --css-nutzung` (Chromium,
monde de banc, clés de prod) : 15 rôles Büro × 390 / 820 / 1280 ; une règle y entre si elle touche un élément du premier
écran (à la Lage et au calme ; `:hover`, `:focus`, `:active` comptés) ou si la couverture de Chromium l'a vue (écran de boot).
Les comptes Mitarbeiter n'emploient pas cette feuille (MaSchlank a la sienne) : rien ne change pour eux.

**Le changement de feuille** (`useAppStilKritisch1221.js`) : la feuille critique est posée au premier rendu ; la feuille
entière la remplace **dans le même `<style>`** (même place dans `<head>`, donc même cascade qu'aujourd'hui) au premier de :
un écran est là (`[data-anker$=".schirm"]`) et le navigateur est libre ; une touche, un clic, une frappe ; au plus tard
2,5 s après la pose. Ensuite la feuille critique ne revient jamais. **L'état final est la feuille d'aujourd'hui, au caractère.**

## Preuve
- Navigateur (banc `app.mjs --css-pruefen`, build AUS) : pour chaque rôle et chaque largeur, les styles calculés de
  CHAQUE élément du premier écran et de ses `::before` / `::after` sont relevés avec la feuille entière, puis avec la
  feuille critique : **0 différence** (résultats dans le PRÊT et `docs/plan-1217/compte2/VITESSE-1221.md`).
- Banc `src/__tests__/c2-vitesse-1221/css-kritisch-1221.test.js` : AUS = aucun plugin ; sélection, ordre, @-règles ; la
  liste existe dans la feuille d'aujourd'hui ; jetons ; redirections ; changement de feuille (touche, écran, borne, échec).

## Hotfix du 22.12.2026 — « Profil wählen » sans mise en page
- **Vu par le Chef** (13:58, téléphone) : au démarrage d'un compte à plusieurs profils, les tuiles étaient des boutons gris bruts.
- **Cause** : la liste avait été relevée sur les premières pages des profils, jamais sur les écrans d'AVANT. L'écran de choix n'avait
  aucune règle, et rien n'y appelait la feuille entière avant la borne de 2,5 s ; un téléchargement tombé n'était pas redemandé.
- **Corrigé** : 232 règles de plus (1 547, ≈ 218 Ko) : choix du profil, chargement, attente, compte sans fiche, « Mein Bereich », app
  Mitarbeiter, Kundenmodus, bandeaux, à TOUTE largeur ; « Profil wählen » compte comme un écran (la feuille entière vient au creux) ;
  un téléchargement tombé est redemandé toutes les 4 s.
- **Preuve** : `scripts/c2-vitesse/start-schirme.mjs` (app entière, connexion réelle, feuille entière RETENUE sur le réseau, service
  worker et démarrage suivant compris) : avant, 15 tuiles brutes sur 15 ; après, 0 différence de style calculé à 320, 390, 412 et 1440.
  Banc durable : `src/__tests__/c2-vitesse-1221/css-start-schirme-1222.test.js` (rouge sur l'ancienne liste).

## Limites (honnêtes)
- Pendant le premier écran seulement : un élément qui n'existe pas dans le monde de banc (un état rare) peut manquer de
  styles jusqu'au changement de feuille (≤ 2,5 s, ou le premier geste). Une liste périmée (règle renommée) se voit à
  `node scripts/c2-vitesse/css-kritisch.mjs --pruefen` (1 = à régénérer) ; elle ne casse rien, elle retarde un style.
- Hors ligne : la feuille entière est un fichier /assets à part, mis en cache par le SW à son premier chargement (comme
  les autres morceaux). Une app ouverte en ligne moins de 2,5 s puis rouverte hors ligne garde la feuille critique.
- Le changement de feuille coûte, après le premier écran, l'analyse et un recalcul (≈ 0,3–0,6 s au téléphone ×4).

## Mesures (22.12.2026, banc `scripts/c2-vitesse/app.mjs`, Chefin, Europe/Berlin, clés de prod, gzip comme la prod)
Temps de la Lage après le clic de connexion, médiane de 3 passages (les 3 valeurs entre parenthèses). Build AUS = h85 ;
build AN = même code + `VITE_PERF_CSS_KRITISCH_1221=an`.

| téléphone simulé | largeur | AUS | AN | gain |
|---|---|---|---|---|
| à froid (CPU ×4, 9000 kbit, 60 ms) | 390 | 5,96 s (5,76 / 5,96 / 6,04) | **4,81 s** (4,60 / 4,81 / 4,97) | −1,15 s |
| à froid | 1280 | 5,34 s (4,81 / 5,34 / 5,38) | **4,40 s** (4,36 / 4,40 / 4,65) | −0,94 s |
| avec cache (CPU ×4, réseau rapide) | 390 | 2,80 s (2,71 / 2,80 / 3,03) | **2,43 s** (2,25 / 2,43 / 2,70) | −0,37 s |
| avec cache | 1280 | 3,23 s (3,22 / 3,23 / 3,23) | **2,49 s** (2,14 / 2,49 / 2,89) | −0,74 s |

La feuille entière (`styles-*.js`, 2,23 Mo, ≈ 353 Ko gz) n'est plus téléchargée avant le premier écran ; la feuille critique en
fait ≈ 180 Ko de texte (1 315 règles). Preuve navigateur : 0 différence de style calculé sur 45/45 écrans (15 rôles Büro ×
390 / 820 / 1280). À froid sur 9 Mbit, la Lage reste au-dessus de 3 s : le reste du JS d'App (≈ 5,5 Mo gz) domine.

**Rückweg** : retirer la variable / la ligne de `build-schalter.json` et rebâtir : clé AUS = app identique (même code qu'avant ; seule la liste des fiches connaît cette fiche, vérifié). Rien ne reste en base : aucune donnée, aucun stockage, aucune migration.

**Empfehlung: an** après lecture des mesures — le rendu final est identique ; seul le premier écran change de moment.
**Profil** : alle Büro-Profile (Lage, Leitstand…) ; Mitarbeiter : kein Unterschied (eigene Feuille).
- **Standardwerte** : Valeurs par défaut : aucune valeur à poser (borne OBERGRENZE_MS = 2500, source `src/hooks/useAppStilKritisch1221.js`).
- **Lohn/Projekte : manuell, auf Wunsch des Chefs.**

## 22.12.2026, 14:30 : retiré de `build-schalter.json` (hotfix demandé par le Chef)
Allumé, l'interrupteur laissait l'écran « Profil wählen » (compte à plusieurs profils, app ouverte sans rien toucher) sans
mise en page : la feuille critique n'avait que `.pw-tile` et `.pw-out`, et cet écran n'a pas d'ancre `.schirm`. Mesuré au
téléphone simulé (CPU ×4, 9 Mbit/s) : 4,1 s sans mise en page ; retiré : mise en page dès la première image.
Il ne revient qu'avec une liste qui couvre tous les écrans de démarrage ; le test `css-kritisch-1221.test.js` le vérifie.

## 23.12.2026 : liste complétée sur les premières pages (CSS-SOCLE, compte 4)
Avec un monde rempli et les clés de prod H96, la liste du 22.12. ne couvrait pas les premières pages : jusqu'à 31 éléments d'un autre
style dans la première image (badge du menu, disposition). 157 règles ajoutées (1 705 règles, 243 Ko de texte ; feuille entière 2 437 Ko).
Preuve : `scripts/css-messung-1223/start-kritisch.mjs`, 15 profils Büro × 390 et 1440, clair : 0 différence sur 30 pages ; sombre
(chefin, lohn) et 768 (chefin, teamleiter, material) : 0. L'interrupteur reste retiré de `build-schalter.json` ; COORD2 décide.
