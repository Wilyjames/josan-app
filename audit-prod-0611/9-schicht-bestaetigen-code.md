# 9 — La Schicht jusqu'au Mitarbeiter, et son « Bestätigen » (lecture du code de prod)

Code lu : worktree `scratchpad/prod` (cfb9bb5b4 ; la prod d61b5c158 n'ajoute que de l'interface). Les chemins sont relatifs à ce worktree.
Réglages de prod (`readfrom-prod.json`) qui comptent ici :
- `planung = tables` et `schreib_zeile.plan_week = ein` : la semaine vit dans les tables, et le serveur réécrit sa copie KV `plan:week:<tag>`.
- `notifications = tables` et `notifications:kv = aus` : les cloches passent par la table `notifications`, via la RPC `glocke_senden`.
- `kvs:bestaetigungen = tables`, `lies_zeile.bestaetigungen = ein`, `schreib_zeile.bestaetigungen = ein` : `state:conf2` se lit par lignes (`kv_zeilen_lesen`) et s'écrit par lignes.
- `kvs:bestaetigungen_v1`, `kvs:wa`, `kvs:msgs` = tables, et `schreib_zeile.{wa,msgs,erinner}` = ein.
- `verlauf = tables` : le journal est la table `event_log`.
- MA schlank éteint : la vue MA est la vue legacy, `src/legacy/App.jsx` → `MA` / `MaPlan`.

Aucun appel réseau, aucune base touchée. La syntaxe des requêtes de la partie 2 a été vérifiée sur PGlite, avec les 578 migrations (voir la fin).

---

## a) Le chemin de la Schicht jusqu'au Mitarbeiter

### a1. La Dispo planifie
- **La cellule.** Une cellule du Wochenplan porte `gemeldet`/`abgerechnet` (des noms) et, si elle existe, `maId`/`abMaId` (l'id de la fiche). Forme stockée (`packWeek`) : `blocks[].p[pi][d] = [funktion, gemeldet, abgerechnet, auto, maId, abMaId, zweitfunktion, …]` (`src/lib/woche.js:437-477`).
- **La personne effective** est `abgerechnet` s'il est rempli, sinon `gemeldet`, avec l'id qui va avec (`src/lib/woche.js:806-818`). **Une cellule d'une semaine ancienne ou saisie au nom seul n'a pas de `maId`.** Le champ vaut alors `""` et tout repose sur le nom (`woche.js:814-818`).
- **Le jour compte comme une Schicht** s'il est planifié (`tagGeplant` : heure, client ou ANR, `src/lib/tagMarken.js:51-54`) ou titré (`woche.js:796`). La Schicht est exclue si elle est storniert ou en Ausfall unbezahlt (`statusWirkung`, `src/lib/lohn.js:89-99` ; filtre `geplanteSchicht`, `woche.js:1077`).
- **L'écriture de la semaine.** Elle passe par la RPC `plan_woche_schreiben(_zeile)` (`src/data/repositories/planung.js:1557-1559`). Le serveur écrit ensuite la copie KV `plan:week:<tag>`. Un garde (`trg_14_plan_week_kopie_wache`, `supabase/migrations/20261103170000_lot_a_plan_week_server_kopie.sql`) remplace une copie périmée par la semaine des tables.
- **La cloche à l'affectation est muette.** Les six gestes de planification ne sonnent plus (`src/modules/einsatzsteuerung/planStille.js`). Seul « Plan senden » parle aux hommes (`planSenden.js:22-26`).

### a2. « Plan senden » : ce qui est écrit
Le fabricant unique est `planAnAlleSenden` (`src/modules/einsatzsteuerung/planSenden.js:178-253`). Il a deux surfaces : le bouton du Wochenplan (`components/PlanSendenKnopf.jsx:85-86`) et KOMMUNIKATION → WhatsApp, `sendAll` (`src/legacy/App.jsx:12868`).

1. **Les destinataires.**
   - Ce sont les Einsätze planifiés de la semaine (`planSendenEinsaetze`, `:44-45`).
   - Il en retire les Schichten couvertes par une absence accordée, et celles **refusées** (`conf2` à `abgelehnt`) (`:213-215`, `:254-276`).
   - Le dédoublonnage se fait par `namensSchluessel` du nom (`planEmpfaenger`, `src/lib/planNachricht.js:503-511`).
   - Avec `nurNeue`, le bouton du Wochenplan n'envoie qu'à ceux qui n'ont pas reçu, plus les « veraltet », c'est-à-dire ceux dont une Schicht a bougé après l'envoi (`planSendenLage`, `:132-170`).
2. **La fiche est cherchée PAR LE NOM** de la cellule : `maByName(stammdaten, n)` (`:224`), soit `gleicherName(m.name, n)` sur `app:stammdaten.mitarbeiter` (`src/lib/lohn.js:1076`). Un nom sans fiche part dans `ohneStamm` : la Dispo voit un toast « 📵 … Keine Kontaktdaten hinterlegt », et cet homme ne reçoit rien (`:224`, `:229`, `:235`).
3. **`state:msgs`** reçoit une Mitteilung par homme : `{id, maId: <id de la fiche>, name, from:"dispo", topic:"allgemein", text: planNachricht(... langue de la fiche), ts: now, rd:true, rm:false}` (`:225-228`). L'écriture passe par `setMsgs` → `spiegelSchreiben` (`App.jsx:1965`, `:1914`). **Si cette écriture est refusée, rien d'autre ne part** (`:230`).
4. **`state:wa`** reçoit `wa[wKey(tag, nom)] = now` (`:231`), avec `wKey = tag + "_" + namensSchluessel(nom)` (`src/modules/bestaetigung/logic.js:56`). C'est **l'autorité du « a reçu »** : elle ouvre la Bestätigung d'une semaine à venir et règle l'horloge du board. L'écriture n'est pas attendue : `setWaState` ne rend rien (`App.jsx:1964`). Un refus ne fait donc qu'un toast. Mitteilung et cloche sont déjà parties, mais la semaine à venir reste verrouillée chez l'homme.
5. **La cloche** « Neue Schicht zugewiesen — bitte bestätigen ».
   - Une seule par homme et par semaine (`zuweisungAvise`, `planStille.js:63-69`), et seulement pour les Einsätze qui portent un **`maId`** (`:64`). **Une cellule sans `maId` = pas de cloche.**
   - Forme : `an: "ma:<maId>"`, `typ: schicht_zuweisung`, `id = schicht-zuweisung:<maId>:<tag>:<bloc>:<jour>` (`src/modules/notifications/ereignisse.js:265-277`, `:455-466`).
   - Envoi par lot via la RPC `glocke_senden` (`src/modules/notifications/repository.js:1518`). Un échec est seulement journalisé dans la console (`planSenden.js:244-250`).
   - Côté serveur, `glocke_senden` (`supabase/migrations/20261031123600_qcm_e1_glocke_absender_tor.sql:93`) résout le destinataire par `glocke_empfaenger('ma:<id>')` : **`profiles.aktiv AND profiles.mitarbeiter_id = <maId>`** (`20261029180800_r35_ma_konto_ohne_dispo_marke.sql:67`).
   - **Sans compte actif relié par l'id**, la cloche est **déviée vers `dispo:verwaltung`**, avec « <Nom> · ohne App-Konto » et `daten.umgeleitet_von` (même fonction, branche « W2 27.10.2026 »). Le MA ne la voit jamais.
6. **Ce qui n'est PAS écrit** : rien dans `plan_bloecke`, ni dans `schichten`/`zuweisungen`, ni dans `schicht_bestaetigungen`. **`zuweisungen` n'est alimentée que par un backfill** (`backfill_zuweisungen_ersetzen`). Elle sert aux RPC P2 `schicht_bestaetigen` et autres, que la prod n'appelle pas (voir c).

### a3. La projection `ma` (`app_state_eigen_spec`)
- **Ce qu'elle prévoit.** `plan:week:*` → `{"ma":{"projektor":"plan_woche","verbergen":true}}` et `state:msgs` → `{"ma":{"projektor":"msgs","verbergen":true}}` (`supabase/migrations/20261029180600_r35_ma_nur_eigene_zeilen.sql:903-905`).
- **La lecture brute est refusée.** Pour la session MA, `app_state_lesbar` répond faux sur ces clés. Le client lit alors « la part » : `app_state_eigen_lesen` → `app_state_ma_projektion` (`20261103160000_kraftstoff_lesematrix_luecken.sql:105`). Liste miroir côté client : `EIGEN_SCHLUESSEL` (`src/lib/kvEigen.js:24-38`).
- **L'identité du MA côté serveur** : `app_state_ma_akte()` (`20261027035900_w4_rls_schreiben_eigene_eintraege.sql:148`). Elle cherche `profiles.mitarbeiter_id` → la fiche `app:stammdaten.mitarbeiter[].id`, **sinon** l'e-mail du profil = l'e-mail de la fiche. Le nom retenu est `namensschluessel(fiche.name)`.
- **`plan_woche`** (`app_state_ma_plan_sicht`, `r35…:191`) garde les blocs où une cellule a `maid = ma_id` **ou** un nom égal au nom de la fiche. Sur ces blocs, elle ne garde que ses jours ; les autres blocs sont vidés, mais leurs positions restent.
- **`msgs`** ne garde que les messages dont `maId` = l'id de la fiche (`app_state_ma_projektion`, `app_state_ma_ich(…['maId']…)`). La Mitteilung du plan arrive donc **par l'id de la fiche** (posé par `maByName`, a2.3).
- **La cloche** n'est pas projetée. RLS de `notifications` : `empfaenger_id = auth.uid()` ou `an ∈ eigene_meldungs_kanaele()`.

### a4. Comment l'écran du MA trouve ses Schichten (vue MA legacy)
1. **Le compte.**
   - AuthGate lit `profiles(role, drole, mitarbeiter_id, email, aktiv, droles)` (`src/AuthGate.jsx:594-595`).
   - Pour `role = mitarbeiter`, `maStartZiel` → `eigeneAkte` (`src/lib/profil-laden.js:185-192`, `:236-247`) cherche la **fiche dont `id` = `profiles.mitarbeiter_id`, sinon celle dont l'e-mail = `profiles.email`**. Pas de fiche : écran « keine Akte », et pas de vue MA (`App.jsx:1281-1289`).
   - Un compte `disposition` relié à une fiche entre par le « monde Mitarbeiter » (`App.jsx:1245`).
   - **La session prend `name = fiche.name`.** C'est ce NOM, pas l'id, que la suite utilise.
2. **Les semaines.**
   - `listWeeks` → `indexMitEntscheidung` (`planung.js:622-632`). Pour le MA, `plan_wochen` est filtré par la RLS (`plan.select`) et rend vide (`:634-642`). **Seule `plan:index` (KV, liste blanche « offen ») donne la liste des semaines.** Une semaine absente de `plan:index` n'existe pas pour lui.
   - `readWeek(tag)` (`planung.js:890-904`) : `plan_woche_lesen` refuse le MA en 42501. `istRechtRefus` → la copie KV `plan:week:<tag>` est lue, projetée par `plan_woche` (`planung.js:497-528`).
3. **Ses Schichten.**
   - `MaPlan` : `all = weekEinsaetze(week)` (`App.jsx:20627`), puis **`eins = all.filter(e => gleicherName(e.name, name))`** (`App.jsx:20635`).
   - **Le filtre porte sur le nom seul, pas sur `maId`.** Une cellule dont `maId` désigne bien sa fiche mais dont le nom diffère de la fiche (graphie, nom d'usage) passe le serveur, puis disparaît à l'écran.
4. **Les états lus au démarrage, pour toutes les sessions** (`App.jsx:1765-1784`) : `state:conf`, `state:wa`, `state:conf`+`conf2` (→ `setBestaetigungsTor`), `state:msgs`, `state:qualis`, `state:ist`, `state:verf`, `state:anwesen`, `state:durchfuehrung`, etc.

---

## b) Ce qui peut empêcher un MA de VOIR sa Schicht (ou d'être prévenu)

| Cause | Effet | Code |
|---|---|---|
| Pas de compte (ou invitation jamais acceptée) | Rien à voir ; la cloche est déviée vers la Verwaltung (« ohne App-Konto ») ; la Mitteilung reste dans `state:msgs` sans lecteur | `glocke_senden` (déviation W2), `glocke_empfaenger` |
| Compte relié **seulement par e-mail** (`mitarbeiter_id` vide) | L'écran marche (`eigeneAkte` par e-mail), mais **la cloche est déviée** (`glocke_empfaenger` ne connaît que `mitarbeiter_id`) | `profil-laden.js:236-247` vs `r35_ma_konto_ohne_dispo_marke.sql:67` |
| `profiles.aktiv = false` | Pas de cloche (`p.aktiv`) ; `glocke_senden` refuse l'émetteur inactif | idem ; `s2_profile_austritt_abgleichen` désactive à la sortie |
| `mitarbeiter_id` qui ne désigne aucune fiche, et e-mail différent | « keine Akte » : pas de vue MA | `maStartZiel` (`profil-laden.js:185-192`) |
| Fiche inactive / sortie | La fiche reste dans `app:stammdaten` : `maByName` ne filtre pas, l'écran s'ouvre. Mais la fiche-table `mitarbeiter` (aktiv/austritt/deleted) et l'automate S2 peuvent désactiver le profil → pas de cloche | `lohn.js:1076` |
| **Nom du plan ≠ nom de la fiche** | Si la cellule porte le bon `maId` : serveur OK, mais **l'écran filtre par nom → Schicht invisible** ; `maByName` ne trouve pas → **pas de Mitteilung** (`ohneStamm`) ; la clé `wa` porte le nom de la cellule, donc la semaine à venir reste verrouillée | `App.jsx:20635`, `planSenden.js:224`, `logic.js:56` |
| Cellule sans `maId` (nom seul) | Visible si le nom = la fiche ; Mitteilung OK (par nom) ; **pas de cloche** ni de push | `planStille.js:64` |
| Semaine **à venir non envoyée** | La Schicht est visible (navigation rétablie, `weltFuerMa` neutre, `planSenden.js:112-115`) ; **Bestätigung verrouillée** : « Noch nicht freigegeben… » (`SchichtBestaetigung.jsx:37`, `App.jsx:20006`, `:20706`, `:20728`) ; ni cloche ni Mitteilung. Une semaine **commencée** est ouverte même sans envoi (`schichtFreigegeben`, `planSenden.js:79-84`) | |
| Semaine absente de `plan:index` | Le MA ne la voit pas (les tables lui sont fermées) | `planung.js:622-642`, liste blanche S1 |
| Notification non créée | Échec de `glocke_senden` avalé (`planSenden.js:249`) ; `nurNeue` ne resonne que pour les `veraltet` | |
| Écriture de `state:wa` refusée | Mitteilung et cloche partent, mais la semaine reste verrouillée chez l'homme, et le compteur Dispo le compte « offen » | `planSenden.js:231`, `App.jsx:1964` |
| Droit RLS | `plan:week`/`msgs` passent par la projection. Si `app_state_ma_akte` ne trouve pas la fiche (ni id, ni e-mail), la projection rend des blocs vides | `app_state_ma_plan_sicht` |
| Hors ligne | La semaine sort de la copie de l'appareil (`GERAETE_KOPIE`, `planung.js:899-901`) ; la réponse attend en file (« wartet », `App.jsx:20716`) | |
| Schicht storniert / Ausfall unbezahlt / « nicht durchgeführt » | Pas de bloc Bestätigung (`SchichtBestaetigung.jsx:62`) | `durchfuehrungStatus`, `woche.js` |

---

## c) Le geste « Bestätigen »

**Où.** Dans l'écran MA → onglet Plan (`MaPlan`, `App.jsx:20492`) :
- **Par Schicht** : la carte du jour porte `SchichtBestaetigung` (`src/modules/bestaetigung/components/SchichtBestaetigung.jsx`, monté à `App.jsx:20920`). La rangée `.bst` reste visible sur une carte repliée (`src/styles/ma-start.js:426`, `:477`).
- **Toute la semaine** : en tête, « Deine Woche » (`MaWocheKalender` + `naechsteAktion`, `src/modules/ma/maPlanLogik.js:72-83`, `App.jsx:20786`) a un bouton « Alle N bestätigen » qui appelle `wocheOk` (`App.jsx:20727-20736`).
- **Depuis la cloche** : boutons Bestätigen / Ablehnen dans `NotificationBell`, `onEntscheidung` (`App.jsx:19832-19887`).

**Étapes et clics.**
- **Confirmer une Schicht : 1 clic** sur « ✓ Bestätigen » (`SchichtBestaetigung.jsx:138`), sans boîte de confirmation, puis un toast « Schicht bestätigt ✓ ». Il faut d'abord ouvrir l'app, qui arrive sur le plan, et parfois choisir la semaine (`WeekPicker`).
- **Confirmer toute la semaine : 1 clic** sur « Alle N bestätigen ». Seules les Schichten `offen`/`pendeln` à venir sont confirmées.
- **« Noch unsicher » : 1 clic** (`:147`).
- **Refuser : 3 gestes** : « ✕ Ablehnen » (`:151`), puis saisir le motif (obligatoire, 140 caractères), puis « ✕ Ablehnen » (`:171`). Depuis la cloche, une boîte `frage` avec motif obligatoire (`App.jsx:19868-19879`).

**La chaîne d'écriture.**
- `antworte` (`App.jsx:20705-20723`) → `useBestaetigung().antworten` → commande `schichtBestaetigen` (`src/modules/bestaetigung/befehle.js:97-200`) → `bestaetigungRepository.antwort` (`repository.js:341-377`) → `kv.antwort` (`repository.js:164-221`).
- **`state:conf2`** reçoit `conf2[wKey(tag, nom de la cellule)] = {ts, schichten: {"b<bloc>:t<jour>:p<ligne>": {st, ts, quelle:"app", v: empreinte, snap}}, gedeckt}` (`repository.js:203`). L'écriture est **par ligne** (`schreib_zeile.bestaetigungen = ein`) et la lecture **par ligne** (`lies_zeile.bestaetigungen = ein`, `kv_zeilen_lesen`, `20261103120910_perf_kv_zeilen_form_inkrementell.sql:298`). Une file sérielle protège la clé (`seriellesRepository(CONF2_KEY…)`, `repository.js:589`).
- **`state:conf`** (v1, « semaine verte ») est réécrite par l'écran au recalcul (`onLegacy`, `App.jsx:20662-20672`).
- **Journal** : `event_log` reçoit `domaene bestaetigung`, avec `aktion schicht_bestaetigt|schicht_abgelehnt|schicht_pendeln` (`repository.js:212`) ou `woche_bestaetigt` (`:261`).
- **Cloche vers l'Einsatzplanung** : statut de la réponse (`repository.js:367-370`). La cloche « bitte bestätigen » du MA est retirée (`:372-373`).
- **Tables `schicht_bestaetigungen` / `wochen_bestaetigungen` / RPC `schicht_bestaetigen` : non utilisées en prod.**
  - `bestaetigungBackend()` rend toujours `"kv"` (`repository.js:99-106`).
  - `dualSchreiben()` n'est vrai qu'avec le drapeau local `v2:write_to=tables` (`src/lib/storage.js:1759-1764`).

**Refus possibles, et ce que voit le MA** (un toast rouge, `App.jsx:20719`, `:20734`) :
- **Semaine à venir non envoyée** : la carte affiche le cadenas « Noch nicht freigegeben — du kannst bestätigen, sobald die Einsatzplanung dir den Plan geschickt hat. » Les boutons sont absents ou inertes (`SchichtBestaetigung.jsx:37`, `App.jsx:20899`).
- **Schicht terminée** : « Vorbei — die Einsatzleitung bestätigt » ; la porte refuse « Die Schicht ist vorbei — nachträglich bestätigt nur die Einsatzleitung. » (`befehle.js:163-166`, `logic.js:103`).
- **Mauvaise personne** : « diese Schicht gehört einer anderen Person… » (`befehle.js:124-125`, comparaison par nom).
- **Refus sans motif** : le bouton reste inerte (`SchichtBestaetigung.jsx:171`).
- **Droit serveur.** Règle d'écriture MA sur `state:conf2`/`conf` : clés `endet:_{name}` (`20261027035900_w4_rls_schreiben_eigene_eintraege.sql:981`). Un refus vient de `spiegelSchreiben` / l'outbox. Le refus final est journalisé `ausstand_automatisch_beiseitegelegt` (motif `verweigert`) ou `ausstand_nachsenden_abgebrochen` (`storage.js:2317`, `:1440`).
- **Collision (CAS).** Le magasin fusionne et renvoie. Abandons et fusions sont journalisés (`storage.js:2378`) et comptés dans `kv_kollision_zaehler`.
- **Mois clos** : **aucune garde** sur la Bestätigung côté client ni sur `state:conf2` côté serveur (constaté ; déjà relevé dans `AUDIT-PROD-ca85b48a4.md`).
- **Hors ligne** : « wartet » (`WARTET_TEXT`). L'écriture part plus tard.
- **Les refus de la commande ne sont pas journalisés** (`BefehlFehler` levée, `src/lib/befehle.js:105-110`). Ils ne se voient donc pas dans `event_log`. Seuls se voient les refus du magasin et `zugriff_verweigert` (`src/lib/verlauf.js:856`).

**Le rappel.**
- `deadline_bestaetigung_h = 24` et `erinnerung_stufen_intervall_h = 12` (seed `20260718990000_seed_config.sql:439`, `:450`) ne servent **que côté serveur, sur `zuweisungen`** :
  - triggers `zuweisung_basis` / `bestaetigung_erinnerung_setzen` → table `erinnerungen` ;
  - `erinnerungen_verarbeiten` (`20260717100002_p2_notification_triggers.sql:264`), appelée par `waechter_uhr_ticken` toutes les 5 min, si pg_cron (`20261031122000_w1k2_waechter_uhr.sql:226`).
  - **Or la prod n'écrit pas `zuweisungen`** (a2.6). Ce rappel automatique **ne vise donc personne**. À vérifier avec la requête 12.
- **Ce qui marche réellement : le rappel MANUEL de la Dispo.**
  - Le board « Unbestätigte » (`UnbestaetigtBoard.jsx:268-339`) affiche le délai depuis l'envoi. Constante client `BESTAETIGUNG_FRIST_H = 24` (`rueck.js:25`) ; la valeur `app_config` n'est pas lue.
  - Le bouton « Erinnern » envoie une Mitteilung `state:msgs` et monte le palier dans `state:erinner` (`repository.js:697-722`, journal `bestaetigung_erinnert`).
  - La relance ne vise que les MA dont la semaine leur a été envoyée (`schichtFreigegeben`, `UnbestaetigtBoard.jsx:268`) et qui ont une fiche.
  - **Pas de push, pas de cloche** : une simple Mitteilung, que le MA ne voit qu'en ouvrant l'app.
- Le « Nachfassen » (`src/modules/audit/nachfassen.js`) est celui du QM, pour les Anträge et Tankanfragen. **Il ne concerne pas la Bestätigung.**

---

## d) Banc de non-régression pour le lot « droits-fuites »

Le lot retire à la session MA la lecture entière de `state:ist`, `conf`, `conf2`, `verf`, `wa`, `qualis` et `durchfuehrung`. Voici ce que l'écran MA doit continuer à recevoir pour **afficher et confirmer** sa Schicht.

Notation : `T` = étiquette de la semaine affichée ; `N` = `namensSchluessel(fiche.name)` ; `ID` = `fiche.id`.

| Clé | Ce dont la vue MA a besoin (lecture) | Ce qu'elle écrit (doit survivre) | Si la projection manque |
|---|---|---|---|
| `state:wa` | `wa["T_N"]` pour **chaque semaine affichée**, au moins la courante et la suivante (`schichtFreigegeben`, `App.jsx:20006` ; `planSenden.js:79-84`) | rien (normalisation en mémoire seulement, `App.jsx:1137`) | **toute semaine à venir reste verrouillée** (« Noch nicht freigegeben ») alors que le plan est envoyé : **régression bloquante** |
| `state:conf2` | `conf2["T_N"]` entier (`schichten`, `gedeckt`, `ts`) : statut et couleur des cartes (`wochenStatus`, `logic.js:235-253`), « neu seit Bestätigung », `faellige` ; **Sakra** : les entrées de **son équipe, même bloc et même jour** (`Zeiterfassung sicht="sakra" conf={conf2}`, `App.jsx:20809-20815`) | `conf2["T_N"]` par `kv.antwort` / `wocheBestaetigen` : la valeur entière réécrite `{...conf2, [k]: …}` (`repository.js:203`, `:259`) | tout paraît « offen » ; la matérialisation v1 (`materialisiereLegacy`) se refait ; **l'écriture d'un MA qui n'a vu que sa part ne doit pas effacer les autres clés** (diff `app_state_eigen_schreiben`) ; le passage par `kv_zeilen_lesen` doit rendre la même part (sinon `verweigert` → repli sur la part) |
| `state:conf` | `conf["T_N"]` (v1) : `statusFuer` / LWW (`logic.js:177-232`), et `setBestaetigungsTor` (`App.jsx:1771`, `woche.js:135-138`) | `conf["T_N"]` posé ou retiré par `onLegacy` (`App.jsx:20662-20672`, en réécrivant `{...conf}`) | une semaine confirmée par WhatsApp en v1 seule redevient « offen » ; même risque d'effacement à l'écriture |
| `state:durchfuehrung` | `durchfuehrung["T_N"].schichten["b:t:p"]` (`durchfuehrungStatus`, `woche.js`) : « Nicht durchgeführt » → pas de bloc Bestätigung ; **Sakra** : son équipe, même bloc et jour (`App.jsx:20813`) | rien (normalisation en mémoire, `App.jsx:1139`) | une Schicht non effectuée redevient confirmable ; la Zeiterfassung Sakra est fausse |
| `state:ist` | `ist["T_bi_d_pi"]` des **ses** Schichten (clé **positionnelle**, `App.jsx:20585`, `:20611`, `:21083`) ; **Sakra** : toute la Schicht, même bloc et jour (`App.jsx:20812` ; règle `schicht_sakra`) | `ist[e.id]` par la saisie Ist (`App.jsx:20612`) | l'heure saisie disparaît ; la projection doit suivre la position `pi` de la cellule (et la ré-indexation des lignes) |
| `state:verf` | `verf[ID]` (MaProfil, `App.jsx:21582`) : pas nécessaire pour confirmer | `{...verf, [ID]: …}` (`:21582`) | sans effet sur la Bestätigung ; profil vide ; risque d'effacement à l'écriture |
| `state:qualis` | les entrées `maId = ID` (`qualisVon`, `App.jsx:21617` ; `nachweisSicht`, `:19597-19603`) : pas nécessaire pour confirmer | `qualisMit/qualisOhne` sur la liste entière (`:21623`, `:21762`) | « non lu » → refus d'ajouter (`QUALIS_UNGELESEN_TEXT`) ; risque d'effacement |

Exigences transverses à mettre au banc :
1. **Le client doit apprendre les nouvelles clés en part.** Ajouter `conf`, `conf2`, `wa`, `ist`, `verf`, `qualis`, `durchfuehrung` à `EIGEN_SCHLUESSEL` (`src/lib/kvEigen.js:24-38`), sinon la clé revient « absente » et `lade` pose `{}` sans bruit. Mettre à jour aussi le miroir que `kv-eigen.test.js` compare.
2. **L'identité doit être la même des deux côtés.** La part se calcule sur `N` = nom de la fiche (`app_state_ma_akte`) ; la clé `wKey` du client prend le **nom de la session** = `fiche.name`, alors que le Plan-senden et le board écrivent `wKey(tag, nom de la cellule)`. Mettre au banc un nom avec double espace et un nom en casse différente (déjà normalisés par `schluesselKarteNormalisieren`).
3. **Sakra.** Pour `ist`, `durchfuehrung` et `conf2`, ajouter la part « équipe même bloc et jour » (comme `anwesen`, E5 de r35).
4. **`kv_zeilen_lesen`** pour `state:conf2` (`lies_zeile.bestaetigungen = ein`) : la RPC teste `app_state_lesbar(k)` et répond `verweigert`. Vérifier que le repli client va bien vers la part, et non vers un blob vide.
5. **Tables miroirs** (`bestaetigung_kv_eintraege`, `durchfuehrung_kv_eintraege`, `ma_kv_qualis`…) : leur policy `app_state_lesbar(quelle)` suivra. Vérifier qu'aucun écran MA ne lit ces tables directement.
6. **Scénario de bout en bout à rejouer.** La Dispo envoie la semaine S+1, puis le MA :
   - voit la carte ;
   - voit le bouton actif (wa lu) ;
   - confirme 1 Schicht, puis « Alle N » ;
   - recharge : le statut est vert ;
   - la Dispo voit le vert sur le board et la clé d'un collègue est intacte.
   Rejouer aussi le Sakra du jour, qui saisit l'Ist de son équipe.

---

## Vérification des requêtes (partie 2)
- `9-requetes.json` : 15 requêtes ; chacune est une seule instruction `WITH`/`SELECT`, sans point-virgule.
- **Ce que les requêtes rendent** : des agrégats, et des identifiants `left(md5(fiche.id),12)`. Une personne sans fiche est désignée par sa position dans le plan (`pos:b<bloc>:p<ligne>`). Pour le journal, un motif qui n'est pas un code devient `texte_libre`.
- **Le banc PGlite.**
  - Base : les 578 migrations du worktree, via le chargeur de `src/__tests__/bugs947/l15/_pglite-dekor.js`, sauvegardé dans `audit/9/base.tgz`.
  - Script : `audit/9/pruefen.mjs`. Chaque requête tourne dans une transaction `READ ONLY`, sur une base vide puis sur un jeu inventé : 5 fiches, comptes par id, par e-mail et inactif, nom divergent, cellule sans `maId`, Storniert, « Kein Bestellung », wa, msgs, cloche déviée, conf, conf2, journal.
  - Résultat : **15/15 sans erreur ; aucun nom, e-mail ni motif inventé dans la sortie.**
  - Le générateur des requêtes est `audit/9/erzeugen.mjs`.
- **Hypothèses à garder en tête en lisant les résultats.**
  - La copie KV `plan:week:<tag>` est la source (c'est elle que lit le MA).
  - « jour planifié » ≈ `tagGeplant` sans les marques.
  - Le statut « geaendert » (empreinte normalisée) n'est pas recalculé en SQL.
  - Les fonctions `app_state_ma_json` (r35) et les colonnes `auth.users.last_sign_in_at`, `email_confirmed_at`, `banned_until` sont supposées présentes en prod.
  - La requête `12b` lit `cron.job`.
