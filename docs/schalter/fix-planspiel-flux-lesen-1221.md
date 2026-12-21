# fix:planspiel_flux_lesen_1221

**Clé** : `read_from["fix:planspiel_flux_lesen_1221"]` = "an". Livrée AUS. Clé `fix:` : aucune ligne dans plan.js. Client seulement : aucune migration, aucune écriture, aucune lecture neuve, aucun réseau de plus.
**Profil** : tout profil qui ouvre le Planspiel (concept:planspiel_1215 AN) — Geschäftsführung, Administrator, Büro. Lohn : jamais (rien ne change ici : host/fluss1221.js saute toujours la paie).
**Rückweg** : clé absente, illisible ou ≠ "an" → `spaet.js` appelle exactement comme hier (`flussAnlegen(app)` puis `appDatenLaden` avec le même `laden`) ; la ville ne reçoit jamais `fluss.stand` : la légende reste en haut à gauche de la carte, les textes d'hier. SQL : `update public.app_config set value = value - 'fix:planspiel_flux_lesen_1221' where key = 'read_from';`

**Pourquoi** : captures du Chef (21.12, téléphone, compte GF, vraie app : « C'est normal ? »).
1. Le panneau « Flüsse: was fließt wohin » était posé en haut à gauche de la carte, PAR-DESSUS « Dein Betrieb als Stadt », la recherche, le sélecteur « KW 51 » et « Seit deinem letzten Blick » : boutons illisibles, ville cachée.
2. Les dimensions disaient « nicht gelesen » et « Netz-Verlauf: nicht gelesen · keine Punkte » alors que la ville tournait. **Cause** : l'accesseur `PL_APP.fluss` (host/fluss1221.js) lisait `PL_APP._q`, que `appDaten.jsx` ne pose qu'à la TOUTE FIN de `appDatenLaden` (après les niveaux de l'Autopilot, les Baustellen et le carnet des Stammdaten, le journal « Seit deinem letzten Blick », le chunk de la fiche). Sur téléphone, cette fin arrive tard (ou jamais si une étape d'après échoue) : les Drähte et le Netz-Verlauf, déjà lus, n'étaient pas vus, et la légende disait « nicht gelesen ». Les clés et les droits ne sont pas en cause (`netz:zwilling_verlauf_1201`, `zwilling:steuerung_1201` AN en prod ; GF porte `sonder.vollzugriff`).
3. « nicht gelesen » s'écrivait aussi PENDANT la lecture.

**Ce que la clé fait** :
- `host/flussLesen1221.js` (neuf) : le même `laden` (mêmes arguments, mêmes propriétés `voll`, `filPorten`), enveloppé : son résultat est déposé, dès qu'il arrive, sur `PL_APP._flussQ` (non énumérable : `Object.keys(PL_APP)` inchangé) ; l'accesseur `fluss` le lit tant que `PL_APP._q` n'est pas là. `fluss.stand = { fix: true, gelesen }`.
- La ville (`p3-karte.js`, `planspiel.gen.js` refait par `scripts/planspiel-1215/app-bauen.mjs`) : pendant la lecture « wird gelesen … » / « Netz-Verlauf: wird gelesen … » ; « nicht gelesen » seulement lecture finie et source en échec ; sinon le nombre, même 0.
- Mise en page : la légende des flux est rangée dans le tiroir du bas « Zeichen » (résumé « Zeichen · Flüsse », replié par défaut, en tête du tiroir) ; plus aucun panneau flottant en haut. Le tiroir monte au-dessus de la barre « Überblick … Einstellen » (il était caché dessous à 1280), ouvert il défile en lui-même (au plus 45 % de la scène). CSS dans `plan-app.css`, ciblé sur `[data-fluss1221]` / `.fx1221` (posés seulement clé AN).

**Fichiers** : `src/modules/planspiel1215/host/flussLesen1221.js` (neuf), `host/spaet.js` (la ligne d'import, toujours 7 lignes ; la ligne d'export d'hier inchangée), `host/fluss1221.js` (`flussAnlegen` : option `fix`), `docs/planspiel-1215/plan/p3-karte.js`, `plan-app.css`, `host/planspiel.gen.js` (régénéré).
**Bancs** : `src/modules/planspiel1215/__tests__/flux-lesen-1221.test.js` (UTC et Europe/Berlin) ; Chromium sur l'app montée (build local, coque réelle, monde PGlite inventé, toutes les clés AN de la prod + fiches « Empfehlung: an » des 17.–21.12) : `node src/modules/planspiel1215/__tests__/flux2-1221/flux2-app.mjs --dist <dist> --cles <CLES-AN-PROD> [--an] [--langsam tagesbericht_stamm_lesen:60000 --warten-ms 12000]` — 390 et 1280 : AN, aucun panneau ne coupe un autre (tiroir fermé et ouvert) ; lecture tardive lente : AUS « nicht gelesen » (rouge reproduit), AN les nombres.
**Valeurs par défaut posées** : aucune.

## Pose — Empfehlung

**Empfehlung: an.**
