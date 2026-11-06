# Volet 5 — Sort réel des écritures en attente et des champs écrasés (PRODUCTION)

- Code relu : worktree `cfb9bb5b4` (`scratchpad/prod`). `src/lib/storage.js` et `src/lib/verlauf.js` sont **identiques** dans `d61b5c158` (prod), `git diff --stat` vide. Les événements datent du 05.10 au 04.11 : ils ont été produits par des versions plus anciennes de `storage.js`. Les écarts qui comptent sont signalés là où ils jouent (voir §1, « avant le 24.10 »).
- Relevé : 06.11.2026, **lecture seule**. Compte `p-rolle-master`, uniquement des `GET` sur `/rest/v1/event_log` et `/rest/v1/app_state`, paginés avec 200 ms de pause. Ni SQL, ni RPC, ni API de gestion, ni écriture.
- Scripts : `scratchpad/audit/d5/*.mjs` (`lib.mjs` reprend celui de `d2`). Sorties brutes : `scratchpad/audit/d5/out/`. Les comptes y sont **hachés** dès la lecture (`K…` pour l'uuid, `N…` pour le nom). Les valeurs écrasées (`ueberschrieben.json`, `cur/*.json`) restent dans le scratchpad et n'ont jamais été affichées.
- Ce rapport ne contient aucune donnée personnelle : seulement des clés, des chemins, des rôles, des dates et des comptes agrégés.

## Synthèse

| # | Constat | Gravité |
|---|---|---|
| E1 | **Les chiffres du volet 2 comptent des événements, pas des écritures.** « 638 écritures en attente » est la **somme des `offen`** sur les 887 abandons, tous motifs confondus. `offen` est la taille de toute la file après l'abandon : la même entrée est donc recomptée à chaque abandon. Unités réelles : **851 abandons pour collision = 303 épisodes** (compte × clé), plus 119 entrées retenues sans nom (seule la 1re clé est nommée) ; **7 733 fusions = 779 entrées distinctes** ; **183 fusions avec écrasement = 22 entrées distinctes**. | majeur (mesure) |
| E2 | **Boucle de refusion.** 95 entrées (même compte, même clé, même `ts` d'entrée) ont été fusionnées **20 fois ou plus**, soit 6 100 événements. Le record : `state:dokumente` (3 Mo), **283 fois en 76 min** le 26.10, une fois toutes les 6 s. `state:kaskade_journal` : une seule entrée, 90 fois. L'entrée n'est pas sortie de la file après la fusion, ou elle y est revenue. | **majeur** (charge, faux écrasements) |
| E3 | **Sort des 303 épisodes d'abandon** : **PARTIE 76** · **REMPLACÉE puis partie 142** · **PERDUE PROBABLE (ou remplacée en silence) 20** · **INCONNU 5** · **mise de côté 1** · **INCONNU, abandon d'avant la fusion automatique, 59**. Sur les 851 abandons : PARTIE 93, REMPLACÉE 627, PERDUE PROBABLE 34, INCONNU 7 + 89 (avant le 24.10), mise de côté 1. | **majeur** |
| E4 | **Écritures métier sans départ prouvé** : 6 `state:dokumente` du 26.10 au 30.10 (PERDUE PROBABLE), 1 `state:dokumente`, 1 `state:kaskade_journal`, 1 `state:material` (mise de côté) ; avant le 24.10 : **`plan:week:05.10-11.10.26` (05.10 12:06, einsatzleiter), lien probable avec C4**, `plan:week:12.10-18.10.26`, `plan:week:19.10-25.10.26` ×2, `app:stammdaten`, `state:conf`, `state:conf2` ×3, `state:unterkunft_entscheidungen`, `state:sentinelle`, `state:wa`, `state:dispoprofiles` ×2, `state:kaskade_journal` ×4, `state:dokumente` ×6. | **majeur** |
| E5 | **Les 22 écrasements** : aucune perte réelle pour `kaskade_journal` (côté écarté périmé ; les **20/20 cascades sont fermées aujourd'hui**), `eventlog*` (87/87 entrées du côté écarté présentes en table), `plan:praesenz` et `notifv2` (sans objet) ; `dossiers` a évolué depuis. Restent **2 fiches `state:dokumente` toujours écrasées au blob** (30.10, un compte administrator) et **1 audit `baustelle_delete_audit` ouvert aujourd'hui** (repris le 27.10). | majeur (dokumente), mineur (reste) |
| E6 | **Angles morts du journal** : rien n'est journalisé à la mise en file, au renvoi simple réussi, au geste « Prüfen & senden » (avant le 24.10 : envoi **sans version attendue**), ni quand un `sSet` remplace une entrée retenue ou la retire sur une nouvelle collision, ni quand une entrée est garée pour un autre compte. L'abandon ne porte ni le `ts`, ni le compte, ni l'empreinte de l'entrée. | **majeur** (code) |
| E7 | **La valeur d'une écriture abandonnée n'existe que sur l'appareil.** Le journal n'en porte rien. La trace locale des écrasements (`ueberschriebeneWerte`) **n'est lue par aucun écran**. Une trace de fusion de plus de 64 Kio est **refusée** par `verlauf_anhaengen` et reste bloquée dans `ausstand:spur-offen` : les comptes de fusion sont donc des **minima**. | **majeur** (correction impossible depuis le serveur) |
| E8 | 10 entrées sont **mises de côté** (Papierkorb, refus de droit : `app:stammdaten` ×3, `state:material` ×4, `notifv2`, `sentinelle`, `praesenz`) et 1 a été restaurée (`app:stammdaten`, 26.10). Leur valeur n'est que sur l'appareil. | mineur |

---

## 1. Ce que le journal écrit, chemin par chemin (code)

Toutes les lignes de file passent par `logEreignis` (`src/lib/verlauf.js:427`). En mode `verlauf = tables`, l'écriture va à `verlauf_anhaengen`, qui pose `akteur = auth.uid()`, `akteur_name` et `rolle` (`supabase/migrations/20261026200700_p15_verlauf_append_only.sql:87-180`). Les lignes recopiées du KV (`payload.uebernommen_aus`, 4 267 fusions et 766 abandons) ont `akteur = null` : le compte n'y est connu que par `akteur_name` (même migration, l. 267-275).

| Situation | Événement | Ce qu'il porte | Code |
|---|---|---|---|
| Écriture mise en file (`sSet` dépose avant d'envoyer ; dernier souffle ; collision « veraltet ») | **aucun** | — | `storage.js:1099-1121` (`ausstandMerken`), `:819`, `:1374` (`schreibungVormerken`) |
| Renvoi simple réussi | **aucun** (`ausstandErledigt` + `rejeuMelden`) | — | `storage.js:1525` |
| Geste « Prüfen & senden » | **aucun** ; retire `erw` (la version attendue) : l'envoi devient un upsert sans condition | — | `storage.js:1137-1146` |
| Renvoi abandonné (collision, refus, session morte, coupure réseau après au moins un envoi) | `system.ausstand_nachsenden_abgebrochen`, **une ligne par tour**, pour la **première** clé seulement | `ref` = 1re clé, `details` = `{key, grund, gesendet, offen, zurueckgehalten, fremd}`. **Ni `ts`, ni compte, ni valeur** | `storage.js:1436-1450`, déclenché `:1598` ; motifs `:1499`, `:1563-1569` |
| Collision à l'envoi (depuis le 24.10 environ) | essai immédiat de fusion ; abandon s'il rend « offen » (délai de 30 s : `SCHRITT_FRIST_MS`, `:2246`, `:2328-2333`) | — | `storage.js:1563-1567` |
| Fusion automatique | `system.ausstand_automatisch_zusammengefuehrt`, écrite **après** l'envoi (`spurOhneWarten`) | `details` = `{key, konto, ts, mitAusgangsstand, konflikte, gewonnen, ueberschrieben[{pfad, vorher, nachher}]}`, valeurs de 20 000 caractères au plus | `storage.js:2355-2409` (ligne `:2378`, envoi `:2407`), écrivain `:2227-2236` |
| Écrasement (`konflikte > 0`) | même ligne ; avant l'envoi, la valeur perdante va dans `localStorage["ausstand:ueberschrieben"]` (20 par clé). Si le disque refuse, la ligne est écrite **avant** l'envoi, et seulement si elle tient entière | `vorher` = valeur **perdante**, `nachher` = gagnante | `storage.js:2386-2398`, `:2298-2306` |
| Mise de côté (refus de droit) | `system.ausstand_automatisch_beiseitegelegt` ; la valeur passe au Papierkorb de l'appareil | clé, grund, konto, ts | `storage.js:2312-2319` |
| Abandon ou restauration à la main | `ausstand_verworfen` / `ausstand_wiederhergestellt` | clé, motif, konto, ts | `storage.js:1228-1234`, `:1256`, `:1302` |
| Entrée garée pour un autre compte | **aucun** (`ausstand:fremd`) | — | `storage.js:1013-1040` |
| Nouvelle saisie sur une clé retenue | **aucun** : le dépôt `:819` **remplace** l'entrée retenue (une entrée par clé). Si l'envoi collisionne, `:844` retire le dépôt, et **l'entrée retenue d'avant disparaît avec lui** | — | `storage.js:819`, `:844` |

**Avant le 24.10 vers 14:17** (première fusion automatique au journal) : une entrée retenue pour collision ne repartait pas seule. Elle était sautée (`zurueckgehalten++; continue`, `918ff9c65:storage.js:1351`) et attendait le geste muet `ausstandBestaetigen`. Un abandon de cette période sans suite au journal est donc **indécidable** : envoyée par le geste, remplacée ou retirée, aucune de ces issues n'écrit de ligne.

**Plafond de la table** : `verlauf_anhaengen` refuse une entrée dont `details` dépasse 65 536 octets (`…p15_verlauf_append_only.sql:142`, repris dans `20261031161400_u1_eventlog_v2.sql:123`). En mode `tables`, ce refus n'est pas un « porte absente » (`verlauf.js:461-466`) : la ligne reste dans `ausstand:spur-offen` et ne parvient jamais en table. Toute fusion dont `ueberschrieben` dépasse 64 Kio est donc **invisible** en prod depuis le 26.10.

## 2. Sort de chaque écriture abandonnée

### Méthode
- Base : les 851 `ausstand_nachsenden_abgebrochen` avec `grund = kollision`. Chaque ligne nomme **une** entrée retenue (clé `K`, instant `T`).
- Compte : le compte de la ligne (`akteur`), ou à défaut `akteur_name` haché et rapproché de son uuid (49 comptes). Sont **le même compte** les événements qui partagent un uuid ou un nom haché ; l'appareil n'est jamais connu.
- Pour chaque abandon, je cherche le **prochain** événement de file du même compte sur la même clé :
  - fusion dont `details.ts ≤ T` → **PARTIE** (c'est la même entrée) ;
  - fusion dont `details.ts > T`, ou nouvel abandon pour collision sur la même clé → **REMPLACÉE** par une écriture plus récente du même compte (je suis la chaîne jusqu'à son dernier maillon) ;
  - mise de côté → **MISE DE CÔTÉ**.
- Sans suite : je regarde d'abord si une fusion de la même entrée a eu lieu dans les 10 minutes **avant** `T`. C'est la fusion lente rendue « offen » au bout de 30 s, puis achevée : 3 cas, comptés PARTIE. Ensuite :
  - abandon d'avant le 24.10 14:17 → **INCONNU (avant fusion auto)** ;
  - sinon, le compte a fait tourner sa file plus tard sur d'autres clés → **PERDUE PROBABLE**. Une entrée encore présente aurait été refusionnée et tracée ; elle a donc été remplacée en silence (`:819`, valeur plus récente partie) ou retirée (`:844`, perdue). Les deux sont indiscernables au journal ;
  - sinon → **INCONNU** (compte actif ou inactif ensuite).
- Contrôle : 0 abandon ne porte `fremd > 0`. Aucune entrée n'a donc été garée pour un autre compte.
- **Limites** : seule la 1re clé de chaque tour est nommée (119 entrées retenues en plus restent anonymes) ; un compte utilisé sur deux appareils mélange ses événements ; 4 noms se rapportent à plusieurs uuid.

### Épisodes (dernier maillon de chaque chaîne compte × clé), par famille — 303

| famille | PARTIE | REMPLACÉE puis partie | PERDUE PROBABLE | INCONNU | MISE DE CÔTÉ | INCONNU (avant fusion auto) | total |
|---|---|---|---|---|---|---|---|
| `state:eventlog*` | 35 | 52 | 9 | 1 | — | 21 | 118 |
| `state:dokumente` | 36 | 68 | **6** | 1 | — | **6** | 117 |
| `state:notifv2` | 1 | 7 | 4 | 2 | — | 8 | 22 |
| `plan:praesenz:*` | 2 | 7 | 1 | — | — | 6 | 16 |
| `state:kaskade_journal` | — | 2 | — | 1 | — | 4 | 7 |
| `plan:week:*` | — | — | — | — | — | **4** | 4 |
| `state:dossiers` | 1 | 3 | — | — | — | — | 4 |
| `state:lohnsaetze` | 1 | 2 | — | — | — | — | 3 |
| `state:conf2` | — | — | — | — | — | 3 | 3 |
| `state:dispoprofiles` | — | 1 | — | — | — | 2 | 3 |
| `app:stammdaten`, `state:conf`, `state:unterkunft_entscheidungen`, `state:sentinelle`, `state:wa` | — | — | — | — | — | 1 chacune | 5 |
| `state:material` | — | — | — | — | 1 | — | 1 |
| **total** | **76** | **142** | **20** | **5** | **1** | **59** | **303** |

### Les 851 abandons, par jour (rangés selon le sort final de leur chaîne)
P = PARTIE · R = REMPLACÉE puis partie · L = PERDUE PROBABLE · U = INCONNU · M = mise de côté · V = INCONNU (avant fusion auto)

| jour | P | R | L | U | M | V | total |
|---|---|---|---|---|---|---|---|
| 05.10 → 15.10 | 0 | 6 | 0 | 0 | 0 | 20 | 26 |
| 16.10 | 0 | 28 | 0 | 0 | 0 | 11 | 39 |
| 17.10 → 22.10 | 0 | 63 | 0 | 0 | 0 | 22 | 85 |
| **23.10** | 0 | 218 | 2 | 1 | 0 | 32 | **253** |
| 24.10 | 8 | 122 | 1 | 0 | 0 | 4 | 135 |
| 25.10 | 1 | 38 | 1 | 1 | 0 | 0 | 41 |
| **26.10** | 71 | 84 | 12 | 2 | 0 | 0 | **169** |
| 27.10 | 4 | 67 | 14 | 1 | 0 | 0 | 86 |
| 28.10 | 2 | 0 | 0 | 0 | 0 | 0 | 2 |
| 30.10 | 7 | 1 | 4 | 2 | 0 | 0 | 14 |
| 03.11 | 0 | 0 | 0 | 0 | 1 | 0 | 1 |
| **total** | **93** | **627** | **34** | **7** | **1** | **89** | **851** |

Par famille, sur les 851 : `state:dokumente` 354 (P 51, R 276, L 16, U 1, V 10) · `state:eventlog*` 341 (P 37, R 256, L 10, U 2, V 36) · `plan:praesenz` 46 · `state:notifv2` 45 · `state:lohnsaetze` 37 (R 36) · `state:kaskade_journal` 7 · `state:dossiers` 5 · `plan:week` 4 · le reste 1 à 3.

« REMPLACÉE » veut dire qu'une valeur entière plus récente, venue du même compte, est partie ensuite. En général elle **contient** la saisie remplacée (c'est l'état de la clé sur l'appareil), sauf si l'écran avait relu le serveur entre les deux. Pour 6 mois de journal, ce n'est pas vérifiable.

### E4 — Écritures métier sans départ prouvé (gravité majeure)
- **Après le 24.10 (PERDUE PROBABLE ou INCONNU)** : `state:dokumente` le 26.10 14:41 (mitarbeiter, INCONNU), 26.10 14:59 (mitarbeiter), 27.10 06:46 (master), 27.10 08:03 (teamleiter), 27.10 21:52 (einsatzleiter), 30.10 09:13 (administrator), 30.10 09:38 (ln_manager) ; `state:kaskade_journal` le 27.10 09:10 (mitarbeiter, INCONNU) ; `state:material` le 03.11 21:55 (Papierkorb). 4 de ces 7 abandons `state:dokumente` suivent de peu des gestes `ausgangsdokument_version` / `_erzeugt` du même compte (1, 25, 4 et 17 gestes dans les 45 min qui précèdent). Beaucoup de ces versions sont absentes du blob aujourd'hui, mais **ce n'est pas une preuve** : en temps normal, plus de 90 % des versions écrites du 20 au 27.10 sont déjà absentes du blob (tous comptes confondus, `d5/dokbase.mjs`). Le blob est en outre en « Nachzug » depuis le 03.11, et la table `ausgangsdokumente` est refusée au compte de test. **INCONNU tant qu'on n'a pas lu les lignes.**
- **Avant le 24.10 (INCONNU)** : `plan:week:05.10-11.10.26` le 05.10 12:06 (einsatzleiter, `offen = 0`) : c'est **la semaine vide de C4**. Puis `plan:week:12.10-18.10.26` le 15.10, `plan:week:19.10-25.10.26` le 16.10 et le 23.10, `app:stammdaten` le 22.10 (verwaltung), `state:conf` le 23.10, `state:conf2` les 23 et 24.10 (×3), `state:unterkunft_entscheidungen` le 23.10, `state:sentinelle` le 23.10, `state:wa` le 16.10, `state:dispoprofiles` les 08 et 12.10, `state:kaskade_journal` ×4, `state:dokumente` ×6.
- **`offen = 0` avec une entrée retenue** : 363 abandons sur 851 disent « 0 en file » alors qu'ils viennent de retenir une entrée. L'entrée a donc quitté la file **pendant le tour lui-même**. Depuis le 24.10, 92 de ces cas suivent une fusion de la même clé dans les 10 min (fusion lente achevée après le délai). Les 198 d'avant le 24.10 correspondent au remplacement ou au retrait par un `sSet` concurrent (`:819` / `:844`).

## 3. Les 183 fusions qui ont écrasé (579 champs) — sort aujourd'hui

`vorher` = la valeur **écartée**. Pour 173 fusions sur 183, c'est le serveur qui a gagné : c'est donc **la saisie en file** qui a été écartée, et non une valeur du serveur qui a été effacée.

| clé | fusions / champs | entrées distinctes · comptes | gagnant | chemins (forme) · champs en écart | sort aujourd'hui |
|---|---|---|---|---|---|
| `state:kaskade_journal` | 90 / 90 · 30.10 09:13→12:29 | **1** · 1 (administrator) | serveur ×90 | `(ganz, ohne Ausgangsstand)` : le blob portait 6 id en double, il n'était donc pas fusionnable ligne à ligne | **SANS PERTE / RÉPARÉE** : seules 2 entrées `baustelle_geloescht` différaient (`offen, fehler, erledigt, wiederaufnahmen, beendetAm`). Le côté écarté (l'appareil) les disait **ouvertes**, le serveur **fermées** : le gagnant était le plus juste. Aujourd'hui, ces 2 entrées sont fermées (`offen=false`, `beendetAm` posé), et les **20 entrées** sur 20 aussi, sans doublon |
| `state:eventlog_archiv_tag_2026-10-26__11` / `__12` | 60 / 60 · 26.10 12:05→13:09 | 4 · 2 | serveur 53, appareil 7 | `(ganz, ohne Ausgangsstand)`, valeurs **tronquées à 20 000 car.** | **SANS PERTE constatée** (preuve partielle) : 2 valeurs écartées distinctes ; 91 id visibles, tous présents côté gagnant ; **87/87 entrées présentes en `event_log`** (les 4 autres id `dok…` sont des références internes, pas des entrées) |
| `state:notifv2` | 10 / **402** · 27.10→28.10 | 3 · 3 | serveur | `[id]` × 402 · `created_at` 234, `ziel` 182, `text` 72, `titel` 20 | **SANS OBJET** : des notifications régénérées, aucun champ de lecture ni de saisie. Les 402 sont absentes du blob aujourd'hui ; le KV est mort (`notifications:kv = aus`). La table `notifications` n'a pas été lue |
| `state:dossiers` | 14 / 14 · 26.10 12:04→14:57 | 7 · 3 | serveur 12, appareil 2 | `[id]` (1 seul dossier) · `fassungen` 14, `verlauf` 14, `geaendertAm` 14, `version` 12, `fakt`, `faktAbdruck` 9 | **ÉVOLUÉE** : le dossier est passé de v2800-3354 à **v3699** (environ 450 réécritures depuis). `fassungen` (5) et `verlauf` (60) sont des listes tournantes ; les éléments écartés n'y figurent plus. Contenu calculé (`fakt*`) : aucune trace de saisie humaine perdue |
| `state:dokumente` | 3 / 6 · 30.10 08:53 | **1** · 1 (administrator) | serveur | `[id]` × 2 fiches · fiche A : `version` (2 contre 1), `vorgaenger`, `verlauf` ; fiche B : `felder`, `tabellen`, `erstelltAm`, `geaendertAm` | **TOUJOURS ÉCRASÉE au blob** : fiche A en v1 sans `vorgaenger` (la v2 de l'appareil n'existe nulle part au blob) ; fiche B porte encore les champs du serveur. À **confirmer dans `ausgangsdokumente`** (blob en Nachzug) |
| `state:baustelle_delete_audit` | 1 / 2 · 27.10 09:10 | 1 · 1 | serveur | `[id]` × 2 · `tabellenOffen, vollstaendig, kaskadeGeschlossen, geschrieben, wiederaufnahmeVersuche, ts, unveraendert` | 1 audit **RÉPARÉ** (clos, comme le gagnant) ; 1 audit **ÉVOLUÉ et OUVERT aujourd'hui** (`tabellenOffen=true`, `vollstaendig=false`, `kaskadeGeschlossen=false`, réécrit par une reprise le 27.10 09:10). Lien probable avec C11 (cascades Baustelle du 27.10 dans `kaskaden`) |
| `plan:praesenz:*` | 5 / 5 · 24→30.10 | 5 · 4 | serveur 4, appareil 1 | `(ganz)` | **SANS OBJET** : présence volatile (`fluechtig`, `umzugU3Zeilen.js`) |

Total : **22 entrées réellement écrasées**, dont **2 avec un effet probable aujourd'hui** (les 2 fiches `state:dokumente`, et l'audit Baustelle ouvert, à vérifier).

## 4. Correction

### Sources de vérité qui existent encore
| Pour | Source | Complète ? |
|---|---|---|
| Valeur **écartée** par une fusion | `event_log` : `payload.details.ueberschrieben[].vorher` (et `nachher`) de la ligne `ausstand_automatisch_zusammengefuehrt` | Oui pour `dokumente`, `dossiers`, `kaskade_journal`, `baustelle_delete_audit`, `notifv2`, `praesenz` (aucune troncature) ; **non** pour `eventlog*` (tronquée à 20 000, sans enjeu ici) |
| Idem, sur l'appareil | `localStorage["ausstand:ueberschrieben"]` (20 par clé) | **Aucun écran ne la lit** : `ueberschriebeneWerte` (`storage.js:2308`) n'a pas d'importeur |
| Valeur d'une écriture **abandonnée** | **seulement l'appareil** : `ausstand:schreiben` (si elle y est encore), `ausstand:papierkorb`, `ausstand:fremd`. Le journal ne porte aucune valeur | Inconnu, appareil par appareil |
| Trace de fusion refusée (plus de 64 Kio) | `localStorage["ausstand:spur-offen"]` sur l'appareil | Inconnu |
| Semaine `05.10-11.10.26` | le journal métier (`domaene=plan`, 54 `kasten_angelegt`, 176 `schicht_zugewiesen`, cf. C4) | Oui pour les gestes ; il faut un rejeu |
| Documents | la table `ausgangsdokumente` (lignes, CAS par fiche), et les événements `ausgangsdokument_version` (id, type, version, `vorgaenger`) | Lignes non lues ici ; les événements ne portent que des métadonnées |
| `backup:*` / `sicherungen` | Créés seulement à la remise à zéro, à la sortie d'usine, avant une restauration ou à l'ouverture d'un mois (`src/lib/backup.js:362-424, 541, 964`). Ce n'est pas une série dans le temps. Invisibles au compte de test | À lister par le service_role : la photo d'avant le 23.10 la plus proche servirait de base pour `plan:week` et `app:stammdaten` |
| Miroirs `*_kv_eintraege` | État courant seulement, sans historique ; ils reflètent aussi l'écrasement | Non |

### Ce qu'il faut corriger, par ordre
1. **Les 2 fiches `state:dokumente` du 30.10 (majeur).** Lire les lignes `ausgangsdokumente` de ces 2 id (service_role ou Diagnose). Si la v2 manque aussi en ligne, la reproposer **au compte administrator auteur**, par la porte de l'app (écriture de la fiche par CAS, `dokSetzen` / `dokumente:cas = fiche`), à partir du `vorher` du journal. Jamais par une écriture directe en base.
2. **L'audit `baustelle_delete_audit` ouvert (à vérifier).** Rapprocher avec `kaskaden` (C11). Si la suppression est bien terminée côté tables, relancer la reprise par l'app (Wiederaufnahme), qui le refermera. On ne réécrit pas l'ancienne valeur.
3. **`plan:week:05.10-11.10.26` (C4).** Reconstruire depuis le journal métier, pas depuis l'appareil, et confirmer avec le dossier `okt/`.
4. **Les écritures abandonnées sans départ prouvé (E4, 26 après le 24.10 et 59 avant).** Il n'y a **aucune source serveur**. Il faut un relevé par appareil : une page Diagnose « Warteschlange & Papierkorb » qui liste, pour le compte connecté, les clés de `ausstand:schreiben`, `ausstand:papierkorb`, `ausstand:fremd`, `ausstand:ueberschrieben` et `ausstand:spur-offen`, avec `ts`, motif et taille, mais **sans valeur à l'écran**. La personne exporte ce relevé dans un fichier, puis le rejeu passe par `ausstandWiederherstellen` → `ausstandSenden` (fusion à trois voies, envoi conditionnel). C'est le comptoir de l'app, jamais un upsert. Priorité aux rôles et aux dates listés en E4.
5. **L'outil de rattrapage** (`scripts/rattrapage-ausstand.mjs` + l'écran Diagnose), avec 4 garanties :
   - **essai à blanc** obligatoire : pour chaque entrée, il affiche la différence à trois voies avec l'état serveur actuel (chemins seulement) et ce qui partirait ;
   - **staging d'abord**, sur une copie des clés concernées ;
   - **jamais de DELETE** ni d'écriture hors de la porte de l'app : `sSet`/`dokSetzen` avec la version lue, refus si la clé a bougé ;
   - **journalisation** de chaque rattrapage (`ausstand_rattrapage`, avec la clé, le compte et l'id de l'événement d'origine).

### Corrections de code (pour que cela ne se reproduise pas sans trace)
- **E2, la boucle** : l'entrée fusionnée n'est pas sortie de la file, ou elle y est revenue. Piste principale, **non prouvée** : chaque onglet garde sa copie `ausstandCache` (`storage.js:932-957`) et réécrit toute la file sur le disque ; il n'y a aucun écouteur `storage` ni `BroadcastChannel`. Un onglet en retard ressuscite l'entrée que l'autre vient de retirer. 44 boucles sur 95 portent plusieurs rôles client pour un même compte, ce qui va dans ce sens. Remèdes : relire le disque avant chaque écriture de la file, avec comparaison et échange ; mémoriser les couples `(clé, ts)` déjà fusionnés et ne pas les refusionner ; écrire un banc à deux onglets.
- **E6, le journal** : mettre dans `ausstand_nachsenden_abgebrochen` **toutes** les clés retenues, avec `ts`, `konto` et une empreinte de la valeur. Journaliser la sortie d'une entrée **retenue** (renvoi simple, geste, remplacement par `:819`, retrait par `:844`). Pour `:844` : si une entrée retenue existait avant le dépôt, la **remettre** au lieu de la perdre.
- **E7, les traces** : couper `ueberschrieben` côté client pour tenir sous 60 Kio (sinon `verlauf_anhaengen:142` la refuse pour toujours), ou ranger les valeurs longues dans une pièce jointe. Rendre `ueberschriebeneWerte` lisible dans la Diagnose.

## Annexe — reproductibilité
`d5/pull.mjs` (événements de file), `pull2.mjs` (noms hachés), `pull3.mjs` (chemins écrasés), `pull4.mjs` (activité par compte, 162 384 lignes depuis le 05.10), `cur.mjs` (valeurs actuelles), `ana2b/2c.mjs` (sort des abandons), `ana3/3b.mjs` (sort des écrasements), `elchk2.mjs` (entrées du journal), `dokv.mjs` / `dokbase.mjs` (versions de documents).
