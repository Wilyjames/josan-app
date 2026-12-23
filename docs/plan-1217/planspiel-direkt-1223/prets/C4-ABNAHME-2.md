# C4-ABNAHME-2 · ligne 45 · Accord ≠ faisabilité, en direct

**BON POUR H95 (ligne 45), avec 3 défauts à corriger (M1, M2, B1), dont aucun ne se voit avec les données d'aujourd'hui.** Page du bus @ 01a38c9b73a (V2 · 23.12.2026 03:15 · 7d16a461), 1440 et 390, même résultat que sur bc5016af4db (03:06) · épreuves : c4/direkt-abnahme2-1223 @ 872c1181c93

**« In der App übernehmen » : ACCORD pour allumer la clé**, avec l'app c2/direkt-uebernehmen-1223 @ a8be26b1a3d **et** une page qui contient `in-app.js` @ 0fa7cde66f0 (section 2). La page de h95 ne l'a pas : pas d'allumage sur h95 seul.

**h95 montée (6644c4b4d23, programme ps-20c5b6b5) : s'ouvre, plein écran, retour, refus des autres comptes : juste.** Elle porte M1, M2 et B1 (section 0) ; F1 était un faux constat.

**Pour h96, visite et lit : BON.** B2 (`bew`, c4/direkt-k8-1223 @ 90ccb8919d6) + `prets/K8-h95.patch` du bus @ bbc0a27a7ef : `h95-probe` 48/48, `besuch-live` 7/7 à 1440 et à 390. **Les deux vont ensemble** (section « B2 »).

**Correctif de K8 (`prets/K8-h95.patch`, version bbc0a27a7ef) : ACCEPTÉ, à poser.** M1, M2, B1 et le vrai trou F1 corrigés, vus à 1440 et 390 (section « Correctif de K8 »).

**h96c, AVANT LA POSE (reprise/c2-h96-tete-1223 @ c8df5beecde, page `direkt-22531445.js`) : BON pour la ligne 45, aucun rouge. B3 est corrigé** (section « h96c »).

**h96b EN PRODUCTION (95cbba9b7a7, page `direkt-09208a24.js`) : aucune régression par rapport à h96.** Seul rouge : B3, connu, attendu dans h96c (section « h96b en production »).

**h96 EN PRODUCTION (a1829afc77b, page `direkt-8e566891.js`) : BON pour la ligne 45, aucun départ ouvert à tort. Un texte faux en ligne, B3, gravité faible**, sur base inventée et avec les clés de la production (section « h96 en production »).

**DERNIER CONTRÔLE AVANT LA POSE DE h96 : BON pour la ligne 45**, avec la page `direkt-8e566891.js` (tête commune c4/h96-tete-plus-1223 @ 326f3049fcc, et COORD2 @ a1829afc77b). **Ne pas poser la page de c290031bea7** (`direkt-a73887fe.js`) : elle date d'avant le correctif du lit (section « Dernier contrôle »).

**Les quatre correctifs ensemble : BON.** Le reste du lit est posé par COORD2 (79c44f35715, `prets/K8-h96.patch`) ; `prets/ABNAHME2-bett-seite.patch` n'est plus à poser.

**h95c en service (95445a3baf6, programme ps-f4cacc33), et h95b avant elle (d34c380c434) : M1, M2 et B1 y sont corrigés**, 44 contrôles sur 44 qui la concernent.

FINI pour la ligne 45, sauf la section « Non fait ».

## 0. La page de 02:50 (h95)

`h95-probe.mjs` : 32 verts sur 42 (21 cas, deux tailles, clics et doigts réels). Les 10 rouges sont les 4 défauts plus bas. Rejoué aussi : `test-11-machbar` de COORD2 **129/129** aux deux tailles.

**Vu et juste :**
- Accord reçu, mais lit manquant, trajet non lu ou distance inconnue : « Abfahrt gesperrt » avec la raison, 0 Std. gesichert ; ni le bouton ni l'action directe ne passent. La carte, la fenêtre et le panneau disent la même chose.
- Tout est réuni : le départ s'ouvre.
- « Geklärt (Probe) » : le point reste affiché en violet « erfüllt (Probe) », avec « Annahme lösen ». Un point impossible n'a pas ce bouton et garde le départ fermé. Ce sont mes défauts 1 à 4 de la page de K8 : corrigés.
- Véhicule ou personne qui tombe après l'accord : départ refermé. Après le départ : pas d'arrivée.
- Visite : sans trajet confirmé (échec, 16 Std. perdues), réussie, en retard, solution de rechange, et solution de rechange sans trajet : carte, compteur et texte vont ensemble.

**Défauts qui trompent dès que la donnée existe :**
| | Ce qu'on voit | Attendu |
|---|---|---|
| **M1** | Material **non lu** : la page dit en vert « Material erfüllt · Für diese Schichten ist kein Material eingetragen » et laisse partir. Le moteur rend `null` seulement quand il n'a pas lu. | `md == null` → « offen », « nicht gelesen » |
| **M2** | Un article manque sur **un autre chantier** : ce départ se ferme avec « Material für diese Schichten: blockiert ». C'est faux. Vu avec le vrai moteur ; la ligne lit l'état de toute la semaine. | l'état des Schichten du chemin seulement |
| ~~F1~~ (**retiré, constat faux**, voir « Correctif de K8 ») | Véhicule de l'équipe **in Werkstatt ou stillgelegt** : la ligne reste verte, « Fahrzeug bleibt beim Team », et le mot n'est nulle part. Une fois le reste « geklärt », il part. Le moteur répond déjà `sicher: true`. | Werkstatt : le dire, sans interdire (décision du 02.09.) ; stillgelegt : fermer |
| **B1** | Visite, durée réglée à la main à 3 Std. ou plus : le lit est « offen », mais la personne part et les heures comptent. | le lit nécessaire et ouvert ferme aussi la visite |

Pourquoi « bon » quand même : dans le muster, le Material est lu et en ordre, aucun trajet à venir n'a de véhicule in Werkstatt ou stillgelegt, et B1 demande 18 clics sur « +10 ». **M1 passe en premier** : un profil ou une panne qui ne lit pas le Material suffit pour l'atteindre en direct.

**Moins grave :** quand tout n'est qu'hypothèse, « 16 Std. gesichert » reste vert sans « (Probe) », et le panneau dit « Probe mit 1 Annahme ».

**À ne pas oublier pour la pose :** sans la nouvelle forme de `bew`, la visite **disparaît sans un mot** (`BEZUG.da` faux). Le `muster/` du bus a encore l'ancienne. Le montage signale aussi que `zusatz-vorab.json` est plus ancien que le calculateur.

**Limites :** mes essais de la visite utilisent des champs `bew` inventés (table des retards, Halte). `test-12-bezug` donne 73/76 avec eux : les 3 rouges demandent les chiffres du vrai moteur, donc non jugés. La distance inconnue est simulée, aucune donnée du muster ne l'a. Non fait : les vraies données, l'app montée. `abfahrt.mjs`, `geklaert-probe` et `blockiert-probe` valaient pour l'ancienne page ; `h95-probe.mjs` les remplace.

### h95 telle qu'elle est servie
Build de 6644c4b4d23, ses en-têtes de sécurité, base inventée, données du muster. `essai.mjs` de COORD2 rejoué avec 9 contrôles à moi, au téléphone : **36/36**.
- Leitung, 1440 et 390 : le bouton ouvre la page, rien ne dépasse à 390, plein écran, « ‹ JOSAN » et « zurück » du téléphone ramènent à l'app, toujours connectée.
- Einsatzleiter (1440 et 390), Lohn, LN-Management et Projektmanager (390), adresse tapée à la main : « nicht freigegeben », rien ne reste dans l'onglet. Bouton absent : vu pour l'Einsatzleiter seulement. Administrator : pas de compte dans le banc, non fait.
- `h95-probe.mjs` sur ce programme : 32/42, les mêmes 4 défauts que sur la page du bus.
- Pas essayé : les vraies données, un vrai iPhone (plein écran simulé dans Chromium).

### La visite avec le vrai Bauer `bew`
App montée, base inventée : c4/direkt-naht-1223 @ 487c05cbb8b réunie avec c4/direkt-reunion-1223 @ 4606079435b (contient f50c3b08ba9), page du bus de 03:36. `besuch-live.mjs` @ 6d60f936a93 : la personne qui remplace reçoit une Tankanfrage de 40, 160 puis 700 km, et la ville la relit seule. 1440 et 390 : **5/7 chacun**, le rouge est B2.

| Demandé | Vu |
|---|---|
| le départ suit le verdict de l'app | oui : fermé avec ses raisons (Team, Fahrt), 0 heure gagnée |
| arrivée après la fin de la Schicht (700 km, 840 Min.) | fermé : « Die Fahrt dauert länger als die Schicht » |
| durée = km à 50 km/h, sans la marge | oui : 40 km 48 Min., 160 km 192 Min. |
| arrivée = départ + trajet, dite « geschätzt » | oui, sur la page seule : `abfahrt.mjs` de K8 16/16, `abfahrt-uebernahme.mjs` 11/11. **Pas vu avec le vrai Bauer** : dans la base inventée, le verdict reste fermé (Nachweis, Verfügbarkeit) |
| un lit demandé dès 150 km | **non** |

- **B1, plus grave qu'avant** : verdict ouvert et trajet de 160 km : la page écrit le lit « offen » et la personne part quand même. Il ne faut plus aucun réglage à la main.
- **B2 (Bauer `bew`)** : à 160 et à 700 km, la visite dit « Bett: zu prüfen (Entfernung und Dauer unbekannt). Rechenkern: kein Bett nötig. » La distance est pourtant lue, et les deux phrases se contredisent. `bew.js` appelle `kandidatPruefen` avec `entfernung: null`, écrit en dur. Attendu : lui donner les km et les minutes de `abfahrt.fahrt`, et fermer le départ si un lit est nécessaire et manque.

`h95-probe.mjs` sur cette page : 32/44, soit M1, M2, F1 et B1, pas encore corrigés.

### Correctif de K8, posé sur une copie du bus @ a2b7784f561 (V2 · 03:57 · d2ec65ec)
**Mon constat F1 était faux, je le retire.** Mon épreuve mettait un véhicule en atelier, puis lisait un chemin où le moteur en avait déjà pris un autre. Ce défaut n'existe donc pas dans h95. Le vrai trou, trouvé par K8 : un véhicule qui tombe **après** l'accord, avec de nouvelles données. J'ai repris ses cas (@ 123228fbd46).

| Épreuve, 1440 et 390 | Avant | Après |
|---|---|---|
| `h95-probe.mjs`, cas F1 | 4/8 | 8/8 |
| `h95-probe.mjs`, tout | non rejoué en entier | **46/48** |
| `test-11-machbar` | | 129/129 |
| `abfahrt` et `abfahrt-uebernahme` | | 16/16 et 11/11 |

- Les 2 rouges : verdict ouvert, trajet de 160 km, pas de lit. La page croit le verdict de l'app sur le lit (`!app` dans `bettZu`), et ce verdict ne connaît pas encore la distance. Ils doivent passer au vert avec **B2** ; sans B2, B1 reste ouvert pour ce cas.
- **App montée** (c4/direkt-h96-essai-1223 @ b4ef4e81d69, page corrigée, `neue-daten-live.mjs`, 1440 et 390 : 6/6) : un chemin est accepté, son véhicule est ensuite stillgelegt. En 17 à 18 s la page dit « Neue Daten sind da ». Tant qu'on ne clique pas, la Probe garde l'ancien état. Au clic, elle prévient, défait le chemin, l'écrit au Protokoll, et aucun des 13 nouveaux chemins ne prend ce véhicule. La question laissée ouverte par K8 est donc réglée.
- Non fait : `kern/vorab.mjs` recalculé, les vraies données.

### B2 : le lit jugé sur le trajet lu (dernier passage)
App montée : c4/direkt-k8-1223 @ 90ccb8919d6 (= h96-essai b4ef4e81d69 + B2). Page : bus @ bbc0a27a7ef + `K8-h95.patch` (V2 · 04:15 · cadf08a1). Épreuves : c4/direkt-abnahme2-1223 @ 0ff1c88ab36 (la version commune avec K8). Base inventée.

| Épreuve | 1440 | 390 |
|---|---|---|
| `besuch-live` (app montée, vrai `bew`) | 7/7 (avant 5/7) | 7/7 (avant 5/7) |
| `neue-daten-live` (app montée) | 6/6 | 6/6 |
| `h95-probe` (page seule) | 48/48 en tout (avant 46/48) | |
| `test-11-machbar` | 129/129 | 129/129 |
| `abfahrt`, `abfahrt-uebernahme` | 16/16 et 11/11 en tout | |

- Trajet non lu : « nicht geprüft: Entfernung nicht gelesen », fermé. À 160 km : « nötig und nicht vergeben: 192 min ≥ 180 min », fermé. Plus de phrase « kein Bett nötig » à côté.
- Relu dans le code : si les logements entiers ne sont pas lus, le départ reste fermé (« Bett nicht gelesen »). `bew.test.js` 17/17.
- **Question de règle, pour le Chef** : la règle de l'Unterkunft demande aussi deux jours de suite. K8 ne la suit pas ici : après 3 heures de route, la personne dort sur place même pour un seul jour. C'est le choix prudent, et la page fait déjà pareil.
- **Pas vu dans l'app montée** : un départ ouvert avec le vrai Bauer, un lit déjà attribué. La base inventée reste fermée pour une autre raison (Nachweis, Verfügbarkeit). Ces deux cas ne sont vus qu'en test (`bew.test.js`). Le verdict ouvert, lui, est vu sur la page seule.

### Les quatre ensemble (K8, ABNAHME3, K9, M3)
COORD2 les a déjà posés à la main (2cd18d6d685, puis 374ed7e8c00) : les patchs ne s'appliquent donc plus sur la tête du bus. J'ai comparé sa page avec les quatre patchs posés sur f9e61230ae8.
- **Un seul reste : `bezug.js`.** COORD2 a pris la version afa0bd5d03b de K8, pas celle de bbc0a27a7ef. La page croit donc encore le verdict de l'app sur le lit, et n'utilise pas `bett.vergeben`. `h95-probe` : 46/48.
- **Gravité : faible si `bew` @ 90ccb8919d6 est là**, car ce Bauer ferme lui-même ce départ. Avec un Bauer plus ancien, l'équipe part sans lit. La branche reprise/c2-h96-direkt-1223 @ 3ed3b0b17dc a B2, et cette page-là (`direkt-9af83755.js`).
- **Remède** : `git apply docs/plan-1217/planspiel-direkt-1223/prets/ABNAHME2-bett-seite.patch` (le code de K8, rien d'autre), puis rebâtir la page.

Résultats de la page du bus @ 0691d8fe4b9 + ce reste, `vorab.mjs` recalculé (V2 · 04:52 · ef740a47), données inventées. Épreuves @ 1a30513efbd.

| Épreuve | 1440 et 390 |
|---|---|
| `h95-probe` | 48/48 |
| `abfahrt`, `abfahrt-uebernahme` | 16/16, 11/11 |
| `besuch-live`, app montée (h96-essai @ c39c79d8ea4) | 7/7 et 7/7 |
| `neue-daten-live`, app montée | 6/6 et 6/6 |

**Tête du bus @ 379da2ef0bf (`kern.js` avec la nouvelle règle des véhicules) + ce reste** (V2 · 05:27 · b8eedb60), 1440 et 390, page seule : `h95-probe` 48/48, `test-11` 129/129 deux fois, `abfahrt` 16/16, `abfahrt-uebernahme` 11/11. Pas rejouée dans l'app montée.

Jouées avant ces deux changements, sur f292860f022 + ce reste + M3 (V2 · 04:33 · 57399715), **pas rejouées** depuis, sauf `test-11` :

| Épreuve | 1440 et 390 |
|---|---|
| `test-11-machbar` | 129/129 et 129/129 |
| `test-12-bezug` | 73/76 et 73/76 : les 3 mêmes manques qu'avant, dus aux données inventées |
| `pruefen.mjs`, parties 1 à 5 | 0 erreur, 0 constat |
| `pruefen-direkt` | 223/223 |
| `pruefen-dokumente` ; `pruefen-ablauf` (un parcours sur six) | vert |
| `pruefen-gesten` | **non jugé** : il faut `d3.gesten`, absent des données inventées |

h95b (d34c380c434) et h95c (95445a3baf6), programmes tels que servis, données inventées : 44/48 chacune. Les 4 autres contrôles ne la concernent pas : ils donnent de nouvelles données à une page ouverte, ce que h95 ne sait pas faire.

**`vorab.mjs`** : dans h96, rien à recalculer, le Bauer `vorab` rend un état vide et la page le calcule elle-même à chaque lecture. Dans `muster/`, l'état préparé est plus vieux que le Rechner (`bauen.py` le dit : « ACHTUNG ») ; mes épreuves l'ont recalculé. Pour h95, il est dans les données réelles, que je ne lis pas : COORD2 doit le recalculer avant de les poser, et `bauen.py` ne doit plus dire « ACHTUNG ».

### Dernier contrôle avant la pose (h96)
Données et base inventées, clés `planspiel:fassung_direkt_1223` et `planspiel:fassung_1223` allumées, 1440 et 390. Les pages jugées seules sont rebâties depuis le bus ; leur code est identique au code servi, à l'heure et à l'empreinte près.

| Page | `h95-probe` | `test-11` | `abfahrt`, `uebernahme` | App montée : `besuch-live`, `neue-daten-live` |
|---|---|---|---|---|
| c290031bea7, `direkt-a73887fe` | **46/48** (lit) | 129/129 | 16/16, 11/11 | 7/7 et 6/6 (tête 0e2d2991920) : le Bauer ferme lui-même |
| **`direkt-8e566891`** (bus 493ddd14b15) | **48/48** | 129/129 | 16/16, 11/11 | **7/7 et 6/6**, sur a1829afc77b et sur 326f3049fcc |

`direkt-8e566891` : `pruefen.mjs` parties 1 à 5, 0 erreur et 0 constat à 1440 et 390 ; `pruefen-direkt` 223/223.

Pas fait : les vraies données, un vrai téléphone, un départ ouvert ou un lit attribué avec le vrai Bauer dans l'app montée.

### h96 en production (a1829afc77b)
Base inventée, jamais la vraie. 1440 et 390. Épreuves @ 5ce63867710.
- App montée, `besuch-live` 7/7 et `neue-daten-live` 6/6, avec deux cartes de clés : (1) `CLES-CONTROLE-H94.tsv`, plus `planspiel:fassung_1223` et les 4 clés neuves de `PROD-SHA`, sans `concept:v2_lesejournal_1222` ; (2) la même, plus 13 clés `_1222` que cette carte ne contient pas. Dans les deux, `fassung_geste`, `fassung_einstellen` et `wenn_geld_frisch` sont éteintes.
- Pourquoi deux cartes : aucune liste écrite sur le bus ne donne les 61 clés une à une. Le résultat est le même avec les deux.
- Page seule, rebâtie depuis 493ddd14b15, même code que la page servie : `h95-probe` 48/48, `abfahrt` 16/16, `abfahrt-uebernahme` 11/11, `test-11` 129/129 (joué juste avant la pose).
- Pas fait : l'adresse réelle, les vraies données, un vrai téléphone. Départ ouvert et lit attribué : faits, section suivante.

### Départ ouvert et lit attribué, vrai Bauer, app montée (a1829afc77b)
`offen-live.mjs` @ 1ae117c9d6b, monde inventé de K8 (`welt-voll.mjs`), clés de la carte (1) ci-dessus : **12/13 à 1440 et 12/13 à 390**.
- **Vu, juste** : tout est là → l'app ouvre le départ, lit « vergeben », accord 05:48 + 192 min = arrivée 09:00 ; avant l'accord rien ne part ; les heures ne comptent qu'à l'arrivée, sans les 3 heures perdues (10 h sur 15).
- **Vu, juste** : lit retiré dans l'app → fermé en 11 s, le moteur propose alors une autre personne ; lit rendu → rouvert en 11 à 13 s ; séjour fini avant la nuit → fermé.
- **Vu, juste** : trajet réglé à la main au-dessus de 3 h → la personne qui a son lit part, l'autre non.
- **ROUGE, B3 (`seite/bezug.js`, `bettWort` ligne 113 et `fahrtApp` ligne 41)** : si on choisit « Weg A sagt ab, Weg B sagt zu », la page montre pour la **deuxième** personne le trajet et le lit de la **première**. Texte vu : « Fahrzeit: geschätzt aus 160 km, 192 Min. … » et « Bett: nach der Regel der App nötig, vergeben (192 min ≥ 180 min …). Rechenkern: freies Bett im Haus, noch zu belegen. » La phrase se contredit.
  - Gravité faible : le départ reste fermé, et le haut de la page dit juste (« Abfahrt machbar? nein »). Visible seulement si le trajet de la première personne est lu et qu'on choisit cette réponse.
  - Remède proposé : pour `L.b`, ne pas prendre `D.bett` ni `URT.fahrt`, qui jugent le premier chemin ; lire `KA[1]` (`D.kandidaten`), sinon écrire « nicht gelesen ».

### h96b en production (95cbba9b7a7)
App construite du sha, base inventée, 1440 et 390, épreuves @ b8766995a32. Clés : `CLES-PROD-1223-H96.tsv` plus les clés « ein » (voir plus bas).

| Épreuve | h96b |
|---|---|
| `h95-probe` | 48/48 |
| `test-11`, `abfahrt`, `abfahrt-uebernahme` | 129/129, 16/16, 11/11 |
| `pruefen.mjs`, parties 1 à 5 | 0 erreur, 0 constat |
| `offen-live`, app montée | 12/13 à chaque taille (B3), comme h96 |
| `besuch-live`, app montée | 7/7 à chaque taille |
| `neue-daten-live`, app montée (clés sans « ein ») | 6/6 à chaque taille |

La page des quatre premières lignes est rebâtie depuis e1377974dc5 : même code que la page servie.

- **Mieux qu'avant, première ouverture (un passage, 1440)** : ville à 7,4 s au lieu de 23,3 ; Bezugsminute à 19,3 s au lieu de 23,3. Deuxième ouverture : 0,8 s au lieu de 2.
- **Entre les deux**, la ville est là sans la Bezugsminute, et dit « Der Rest wird gelesen ». Essayé à 1440 et 390 : pendant ce temps la page ne propose aucun cas, donc aucun départ ne peut s'ouvrir à tort. Un banc qui lit la visite dès que la ville est là la croit absente : attendre `ZUSATZ.bew`.
- **Pour COORD2 : `CLES-PROD-1223-H96.tsv` n'est peut-être pas complète.** Elle ne contient aucune clé de valeur « ein » ; la carte de h94 en a 384 (droits, règles SQL). À vérifier : filtre de l'export, ou clés vraiment absentes ? `offen-live` à 1440 donne le même résultat avec et sans elles.
- `besuch-live` a d'abord donné 5/7 : passé 05:40, le Bauer prend la Schicht du lendemain, avec trois remplaçants, dont un seul a un trajet lu. La page dit alors « zu prüfen », ce qui est juste. L'épreuve se joue maintenant à 04:40.
- Pas fait : l'adresse réelle, les vraies données, un vrai téléphone.

### h96c, avant la pose (c8df5beecde)
App construite du sha, base inventée, clés = `CLES-PROD-1223-H96.tsv` complète (2 337 lignes, dd91a643da7), 1440 et 390, épreuves @ b8766995a32.

| Épreuve | h96c |
|---|---|
| `offen-live`, app montée | **13/13 à chaque taille** (h96b : 12/13) |
| `besuch-live`, `neue-daten-live`, app montée | 7/7 et 6/6 à chaque taille |
| `h95-probe` | 48/48 |
| `test-11`, `abfahrt`, `abfahrt-uebernahme` | 129/129, 16/16, 11/11 |
| `pruefen.mjs`, parties 1 à 5 | 0 erreur, 0 constat |

- **B3 corrigé** : pour la deuxième personne, la page dit « Die Fahrzeit ist nicht gelesen » et « Bett: nicht gelesen. Rechenkern: freies Bett im Haus, noch zu belegen. » Le départ reste fermé.
- Les trois dernières lignes sont jouées sur la page rebâtie depuis dd91a643da7 : même code que la page de c8df5beecde.
- Pas fait : l'adresse réelle, les vraies données, un vrai téléphone.

## 1. ANCIENNE page (avant 02:50), remplacée par la section 0 · Départ fermé (K8, dbcd78f7dd9 et 4b3ff9ec457) : la fermeture est juste, « Geklärt » ne l'est pas

Page V2 · 23.12.2026 02:33 · 61f403e2, `muster` anonyme, 1440 et 390 : `abfahrt.mjs` **10/10**, `abfahrt-uebernahme.mjs` **8/8** (avant : 2/10 et 2/8). Lit, véhicule, trajet : « Abfahrt gesperrt » avec la raison, personne ne bouge, aucune heure ne revient ; tout est réuni : le départ s'ouvre.
Rejoué sur V2 · 23.12.2026 02:37 · e52998ea : toujours 10/10 et 8/8.

**Ce que ces épreuves ne voyaient pas (`geklaert-probe.mjs`, 1440 et 390 : 0/4), pour K8 :**
1. Après « Geklärt (Probe) », **le point disparaît de la fenêtre**. Le lit manquant n'est plus écrit que dans le Protokoll.
2. La fenêtre dit alors en vert **« 16 Std. sicher (zugesagt und geklärt) »** et « Zugesagt in der Probe », sans dire que cela repose sur une hypothèse.
3. « Direkt vor dem Ja geprüft : … Unterkunft » reste vert, même quand l'Unterkunft est ouverte : « geprüft » se lit comme « en ordre ».

Attendu : le point reste affiché, « Unterkunft: als geklärt angenommen (Probe) » avec sa raison et un moyen de revenir en arrière ; les heures s'appellent par exemple « sicher, wenn die Annahmen stimmen (Probe) ».
La version finale de K8 (durée de trajet estimée, défaut de projet) sera rejouée avec les trois épreuves.

**« Geklärt » sur du bloqué (`blockiert-probe.mjs`, 1440 et 390 : 0/6)**, essayé cette fois : véhicule au TÜV expiré, Material bloqué, Unterkunft bloquée. Un seul clic ouvre le départ. (Aucun chemin du muster n'est bloqué : c'est l'épreuve qui bloque, après la Zusage.) Attendu : « Geklärt » lève un point « noch zu bestätigen », jamais un point bloqué.
4. Unterkunft bloquée : la raison affichée est « Kein Bett nötig. », le contraire de ce qui ferme.
5. **« Material für diese Schichten » n'est pas pour ces Schichten.** `pruefliste` lit `x.bed`, qui est l'état le plus grave de toute la semaine (`simkern/wirkung.js`, `bedingungenBauen`). Depuis la correction, un Material ou une Unterkunft rouge sur un autre chantier fermerait donc tous les départs. Lu dans le code, pas encore vu dans des données.
6. « Fahrzeug und Plätze : Kein Fahrzeug wechselt » est vert même quand aucun véhicule n'est connu pour la Schicht : 81 Schichten sur 90 dans le muster.
**Reste : l'app montée en direct**, qui n'existe pas encore.

## 2. « In der App übernehmen » (C2-UEBERNEHMEN, c2/direkt-uebernehmen-1223 @ 5e018182ca1)

**Rejoué après correction, a8be26b1a3d, app montée, base inventée : les 7 défauts sont corrigés.**
- Geschäftsführung : **15/15 à 1440 et 15/15 à 390** (14 en série, D4 seul : « Gesendet an 2 von 2 », 2 messages au serveur).
- Einsatzleitung, 390 : 4/6. Les deux rouges (TÜV, Werkstatt) ne sont pas des défauts : ce profil n'a pas le droit « Fuhrpark », la feuille le dit et « Plan senden » attend.
- Ce que la page dit à l'app (`botschaft-probe.mjs`, corrigée @ 40d3cc8c0d2) : lit 3/3, distance inconnue 21/21, véhicule non confirmé 20/20. Début retardé : aucun cas dans le muster, non fait.
- Pas essayé : la vraie page dans le vrai cadre (le message a sa forme, il part d'une page vide), les vraies données.

Le texte qui suit décrit l'état d'avant (5e018182ca1).

Essayé dans l'app montée, base inventée, clés de CLES-CONTROLE-H94 plus `planspiel:fassung_geste_1223`, 1440 et 390 ; chaque résultat relu au serveur. Le message a la forme de `in-app.js`, envoyé depuis une page vide dans un vrai cadre `/planspiel-fassung/`. Ce que la vraie page met dans son message est mesuré à part (50 chemins du muster).

**L'app refuse-t-elle ce qu'elle doit refuser ? Oui pour le plan, les droits et le TÜV. La liste dit-elle avant le Ja ce qui n'est pas faisable ? Non pour le lit, le trajet et le véhicule en atelier.**

| Cas | Résultat | |
|---|---|---|
| Collègue change la case entre la liste et le Ja | rien n'est écrit, « In dieser Schicht steht jetzt … », nouveau Ja demandé | juste |
| Droit retiré entre la liste et le Ja (Einsatzleitung) | rien n'est écrit, « Dein Recht: nicht mehr erlaubt » | juste |
| Double clic sur Ja | une seule écriture, une seule Aufgabe | juste |
| Deuxième message, liste déjà ouverte | refusé, avec la raison | juste |
| Rückgängig après le changement d'un collègue | refusé, la case du collègue reste | juste |
| Personne en Urlaub (1440 seulement) | bloqué avant le Ja, le plan attend | juste |
| TÜV expiré (1440 seulement) | véhicule bloqué avant le Ja, **mais la personne est placée et le plan part** | défaut 3 |
| Véhicule en atelier | « bereit », attribué, **aucun mot** | défaut 2 |
| Lit manquant | « bereit », plan envoyé, « ganz » | défaut 1 |
| Trajet inconnu (personne sans adresse, 1440 seulement) | « bereit », aucun mot ; Ja non donné | défaut 1 |
| Personne qui n'a pas répondu | placée ; la liste ne dit pas qu'elle n'a pas encore répondu | défaut 6 |

### À corriger, le plus grave d'abord

1. **Le lit et le trajet manquants se perdent dans la page.** Sur 50 chemins : lit non attribué 3 fois sur 3, trajet inconnu 21 sur 21, début impossible à l'heure 6 sur 6 (« 14:03 statt 06:00 »), qualification à confirmer 21 sur 21 : jamais dans le message. `botschaft()` (`in-app.js`) ne transmet que `uk.art === 'frei'` et les Mitfahrten. Il faut y mettre tout ce que `NEHMEN.vorAbfahrt` laisse ouvert, et le début réel. Et même quand le lit est transmis, la liste dit seulement « Weg A: 1 Punkt klären », jamais « Bett fehlt ».
2. **Véhicule en atelier : la liste se tait.** L'attribution est permise (décision du 02.09), mais l'app doit le dire : `fahrzeugWarnung()` (`fuhrpark/logic.js`) existe déjà. À afficher avant le Ja (`handgriffe/wege.js`).
3. **Un véhicule refusé ou un lit ouvert n'arrête pas « Plan senden ».** Seule une personne non placée ferme l'envoi (`sperre`, `uebersetzen.js`). L'équipe reçoit donc un plan sans véhicule. Proposition : même règle pour un véhicule, un lit et un trajet ouverts, ou au moins la phrase juste au-dessus du Ja.
4. **« Gesendet an 0 von 2 » alors que les deux messages sont partis.** À la deuxième Übernahme de la même semaine : au serveur, l'heure d'envoi est neuve et il y a bien un message de plus par personne. La personne risque d'envoyer une deuxième fois. Cause probable, lue dans le code : `planSenden` attend le nouveau `waState`, mais pas la copie envoyée que la semaine porte (`handgriffe/plan.js`). Vu trois fois.
5. **Une Aufgabe sans date ne peut pas partir.** Un chemin sans Schicht, ou une Schicht déjà commencée, ne donne pas de `deadline` : « Angabe fehlt », sans champ pour la saisir. 2 chemins sur 50.
6. **Pas encore de réponse.** La règle de l'app (placer, envoyer, puis demander) est respectée, mais il manque la phrase « hat noch nicht zugesagt ».
7. **Quelqu'un qui a déjà refusé cette même Schicht est replacé sans un mot.** Refus posé dans la base inventée, puis la Probe propose à nouveau la personne : « bereit », placée, plan envoyé ; celle qui avait dit oui apprend qu'elle n'y va plus. Le refus est pourtant enregistré à cette place (`state:conf2`). À dire avant le Ja : « hat diese Schicht schon abgelehnt ».

À savoir : après le changement du collègue, « Plan senden » reste seul prêt ; un Ja enverrait alors le plan du collègue.

**Quand est-ce fini ?** Tout doit être vert, sans perdre les gardes (S) :

| Épreuve | Aujourd'hui |
|---|---|
| `geste-probe.mjs` | D1 à D7 rouges ; S vertes : tout est là, Urlaub, TÜV, collègue, double clic, Rückgängig, droit |
| `botschaft-probe.mjs` | 1/4 : lit 0 sur 3, trajet inconnu 0 sur 21, début plus tardif 0 sur 6, véhicule 2 sur 2 |

Une autre phrase allemande que celle attendue peut être juste : dans ce cas, dites-le-moi et j'adapte l'épreuve. Le cas « recht » se joue avec `einsatzleiter`.

**Rejouer** : `BAUM=<arbre> BANK_TMP=<dossier avec dist/> KARTE=<clés>.tsv node scripts/planspiel-direkt-1223/geste-probe.mjs 1440 chefin` ; `node scripts/planspiel-direkt-1223/botschaft-probe.mjs <page montée>`.
**Non fait** : la vraie page dans le vrai cadre de l'app ; un refus enregistré avec l'empreinte de la Schicht (le mien n'en a pas : l'app pourrait alors ne pas lui envoyer le plan) ; le Ja pour le trajet inconnu ; plusieurs vrais appareils à la fois (le collègue écrit par la porte du serveur, sans signal temps réel).

---

# Avant la correction de K8 (gardé comme trace)

## Ce qui est faux aujourd'hui

| Épreuve | Résultat | Ce que la page fait |
|---|---|---|
| Visite de référence, `abfahrt.mjs` | 2/10 verts (seul le témoin « tout est réuni », aux deux tailles) | Lit manquant, véhicule bloqué, trajet inconnu, et même le muster tel quel : l'équipe part, arrive, et les heures montent |
| Übernehmen → Zusage → Abfahrt, `abfahrt-uebernahme.mjs` | 2/8 verts (seul le témoin) | Lit pas attribué, véhicule pas confirmé, trajet inconnu : le bouton donne « Abgefahren, rechtzeitig » |

**À attribuer (COORD4, COORD2) :** la cause 1 est chez K8 et COORD2 ; la cause 2, `nehmen.js`, n'est nommée dans aucune ligne du contrat.

Deux causes, dans deux fichiers :
1. `seite/bezug.js` : les étapes « Abfahrt » et « Ankunft » suivent seulement l'horloge de la visite, jamais les conditions.
2. `seite/nehmen.js`, `weiter()` : il vérifie que tout le monde a répondu, jamais `pruefliste`.

À voir aussi : `nehmen.js` compte les heures « sicher (zugesagt) » dès la Zusage, avant le lit, le véhicule et le trajet.

## Ce que dit le vrai moteur de l'app (`gesamtPruefen`, monde inventé, 6/6 en UTC et Berlin)

Équipe présente dans tous les cas :

| Cas | Verdict de l'app |
|---|---|
| Tout est réuni | bereit |
| Véhicule en atelier ou arrêté | nicht_moeglich, « fahrzeug » |
| **Lit manquant** | **zu_bestaetigen**, « bett », raison BETT_FEHLT |
| Trajet inconnu, si on donne `modell.anfahrten` | pas bereit, « anfahrt » |
| **Trajet inconnu, si on ne le donne pas** | **bereit : le trajet n'est nommé nulle part** |

## Pour K8 (Bauer `bew`) et COORD2 (page)

- **Fermer le départ dès que le verdict est autre que « bereit ».** Fermer sur « nicht_moeglich » seulement laisserait partir une équipe sans lit.
- **Le trajet doit être ajouté à part.** Aucun code de l'app ne remplit `modell.anfahrten` aujourd'hui (`modellLesung` ne le contient pas) : le verdict seul ne verra jamais un trajet inconnu. Sans durée lue, écrire « Fahrzeit nicht gelesen » et garder le départ fermé.
- La même règle vaut aux deux endroits : la visite, et la suite de l'Übernahme. Le motif est écrit à côté du départ fermé.

## Rejouer

`python3 scripts/planspiel-direkt-1223/montieren.py <bus>/docs/plan-1217/planspiel-direkt-1223 <dossier>`, puis `node scripts/planspiel-direkt-1223/abfahrt.mjs <dossier>/seite.html` (8 s) et `abfahrt-uebernahme.mjs` (7 s).

## Non fait

- L'app montée en direct, 1440 et 390 : j'attends le Bauer `bew` (K8) et la page de COORD2.
- Dans l'épreuve, le trajet inconnu est créé par le test (distance retirée) ; aucun cas du muster ne l'a de lui-même.
- La page de l'essai a des remplaçants (ville, images, logo, profils) : ils ne touchent pas aux conditions de départ.

## Réserve R1 : Teil `kosten` rejoué (c4/direkt-wirtschaft-1223 @ ff11d0531ac)

Base inventée du banc, compte de direction, `scripts/planspiel-direkt-1223/r1-kosten.mjs`.

| Monde | Résultat |
|---|---|
| Semaine de base (KW 52) | lu, 3 contrats |
| 01.01.2027 (KW 53) | lu, 3 contrats |
| 0 véhicule | lu, rien d'inventé |
| Fuhrpark en panne (503) | juste : « Fuhrpark: nicht gelesen » |
| **Plan en panne (503)** | **heures et coûts des 3 contrats à null, restes d'heures disparus, et `fehlt` vide** |
| **Aucun plan** | **sortie identique à la panne** |

**Pour C4-PLAN-WIRTSCHAFT, deux points :**
1. **Une panne du plan ne se dit pas.** `wirtschaftLesen` avale ses propres pannes et rend quand même un objet ; le test `wirt == null` du Teil ne la voit donc jamais. Il faut aussi regarder si les semaines ont été lues, et ajouter « Wochenplan: nicht gelesen » à `fehlt`.
2. **Un chantier porté par deux contrats garde un reste d'heures si son nom est écrit autrement** (« Probe Nord » et « probe nord  ») : `huellenAus` compare à la lettre près, alors que `kmAusAnfragen` ignore déjà la casse. Vu en appelant la fonction, pas dans la base du banc.

À savoir pour la ligne 45 : une paire personne et chantier sans distance connue n'est comptée ni nommée par ce Teil. Pour la page, distance absente = « Fahrzeit nicht gelesen », jamais 0.

Non fait : Rechnungsregister en panne (ma coupure n'a rien touché, 0 requête) ; les autres profils ; la durée (mes 8 à 15 s comptent le chargement des modules).

## Ligne 45 rejouée sur h96e (630a1ddafe2, page refaite) : BON
| Épreuve | Résultat |
|---|---|
| App montée, monde inventé, build de 630a1ddafe2 : `offen-live` | 13/13 à 1440 et 13/13 à 390 |
| `neue-daten-live` | 6/6 (1440) |
| `besuch-live` | 7/7 (1440) |
| Page du direct bâtie depuis les sources du bus (`20d7e05c`) avec les données anonymes : `h95-probe` | 48/48 |
| `abfahrt`, `abfahrt-uebernahme` | 16/16, 11/11 |
| `test-11` | 129/129 à 1440 et à 390 |

- Le bouton du trajet sans lit, sans voiture ou sans trajet connu reste fermé ; la visite arrive environ 7 s après la ville.
- Hors ligne 45, trouvé en passant : un cas demandé par Josan à la première ouverture de la ville se perd (« Dieser Fall steht nicht mehr in der Liste », faux). Détail dans `C4-ABNAHME-2-SMART.md`.
- `h95-probe` corrigée @ e33e4d2a33e : elle ne connaissait pas les lignes « ! » de `_headers`.
- Non fait : `besuch-live` et `neue-daten-live` à 390, le programme servi de h96e avec `h95-probe`, vraie adresse, vraies données, vrai téléphone.
