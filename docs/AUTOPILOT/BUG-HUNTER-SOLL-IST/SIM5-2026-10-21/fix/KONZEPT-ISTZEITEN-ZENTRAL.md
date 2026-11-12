# KONZEPT — Istzeiten zentral (ordre de le propriétaire du 22.10, 15 h 05 et 15 h 12)

Chantier `sim5/feature-istzeiten-zentral` (base `sim5/integration`). Les mots de
le propriétaire sont au §0 bis de `CONSIGNES-SIM5.md`. Concept poussé AVANT
l'implémentation ; les décisions non couvertes par ses mots sont tranchées ici
selon ma recommandation (délégation du 22.10, 10 h 20) et marquées **[décision]**.

## 1. L'inventaire : ce qui existe, ce qui est éclaté

Il n'y a PAS trois magasins d'heures. Il y a UN magasin de vérité et une couche
centrale déjà née (update 17 / Wortlaut 226), inachevée :

| Pièce | Où | Rôle |
|---|---|---|
| `state:ist` | clé par Einsatz (`eKey`, adapter.js:45) | LES heures réelles `{von,bis,st,ts,plan,pause?}` |
| `state:zeitbefunde` | zeitbefund/logic.js:50 | provenance + corrections append-only + décompte du Lohn-Manager (`abrechnung`) |
| `state:durchfuehrung` | durchfuehrung/logic.js:25 | le constat oui/non (aucune heure) |
| `befundKarte` / `istFuer` | zeitbefund/leser.js:108 | LA porte de lecture (compose les 5 magasins + corrections) |
| `zeitbefundRepository` | zeitbefund/repository.js:1336 | LA porte d'écriture, gardée `torWache("zeitbefund")` |
| `istEinsatz` | lib/lohn.js:753 | l'arbitre : décompte > Ist « ok » > plan |

**L'éclatement est chez les lecteurs, pas au stockage :**

1. Le **LN** ne reçoit pas la carte complète : `LnManagementView.jsx:1244` passe
   `ist` seul à `LnwTab` → le décompte du Lohn-Manager n'atteint jamais la
   feuille LNW (`lib/lnw.js:351` construit `karteOder(befund,{ist})` sans
   `befund`). Le Lohn, lui, reçoit la carte (`App.jsx:2499`).
2. Le **compte du Mitarbeiter** : l'onglet Stunden (`App.jsx:21283`) ne montre
   QUE le plan (`e.net`) — ni Ist, ni correction, ni décompte. Il peut
   contredire la paie.
3. Des lectures brutes `ist[e.id]` subsistent (App.jsx:2582, 6348, 10230,
   11765/11819, 20647, 21145 ; differenz.js:315 ; buecher/einsatzleitung.js:113)
   — tolérées par la transition (`ALTE_LESER`, zeitbefund/repository.js:101).

## 2. La source de vérité, et qui s'y branche

**Le système central EST `src/modules/zeitbefund`.** On ne crée ni nouveau
magasin ni nouveau module : on achève la centralisation.

- **Elle vit** dans `state:ist` (heures) + `state:zeitbefunde` (corrections,
  décompte, provenance), recomposés par l'adaptateur pur (`adapter.js`).
- **Qui écrit** : les commandes de `zeitbefundRepository` seules (`istSetzen`,
  `abrechnungSetzen`, `korrigieren`, `kastenNachPlan`…), gardées par
  `torWache("zeitbefund")`.
- **Qui lit** : tout consommateur passe par `befundKarte().istFuer(e)` puis
  `istEinsatz` — la paie le fait déjà ; le LN et le compte Mitarbeiter s'y
  branchent par ce chantier.
- **Lohn et LN sans duplication** : chacun garde son périmètre (le Lohn filtre
  `zaehltMit`, le LN `ausfallEntscheidung`), mais les HEURES viennent de la
  même carte. **[décision]** Les règles de pause restent distinctes : la pause
  du LN (30/60, `lnwMaterial.js:1035`) est documentée comme voulue
  (`lnw.js:50-53`) — c'est une règle de facturation client, pas une Istzeit ;
  l'unifier changerait des montants facturés sans ordre.

## 3. Les accès (volet 2 — le mot de le propriétaire, hors réserve « droit »)

La matrice `SCHREIB_BEREICHE.zeitbefund` (roles.js:1137) nomme DÉJÀ exactement
les six : `master` (Administrator), `chefin` (Geschäftsführung), `teamleiter`,
`einsatzleiter`, `lohn` (Lohnmanager), `lnb` (LN-Manager). **Aucune seconde
liste de droits n'est créée** ; un banc rouge-d'abord PROUVE que chacun des six
écrit par la porte et qu'un profil hors liste est refusé avec son motif. La
lecture passe par les vues existantes (`DISPO_ALLOW`) : chacun des six atteint
une vue qui monte la Zeiterfassung (durchfuehrung / lohn / ln) — vérifié au
banc ; si une vue manque à l'un des six, elle s'ouvre en LECTURE (le mot de
le propriétaire couvre « lire et corriger »).

## 4. Le miroir Mitarbeiter (volet 3)

Toutes les Istzeiten d'un Mitarbeiter se REFLÈTENT dans son compte, corrections
visibles, **rien n'attend un OK** (règle dite trois fois).

- **L'onglet Stunden du compte MA** (`App.jsx:21283`, REMPLACER jamais insérer)
  lit désormais par la carte (`befund.istFuer` + `istEinsatz`) — le MÊME
  arbitre que la paie : décompte > Ist ok > plan. Chaque ligne montre la valeur
  retenue ; quand elle diffère du plan ou qu'une correction/un décompte l'a
  posée, un badge « korrigiert » (motifs maison : badge + détail, pas de bande
  jaune, aucun bouton à acquitter) et la provenance (`quelle`).
- **MaPlan** montre déjà la ligne « 🕒 Ist » ; elle gagne le décompte du
  Lohn-Manager quand il existe (valeur corrigée affichée, badge).
- Les corrections restent append-only dans `state:zeitbefunde` (le Verlauf
  existe déjà : `korrekturen[]`, `logEreignis` domaine zeitbefund) — le miroir
  LIT, il ne crée pas de deuxième journal.
- Libellés nouveaux : clés dans les cinq langues (fr, en, tr, pl, ro) —
  `src/i18n.auto.js` fin de bloc pour les `tt()` de `.jsx`.
- **[décision, écrite à la livraison]** Le reflet vit dans une fonction PURE
  (`src/modules/zeitbefund/spiegel.js#spiegelFuer`) testée rouge-d'abord ; un
  relevé « offen » (wird geprüft) reste au PLAN dans les totaux — le miroir
  dit les minutes que la paie retient, jamais une 2e vérité (ce « OK »-là est
  celui de la paie sur la déclaration du Mitarbeiter, pas un OK du
  Mitarbeiter sur une correction — la règle de le propriétaire interdit le second) ;
  carte pas encore chargée → le plan tient lieu de reflet et `gemessen:false`
  le dit.

## 5. Le plancher de paie 8 h (volet 4 — de l'ARGENT, rouge d'abord)

**Règle** : toute journée travaillée de 8 h ou moins se paie 8 h ; au-delà, le
réel. PLUS un réglage manuel par cas (Sonderfall) qui échappe au plancher.

- **Où le calcul vit** : une fonction pure dans `src/lib/lohn.js`
  (`mindestTagAufstockung`) + application PAR JOURNÉE (Mitarbeiter × date) dans
  l'agrégateur unique `berechneLohnMonat` (modules/lohn/logic.js:277) et dans
  les écrans legacy qui somment `lohnVoll` directement (App.jsx:16186 fiche,
  16634, 16928-16944 Lohn-Monat v1) — chaque lecteur d'ARGENT reçoit la même
  ligne, vérifié au banc. L'Aufstockung est une LIGNE PROPRE (« Mindestlohn
  8 h — Aufstockung »), jamais une falsification des minutes : les heures
  réelles restent réelles partout.
- **[décision] Périmètre de la journée** : une journée compte pour le plancher
  dès qu'elle porte des minutes payées (`w.lohn`), Ausfall bezahlt compris ;
  les jours sans Einsatz payé, les catégories (Urlaub/Krank — déjà payées à
  leur règle) et les heures de bureau (`state:buero`) n'entrent pas.
- **[décision] Le taux de l'Aufstockung** : le taux de Grundlohn le plus élevé
  appliqué ce jour-là (favorable au salarié, explicable en un mot) ; pas de
  Zuschlag sur des minutes non travaillées.
- **[décision] Le Sonderfall** : clé `state:lohnsonderfall`
  (`{ "maId|datum": { ohneMindest:true, grund, akteur, ts } }`), petit
  repository gardé par la porte EXISTANTE `torWache("lohn")` — aucun droit
  nouveau ; le grund est OBLIGATOIRE (visible et motivé), le réglage se voit à
  l'écran Lohn sur la journée qu'il touche.
- **Le LNW ne bouge pas** : il facture le client aux heures réelles ; le
  plancher est du salaire. Un banc le fige.
- **Cas chiffrés du rouge** : 7 h → payé 8 ; 8 h → 8 ; 9 h 30 → 9 h 30 ;
  Sonderfall marqué 6 h → payé 6 ; deux Einsätze de 5 h + 4 h le même jour
  → 9 h (pas 16).

## 6. Uhrzeit sans re-confirmation (volet 5 — complément 15 h 12)

Même famille que la clause 553 : l'empreinte ne se périme pas sur un champ
d'horaire.

- `gleicherFingerprint` (lib/woche.js:106) cesse de juger le champ `u` —
  l'Uhrzeit RESTE dans l'empreinte stockée (aucune migration), seule la
  COMPARAISON l'ignore, exactement le geste de la 553 (`funktionsSchluessel`).
  Par cette seule porte, `statusFuer` (plus de « geändert ») et `torBestaetigt`
  (la paie continue de compter) obéissent tous deux.
- `bestaetigungErneutNoetig` (versionierung.js:34) range un changement
  d'Uhrzeit dans `unwesentlich` : l'écran peut DIRE « l'horaire a changé » sans
  rien faire re-signer.
- Le Mitarbeiter VOIT le nouvel horaire : ses écrans affichent l'Uhrzeit du
  plan vivant (`D.uhrzeit`), donc la valeur à jour, et la cloche de changement
  de plan existante continue de partir.
- Bancs existants qui exigent l'ANCIEN comportement
  (`optimierung.bestaetigung-abschluss.test.js:29`, `logic.test.js`) : mis à
  jour en NOMMANT l'ordre de le propriétaire du 22.10 — jamais supprimés.

## 7. Ce que ce chantier ne fait pas

Pas de déploiement, pas de migration appliquée, pas de nouveau module, pas de
réécriture des lectures brutes tolérées par la transition (ALTE_LESER) au-delà
des écrans que les volets touchent, pas d'unification des pauses LN/Lohn.
