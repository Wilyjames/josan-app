# RENDU · volet buero (lohn-ouverts-bu)

Worktree /home/user/lo-bu, branche `lohn-ouverts-bu`, tête **9657d1333** (un commit sur e9e700e1f, rien de poussé).
nachweis.js, lib/lohn.js et logic.js n'ont pas été touchés.

## m2 / m3 / m12 · Fixgehalt Büro : grille, « Unbezahlt frei », Wartezeit Krank

**Ce qui n'allait pas.** `bueroKategorienJeMa` sautait les fiches `modus:"fix"`, et `bueroAbwesenheitDazu` faisait `continue` dès que `je[maId].fix` était vrai. Le Fixgehalt tombait donc entier, quels que soient la grille, l'Unbezahlt ou la Wartezeit.

**Correctif** (src/modules/lohn/buero.js) :
- **l.28** : imports de `absenzBezahlt` (lib/vertrag.js), `urlaubUnbezahlt` et `abwesenheitInKraft` (abwesenheit/regeln.js), `gleicherName` (lib/format.js).
- **l.1239-1248, `bueroKategorienJeMa`** : une fiche au Fixgehalt rend maintenant ses jours d'absence, marqués `fixModus: true`.
  - On y ajoute les jours « Unbezahlt frei » (antrag en vigueur, Mo–Fr, dans Eintritt…Austritt), au format `{kuerzel:"Unbezahlt"}`. `kategorienAusDaten` ne les rend pas.
  - Un jour Unbezahlt prime sur la catégorie du même jour (Krank ou Feiertag), sauf un jour Büro validé.
- **l.1264-1268, `bueroAbwesenheitDazu`** :
  - Si `je.fix` est vrai, on appelle `_fixAbzug`.
  - Si des jours `fixModus` arrivent sans Fixgehalt dans `je` (cas de la Statistik hors mois entier), ils sont ignorés, comme avant.
- **l.1280-1315** : nouvelles fonctions `_werktage(monat)` et `_fixAbzug`.
  - Un jour est non payé s'il est Unbezahlt, ou Krank en Wartezeit (`bueroKrankInWartezeit`), ou si `!absenzBezahlt` sur la grille du contrat.
  - Krank reste forcé payé hors Wartezeit (R355 Nachtrag), comme dans la branche Stundenlohn. Une fiche sans `vertrag` est traitée en Vollzeit (R355), règle gardée.
  - Tagessatz = Fixgehalt anteilig (`bueroFixAnteil`) / Arbeitstage Mo–Fr dans Eintritt…Austritt du mois (bornes `bueroImArbeitsverhaeltnis`). Le retrait est plafonné au montant et n'est appliqué qu'une fois.
  - Le calcul est tracé dans `je.fixAbzug = {tage, betrag, tagessatz, arbeitstage}`.
- Un jour payé ne change rien : ni `abwesenheit` ni `fixAbzug` (les témoins r354-f0 et reste2 restent verts).

**Décision prise sur la base de la part du jour.** Le brief dit « Fixgehalt / jours ouvrés du contrat dans le mois ». Je l'ai lu comme : montant anteilig / jours ouvrés Mo–Fr dans l'emploi. Sur un mois entier, c'est bien Fixgehalt / jours ouvrés. Sur un mois partiel, cela reste cohérent avec le prorata calendaire : si tous les jours employés sont non payés, le montant tombe à 0 €. Les Feiertage comptent comme jours ouvrés, puisqu'ils sont payés dans le fixe.

**Les surfaces suivent sans modification :**
- l'écran BueroTab l.360 (`bueroAbwesenheitDazu(bueroLohnMonat(...), bueroKategorienJeMa(...))`) ;
- la photo de clôture (l.762 via `bueroKategorienGelesen`) ;
- le DATEV Büro (`bueroDatevZeilen` lit `betrag`) ;
- lnAbgleichVergleich ;
- la Statistik, seau « buero » de `firmenkosten.js`.

**Banc** src/modules/lohn/__tests__/audit/lohn-ouverts-buero-fix-unbezahlt.test.js, rouge 6/7 puis vert 7/7. Chaque cas vérifie que l'écran, la photo, le DATEV et la Statistik donnent le même montant :

| Cas | Montant |
|---|---|
| grille vollzeit.urlaub=false, 2 j | 2000 € (sur 2200) |
| Unbezahlt 1 j | 2100 € |
| Krank en Wartezeit 05-06.10 (Eintritt 01.10), puis Krank payé 29-30.10 | 2000 € |
| fiche sans vertrag | 2100 € |
| Teilmonat (Eintritt 16.10, 3100 €) avec 1 j Unbezahlt | 1454,55 € |
| témoins : congés payés, jour Büro validé dans un Unbezahlt | inchangé |

**Mutants tués** :
- suppression du test de Wartezeit : 1 test rouge ;
- dénominateur pris sur tous les jours Mo–Fr du mois au lieu des jours d'emploi : 1 rouge ;
- suppression de la règle Unbezahlt : 3 rouges.

**Voisins** : `src/modules/lohn/__tests__/` (audit compris), `src/__tests__/r355`, `r353`, `src/modules/statistik/__tests__` → 415 fichiers, 3810/3810 verts.

## m1 · Droit aux congés au prorata à l'entrée ou à la sortie

**Où il est calculé.** `urlaubsAnspruchStandard` et `vertragsAnspruch` dans src/lib/vertrag.js. Il est lu par VerwaltungBereich, useUrlaubVorschau, AbwesenheitHinweise, legacy App et verwaltung/urlaubAnspruch.js.

**Correctif** (src/lib/vertrag.js l.53-87) : nouvelle fonction `urlaubsAnspruchTeiljahr(jahresAnspruch, ma, jahr)`.
- 1/12 par mois **complet** d'emploi dans l'année, seulement quand l'Eintritt ou l'Austritt tombe dans `jahr`. Arrondi au demi-jour supérieur. Avant l'entrée ou après la sortie : 0.
- `urlaubsAnspruchStandard(ma, jahr)` et `vertragsAnspruch(ma, jahr)` prennent un `jahr` optionnel (par défaut l'année courante).
- La saisie de la personne (`ma.urlaubTage`) prime toujours et n'est pas proratisée. L'Anspruch saisi au Konto prime aussi, comme avant (`urlaubAnspruchAnzeige`).

Appelants qui passent l'année :
- VerwaltungBereich.jsx l.1878 : `k.jahr || année courante` ;
- AbwesenheitHinweise.jsx l.30 : l'année du mois ;
- legacy/App.jsx l.21331-21333 : `yr` (ligne déplacée, le nombre de lignes ne change pas).

Les autres lecteurs prennent l'année courante.

**Décision ajoutée de moi-même, à confirmer** : un plancher légal de 20 j pour Vollzeit (BUrlG §3/§4/§5 Abs. 1 c, semaine de 5 jours).
- Il s'applique quand la Wartezeit de 6 mois s'accomplit dans l'année et qu'il n'y a pas de sortie au 1er semestre.
- Sans lui, une entrée au 01.03 donnerait 20 j, mais une entrée au 01.05 donnerait 16 j, et une sortie au 31.08 donnerait 16 j : sous le minimum légal.
- Le Teilzeit n'a pas de plancher, car le nombre de jours par semaine est inconnu et je ne l'ai pas inventé.
- C'est une décision métier : si le propriétaire n'en veut pas, il suffit de retirer la ligne `tage = Math.max(...)`. Les cas du brief ne sont pas touchés.
- 24 et 12 divisés par 12 donnent toujours un entier : l'arrondi au demi-jour ne s'applique en pratique jamais aux défauts de contrat.

**Banc** src/modules/lohn/__tests__/audit/lohn-ouverts-urlaub-anspruch-teiljahr.test.js, rouge 6/7 puis vert 7/7 :
- entrée 01.07 → 12 j Vollzeit / 6 j Teilzeit ;
- sortie 31.03 → 6 j ;
- ajustement manuel 20 → 20 (aussi via `anspruchQuelle`) ;
- divers mois partiels ;
- plancher légal ;
- témoins : année pleine, années voisines, minijob → null.

**Mutants tués** :
- comptage des mois partiels au lieu des mois complets : 1 rouge ;
- suppression du plancher : 1 rouge.

**Voisins** : verwaltung, abwesenheit, src/lib, nachweis, interaktion.urlaub-anspruch, szenario200.01, szenario.27b, lohn audit → 727/728 fichiers verts.
- Le seul rouge est `src/lib/__tests__/wache1-jede-tabelle-sagt-ihre-klasse.test.js` (« aucune table créée après la photographie ne reste sans classe »). Il est **déjà rouge sur la base e9e700e1f sans mes changements** (vérifié par stash) : il ne vient pas de ce volet.

## Points non traités
- BueroTab n'affiche pas encore le détail `fixAbzug` (jours retirés, Tagessatz). Le montant est juste, mais l'explication n'apparaît pas à l'écran. Ce serait un petit ajout d'interface si souhaité.
- Un Feiertag pendant un « Unbezahlt frei » est retiré du fixe (pas de Feiertagslohn pendant un congé non payé). C'est une décision prise, à confirmer.
