# P3 P107 (train 42) — KW47 : marquer « P0 » les 2 Main KORIDOR
## Mesure et GESTE EXACT dans l'app. AUCUN code, AUCUN SQL, rien n'est joué.

M3.plan-a · 14.11 16:38Z · demandé par M4 (16:22Z, couverture du registre, passe 1 de CTRL).
Candidat lu : m4/train42-cand-v2-1114 @62841b3bc4. Prod de référence (repo) : 86cba9abef.
Registre : TRAIN-42 l.75. PLAN-3 l.132 : « jamais fait (geste dans l'app) · données plan (geste) ·
Wochenplan KW47 · décision D-2 ».

## 1. VERDICT : c'est une DONNÉE, pas du code. Je ne pose rien.
Conformément à ta consigne : si c'est une donnée à écrire en prod, je ne la pose pas, j'écris le geste.
Le voici. **Aucune branche t42 n'est ouverte, aucune clé neuve, aucune fiche, aucun banc** — il n'y a
rien à coder : le code qui lit ce marqueur est déjà livré et son interrupteur est **déjà AN**.

## 2. DOUBLON DE REGISTRE — P3 P107 et P1 P51 sont le MÊME geste
- TRAIN-42 **l.5** : « P1 P51 | "Lohn ohne Pause" reste : marquer "P0" les 2 Main KORIDOR de la KW47
  (ordre "fais-le") | 42 (geste) | — | `lohn:ohne_pause_schicht` (déjà AN) »
- TRAIN-42 **l.75** : « P3 P107 | KW47 : marquer "P0" les 2 Main KORIDOR (ordre "fais-le") | 42 »
Même semaine, même chantier, même marque, même train. PLAN-1 l.75 et PLAN-3 l.132 décrivent la même
chose, et PLAN-DE-TRAVAIL l.455 la redit une troisième fois. **Un geste = un exécutant.**
**DÉCIDÉ M3 (14.11 16:41Z) : P3 P107 est CLOS en « = P1 P51 », et CE FICHIER reste la référence du
geste pour M4.** C'est donc la ligne P1 P51 (TRAIN-42 l.5) qui porte le geste au registre ; tout ce qui
suit — le sens de « P0 », l'origine de la liste KORIDOR, le geste et son retour — vaut pour elle.

## 3. CE QUE « P0 » VEUT DIRE (mesuré dans le code, pas deviné)
Ce n'est **ni une priorité, ni un statut, ni un champ à part** : c'est un **marqueur de texte écrit à la
FIN de la cellule horaire du Kasten** (`D.uhrzeit`, `woche.js:837`).
- Lecteur : `src/lib/ohnePauseSchicht.js` (fichier neuf du hotfix du 13.11, ordre du propriétaire :
  « Dans le Lohn, les postes de 12 h "ohne Pause" sont comptés SANS déduction de pause »).
- `ohnePauseMarke(cellule)` est vraie si la cellule **se termine** par « ohne Pause », ou si
  `planPauseAus(cellule)` rend 0 — ce dernier accepte, **en fin de cellule** :
  `P0`, `p0`, `P 0`, `P:0`, `P=0`, `Pause 0`, `Pause: 0`, `P0 min`, `P0'`, et la même chose entre
  parenthèses ou après `(`, `,`, `;`, `/` ou une espace.
- `splitUhrzeit` (format.js) ne lit que le **début** de la cellule : von–bis ne bougent pas.
- Effet, interrupteur AN : pause = 0 pour ce poste, **au plan ET au Ist**
  (`lohn.js#pauseFuerSchicht`, `istEinsatz`), **sans Stichtag**.
- **Aucune borne de durée** : « P0 » sur un poste de 8 h paie aussi 8 h sans pause. C'est le point à
  surveiller — on ne marque QUE les deux postes demandés.
- Indépendant de ③ : `PAUSE_AUS_SCHICHTMODELL` reste éteint, **aucun autre poste ne bouge**.

Interrupteur : `read_from["lohn:ohne_pause_schicht"] === "an"` — **déjà AN** (TRAIN-42 l.5), lu à chaque
calcul (le cache `weekEinsaetze` le prend dans sa clé). Fiche : `docs/schalter/lohn-ohne-pause-schicht.md`.
**À vérifier avant le geste, en lecture seule** :
`select value ->> 'lohn:ohne_pause_schicht' from public.app_config where key = 'read_from';` → `an`.
Si ce n'était pas `an`, le geste serait sans effet sur le salaire et il faudrait s'arrêter là.

## 4. D'OÙ VIENT LA LISTE « KORIDOR »
« Main KORIDOR » est un **nom de Baustelle**, pas une liste de l'app : il n'existe aucune table, aucun
catalogue, aucune constante `KORIDOR` dans `src/`. Le seul endroit du dépôt où le nom apparaît est un
banc (`src/__tests__/hotfix-arbzg-gf-1113/ausnahme-4-tage-je-baustelle-pglite.test.js`), qui s'en sert
comme nom de chantier d'exemple — et qui montre au passage que la comparaison de nom de Baustelle est
**insensible à la casse** (« Main KORIDOR », « Main Koridor », « main koridor » y sont le même chantier).
Donc : **les « 2 Main KORIDOR » sont les deux Kästen de la KW47 dont la Baustelle est Main KORIDOR.**
Ils se trouvent à l'écran, pas dans une liste. Qui fait le geste doit les identifier dans le plan de la
KW47 — et c'est précisément pourquoi le propriétaire a demandé un geste humain.

## 5. QUI A LE DROIT — la question D-2 est DÉJÀ TRANCHÉE
PLAN-3 l.266 posait : « D-2 : quel compte fait le geste dans l'app ? ».
DECISIONS-PROPRIETAIRE.md, **06:59Z** : « D-2 (plan 3) : les Schichten P0 de la KW47 sont marquées par
les profils **Einsatzleitung, Geschäftsführung, Admin**. »
PLAN-DE-TRAVAIL l.455 le redit. **La question est fermée : il n'y a plus à la poser.**

## 6. LE GESTE EXACT (à faire par toi, dans l'app, avec un de ces trois profils)
Rien de tout ceci n'est à jouer en SQL.
1. Ouvrir le **Wochenplan de la KW47**.
2. Y trouver les **deux Kästen dont la Baustelle est « Main KORIDOR »** (la casse n'importe pas).
3. Pour **chacun des deux**, ouvrir la **cellule horaire du Kasten** (le champ qui contient
   « 06:00-18:00 » ou « 18:00-06:00 ») et **ajouter le marqueur À LA FIN**, après une espace :
   - `06:00-18:00 P0`
   - `18:00-06:00 P0`
   (« ohne Pause » ou « Pause 0 » marcheraient aussi ; prends **`P0`**, c'est la forme que le code écrit
   lui-même, la plus courte et celle des bancs.)
4. Enregistrer.
5. **Ne toucher à rien d'autre** : ni von–bis, ni la Baustelle, ni les lignes, ni un troisième Kasten.
   Un marqueur posé par erreur sur un autre poste lui enlève sa pause **sans aucune borne de durée**.

### Ce qu'on doit voir juste après (contrôle, lecture seule)
- Pour les deux postes marqués, la **pause passe à 0** dans le plan ET dans le Ist.
- Un poste de 12 h compte **720 min** au lieu de 660 (c'est exactement ce que mesure le banc
  `src/lib/__tests__/hotfix-lohn-ohne-pause-1113.test.js` : `KW47("06:00-18:00 P0", "18:00-06:00 P0")`
  → `[720, 720]`, contre `[660, 660]` avec un seul marqueur).
- **Aucun autre poste de la semaine ne change de pause.** C'est le contrôle le plus important.
- von–bis restent affichés tels quels (le marqueur est après, et `splitUhrzeit` ne lit que le début).

### Retour en arrière
Rouvrir la cellule et **retirer le ` P0`**. Immédiat, aucune donnée perdue, aucun recalcul à lancer :
le calcul relit la cellule. C'est la seule marche arrière, et elle est complète.

## 7. ANTI-DOUBLON
`git grep` sur le candidat : aucune trace d'un marqueur « P0 » posé dans des données livrées, et aucune
branche ne porte ce geste (CTRL avait déjà mesuré 0 trace). Le seul « P0 » du dépôt est dans les bancs
du hotfix et dans `gate-sweep.json` (où « P0 » est un code de porte sans rapport).

## 8. CE QUE JE N'AI PAS FAIT, ET POURQUOI
- Je n'ai **pas** ouvert de branche : il n'y a pas une ligne de code à écrire.
- Je n'ai **pas** posé de clé ni de fiche : la clé existe et est déjà AN.
- Je n'ai **pas** fait le geste : c'est une écriture de données en prod, elle ne m'appartient pas, et
  le propriétaire a nommé les trois profils qui la font.
- Je n'ai **pas** ouvert l'app du staging ni de la prod, et je n'ai pas lu la prod.

## 9. CE QUI RESTE
1. ~~Clore le doublon P3 P107 / P1 P51~~ — FAIT : P107 clos, P1 P51 porte, ce fichier est la référence (M3, 16:41Z).
2. Vérifier en lecture seule que `lohn:ohne_pause_schicht` vaut bien `an` en prod.
3. Faire le geste dans l'app avec un profil Einsatzleitung, Geschäftsführung ou Admin.
4. Contrôler les trois points du § 6, en particulier « aucun autre poste ne change ».
