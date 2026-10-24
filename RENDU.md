# RENDU — Weg-Toleranz du Tankgeld-Vorschlag (ordre de Wilfrid, 24.10.2026)

Wortlaut : « Pour le carburant, tu n'as pas mis la tolérance. La tolérance : quand on
calcule le Verbrauch par rapport au kilomètre et au prix de l'essence, on peut par
exemple ajouter 5% sur le trajet. Et ce n'est pas encore paramétrable alors que je
t'ai demandé de le faire. »

## Tête

Branche `worktree-agent-aa36c2ae6188015df`, base `origin/v2-socle` (71d168f34),
un commit de lot par-dessus — voir `git log -1` (la tête exacte est dans le rapport
de la fenêtre mère ; rien n'est poussé).

## Ce qui est fait

Une tolérance en POURCENT appliquée au TRAJET (km) dans la formule du Vorschlag
(km × Verbrauch/100 × Preis), PARAMÉTRABLE, défaut 5 %, jamais en dur :

- **La règle (stockée)** : `verbrauchRegeln.wegToleranzProzent` dans le magasin du
  module (même objet que le seuil d'alerte, même file sérialisée, même porte de
  droit). Lecture : `kraftstoff/repository.js:1085-1092` (`== null` → défaut 5 ;
  0 réglé = 0 voulu, leçon S151-7). Écriture : `wegToleranzSpeichern`,
  `repository.js:1131-1165` (bornes 0–100 % sur la valeur ÉCRITE, virgule
  allemande, valeur absente refusée, second clic « unveraendert », Verlauf
  `weg_toleranz_gespeichert`). Façade : `repository.js:2837` (avant `lohnabzuege`,
  règle du banc n°158). L'écriture du seuil ne l'efface plus et inversement
  (`...alt`, `repository.js:1118-1121`).
- **Le fabricant unique** : `kraftstoff/logic.js:455-458` — `betragVorschlag`
  reçoit un 4ᵉ argument `wegToleranzProzent = 0` et rend
  `km × (1 + t/100) × verbrauch/100 × preis`. REMPLACÉ À VOLUME ÉGAL (3+/3−,
  aucune ligne du fichier ne bouge). Sans 4ᵉ argument : la formule d'hier —
  l'appelant Unterkunft (`unterkunft/entscheidung.js:486`) et tous les tests
  d'hier sont inchangés.
- **Constante et aides (fichier neuf)** : `kraftstoff/wegToleranz.js` (46 l.) —
  `WEG_TOLERANZ_STANDARD = 5`, `wegToleranzWert(regeln)`,
  `wegToleranzHinweis(p, tt)` (« inkl. Weg-Toleranz +5 % », vide à 0).
- **L'écran des réglages (fichier neuf)** : `components/WegToleranzEinstellung.jsx`
  (67 l.), feuille pilotée par props, anker `kraftstoff.einstellungen-weg-toleranz`,
  monté dans `KraftstoffEinstellungen.jsx:30,74` (même `regeln`, même clé de cache
  `VERBRAUCH_REGELN_QK` — aucune seconde autorité).
- **L'écran qui montre le montant** : `components/KraftstoffAnfrage.jsx:26-32,
  299-301, 933-934` — le Stepper lit la règle (useQuery, même clé), passe la
  tolérance au fabricant, et DIT ce que son chiffre contient : ligne discrète
  « inkl. Weg-Toleranz +5 % » sous le Vorschlag (rien tant que la règle n'est pas
  lue : 0, la formule d'hier ; rien à 0). Le `betragVorschlag` stocké à l'envoi
  porte donc la tolérance, et tout l'aval (Leitstand, plausibilité, rapports) la
  voit par ce seul champ.
- **i18n** : 10 clés neuves dans les CINQ blocs de `src/i18n.auto.js`
  (fr 586-596, en 14513-14523, tr 28419-28429, pl 42325-42335, ro 56237-56247),
  insérées près des clés voisines de l'écran (anchor « Toleranz: Abweichung
  Schätzung ↔ Tankgeld »). Banc de couverture vert.

## Le banc nommé

`src/modules/kraftstoff/__tests__/weg-toleranz-regel.test.js` — **15 verts** :
① défaut 5 % appliqué (16,00 → 16,80 € sur 100 km × 8 l/100 × 2 €/l) ;
② tolérance modifiée appliquée (10 % → 17,60 €, virgule allemande, bornes,
   droit, idempotence) ;
③ tolérance 0 = calcul d'hier au centime (24,87 € du banc historique) ;
④ la règle lue depuis le RÉGLAGE (magasin), les deux règles ne s'effacent pas,
   l'écran porte l'endroit nommé et n'invente rien quand la lecture n'est pas là.

## Chiffres des suites jouées (poste, --maxWorkers=1, une suite à la fois)

- `src/modules/kraftstoff/` : **78 fichiers, 875 tests, 0 rouge** (123 s).
- `src/__tests__/i18n.coverage.test.js` : **10 verts** (les clés neuves couvertes).
- `src/modules/unterkunft/` (appelant de `betragVorschlag`) : **104 fichiers,
  1277 tests, 0 rouge** (191 s).

## Offen (non deviné, à trancher)

1. **Le miroir SQL ne connaît pas la tolérance.** La RPC serveur recalcule le
   Vorschlag d'une Anfrage partie hors-ligne par
   `round(v_km * v_verbrauch / 100 * v_preis, 2)`
   (`supabase/migrations/20260717200002_p3_kraftstoff_rpcs.sql:129`) — SANS
   Weg-Toleranz. Les migrations sont interdites dans ce lot : une Anfrage
   hors-ligne recevra donc un Vorschlag d'hier (sans les 5 %) jusqu'à une
   migration de suite qui lit la règle côté serveur. À poser dans un lot avec
   droit de migration.
2. **La Wochenschätzung (alerte 419)** estime la semaine par sa propre formule
   (`verbrauchSchaetzung.js#fahrtSchaetzen`) SANS la tolérance. Le Vorschlag
   versé monte de ~5 % pendant que l'estimation ne bouge pas : l'écart mesuré
   par l'alarme grossit d'autant. Faut-il la même tolérance sur l'estimation de
   la semaine ? Non tranché — mot de Wilfrid requis.
3. **Le comparatif Unterkunft** (`unterkunft/entscheidung.js:486`, Tankgeld vs
   logement) appelle le fabricant SANS tolérance (la formule d'hier). Si la
   tolérance doit aussi majorer ce comparatif, c'est un mot de produit, pas un
   défaut : rien n'a bougé là.
