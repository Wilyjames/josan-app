# concept:v2_quellen_1218 — V2 · Stand und Quelle an jedem Element (plan 1217, fenêtre QUELLEN, R3 + E4)

**Clé** : `read_from["concept:v2_quellen_1218"] = "an"` — AUS par défaut (absente). **Empfehlung: an** (après la pose).
Lue par `src/modules/v2/quellen/stempel.js` (`v2QuellenAn`), utilisée par `src/modules/v2/quellen/QuellStempel.jsx`.
Aucune migration, aucune écriture, aucun appel réseau, aucun signal créé (signalPlan.js : rien à ajouter).

**Profil** : jedes Profil, das das Element sieht; Quellen ohne Recht erscheinen als „nicht erlaubt“, ohne Uhrzeit und ohne Einzelheiten; Lohnquellen immer „nicht gelesen“.

**Ce que ça fait (AN)** — sur CHAQUE élément d'un écran V2 ou du Planspiel qui monte le tampon :
- « Stand hh:mm · Quelle » (même jour, heure de Berlin) ; autre jour : « Stand TT.MM. hh:mm · Quelle » ; jamais lue :
  « Stand nicht gemessen · Quelle · nicht gelesen » ;
- un des 6 états du concept ch. 13.3 (`zeit/zeitachse.js` `quelleBewerten`, réutilisé) : gelesen · teilweise · veraltet ·
  nicht gelesen · widerspruch · nicht erlaubt ; un élément à plusieurs sources prend l'état le moins sûr et la lecture la
  plus ancienne ;
- Planspiel : l'état des intérieurs (`gelesen / nicht gelesen / fehler`) est traduit dans les 6 états (`stempelAusInnen`) ;
  « fehler » = « nicht gelesen » ;
- S−1 / S+1 (`nachbarText`, réutilise `anschluss/quellenZeit.js` `nachbarWochen`) ;
- « Neu lesen » : seulement si l'hôte donne son geste de relecture et seulement pour nicht gelesen / teilweise / veraltet.

**Valeurs par défaut posées** : aucune durée de validité (`maxAlter`) n'est inventée : « veraltet » n'est affirmé que si
l'hôte passe une durée décidée par le propriétaire métier (LISTE-RESTE-V2-1218 §H). « widerspruch » seulement si l'hôte le
signale. Fuseau : Europe/Berlin (kern `berlinTeile`).

**Paie** : une source de paie (Lohn, Gehalt, Vergütung, Stundensatz, Zuschläge, Entgelt, Abrechnung) n'est jamais ouverte ni
lue : tampon « <Quelle> · nicht gelesen », sans heure, sans bouton. Lohn/Projekte : manuell, auf Wunsch des Chefs.

**Montage** : ce lot livre le composant et les fonctions pures ; les hôtes (écrans V2, `planspiel1215/**`) le montent par
leur propre lot (COORD → PLANSPIEL). Aucun fichier épinglé touché.

**Rückweg** : clé absente ou ≠ "an" → `QuellStempel` rend `null` : l'hôte est identique à l'octet.

**Banc** : `src/modules/v2/quellen/__tests__/quellen-stempel-1218.test.jsx`.
