# V10 · ÉTAT DE LA COMPLÉTUDE (généré le 2026-10-08)

Le garde énumère ce que la fusion doit revendiquer et le compare à la
table de répartition (ZUTEILUNG.json). ROUGE tant qu'un élément est
orphelin : la complétude se conquiert, elle ne s'affirme pas.

| garde | à revendiquer | revendiqués | orphelins | verdict |
|---|---|---|---|---|
| G1 · TESTs du ledger A | 100 | 100 | 0 | VERT |
| G4 · entrées du Wortlaut | 444 | 246 | 198 | ROUGE |
| G6 · défauts n155..n<NNN> | 189 | 189 | 0 | VERT |
| G7 · fins ouvertes (RESERVE) | 30 | 30 | 0 | VERT |
| G8 · portes d'écriture avec écran | 398 | 382 | 16 | ROUGE |

G2 et G3 se vérifient dossier par dossier (formulaire) ; G5 par les
balayages, quand la répartition aura commencé.

**G8 · un écran par porte** — 398 portes d'écriture, 16 sans écran, 179 sans garde de rôle chez l'appelant, 7 tolérées (docs/AUTOPILOT/V10/G8-BEKANNT.json).

Portes d'écriture SANS ÉCRAN (G8) :

- `dokumentation/dokumentationRepository.monatArchivieren` — src/modules/dokumentation/repository.js:1104
- `fahrgemeinschaft/fahrgemeinschaftRepository.mitarbeiterEntfernt` — src/modules/fahrgemeinschaft/repository.js:386
- `fahrgemeinschaft/fahrgemeinschaftRepository.fahrerAusgefallen` — src/modules/fahrgemeinschaft/repository.js:447
- `fahrgemeinschaft/fahrgemeinschaftRepository.fahrerZurueck` — src/modules/fahrgemeinschaft/repository.js:478
- `fahrgemeinschaft/fahrgemeinschaftenRepository.mitarbeiterEntfernt` — src/modules/fahrgemeinschaft/repository.js:940
- `fahrgemeinschaft/fahrgemeinschaftenRepository.fahrerAusgefallen` — src/modules/fahrgemeinschaft/repository.js:1016
- `fahrgemeinschaft/fahrgemeinschaftenRepository.fahrerZurueck` — src/modules/fahrgemeinschaft/repository.js:1053
- `lohn/lohnRepository.dokumentSperre` — src/modules/lohn/repository.js:484
- `lohn/lohnRepository.klaerungSperre` — src/modules/lohn/repository.js:513
- `lohn/lohnRepository.ohneSatzSperre` — src/modules/lohn/repository.js:531
- `material/materialRepository.mitarbeiterEntfernt` — src/modules/material/repository.js:2318
- `todo/todoRepository.aufgabeErinnerungenSenden` — src/modules/todo/repository.js:97
- `todo/todoRepository.aufgabeErinnerungenZuruecknehmen` — src/modules/todo/repository.js:131
- `todo/todoRepository.erinnerungsBuch` — src/modules/todo/repository.js:158
- `unterkunft/unterkunftRepository.mitarbeiterEntfernt` — src/modules/unterkunft/repository.js:679
- `lib/files.js.dateiEntfernen` — src/lib/files.js:109

## G4 · entrées du Wortlaut : orphelins

189 · 190 · 191 · 192 · 193 · 194 · 195 · 196 · 197 · 199 · 200 · 201 · 202 · 203 · 204 · 205 · 206 · 207 · 208 · 211 · 215 · 217 · 218 · 219 · 220 · 221 · 222 · 223 · 224 · 225 · 226 · 227 · 228 · 229 · 230 · 231 · 232 · 233 · 234 · 235 · 236 · 237 · 238 · 239 · 240 · 241 · 242 · 243 · 244 · 245 · 246 · 247 · 248 · 249 · 250 · 251 · 252 · 254 · 255 · 256 · 257 · 258 · 259 · 260 · 262 · 263 · 264 · 265 · 266 · 267 · 268 · 269 · 270 · 271 · 273 · 274 · 275 · 276 · 277 · 278 · 279 · 280 · 281 · 285 · 286 · 287 · 288 · 289 · 290 · 291 · 292 · 293 · 294 · 295 · 296 · 297 · 298 · 299 · 300 · 301 · 302 · 303 · 304 · 305 · 306 · 307 · 308 · 309 · 310 · 311 · 312 · 313 · 314 · 317 · 318 · 319 · 320 · 321 · 322 · 323 · 324 · 325 · 327 · 328 · 329 · 330 · 331 · 332 · 333 · 334 · 336 · 337 · 338 · 339 · 340 · 341 · 343 · 344 · 345 · 346 · 347 · 348 · 349 · 350 · 351 · 357 · 360 · 361 · 363 · 364 · 365 · 366 · 367 · 368 · 371 · 372 · 373 · 376 · 377 · 378 · 388 · 389 · 390 · 391 · 392 · 393 · 395 · 408 · 410 · 413 · 430 · 435 · 436 · 437 · 441 · 446 · 447 · 448 · 449 · 450 · 451 · 452 · 453 · 454 · 455 · 456 · 457 · 458 · 459 · 460 · 461 · 462 · 463 · 464 · 465 · 466 · 467 · 468

## G8 · portes d'écriture avec écran : orphelins

dokumentation/dokumentationRepository.monatArchivieren · fahrgemeinschaft/fahrgemeinschaftRepository.mitarbeiterEntfernt · fahrgemeinschaft/fahrgemeinschaftRepository.fahrerAusgefallen · fahrgemeinschaft/fahrgemeinschaftRepository.fahrerZurueck · fahrgemeinschaft/fahrgemeinschaftenRepository.mitarbeiterEntfernt · fahrgemeinschaft/fahrgemeinschaftenRepository.fahrerAusgefallen · fahrgemeinschaft/fahrgemeinschaftenRepository.fahrerZurueck · lohn/lohnRepository.dokumentSperre · lohn/lohnRepository.klaerungSperre · lohn/lohnRepository.ohneSatzSperre · material/materialRepository.mitarbeiterEntfernt · todo/todoRepository.aufgabeErinnerungenSenden · todo/todoRepository.aufgabeErinnerungenZuruecknehmen · todo/todoRepository.erinnerungsBuch · unterkunft/unterkunftRepository.mitarbeiterEntfernt · lib/files.js.dateiEntfernen

<!-- 03.09.2026 ~21h, COULOIR C (le calcul pur) : QUATRIEME effacement de
     l ANNEXE ci-dessous, par la relance de mesure de ce couloir
     (`node scripts/v10/gardes/vollstaendigkeit.mjs`, exit 1). Les quatre
     chiffres sont RIGOUREUSEMENT inchanges depuis K-1750 : 100/100,
     169/169, 188/189 (orphelin n400), 25/30 (l.266 l.267 l.268 l.270
     l.271). L annexe est RESTAUREE telle quelle depuis HEAD par la main
     qui l a effacee. K-1750 (le defaut de l outil : writeFileSync du
     document ENTIER, sans recollage de queue) RESTE OUVERTE. -->

<!-- 03.09.2026 au soir, COULOIR C · l'ANNEXE ci-dessous a ete EFFACEE une
     TROISIEME fois, par la relance de mesure de ce couloir
     (`node scripts/v10/gardes/vollstaendigkeit.mjs`, 4 chiffres releves :
     100/100, 169/169, 188/189, 25/30 — inchanges). Elle est RESTAUREE
     telle quelle depuis HEAD. Le defaut de l'outil est desormais au
     registre, avec sa preuve chiffree (275 lignes supprimees, git diff). -->
---

# ANNEXE DU 03.09.2026 — CE QUE LE TABLEAU CI-DESSUS NE VOIT PAS

<!-- 03.09.2026, tick d'ADAPTATION docs-digest-bilan. L'annexe précédente
     (écrite cette nuit à 01:43) a été EFFACÉE une deuxième fois, par ce
     tick lui-même : relancer le garde pour obtenir des chiffres honnêtes
     réécrit le fichier ENTIER. Elle est réécrite ici, et ses chiffres sont
     remesurés — ceux de la nuit sont périmés : les 45 puis 42 agents de
     réparation ont retourné presque toutes les preuves. Chaque point
     nomme où vit son correctif durable, dans le GARDE, hors de la
     propriété de ce tick. -->

**Avertissement de durée de vie — mesuré, pas supposé.** Le garde réécrit ce
fichier **en entier** : le prochain `node scripts/v10/gardes/vollstaendigkeit.mjs`
— lancé à la main par n'importe quel tick — efface tout ce qui suit. **Ce
document ne se corrige pas durablement à la main.** Les correctifs vivent
dans le garde. Cette annexe a déjà été effacée deux fois (01:44:38 cette
nuit par un autre worker, puis par la relance de ce tick).

## ① Le rapport se date en UTC, pas à l'horloge de la maison

**Mesuré la nuit du 02→03.09**, à la seconde : `new Date().toISOString()` rend
`2026-09-02T23:42:27.266Z` quand `Europe/Berlin` rend `2026-09-03 01:42:27`.
Le garde imprime le premier. Toutes les nuits entre 00h00 et 02h00 Berlin,
le titre annonce **la veille** du jour où le rapport a été produit.

<!-- 03.09.2026 : ce point disait « le titre ci-dessus a été corrigé à la
     main ». Il ne l'est plus et n'a pas eu à l'être : la relance de ce tick
     tombe après 02h00 Berlin, UTC et Berlin nomment le même jour, le titre
     est juste tout seul. Le défaut n'est pas réparé, il est seulement
     invisible à cette heure-ci. -->

Ce n'est **pas** une date en dur — le garde lit bien une horloge — c'est une
horloge qui n'est pas celle de la maison. Le titre redeviendra faux au
prochain lancement entre minuit et 02h00 Berlin, c'est-à-dire exactement à
l'heure où les campagnes de nuit travaillent.

*Correctif durable, hors propriété de ce tick :*
`scripts/v10/gardes/vollstaendigkeit.mjs`, la ligne
`const jour = new Date().toISOString().slice(0, 10);` doit lire le jour de
`Europe/Berlin` (`toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" })`
rend déjà `AAAA-MM-JJ`).

## ② Le garde ne voit qu'un côté : 9 revendications pointent dans le vide

Le rapport n'énumère que les **orphelins** (énumérés sans revendiqueur). Il
est **aveugle au sens inverse** : une entrée de `ZUTEILUNG.json` qui
revendique quelque chose qui n'existe plus ne rend rien — ni ROUGE, ni
ligne, ni mention.

**Mesuré sur G7** : la table porte **34** clés `reserven`, le garde
en énumère **30**, **25** se rencontrent. Les **9** clés restantes
revendiquent des lignes qui ne portent plus de `RESERVE` :

`l.21` · `l.34` · `l.35` · `l.89` · `l.180` · `l.221` · `l.222` · `l.235` · `l.236`

**La cause est le nom lui-même** : une fin ouverte est identifiée par son
**numéro de ligne du jour** dans `docs/TEST-ULTIME/RETEST-QUEUE.md`. Toute
insertion dans ce fichier décale silencieusement l'identité de toutes les
lignes en dessous. Le « 25 revendiqués » du tableau est donc un compte de
**rencontres**, pas une preuve que 25 réserves sont réparties.

*Correctif durable, hors propriété de ce tick :* dans
`scripts/v10/gardes/vollstaendigkeit.mjs` — (a) énumérer et rendre ROUGE les
revendications fantômes au même titre que les orphelins (le garde tient déjà
les deux ensembles : `g.total` et `Object.keys(g.table)`) ; (b) à terme,
donner aux réserves une identité qui ne bouge pas avec les lignes (clef
`K-…` ou `n<NNN>` déjà présent dans la ligne) plutôt qu'un `l.<n>`.

## ③ Les deux orphelins réels, relus à la source (ce ne sont pas des artefacts)

**G6 · `n400` est un vrai défaut, pas une capture parasite de la regex.**
`docs/TEST-ULTIME/SZENARIEN.md` l.38135 : « 28.08 · défaut `n°400` nommé,
corrigé, banc rouge-avant puis vert » ; l.38194 : « ③ LE DÉFAUT `n°400`, ET
CE QU'IL N'EST PAS ». Il est **absent** de `ZUTEILUNG.defekte`. Trou de
répartition réel : `n400` (carte Montag fantôme du Wochenplan,
`legacy/App.jsx#setTitle` / `#toggleDay`) n'a pas de Revier.

**G7 · les cinq lignes 266..271 portent bien une `RESERVE`**, relues dans
`RETEST-QUEUE.md` : la carte fantôme R08 (`n°400`), le volet CLASSEMENT du
TEST 14 (R08), l'Einzel-QR du TEST 60 (R11), « le porteur supprimé et ses
positions » (R11 A10), et la divergence `RÜCKGABE-RADAR` (0) / `RÜCKGABEN
OFFEN` (1) du `n°419` (R11). Aucune n'est un faux positif du filtre.

## ④ Ce que les quatre gardes ne couvrent PAS : la nuit du 02–03.09

Les quatre gardes énumèrent le ledger A, le Wortlaut, les défauts `n<NNN>`
de `SZENARIEN.md` et les lignes `RESERVE`. **Aucun ne connaît la campagne
d'agents de cette nuit**, dont le registre parle en clefs `K-…`, jamais en
`n<NNN>` :

<!-- 03.09.2026 : ce tableau donnait « 85 fichiers écrits », « 97 fichiers
     présents » et s'arrêtait à la première vague. Remesuré ce tick sous
     `src/` : 100 fichiers `agenten-*.test.js`. Et il manquait toute la
     SECONDE vague (42 agents, un par banc), qui est celle qui a fait
     tomber les preuves de 98 à 11. -->

| fait de la nuit | chiffre | où il vit |
|---|---:|---|
| territoires mesurés | 32 | `AGENTEN-BILAN-2026-09-02.md` |
| agents de mesure (chasseurs + réfutateurs) | 144 | idem |
| défauts rapportés | 245 | idem |
| dont graves | 112 | idem |
| graves **CONFIRMÉS** par le réfutateur | 73 | registre `K-1452`..`K-1524` |
| graves réfutés | 39 | idem |
| moyens et bas, à juger par les ticks | 133 | idem |
| questions de RÈGLE posées à le propriétaire (1re vague) | 59 | dossier `K-1525`, **clos par `K-1542`** |
| agents de réparation (1re vague) | 45 | `AGENTEN-REPARATION-2026-09-02.md` |
| — preuves réparées / refusées / renvoyées | 194 / 37 / 32 | idem (les 37 refusées sont devenues des tests SAINS) |
| agents de réparation (2e vague, un par banc) | 42 | `AGENTEN-98-PREUVES-2026-09-03.md` |
| — preuves réparées / rendues SAINES / laissées debout | 146 / 39 / 13 | idem |
| questions de RÈGLE encore OUVERTES chez le propriétaire | **31** | idem + page publiée |
| clefs de campagne FERMÉES | **69 / 73** | `K-1452`..`K-1524` |
| clefs de campagne encore OUVERTES | **4** | `K-1462`, `K-1463`, `K-1468`, `K-1469` |
| fichiers `agenten-*.test.js` présents ce tick | **100** | comptés sous `src/` ce tick |

Les quatre clefs restées ouvertes, relues au registre ce tick :
`K-1462` et `K-1463` (R08 · la trace : fermer/rouvrir un mois de paie, et
`schuldEntscheiden` qui note un malus, n'atteignent pas le Verlauf de la
maison) ; `K-1468` et `K-1469` (R04 · la correction manuelle d'un compteur
d'Urlaub sans humain ni trace, et l'écran qui promet « Tage zurückgebucht »
avant de savoir).

**Conséquence pour la lecture de ce rapport :** le VERT de G1 et de G4 ne dit
rien de cette moisson. « Complétude VERTE » ne pourra jamais vouloir dire
« tout est revendiqué » tant qu'un cinquième garde n'énumérera pas les
défauts d'agents contre la table de répartition.

*Correctif durable, hors propriété de ce tick :* un `G8 · défauts d'agents`
dans `scripts/v10/gardes/vollstaendigkeit.mjs`, énumérant les clefs des deux
`FIX-ARBEITSLISTE*.json` contre une entrée `agenten` de `ZUTEILUNG.json`.

## ⑤ Comment se lit un bilan vitest sur ces tests — le piège du « expected fail »

Les tests d'agents s'écrivent en **`it.fails(...)`** : le test **PASSE tant
que le défaut existe**, et se **retourne en `it(...)`** le jour de la
réparation. La suite compte donc des « **expected fail** » qui **NE SONT PAS
DES ROUGES**. Quiconque juge la complétude sur un bilan vitest doit compter
les `failed`, jamais les lignes contenant « fail ».

<!-- 03.09.2026 : ce point annonçait « ~770 fichiers / 10 700 tests, 6 à 10
     minutes » et ne disait pas combien d'« expected fail » restaient. La
     vague des 42 agents a tout changé : compté sous `src/` ce tick,
     11 appels `it.fails(` pour 1061 `it(` dans les bancs d'agents. Un
     seuil taré sur « des centaines d'expected fail » lit aujourd'hui à
     côté. -->

**État mesuré ce tick, dans les sources :** **11** appels `it.fails(`
restants dans toute la suite (tous dans des bancs `agenten-*`), pour
**1061** `it(` dans ces mêmes bancs. C'étaient **98** avant la vague du
03.09 et **469** le 02.09 : la courbe descend, elle ne monte pas.

Ordres de grandeur de la suite complète, à ne pas tarer plus court :
**772 fichiers de test**, **10 789 tests verts**, **11 « expected fail »**.
Durée : **2 à 3 minutes machine libre, 6 à 10 minutes sous charge**. Un
timeout réglé pour une suite de 2 minutes coupe la mesure au milieu dès que
la machine travaille, et rend un faux ROUGE.

## ⑥ Faits de la maison auxquels ce rapport doit rester aligné

Notés pour que la prochaine lecture de complétude ne reparte pas d'un état
disparu — aucun n'est mesuré par les quatre gardes :

<!-- 03.09.2026 : la liste s'arrêtait aux décisions du 02.09 (Q22, Q25,
     Q27, Q06/Q41) et annonçait « garde des migrations à 53 ». La nuit du
     02→03 a câblé une douzaine de règles de plus et posé une 54e
     migration EN PRODUCTION. Sans elles, une sonde accuse un écran qui
     obéit déjà. L'ancien état reste lisible, il est daté. -->

- **Q06 / Q41** : un profil inconnu ouvre « konto » avec `KEIN_PROFIL_TEXT`,
  jamais le menu master — et **depuis le 03.09 la cloche ne lui ouvre RIEN**
  non plus : `roles.js#startAnsicht` et `notifications/logic.js` ne replient
  plus sur `DISPO_ALLOW.master` (vérifié à la source ce tick,
  `src/lib/roles.js:315-319`).
- **Q21** (03.09) : les heures du PLAN ne comptent plus comme réel —
  `abschlussDatenJeSchicht(liste, statusVon, istZeiten)` prend un **3e
  argument** (`src/modules/durchfuehrung/abschluss.js:222`).
- **Q49** (03.09) : le total du fichier **DATEV** vaut désormais
  l'**AUSZAHLUNG**, plus le Brutto — le fichier porte les lignes **2000**
  (Abzüge, négative) et **2001** (Rundung, `src/modules/lohn/logic.js:768`).
  L'étalon du n°230 « la somme des Lohnarten égale le Brutto » est donc
  PÉRIMÉ dès qu'il y a une retenue.
- **Ligne 1000 muette** (03.09) : « `1000;Grundlohn;0.00;0.00` » ne s'écrit
  plus quand le mois n'a ni Einsatz, ni heure, ni euro
  (`src/modules/lohn/logic.js:727`).
- **TÜV** : un TÜV **déjà expiré** ne lève plus que le **plancher 7** ; le
  TÜV expiré se SIGNALE (Q27 : les `<select>` de Kfz-Kosten / Versicherung /
  Ereignisse portent « — ⚠ TÜV abgelaufen ») et ne refuse jamais.
- **Adresses** (03.09) : un nom de chantier n'est **jamais** une adresse —
  `src/lib/baustellen-adresse.js` rend `""`, et `""` est une information que
  les calculs en aval savent traiter. Aucun repli à rétablir.
- **Dates** (03.09) : `revDate` / `isoDay` / `dayDate` / `monthKey` /
  `monthLabel` / `weekTagFor` refusent une date illisible et rendent `null`
  ou `""` — plus jamais `NaN` ni « Invalid Date » (`src/lib/dates.js`).
- **Traces** (03.09) : `todoLoeschen` refuse une cible absente ;
  `markGelesen` ne redate plus une lecture déjà posée
  (`src/modules/notifications/repository.js:357-373`).
- **Six langues** (03.09) : l'écran de connexion parle les SIX langues — les
  16 phrases sont traduites, les **deux listes de dette sont VIDES** et leur
  plafond est à **zéro**.
- **Garde n337** : elle tolère **17 valeurs turques sans signes** (« Tekrar
  dene », `src/i18n.auto.js`).
- **Stundenlöhne** (03.09) : un Stundenlohn orphelin se retire à la main
  depuis l'écran Stundenlöhne, sous mot à taper.
- **K-1417** : la barre des mois porte TOUJOURS le mois courant ; une sonde
  choisit son mois **avant** de lire, par l'outil partagé
  `scripts/v10/schirm/lohn-monat-suchen.mjs` (`monatMitZeileSuchen`,
  `monatSuchenNachLabel`). Aucune sonde ne compare le mois courant à une
  date en dur — banc `v10.keine-sonde-friert-ein-datum-ein`.
- **Q22** : la loi du pouce se mesure sur le **label qui active**.
- **Q25** : « + Mitarbeiter » ne pré-choisit plus 100 SI ; la carte affiche
  « (offen) ».
- **Garde n158 élargie** : les écritures sans `Verlauf` sont couvertes sur
  **TOUS** les repositories, avec une liste `BEKANNT`.
- **Porte** : la garde d'arbre empreinte `HEAD`.
- **Migrations : 54**, garde **VERTE** (mesure du 03.09 02:05,
  `MIGRATIONS-WACHE-LETZTER-LAUF.json` : dépôt 54, base 54, empreinte
  `6e27776a48da…`, 552 grants, 74 RLS, 128 policies). La 54e est
  `20260903031700_rolle_aus_drole_drei_profile.sql`, **APPLIQUÉE en
  production le 03.09 à 04h** : elle rend à `public.rolle_aus_drole` les
  trois profils perdus (`unterkunft`, `fahrgemeinschaft`, `projektmanager`),
  qui obtiennent enfin leur claim `user_role`. Les deux du 02.09 restent :
  `20260902180000` (droit d'écrire `state:verwaltung`) et `20260902190000`
  (l'Einsatzleitung lit la paie).
  **ATTENTION** : ces trois profils ont un rôle et **ZÉRO permission**
  (`role_permissions` ne les connaît pas), donc `authorize()` leur rend
  encore faux. C'est la **question Q13 posée à le propriétaire, pas un défaut à
  mesurer**.
- **K-0997** : un profil Chrome se donne TOUJOURS en chemin **ABSOLU** sous
  `~/JosanV10/couloirs` — les chemins relatifs ont fabriqué `R08/` et
  `UserswilfrJosanV10profil/` à la racine.
- **K-0087** : un fichier de `proben/` ne contient qu'une sonde
  `*.schirm.mjs`.

## ⑥bis Les 31 règles OUVERTES : à nommer, jamais à mesurer en rouge

<!-- 03.09.2026 : section NEUVE. Les 59 questions de la première vague sont
     closes (K-1542) ; la seconde en a posé 31 NOUVELLES, qui ne le sont
     pas. Sans cette section, la prochaine lecture de complétude compte en
     défauts des points sur lesquels le propriétaire n'a pas encore parlé. -->

**Les trente et une règles sont tranchées et posées** (03.09, matin).
le propriétaire a répondu en bloc : « toutes ont comme réponse ta recommandation ».
Quinze agents d'implémentation les ont posées le matin même, avec leurs bancs,
et les migrations 20260903090000 (Q13), 20260903091000 (Q15) et
20260903092000 (renvoi 26) sont appliquées en production — garde à 57.
Le détail, question par question, vit dans
`docs/AUTOPILOT/V10/ENTSCHEIDUNGEN-31-2026-09-03.md`. Un instrument mesure
donc désormais la règle NOUVELLE : les droits serveur des trois profils, la
paie à deux étages (les taux nominatifs restent aux trois rôles d'hier, les
euros du suivi vont à l'Einsatzleitung), la photo de clôture sur le brut exact
(Q49), les blocs de la Wochenbilanz par métier, la relecture des droits à
chaque changement d'écran, la cloche qui vise un compte, les jours de janvier
repris au passage d'année, et le carburant rangé jour par jour.

## ⑦ Ce qui n'est PAS jugeable depuis ce tick

- Le tableau ci-dessus est un **compte de documents**, jamais une preuve
  d'écran : aucune ligne ne dit qu'un défaut réparti est réellement réparé.
  Il faut un navigateur, interdit à ce tick.
- Les **9 revendications fantômes** du point ② : savoir laquelle visait
  quelle réserve avant le décalage demande de relire l'historique de
  `RETEST-QUEUE.md` — donc `git`, interdit à ce tick.
- Que les 45 puis 42 agents de réparation aient bien retourné leurs
  `it.fails` en `it` se lit ici **par le compte des sources** (11 restants),
  jamais par un verdict d'exécution : lancer la suite complète est hors du
  budget de ce tick.
- Lesquelles des **11** preuves encore debout sont un défaut ouvert et
  lesquelles attendent une décision de le propriétaire ne se lit pas depuis le seul
  texte des bancs.
