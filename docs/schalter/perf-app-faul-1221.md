# `perf:app_faul_1221` — trois écrans d'App.jsx à la demande (interrupteur de BUILD)

C2-VITESSE P5, 22.12.2026. Ordre du Chef (via COORD2) : « la Lage en moins de 3 s au téléphone » ; levier ② : les écrans
qu'App.jsx importe statiquement. Interrupteur de **build** `VITE_PERF_APP_FAUL_1221`, lu par `scripts/lib/app-faul-1221.mjs`
(branché dans `vite.config.js` sur `PLAN.plugin`) : aucune lecture d'`app_config`, aucune migration, aucune donnée, aucun droit.

## Le défaut (performance seulement, mesuré)
App.jsx importe statiquement presque toute l'app (≈ 21 Mo de source dans sa coque) : tout est téléchargé et évalué avant
la Lage. Parmi ses imports directs, trois écrans ne sont rendus que sur leur propre vue :
| écran | rendu seulement | poids exclusif (source) |
|---|---|---|
| `components/GlobalSearch.jsx` | `{sucheOpen&&<GlobalSearch …/>}` (recherche ouverte) | ≈ 159 Ko |
| `modules/stammdaten/StammdatenSchirm.jsx` (`Stammdaten`) | `{view==="stamm"&&<Stammdaten …/>}` | ≈ 151 Ko |
| `modules/bestaetigung/components/UnbestaetigtBoard.jsx` | `{view==="unbest"&&…<UnbestaetigtBoard …/>}` | ≈ 69 Ko |

Les autres gros imports d'App (repositories, logique, ZwillingModulBand et GfAbteilungLeiste rendus sur la Lage, MaHeuteTor
dont une méthode statique sert) ne peuvent pas partir ainsi : ce levier est petit, et le dit.

## Ce que fait l'interrupteur
| valeur au build | effet |
|---|---|
| **AUS** (défaut ; variable absente ou autre que `an`) | `appFaulPlugin()` ne rend **aucun plugin** : App.jsx et le code servi sont ceux d'aujourd'hui (seule l'entrée de cette fiche dans `fichenIndex.json` diffère) |
| **AN** (`VITE_PERF_APP_FAUL_1221=an` au build, ou la ligne dans `build-schalter.json`) | au build seulement, dans App.jsx, les trois lignes d'import deviennent `const X=faul(()=>import(…))` (le filet des 80 autres écrans à la demande d'App : `components/FaulerBildschirm.jsx`) ; leurs fichiers rejoignent la liste du préchargement au repos (`lib/faulVorladen.js`, hors ligne) |

Garde-fous : le build s'arrête si une ligne d'import n'est pas trouvée exactement une fois, si App.jsx n'importe plus
`faul`, ou si le nom sert à autre chose qu'un élément JSX (lu sur l'arbre syntaxique : commentaires et chaînes ne comptent
pas ; `export { Stammdaten }` reste un composant, aucun module ne l'importe d'App).

Effet visible : à la PREMIÈRE ouverture de la recherche, des Stammdaten ou de « Unbestätigt » dans une session, le gabarit
« Wird geladen … » peut paraître le temps du fichier (préchargé au repos 8 s après la connexion, comme les autres écrans
à la demande).

## Banc
`src/__tests__/c2-vitesse-1221/app-faul-1221.test.js` : AUS = aucun plugin ; la réécriture (trois lignes, même nombre de
lignes, le reste identique) ; les gardes (absent, double, emploi hors JSX) ; les conditions de rendu ; le préchargement.

## Mesures — NON LIVRÉ (aucun gain mesuré)
Banc `scripts/c2-vitesse/app.mjs`, Chefin, Berlin, clés de prod. Les deux builds ont perf:css_kritisch_1221 AN ; la colonne
de droite a en plus cette clé AN. Lage après le clic, médiane de 3 passages :
| téléphone | largeur | P4 seul | P4 + P5 |
|---|---|---|---|
| à froid (CPU ×4, 9000 kbit) | 390 | 4,73 s | 5,03 s |
| à froid | 1280 | 4,26 s | 4,44 s |
| avec cache (CPU ×4) | 390 | 2,09 s | 2,57 s |
| avec cache | 1280 | 2,66 s | 2,62 s |
La coque perd 0,19 Mo brut (67 Ko gz), mais le morceau `App` disparaît dans `geteilt` (le découpage change d'ordre).
Résultat : aucun gain, plutôt une perte dans le bruit. **Empfehlung: aus** tant qu'un découpage n'est pas mesuré meilleur.

**Rückweg** : retirer la variable / la ligne de `build-schalter.json` et rebâtir : clé AUS = app identique (même code qu'avant ; seule la liste des fiches connaît cette fiche). Rien ne reste en base : aucune donnée, aucun stockage, aucune migration.

**Empfehlung: aus** — mesuré sans gain (voir Mesures) ; la clé reste AUS.
**Profil** : alle Büro-Profile mit Suche, Stammdaten oder „Unbestätigt“ ; Mitarbeiter : kein Unterschied.
- **Standardwerte** : Valeurs par défaut : aucune valeur à poser (liste ZIELE, source `scripts/lib/app-faul-1221.mjs`).
- **Lohn/Projekte : manuell, auf Wunsch des Chefs.**
