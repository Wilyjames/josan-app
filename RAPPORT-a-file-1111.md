# RAPPORT a/file-1111 — A.file, gardien de la file des wagons

## Fait (11.11, 03:45Z–04:00Z)
- Lu : PROTOCOLE, AGENTS-1111, REPRISE-PAR-A §4, TETES-1111, skill lauf4-train.
- Première file (FILE-WAGONS.md) : 52 branches de REPRISE §4 + 3 wagons neufs du bus, mesurées contre la candidate du train 30 @2a8b95bc09 : tête réelle, hash vert ancêtre (52/52 oui), derrière/devant, `git merge-tree --write-tree` (stages), fichiers changés (`wc -l`), migrations, fichiers sensibles contre la base de fusion de chaque branche.
- Conflits entre wagons mesurés par fusion en chaîne simulée (objets locaux `git commit-tree`, rien de poussé) puis par paire : lot-m × rev-dispoteam, lot-m × rev-mateam.
- Ordre proposé rejoué : 43 fusions, 0 conflit de code.

## Tranché (PROTOCOLE §5)
- Conflit limité à `supabase/baseline/manifest-abweichungen.json` = « PRÊT·R », pas « CONFLIT » : par analogie avec le train 30 (train-30.md l. 21, union des clés `ausstehend`).
- lot-m avant rev-dispoteam et rev-mateam : lot-m n'a pas de fenêtre vivante, les deux autres ont un propriétaire qui fusionne de toute façon chaque tête de train (PROTOCOLE §4).
- u-styles classée à la place de fix-styles (elle la contient), sur consigne du chef.

## Limites
- Je ne joue aucun banc : « PRÊT » veut dire « fusionne proprement et son auteur l'a dite verte », pas « vert rejoué ».
- Mesures contre la candidate, pas contre `coord/train-ecrans-5` (encore au train 29) : à refaire dès que le train 30 est poussé.
- La simulation prend le côté train pour le registre ; l'union réelle reste à faire par l'assembleur.

## Bancs
Aucun (poste sans code).

## POINT D'ARRÊT (11.11 08:35Z — sauvegarde demandée par le chef ; une session neuve reprend ici)

Le compte a été arrêté de ~04:09Z à ~08:10Z. Rien en cours, arbre propre, tout est poussé.

### Têtes au moment de l'arrêt
- `a/train-31-assemblage-1111` @fa8b2118d7 (= 8429f3f0c2, tête de mes mesures, + 1 commit WIP de A.t31 : rapport et migrations inscrites dans un banc w4) : 34 fontes, voir FILE-WAGONS.md §8. **Tout est à remesurer contre fa8b2118d7** (un seul commit d'écart, non mesuré).
- `coord/train-ecrans-5` @ac82d59cc9 (train 29) : le train 30 (candidate 2a8b95bc09) n'y est toujours pas.

### État de la file (détail : FILE-WAGONS.md §1 à §9)
- **Express 30b** : a/u-styles-hotfix-1111 — 6d5f61e32d mesuré PRÊT ; **un n°2 @1ec0d6070a le remplace, NON MESURÉ**. Wagon de M1.t-dispoteam : jamais rendu.
- **PRÊTS hors assemblage** (mesurés contre 8429f3f0c2, chaîne sans conflit de code) : §8 = 23 (dont 2 registre seul) ; §9 = 16, dont 4 v2 qui remplacent un hash du §8 (l-horsligne 854eb12723, l-p028 a44c494be4, l-pdf fe8a63c28e, u-styles 1777a975dd). Restes du §1 propres : rev-suche 8430358de2, rev-koordination 70719f19d1 (avec u-roles-2 86fd6acd54), rev-mab3 e92fa6ee0a, rev-maheute 3de0eeec8b.
- **CONFLITS** : lot-g eb8976231b (klaerung.js) · lot-c 13ea8ecf1a (SchichtDetail.jsx, styles.js ; train 32, dernier) · lot-l (revert ca9c91d7b4 par l'assembleur, train 32) · rev-dispoteam a8927acd0e et rev-mateam fb1ba0aaf5 / 52c897589 (contre lot-m → train 33) · rev-chat 164fb234c4 (AlleMitarbeiterKanal.jsx contre lot-m) · rev-statistik 347b40470 (buecher.test.js contre rev-dokumentation).
- **ROUGE (dit par l'auteur)** : rev-verlauf f8dad9fd57 (3 bancs de harnais, dépend du lot L ; migrations 304000–304300) → proposé avec le lot L, train 32.
- **À VÉRIFIER, sans réponse reçue** : lot-h e6b35ddcbc est DANS l'assemblage (82abeeead9) alors que je l'avais classé CONFLIT ; le banc `einsatzsteuerung/__tests__/hotfix-0611-rpc-woche-pglite.test.js` y vaut le côté de lot-h, sans 7aedd11d5c ni cfe42ddb4d. Banc à rejouer seul ; signalé à A.t31 et au chef.

### VERDICTS écrits sur le bus (tous présents sur origin/coord/bus-1111)
| id | destinataire | objet |
|---|---|---|
| 20261111T040146Z-A_file-M1-gwf0 | M1 | lot-g exclu (porteur à désigner) |
| 20261111T040232Z-A_file-M1_chef-lots-dfho | M1.chef-lots | lot-g (copie) |
| 20261111T040234Z-A_file-M1_lot-h-ly3f | M1.lot-h | lot-h : conflit du banc, fondu quand même, à rejouer |
| 20261111T040236Z-A_file-M1_lot-c-k7d5 | M1.lot-c | lot-c exclu, train 32 en dernier |
| 20261111T040238Z-A_file-M1_lot-l1-7s5l | M1.lot-l1 | lot-l : jamais en fusion directe |
| 20261111T040401Z-A_file-M1_lot-l2-lkiq | M1.lot-l2 | idem |
| 20261111T040531Z-A_file-M1_t-dispoteam-3r0q | M1.t-dispoteam | rev-dispoteam → train 33 |
| 20261111T040540Z-A_file-M1_t-mateam-5iak | M1.t-mateam | rev-mateam → train 33 |
| 20261111T040543Z-A_file-M1_chef-lots-acyz | M1.chef-lots | copie groupée ; porteur de lot-m |

VERDICTS NON écrits (la raison est seulement dans l'accusé au nom de A) : rev-chat 164fb234c4 → M1.t-chat · rev-statistik 347b40470 → M1.c-stat · rev-verlauf f8dad9fd57 → M1.c-durch (attend que le chef confirme « avec le lot L, train 32 »).

### Accusés au nom de A (wagons seulement) : 43, tous sur origin
- 24 de la première relève (FILE-WAGONS.md §8, colonne « message bus »).
- 19 de la deuxième (§9).
Aucun FAUTE, DECISION, DEMANDE ou URGENT de la boîte de A n'a été touché.

### Wagons arrivés dans la boîte de A, NON MESURÉS, NON ACCUSÉS (relevé à 08:34Z)
| id | wagon |
|---|---|
| 20261111T040646Z-A_chef-uniques-A-mlvj | a/u-styles-hotfix-1111 @1ec0d6070a (remplace 6d5f61e32d ; touche styles.js:12680) — EXPRESS 30b, à mesurer EN PREMIER |
| 20261111T083244Z-A_chef-qualite-A-kkkd | q-liens @b9d4108bae (LIENS-LAUF-4.json compact) — toujours PREMIER de son train ; lister les wagons qui touchent LIENS-LAUF-4.json ou liens.mjs (aux §8 et §9 : 0) |
| 20261111T040804Z-A_chef-lib-A-h6wz | l-revue-b lot 1 @4f79a88806 |
| 20261111T040850Z-A_chef-lib-A-8f4l | l-pdf v3 @cfd587c36 (remplace fe8a63c28e) |
| 20261111T083249Z-A_chef-lib-A-13su | l-f47 1 @d886b7a49e |
| 20261111T041355Z-M2_chef-serveur-A-nyle | M2.s-realtime @0f0abbcc77 (migration 20261111426000) |
| 20261111T041803Z-M2_chef-serveur-A-b4om | M2.s-index @c73efe93d0 (migrations 20261111425000, 425100) |
Pas un wagon (laissé à A) : 20261111T040732Z-A_chef-qualite-A-eur4 (q-dette, droits du lot J).

### Ce qui ne marche pas
- `bus.mjs etat --moi A.file` est refusé (coordinateurs seulement) : la file n'est publiée que sur cette branche.
- Mon premier commit (avant 38efc887f7) porte une ligne Co-Authored-By qui nomme un modèle, contraire au §7 ; pas de force-push, il reste.

### Pour reprendre
Outils à réécrire dans le scratchpad (ils n'y survivent pas) : mesure (tête, is-ancestor, rev-list --left-right --count, merge-tree --write-tree avec classement par stages, diff --name-only compté par wc -l, migrations ajoutées, numstat des 3 fichiers sensibles contre la base de fusion, wc -l de l'arbre fusionné, fichiers interdits) et chaîne (merge-tree successifs avec `git commit-tree` local, côté train pour le seul registre manifest-abweichungen.json). Prochain pas : mesurer les 7 wagons ci-dessus contre fa8b2118d7 (ou la tête d'assemblage du moment), accuser, envoyer les prêts à A.t31 (session_016ocQJXohUuSZPZsFzfG6HD) avec copie au chef.

---

## POINT D'ARRÊT (11.11 09:14Z — session reprise à 08:47Z @5bdb2a5a76, modèle changé)

Reprise sans rien refaire : repartie de la tête poussée, outil de mesure réécrit dans le scratchpad.

**Détail complet : `FILE-WAGONS.md` §11 (mesures contre `34e8c84881`) et §12 (remesures contre `97c0acc68a`, 13 wagons neufs, les 3 verdicts).**

### Ce tour en chiffres
- **La tête d'assemblage a bougé deux fois** : `fa8b2118d7` → `34e8c84881` (lot-h exclu) → `97c0acc68a` (q-liens, l-horsligne, l-woche, l-p028 fondus ; artefacts refaits au format `liens-lauf-4/2`). Tout a été remesuré à chaque fois.
- **30 mesures** de wagons, dont **21 PRÊTS**, 1 ROUGE (u-styles n°3), 3 en attente du mot de A (serveur M2), 3 exclus avec verdict écrit.
- **18 accusés** écrits au nom de A (wagons seulement).
- **3 VERDICTS** écrits sur le bus au nom de A : rev-chat → M1.t-chat, rev-statistik → M1.c-stat, rev-verlauf → M1.c-durch, copies à M1.chef-revues.
- **8 RENDU** au chef (A.chef-train) : q-liens · u-styles n°3 · les 3 lib · les 3 lib (2e lot) · fix-lib-3 · u-roles-2+rev-koordination · serveur M2 · remesure 97c0acc68a · 13 wagons neufs.

### Les cinq choses que ces mesures ont trouvées et qui n'étaient pas sues
1. **q-liens** : le format compact est réel — `LIENS-LAUF-4.json` 59 790 286 o → 7 854 449 o (**−86,9 %**) ; le seul conflit était l'artefact, que la chaîne refabrique. Fondu depuis, et le train porte le format 2.
2. **u-styles n°3 n'est PAS le correctif `overflow-wrap:anywhere`** : il en **ajoute** un (`src/styles/refonte/maapp.js:197`), et son second banc rouge (`verw-f-01-…`) n'a pas le suffixe `.rouge` — il fait rougir la porte à lui seul. Les 2 règles interdites de `styles.js` (:871, :2805) sont **déjà dans le train** par a/fix-styles @8886bbb4b0 : dette du train. Le document `PATCHS-STYLES/FIX-STYLES-ANYWHERE.md` que son rapport désigne **n'existe pas** sur a/u-styles-prep-1111.
   → **Le §9 de FILE-WAGONS classait u-styles n°2 @1777a975dd PRÊT : c'est faux**, il porte déjà cet `anywhere`. Ni n°2 ni n°3 ne sont dans l'assemblage : rien à éjecter.
3. **fix-lib-3** : d'abord un piège (ses artefacts restés à l'état de la candidate auraient défait 12 chemins du train **sans conflit**, dont 10 interdits par le §7), puis **plus de piège du tout** une fois la chaîne repassée — les 12 tombent côté train seuls. Les deux verdicts sont au §11 et au §12 ; le second corrige le premier.
4. **u-roles-2 + rev-koordination : la raison de « ensemble »** : le banc `r6-koordination-ein-rollenname-je-entscheid.test.js` arrive avec u-roles-2 et juge `src/modules/koordination/logic.js`, que rev-koordination récrit (logic.js:1572). L'un sans l'autre = un rouge ou un banc manquant.
5. **S-KOMM-01 (fuite) n'est pas corrigée** et personne ne l'a en vol : s-komm ne porte que la preuve (banc sous `M2_ROUGE=1`, donc pas de rouge à la porte) et le routage vers M2.s-chantier, dont la branche @07360ea59f n'apporte **aucune migration**. Deux contraintes pour qui la corrigera : le §7 interdit de récrire la migration posée `20260912160000` (il faut une migration neuve), et la correction réduit ce qu'un Mitarbeiter lit → §5, interrupteur AUS.

### Ce qui ne marche toujours pas
- `bus.mjs etat --moi A.file` reste refusé (coordinateurs seulement) : la file publiée est `FILE-WAGONS.md` sur cette branche.
- Mon premier commit (avant 38efc887f7) porte une ligne Co-Authored-By nommant un modèle, contraire au §7 ; pas de force-push, il reste. Aucun commit de ce tour n'en porte.

### Pour reprendre
Réécrire `mesure.sh` dans le scratchpad (il n'y survit pas) : tête, `merge-base --is-ancestor`, `rev-list --left-right --count`, `merge-tree --write-tree` avec les stages et les lignes CONFLICT, liste des fichiers, migrations ajoutées **et** migrations posées touchées, `numstat` des 3 fichiers sensibles contre la base de fusion, filtre des fichiers interdits **sur les chemins réels** (`(^|/)BEWEIS-…`, `(^|/)drehbuch`, `(^|/)JOUBAR`, `gate-sweep`, `ORAKEL-*.json`, `WELT-DUMP.json`, `030100`) — un filtre large prend `neu-laden-ohne-netzbeweis.test.js` pour un fichier BEWEIS.
**Prochain pas** : relire la boîte de A chaque tour, mesurer tout nouveau RENDU de wagon contre la tête d'assemblage du moment (la remesurer si elle a bougé), accuser au nom de A, rendre au chef. Le correctif S-KOMM-01 passe devant tout.

## POINT D'ARRÊT (11.11 11:15Z) — reprise après changement de modèle

Reprise au milieu du verdict d'u-app2. Rien de poussé n'a été refait.

**Ce qui a été fait depuis la reprise**
1. **Verdict u-app2 terminé, avec la cause et non le relais** (§22). Le cas ③ de `maDesign2/mq2-urlaub-escape` fait `imModal(APP.replace(ESC, ""))` ; `ESC` est une **chaîne**, donc `replace` n'ôte que la **première** occurrence. `App.jsx` en porte **une** à la tête (l.21935, dans `AntragModal`) et **deux** dans le wagon (l.**3601** + l.21935) : le `replace` ôte la mauvaise, `imModal` reste vrai, ③ casse. La l.3601 est l'ajout du wagon à `PasswordModal` — **son code est juste, c'est la sonde du banc qui vise la mauvaise copie.** Écartés comme causes : les 22520 lignes (① passe), le littéral `ESC`, et les deux JSON de sonde (mêmes blobs — ② passe). Les **deux** têtes d'u-app2 portent la même double occurrence : la cause est là dès la première fonte. Verdict …i2a5 → A.u-app2, copie …m0hi → A.chef-uniques.
2. **Tête du 31 : `bfb86552d9` → `d99c9d312f`**, et **huit sorties** que la file n'avait pas, dont **s-komm** et **s-index** (§23). Toutes sondées par contenu. **s-komm porte dix migrations, pas douze** comme l'annonçait son RENDU — les dix nommées.
3. **Deux wagons neufs mesurés et acquittés** (§24) : **l-woche v3** `c518b673c` — ses trois « conflits » sont l'effet du revert `bbf82f64d4` ; séquence vérifiée en objet détaché : défaire le revert (**propre**) puis fondre (**propre**). Et il **renverse** l'attente ⑫ d'un banc voisin `n320` au nom du Wortlaut 169 : examiné, **ce n'est pas un affaiblissement** — ce banc **se contredit lui-même** à la tête, son ⑦ affirmant déjà l'inverse sur la même clé `t14-ma-b`. **l-supakv** `14e4a6987b` — propre, aucune migration ; `20261111400300` mesuré **libre**.
4. **Quatre réclamations parties** (§25). Sur c-lohn1 la vérification a changé la demande : le runbook du groupe existe déjà mais ne cite aucune des deux clés.
5. **File du 32 mesurée contre elle-même** (§26) : **467 fichiers, tous distincts**, aucune collision de migration — et la limite écrite noir sur blanc : *disjoint en fichiers n'est pas sans risque*, les bancs tiers restent.

**Ce que j'ai corrigé chez moi**
- **Deux défauts d'outil** : `lot.sh` répondait encore « DEJA FONDU » là où le contenu était parti (il délègue maintenant à `fondu.sh`) ; un `sed` coupait sept caractères au lieu de huit et affichait `20261111423000` en `1423000`. Les relevés antérieurs ne sont pas touchés.
- **Une erreur de lecture, avant qu'elle ne sorte** : j'ai pris des commits de **fonte** pour des têtes de wagon, parce que les deux libellés de retrait ne désignent pas la même chose. Sondé sur un merge, le résultat est **partiel donc trompeur**. Repris sur les `^2` : net. C'est la **huitième règle**.

**Règles 7 et 8 ajoutées** à `outils-a-file/LISEZ-MOI.md`. **Outil neuf** : `outils-a-file/collisions.sh`.

**Reste, dans l'ordre** : (1) la tête finale du 31 → remesurer toute la file du 32 et la rendre à A.t32 ; (2) les réponses aux quatre réclamations ; (3) la décision du chef sur mon mandat (wagons seuls, ou aussi les FAUTE dont je mesure le correctif) et sur la mesure des bancs lecteurs, que je n'engage pas sans son mot.

## POINT D'ARRÊT (11.11 11:33Z)

Depuis le point précédent, la tête du 31 a bougé deux fois de plus (`d99c9d312f` → `9c454eceb4`) et **le résultat le plus important de la journée est sorti** : quatre wagons de la file du 32 ont une base **antérieure aux retraits**, et **aucun ne se signalait par un conflit**.

**Ce qui a été fait**
1. **Six verdicts** demandés par le chef, écrits au nom de A avec copie au chef (§31) : rev-notifications …s9dk, rev-todo …rj88, rev-verlauf …k1z4, rev-ln …j2be, rev-ma-design …9yfx → `M1.chef-revues` ; lot-d …bde5 → `M1.chef-lots`. Chacun porte le banc **localisé par moi**, et **quatre des cinq rouges sont sur un banc PARTAGÉ** (`src/lib/__tests__` ×2, `src/__tests__/lauf4` ×2) — ce qui valide la décision du chef sur les bancs lecteurs. Le cinquième, rev-todo, rougit un banc **qu'il apporte lui-même** : il ne l'a pas rejoué après son dernier commit.
2. **rev-chat n°4 marqué NE PAS FONDRE** (§30, …p879). Il a fusionné une base **antérieure au premier retrait** et porte **huit wagons sortis**, contenu présent : sa fonte remettrait **22 migrations** dont une seule est la sienne. **Son `merge-tree` n'avait qu'un conflit, sur le registre** : il passait presque sans bruit.
3. **La règle 11 appliquée aux 47 têtes de la file** (§33) : trois autres contaminés — **rev-statistik n°5** (quatre wagons sortis en entier), **lot-c** (rev-ln en entier), **rev-dispoteam** (une migration, train 33). Et six wagons **innocentés** par le même test, pour ne pas envoyer d'alerte inutile.
4. **Les seize sortis sont refondables** (§29) : « défaire le revert puis fondre » est propre pour douze, et les quatre qui coincent ne heurtent que le **registre** et le **banc d'ordre 31/32** — **aucun conflit de code dans la file du 32**.
5. **rev-ln est contenu dans rev-ma-design** (§27) : 77 blobs identiques. La cascade n'était la faute de personne, et le seul point à trancher est `22-ln.md` (garder la version rev-ln, qui porte le bloc PASSATION du parcours 032).
6. **Quatre réclamations** parties (§25) ; **l-woche, l-revue-b, l-supakv, l-f12, l-storage, c-lohn1 w4** mesurés contre la tête courante (§24, §32).

**Ce que j'ai corrigé chez moi, et c'est le plus instructif**
- **Trois faux positifs attrapés avant de les rendre** : la dépendance par **nom de base** (32 liens dont un vrai) ; « migration portée par plusieurs » prise pour « étrangère » (elle accusait s-komm, s-index et s-realtime de ce dont rev-chat n°4 était coupable) ; et la correspondance de propriété à prendre **la plus longue** (`423210_s_komm_chat_…` contient `_chat_`).
- **Deux défauts d'outil** : `lot.sh` disait « DEJA FONDU » là où le contenu était parti ; un `sed` coupait un chiffre de trop dans les numéros de migration.
- **Deux erreurs de lecture** : un commit de **fonte** pris pour une tête de wagon (règles 8) ; un `is-ancestor` lu comme « non » alors que l'objet n'était pas récupéré (règle 10).
- **Un point de relevé corrigé** : `308000` est `gf_fuehrerschein_pflegen`, donc à **rev-fuhrpark**, pas à rev-statistik.

**Onze règles** dans `outils-a-file/LISEZ-MOI.md`, **sept outils** tous paramétrés par la base.

**Reste** : la tête finale du 31 → relancer les sept outils et rendre la file complète à A.t32 ; puis la mesure des **bancs lecteurs**, autorisée par le chef mais **limitée** aux wagons touchant un fichier partagé (`src/lib/**`, `src/data/**`, `src/components/**`, `src/legacy/App.jsx`, `src/styles*`, `supabase/migrations`). Mandat confirmé : **wagons seuls**.

## POINT D'ARRÊT (11.11 11:57Z) — le 31 est en prod, le 32 est ouvert

**La base a changé deux fois** pendant cette passe : candidate `40295b7045`, puis **prod `d39850566f`** (= candidate + manifeste relu après la pose de 309000, 310000, 400200, 410000, 421000). Tout a été remesuré contre la prod.

**Quatre rendus à A.t32** : §34 la file complète (…egh2) · les **treize wagons à migration** (…rabv) · les **huit neufs** (…z478) · les **bancs lecteurs** (…wrhp). Copies au chef à chaque fois.

**Ce que ces mesures ont trouvé**
- **Quatre wagons à base pré-retraits** (§33), vérifiés sur **61 têtes** : rev-chat n°4, rev-statistik n°5, lot-c, rev-dispoteam. **Aucun ne se signalait par un conflit** — rev-chat n°4 en avait *un*, sur le registre, et aurait remis **huit** wagons sortis et 22 migrations.
- **Les seize sortis sont refondables** (§29) : douze propres, quatre qui ne heurtent que le registre et le banc d'ordre 31/32. **Aucun conflit de code.**
- **Trois recouvrements à ne pas fondre deux fois** (§39) : l-revue-b lot 4 ⊃ lot 3 · c-zeit w3 ⊃ w2 **mais w4 parallèle** · complément rev-verlauf ⊃ rev-verlauf. Et le conflit de **contenu** sur `bereiche.js` était lui aussi un **effet du revert**.
- **rev-ln : un seul wagon**, tête `57a0da56da`, et son bloc PASSATION est **périmé** (le parcours 032 est fait) — rectificatif de mon propre verdict (§34 F).
- **Le voisinage** (§40) : `storage.js` lu par **1975** bancs, `App.jsx` **en texte** par **771** dont **411** en `readFileSync`, `verlauf.js` 1032. `l-f12` modifie **seize** bancs partagés.
- **`63286234f1` est en prod** (§38). Risque contenu : Standard AUS, runbook et banc présents, un seul profil touché sous EIN. **Je n'ai pas levé l'interdiction moi-même** : je l'ai documentée et j'attends le mot du chef.
- **u-app2 a corrigé la sonde mot pour mot** comme mon verdict le prescrivait ; vérifié en lecture statique : ③ passe (§37).

**Quatre vérifications faites à la demande du chef** : le revert silencieux sur six têtes neuves (aucun), la contamination sur 61 têtes, les bancs lecteurs limités, et la refonte contre la prod.

**Quatorze règles**, huit outils. Les erreurs de cette passe, toutes attrapées avant livraison sauf une : l'envoi abîmé des sept demandes (règle 1, la mienne), renvoyé avec l'aveu ; un wagon perdu puis retrouvé dans le tableau des lecteurs (règle 14) ; deux faux positifs de propriété de migration ; une indentation cassée dans un outil.

**Reste, et rien ne me bloque** : les deux écarts à confirmer (s-chantier `421600`, la tête du wagon s-paie 5 qui porte `420500`), le mot du chef sur le marqueur `63286234f1`, les têtes neuves des quatre contaminés, les codes nus des quinze demandes, et les **deux runbooks d'interrupteur de c-lohn1** — seule chose qui empêche encore de poser ce wagon (§5).

## EN VEILLE (11.11 12:02Z) — ordre du chef

A.chef-train a accusé réception du §42 et **retenu ma recommandation** : A.t32 fond `11a953dc31` **en entier**, et `420400` reste **ausstehend, non posé**. Ordre : rester en veille, il appelle quand un wagon arrive. Donc **pas de battement, pas de sondage** : je ne relance rien de moi-même.

### Où en est le poste, pour qui reprend
- **Base du 32 : `origin/coord/train-ecrans-5 @05b3aff10f`** (prod + express 31b). Suivie six fois aujourd'hui : `bfb86552d9` → `d99c9d312f` → `9c454eceb4` → `40295b7045` → `d39850566f` → `05b3aff10f`.
- **Six rendus chez A.t32** : la file complète (…egh2) · les wagons à migration (…rabv) · les huit neufs (…z478) · les bancs lecteurs (…wrhp) · le delta de l'express (…thha) · s-paie (…56ja).
- **Consigne d'économie en vigueur** : remesurer **seulement les wagons neufs**, plus de passe générale.
- **Quatre wagons NE PAS FONDRE** jusqu'à tête neuve : rev-chat n°4, rev-statistik n°5, lot-c, rev-dispoteam — tous ont reçu la bonne base (`d39850566f`, et désormais `05b3aff10f`).
- **`INTERDITS` est vide** dans `lot.sh` : `63286234f1` a été gardé par A et retiré du marqueur sur ordre du chef.
- **Quatorze règles** dans `outils-a-file/LISEZ-MOI.md`, **huit outils** tous paramétrés par la base : `mesure.sh`, `lot.sh`, `fondu.sh`, `collisions.sh`, `dependances.py`, `refonte.sh`, `contamination.py`, `bancs-lecteurs.py`.

### Ce que j'attends, et de qui
| de | quoi |
|---|---|
| les quatre contaminés | une **tête neuve** ayant fusionné `05b3aff10f` |
| quinze porteurs | les **codes nus** des bancs voisins, sur l'arbre fusionné, après leur dernier commit |
| `M1.c-lohn1` | les **deux runbooks d'interrupteur** (`lohn:buero_freigabe_tueren`, `lohn:buero_korrektur_uhr`) — **§5**, seule chose qui empêche de poser ce wagon |
| `A.mig` | le mot sur `421600` (s-chantier), que le chef a incluse sous réserve |
| le chef | l'appel au prochain wagon |

## POINT D'ARRÊT — 32b rendu (A.file)

Mandat du chef : mesurer les wagons du 32b contre la base 32a `6a865cb45e`
(`a/train-32-chaine-31d-1111`), rendre la file ordonnée, signaler tout recouvrement avec
l'express flotte. **Fait.** Corps : `rendus-a-file/file-32b-ordonnee-6a865cb45e.md`, résumé au
§45 de `FILE-WAGONS.md`. Envoyé au chef, copie A.t32.

État pour qui reprend :
· Base 32a `6a865cb45e` = 31d `de7f5f5c93` + un commit d'artefacts ; prod `eadc4e6a19` ancêtre.
· Douze wagons mesurés. **Ni contamination ni collision deux à deux.**
· Les deux « revert du revert » (`5eb26ef303` c-antraege, `bbf82f64d4` l-woche) étaient **déjà
  dans la base** (`350579ace6`, `d3b99381a2`) : sondes de contenu FONDUES.
· Six têtes de branche en surensemble des hashes du bus → têtes prises, les deux données (règle 17).
· File : cueillette `970706d356` (cherry-pick) · rev-bestaetigung `c18ad50fc6` · rev-ketten
  `f2fe655b45` · rev-abschluss `93b77b61b0` · rev-durchfuehrung `2d2372d33b` · c-antraege 2
  `8f2c193b22` · l-revue-c `53d71272f6` · l-woche `c59d957629` · s-chantier-2 `f49ad52daa`
  (REGISTRE) · rev-verlauf `a1b35206fd` (REFONTE propre) · lot G `e4668b7f92` (2 conflits) ·
  lot L `d593353820` (conflit au revert, arithmétique de banc : 74).
· Hors file : lot D `ae368f2b0b` BLOQUÉ (faute non corrigée, branche figée 01:19Z) ;
  **c-kraft `7b205162c8` SORTI de la file — il est la base de fusion de `m2/express-flotte-1111`
  `157fc74581`, 52 des 53 fichiers communs identiques au bit, merge-tree PROPRE.**
· Tranché : 421940 passe sans interrupteur (§5 non engagé) ; la cause du retrait de rev-verlauf
  est tombée ; celle du lot L est réparée par `23f2bab1f6`.
· Non tranchable par git, remonté : `lauf500.familie10:312` n'est pas un chemin du dépôt.
· Outil neuf : `outils-a-file/file32b.py <base> nom:hash …`. Règles 17 et 18 ajoutées au LISEZ-MOI.
· Aucun geste staging ni prod, rien poussé hors `a/file-1111`.

## POINT D'ARRÊT — delta 32b rendu (A.file)

Second lot du chef mesuré contre `a/fix32a-1111 @4d5b4ea993` (= `6a865cb45e` + le fix32a
papierkorb). Delta rendu : `rendus-a-file/delta-32b-4d5b4ea993.md`, résumé §46 de `FILE-WAGONS.md`.

· Six têtes en surensemble remplacent celles du §45 ; c-dokumentation et c-components neufs ;
  c-lohn1 `116d996553` ⊂ `735d19d661` (un seul objet).
· **Rectificatif envoyé** : lot L n'est pas `n: 74` mais **`n: 76`**, quatre déclencheurs —
  mig32-pret porte le banc de 73 à 75 avant lui. Règle 19.
· **mig32-pret `24fe7be6a5` réadmet s-realtime** (426000) avec la faute réparée par `83f363c781` :
  décision au chef, c'est son retrait. Il ne contient pas la tête de s-chantier-2 (`421950`) :
  mig32-pret puis `f49ad52daa`, merge entre les deux PROPRE.
· **lot-c-sid `c675861807` porte une copie périmée de 107000** (13 lignes de moins : le bloc
  `tabellen_klassen` de la garde ① wache1) — la faute du lot D, et aucun conflit ne la signale sur
  ce fichier. La version du lot G gagne. Règle 20. Autre conflit réel : `klaerung.js`.
· **Blocage §5 de c-lohn1 levé** : `docs/schalter/lohn-c-lohn1-1111.md` couvre les deux
  interrupteurs (l.19 `buero_freigabe_tueren`, l.23 `buero_korrektur_uhr` portée « Lohnbetrag »).
· HOTFIX-FLOTTE lib `ca89046c48` : dans l'express flotte, pas dans c-kraft — hors file, confirmé.
· Toujours sans porteur : lot G (fenêtre archivée 12:35Z), lot D (branche figée 01:19Z).
· Règles 19 et 20 ajoutées. Aucun geste staging ni prod, rien poussé hors `a/file-1111`.

## POINT D'ARRÊT — mig32-pret tête finale mesurée (A.file)

Chef : s-realtime RÉADMIS (condition A.mig sur 426000–426200), 107000 du lot G gagne, c-lohn1
prêt, ordre retenu. Tête finale `3b98db8ee9` mesurée : §47 de `FILE-WAGONS.md`, corps
`rendus-a-file/delta-mig32-pret-3b98db8ee9.md`, rendu au chef.

· Avance rapide réelle (0/3), mêmes 14 migrations, fonte PROPRE, 58 → 60 fichiers.
· **`n: 76` pour le lot L TIENT** : le banc c-eventlog est identique entre les deux têtes (`n: 75`
  absolu). Le « compte relatif » du rejeu est un autre banc (`m2-s-realtime/app-state-stempel`),
  passé de `[72, 73]` absolu à `n === v + 1` — la bonne forme.
· `ln-appelants` `it.fails` → `it` légitime : rev-ln `9047ae811d` est ancêtre de la base (pas de la
  prod), lecture par tranches présente dans l'arbre.
· `NACH_32` : une entrée ajoutée, `20261111424010`, 49 → 50.
· `421950` toujours seulement dans s-chantier-2 `f49ad52daa` → mig32-pret puis la tête, merge PROPRE.
· Reste en attente d'un porteur : lot G (fenêtre archivée), lot-c-sid (rebase + copie de 107000),
  lot L (`n: 76`), lot D (faute non corrigée).
· Aucun geste staging ni prod, rien poussé hors `a/file-1111`.

## POINT D'ARRÊT — delta prod 31f rendu (A.file)

Base : **prod 31f `391e5d4592`** (= prod 31d + 2 commits ; l'assemblage du 32 n'y est PAS, ni
`4d5b4ea993` ni `6a865cb45e` ne sont ancêtres). §48 de `FILE-WAGONS.md`, corps
`rendus-a-file/delta-31f-391e5d4592.md`.

· Trois wagons neufs, tous **PROPRES** : lot L `70fcdfe599`, c-zeit w6 `1840d4e856`, lot-j doku N+1
  `e37da43c46`. c-zeit w6 n'a aucune collision avec rev-durchfuehrung `74b50e79c4`. lot-j doku N+1
  **contient déjà le lot J** (`0a641a8baa` ancêtre) et l'ancienne collision `109000` × `422000` ne
  peut pas revenir (422000 absente partout ici).
· **mig32-pret `3b98db8ee9` porte le revert du lot L** : dans les deux ordres de fonte, `111500`
  finit absente — et dans l'ordre « lot L puis mig32-pret », **sans aucun conflit pour le
  signaler**. Recommandé de le faire rebâtir sans ce revert. `419500` est le même blob chez les deux.
· **Lot L : garder `n: 73`** (juste sur cette base : prod à 72 + le sien), et passer au **compte
  relatif** comme mig32-pret l'a fait pour son propre banc (`aed5fbe75b`). Rectification assumée,
  envoyée en URGENT au porteur ; aucun chiffre neuf demandé.
· À faire lire : `lot-j-doku-n1` et le lot L fusionnent **sans conflit**
  `src/__tests__/rechte/zurueck-auf-27-10-entscheide-pglite.test.js` (trois blobs distincts).
· Outil : filtre d'artefacts élargi à `docs/AUTOPILOT/**.json` **et** compteur de conflits filtré.
  Règles 21 et 22 ajoutées.
· Toujours sans porteur : lot G, lot-c-sid, lot D. Aucun geste staging ni prod.

## POINT D'ARRÊT — remesure sur la prod 3ec56f5625 (A.file)

La 32a est **posée en production** : `coord/train-ecrans-5 @3ec56f5625` est la base du 32b. Elle
descend de prod 31f, fix32a et 32a, et porte les reverts (lot L `c17c9097a4`, lot D `d1098b19e0`,
rev-verlauf `0a7e40a0e2` + `9e38f117b9`). §49 de `FILE-WAGONS.md`, corps
`rendus-a-file/remesure-32b-3ec56f5625.md`.

· Banc c-eventlog de la base : **`n: 73`**. `109000` est désormais dans la base → lot-j doku N+1
  n'ajoute plus de migration.
· Douze wagons PROPRES ; trois en REGISTRE seul (mig32-pret, lot-j doku N+1, s-chantier-2) ;
  rev-verlauf et lot D en REFONTE PROPRE (lot D reste bloqué par sa faute, branche figée) ;
  lot G et lot-c-sid en conflit réel, sans porteur.
· **ORDRE B retenu** : mig32-pret, puis revert du revert `c17c9097a4`, puis la tête du lot L
  `70fcdfe599` — le banc c-eventlog conflicte **une** fois au lieu de deux. À cette marque :
  **`n: 76` et l'UNION des cinq contrôles de noms** (trg_17, trg_99z, trg_99_app_state_datei_vorkommen,
  trg_16, trg_98). Ma résolution mécanique perdait trois des cinq : règle 23.
· Mon §48 (« mig32-pret et le lot L ne tiennent pas ensemble ») valait contre la base 31f, qui ne
  portait pas le revert. Corrigé par le chef, remesuré : règle 24.
· Le chef **adopte le compte relatif** pour les bancs de wagon ; `zurueck-auf-27-10` va à A.mig.
· Règles 23 et 24 ajoutées. Aucun geste staging ni prod, rien poussé hors `a/file-1111`.

## POINT D'ARRÊT — 32b tranché, retour en veille (A.file)

Chef 14:20Z : ordre B et l'union des cinq noms retenus et transmis à A.t32 ; lot-j doku N+1 et
rev-verlauf entrent ; compte relatif adopté pour les bancs de wagon. §50 de `FILE-WAGONS.md`.
Base du 32b : prod `3ec56f5625`. Plus rien à mesurer de mon côté.

Ce qui attend encore un porteur : lot G `e4668b7f92`, lot-c-sid `c675861807`, lot D `ae368f2b0b`.
Vingt-quatre règles au `outils-a-file/LISEZ-MOI.md`. Outils : `lot.sh`, `fondu.sh`, `mesure.sh`,
`collisions.sh`, `refonte.sh`, `file32b.py`, `dependances.py`, `contamination.py`,
`bancs-lecteurs.py` — tous prennent la base en argument.
En veille : j'attends des wagons neufs. Aucun geste staging ni prod.

## POINT D'ARRÊT — deux mesures sur 13cacc9b89 rendues (A.file)

Base : `a/train-32b-assemblage-1111 @13cacc9b89` (292 au-dessus de la prod `3ec56f5625`, lot L
fondu, mig32-pret pas encore). §51 de `FILE-WAGONS.md`, corps
`rendus-a-file/deux-mesures-32b-13cacc9b89.md`.

· **l-revue-b `182ee18bf5`** : PROPRE, 42 fich, zéro migration, aucune collision, **aucun
  recouvrement** (les trois fontes faites sont ancêtres de la tête). Mais ce sont les **lots 3 à 13**,
  pas 10–13 : seul le lot 2 est dans la base. Onze lots, n°16 à n°47.
· **rev-dispoteam `d57a246b18`** : **ne se cueille PAS seul** (5 conflits ; dépendances listées, la
  principale étant mod-dispoteam 13 `f453399977`). Le commit **n'ajoute aucune migration**. Fondu
  **en pointe** : **un** conflit réel (`AlleMitarbeiterKanal.jsx`, LOT M contre rev-chat 16) + le
  registre, 122 fich, une migration (`208000`, même blob que lot-c-sid). **La contamination
  `a8927acd0e` est APRÈS le correctif** (513 commits jusqu'à la tête) : couper à `d57a246b18`
  l'évite. Recommandé : le fondre comme wagon, pas le cueillir.
· Règle 25 ajoutée. Aucun geste staging ni prod, rien poussé hors `a/file-1111`. En veille.
