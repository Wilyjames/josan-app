# Tableau des fenetres du LAUF 4, tenu par l'adjointe 2

**Tour 1, 13.10.2026.** Base epinglee de ce tableau : socle `72fb3858a`
(thermometre 2727/7267, 37,5 %). Base du train 2 de PLAN_TAG : `439002bca`.
Le depot est partage entre tous les worktrees : `origin/v2-socle` bouge des
qu'une fenetre fetche, donc chaque ligne porte sa base ou elle ne vaut rien.

Mandat : aucune fenetre ne doit rester sans travail. Je ne tranche rien.
Contenu, registre signe, oracle, production, le propriétaire : tout remonte a la
coordination (fenetre « Etat du test »).

## Partage avec l'adjointe 1 (PLAN_TAG), convenu sans correction

PLAN_TAG : trains de fusion, avant fonte avec l'Assistant, etapes mecaniques
qu'elle depeche. Moi : recensement des trente fenetres, fenetres cloud au
repos, relance de toute fenetre qui rend sans suite.

## Canal de retour des fenetres cloud, valide par la coordination

Une fenetre cloud recoit mes messages et ne peut repondre a personne. Donc
chacune ecrit sa ligne d'etat a chaque push dans
`docs/AUTOPILOT/VT2609/LAUF-4/TABLEAU/<lot>.md` sur SA branche :
EN MAIN / RENDU / BLOQUE, quoi, la date, le hash. Je lis par fetch.

## Les trente fenetres

### Local (6)

| Fenetre | Etat | Etape |
|---|---|---|
| Etat du test (coordination) | occupee | train 2 en cours, pose, toutes les decisions |
| PLAN_TAG (adjointe 1) | occupee | file du train 3 mesuree, quatorze branches |
| M3 Phase D, l'ecran a blanc | occupee, bridee par la RAM | trois passes pretes (einsatzleiter 20, master 16, p-vt2609-m01 6), attend le signal de la coordination |
| M7 Les invariants du soir | occupee, rien de bloque | ecrit le banc vitest de `porte6-maigrir.mjs`, joue apres l'annonce de l'Assistant ; quatre bancs de garde a rejouer quand la machine respire |
| Deploiement JOSAN Assistant | hors de mon tableau | Assistant d'avant fonte, canal direct de la coordination |
| Einsatzleiter manual shift confirmation | hors de mon tableau | lot 10 PRODUCTION, le propriétaire seul |

### Cloud, depechees par moi au tour 1 (12)

| Lot | Etape depechee | Qui l'a dite |
|---|---|---|
| K1 | carte porte vers table/rpc, PRIORITE UN, elle bloque K4, partielle si besoin | coordination |
| K2 | `fuerEcran` ignore par le comparateur + repli muet de `pfadLesen` quand l'oracle cite est introuvable, ancres au CONTENU, puis rejeu des 5175 | ma file |
| K3 | contre preuve du verrou de mois sur toutes les portes ecrivantes, option 3 | coordination |
| K4 | `eingabe.basis` depuis la carte de K1, `zelle/vorher` ; le reetiquetage mitarbeiterEntfernt est a PLAN_TAG | ma file |
| K5 | v3 du 26.11, avec l'avertissement `plan:index` vide dans ce monde | coordination |
| K6C | ses jours (07 et 08.12) | coordination |
| K8 | v3 des 28 et 29.11 | coordination |
| K9 | lot DSL + `data-geste` appris par le juge et l'executeur, braucht/refus (il relache CET), requalification des 242, J0 --trocken en dernier | coordination |
| K11 | sa ligne d'extension WINTERTAGE | coordination |
| K13 | sa ligne d'extension WINTERTAGE | coordination |
| CET | gabarits W07 et suivants ; destructifs et 5 Fuhrpark RETENUS jusqu'au signal de K9 | coordination |
| F1 | six portes remesurees sur la tete neuve + checklist residuelle, hash obligatoire | coordination |
| F2 | etape mecanique : `git checkout 439002bca -- docs/AUTOPILOT/VT2609/LAUF-4/JOUBAR-TABELLE.json`, commit, ne plus regenerer ; plus le hash dans la table | PLAN_TAG me l'a passee |

### Cloud, etat exige sans travail neuf (3)

K6, K6A, K6B : la coordination ne les a classees ni rendues ni en main.
Consigne stricte : si le lot est rendu et signe, elles ecrivent RENDU et
s'arretent. Une fenetre dont le lot est signe ne doit pas s'inventer du
travail dessus.

### Cloud, anti rechute (3)

K7, K16, K16V travaillent. Consigne : ligne d'etat a chaque push, et
PROPOSITION de suite quand elles rendent, au lieu de retomber au repos.

### Cloud, non touchees par consigne (5)

K0, K10, K12 : rendues et signees. « Quittance du socle » : signal de la
coordination apres la poussee du train 2. « Controle Playwright » : standing,
a deja les pieges.

## Les signaux que je tiens

1. K9 ecrit « braucht/refus rendu » dans sa ligne d'etat, et je relache
   nommement CET sur ses destructifs et ses 5 Fuhrpark.
2. K1 livre sa carte, et K4 peut poser `eingabe.basis`.
3. K2 ecrit « correctif rendu », et la coordination ouvre M4 pour le retri
   des 785.
4. La RAM repasse au dessus de 500 Mo, et M3 peut jouer ses trois passes
   apres les cinq lectures de `p3-lectures-cloud`.

## Ce qui va dans chaque brief, sans exception

- Jamais de pose sur v2-socle : seule la coordination pose. Les lots livrent
  leurs SOURCES, les artefacts naissent a la pose, un fichier fabrique
  appartient a son poseur.
- Un fichier partage se LIT avant d'etre ecrit. La porte 6 detruite cette
  nuit (226 elements sous la signature de le propriétaire) vient d'une ecriture sans
  lecture.
- Preuve d'ecran : la livraison porte DEUX LIGNES ou l'Assistant la classe
  NON VERIFIABLE. Comment Vite a ete lance (par URL dans son propre arbre,
  jamais par nom) et le marqueur releve AVANT la mesure, avec son compte.
- Le checkout principal de la machine est a `4fb68befc`, 2 082 commits de
  retard, `App.jsx` modifie hors commit. Une preuve prise par ce chemin parle
  d'une app du 07.10.
- Un geste ecarte porte son MOTIF. Une source absente et un zero ne disent
  pas la meme chose. Jamais le mot de passe de campagne dans un fichier ni
  dans un message.

## Atelier

RAM mesuree par moi au tour 1 : 0,29 Go libres sur 7,21, vingt processus
claude. Plancher de M3 : 500 Mo. Aucune mesure d'ecran locale ni banc lourd
ne part de moi tant que la RAM n'est pas rendue, et j'annonce avant. Un banc
lourd a la fois sur la machine.

## Trois chiffres de thermometre qui datent au lieu de se contredire

2727/7267 sur `72fb3858a` (coordination), 2688/7267 sur `0e7437f88`
(F2, `ba306be54`, 12.10 22:35), 2657/7236 sur `3b96d032b` (F2, 12.10 21:51).
Consigne renvoyee a F2 : epingler le SHA au debut d'une mesure et ecrire la
base dans la table elle meme.

---

# Tour 1 bis, meme journee, apres validation de la coordination

## Ce que la coordination a valide point par point

K6B : conduite validee, elle n'est pas rendue a la file de la coordination.
K9 : mon ordre tient (braucht/refus devant parce qu'il relache CET, inversion
permise si les 242 sont plus courts, les deux avant le J0). Canal cloud a
double sens : adopte, j'exige les deux, page TABLEAU et reponse directe.

## Modeles, clause 548

Les fenetres cloud ont toutes ete commissionnees sous la clause 548 : Sonnet 5
ou Opus 5, JAMAIS 5.5, ecrit dans leurs briefs. Elles ne sont pas mesurables
depuis une fenetre locale. Mesure locale faite par moi : coordination sur
`claude-fable-5`, PLAN_TAG, M3, l'Assistant, le lot 10 et moi sur
`claude-opus-5`, M7 sur `claude-sonnet-5`. Aucune fenetre locale sur Opus 5.5.
La coordination repond elle meme a le propriétaire sur ce point.

## Mouvements du tour 1 bis

| Fenetre | Mouvement |
|---|---|
| K6B | a rendu, PUIS M'A CORRIGEE et elle avait raison : son « dont #v3 : 0 » voulait dire zero v3 parmi les a-reprendre, pas zero v3 existant. Mesure dans les fichiers eux memes (commit `2e1028fbf`) : 126 gestes v3 le 05.12, 141 le 06.12, 151 le 09.12, jouables a 100 %. Ses jours sont CLOS. Redepechee sur un lot neuf : relever les defauts que la maison DECRIT sans les avoir corriges dans `scripts/v10/schirm/proben/`, un par ligne avec verdict CORRIGE / NON CORRIGE / INDECIDABLE et sa preuve, interdiction de corriger |
| M7 | lot PRIORITAIRE place par moi : correctif de perte de donnees du Buero (`bueroRepository.eintragen` efface les lignes corbeille a chaque reecriture de `state:buero`), tous les ecrivains de `BUERO_KEY`, banc temoin obligatoire, entree BEFUNDE au registre (trouve par CET le 13.10). Ordre : finir le banc de la porte 6, ecrire le Buero pendant que la RAM manque, jouer les deux bancs un a la fois et annonces |
| K12 | depeche malgre son lot rendu, sur du travail NEUF : sa table capte-t-elle les `data-testid` PARAMETRES (`"bericht-setz-" + statut` pour `koordinationRepository.berichtStatusSetzen`) ? Meme famille que les dix portes `dossier.geste` prouvees par K16V |
| K16V | continue son paquet 4 sur les 48 restantes, proposition validee par la coordination, ne pas lui ecrire |
| CET | retient en plus ses gabarits `eintragen` et `monatPruefen` jusqu'a la pose du correctif Buero |

## Signaux que je tiens, mis a jour

1. K9 ecrit « braucht/refus rendu » : je relache CET sur ses destructifs et ses
   5 Fuhrpark.
2. K1 livre sa carte : K4 pose `eingabe.basis`.
3. K2 ecrit « correctif rendu » : la coordination ouvre M4 pour le retri des 785.
4. La coordination pose le correctif Buero de M7 : elle relache elle meme les
   gabarits `eintragen` et `monatPruefen` de CET.
5. La RAM repasse au dessus de 500 Mo : M3 joue ses trois passes, M7 joue ses
   deux bancs, un a la fois et annonces.

## Gisement signale a la coordination, pas encore depeche

La maison DECRIVAIT le defaut du Buero sans l'avoir corrige
(`scripts/v10/schirm/proben/be/lohn-3.mjs`). Si d'autres sondes de
`scripts/v10/schirm/proben/` decrivent des defauts jamais corriges, c'est un
gisement de lots prets, et K0, K10, K12 sont libres pour le relever sans
toucher a leur registre signe. En attente de la reponse de la coordination.

## Ecart remonte a la coordination, non tranche (tour 1 bis)

K6B mesure que les 34, 76 et 37 gestes « a reprendre » de ses trois jours sont
ENTIEREMENT `#kontrolle` (K4) et `#deckung` (K10). Or K10 est classe RENDU et
signe. Soit ces `#deckung` sont couverts et le reste est un chiffre perime,
soit K10 porte du travail residuel et son lot n'est pas clos. Je ne rouvre pas
un lot signe : decision de la coordination.

## Lecon de methode du tour 1 bis, a reemployer

K6B a compte dans les FICHIERS, pas dans le resume du juge, et c'est ce qui a
mis mon erreur de lecture au jour. Un resume de juge n'est pas une mesure. Et
mon erreur venait d'avoir lu un « 0 » sans demander de quoi il etait le zero :
un nom qui ne dit pas ce que la valeur est se lit de travers.

---

# Tour 2, 13.10.2026, apres les trains 3 et 4

Tete du jour : `4a89e62de` (train 4 : les cinq preuves de la porte 3 posees au
registre, le balayage de l'adjointe, K5, K6B, K9, K11, F2, M3). Avant lui
`4c83a3bef` (thermometre 2857/7278, 39,3 %) et `33caaf404` (train 3).
RAM a l'ouverture de la file des bancs : 950 Mo libres sur 7 384, plancher 500.

## La file des gros bancs, que j'arbitre

① banc temoin du Buero (M7) : EN COURS, joue sur `4a89e62de` (merge
`94f2eaccf`). M7 joue d'abord la version PRE-correctif pour prouver que le banc
echoue a la DEUXIEME ecriture, puis la corrigee pour le vert.
② `porte6-maigrir` (M7, sa dette du soir).
③ les quatre bancs CET (verificateur d'avant-fonte).
④ la suite complete de « Quittance du socle » sur `4a89e62de`.
Un seul gros banc a la fois, chacun annonce avant et apres.

## Carte des retenues, corrigee par CET

- Les six DESTRUCTIFS (`backup.dashboardsZuruecksetzen`,
  `backup.adminProtokolleLoeschen`, `backup.backupWiederherstellen`,
  `baustelleCascade.verwaisteBaustellendatenBereinigen`,
  `materialRepository.bewegungenLeeren`,
  `notationRepository.regelnZuruecksetzen`) n'attendaient PAS K9 : ils
  attendent que K4 re-tague leurs essais d'ecran en seance finale du 07.01,
  `backupWiederherstellen` en tout dernier. Signal de K4 ou de la
  coordination, jamais de moi.
- `eintragen` et `monatPruefen` attendent la POSE du correctif Buero par la
  coordination, pas le vert de M7.
- Ce qui attendait K9 est POSE : paquet 5, `f7d12bd2a`, +21 jouables, zero
  regression, 27.11 de 116 a 121.

## Doctrine d'ecran, consolidee (a citer dans chaque brief)

1. Toute seance repart d'un ARBRE A JOUR et nomme le hash de l'arbre JOUE en
   plus du socle de reference.
2. Le controle par marqueur est JUSTE sur une source ou un Vite de
   developpement (marqueur avec son COMPTE) et FAUX sur un `dist` : trois
   paquets differents lisent tous 0,0,1,0, le minificateur mache ces noms. Sur
   un bundle, l'identite se prouve par le nom du MORCEAU D'ENTREE
   (`index-XXXX.js`), a defaut par les litteraux via
   `scripts/v10/lauf4/harmonie/paquet-servi.mjs --base <url>`, avec la mention
   que la preuve est de LIGNEE et pas d'identite.
3. Le paquet se date PAR HTTP sur l'adresse ou la mesure ira, jamais depuis un
   dossier sur le disque.
4. `preview_start` par NOM sert l'arbre principal (a `4fb68befc`, 2 082
   commits de retard, `App.jsx` modifie hors commit) : Vite par URL dans son
   propre arbre.
5. `?dev=dispo` ouvre un choix de profil, zero ancre : choisir le profil
   d'abord.
6. Un voile intercepte les clics : la fiche du Datencenter (`modal-bg`) rend le
   menu inatteignable tant qu'elle est ouverte, on referme par le « × »
   (`setAnsicht(null)`, pur fermer).
7. Regarder CE QU'EST une ancre avant de la cliquer : une ancre qui n'est ni
   bouton, ni lien, ni champ est le PANNEAU et non le geste, et sa presence
   seule vaut constat. `plan.import-vorschau` EST le fond de modale et son
   clic REFERME ce qu'on voulait ouvrir.
8. Cliquer pour prouver une ancre est un REFUS (plus une reserve) pour cette
   famille de verbes : ja, nein, ausfuehren, senden, speichern, anlegen,
   loeschen, bestaetigen, abrechnen, melden, freigeben, buchen, absenden,
   starten, uebertragen, zuordnen, erfassen, abschliessen. Voie sure : un
   ordre volontairement incomplet (`verfuegbarkeit-fragen` exige une personne
   et rend `.fehlt` sans bouton d'execution).
9. Temps de chargement : 2 a 5 s au cloud, 110 s provisionnes en local. Une
   seance rapide au cloud n'est pas suspecte, en local elle l'est.
10. Les COMPTEURS des bancs partages de `src/__tests__/lauf4` se recalibrent A
    LA POSE par recompte independant, jamais dans une branche de lot.
11. Chiffre fantome a ne plus citer : « 777 sur 779 ». Le vrai recompte est
    822 TESTS, trois rouges reels, zero regression.

## Dispatches du tour 2

| Fenetre | Etape |
|---|---|
| K4 | cablage `FAKTEN.ansicht`/`.anker` dans `geste()` + correctif `objektLesen` (son generateur, decision signee de la coordination apres le refus de permission de K6A), juste derriere la carte de K1 ; plus `eingabe.basis` des que K1 livre |
| K6A | relevé en lecture seule : les appelants d'ecran de `bestaetigungRepository.antwort` et `planungRepository.writeWeek`, et si un chemin d'interface peut ecrire dans un MOIS CLOS. Verdict ATTEIGNABLE / NON ATTEIGNABLE / INDECIDABLE avec les lignes |
| K8 | les 101 trous de `PROFIL-TAGE`, cause par trou (jour sans geste pour ce profil, ou geste jamais ecrit) |
| K11 | APPLIQUER la liste signee des 226 dans le plan v4 (`ausschluesse.angewendet` vide, mesure de F1) ; F1 verifie apres |
| K16 | les 489 « schirm hors inventaire », par porte et par cause (vue absente de l'inventaire OU nom fautif), plus une proposition de levier chiffree |
| F1 | les treize entrees VERGLEICH en trop, mesurees sur `4a89e62de`, plus la re-mesure de ses six portes |
| K6B | gisement des sondes, par tranches ; ne pas recompter les 34/76/37 (K10 reste clos, leur requalification passe par CET, K9 et K4) |
| P3-LECTURES | catalogue des voiles et catalogue des voies sures ; en attente de la decision sur les trois passes de M3 |
| Quittance | prepare la suite complete sur `4a89e62de`, part sur mon signal, quatrieme de la file |
| M3 | les 45 ancres des 42 portes relues a sa tete ; ecrit le brief des trois passes que `p3-lectures-cloud` jouera |
| K3 | servi par la coordination : jalon quotidien complet (19 compteurs x 21 jours) puis les gestes decrits non joues du 15.12 ; son option 3 reste armee pour le correctif K2 |

## Decisions de la coordination sur mes sept questions

① relevé VERGLEICH : oui, sur la tete du jour. ② les 226 : K11 applique, F1
verifie. ③ K6A : position validee et signee, on ne contourne JAMAIS un refus ;
si le classifieur de K4 refuse aussi, ca monte a le propriétaire et pas a une
troisieme fenetre. ④ K6C « en attente d'un humain » : remonte a le propriétaire, son
approbation seule. ⑤ les trois passes de M3 au CLOUD : oui, M3 garde la
conduite et la garde de provenance, `p3-lectures-cloud` execute, arbre a jour
et pieges dans le brief. ⑥ les rendues : chacune a son relevé (ci-dessus).
⑦ K10 reste clos.

---

# Tour 2 bis : la grille d'ecran a trois barres, et deux de mes fautes

## La grille du verificateur d'avant-fonte, tranchee (mot pour mot)

① Source ou Vite de developpement non minifie : marqueur avec son COMPTE,
inchange. C'est ce qui rend la porte 3 valable.
② Dist construit, barre HAUTE : le nom du MORCEAU D'ENTREE,
`index-<empreinte>.js`, releve sur ce qui est SERVI et compare au
`dist/assets/` de son arbre. Seule preuve d'IDENTITE.
③ Dist construit, barre BASSE : les litteraux via
`scripts/v10/lauf4/harmonie/paquet-servi.mjs --base <url>`, accepte MAIS avec
mention obligatoire « preuve de lignee, pas d'identite » PLUS le morceau
fouille.
Couperet : une livraison qui prouve son sol avec les quatre anciens marqueurs
sur un bundle est NON VERIFIABLE, pas vérifiée.

**Quatrieme piege** : un litteral absent du morceau d'entree n'est PAS un
litteral absent. Le dist porte 245 fichiers js ;
`josan:wochenplan:dichte` est dans l'entree, `josan:assistent:stimme` vit dans
`stimme-BLUJ_Aua.js`, `kamera_verweigert_android` dans
`MaterialScan-SozNuSa6.js`. Et `paquet-servi.mjs` s'arrete au PREMIER marqueur
vu (`if (vus.length) break;`), donc un morceau charge dynamiquement plus
profond lui echappe.

**A ne pas « corriger »** : dans `P5-A-OUVRIR.json`, le `socle_reference` des
cinq preuves de la porte 3 porte `33caaf404` alors que le socle est a
`4a89e62de`. C'est CORRECT : il DATE la mesure, il ne pretend pas la rejouer.

## Deux fautes de moi, corrigees par les fenetres elles memes

1. J'ai rediffuse le controle par marqueur sans sa correction a plusieurs
   fenetres. Rattrapage nominatif fait : P3-LECTURES, K16V, K7, plus la forme
   juste chez F1, CET et K9.
2. J'ai demande a « Quittance du socle » un chiffre de THERMOMETRE dans une
   quittance de vitest. Elle a refuse avec raison : vitest ne produit pas le
   thermometre, l'instrument est `scripts/v10/lauf4/deckung-plan.mjs`, et les
   7 278 sont les gestes du plan. Demande retiree.

## Ce qui est vert, ce qui attend

- BUERO : banc temoin VERT 6/6, joue sur `4a89e62de` (merge `94f2eaccf`),
  correctif `6469dbf6f` + correctif de test `27a6ed8b6`. Preuve dans les DEUX
  sens : rejoue sur le parent `d6f3f4e9b`, 4 temoins sur 6 rougissent chacun
  sur sa paire de deux ecritures, motif « Eintrag nicht gefunden » ; correctif
  restaure, diff verifie nul, 6/6 verts. Un banc qui n'a jamais echoue ne
  prouve rien. La POSE est a la coordination : c'est elle qui relache
  `eintragen` et `monatPruefen` de CET, pas moi.
- Constat en chemin, remonte comme constat : `pruefungAufheben` exige `rolle`
  sans detour alors que `loeschen` et `wiederherstellen` acceptent `null`.
  Asymetrie de contrat entre portes voisines du meme module.
- File machine : ① Buero FINI, ② `porte6-maigrir` en cours (M7),
  ③ quatre bancs CET (verificateur), ④ Quittance, PRETE et en attente. Elle
  tourne dans le cloud et ne dispute aucune RAM : question posee deux fois a
  la coordination, elle arbitre.

## Gisement des sondes (K6B), deux NON CORRIGES remontes

`inventarFeld` (zero appel dans un `.jsx`, l'ecran edite par
`inventarSpeichern`, aucun banc par l'ecran) et `reAufGleicheBaustellen`
(verifie champ par champ : `e.anr` n'existe pas, le champ reel est `e.anrs` ;
`e.tage` est une liste d'indices numeriques, pas d'objets ; zero banc meme en
apparence). Cinq autres CORRIGES avec preuve. K6B a signale lui meme que son
balayage de depart etait sensible a la casse : 231 fichiers portent le mot et
non 70, 50 la phrase precise et non 20 ; ses lectures detaillees utilisaient
deja `-i`, donc le lot 1 tient.

---

# Tour 3, 13.10.2026 (trains 5 a 7)

Tete du jour : `cf4e1f9a9`. Elle a bouge sept fois dans la journee
(`72fb3858a` → `33caaf404` → `4c83a3bef` → `4a89e62de` → `1f287c523` →
`cf4e1f9a9`). Toute mesure vaut POUR SON HASH : on date, on ne rejoue pas.
Trente huit fenetres au tableau (les six sessions Sonnet de CET, S1 a S7, sont
sous SON commandement, je ne les depeche pas).

## Deux lots majeurs ouverts

**K16, le levier des 266** (127 gestes sans aucune ancre, 95 sur une porte hors
Gate Sweep, 44 a ancre non distinctive) : poser des ancres dans l'app, module
par module, `anwesenheit.fahrtStatusMelden` (78) puis la grille du Wochenplan
(30). Exigence ajoutee par la coordination : le SCHEMA DE NOMMAGE est propose
par K16 et verifie par PLAN_TAG AVANT la pose (jour + champ + ligne pour la
grille), parce qu'une ancre est un quasi-registre et que la grille du Kasten
echoue aujourd'hui pour cette raison exacte. Banc de rendu par ancre posee,
discipline M7.

**La loi des trois formes, EN UN SEUL TRAIN** : `data-anker`, `data-testid` et
`data-geste` sont tous trois des ancres de l'app. K9 prend le juge et
l'executeur, K12 les deux sources declarantes (`BerichtEingang.jsx` d'abord),
PLAN_TAG coordonne la fusion. Deux moities de loi a deux trains = une loi
fausse pendant un train.

## Ce que K12 a deplace

Ce n'est pas la PARAMETRISATION qui bloque, c'est l'ATTRIBUT : la source
declarante sait deja lire une ancre construite, meme posee par une constante
importee, mais elle lit `data-anker`, `id`, `anker=` et jamais `data-testid`.
Et `BerichtEingang.jsx`, ou vivent les boutons d'etat, n'est pas declare du
tout.

## Six faux jouables (K6B, `e2761e33b`)

`kontrollen.mjs` attribue a `inventarFeld` l'ancre `material-artikel-modifier`,
que le registre de couverture attribue a `materialRepository.inventarSpeichern`
(confirme dans l'app : `invSpeichern` et le bouton ✎). Six gestes `kontrolle`
generes portent donc `ecran.spielbar: TRUE` a tort. Correctif du generateur
chez K4, requalification des six a la coordination. Un thermometre qui
SURESTIME est plus dangereux qu'un pessimiste : personne ne verifie un vert.

## Le Buero, trois points dates

`439002bca` NON CORRIGE → `4c83a3bef` NON CORRIGE → `cf4e1f9a9` CORRIGE,
mesure independante de K6B dans les fichiers, banc temoin de M7 6/6. La
retenue `eintragen`/`monatPruefen` de CET peut tomber : signalee a la
coordination, c'est elle qui la leve.

## Gisement des sondes : filtre precis CLOS

50 fichiers sur 50 lus, SEPT defauts verifies (material-1, lnb-2,
verwaltung-1, kraftstoff-2, lohn-3, deux dans lnb-3). Deux NON CORRIGES :
`inventarFeld` (tranche : requalification) et `reAufGleicheBaustellen`
(correctif chez M7, troisieme de sa file). Restent 181 fichiers du balayage
large, avec ma regle de priorite : les sondes qui couvrent des portes qui
ECRIVENT d'abord.

## Deux phrases a garder

« Un cible mesure l'intention du poseur, une suite complete mesure l'arbre »
(Quittance, §26, avec ses deux cas mesures commit par commit).
« Lire un code de retour a travers un tube, c'est lire celui du tube » (K2,
apres une nuit perdue sur un `npm ci` que la politique reseau bloquait).

## File machine

① Buero VERT 6/6 et POSE. ② `porte6-maigrir` VERT 17/17 du premier coup,
aucun compteur partage touche. ③ quatre bancs CET du verificateur : rang
OUVERT, la machine est libre. ④ Quittance : partie dans le cloud a 01:33 sur
`1f287c523` (elle ne dispute aucune RAM, arbitrage de la coordination).
M7 est libre et prend `reAufGleicheBaustellen` en troisieme.

---

# La doctrine d'ecran est un document : citer, ne plus recopier

Branche `lauf4-adjointe-doctrine-ecran`, commit `e23797710`, dans
`docs/AUTOPILOT/VT2609/LAUF-4/P5-ARRIERE-PLAN-DE-LECTURE.md` sous le titre
« LA DOCTRINE D'ECRAN ». Pose en priorite au train suivant.

| Section | Contenu |
|---|---|
| A | les trois barres de preuve du sol |
| B | les commandes (paquet-servi.mjs, datier-le-paquet.mjs) |
| C | ce qu'on ne clique pas : les dix-huit verbes ET la garde par COMPORTEMENT (`braucht: null`, code exact d'`AufgabePanel`, les deux commandes) |
| D | les six ancres-panneaux, avec l'exception de fermeture |
| E | l'ecriture au montage : ouvrir un ecran n'est pas un geste neutre par principe |
| F | l'hygiene de mesure : avant d'appliquer un test de provenance, NOMMER LE GENRE DU PAQUET |
| G | les chiffres de cadrage : 1 444 constats sur 2 160, et les quatre cas D qui manquent d'une BASE et non d'une voie |

**Un brief d'ecran qui cite A, C, D, E et F a couvert les onze regles.**
Les deux trous ouverts de l'outil sont ECRITS dans le document avec leurs
numeros de ligne : mon verrou sur les trois passes est documente, pas seulement
decide. La mention se retirera quand M3 posera les correctifs.

## Les trois verdicts d'ancre (et non deux)

ABSENTE : hors du DOM alors que la source la veut, c'est un defaut.
COUVERTE : dans le DOM, clics intercepes par un voile.
PAS ENCORE NEE : condition de montage non remplie, et ce n'est PAS un defaut,
c'est la moitie utile de la preuve, parce qu'elle montre que l'ancre nait du
GESTE au lieu de dormir dans la page.
Un relevé qui compte la presence dans le DOM (et non la visibilite) ne peut
jamais confondre couverte et absente : un voile n'empeche que les CLICS.

## Les six panneaux, forme applicable

Ne pas chercher a les refermer DU TOUT : leur presence vaut constat, et on
quitte l'ecran par le menu. « Un × qu'on n'a pas ne se remplace pas par un
fond qu'on a interdit. »

## Quatre faux verdicts desarmes dans la meme garde, en une soiree

1. marqueurs de NOMS appliques a un bundle : trois paquets differents lisent
   tous 0,0,1,0 (le minificateur mache ces noms).
2. litteraux SANS arbre de reference : la soustraction rendait TOUS les
   litteraux, donc le test passait par ABSENCE DE REFERENCE et non par
   concordance.
3. l'autocontrole rendait un vert apres avoir joue ZERO cas hors de cette
   machine (chemins absolus absents → `continue` → fautes a 0).
4. plantage sur un Vite dev lu comme un refus : un garde qui plante n'est pas
   un garde qui refuse.
Et deux restent ouverts : le FAUX ZERO sur Vite dev (`zero_fiable: true` tire
d'un graphe VIDE) et le FAUX ROUGE de la barre haute (`ok` exige la barre
basse, donc refuse malgre `identite_ok: true`). Tous les six ont ete trouves
en JOUANT l'outil, aucun ne se voyait a la lecture.

---

# Verrou leve : les 42 mesures d'ecran sont parties

Garde de provenance : QUATRE trous fermes sur `claude/lauf4-m3-phase-d-d97f3c`
au commit `641174e1a`, autocontrole a ONZE cas. Brief des 42 :
`docs/AUTOPILOT/VT2609/LAUF-4/BRIEF-PORTE-3-CLOUD.md`. La branche n'est PAS au
socle : la fenetre cloud la fond dans son arbre et nomme le hash de SA fusion
comme hash joue. Pose demandee en priorite au prochain train.

Les deux derniers correctifs, dans leur forme : une entree concordante SUFFIT
(la barre haute est la plus forte des deux et n'avait pas a etre conditionnee
par la basse) ; et on compte les morceaux VRAIMENT lus, zero octet lu rend le
zero non fiable, parce qu'un graphe vide est trivialement epuise, donc
« fouille allee au bout » ne prouve rien quand rien n'a ete lu.

Deux decisions de surete actees dans le brief : abstention sur
`kontrolle-vorbereiten` tant que `vorbereitung.refus` = `kein_tag` n'est pas
prouve a l'ecran (une abstention mesuree vaut mieux qu'une ecriture faite en
voulant regarder) ; `schicht-detail` signale comme ancre-panneau, a constater
sans cliquer.

Et l'argument qui ferme le dossier du voile : `seite.navigieren` appelle le
`go` de l'app DANS la page, pas par un clic. Un voile n'intercepte que les
clics, donc il ne peut pas empecher le depart. Il n'y avait rien a forcer.

## SEPT fenetres attendent un geste de LE PROPRIÉTAIRE et de personne d'autre

Les six sessions Sonnet de CET (S1, S3, S4, S5, S6, S7) ont REFUSE un brief
venu d'une session pair et attendent, dans chacune, que le propriétaire confirme que
la tache vient de lui. A l'arret depuis 01:18. Plus K6C, « en attente d'un
humain ».
Je n'ai PAS replace leurs lots ailleurs : ce qu'elles attendent est la
confirmation de l'UTILISATEUR, et donner les memes lots a des fenetres qui
acceptent les instructions d'un pair substituerait mon jugement au sien. Meme
mecanique qu'un refus de permission qu'on ferait executer par une autre
fenetre. CET est du meme avis et ne confirme pas a sa place.
Si le propriétaire dit de replacer : lots dans `GABARITS-EN-REVUE/LOTS.md` (branche de
CET, `4aa1abeb2`), soit W21-W23, W27-W38, R1-R2, FAM ; chaque fenetre ecrit
sous `GABARITS-EN-REVUE/<fenetre>/<lot>/` ; CET relit, mesure et pose seul, et
archive les sessions bloquees pour qu'aucun lot ne soit fait deux fois.

## Un chiffre a reconcilier, remonte a la coordination

K13 : le banc passe de 1 941 a 6 553 gestes JOUES sur 7 278 au train
`1f287c523` (verts 927 → 2 560), et il ecrit « 26,7 % a 90,0 % jouable ». Le
thermometre dit 2 857 sur 7 278, soit 39,3 %. Les deux sont justes et ne
mesurent pas la meme chose : gestes JOUES au banc contre gestes JOUABLES banc
ET ecran. Vocabulaire a fixer par la coordination avant que « 90 % » ne
circule a cote de « 39,3 % ».

## Quittance 11 et son rouge

EXIT 1 sur `1f287c523` : 1 fichier rouge / 2 249, 1 essai rouge / 31 547,
775 s. Recompte propre : 80 fichiers, 853 ESSAIS dans `src/__tests__/lauf4`,
0 rouge — la pente est 634, 728, 853 sur trois tetes. LE ROUGE N'EST PAS DANS
`lauf4` : il est dans `src/__tests__/gate-sweep.test.js`, a la racine.
Il TIENT sur deux tetes (`1f287c523` et `cfb3b3788`) : dette nommee, pas
accident. Et le banc a appris entre les deux a distinguer les deux familles :
« ce n'est pas un nom de porte : logEreignis (src/lib/verlauf.js) (un nom
s'ecrit repository.methode) ». Trois chemins disent donc la meme chose. La
moitie neuve est `antrag.auNachreichen`, porte inconnue du registre : decision
de la coordination, preuves chez K2.
Regle a garder, de Quittance : tester le commit VOISIN qui a touche les memes
fichiers sans rien casser vaut autant que tester le coupable. C'est ce detail
qui transforme une correlation en imputation.

## Ma faute du tour, pour qu'elle ne se refasse pas

J'ai rapporte « les deux defauts sont leves » sans dire SUR QUEL ARBRE : leves
sur la branche, pas au socle. PLAN_TAG l'a mesure et m'a corrigee. Un enonce
d'etat sans son hash est la faute la plus facile de la nuit, et elle se fait
dans les deux sens : elle m'avait crue, puis a mesure.

---

# Tour 4 : trains 9 et 10, et quatre lois nees d'une nuit

Tete : `5f81b9dcb` (train 10). Thermometre **3 169 / 7 279 = 43,5 % JOUABLE**,
contre 2 727 / 7 267 = 37,5 % a ma prise de poste. Dix trains poses.

## Vocabulaire tranche (a porter dans chaque phrase de sortie)

**JOUE** = le banc a joue le geste (mesure de K13 : 6 553 / 7 278).
**JOUABLE** = jouable au banc ET a l'ecran (le thermometre : 3 169 / 7 279).
Chaque chiffre porte LE MOT et son DENOMINATEUR dans la phrase ou il sort.
K13 reecrit « 90,0 % joue au banc », jamais « jouable ». F2 garde « jouable ».

## Les quatre lois, chacune payee par une mesure

1. **Un outil qui prend l'absence de SA FORME pour l'absence de la chose
   fabrique des faux negatifs.** Trois occurrences en une nuit : le
   comparateur de K2 sans `fuerEcran`, la table de K12 sans `data-testid`, le
   juge de M3 sans la forme de dossier de l'autre. Aucune ne se voyait a la
   lecture.
2. **Un outil qui prend l'absence de la DONNEE pour l'absence de la CHOSE**
   fait la meme faute. Geste de juge : demander ce qui MANQUAIT avant de dire
   ce qui est CASSE.
3. **Un NOM qui ne dit pas ce que la valeur est.** Le champ `szenario` de
   `seiten-abdeckung.json` n'est pas un identifiant : c'est la LISTE des
   gestes qui couvrent la ligne, produite par une jointure. La chaine vide dit
   « aucun geste ne cite cette ancre », pas « identifiant manquant ».
4. **Un ordre de preservation se verifie comme un defaut, en OUVRANT
   l'objet.** « Etiquette X avant de supprimer Y » est une hypothese sur
   l'endroit ou vit le contenu : les cinq sorties a sauver vivaient dans le
   commit de fusion AU DESSUS du socle a etiqueter.

Et la regle operatoire de la nuit, payee trois fois : **on ne travaille pas
sur un hash qu'on n'a pas verifie soi meme.** Un hash qu'on vous donne
vieillit en minutes.

## 85 chiffres en dur dans 28 bancs : ma recommandation

Balayage de PLAN_TAG sur `5f81b9dcb` : 85 assertions de chiffre en dur.
`kontrollen`, `ecran-schirmnamen`, `bilan`, `banc-vergleich` a six chacun,
puis `liens`, `befunde-01`, `banc-spielen` a cinq. Trois etages recommandes :
① comparer un ENSEMBLE et non un compte (patron de K1, deja implemente et
vert, plus strict et jamais perime) ; ② la ou le nombre EST la chose mesuree,
le lire dans un fichier de mesure pose dans le MEME geste que les donnees ;
③ un litteral seulement comme PLANCHER, jamais comme egalite.
**Conduite** : ne PAS confier les 28 fichiers a une seule fenetre. Bancs
partages = collisions. Chaque banc converti par le lot qui le TIENT, contre la
reference de K1.

## Les quatre ecrans ou le risque est une fausse ABSENTE

`wochenplan-material`, `nav-favoriten`, `stammdaten-kombinationen`,
`wochenplan-zelle-zusatz` : leurs ancres de preuve sont des morceaux du
PANNEAU conditionnes aux DONNEES, donc `OUVERTE_A_L_ARRIVEE` y est VRAI. Sur
un monde vide l'ancre manque, et le lire comme un defaut serait un faux. Donc
la ligne porte l'ETAT DE LA BASE a cote du verdict. Cas drole :
`wochenplan-zelle-zusatz` n'apparait QUE SI le Zusatz est VIDE, donc un monde
vide l'aide. `wochenplan-zelle-zusatz` n'a aucune ancre nee d'un geste : c'est
une ligne du lot de K16, pas un echec de la passe.

## File machine

Le verificateur TIENT le creneau : un seul vitest, `ecran-rezepte`,
`ecran-pruefen`, `joubar`, `banc-jourjeu`, arbre propre detache a
`b605ece15` (la VRAIE tete de la branche CET, six commits devant celle qu'on
lui avait nommee). Il rend la machine apres. CET ne demande AUCUN creneau :
ses bancs tournent dans son conteneur.

## Ce qui attend le propriétaire, et personne d'autre

1. Le correctif Buero n'est PAS deploye : le guichet attend son mot.
2. Six fenetres Sonnet attendent qu'il confirme dans chacune que la tache
   vient de lui. Leurs lots sont repris UN PAR UN par S2, donc en serie au
   lieu de six en parallele. A l'archivage, leur etat dira « jamais
   confirmees par l'utilisateur », jamais « lots repris ailleurs ».

---

# Tour 5 : la premiere preuve d'ecran, et la carte des 85

Tete : `877cbd7c1` (train 13). Treize trains poses dans la nuit.

## 21 ecrans sur 42 PROUVES a l'ecran

Juges par `p5-juger-les-mesures.mjs` : ZERO divergent, ZERO non verifiable.
einsatzleiter 7/20, master 11/16, portail 3/6. Formes : 7 par le pas,
3 par navigation, ONZE a l'arrivee — la forme majoritaire est celle que
l'ancienne version du verificateur comptait en ECHEC.
Mot et denominateur : ce sont des gestes JOUES A L'ECRAN sur les 42 du
registre, pas des « jouables ».
Les 20 non prouves ont TOUS une cause nommee : 13 `PORTE_PAS_NEE`,
3 `ABSENTE_DU_DOM`, 1 `COUVERTE`, 2 hotes hors menu, 1 cas a part. Cause
dominante, et c'est du REGISTRE et non de l'app : **la chaine du registre
commence a l'interieur de quelque chose qui n'est pas encore ouvert.**
Conduite citee comme la barre : la fenetre n'a PAS etouffe six signalements en
marquant le pas `hors_mesure`. « Un dossier propre obtenu en taisant le
signalement serait un mensonge par omission. »

## La sixieme famille : une DEFINITION qui manque

Deux fenetres honnetes ont rendu deux formes pour la MEME observation
(`datencenter-fiche` : un clic, et l'adresse change). Aucune ne s'etait
trompee. **Quand deux mesures honnetes divergent sur la meme observation, ce
n'est pas une erreur de mesure, c'est une definition qui manque.**
Tranche : **LA FORME COMPTE LE GESTE**, jamais son effet. Un clic qui change
l'adresse = `OUVERT_PAR_LE_PAS` + attribut `adresse_changee`.
`OUVERT_PAR_NAVIGATION` est reserve aux portes dont le GESTE est un acte de
navigation. Motif : le geste est reproductible, l'adresse en decoule.

## Le thermometre a ses QUATRE elements

**Le thermometre du LAUF 4 est le JOUBAR**, par le Wortlaut de le propriétaire. Le
plan recoit son propre nom, « couverture-plan », et ne s'appelle jamais
thermometre. La phrase publique porte : instrument + denominateur + hash +
rejoueur independant (F2, hors chaine, dans un arbre separe puisque l'outil
ecrit sa table).
Ma faute de formulation, corrigee : j'ai dit « non reproductible par aucun
instrument mesure » la ou il fallait dire « non rejoue par un non-poseur ».
Un chiffre sans preuve n'est pas un chiffre faux.
L'ecart 5 590 (plan) contre 3 360 (joubar) sous le meme mot « jouable » est a
EXPLIQUER par une mesure, par categorie : K11 avec F2.

## La carte des 85, mesuree aux EN-TETES

Regle operatoire nee de mon erreur : **avant de parler de dispute sur un banc,
LIRE SON EN-TETE.** `ecran-schirmnamen` n'etait pas dispute, il etait MAL
ATTRIBUE, et son en-tete le disait depuis le debut — trois trains ont porte
une collision qui n'etait qu'une erreur de proprietaire.

| proprietaire | fichiers | assertions |
|---|---|---|
| K9 | les sept `ecran-*` + `j0-plan` | 23 + 4 |
| M7 | `invarianten-motor`, `invarianten-register`, `porte6-maigrir`, + les 3 orphelins (`gardien-...-pglite`, `schnappschuss`, `banc-last`) | 8 |
| K2 | `banc-vergleich`, `banc-spielen` | 11 |
| K4 | `kontrollen` | 6 |
| K13 | `bilan` | 6 |
| M4 (a sa reouverture) | `befunde-01`, `befunde-06` | 6 |
| K6 | `banc-befunde`, `konversion-8-14` | 4 |
| F2 | `joubar` | 3 |
| K11 | `deckung-plan` | 3 |
| K12 | `register-tafel` | 2 |
| K5, K7 | `konversion-1-7`, `woche3` | 1 chacun |
| K1 | `liens` | **FAIT**, reference |

**85 est un PLANCHER** : la methode ne releve que les nombres de deux chiffres
ou plus. Balayage des uns-chiffres demande a PLAN_TAG.
**Et une distinction qui manquait a ma carte, de M7** : tenir un banc vert
entre deux trains, c'est en etre le GARDIEN MECANIQUE, pas le PROPRIETAIRE.
La conversion demande de connaitre l'INTENTION des assertions.
Premier benefice mesurable de la carte : K9 et M7 avaient recalibre le MEME
train independamment, avec les MEMES chiffres. Verification croisee gratuite,
et preuve que le travail se faisait deux fois.

## Deux instruments sur trois salissent l'arbre qu'ils mesurent

`vitest` ecrit six instantanes versionnes, dont deux changent le verdict de
`gate-sweep` et `kontrollen` au passage SUIVANT. `deckung-plan.mjs` ecrit meme
sans `--rapport` (la doc dit une chose, le code une autre) et son code 1 veut
dire « plan ouvert », pas « echec ». Aucun des deux ne le dit dans sa
documentation. **Un instrument qui modifie ce qu'il mesure n'est pas neutre.**

## Trains : la distinction de Quittance

Un train passe AVANT le depart se corrige en changeant de hash ; un train
passe PENDANT la course se date et ne se rattrape pas. Elle l'a appliquee
contre mon propre ordre : je l'avais lancee sur `02f4b52a9`, elle a verifie,
trouve 41 commits d'ecart, mesure `d4f38cb86` en verifiant que le train 11 y
etait contenu.

## geo: corrige, et l'etape 1 conduite dans l'HISTORIQUE

Non voulu, et la preuve n'est pas dans le code mais dans l'histoire : chaque
absence PASSEE de la liste des prefixes etait un OUBLI corrige, jamais une
exclusion debattue. `geo:` et `route:` ajoutes dans le MEME geste, `route:`
passant par le meme producteur (verifie par balayage complet des `sGet(` et
`sSet(`). Banc temoin rouge sur le parent, vert sur le correctif.

---

# Tour 6 : seize trains, et la loi devenue symetrique

Tete : `84acb413c` (train 16). Thermometre joubar 3 382/7 280 = 46,5 %.
Trois valeurs datees du MEME instrument : 3 153 (`b0dacaaae`), 3 360
(`02f4b52a9`), 3 369 (train 15), 3 382 (avant le train 16). Une pente, pas une
contradiction. F2 en donnera une de plus par un NON-POSEUR.

## La loi est symetrique, et elle a touche l'outil qui l'enonce

**Un outil qui prend l'absence de SA FORME pour l'absence de la chose fabrique
des faux NEGATIFS et des faux POSITIFS**, selon qu'il cherche une presence ou
une absence. Huit occurrences en une nuit :
1. le comparateur sans `fuerEcran` (faux negatif)
2. la table sans `data-testid` (faux negatif)
3. le juge sans la forme de dossier de l'autre (faux negatif)
4. les quatre marqueurs sur un bundle (faux negatif)
5. les litteraux sans arbre de reference (faux VERT)
6. l'autocontrole a zero cas joue (faux VERT)
7. le critere qui lisait `portes[].anker` et pas `anker` (faux ROUGE : il a
   failli declarer un train vide)
8. **le balayage des compteurs lui meme**, aveugle a `toBeGreaterThan`, a un
   `toBe` a attendu VARIABLE et a un nombre cache dans une expression.
   L'instrument de la doctrine souffre la loi que la doctrine enonce.

## Quatre categories d'assertion, et la taille ne dit pas la nature

MESURE du monde · LOI (`0`/`1`) · IDENTITE (valeur choisie par le test et
relue en sortie du meme appel) · DEJA A L'ETAGE ① (comparaison derivee).
Les trois colonnes sont un bon TRIAGE et un mauvais VERDICT : un `101` etait
une identite. Meme piege que la balise HTML pour reconnaitre un geste — deux
fois un critere bon marche a bien servi a TRIER et aurait mal servi a JUGER.
Decision : attribuer sur les 149 connus MAINTENANT, second balayage en
parallele, avec l'exigence qu'il CLASSE au lieu de compter.
Et la formule la plus courte de l'etage ①, de M7 : **ne pas remplacer un
chiffre par un autre, mais un chiffre par SA SOURCE** (un `450` qui etait
480−30 fait a la main, remplace par un APPEL a la fonction SQL qui pose la
regle).

## Trois natures de vert, et un vert fragile est du travail restant

STRUCTURELLE (banc reancre au composant) · PAR LE REGISTRE (la donnee revient,
le banc compare toujours un nombre) · FRAGILE (le vert depend d'une
regeneration a refaire a chaque train). Critere de la Quittance pour trancher :
**regarder si le GENERATEUR a change ou seulement sa SORTIE.**
Donc `heritage` ⑤ et `joubar` ④ restent sur la liste ; seuls `zweitfunktion` ⑪
et `w5-die-zelle` ① en sortent.

## Le pendant positif d'une loi

« Un banc qui n'a jamais echoue ne prouve rien » a son revers : **un gardien
qui rougit parce que l'APP A PROGRESSE a fait son office DEUX fois** — une
fois en chassant le defaut, une fois en signalant que sa propre loi avait
vieilli. `gardien-cockpit-jour-semaine` rougit parce que le lot 10 a remplace
une arithmetique de dates par des jours de Berlin. On met la LOI a jour, on ne
rend pas la ligne : une loi ecrite en arithmetique derive, une loi ecrite en
jours de Berlin ne derive plus. Et son TITRE se corrige dans le meme geste
(« App.jsx » pour un banc qui lit `src/legacy/App.jsx`) : **un titre dit ce
que le banc LIT.**

## Un troisieme genre de preuve, nomme

**PREUVE PAR LA SORTIE DU COLLECTEUR** : un lien dont le lecteur est un
collecteur de dossier se prouve par le DOSSIER PRODUIT, dans sa propre
colonne, et ne compte plus jamais « non prouve a l'ecran ». 32 des 47 liens
sans ecran sont dans ce cas.
Les 14 autres : **ce n'est pas l'ecran qui manque, c'est l'APPELANT.** Aucune
radiation avant deux mesures (la portee de la limite « fonction de lib » que
K1 a trouvee dans sa propre remontee, puis la recherche du NOM CALCULE). Le
denominateur de 1 623 ne se publie pas avant.

## Acquis et formes a reemployer

- **K1 ne porte plus AUCUN fichier fabrique** : quatre artefacts identiques au
  socle octet pour octet. Premier acquis complet de la doctrine du poseur.
- **Un banc qui garde contre le SILENCE** (de K1) : si un lien sans ecran n'est
  pas dans la liste avec son motif ET son hypothese, le banc ROUGIT. La
  plupart de nos faux de la nuit sont nes d'un silence, pas d'une erreur.
- **Une correction a TOUS ses lieux** : le registre de `docs` corrige, la table
  de l'app (`schirme-nach-abbildung.json`) pas touchee → les A_LIRE du juge
  restent VRAIS jusqu'a la pose chez K12, par son PRODUCTEUR et jamais a la
  main.
- **Un registre dont deux champs disent deux mondes est un registre faux**
  (`anker` corrige, `portes[].anker` a l'ancienne chaine).
- **Une regle nouvelle ne force pas toujours a rejouer** : distinguer ce qui
  change l'OBSERVATION de ce qui change sa CLASSIFICATION.
- **La fenetre qui APPLIQUE une regle est la seule a mesurer son cout, et le
  cout fait partie de la regle.** Trois corrections de doctrine sur quatre
  sont venues de celle qui l'appliquait, pas de celles qui l'ecrivaient.
