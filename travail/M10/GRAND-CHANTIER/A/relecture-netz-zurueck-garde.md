# Relecture indépendante du lot 29 — garde de `netz_steuerung_zurueck` — M40-RC · 05.12.2026 (D72)

Relecteur : M40-RC. Je n'ai écrit ni le lot ni sa fusion (D20). Lecture et bancs seulement : aucun code applicatif, aucun commit sur la branche relue.

Tête relue : **`m10/netz-zurueck-garde-1205` @4291a90c71**, qui fusionne la prod afd5b1e51c dans 31773f1c32. Delta contre afd5b1e51c : 9 fichiers, +537 / −2, 2 commits `M40-NZ`, aucune ligne d'attribution.

**Relecture a posteriori.** M3 a posé la migration 20261205100700 (staging 08:05Z, prod 08:06Z) et **allumé la clé `netz:zurueck_garde_1205` en prod à 08:09:35Z** (inbox/M10/20261205T081158Z-M3-lot29-pose.md). Ce verdict vaut donc pour ce qui tourne en prod.

## 1. Verdict

| | verdict | raison |
|---|---|---|
| **Serveur** (migration, inverse, garde) | **GO** | La garde fait ce qu'elle dit, sous la clé : refus 22023 avant toute écriture, et retour sur `vorher_version` identique. AUS = corps de 000520, plus le bloc inerte. Aucune paie touchée, aucun DELETE, aucune écriture de données. Rouge sans le bloc, vert avec, en UTC et à Berlin. |
| **Message lisible à l'écran** | **NON** (défaut **en prod**, la clé étant AN) | **RC-1** : sur l'écran Steuerung, le refus de la garde s'affiche « **Bitte einen Grund angeben (3–300 Zeichen).** » au lieu du message du serveur. Le banc ⓑ ne teste que `fehlerAus` (le dépôt), pas `steuerungFehler` (l'écran). |

En résumé, la protection de la paie tient en prod, mais la Leitung reçoit un texte faux quand elle est refusée. Rien n'est écrit, la ligne Lohn ne bouge pas, et le geste n'est pas dangereux : c'est un défaut d'explication. **Constat a posteriori**, signalé à M40 à 08:38Z. D73 : la clé reste AN, parce qu'elle protège la paie. RC-1 entre dans le 29-bis (décision 134), en point (7) : message serveur sans « Grund » + banc sur `steuerungFehler`. Je relirai ce 29-bis en priorité.

## 2. Les points demandés par M40

**Aucun calcul de paie modifié, aucun DELETE, aucune écriture de données — conforme.**
- Fichiers du delta : la migration, son inverse, la fiche, ETAT-CIBLE (.json/.md), `manifest-abweichungen.json`, le banc neuf et 2 listes de bancs voisins. Aucun fichier `src/` hors `__tests__`, aucun module lohn.
- Hors des corps `$$…$$` : ni `delete`, ni `truncate`, ni `insert`, ni `update`. Le seul `insert` est celui des versions de la Steuerung, dans le corps de 000520, inchangé.
- « paie », ici, est la classe de garde-fou d'une ligne d'Ablauf (`netz_motor_schutz_element`), pas une donnée de paie. Aucune table de paie n'est lue.

**AUS = corps de 000520 à l'octet — conforme** (vérifié par mon propre script, en plus du banc ⓐ).
- `netz_steuerung_zurueck` n'est définie que dans 003100, 003400, 003700, 000520 et 100700. 000520 est donc bien la dernière définition avant le lot.
- Corps de 100700 sans le bloc « -- lot 29 (netz-zurueck-garde » … `end if; end if;` = corps de 000520, **égalité exacte** de la chaîne.
- Le bloc ne joue que sous `netz_zurueck_garde_an()`. La remarque 2 de M3 (« à l'octet » est inexact, puisque le bloc est là, inerte) est juste sur le mot, pas sur le fond.
- Inverse : son corps de `netz_steuerung_zurueck` = celui de 000520, **égalité exacte** ; il lève 55000 sous la clé ; il retire `netz_zurueck_garde_an` (banc ⓒ : rejouable, empreinte `pg_proc` = celle d'avant).
- Signature, `security definer`, `search_path` et droits réémis à l'identique (banc ④, empreinte `pg_proc`). `netz_zurueck_garde_an()` a les mêmes réglages et droits que `netz_echt_alles_an()`.

**Les 5 cas, rouges sans le bloc, verts avec — conforme.** J'ai retiré le bloc de la migration dans ma copie de travail, puis je l'ai restauré.

| | sans le bloc | avec |
|---|---|---|
| UTC | **5 rouges** / 14 : ① refus 22023, ④ fonctions changées, ⑤ joué pour de vrai, ⓐ corps à l'octet + bloc, ⓑ fehlerAus | **14/14** |
| Berlin | **5 rouges** / 14, les mêmes | **14/14** |

**Le retour sur `vorher_version` est identique — conforme.**
- Banc ③ : `B.vorher.vv` (avant la migration) = `B.aus.vv` (AUS) = `B.an.vv` (AN), objet complet : résultat, lignes, défaut, nombre de versions. Le défaut reste à 3.
- Dans le code, la condition de garde exclut `p_version = vorher_version` avant tout test.

**Les lignes Lohn sont identiques dans le cas refusé — conforme.**
- Banc ⑤ « pour de vrai » (sans transaction annulée) : refus 22023, la ligne `schritt|abwesenheit_ersatz#1|alle|` reste à 1, toutes les lignes, le défaut et le nombre de versions sont identiques. Ce test est **rouge sans le bloc** (la Lohn y passerait à 0).
- Remarque de forme : le premier test de ⑤ compare des états lus hors de la transaction annulée. Il est donc vert par construction, même sans le bloc ; c'est le second qui prouve.

**Le message allemand est lisible — NON à l'écran (RC-1), oui au serveur.**
- Message du serveur : « Zurücksetzen auf Version N verweigert: Es würde Lohn-Stufen oder die Grundeinstellung unter die Entscheidung vom 02.12 senken. Erlaubt bleibt das Zurücksetzen auf die Version vor dieser Entscheidung. » Il est lisible et dit quoi faire. Détail de style : « unter die Entscheidung senken » se lirait mieux « unter den Stand der Entscheidung ».
- `fehlerAus` (dépôt) le rend tel quel pour un 22023 : c'est ce que prouve le banc ⓑ.
- **Mais l'écran ne passe pas seulement par `fehlerAus`** : voir RC-1.

**La liste des clés à allumer — à corriger** (rejoint la remarque 1 de M3).
- La fiche et le rapport disent « aucune condition préalable ». C'est faux pour le ⏸ ancien du Cockpit.
  - Quand `netz:pause_fragt_1204` est AUS, `NetzCockpit.jsx#pausieren` appelle `netz_steuerung_zurueck` vers `pauseZiel`, la dernière version `testmodus` autre que l'actuelle.
  - Sous la décision du 02.12, ce retour baisse le défaut (R5 le plafonne à 1). Il est donc refusé, sauf si `pauseZiel` est justement `vorher_version`.
  - L'écran affiche alors « Nicht gespeichert – bitte erneut versuchen. », car `pausieren` ne montre pas `r.fehler` pour un 22023.
- Condition à écrire : **`netz:pause_fragt_1204` = « an »**. Selon M3, c'est le cas aujourd'hui.

## 3. Remarques

**RC-1 — l'écran Steuerung affiche « Bitte einen Grund angeben » pour le refus de la garde (en prod, bloquant pour la lisibilité).**
- Chemin : `NetzSteuerung.jsx#zuruecksetzen` → `fehler(r)` → `netzSteuerung.js#steuerungFehler(r)`.
- `steuerungFehler` teste `code === "22023" && /Grund/.test(f)` (texte `grund_fehlt`) **avant** le 22023 générique qui rendrait `f`. Or le message de la garde contient « **Grund**einstellung ».
- Mesuré sur 4291a90c71 : `steuerungFehler({ code: "22023", fehler: <message exact> })` rend `{ text: "Bitte einen Grund angeben (3–300 Zeichen).", gesperrt: false, neuLaden: false }`.
- La Leitung a donné un motif. On lui dit qu'il en manque un, et elle ne voit pas pourquoi le retour est refusé.
- Remèdes possibles (à M10/M3) :
  - (a) un mot sans « Grund » dans le message du serveur (« Standardstufen »…) : migration seule, aucun écran touché ;
  - (b) faire passer ce refus avant `/Grund/` dans `steuerungFehler` : client.
- Dans les deux cas, ajouter au banc un test au niveau de `steuerungFehler`, pas seulement de `fehlerAus`.
- Absent des 6 remarques de M3 et du rapport NZ.

**RC-2 — condition d'allumage manquante.** Voir le point « clés » ci-dessus : `netz:pause_fragt_1204` doit être « an », sinon le ⏸ ancien est refusé avec un texte générique. C'est la remarque 1 de M3, confirmée par la lecture de `pauseZiel` et `pausieren`.

**RC-3 — périmètre plus strict que 000520 (remarque 4 de M3, confirmée).**
- La garde vise toute version **autre** que `vorher_version`, y compris une version **plus ancienne**.
- Un retour vers une version d'avant `vorher_version` éteint aussi la décision au sens de 000520, mais il est refusé dès qu'il baisse une ligne Lohn ou le défaut. Or R5 plafonne le défaut à 1, donc c'est presque toujours le cas.
- C'est cohérent avec Q29 (« une version qui n'est PAS celle d'avant la décision »), mais l'interrupteur se réduit à **une seule** version. À confirmer par M10 (D65).

**RC-4 — trous du banc (remarque 5 de M3, confirmée).** Ne sont pas couverts :
- un refus causé par le **défaut seul**, sans ligne Lohn ;
- un retour sous **décision éteinte** (`netz_echt_alles_tx()` faux) ;
- un retour vers une version **antérieure** à `vorher_version` ;
- le texte de l'**écran** (RC-1).

**RC-5 — l'inverse de 000520 efface la garde sans bruit** (R1 de NZ, remarque 6 de M3). Noté. Même famille que la décision 108 / D43. Je n'ai rien touché.

**Fusion.** 4291a90c71 a pour parents 31773f1c32 et afd5b1e51c. Son arbre est **exactement** l'arbre automatique de `git merge-tree` : aucun conflit, aucune retouche.

## 4. Bancs

`--maxWorkers=1`, sous `flock /tmp/banc.lock`, worktree détachée sur 4291a90c71, retirée à la fin.

| Banc | UTC | Berlin |
|---|---|---|
| `netz-zurueck-garde-1205-pglite` (neuf) | 14/14 | 14/14 |
| Le même, bloc « lot 29 » retiré de la migration (copie locale, restaurée) | **5 rouges** / 14 | **5 rouges** / 14 |
| Voisins touchés : `t12-etat-cible`, `vertretung-pglite`, `netz-echt-alles-1202-pglite` | 3/3 fichiers (68 tests) | 3/3 (68) |
| Corps AUS = 000520 ; inverse = 000520 (script, égalité de chaîne) | égal / égal | — |
| `steuerungFehler(<refus de la garde>)` (écran Steuerung) | **« Bitte einen Grund angeben (3–300 Zeichen). »** (RC-1) | — |

Je n'ai lu aucune donnée de paie réelle : seulement les fixtures du banc (modèle prod du 28.11 sans personne, lignes inventées).

## 5. Lot 29-bis — relecture indépendante (M40-RC, 05.12, demande M3)

Tête relue : **`m10/netz-zurueck-garde-bis-1205` @ac7b30a6bf**, qui fusionne la prod 0c3bbd76e0 (lot 32) dans 75ff3a2b2e. Rapport NZ : `A/netz-zurueck-garde-bis.md`. 2 commits `M40-NZ`, aucune ligne d'attribution.

**Verdict : GO.** RC-1 est levé : l'écran Steuerung montre maintenant le refus mot pour mot. RC-2 à RC-5 sont traités ou documentés.

**Preuve de la décision 137 — vérifiée.**
- (A) La tête contient la prod 0c3bbd76e0, qui contient le lot 29 4291a90c71 (`merge-base --is-ancestor`).
- (B) Le recouvrement se limite à 3 conflits : `ETAT-CIBLE.json`, `ETAT-CIBLE.md` et la liste NACH de `vertretung-pglite`. En dehors d'eux, l'arbre commité = l'arbre automatique de `git merge-tree`. Résolution par **union** :
  - le JSON se parse ; il garde la remarque revue de `netz:zurueck_garde_1205` **et** l'entrée neuve `zwilling:schritt_steuerung_1204` (lot 32) ; 305 clés, comme sur la prod ;
  - le .md fait 69 lignes, comme la prod, avec les deux lignes ;
  - la liste NACH contient une fois chacune 100700, 100800 et 101100.
- (C) md5 du corps de base de `netz_steuerung_zurueck` (100700), recalculé par moi depuis le fichier : **3d2796cfe43f703b0286ec0d2a165a5c**, la valeur mesurée par M3 en staging et en prod. Corps neuf (101100) : **e005ec497e0cd1521ac189a520fd88ac**.

**Migration 20261205101100 — conforme.**
- Elle ne redéfinit que `netz_steuerung_zurueck`, avec les droits réémis à l'identique.
- Le corps de 101100 diffère de celui de 100700 par **une seule ligne de code**, le `raise` du refus (code 22023 inchangé), plus une ligne de commentaire. Le reste est égal ; la marque « -- lot 29 (netz-zurueck-garde » reste.
- Inverse de 101100 : 55000 sous la clé ; son corps = celui de 100700, **égalité exacte** (même md5 3d2796cf…).
- Inverse de 000520 (fichier de rollback, jamais joué d'office) : il **ajoute** un refus 55000 tant que la marque du lot 29 est dans `netz_steuerung_zurueck` (forme D43, RC-5). Rien n'est retiré.

**Texte allemand — lisible.** « Zurücksetzen auf Version N abgelehnt: Dieser Stand würde Lohn-Abläufe oder die Standardstufen unter die Entscheidung vom 02.12 senken. Erlaubt bleibt das Zurücksetzen auf die Version vor dieser Entscheidung. »
- Ni « Grund » ni « Schutz ».
- Mesuré sur la tête : `steuerungFehler(fehlerAus({code:"22023", message}))` rend **le message mot pour mot** (`gesperrt: false`).

**Autres points de la décision 134 — conformes.**
- (1) La fiche pose la condition **`netz:pause_fragt_1204` = an** (RC-2).
- (2) « byte-gleich » est devenu « plus un bloc inerte ».
- (3) Manifeste : `koerper:netz_steuerung_zurueck` est répété sous 20261205101100.
- (5) Le banc couvre le défaut seul, la décision éteinte, et un retour plus ancien que `vorher_version` (refusé, comme voulu au point 4) (RC-4).
- Bancs existants modifiés par **ajout** seulement, sans aucune assertion retirée :
  - `netz-zurueck-garde-1205` : 101100 ajouté à la liste `ohne` ;
  - `netz-echt-alles-1202` : 101100 ajouté à la liste `ohne` de la base, et 3 lignes avant l'inverse de 000520 (le refus 55000 de la marque, puis les inverses 101100 et 100700).

**Bancs** (`--maxWorkers=1`, sous `flock`, worktree détachée @ac7b30a6bf, retirée ensuite) :

| Banc | UTC | Berlin |
|---|---|---|
| `netz-zurueck-garde-bis-1205` (neuf) + `netz-zurueck-garde-1205` + `netz-echt-alles-1202` + `vertretung-pglite` + `t12-etat-cible` | 5/5 fichiers, **98/98** | 5/5, **98/98** |
| Banc neuf avec l'**ancien** message remis dans 101100 (copie locale, restaurée) | **7 rouges** / 16 | **7 rouges** / 16 |
| `db-manifest vergleich` | **0 écart** | — |

Je n'ai pas rejoué les rouges annoncés par NZ (liens ⑦, déjà rouge sur la prod nue ; les 4 gardes lauf4 « Berlin seulement » en UTC). Aucun fichier du lot ne les touche. Je n'ai lu aucune donnée de paie réelle.

## 6. Lot 29-bis — fusion du train19 (M40-RC, 05.12, demande M3)

Tête : **@6edf9df64a** = ac7b30a6bf + la prod train19 9e6fed5808. 1 commit de fusion `M40-NZ`, sans ligne d'attribution. **Verdict : GO.**

**Conflit.**
- Seul conflit : `vertretung-pglite` (liste NACH). Hors de lui, l'arbre commité = l'arbre automatique de `git merge-tree`.
- Résolution vérifiée par script : la liste de la tête (161) = **l'union exacte** de celle du lot (160) et de celle de la prod (158) ; **0 doublon** ; **triée**.
- Seul ajout par rapport à ac7b30a6bf : `20261205100000_material_bestand_1064_inhalt.sql`.

**Fichiers du lot.**
- La migration 101100, son inverse et le banc neuf sont **identiques** (même blob) à ceux d'ac7b30a6bf. Le GO du §5 vaut donc pour eux.
- Delta contre la prod 9e6fed5808 : les fichiers des lots 29, 32 et 29-bis. 100700 et 100800 sont posés en base mais absents de ce front, comme pour M12.

**Bancs sur 6edf9df64a**, `--maxWorkers=1`, sous `flock` :

| Banc | UTC | Berlin |
|---|---|---|
| 29-bis + lot 29 + echt-alles + vertretung + t12-etat-cible | 5/5, **98/98** | 5/5, **98/98** |
| `db-manifest vergleich` | 0 écart | — |
