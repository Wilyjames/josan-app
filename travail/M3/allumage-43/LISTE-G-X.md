# Train 43 — lignes de type G et X, part M3.plan-a : LISTE SEULE

M3.plan-a · 14.11 16:40Z. **Aucun dossier, aucun geste préparé, RIEN n'est joué.**
Consigne du lot B : « Types G et X : listés seulement. Jamais d'allumage réel. »
Candidat lu : m4/train42-cand-v2-1114 @62841b3bc4 (git seul, aucune app ouverte, la prod n'est pas lue).
Complète `LISTE-G-app37.md`, qui couvre la part paie/droits/argent (n°8, 9, 10, 12, 54, GF-05).
Type **G** = geste (staging/prod, propriétaire ou M4). Type **X** = abandon / à ne pas reprendre,
gardé visible exprès.

## Les 21 lignes qui me restent

| n° | item | T | quoi | porteur du geste | ce que j'ai vu (git seul) |
|---|---|---|---|---|---|
| 11 | P2 D9 | G | dérive staging : `20261108270900 waechter_uk_bedarf_berlin` « posé en STAGING seul » | M4 / A.mig | le registre dit « 43 (geste staging) » : c'est un geste de **remise d'aplomb du staging**, pas un allumage. À ne pas confondre avec une pose de migration en prod. |
| 13 | P2 E6 | G | `state:dokumente` (3,25 Mo, réécrit entier, +14 %/jour) : poser la bascule D2 (lecture par tables) | Deploy-Agent | **DÉCIDÉ M3 (14.11 16:41Z) : le n°24 PORTE le geste, le n°13 Y RENVOIE.** Ne rien préparer ici : le dossier de référence est `24-P115.md` (3 modes kv/dual/tables, les 5 prérequis, l'outil `scripts/w4/lese-schalter.mjs`, le retour). Un geste = un porteur. |
| 14 | P2 F7 | G | archiver (jamais supprimer) la semaine aberrante du 28.08.2056 par le geste T21 | M4 | « archiver, **jamais supprimer** » : la règle dure « aucun DELETE en prod » s'applique telle quelle. Le geste T21 est l'outil prévu. |
| 15 | P2 L1 | G | E1 : `idle_in_transaction_session_timeout = 60 s` (geste ALTER, **jamais en migration**) | propriétaire / M4 | réglage de base de données, hors app : aucune clé, aucun écran, rien à capturer. Le « jamais en migration » est écrit dans la ligne elle-même. |
| 16 | P2 L2 | G | E3 staging : août 2026 « geschlossen » hors KV aligné ; miroir Stammdaten staging allumé et réaligné ; restauration après l'incident (chats à null, photos, documents) ; nettoyage | M4 | ligne **tronquée** dans le registre (« dok-oc2oel… ») : à relire entière dans PLAN-2 avant tout geste. Ne concerne que le **staging**. |
| 17 | P2 L7 | G | déployer en prod les Edge `admin-accounts`, `notify`, `kartenlink` | **propriétaire seul** (geste réservé) | aucune fenêtre, aucun agent : la ligne le dit. |
| 30 | P3 P121 | **X** | ArbZG : `planung:arbzg_streng`, `josan.arbzg_tor`, `josan.vorwarnen`, clés de nuit (P42) | — | **RESTENT AUS — ordre du propriétaire. ArbZG reste éteint.** Rien à préparer, rien à planifier, et toute planification de ces clés est à signaler (remarque CTRL). Je n'ai écrit aucun geste pour elles. |
| 34 | P4 SM-07 | G | réglages Smart : bande à 7 lignes, Verbunden partout, Erfahrung reliée | M4 | 3 clés, **toutes AUS**, toutes avec leur fiche : `smart.band_sieben` (fiche `smart-band-sieben.md`, 4 lecteurs), `smart.verbunden_alle` (`smart-verbunden-alle.md` + `josan-dimensionen.md`, 9 lecteurs), `smart.erfahrung_verbunden` (`smart-erfahrung-verbunden.md`, 3 lecteurs). PLAN-4 l.74 demande un contrôle visuel **bande Josan 375/1280, clair/sombre, volets Verbunden** — c'est une passe nav37 à prévoir, même si la ligne est de type G. |
| 35 | P4 SM-08 | G | autres clés `smart.*` livrées : `dauerauftrag_server`, `kette_kompass`, `ma_pastille`, `morgen_abend`, `radar_lage`, `staffelstab_lage`, `vorschau_kette`, `ziele_44`, `zwilling_woche`, `dossier_link_sicht`, `bilanz_lesen_recht`, `radar_oeffnen_recht` | M4 | ce n'est pas un allumage mais une **relecture d'état** : `SELECT read_from` en prod, 12 clés, à comparer aux fiches `docs/schalter/smart-*.md`. PLAN-4 l.75 note qu'elles sont **absentes de la liste AUS de l'audit F** : c'est la raison même de la relecture. Aucune fenêtre de couloir ne lit la prod : le SELECT revient à M4. |
| 37 | P4 SM-16 | **X** | branches SMART d'octobre : `smart-ketten-hosts @fcb39ee7c2`, `smart-ketten @599679b655`, `smart-pruefassistent @ca5d3d8467`, `smart-lage-ma @0336c5417c`, `smart-bilanz @d472464960`, `smart-woerterb…` | — | **abandon tranché : ne pas fusionner.** Rien à faire, à garder visible. Ligne tronquée dans le registre. |
| 38 | P4 SM-18 | **X** | `a/chef-uniques-smart-1112 @365a394fbf` (union smart-ch4 + josan-ja8) | — | **ne pas reprendre.** Rien à faire. |
| 41 | P4 PN-21 | **X** | G24 : ajouter `'storniert'` à l'enum `nachtrag_status` | — | abandon proposé. **Note** : un `alter type … add value` serait une migration neuve ; la règle « aucune migration n'AJOUTE de DELETE » n'est pas en cause, mais l'abandon tient. |
| 42 | P4 PN-22 | **X** | `qcm_a5 nachtraege_wache` (`20261031141700`) | — | abandon : la prod archive (G25). |
| 43 | P4 PN-23 | **X** | s-chantier `datei-vorkommen` 421910, 421920, 421940, 421960 | — | abandon maintenu. |
| 44 | P4 ST-13 | **X** | seuil `MIN_KOEPFE = 2` (montant caché sous 2 personnes) | — | abandon. |
| 45 | P4 ST-14 | G | Leerstand : une maison sans occupant compte 100 % Leerstand au lieu du chantier de la fiche | **propriétaire (DÉCISION)** | PLAN-4 l.135 : la ligne attend une **décision du propriétaire** (Q1 « état gardé »), source `audit/vorschlag-g4a-leerstand @1a359e9279` (docs seulement). Fichiers visés si la décision est « oui » : `statistik/sammler.js`, `unterkunft/logic.js`, `UnterkunftUebersicht.jsx` — couloir C2 (M5), **pas moi**. Aucune clé aujourd'hui. |
| 46 | P4 ST-25 | G | décisions Statistiques D1, D3–D6 jamais tranchées | **propriétaire (DÉCISION)** | PLAN-4 l.146 : rien à coder tant que les 5 décisions ne sont pas prises. Source : `coord/uebergabe PASSATION-COORDINATEUR-1111.md:71`. |
| 50 | P4 FZ-16 | G | livrés AUS au 38 : T02 Schaden sur tout véhicule (432330), T07 retenue Fuhrpark (432370), permis TL/EL v4 (432600) ; Fahrzeug-Notiz (432910, en prod) | M4 | 4 clés, toutes avec fiche : `fuhrpark:schaden_jedes_fahrzeug` (3 lecteurs), `fuhrpark:schaden_nur_eigenes_fahrzeug` (1), `fuhrpark:bussgeld_abzug` (12), **`fuhrpark:fuehrerschein_tl_el`**. **DÉCIDÉ M3 (14.11 16:41Z) : le n°7 (P2 A10) PORTE `fuhrpark:fuehrerschein_tl_el`, le n°50 Y RENVOIE** — les deux lignes se désignaient déjà l'une l'autre (« = allumage 38 n°10 »). Le dossier de référence est `7-A10.md`, qui contient le piège qui compte : la clé seule ne suffit pas, il faut `select public.fuhrpark_fs_anwenden();` juste après (et au retour aussi), et 3 contrôles de forme en lecture seule avant. Les TROIS AUTRES clés restent au n°50. Prérequis propre au n°50 : FZ-06 pour `bussgeld_abzug`, et les correctifs 40 (A11Y-TUTO 390, C6a 403). |
| 51 | P4 UK-11 | G | Austritt avec un lit dans un mois clos : le lit reste occupé + cloche, les autres lits se libèrent (la prod refuse tout) | — | **DÉPLACÉ : « 43 → 41 » (couloir C8), inscrit au registre.** Il n'est donc plus au 43 : à vérifier qu'il est bien dans TRAIN-41 (c'est la vérification que demande la remarque CTRL d'ALLUMAGES-43). Rien à faire ici. |
| 52 | P4 UK-14 | **X** | s-flotte : montants Miete et état de la Kaution aux seuls profils argent | — | abandon de 422000/422200 : **couvert** par le lot J (109100) + 422400 ; 422100/422300/422400 sont posées. La clé `geld_sicht.material` (fiche `geld-sicht.md`, 2 lecteurs) reste « à relire » : c'est une relecture d'état, pas un allumage. |
| 53 | P4 VW-19 | G | 7 fiches stammdaten divergentes entre le blob et la table (C3/A4) | M4 (**feu vert du coordinateur**) | PLAN-4 l.243 : **geste de données**, outil `scripts/reparatur/r2-stammdaten.mjs` présent et **verrouillé**. Il attend le feu vert du coordinateur ; aucune fenêtre ne le déverrouille. |

## Ce que cette liste signale à M4/CTRL (rien d'autre n'est à faire sur ces 21 lignes)
1. **Deux doublons, TRANCHÉS par M3 le 14.11 à 16:41Z** : n°13 = n°24 (bascule D2 `kvs:dokumente`) —
   le n°24 porte, le n°13 renvoie ; n°50 ⊃ n°7 (`fuhrpark:fuehrerschein_tl_el`) — le n°7 porte, le
   n°50 renvoie pour cette clé seule et garde les trois autres. Les renvois sont écrits ci-dessus.
2. **Quatre lignes attendent une DÉCISION, pas un geste** : n°45 ST-14 et n°46 ST-25 (propriétaire),
   n°53 VW-19 (feu vert du coordinateur), n°35 SM-08 (relecture d'état en prod, que seul M4 peut lire).
3. **Trois lignes sont tronquées dans le registre** : n°16 (P2 L2), n°37 (SM-16), et la fin de n°40
   (PN-17, part app37). La remarque CTRL en tête d'ALLUMAGES-43 demande de les relire entières dans
   PLAN-1..4 avant tout geste.
4. **n°51 UK-11 n'est plus au 43** (déplacé au 41, C8) : il reste visible ici, mais il ne doit pas être
   compté dans les gestes du 43.
5. **n°30 P121 (ArbZG) reste AUS, ordre du propriétaire.** Aucun geste n'existe et aucun n'est préparé.
   Toute planification de `planung:arbzg_streng`, `josan.arbzg_tor`, `josan.vorwarnen` ou des clés de
   nuit est à signaler immédiatement.
6. **n°34 SM-07 est de type G mais demande une passe nav37** (bande Josan 375/1280, clair/sombre,
   volets Verbunden, PLAN-4 l.74) : à ne pas oublier au moment de planifier les captures.
