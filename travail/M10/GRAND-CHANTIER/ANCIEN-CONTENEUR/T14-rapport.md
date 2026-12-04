**Lot T14 livré.** Branche `m10/zw-paie-schritt-stufe3-1204` poussée, SHA **d2f917e5c**. `git merge-tree --write-tree origin/m3/train14-1204 HEAD` est propre (train14 = 5a569445d, déjà ancêtre). Six commits, signés M10, sans Co-Authored-By ; le premier est le commit séparé « T0-bis : kunde hors plafond (décision 04.12) ». Rien n'a été déployé ni posé, aucune base réelle n'a été touchée, et aucune donnée de paie n'est dans le dépôt.

**Clés** (toutes les deux AUS par défaut, déclarées dans la fiche et dans ETAT-CIBLE ; le banc t12 passe 6/6) :
- `netz:paie_schritt_1204` : clé serveur, la paie jugée par étape.
- `netz:stufe3_vorschlag_1204` : clé serveur et client, la proposition « Alles auf Stufe 3 außer Lohn und Geld ».

**Migrations**
- `20261204200000` (T0, pas encore posée) est corrigée sur place pour T0-bis : « kunde » n'est plus plafonné.
  - La clé `netz:geld_stufe1_1204` manquait dans ETAT-CIBLE, ce qui faisait échouer t12. Je l'ai ajoutée.
- `20261204200300_netz_paie_schritt.sql`, avec son inverse.
  - Les corps redéfinis sont ceux d'hier plus des lignes « -- lot T14 » : 12 dans `netz_motor_schutz`, 10 dans `netz_motor_stufe`, 1 dans `netz_zwilling_verlauf`.
  - L'inverse refuse (55000) tant qu'une des clés est « an », rend les corps d'hier à l'octet et garde la table, sans DELETE.
  - Manifeste : 70 objets ajoutés sous « ausstehend » ; `vergleich` donne 0 écart.
- La décision « Alles auf Stufe 3 » est gardée à part, dans `netz_stufe3_versionen`, et lue par `netz_motor_stufe` ; `netz_motor_stufen` n'est jamais écrite. C'est ce qui permet un Zurücksetzen exact à l'octet.

**Chiffres** (calculés par le juge serveur dans pglite, catalogue prod de 48 Abläufe et 227 étapes) :

| | Étapes à 3 | Étapes ≤ 1 | Abläufe entiers à 3 | mixtes | entiers ≤ 1 |
|---|---|---|---|---|---|
| Hier (T0 + T0-bis) | 102 | 125 | 16 | 12 | 20 |
| Paie par étape seule (clé ①) | 119 | 108 | 16 | 19 | 13 |
| Proposition reprise (① + ②) | 102 | 125 | 12 | 20 | 16 |

- **Pourquoi la proposition revient à 102 :** la paie par étape fait monter 17 étapes des 10 Abläufe mixtes, et la proposition en ramène 17 autres à 1. Celles-ci tournaient à 3 depuis la décision « tous les Abläufe » du 02.12 : 7 Unterschrift, 2 nicht umkehrbar, 8 extra.
- **Ce qui reste à 1 après la proposition :** Lohn 34, Geld 74, Unterschrift 7, nicht umkehrbar 2, extra 8.
- **Avec le volume du banc** (61 Abläufe, 271 étapes) : 138 étapes à 3 et 133 à 1 ; 23 Abläufe entièrement à 3, 20 en partie, 18 sans aucune étape à 3.
- **Lohn reconnu par un mot de l'étape** (en plus des 13 étapes que l'Einstufung classe déjà paie) : `material_verlust#5`, `neueinstellung#1`, `neueinstellung#3`.
- Les 144/107 sur 251 portent sur un autre catalogue. L'écart vient surtout de l'argent ≤ 1 (74 étapes) et de l'Einstufung de la Leitung.

**Bancs**
- netz-paie-schritt-1204-pglite : 20/20.
  - AUS : md5 des corps, des niveaux et du passage du moteur = la base, 0 écriture.
  - Proposition : Übernehmen versionné ; Zurücksetzen rend des niveaux au md5 identique à avant.
  - Refus vérifiés : 55000, 42501, 22023, PT409.
- Client : AUS à l'octet 15/15 ; rendu 8/8 ; navigateur 1/1 (390 et 1280 px, clair et sombre, 0 débordement, cibles ≥ 44 px).
- netz-geld-stufe1-1204-pglite 17/17 ; t12 6/6 ; schalter 83/83 ; `npm run build` vert.
- Rejeux demandés, tous verts : netz-paie-7 33, netz-p6-paie-an 15, netz-p4-paie-luecken 12, netz-l5b-paie-quellen 19, l5b/paie-unveraendert 9, netz-echt-schutz-1202 7, netz-motor-1 10, netz-motor-2 11, netz-motor-3 9, netz-perf-1202 11, netz-vorschlaege-folgen 23, vorschlaege-folgen-57 3, vertretung 24.
- Autres rejeux, tous verts : netz-steuerung-1201 7, netz-echt-alles 38, netz-echt-anwenden 21, signal-schwelle-gleich 10, schutz-erweitert 14, steuerung-4 10, steuerung-5 4, steuerung-6 7, reglage-schutz-1204 11, echt-alles-woerter 12, signal-schwelle-1204 15.
- Bancs ajustés, seulement la liste « qui pose le corps en dernier » ou la liste des migrations :
  - netz-motor-2, netz-motor-3, netz-steuerung-1201, netz-echt-alles, netz-echt-anwenden, signal-schwelle-gleich, geld-stufe1.
  - vertretung : j'y ai aussi ajouté `20261204300000`, qui manquait déjà sur la base 87cb4ad10 (ce banc y était rouge).

**Mesures** (meilleur de 3, machine chargée par les autres fenêtres) :
- Passage du moteur : base 801 ms, AUS 836 ms, AN 585 ms, sous la décision reprise 684 ms. Tout est sous 1 s.
- Lecture par étape (`netz_paie_schritt_klassen`, 271 étapes) : 614 à 734 ms sur trois passages, sous 1 s.
- Proposition : 1,0 à 1,2 s. La consigne ne lui fixe pas de borne. J'ai retiré l'assertion « < 1 s » que j'avais moi-même écrite sur la proposition dans mon banc neuf ; aucune borne existante n'a été relevée.
- Pour passer sous 1 s, j'ai recopié à l'octet le seul bloc paie de `netz_schutz_wortliste`. Le banc vérifie la copie contre le `prosrc` vivant.

**Bug trouvé et corrigé en route :** quand la liste de mots ne trouvait rien, la garde « paie par nature » rendait `null` au lieu de `false`. Résultat, chaque étape n°1 d'un Ablauf mixte était jugée paie.

**À noter pour l'intégration :** `20261204100050` (G2, branche `m10/zw-eskalation-1204`) redéfinit aussi `netz_zwilling_verlauf`, que je redéfinis. Celle qui sera posée en dernier doit porter les lignes « -- lot T0 » et « -- lot T14 ».

**Pas fait :**
- La liste statique `katalog.js` n'est pas alignée sur le serveur ; sous la clé, c'est la classe du serveur qui compte.
- Les gestes au niveau de l'Ablauf et les signaux (dont `ende:<ablauf>`) gardent la règle d'hier : ils restent paie si une étape de l'Ablauf est Lohn.
- Rien n'est posé ni allumé.

**Questions pour la propriétaire ou M3 :**
1. Dans quel ordre poser T14 et G2 ?
2. Garder `material_verlust#5` et `neueinstellung#1`/`#3` à 1 parce que leur texte contient un mot de paie (faux positifs acceptés) ?
3. Laisser les gestes au niveau de l'Ablauf et les signaux avec la règle d'hier ?
4. Confirmer qu'un Ablauf classé « paie » par la Leitung devient paie en entier ?
5. Accepter 1,0 à 1,2 s pour la proposition ?
6. Aligner plus tard `katalog.js` sur le serveur ?

Fichiers principaux (dans /home/user/wt-t14) :
- supabase/migrations/20261204200300_netz_paie_schritt.sql
- docs/schalter/netz-paie-schritt-1204.md
- docs/schalter/netz-geld-stufe1-1204.md
