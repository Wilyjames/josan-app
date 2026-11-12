# A17 · exigence (2) — le coût salarial par Baustelle et période, depuis le calcul central

Règle de le propriétaire, 22.10 21 h 12, vérifiée à la source (CONSIGNES-SIM5.md §0
bis l.280-282, `origin/sim5/kampagne`) : exigence (2) « TOUS LES COÛTS
REMONTENT — la somme des coûts par Baustelle = la somme des paies + frais sur
la période (banc de rapprochement, rouge d'abord) », correction nommée
« Istzeiten (calcul central) + O4 (lohn) + O5 (statistik/ln) ». Demande de la
coordination (21 h 58) : « expose depuis le calcul central UNE fonction
"coût salarial par Baustelle et période" (heures payées + suppléments, au
centime), que le banc de rapprochement de lot A lira au lieu de recalculer. »

## Ce qui est livré

- **La fonction** : `lohnkostenJeBaustelle({ einsaetze, sd, konfig, ist,
  befund, vonMonat, bisMonat, statusMap, kategorienJeMa, sonderfaelle })`,
  ajoutée À LA FIN de `src/modules/lohn/logic.js` (après `mindestJeTag` —
  append pur, 85 lignes ajoutées, 0 retirée : les 20 lignes citées du
  LAUF-4, toutes ≤ 1422, ne bougent pas). Elle rend
  `{ baustellen: { <nom>: { count, minuten, grund, zuschlagSum,
  zuschlaege{name→{lohnart,h,eur}}, gesamt } }, ohneBaustelle: { mindest,
  mindestMin, mindestTage, kategorien, kategorienStunden }, summe:
  { baustellen, gesamt } }` — les heures payées voyagent avec l'euro.
- **Le banc** : `src/modules/lohn/__tests__/sim5-a17-lohnkosten-je-baustelle.test.js`
  (10 clauses, rouge d'abord : 8 rouges « is not a function »,
  `evidence/FEATURE-ISTZEITEN/a17-kosten-baustelle/fix/rouge.txt`). Oracles =
  WAGES-A/B/C et UP-M03 de la campagne (SOLL-RECALCUL.json, dérivés à la
  main) sur la fixture financière `paket/03-FIXTURE-5-MA.json` — les MÊMES
  fichiers que le banc d'O4. Mesure : **AUCUN ÉCART**, 10/10 au premier
  passage vert (32 800 · 38 800 · 18 400 centimes).

## Les décisions (délégation de le propriétaire, 22.10 10 h 20)

1. **Une PROJECTION, pas un second calcul.** La fonction passe chaque
   Einsatz par LES MÊMES arbitres que `berechneLohnMonat` : `zaehltMit`
   (statuts, nur-bestätigt, Bestandsschutz), `lohnEinsatz` (donc `lohnVoll`,
   la carte des Zeitbefunde `karteOder` — les heures CONSTATÉES, n°275 —,
   la règle Ausfall-bezahlt §2.7), `mindestJeTag`, `lohnStamm` +
   `kategorienLohn`. Elle ne fait que GROUPER par `e.baustelle` au lieu de
   grouper par homme : si la paie change, ce chiffre change avec elle, par
   construction. Le banc le prouve de deux côtés : clause ⑤ (un Ist « ok »
   plus court paie moins ici aussi ; un Storno ne compte pas) et clause ④.
2. **La clôture est une clause, pas une promesse.** Clause ④ :
   Σ Baustellen + seaux = Σ `berechneLohnMonat(...).rows[].brutto`, au
   centime (et `summe.gesamt` publie cette somme). Aucun trou, aucun doublon.
3. **Ce qui n'a pas de chantier sort dans des SEAUX NOMMÉS, jamais réparti
   en silence.** Les absences/catégories payées (décision 29/n°277 : une
   absence n'a pas de Baustelle) → `ohneBaustelle.kategorien` ; le plancher
   8 h (décision du volet 4 : l'Aufstockung n'est PAS attribuée par chantier
   tant que le propriétaire n'a pas tranché) → `ohneBaustelle.mindest`.
4. **La formation UP du site B : l'attribution appartient au LECTEUR qui la
   sait.** Le modèle de la maison ne porte pas de chantier sur une
   catégorie ; la fixture, elle, attache TRAIN-M03 au site B. La fonction
   rend l'UP dans son seau (au Grundlohn seul, UP-M03 = 7 600) et le banc de
   rapprochement l'attribue par SA connaissance de la fixture :
   WAGES-B = SIM-B (31 200) + UP (7 600) = 38 800 — nommé dans la clause ②,
   rien d'implicite.
5. **L'arrondi suit le n°230.** Les euros par Einsatz s'accumulent EXACTS ;
   chaque ligne PUBLIÉE (un chantier, un seau, la somme) passe UNE fois par
   `geldLinie` — la même discipline que la ligne de paie d'un homme.
6. **La période coupe au mois** (`vonMonat`/`bisMonat` sur
   `monthKey(e.date)`, même clef que la paie) ; une entrée de
   `kategorienJeMa` datée HORS période est écartée, une non datée suit la
   coupe de l'appelant (même contrat que `berechneLohnMonat`).
7. **La frontière Q15 tient.** La fonction vit CÔTÉ LOHN (le détenteur des
   taux) ; `statistik/lohnkosten.js` (le transport anonyme en centimes par
   chantier/période) n'est pas touché — rien de nouveau ne traverse vers
   `kosten`, le lecteur de lot A appelle la fonction côté paie.
8. **Aucune porte nouvelle** : fonction pure, aucun store, aucun écran,
   aucun Verlauf, aucune cloche — donc pas de fiche FAKTEN, pas d'i18n,
   Gate Sweep inchangé (679 portes, 4 245 verts, rot 0, le fichier regénéré
   par l'outil est identique à l'octet).

## Ce que ce livrable ne décide PAS

- L'attribution du plancher et des absences par chantier (une clef de
  répartition serait un DROIT NOUVEAU de la statistique) : question déjà au
  journal du volet 4, les seaux la laissent ouverte sans rien perdre.
- Le banc de rapprochement de lot A lui-même (lot A le tient) : cette
  fonction est le chiffre qu'il lira.
