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
| **AUS** (défaut ; variable absente ou autre que `an`) | `cssKritischPlugin()` ne rend **aucun plugin** : dist **octet pour octet identique** (vérifié contre h85, `diff -rq`) |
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

## Limites (honnêtes)
- Pendant le premier écran seulement : un élément qui n'existe pas dans le monde de banc (un état rare) peut manquer de
  styles jusqu'au changement de feuille (≤ 2,5 s, ou le premier geste). Une liste périmée (règle renommée) se voit à
  `node scripts/c2-vitesse/css-kritisch.mjs --pruefen` (1 = à régénérer) ; elle ne casse rien, elle retarde un style.
- Hors ligne : la feuille entière est un fichier /assets à part, mis en cache par le SW à son premier chargement (comme
  les autres morceaux). Une app ouverte en ligne moins de 2,5 s puis rouverte hors ligne garde la feuille critique.
- Le changement de feuille coûte, après le premier écran, l'analyse et un recalcul (≈ 0,3–0,6 s au téléphone ×4).

## Mesures
(voir le PRÊT P4 et VITESSE-1221.md §7)

**Rückweg** : retirer la variable / la ligne de `build-schalter.json` et rebâtir : clé AUS = app identique (dist octet pour octet, vérifié). Rien ne reste en base : aucune donnée, aucun stockage, aucune migration.

**Empfehlung: an** après lecture des mesures — le rendu final est identique ; seul le premier écran change de moment.
**Profil** : alle Büro-Profile (Lage, Leitstand…) ; Mitarbeiter : kein Unterschied (eigene Feuille).
- **Standardwerte** : Valeurs par défaut : aucune valeur à poser (borne OBERGRENZE_MS = 2500, source `src/hooks/useAppStilKritisch1221.js`).
- **Lohn/Projekte : manuell, auf Wunsch des Chefs.**
