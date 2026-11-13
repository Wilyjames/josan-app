# Interrupteur `app_state.fileindex_dispo_eng` — state:fileindex : chaque profil Dispo ne reçoit que les ids des fichiers qu'il peut lire

13.11.2026 · M1.ba-24. Ordre M1 05:22Z (ERREURS-M2 n°10, « file:* ouverts aux 15 Dispo », lot limité à l'INDEX).
Numéro A.mig 20261113432350 (…4y2h), **APRÈS 20261113431440** (A2', orphelins). Serveur seul :
`supabase/migrations/20261113432770_app_state_fileindex_dispo_eng.sql`. Aucun fichier client touché.

**Position par défaut : AUS.** La correction retire une vue (des ids de fichiers dans l'index).

## Aujourd'hui (ee18deeb2c)
- `state:fileindex` (la liste des ids de tous les fichiers) n'a pas de juge dans `app_state_lesbar` : les 15 profils Dispo lisent
  la ligne ENTIÈRE (le « true » final ; sous AUS-06 EIN, `app_state_lese_rest` la laisse aussi à « * »).
- Chacun voit donc les ids de fichiers qu'il ne peut pas ouvrir : fiches de paie, pièces médicales, AU d'une Krankmeldung,
  Personalakte, et (avec 431440 EIN) les orphelins d'un autre auteur.
- Le Mitarbeiter, lui, n'a déjà que sa part (KV-DROITS A10, 20261108100300). Il ne change pas.

## Sous EIN
| | AUS (aujourd'hui) | EIN |
|---|---|---|
| lecture de la ligne `state:fileindex` (REST) par une session Dispo | entière | cachée |
| part (`app_state_eigen_lesen`) d'une session Dispo | (null) | les entrées dont elle lit `file:<id>` (`app_state_lesbar` : tous les juges, AUS-06 et WAISE compris), dans l'ordre et sous leur forme |
| droit d'écrire l'index (`app_state_schreibbar`) | celui d'aujourd'hui | **le même** (recalculé avec le juge 432350 muet) |
| écriture d'une session Dispo | upsert de la ligne | par la différence (`app_state_eigen_schreiben`, chemin B2 déjà posé) : ajout et retrait d'un id VU ; un id caché n'est ni vu ni retiré |
| Mitarbeiter | sa part A10 | inchangé |
| service_role, sans session | tout | inchangé |

Le client n'est pas touché : `state:fileindex` est déjà une clé « eigen » (src/lib/kvEigen.js) ; une ligne cachée y fait lire
la part, et une clé lue en part s'écrit en part.

## Qui perd quoi (règle, par profil — droits de production)
Un profil perd, dans l'index, l'id de tout fichier dont il ne lit pas le `file:*`. Mesuré au banc (décor inventé, droits de
production, un fichier de chaque sorte) :

| profil | perd |
|---|---|
| administrator (master), geschaeftsfuehrung (chefin) | rien |
| verwaltung | fiche de paie |
| lohn | AU d'une Krankmeldung, pièce médicale |
| teamleiter, einsatzleiter | fiche de paie, pièce médicale |
| unterkunft, fahrgemeinschaft, statistiker, projektmanager, kraftstoff, fuhrpark, materialwirtschaft, ln_manager, qualitaetsmanagement | AU, fiche de paie, pièce médicale |

Avec 431440 EIN en plus : l'orphelin marqué n'est plus que chez son auteur et `sonder.vollzugriff` (Administrator, GF).
Les fichiers référencés par une clé sans juge nommé (state:ln, baustellenfotos, dokumente, chat, LN, Belege…) restent dans
l'index des 15 : ils restent ouverts aux 15 (voir « Train 38 »).
**À mesurer par A sur le staging avant EIN** (lecture seule, agrégée) : pour chaque profil, le nombre d'ids perdus (sans id).

## Ce que les écrans voient (à savoir avant EIN)
- Datencenter / Speicher (`ansicht.speicher` : Admin, GF, ln_manager) : ln_manager ne compte plus que ses fichiers lisibles.
- Sauvegarde / restauration par un profil Dispo (`lib/backup.js` : l'index est la porte des binaires) : ne prend que les
  fichiers qu'il lit déjà (il ne pouvait pas lire les autres binaires de toute façon). Admin et GF : inchangé.
- Contrôle des lignes mortes (`fileindexZeilenPruefen`) : seulement sur les ids vus.
- Une ligne morte (id sans `file:*`) reste dans la part si `app_state_lesbar` l'ouvre (comme aujourd'hui pour la réparation).

## Limites déclarées
- **AUS, une seule différence** : un appel DIRECT de `app_state_eigen_lesen('state:fileindex')` par une session Dispo rendait
  null ; il rend la valeur entière, la même que la ligne qu'elle lit déjà. Le client ne fait pas cet appel tant que la ligne
  est lisible (src/lib/kvEigen.js l.10-13). Prouvé au banc ①.
- `app_state_eigen_schreiben` sous AUS, par une session Dispo : même code 42501 qu'aujourd'hui (message différent :
  « ne s'écrit pas ainsi » au lieu de « n'a pas de part »).
- Le droit d'écrire sous EIN est recalculé par `app_state_schreibbar` avec un drapeau de transaction
  (`app.fileindex_dispo_frei`), posé et retiré dans la même fonction, même en cas d'erreur.
- **Ne pas allumer** `kvs:fileindex` = tables (aujourd'hui kv) ni `schreib_zeile.fileindex` (D9, AUS) sous EIN sans un banc :
  la table miroir `dateien_kv_eintraege` suit `app_state_lesbar(quelle)`, une session Dispo n'y lirait plus rien.
- Un onglet ouvert avant EIN garde la ligne entière en cache jusqu'à la relecture (5 min) ; son écriture directe échoue
  (ligne invisible), le client relit la part.

## Avant la pose (A.mig …4y2h)
- 431440 posée. Sinon la migration écrit la NOTICE « FILEINDEX-DISPO : 20261113431440 (A2') absente … » et ne greffe rien,
  ne change aucune spec (les 4 fonctions neuves, révoquées, restent inertes) : à chercher dans le journal de pose.
- Prod, lecture seule : `select proname, md5(prosrc), prosrc like E'%\r%' from pg_proc where proname in ('app_state_lesbar', 'app_state_schreibbar');`
  → attendu AVANT, d'après l'essai d'A.mig sur c37s (prod après le 36 + FILE-37 v5, 431440 posée ; …eo1n) :
  `app_state_lesbar` **b1251677…** et `app_state_schreibbar` **6536cacb…**, sans \r. APRÈS : `app_state_lesbar` **5ce299c4…**
  (seul ajout : fileindex_dispo_urteil avant AUS-06), `app_state_schreibbar` **0f92cace…** (une ligne en tête). Les md5 complets
  sont dans le verdict d'A.mig. Si l'AVANT diffère : NE PAS POSER, prévenir A.mig (un autre corps est passé entre-temps).
  Chaîne nue sur PG16 (sans FILE-37) : lesbar 4da4a53e → 3c5580b7, schreibbar 3bd9779b → ced15f33, ma_projektion
  d504d020 → 4b91b47a — à titre de contrôle seulement.
- Droits de lesbar, schreibbar, ma_projektion : inchangés ; les 4 fonctions neuves : service_role seul (vérifié par A.mig).
- Déclencheurs d'app_state : inchangés (aucun déclencheur neuf).
- Essai PG16 16.15 (chaîne complète ee18 + 431440, emit-pg16 d'A.mig) : posée DEUX fois, mêmes corps ; anon → 42501 sur les
  4 fonctions (appel réel). Script d'essai au format A.mig : bus travail/M1.ba-24/t432350.sql.
- Trois greffes à motif unique (`app_state_lesbar`, `app_state_ma_projektion`, `app_state_schreibbar`) : motif en double ou
  corps en CRLF → EXCEPTION, rien de posé ; motif absent → NOTICE, rien greffé (la spec ne change que si les trois greffes sont là). Rejouable (marque `/* 20261113432350 */`).
- Aucune table, aucun déclencheur (les déclencheurs d'app_state ne changent pas), aucune donnée touchée, aucun DELETE.

## Allumer
Ordre : migration en prod (AUS) → EIN staging + preuve par profil (REST : ligne cachée, part = ids lisibles ; un dépôt de
fichier et un retrait par un profil Dispo ; Mitarbeiter inchangé) → prod, avec sonde avant et après.
```sql
update public.app_config set value = value || '{"app_state.fileindex_dispo_eng": "ein"}'::jsonb where key = 'read_from';
```
## Retour
```sql
update public.app_config set value = value - 'app_state.fileindex_dispo_eng' where key = 'read_from';
```

## Train 38 (hors de ce lot, noté sur ordre de M1)
Les `file:*` référencés seulement par une clé SANS juge nommé restent ouverts aux 15 profils Dispo : state:ln,
state:baustellenfotos, state:dokumente, chat:konv:*, LN, Belege (kraftstoff), Unterkunft, Material… Il faut un juge par source
(« le fichier suit la ligne qui le cite »), comme la Personalakte et l'AU d'une Krankmeldung.

## Bancs
`src/__tests__/ba24-fileindex-dispo/fileindex-dispo-pglite.test.js` (22) — rouge avec `FDI_ROT=1` (monde sans la migration :
6 rouges) :
① AUS = le monde sans la migration (ligne, écriture directe, droit d'écrire, part MA, code d'eigen_schreiben) + la différence
déclarée ; ② EIN : ligne cachée aux 15, part = ids lisibles, fuite d'aujourd'hui (AU, paie, médical), MA inchangé, droit
d'écrire inchangé ; ③ écriture par la différence (ajout, retrait d'un id vu, id caché gardé, mêmes écrivains, écriture directe
sans effet) ; ④ avec WAISE EIN ; retour AUS ; ⑤ anon et authenticated → 42501 sur les 4 fonctions (appel réel) ; ⑥ greffes
uniques, sans \r, ordre WAISE → 432350 → AUS-06, md5 d'avant, rejouée = mêmes corps, sans 431440 → rien greffé ;
⑦ ETAT-CIBLE ; ⑧ coût (610 entrées).
