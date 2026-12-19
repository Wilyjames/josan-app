# RELECTURE DU DELTA C2 DE LA POSE N — C2-RELECTURE-DELTA-N (lot interne I64)

19.12.2026 · branche `reprise/c2-relecture-delta-n-1219`, depuis `reprise/c2-essai-n-plus-1219` @ d0fb2150d5.
Relecture indépendante, à la recherche de **bugs de logique** (pas du respect des règles). Aucun code corrigé : le rapport
et des bancs `it.fails` seulement. Paie : aucun fichier ouvert.

## Périmètre

- **Base de la comparaison.** `reprise/pose-1218-n-essai` a avancé de 101 commits depuis la fourche (merge-base
  `d740a110be`). Le diff à deux points mélangerait donc ces 101 commits, à l'envers. La relecture porte sur le diff
  à trois points `pose-1218-n-essai...c2-essai-n-plus-1219`, c'est-à-dire l'apport c2 seul : ①–⑧ d'ESSAI-N-PLUS.
- **Fichiers.** `src/**` hors `__tests__` et hors `.test.` : 72 fichiers, dont 2 index générés. Plus
  `supabase/migrations/2026121950*` : la seule migration est `20261219503600_v2_chat_ereignis.sql`, identique
  entre la fourche et c2-essai-n-plus.
- **Déjà là (non refait).** Le SQL de `20261219503600` et son inverse ont été relus en adverse par C2-RELECTURE-SQL-C2
  (`RELECTURE-SQL-C2.md`, 20 points, banc pglite) : security definer, `search_path = ''`, revoke/grant, NULL,
  inverse → état précédent, 42501 pour MA, sans profil et anon. Je l'ai relu sans rien trouver de neuf, et je ne l'ai
  pas rejoué. Les relectures C2-ECRANS, C2-MOTEURS et PLANSPIEL couvraient une partie des fichiers : je les ai relus
  quand même, sans m'appuyer sur leurs conclusions.

## Bugs confirmés

| # | Gravité | Fichier:ligne | Branche c2 d'origine | Banc |
|---|---|---|---|---|
| D-1 | **majeur** | `src/modules/v2/ansicht/pilotbranche/PilotBranche.jsx:94` × `src/modules/v2/vergleich/echt.js:15` | signature : `reprise/c2-rouges-base-1219` (ab13ac3856, « (g) sicht-1218 ») · appelant : `reprise/c2-pilot-branche-1219` (00d2f3c3b2) + B-P1 `reprise/c2-relecture-c2-ecrans-1219` (e382b6833b) · la collision est née à la fusion ② / ④ d'ESSAI-N-PLUS | `src/modules/v2/ansicht/pilotbranche/__tests__/relecture-delta-n-1219.test.jsx` |
| D-2 | **majeur** | `src/modules/v2/ansicht/zwilling/graph.js:71-74` (`uk:${s.name}`) + `reel.js:186` (`txt(u.name) \|\| "Unterkunft"`) | `reprise/c2-zwilling-graphe-1219` (982d547d1b) | `src/modules/v2/ansicht/zwilling/__tests__/relecture-delta-n-1219.test.jsx` (D-2) |
| D-3 | mineur | `src/modules/v2/ansicht/zwilling/Kontinuitaet.jsx` (BueroUnterschied, `key={f.titel}`) | `reprise/c2-kontinuitaet-experte-1219` (552a36ae5a, fusion ⑥) | même fichier (D-3) |

Aucun bug **bloquant** : les trois défauts sont derrière une clé livrée AUS (`concept:v2_pilot_1218` avec
`v2_echte_daten_1217` et `v2_vergleich_1219`, puis `v2_zwilling_graphe_1219` avec `v2_zwilling_reel_1219`, puis
`v2_kontinuitaet_experte_1219`). Clé AUS, l'app est inchangée.

### D-1 (majeur) · La carte Pilot ne mesure jamais la comparaison V1/V2

- **Ce qui se passe.** C2-ROUGES-BASE (g) a changé la signature : `vergleichEcht(l, v2)` attend la sortie de `lauf` et
  celle de `echteVerdikte`, et ne lit plus `anschluss/echt.js` (règle sicht-1218 ④). `PilotBranche.jsx:94` appelle
  toujours `vergleichEcht(stand, { heute: tag })`. Le second argument (`{ heute }`) n'est pas un tableau, donc
  `v1v2Vergleichen` rend toujours « nicht gemessen · V2-Verdikte nicht gelesen », quel que soit le plan chargé.
- **Conséquences, clés AN.** P2 et P1 ne sont jamais mesurés et P4 reste « lesepilot ». La carte dit « nicht
  gemessen », ce qui est faux : la semaine est chargée et la V1 est lisible. Le correctif B-P1 (jour de l'écran) n'a
  plus d'effet.
- **Pourquoi les bancs n'ont rien vu.** `relecture-pilot-branche-1219` remplace `vergleichEcht` par un témoin, et
  `vergleich-r11-1219` appelle la nouvelle signature lui-même.
- **Banc.**
  - un témoin montre que l'appel attendu (`lauf` + `echteVerdikte`) rend « gemessen » sur `echtStand()` ;
  - un constat montre que la carte appelle `(stand, { heute })` et reçoit « V2-Verdikte nicht gelesen » ;
  - `it.fails` : « la carte reçoit la comparaison mesurée ».
  - Retourné en `it`, l'échec est `expected 'nicht gemessen' to be 'gemessen'`.
- **Correction proposée (non faite).** PilotBranche ne doit pas importer `anschluss/echt.js` (sicht-1218 ④). Il
  faut donc un lecteur LAUF_LESER de l'anschluss (zone du compte 1) qui expose
  `vergleichFuer(stand, { heute }) = vergleichEcht(lauf(stand, { heute }), echteVerdikte(stand, { heute }))`, filtré
  par `vergleichSicht(r, L)`. PilotBranche l'appelle à la place de `vergleichEcht` ; ses dépendances
  `[echt, stand, tag]` ne changent pas. Ensuite, le banc B-P1 doit cesser de remplacer la fonction (il garde la vraie,
  comme ici).
- **BESOIN COMPTE 1** : le lecteur dans `anschluss/`.

### D-2 (majeur) · Graphe Karte : deux Unterkünfte de même nom deviennent un seul nœud

- **Ce qui se passe.** L'id d'un nœud Unterkunft est son nom seul (`uk:${s.name}`). Or `karteEcht` nomme
  « Unterkunft » toute maison sans nom. Deux maisons sans nom, ou deux vraies maisons de même nom sur deux chantiers
  (« Monteurzimmer »), deviennent donc **un** nœud, relié aux deux Baustellen. Sa `fahrt` est celle de la première :
  Süd affiche « 12 km laut Unterkunft », la distance d'une maison qu'il n'utilise pas.
- **Conséquences.** Une dépendance inventée entre deux chantiers, et une distance fausse.
- **Banc.**
  - un constat montre 1 nœud, `orte = [Nord, Süd]` et la fahrt de Nord ;
  - deux `it.fails` : « deux maisons → deux nœuds », et « Süd ne reçoit pas les 12 km de Nord ».
  - Retournés en `it` : `expected 1 to be 2`.
- **Correction proposée (non faite).** Garder dans `karteEcht.startpunkte` un id stable de la maison (`u.id`, sinon
  `${baustelle}|${index}`). Le nœud devient `uk:${s.id}` ; le libellé reste `name`. Le même risque existe pour les
  personnes (`ma:${anzeige}`) si deux personnes ont le même nom d'affichage : il faut porter l'id de ressource dans
  `schichten[].personen`. Je ne l'ai pas prouvé ici, faute de données réelles de ce cas.

### D-3 (mineur) · « Seit der letzten Lesung » : deux lignes avec la même clé React

- **Ce qui se passe.** `BueroUnterschied` met `key={f.titel}` sur chaque changement de frist. Le titre est le texte du
  catalogue bâti par le serveur, souvent le même pour deux faits (deux Baustellen avec « Problem im Baustellen-Chat »).
  Deux enfants reçoivent alors la même clé. Au premier rendu tout s'affiche, mais à la mise à jour suivante (« Neu
  lesen und vergleichen ») React peut garder, dupliquer ou ordonner une ligne de travers.
- **Banc.** `it.fails` « clés React distinctes ». Retourné en `it`, l'échec est
  `clés : Problem im Baustellen-Chat — … | Problem im Baustellen-Chat — …`.
- **Correction proposée (non faite).** `kontinuitaet.js` garde `id` dans `frist[]` (`{ id: k, titel, vorher, jetzt }`)
  et le composant utilise `key={f.id}`.

## Soupçons écartés

| Soupçon | Fichier | Écarté, parce que… |
|---|---|---|
| zweiTabs : une écriture refusée serait retenue dans localStorage, ce qui bloquerait les envois suivants | `kanal/zweiTabs.js:50-51` | la porte posée par l'hôte (`useC2Quellen.js:142`) **lève** sur `error`. `merken` n'est donc jamais appelé après un échec, et `melden` (einmal.js) transforme l'exception en `{ fehler }`. |
| zweiTabs : un envoi bloqué (frist pas plus récente) laisserait la clé dans `gemeldet` | `kanal/einmal.js:45` | null → `gemeldet.delete(k)`. Pas de boucle non plus : l'effet ne dépend que de `sig`. |
| zweiTabs : clé de stockage sans compte (deux comptes, un navigateur) | `kanal/zweiTabs.js:23` | le fait serveur est unique par Baustelle (id `ereignis:…:objektRef`), commun à tous les comptes. Ne pas renvoyer une frist déjà écrite ne perd rien. |
| zweiTabs : `navigator.locks.request` rejeté | `kanal/zweiTabs.js:54` | la promesse rejetée est attrapée par `chatEreignisMelden` (`.catch(() => null)`), et le prochain rendu retente. Aucune écriture fausse. |
| Clé AUS de zweiTabs | `kanal/chatEreignis.js:64` | `basis = null` → `ereignisEinmal(e, { rpc: BANK_RPC?, ...rest })`, exactement l'appel d'avant. |
| `vergleichEcht` : autres appelants de l'ancienne signature | `vergleich/index.js` | réexport seul. PilotBranche est le seul appelant hors bancs (grep). |
| Mitarbeiter : noms, villes, motif dans Unternehmen/Karte réels | `zwilling/reel.js` | tout passe par `leser.darf.plan`, et Unterkunft et Fahrzeug ont chacun leur droit. Aucune adresse de fiche personne n'est lue. Les comptes sans profil ou sans table des droits ont tout à false (`sicht.js:66`). La lecture serveur est gardée par `bueroKonto` (pas d'appel, donc pas de 403), et le serveur refuse quand même (RELECTURE-SQL-C2 (e)). |
| bueroTor : `droles` contre `drole` | `zwilling/bueroTor.js:14` | si `droles` est vide ou absent, la garde se replie sur `drole`. Un compte sans profil reste refusé, sans appel. |
| Minuit à Berlin et changements d'heure : services des prochaines heures, échéances | `zwilling/reel.js:98,123,139` | l'horizon se calcule en minutes absolues (`jetzt + h×60`, juste au passage de l'heure). Les jours passent par `berlinTeile`. Les fristen sont comparées en chaînes ISO. `heute` est le jour de Berlin (`Intl … Europe/Berlin`). |
| fristenBild : heures en dur à Berlin | `fristen/fristenBild.js:28-36` | `berlinMinuten`, décembre (pas de changement d'heure). La copie est fictive et le dit (KOPIE_SATZ) ; clé AUS : `fristenDazu(el)` rend `el` (même objet). |
| angespannt : services du matin rangés dans la nuit | `ziel/angespannt.js:55-56` | `nacht()` du kern vaut 18–06. Un service 06–14 ne la touche pas (segments semi-ouverts), et un service qui commence avant 06:00 est bien un service de nuit. |
| angespannt : division par zéro, liste vide | `ziel/angespannt.js` | il n'y a aucune division. Sans service : `gelesen: false`. Sans nuit : `angespannt: null` avec un texte. |
| naechtePreis / bilanzKontext : arrondis | `audit1820/*.js` | corrigés par C2-MOTEURS (banc à graine). Prix négatif refusé en amont (`>= 0`). Relu sans écart neuf. |
| genau.js / audit13.js : « (Europe/Berlin) » → « (Berliner Zeit) » sans clé | `zeit/genau.js:60`, `zeit/audit13.js:59` | `bezugsLeiste` n'est lu que par `V2ZeitBand.jsx` (écran V2 sous clé), et `audit13.js` n'est importé par aucun écran. Clé AUS, rien de visible ne change. |
| Teile/V2LageVoll : les deux clés zugang × zugang_c1 | `ansicht/Teile.jsx`, `lage/V2LageVoll.jsx`, `zugangc1/ZugangC1Stil.jsx` | quatre combinaisons vérifiées. La remise à zéro de `.v2l-kette` est toujours posée, une seule fois (style en ligne si les deux clés sont AUS, sinon la classe). |
| `strategieUnterschied` : une option qui disparaît entre deux calculs | `zwilling/kontinuitaet.js:199-207` | même saisie, donc mêmes options : `strategieVergleich` rend une ligne par option saisie. Saisie différente : `{ eingabe: true }`, sans comparaison. |
| `bueroUnterschied` : la classe « fällig » ignorée | `zwilling/kontinuitaet.js:182` | dans `bueroBild`, chaque fait « fällig » est aussi dans exactement une des trois autres listes. |
| neuBewertung168 : clé AUS | `zeit/neuBewertung168.js:35,52,71` | rend `neuBewertenOriginal(...)` (même objet), et `null` sans rien mémoriser. |
| abwaegungRang / hausSchalter / strategieWelt / choixWelt : clé AUS | `ziel/abwaegungRang.js:115`, `haus/hausSchalter.js:17` | `abwaegen` et `zielSuche` eux-mêmes (même référence). `erwerbWirkung({ suche: undefined })` reprend le défaut. |
| abwaegungRang : la place révèle les coûts à un profil sans montants | `inverse/reelWelt.js:86-87` | choix documenté (même ordre pour tous, aucun montant affiché). L'ordre 8.2 met les pflichten, les zusagen, le volume et la réserve **avant** les coûts. |
| mitAudit104 : `heute` réel avec les verdicts de la copie | `audit104/HeuteZuerst.jsx:76-80` | même convention que V2MeinZwilling l.111-120 (compte 1). Aucun écart propre au c2. |
| audit12 : la GF retirée des destinataires immédiats de l'alerte grave (arbeitsunfall, terrain_alarm) | `propagation/audit12.js:64-70` | **non tranché, signalé** : c'est voulu (en-tête l.8-11, la GF reçoit au 3e palier), mais la liste serveur `zwilling_ereignis_profile('arbeitsunfall')` commence par `chefin`. Concept 12.1 l.901 : « destinataires habilités », sans dire si la GF l'est d'emblée. À trancher par la coordination. Clé `concept:v2_audit_12_1219` AUS, personne n'importe le module. |
| p3Messung : un rouge plus un cas sans verdict | `pilot/p3Messung.js:59` | règle écrite (le rouge compte). Le compte ne reprend que les rouges, sans rien inventer. |
| SQL 503600 | `supabase/migrations/20261219503600_v2_chat_ereignis.sql` | relu, rien de neuf contre RELECTURE-SQL-C2. Inverse corrigé là-bas. Le défaut 23502 de la porte relève du compte 1 (patch déjà proposé). |

## Imports de paie

Aucun fichier du périmètre n'importe `lohn*`, `woche.js`, `vertretungQuelle.js`, `lohnPruefung.js` ni
`AbwesenheitenView.jsx`. Le chemin le plus proche est `HeuteZuerst.jsx`, qui n'importe pas `anschluss/` ; son
en-tête rappelle la chaîne de paie.

## Bancs (UTC et Europe/Berlin, chaque fichier seul, `--maxWorkers=1`)

| Fichier | UTC | Berlin |
|---|---|---|
| `src/modules/v2/ansicht/pilotbranche/__tests__/relecture-delta-n-1219.test.jsx` | 2 verts · 1 expected fail | 2 verts · 1 expected fail |
| `src/modules/v2/ansicht/zwilling/__tests__/relecture-delta-n-1219.test.jsx` | 2 verts · 3 expected fail | 2 verts · 3 expected fail |

Contre-épreuve : avec chaque `it.fails` retourné en `it`, l'échec vient bien de l'assertion du bug
(`'nicht gemessen'` ≠ `'gemessen'`, `1` ≠ `2`, clés en double), jamais d'une erreur de montage.

## Suite — C2-CORRIGE-DELTA-N (lot I70, 19.12.2026)

Branche `reprise/c2-corrige-delta-n-1219`, partie de 2e03e0c140.

| # | État | Où |
|---|---|---|
| D-2 | **corrigé** | `reel.js` : `startpunkte[].id` = l'id de l'Unterkunft. `graph.js` : nœud identifié par cet id (sans id : la maison de CE lieu, à sa place). Un nom porté par une seule maison garde `uk:<nom>`, plusieurs maisons de même nom donnent `uk:<nom>#<id>`. `ReelModi.jsx` : clé de la liste = id. Banc D-2 retourné en `it`, plus « MÊME SORTIE » : sans homonyme, `graphDaten` et `graphLayout` = graph.js de 2e03e0c140 (référence figée `__tests__/_graph-alt-2e03e0c140.js`). `zwilling-reel-1219` : + `id: "H1"` dans l'objet attendu (champ ajouté). |
| D-3 | **corrigé** | `kontinuitaet.js` : `frist[].id` = l'id du fait. `Kontinuitaet.jsx` : `key` = cet id. Banc D-3 retourné en `it`, plus « MÊME DOM » : le balisage = celui du composant d'avant (copie dans le banc), sur 5 cas. `kontinuitaet-experte-1219` : + `id: "f1"` dans l'objet attendu. |
| D-1 | **patch v2 + BESOIN COMPTE 1** | `docs/plan-1217/compte2/besoins/delta-n/` (`README.md` + `d1-pilot-vergleich-tag.patch` + sonde). v2 (PRÊT 2) : `vergleichEcht` **garde la signature `(stand, { heute })`** de PLANSPIEL-3 (`pilotDaten.js`, 84f6d80e52) et lit par le nouveau lecteur LAUF_LESER `anschluss/vergleichTag.js`. PilotBranche et pilotDaten ne changent pas. Sur la fusion ESSAI-N-PLUS ⊕ 84f6d80e52, `pilotDaten` (compte 1) recevait lui aussi « nicht gemessen » sans le patch (sonde rouge), et « gemessen » avec (sonde verte). Sur cette branche, le banc D-1 reste `it.fails`. |
| audit12 / GF | **corrigé derrière une clé AUS** | voir ci-dessous |

**audit12, la GF et l'alerte grave.** DÉCISION COORD 1 (`docs/plan-1217/compte2/REPONSES.md` l. 133, REPONSES 01:26) :
« Un Arbeitsunfall reste immédiat pour la Geschäftsführung. Corrigez audit12 sous sa clé. » Elle est citée dans la fiche. Analyse : Le concept ne nomme pas la GF, mais il renvoie au circuit de Josan :
- l. 901 : « Alerte grave du terrain | **Circuit prioritaire prévu par Josan**, destinataires habilités et suivi | Accusé et traitement dans la voie métier prévue » ;
- l. 918 : « Les voies d'alerte prioritaires **déjà définies par Josan** restent distinctes ».

Ce circuit est la liste serveur d'`arbeitsunfall` : chefin, fuhrpark, verwaltung, einsatzleiter, qm (`20261213110500:45`).
Le serveur ne la réduit jamais. Retirer la GF n'était donc pas juste.

Correctif sous la clé `concept:v2_alarm_vorrang_1219` (AUS, fiche `docs/schalter/concept-v2-alarm-vorrang-1219.md`,
Empfehlung: an). Clé AN, pour un dossier d'alerte grave (`prioritaet: true`) :
- la voie métier agit toujours en premier (Einsatzleitung, « du ») ;
- la GF est remise parmi les destinataires immédiats : même ensemble de profils que le serveur ;
- les autres dossiers ne changent pas.

Clé AUS : la sortie d'audit12 d'avant, à l'octet. Banc : `propagation/__tests__/alarm-vorrang-1219.test.js`. La clé
est rangée dans `pilot/plan.js` ; `schalterManifest.json` et `fichenIndex.json` ont été régénérés par leurs scripts.

**Rouges trouvés en passant (avant ce lot, non corrigés, à confier) :**
- **D-4 (mineur, règle).** `sicht-1218` ④ est rouge sur ESSAI-N-PLUS : `ansicht/zwilling/echt.js` (déjà sur la pose n)
  et `ansicht/zwilling/reel.js` (c2, F28) importent `anschluss/echt.js` hors de l'anschluss.
- `pilot-173-174` : 3 fiches c2 ne sont pas dans le plan pilote (`concept-v2-kontinuitaet-experte-1219`,
  `concept-v2-neuberechnen-1219`, `concept-v2-pilot-p3-1219`). Même rouge avant et après ce lot : la nouvelle clé y est rangée.
- `pilot-1218`, `pilot-p3-1219` (8, « rouge de sens » déjà noté à ④ d'ESSAI-N-PLUS), `heute-woche-1218`,
  `paie-garde-graphe-1219` : mêmes rouges avant et après ce lot.

**Bancs de ce lot.** Chaque fichier seul, `--maxWorkers=1`, en UTC et à Berlin, mêmes comptes dans les deux fuseaux :

| Banc | Résultat |
|---|---|
| `zwilling/relecture-delta-n-1219` | 8/8 |
| `zwilling-graphe-1219` | 17/17 |
| `zwilling-reel-1219` | 24/24 |
| `kontinuitaet-experte-1219` | 28/28 |
| `relecture-graphe-1219` | 4/4 |
| `zwilling-403-c2-1219` | 8/8 |
| `scripts/c2-403` | 7/7 |
| `alarm-vorrang-1219` | 7/7 |
| `audit12-1219` | 15/15 |
| `pilot-profil-1219` | 27/27 |
| `population-1219` | 46/46 |
| `pilot-branche-1219` | 13/13 |
| `pilotbranche/relecture-delta-n-1219` | 2 verts + 1 expected fail |
| `keine-paie` | 351/351 |

Manifeste et index des fiches : `--pruefen` à 0. Build factice (6 `VITE_SUPABASE_*` à faux) : OK, 0 hôte réel.
Paie : aucun fichier ouvert. Fichiers épinglés : 0 ligne.
