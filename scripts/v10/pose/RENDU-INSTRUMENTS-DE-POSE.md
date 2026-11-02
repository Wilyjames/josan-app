# LES INSTRUMENTS DE LA FENETRE DE POSE — nuit du 24-25.10.2026

Neuf poses dans la nuit, les deux mondes identiques a l octet a chaque fois. Ces quatre
outils ont servi a chacune. Ils vivaient dans un scratchpad, c est-a-dire nulle part :
ils sont ici parce que **ce qu il faut transmettre est la liste des INSTRUMENTS, pas la
liste des lois**. Une loi se retient mal et se contourne bien ; un outil qui imprime son
perimetre ne laisse pas le choix.

## `sonde-bundle.mjs` — un monde sert-il MON build, et ce build porte-t-il le lot ?

    node sonde-bundle.mjs staging|produktion|beide

**La reference n est jamais ecrite en dur** : elle est LUE dans `dist/` a l instant du
controle, morceau par morceau. L outil ne devine aucun nom de chunk — il prend tous les
`.js` servis et cherche chaque marqueur la ou il vit en local.

**Trois lecons payees cette nuit, et elles sont dans le code :**

* **Un marqueur doit etre une chaine que l ECRAN AFFICHE, jamais un identifiant.**
  `meineFahrzeugProtokolle` (train 14) etait un nom d export : le minifieur l avait
  renomme, la sonde a crie a tort. `Kein Bestellung` (train 11) vivait dans un module
  que le navigateur n embarque pas. Une phrase traduite survit aux deux.
* **Attendre 50 s apres le deploiement.** A 20 s la sonde lit le bord du CDN et rend un
  ROUGE credible et faux.
* **Elle prouve que le monde sert mon build — pas que le train a CHANGE quelque chose.**
  Pour ça il faut un A/B : mesurer le marqueur AVANT la pose (attendu : absent) puis
  APRES (attendu : present). Fait au train 17 : 0 -> 1 aux deux mondes. **C est la seule
  mesure qui prouve un delta.** Pour un train sans fichier d app, la bonne mesure est
  l inverse : l IDENTITE du bundle avec le precedent, 253/253 morceaux (train 16).

## `lire-prod.mjs` — lire la production sans pouvoir l ecrire

    node lire-prod.mjs <fichier.sql> [--ziel staging]

**La requete est transportee PAR FICHIER**, jamais dans une chaine de commande : une
requete glissee dans un argument perd ses antislashs et rend « PANNE » a tort.
**La garde refuse tout verbe d ecriture** et ne se desserre pas : quand la sonde 13 de
l audit a ete refusee parce qu elle compare des commandes de policy — donc porte
`insert/update/delete` COMME DONNEES — le refus a ete rapporte, pas contourne.

⚠ **Son plafond d affichage est de 80 lignes.** Une comparaison de 3 355 colonnes faite
par ce chemin compare deux listes tronquees et rend « identiques » a tort. Pour
comparer deux mondes, **agreger cote serveur et rendre UNE ligne** (`jsonb_object_agg`,
`md5(string_agg(...))`).

## `relier-schicht-zeilen.mjs` — un seul geste, trois bornes

    node relier-schicht-zeilen.mjs <fichier.sql> [--ziel staging] [--a-blanc]

N accepte qu un `update schicht_zeilen` posant un `*_mitarbeiter_id`, et **exige trois
bornes par mise a jour** : une liste d id explicites, un `is null` (ne jamais ecraser un
lien existant), un controle du nom ecrit sur la ligne. **Teste dans les deux sens avant
usage** avec `--a-blanc` : il doit refuser une requete non bornee et accepter la bornee.

⚠ **Le piege qu il a revele, et qui ne leve aucune erreur :** dans un `with` a plusieurs
`update`, **une ligne presente dans deux branches n est modifiee QU UNE FOIS** — la
seconde est sautee en silence. 9 cellules sur 14 au premier ordre. Ce qui l a dit : un
`returning` compte **par branche**, confronte a un attendu ecrit AVANT. **Un `update` qui
ne dit pas combien de lignes il a prises ne se relit pas.**

## `audit-jouer.sh` — les 38 sondes d audit, d un coup

Joue chaque `audit/sondes/NN.sql` par le lecteur en lecture seule et imprime une ligne
par sonde. Comparer deux executions dit ce qui a BOUGE, ce qui vaut mieux qu un tableau
brut.

## CE QUE CES OUTILS NE COUVRENT PAS, ET IL FAUT LE SAVOIR

Deux defauts ont vecu EN LIGNE cette nuit sans qu aucun d eux ne les voie : un texte
parasite rendu dans une colonne (50 min) et une phrase sans traduction dans cinq langues
(2 h). **Les deux etaient dans le bundle que la sonde declarait conforme** — parce
qu elle mesure la conformite au build, pas la justesse du build. **Seule la suite
complete les trouve, et seulement si elle tourne AVANT la pose.**
