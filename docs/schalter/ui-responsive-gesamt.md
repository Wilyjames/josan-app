# Interrupteur `ui:responsive_gesamt` — la feuille R3.1.1 « responsive d'ensemble » (P3 P87)

**Position par défaut : AUS.** Sous AUS, le rendu est EXACTEMENT celui d'aujourd'hui, mesuré, pas déduit (voir « Preuve »). L'allumage reste un geste séparé, avec verrou, **après le train 43** : ce n'est pas un correctif, c'est une refonte d'échelles et de gouttières sur toute l'app.
Origine : P3 P87 (train 41, couloir A11Y-TUTO), rouge neuf du 41 relevé par nav37 au banc `src/__tests__/hotfix-kraft-css-1111/ma-eingang-css.test.js` — « bureau 1920×1080 · 2026-11-09: expected 16 to be less than 16 » : la feuille entrait dans le gabarit de `styles.js` **sans interrupteur**, et l'en-tête de jour du Leitstand Kraftstoff atteignait la taille des noms de cartes.

## Qui l'écrit, qui le lit
- **Un seul écrivain**, et c'est le seul endroit qui pose quoi que ce soit : `src/styles/responsiveGesamtSchalter.js` (`responsiveGesamtAn`, `responsiveGesamtEinsetzen`). Il lit la clé et pose l'attribut `data-r311` sur `<html>`.
- **Le démarrage** : `src/styles/responsiveGesamtStart.js`, un import à effet de bord dans `src/main.jsx`, comme `src/lib/maResponsiv.js`.
- **La feuille** : `src/styles/responsive-gesamt.js` (`CSS_RESPONSIVE_GESAMT`, 282 lignes), entrée dans le gabarit de `styles.js` aux lignes 7 et 21439 (fichier de lignes `travail/M4/lignes/T41/P87.txt`, posé par l'assembleur).
- `app_config.read_from["ui:responsive_gesamt"] = "an"` → EIN. Absente, ou **toute** autre valeur → AUS.
- **Une lecture qui jette = AUS** : `responsiveGesamtAn()` enferme la lecture dans un `try` et rend `false` au moindre incident. Sans `document`, sans `window`, ou avec un `documentElement` absent, le poseur ne fait rien et rend `false`.

## Comment l'interrupteur tient, et pourquoi il n'est pas lu dans `styles.js`
`styles.js` est un **gabarit**, lu une seule fois à l'import et sans effet de bord (aucun `document` / `window` / `appendChild` au niveau module — c'est ce que `main.jsx` dit de lui l. 15-19). On ne peut donc pas y lire une clé : la chaîne est déjà construite quand la clé devient lisible.
Alors **chaque règle de la feuille est PORTÉE par `html[data-r311]`** — les 51 lignes de sélecteurs, dedans les blocs `@media` et `@container`. La feuille entre dans le gabarit comme les autres, mais elle reste **inerte** tant que personne ne pose l'attribut. AUS, c'est-à-dire aujourd'hui : rien n'est posé, rien ne s'applique.

## Pourquoi le poseur regarde plus d'une fois (et pourquoi il ne boucle pas)
`schalterAn` (`src/data/backendFlag.js`) lit une carte **remplie après le démarrage** : `ladeKonfig` part en tâche de fond, et le cache se rafraîchit toutes les 5 minutes. À l'instant de l'import, la carte est nulle et **toute clé vaut AUS**, y compris une clé que l'équipe a allumée. Un poseur qui ne regarderait qu'une fois serait donc éteint à chaque démarrage à froid, et la feuille ne vivrait jamais.
Il regarde donc encore, aux moments que la maison a déjà : `DOMContentLoaded`, `load`, le retour de visibilité, plus deux rendez-vous courts (4 s et 15 s). **Au plus cinq regards**, aucun intervalle, aucune boucle, et tout est retiré dès que l'attribut est posé. Sous AUS, ces regards lisent un drapeau en cache et s'effacent : aucun coût, aucun effet.
Variante possible si l'on veut la pose **synchrone** dès le premier écran après l'allumage : inscrire la clé dans `GEMERKTE_SCHALTER` (`src/data/backendFlag.js`) et lire par `schalterAnGemerkt`, comme C5 le fait pour l'écran de connexion. Cela demande une ligne hors du couloir A11Y-TUTO. **Tranché par M4 le 14.11.2026 à 16:25Z : NON au train 41**, la variante part aux TROUS, à revoir après le train 43. Le poseur du 41 est donc bien celui à cinq regards décrit ci-dessus.

## Ce que EIN change
Rien dans les données, aucun droit, aucune lecture, aucune porte d'écriture, aucune migration : **du CSS seulement**. La feuille R3.1.1 reprend, sur toute l'app, les échelles de texte, les gouttières et les tableaux larges :

| | AUS (aujourd'hui) | EIN |
|---|---|---|
| Échelles de texte | celles de `styles.js` et `qualitaet.js` | variables `--fs-*` de la feuille, par paliers de largeur |
| Tableaux larges (`.table-scroll`, `.tbl-wrap`, `.matrix-scroll`) | défilement du gabarit | `--tabellen-faktor` et requêtes `@container` |
| Cockpit de l'Einsatzleiter, `.ki-tabelle`, `.kpis.big` | rendu du gabarit | conteneurs nommés (`cockheute`, `kitab`), tailles qui suivent le conteneur et non la fenêtre |
| Puces `.kf-chip` / `.wchip` | rendu du gabarit | `display:inline-block` (elles ne se coupent plus en fin de ligne) |

## Bascule et retour arrière (M4)
```sql
update public.app_config set value = coalesce(value, '{}'::jsonb) || '{"ui:responsive_gesamt":"an"}'::jsonb where key = 'read_from';
update public.app_config set value = value - 'ui:responsive_gesamt' where key = 'read_from';
```
**RÜCKWEG complet et immédiat**, sans redéploiement et sans rien à défaire : retirer la valeur ; le cache se relit dans les 5 minutes, le prochain démarrage ne pose plus l'attribut, et la feuille redevient inerte. Rien n'a été écrit nulle part — ni en base, ni sur l'appareil. Un onglet déjà ouvert garde l'attribut jusqu'à son rechargement (c'est du CSS : aucune donnée en jeu).

## Bancs
- `src/__tests__/r311-responsive-gesamt.test.js` (18 verts) : le contenu de la feuille, **chaque** règle porte `html[data-r311]`, les règles internes aux `@media` / `@container` aussi, un seul poseur sous la clé, AUS par défaut.
- `src/__tests__/p87-poseur-r311.test.js` (7 verts) : AUS = aucun attribut ; EIN = attribut posé une seule fois ; l'import à effet de bord ; **la carte arrivée après le démarrage** ; AUS reste AUS quoi qu'il arrive ; les rendez-vous sont bornés.
- `src/__tests__/hotfix-kraft-css-1111/ma-eingang-css.test.js` (12 verts, navigateur) : le rouge du 41 est fermé.
- `src/__tests__/r35-tablet-touch-und-satzmatrix.test.js` (7 verts) : les épingles de `styles.js` (ligne 6 et dernière ligne) tiennent toujours.

## Preuve que AUS = aujourd'hui
Mesure au navigateur (chromium), trois rendus comparés : le gabarit du candidat de gel seul / le candidat + la feuille **sans** l'attribut / le candidat + la feuille **avec** l'attribut, en 1920×1080, 1024×768, 390×844 et 320×568. Sous AUS, le rendu est identique à celui du gel sur les quatre tailles ; avec l'attribut, il change. Le portail marche dans les deux sens.

## Écran à contrôler avant tout allumage (clé EIN, staging)
Leitstand Kraftstoff (l'en-tête de jour, le rouge d'origine), le cockpit de l'Einsatzleiter, un tableau large (Matrix), les puces de filtre — à 320, 390, 1024 et 1440 px, en clair et en sombre. **0 défaut exigé avant l'allumage**, et l'allumage après le train 43.
