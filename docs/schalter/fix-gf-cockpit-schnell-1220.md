# fix:gf_cockpit_schnell_1220

**Clé** : `read_from["fix:gf_cockpit_schnell_1220"]` = "an". Livrée AUS. Clé `fix:` : aucune ligne dans plan.js.
**Profil** : chefin et master (l'accueil est le GF-Cockpit) ; tout écran qui appelle `useGfZahlen`.
**Rückweg** : clé absente, illisible ou différente de "an" → `useGfZahlen` calcule l'année dans son grand `useMemo`, comme à la prod 8e88ae71b3 : écran et chiffres identiques à l'octet (12 empreintes sha256, UTC et Berlin).

**Pourquoi** : tâche LENTEUR (COORD3, 20.12.2026) — l'accueil chefin met 1,4 à 1,9 s à s'afficher. Profil de K-CONCEPT-LOTS (prod n°130, 150 personnes) : `useGfZahlen` pèse 2,7 s de CPU, dont 2,2 s dans son `useMemo` (GfCockpit.jsx:183). Ce `useMemo` est relancé à CHAQUE arrivée d'une source (Fuhrpark, Verwaltung, Material, Leitstand, Unbestätigt, Dokumente…), 13 rendus, et chaque fois il recalcule l'année entière par `firmenErgebnis`.

**Ce que fait la clé AN** :
- L'appel `firmenErgebnis({ … })` est écrit UNE fois (`jahrRechnen`), et calculé dans son propre `useMemo` (`jahrVorab`), qui ne dépend QUE de ce que l'appel lit : data, fin, fuelwk, rechnreg, ist, periode, anker, befund, lohnZaehlt, les 4 champs de Statistik du grand `useMemo`, et les données des requêtes Firmenquellen, Lohnkosten et Erlös je Schicht.
- L'arrivée d'une autre source (Fuhrpark, Leitstand, Material…) relance le grand `useMemo` (tuiles, Digest, Welt), mais plus l'année.
- Une panne du calcul de l'année est gardée et relancée dans le grand `useMemo` : même `geldFehler`, même message d'avertissement qu'avant (BUGS-947 S140-6).
- v2 (21.12, après la mesure de K-CONCEPT-LOTS : la v1 laissait `firmenErgebnis` tourner 3 à 4 fois) : l'année ATTEND que ses sources soient lues (Statistik, Firmenquellen, Lohnkosten, Erlös je Schicht). Jusque-là, rien n'est calculé ni chiffré et aucune panne n'est déclarée : c'est l'état qu'avait déjà l'écran avant l'arrivée du plan. Les résultats intermédiaires calculés sur des sources partielles disparaissent ; le résultat final est le même.
- Écarté (déclaré) : partager l'année entre GfCockpit et GfAbteilungLeiste, qui tous deux montent `useGfZahlen` sur /entscheidungen. `lohnZaehlt` est une fonction recréée par chaque appelant (`useLohnPforte`, fichier de paie, non modifiable), et `useStatistik` recrée ses valeurs par défaut par appelant. Aucune clé sûre n'existe donc sans toucher à la paie.
- Aucun calcul changé : la même fonction, avec les mêmes arguments. Aucun code de paie modifié ni lu.

**Ce que la clé ne fait PAS** : aucune lecture de plus, aucune écriture, aucun changement des chiffres ni de l'écran. Les secondaires du profil (cache de `namensSchluessel`/`gleicherName`, copie de la carte) ne sont pas dans ce lot.

**Fichiers** : `src/modules/koordination/components/GfCockpit.jsx` (aucune ligne ajoutée, même nombre de lignes que 8e88ae71b3 — gardes des hôtes : `jahrRechnen` et `jahrVorab` complètent la ligne existante `const dokVeille …`, l'appel devient `jahrVorab … : jahrRechnen()`, `jahrVorab` complète la dernière ligne des dépendances, l'import complète la ligne d'import existante) ; `src/modules/koordination/gfCockpitSchnell1220.js` (le lecteur strict).
**Bancs** : `src/modules/koordination/__tests__/gf-cockpit-schnell-1220.test.jsx`. ① AN = AUS, en comparant des empreintes : résultat de `useGfZahlen`, écran chefin et master, même nombre d'appels et mêmes arguments à `firmenErgebnis`, sur 4 mondes inventés (une année, sans semaines, sans données, calcul qui tombe). ② Les dépendances de `jahrVorab` couvrent tout ce que l'appel lit. ③ Lecteur strict. ④ v2 : une source en lecture → aucun calcul, aucune panne, état « pas encore de plan » ; sources lues → l'année. Sous vitest la paie est bouchonnée (paieBouchonVite) : `firmenErgebnis` y est remplacé par un faux déterministe, donc l'égalité du vrai calcul se mesure dans l'app.
**Mutations détectées** : résultat AN altéré ; dépendance `ezQ.data` retirée ; dépendance `fin` retirée ; erreur avalée ; erreur non relancée ; v2 : pas d'attente ; attente déclarée en panne ; Firmenquellen oubliée dans l'attente.
**Valeurs par défaut posées** : aucune.
**Bancs voisins** (v1 : 491 fichiers : GfCockpit, useGfZahlen, koordination, fiches ; v2 : les 77 qui lisent GfCockpit/useGfZahlen/GfAbteilungLeiste), UTC et Berlin, contre 8e88ae71b3 : 0 nouveau rouge.
**Mesure v1** (K-CONCEPT-LOTS, app réelle, carte n°130) : vrai calcul AN = AUS, « égal » ; accueil −0,1 s visible et −25 % de Σ des tâches longues, à la limite du bruit ; `firmenErgebnis` encore 3 à 4 fois. Mesure v2 : à faire.
