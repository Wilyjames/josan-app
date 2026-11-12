# LAUF 4 · K1 → LA COORDINATION · LES ÉCARTS DE VERDICT DU BALAYAGE

> **Pour l'Assistante 2**, qui classe chaque rouge et lui donne son propriétaire
> (§2 du mandat, `FILE-DES-ROUGES.md`). K1 ne s'attribue rien et n'attribue rien.  
> Mesuré le 2026-10-15 (Europe/Berlin), 4b36eea2c (l4c-k1).  
> **Écrit par la mesure** : `node scripts/v10/lauf4/liens-recompte.mjs --depeche`.

## Ce que K1 dépêche, et ce qu'il ne dépêche pas

Le rouge de K1 au §2 — la sentinelle qui attendait 502 portes d'écriture quand le code en
porte 513 — est **fermé** : `node scripts/v10/lauf4/liens.mjs` sort 0, et la cause des onze
portes est nommée une par une (§10 et §11 du compte rendu K1). **Ce document ne le**
**rouvre pas.** Il dépêche ce que le recompte a trouvé EN CHEMIN, et qui n'est pas de K1 :

Le périmètre des portes est attesté par deux familles de chemins qui ne se lisent pas l'une
l'autre — `balayen`, qui balaye le texte, et un lecteur d'arbre (acorn). Les deux voient
**les mêmes 672 noms de portes, un par un, aucun d'un seul côté**. Mais elles ne
donnent pas le même VERDICT d'écriture sur **18 portes** :

| | Portes d'écriture | D'accord | D'un seul côté |
|---|---|---|---|
| Chemin 1 — `balayen`, le texte (= le registre posé) | **513** | 512 | 1 |
| Chemin 2 — l'arbre, `liens-recompte.mjs` | **529** | 512 | 17 |

**Aucun de ces 18 écarts ne touche le compte 513 ni le delta 502 → 513.** Le registre posé
reste celui que les autres lots lisent, et la sentinelle de K1 reste verte. Ce sont des
écarts de JUGEMENT sur « cette porte écrit-elle ? », pas de périmètre.

---

## FAMILLE A · 16 portes dont le registre dit « Nur Lesen » et dont une écriture est atteignable un cran plus loin

**La cause, mesurée.** `korpusVon` (`scripts/v10/gardes/gate-sweep.mjs:365`) tire dans le
corps d'une porte les méthodes d'objets du fichier qu'elle appelle, un second niveau DANS
LE MÊME objet, et au plus six fonctions du fichier appelées **par la façade**. Une façade
qui délègue à `kv.X`, dont le corps appelle une fonction du fichier qui écrit, s'arrête donc
un cran trop tôt. La colonne « chemin » ci-dessous est ce cran, lisible ligne par ligne.

Deux chaînes ont été **relues à la main**, caractère par caractère, pour que la famille ne
repose pas sur le seul mot de l'outil :

- `sonstigeAntraegeRepository.schichtStorniert` (`src/modules/antraege/repository.js:1636`)
  → `kv.schichtStorniert` (:1329) → `antraegeEntfallenLassen` (:182) → **`sSet` (:193)**.
- `notificationsRepository.markGelesen` (`src/modules/notifications/repository.js:1369`)
  → le backend choisi par un index calculé (:450) → `this._setStatusErstmals` (:605) →
  **`sSet(KV_STATUS_KEY, …)` (:620)**. Le cran manquant est `this.`, qu'un motif textuel
  ne relie pas à son objet.

| Porte | Lieu | Chemin jusqu'à l'écriture, mesuré |
|---|---|---|
| `chatRepository.direktOeffnen` | `src/modules/chat/repository.js:1075` | `rpc ← backends[…].direktOeffnen:612` |
| `chatRepository.dispoSenden` | `src/modules/chat/repository.js:784` | `insert ← fassadeSenden():634 ← backends[…].senden:537`<br>`logEreignis ← fassadeSenden():634 ← backends[…].senden:221`<br>`sSet ← fassadeSenden():634 ← backends[…].senden:221`<br>`sendeAlle ← laeuteAlle():672` |
| `dateienRepository.wiederherstellen` | `src/modules/dateien/repository.js:159` | `logEreignis ← this.statusSetzen:114`<br>`sSet ← this.statusSetzen:114` |
| `datencenterRepository.dokumentSetzen` | `src/modules/datencenter/repository.js:135` | `logEreignis ← this.einstellungenSpeichern:102 ← spure():74`<br>`sSet ← this.einstellungenSpeichern:102` |
| `materialRepository.annahmeKorrigieren` | `src/modules/material/repository.js:2317` | `logEreignis ← kv.annahmeKorrigieren:1806`<br>`sSet ← kv.annahmeKorrigieren:1806`<br>`sende ← kv.annahmeKorrigieren:1806 ← materialMelden():137` |
| `notificationsRepository.ablehnen` | `src/modules/notifications/repository.js:1374` | `logEreignis ← backends[…].ablehnen:667 ← spure():337`<br>`sSeriell ← backends[…].ablehnen:667 ← this._setStatus:432`<br>`sSet ← backends[…].ablehnen:667 ← this._setStatus:432`<br>`update ← backends[…].ablehnen:1152 ← tables._setzen:1105` |
| `notificationsRepository.bestaetigen` | `src/modules/notifications/repository.js:1373` | `logEreignis ← backends[…].bestaetigen:659 ← spure():337`<br>`sSeriell ← backends[…].bestaetigen:659 ← this._setStatusErstmals:605`<br>`sSet ← backends[…].bestaetigen:659 ← this._setStatusErstmals:605`<br>`update ← backends[…].bestaetigen:1143 ← tables._setzen:1105` |
| `notificationsRepository.deletePushSubscription` | `src/modules/notifications/repository.js:1470` | `delete ← backends[…].deletePushSubscription:254`<br>`logEreignis ← backends[…].deletePushSubscription:1289 ← spure():337`<br>`rpc ← backends[…].deletePushSubscription:1289` |
| `notificationsRepository.markGelesen` | `src/modules/notifications/repository.js:1369` | `sSeriell ← backends[…].markGelesen:450 ← this._setStatusErstmals:605`<br>`sSet ← backends[…].markGelesen:450 ← this._setStatusErstmals:605`<br>`update ← backends[…].markGelesen:1123 ← tables._setzen:1105` |
| `notificationsRepository.pushGeraetAbgleichen` | `src/modules/notifications/repository.js:1472` | `rpc ← backends[…].pushGeraetAbgleichen:1271` |
| `notificationsRepository.pushProbeAnfordern` | `src/modules/notifications/repository.js:1474` | `rpc ← backends[…].pushProbeAnfordern:1317` |
| `notificationsRepository.raeumeAuf` | `src/modules/notifications/repository.js:1457` | `rpc ← this.zurueckziehenAlle:1438 ← tables.tabelleZurueckziehen:1248`<br>`sSet ← this.zurueckziehenAlle:1438 ← backends[…].zurueckziehenAlle:940` |
| `notificationsRepository.savePushSubscription` | `src/modules/notifications/repository.js:1469` | `logEreignis ← backends[…].savePushSubscription:1281 ← spure():337`<br>`rpc ← backends[…].savePushSubscription:1281 ← tables.pushGeraetAbgleichen:1271` |
| `sonstigeAntraegeRepository.mitarbeiterEntfernt` | `src/modules/antraege/repository.js:1640` | `sSet ← kv.mitarbeiterEntfernt:1410 ← antraegeEntfallenLassen():182` |
| `sonstigeAntraegeRepository.schichtStorniert` | `src/modules/antraege/repository.js:1636` | `sSet ← kv.schichtStorniert:1329 ← antraegeEntfallenLassen():182` |
| `sonstigeAntraegeRepository.schichtenAbgleichen` | `src/modules/antraege/repository.js:1639` | `sSet ← kv.schichtenAbgleichen:1369 ← antraegeEntfallenLassen():182` |

**Ce que K1 ne conclut pas : qu'il faille les ajouter au registre.** Une porte y entre sous
onze contrôles, et l'élargissement d'une présomption a déjà accusé six fonctions qui ne
touchent rien (leçon du 04.09, écrite dans `g8-bildschirm-je-tuer.mjs`). Ce que la mesure
soutient, et rien de plus : **une écriture est atteignable depuis ces portes, et le registre**
**dit « Nur Lesen »**. Si le jugement du registre est juste, c'est sa profondeur qu'il faut
écrire ; s'il ne l'est pas, ce sont 16 portes d'écriture qu'aucun geste ne couvre.

---

## FAMILLE B · 1 porte JUGÉE SUR UN CORPS QUE LE BALAYAGE N'A PAS LU

**C'est l'écart le plus grave des 18, et le plus simple.** Il ne tient ni à une
profondeur de délégation ni à une déclaration : le balayage juge cette porte sans avoir lu
son corps, et conclut qu'elle ne pose rien.

**`fahrgemeinschaftenRepository.fahrerWechseln`** — `src/modules/fahrgemeinschaft/repository.js:915`. Le registre la déclare
**« Nur Lesen »**. L'arbre voit un corps de **23 lignes** ; le balayage en retient
**1**. Marques écrites DANS SON PROPRE CORPS, que le balayage n'a donc pas vues :
`logEreignis`, `sSet`.

Elle en atteint d'autres par délégation, qui ne font pas la preuve ici mais la complètent :
`melde ← meldeTeilnehmer():609` · `sende ← meldeTeilnehmer():609 ← melde():572`.

**La cause, lue dans le fichier** : sa SIGNATURE TIENT SUR DEUX LIGNES (`:915-916`).
La première porte un objet de paramètres par défaut — `{ fahrerId = null, … } = {}` — dont
les accolades s'ouvrent ET se ferment sur cette même ligne. Le compteur d'accolades voit
donc la profondeur revenir à zéro et s'arrête AVANT l'accolade du corps, restée sur la
ligne suivante. Rien n'avertit : le korpus fait une ligne, et le jugement se prononce.

**L'ampleur est bornée, et mesurée** : `node scripts/v10/lauf4/liens-recompte.mjs
--tronquees` compare, pour les 672 portes, le corps que l'arbre connaît au korpus que le
balayage retient. Il en trouve **1**. Ce n'est donc pas une plaie ouverte dans le registre :
c'est une porte, et une seule, qu'une forme d'écriture rare fait disparaître — mais elle
disparaît entièrement, et le jour où une autre porte prend cette forme, elle disparaîtra
aussi sans que personne ne le voie. C'est la ligne que K1 dépêche en premier.

---

## FAMILLE C · 1 porte que le registre compte, et par un chemin faux

**`chatRepository.abteilungPosteingang`** — `src/modules/chat/repository.js:957`.

Son magasin la DÉCLARE en lecture seule :
`nurLesen: ["nachrichten", "bilanz", "meineAbteilungsFaeden", "abteilungPosteingang"]`
(`src/modules/chat/repository.js:1141`). Le motif de `repositoriesVon`
(`g8-bildschirm-je-tuer.mjs:200`) exige `{` immédiatement suivi de `nurLesen` — or
l'accolade des options est suivie de **neuf lignes de commentaire**. Le motif ne mord pas,
la déclaration tombe **en silence**, et les quatre méthodes déclarées lectures sont jugées
par présomption.

**Deux choses sont vraies à la fois**, et c'est pourquoi cet écart se dépêche au lieu de se
corriger : le registre a raison sur le fond — cette porte écrit, elle répare l'index du
backup (`chatIndexEintragen` → `sSet`, et son `logEreignis` à `:1016`, posés le 23.09 sous
Gate Sweep ⑨) — et il a tort sur la voie, puisqu'une déclaration signée se perd sans un mot.
La déclaration, elle, est périmée depuis le 23.09. Les deux se règlent chez le propriétaire
du balayage et chez celui du module, jamais ici.

**Ce qui compte au delà de cette porte** : le motif perd la déclaration de TOUT magasin qui
écrit un commentaire entre l'accolade et `nurLesen`. Trois des quatre méthodes de ce
magasin n'ont pas de marque et restent lectures par chance, non par règle.

---

## ANNEXE · 6 portes déclarées `nurLesen` dont le corps porte une marque d'écriture

**Ce ne sont PAS des écarts entre les deux chemins** : les deux s'accordent à ne pas les
compter, puisque tous deux respectent la déclaration. Elles sont rendues parce qu'une
contradiction entre une déclaration et un code se règle chez son auteur, et parce que la
famille C montre ce qu'il arrive quand une déclaration se perd.

| Porte | Lieu | Marques trouvées dans son corps |
|---|---|---|
| `chatRepository.abteilungPosteingang` | `src/modules/chat/repository.js:957` | `logEreignis`, `sSet` |
| `materialRepository.uebersicht` | `src/modules/material/repository.js:2262` | `sSet` |
| `notificationsRepository.istPushKetteBereit` | `src/modules/notifications/repository.js:1473` | `rpc` |
| `planungRepository.listWeeks` | `src/data/repositories/planung.js:1043` | `dualSchreiben` |
| `planungRepository.readWeek` | `src/data/repositories/planung.js:793` | `delete`, `dualSchreiben`, `logEreignis`, `rpc`, `setItem` |
| `sonstigeAntraegeRepository.uebersicht` | `src/modules/antraege/repository.js:1595` | `sSet` |

Pour `planungRepository.readWeek` et `listWeeks`, la marque arrive par deux crans de
délégation et peut être une borne haute de l'instrument : K1 le dit plutôt que de le taire.

---

## Ce que K1 propose, et ce qui n'est pas à lui

| | Proposition de K1 | Qui tranche |
|---|---|---|
| Classe | **instrument** pour les 18 — aucune n'accuse l'app d'un défaut, toutes accusent la lecture du code | A2 (§2) |
| Propriétaire | le lot qui tient le Gate Sweep et ses registres ; K1 ne se le donne pas et ne le donne à personne | A2 (§2) |
| Urgence | **après** la porte B, non avant : la porte de phase B ne les compte pas, le registre posé est cohérent, et aucun lot n'attend ces portes | COORD |
| Correction | **famille B d'abord** : le compteur d'accolades doit trouver l'accolade du corps quand la signature tient sur plusieurs lignes. Famille A : écrire la profondeur de `korpusVon`, ou motiver son arrêt. Famille C : faire mordre le motif de `nurLesen` à travers un commentaire, puis relire la déclaration du chat, périmée depuis le 23.09 | le propriétaire |

**Ce que K1 a vérifié avant de dépêcher**, pour qu'aucune de ces lignes ne coûte une fausse
piste : le périmètre des 672 noms de portes s'accorde entre les deux familles de chemins ;
les 18 écarts sont tous des verdicts et aucun ne touche le delta 502 → 513 ; deux chaînes
de la famille A sont relues à la main ; et l'angle mort de l'instrument de K1 lui-même
(`ln.sakraAnschreiben`, fléchée dans un hook, d'abord déclarée absente à tort) est écrit au
§11 du compte rendu plutôt qu'effacé.

**La seule chose que K1 demande** : que la classe et le propriétaire soient écrits, pour que
ces 18 lignes ne restent pas « connues » au delà du train suivant (règle de le propriétaire, §2).
