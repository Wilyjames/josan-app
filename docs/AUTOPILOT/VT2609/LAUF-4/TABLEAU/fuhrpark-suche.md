# fuhrpark-suche — ligne d'état

Fenêtre FUHRPARK-SUCHE (coordinateur A). Branche `claude/fuhrpark-suche`, base `origin/coord/train-ecrans-5` @ 5780c899cc.
le propriétaire, mot pour mot : « dans le module fuhrpark tu dois instaurer un systeme de recherche » ; élargi (A, 15:0xZ) :
« dans les modules où il y a beaucoup de données tu dois mettre un système de recherche ».

| Date (Berlin) | État | Quoi |
|---|---|---|
| 09.11.2026 | RENDU lot 1 | Recherche du module + navigation. Composant PARTAGÉ `gemeinsam/ModulSuche` (règle pure `modulSuche.js`, feuille JS `modulSucheStil.js`) ; le Fuhrpark en est le premier client (`fuhrpark/suche/`). Tête 259d5657ca. Bancs 30/30 verts, mutant (forme compacte cassée) 7 rouges ; ESLint 0 ; build 0. App.jsx, styles.js, roles.js intouchés ; FuhrparkBereich 2377 lignes (remplacements purs). |
| 09.11.2026 | RENDU lot 2 | Filtres d'écran alignés : `gemeinsam/ListenFilter` + `useListenFilter` (même grammaire que la recherche), onze filtres — dix écrans + le « Mitarbeiter suchen » des Führerscheine aligné (nom, numéro, classe), tous sous `LeseFeld`/`LeseKnopf` (lecture seule). Objet retrouvé : cellules éclairées au bureau, carte cerclée au téléphone. Bancs 41/41 ; mutant (`listePasst` laisse tout passer) 5 rouges ; module + gemeinsam + design 86 fichiers / 911 verts ; ESLint 0 ; build 0. Captures : `RAPPORTS/FUHRPARK-SUCHE/`. |

## Décisions

1. **Navigation par l'adresse.** Le Fuhrpark ne tient pas `go` : il écrit l'adresse de l'écran (`adresseBauen`) et annonce
   un `popstate`, le geste du bouton Retour que la coque lit déjà (`ortAnwenden` → `go`, qui juge le droit). Aucune ligne
   d'App.jsx, aucun jeton.
2. **Positionné sur l'objet** par `data-fuhrpark-key` (la convention déjà posée sur Protokolle, Ereignisse, Kfz-Kosten) :
   ajoutée sur la Fahrzeugliste, Zuordnung, Führerscheine, Postfach, TÜV & Wartung, Versicherung. Défilement, contour
   `--fokus` 2,6 s, focus programmatique.
3. **Clavier** : « / » (hors champ) et Strg+K en capture — dans le Fuhrpark, la recherche du module passe avant la
   recherche globale ; Échap vide.
4. **Pas de fichier .css** : un asset de plus dépassait MAX_ASSETS (141 > 140, public/sw.js). Patron `maHeute/stil.js`.
5. **ESLint 0 sur FuhrparkBereich** : deux erreurs de pureté préexistantes (l.709, `Math.random`/`Date.now` dans le corps
   de ZuordnungKarte) levées par `fuhrpark/rufSchluessel.js`, même forme de clef.
6. **Bancs anciens alignés, pas affaiblis** : `audit-09-h1` (la recherche des Führerscheine reste un `LeseFeld`, désormais
   via `<ListenFilter Eingabe={LeseFeld}>`) ; `design.klassen-existieren` lit `MODUL_SUCHE_CSS` comme les autres feuilles JS.
   Les bancs C-8/C-9 lisent `{faellig.map(`/`{wartungen.map(` mot pour mot : le filtre s'applique à la définition.
