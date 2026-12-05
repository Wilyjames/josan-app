# Hotfix « Mein Zwilling premium » — clé client `ui:mein_zwilling_premium_1205` (R17, 05.12)

Demande : propriétaire → M3, 05.12 18:15Z (vue en prod sur téléphone, 390 clair, compte Büro à une fonction sans rien en cours :
« l'écran doit être plus premium »). Arbitrage M3 18:20Z : **variante sans trait** (garde design3b « aucun trait coloré à gauche »
maintenu, sans exception ; l'action se signale par la pastille d'accent).
Branche **`m10/mein-zwilling-premium-1205` @ 51841ad9e0** (e44a62188e + correctif de props, NON M13 21:35Z), un commit sur la prod **m3/train25-1205 @9a974c34a3** (parent direct).

## Ce que fait le hotfix (client seul)
- `tagesbericht/schalter.js` : `MEIN_ZWILLING_PREMIUM_SCHALTER`, `meinZwillingPremiumAn()` (vrai seulement pour `"an"`), lue au rendu
  comme `ui:ressort_zwilling_1205`, sans bit de repeinte.
- `components/MeinZwilling.jsx` : +8 lignes. Sous la clé, le rendu est délégué à `components/MeinZwillingPremium.jsx`. Les hooks, la
  lecture et les gestes restent ceux de MeinZwilling. Sous AUS, le code d'hier s'exécute tel quel.
- `components/MeinZwillingPremium.jsx` (neuf) : 
  1. en-tête sobre : titre, phrase, **date du jour** (jour du serveur, Berlin : `meinZwillingTag.js`), chips (Vertretung marquée) ; pas de héros ;
  2. **rien en cours** : UNE carte calme, icône au trait du système (`StartIcon` « kreishaken »), « Heute liegt nichts bei dir »,
     une ligne « Keine offenen Schritte, Aufträge oder Signale … », la Vertretung en une ligne (ou en liste compacte si elle existe) ;
  3. **du contenu** : seuls Schritte, Aufträge, Signale non vides en carte, dans cet ordre, puis Vertretung ; pastille seulement > 0 ;
     **pastille d'accent** (or-blass / or-tief) sur Schritte ouverts et Aufträge non übernommen, neutre ailleurs ; les domaines vides
     en une ligne discrète « Ruhig: … » ;
  4. Vertretung compacte : « Ich vertrete » / « Mich vertreten », une ligne par personne (nom affiché seul), fonction, jour, rang ;
  5. sans fonction / échec / chargement : les textes d'hier.
- CSS : 35 règles en fin de `styles/tagesbericht.js`, toutes `.tb-modul[data-design] … .tb-mzp-*`, jetons `--tbd-*`, aucune longueur
  en dur, aucun trait coloré à gauche. À 1280, la grille est en flex-wrap : chaque rangée va jusqu'au bord (aucune colonne vide).
  La Vertretung y met ses deux groupes côte à côte.
- Aucune migration, aucune RPC, aucun droit, aucune vue. **Aucun intouchable** : App.jsx, styles.js, roles.js, AuthGate.jsx et le CSS
  commun ne sont pas touchés. Le bandeau commun n'est pas touché.
- Fiche `docs/schalter/ui-mein-zwilling-premium-1205.md` (clé client seule, pas dans ETAT-CIBLE, règle t12).
- lauf4 régénéré par générateur (TZ Berlin) : numéros de ligne de MeinZwilling seulement.

## Preuves
- **AUS = la prod à l'octet** (`mein-zwilling-premium-aus-1205`, 7 tests) :
  - 9 états (fuhrpark, material, sans fonction, rien en cours, Vertretung seule, une section, échec, Abläufe non lus, chargement) × 5 cartes AUS (sans carte, absente, « aus », « ein », illisible) : md5 = **empreintes prises sur 9a974c34a3 avant tout changement**, UTC = Berlin ; aucune classe `tb-mzp` ;
  - la feuille avant le bloc premium = la feuille de la prod (longueur 424209, md5 `ddcbaf9c…`) ;
  - le bloc ne contient que des règles `.tb-mzp-*`.
- **AN** (`mein-zwilling-premium-an-1205`, 8 tests) : tout vide, une section, tout plein, Aufträge tous übernommen, Vertretung seule,
  en-tête et date (dont le jour du changement d'heure), états d'hier, aucune uuid ni montant.
- **Chromium** (`premium-browser.test.js`, 21 tests ; 29 avec les captures) :
  - 5 états × 390/1280 × clair/sombre : pas de débord, pas de héros, **contraste ≥ 4.5 pour tout texte**, ≤ 2 graisses par carte, marge intérieure ≥ 12 px, aucune colonne vide à 1280, l'icône au trait ;
  - les gestes cliqués sous la clé : mêmes appels qu'hier.
- **Captures** `captures-zwilling-premium/` (16 png, échelle 2, données inventées) : avant (AUS = prod) et après (AN), tout vide et tout plein, 390/1280, clair/sombre. Je les ai regardées.
- **Build factice D70** : 140 assets (MAX_ASSETS 140), 0 référence de projet, l'écran reste dans le morceau `tagesbericht` existant ; rien de dist/ commité.
- eslint : 0 erreur sur les fichiers du hotfix. L'erreur `no-useless-assignment` de schalter.js existe déjà sur la prod (l.314) et n'a pas été touchée.
- **Bancs voisins** (`--maxWorkers=1`, flock, UTC puis Berlin) : tout `tagesbericht/__tests__`, lauf4, Mein Zwilling (lot), hotfix Zwilling-Name, netz-emoji, feuilles et écrans qui lisent `styles/tagesbericht` ; 1920 fichiers, 6258 tests :
  - **UTC** : 6070 verts, 3 rouges, 185 sautés ; **Berlin** : 6251 verts, 1 rouge, 6 sautés ;
  - rouges, tous verts rejoués seuls, en UTC puis à Berlin (4 fichiers, 45/45 chacun) : `lauf4/liens` ④ et `lauf4/waechter-bank-parameter` ① (erreur de pile à la collecte, UTC), `zwilling-lernen-komplett` (mesure 57 ms < 50, UTC), `netz-eskalation-deckel` (mesure 1120 ms < 1000, Berlin) ;
  - les 4 `banc-*` de lauf4 exigent Berlin, verts à Berlin.
  - **Aucun rouge causé.**

## Clés à allumer après la pose
- `ui:mein_zwilling_premium_1205` = `an` (ne vaut que là où `zwilling:mein_zwilling_1205` est déjà an), après le GO de M3 et l'accord de la propriétaire :
  `update public.app_config set value = value || '{"ui:mein_zwilling_premium_1205":"an"}'::jsonb where key = 'read_from';`
- Retour : `update public.app_config set value = value - 'ui:mein_zwilling_premium_1205' where key = 'read_from';`

Relecture : M11, puis M3 pour les captures.
