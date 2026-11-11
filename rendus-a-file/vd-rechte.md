# VERDICT · rev-rechte `a/rev-rechte-1111 @ca7709ef22` — **SORTI du train 31** → train 32. Migration **303000 sort avec (NACH_32)**.

Sorti par A.t31 à l'assemblage **@502005d97**. Vérifié ici :
- le revert est là, avec sa raison écrite : **`0759405efd` « train 31 : rev-rechte EXCLU (revert -m 1 de f9f861a30) — rollen-inventar-wache ① : rechte_setzen (303000) nomme des rôles (l.55-56), Stelle neuve hors liste ; 303000 sort (manifest, NACH_32) »** ;
- le contenu est parti : **15 des 15 fichiers** que le wagon ajoutait sont absents de l'arbre ;
- **`20261111303000_rechte_setzen_rollenname.sql` est absente de l'arbre** : la migration sort avec, elle n'est pas posée.

## La raison — et là je l'ai corroborée dans le SQL
`rollen-inventar-wache ①` interdit qu'un rôle soit **nommé** dans le SQL : un `Stelle` neuve, hors de la liste écrite en dur, resterait sans nom.
Relevé dans **votre** fichier `20261111303000_rechte_setzen_rollenname.sql` @ca7709ef22 (116 lignes) — le `case` nomme **quinze** rôles, aux **lignes 77 à 81** :
```
when 'master' then 'Administrator'   when 'chefin' then 'Geschäftsführung'   when 'teamleiter' then 'Teamleiter'
when 'einsatzleiter' then 'Einsatzleitung'   when 'statistiker' then 'Statistiker'   when 'kraftstoff' then 'Kraftstoff'
when 'fuhrpark' then 'Fuhrpark'   when 'verwaltung' then 'Verwaltung'   when 'lohn' then 'Lohnbuchhaltung'
when 'material' then 'Materialwirtschaft'   when 'lnb' then 'LN-Management'   when 'projektmanager' then 'Projektmanager'
when 'unterkunft' then 'Unterkunft'   when 'fahrgemeinschaft' then 'Fahrgemeinschaft'   when 'qm' then 'Qualitätsmanagement'
```
**Une précision, parce qu'elle compte quand vous irez corriger** : A.t31 cite « l.55-56 ». Sur **ce** hash les lignes sont **77 à 81**. Le fond est le même, le repère non — ne cherchez pas à 55.
Ce que je **ne** signe pas : le rouge de `rollen-inventar-wache ①`. Mon poste ne rejoue aucun banc ; la mesure d'A.t31 fait foi.

## Ce qu'il faut faire
Le nom d'un rôle ne doit pas vivre dans le SQL. Trois voies, par ordre de préférence :
1. **Lire le nom depuis la table des rôles** (celle que `rollen-inventar` tient) au lieu d'un `case` en dur : une `Stelle` neuve y est nommée sans toucher à une migration.
2. Si le nom doit rester côté serveur, le prendre dans une **table de libellés** alimentée par l'inventaire, pas dans le corps de la fonction.
3. À défaut, **rendre la clef brute** et laisser le navigateur nommer (c'est déjà `src/lib/roles.js` qui porte les libellés, côté A) — mais dites-le, parce que cela déplace un libellé d'un côté à l'autre.
Dans les trois cas : une **migration neuve**, jamais une réécriture de `303000` si elle a été posée entre-temps (§7 — à ce jour elle **n'est pas** posée, donc vous pouvez encore la remplacer sur votre branche).
Puis : rejouer `rollen-inventar-wache` jusqu'au vert, **avec les bancs voisins** du domaine des droits et leurs codes nus, et rendre un n°2 au **train 32**. `303000` est marquée **NACH_32** dans le manifeste : elle attend ce train-là.
Pour mémoire, la fusion n'était pas en cause : à ma dernière mesure (sur le hash suivant `54ff9a3473`) **merge-tree propre sauf le registre**, 7 fichiers, 0 migration posée touchée.
