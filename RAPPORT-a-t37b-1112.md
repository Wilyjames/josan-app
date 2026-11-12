# RAPPORT A.t37b — T37b : extension de la porte ArbZG (avant tout EIN)

Branche `a/t37b-1112` = `origin/coord/train-ecrans-5` @41e9dfc9f7 (33b @ed6b4c7ad0 + 3 commits logo)
+ `git merge origin/a/t37-1112` (@146762e693, T37 pas encore en prod) + ce lot.
Migration 402110 NON touchée. Extension : `20261112402180_t37b_arbzg_ausnahme_recht_server_frei.sql`.
Tout reste derrière `read_from["planung:arbzg_streng"] = "an"` ; AUS = l'app d'aujourd'hui.

## Fait (remarques A.mig 1 à 4, RELECTURE-T37-T44.md)
1. **Écritures serveur exemptées.** Nouvelle `arbzg_tor_faellig()` dans la clause WHEN des deux
   constraint triggers (redéfinis par drop/create dans 402180). PostgreSQL évalue le WHEN d'un
   constraint trigger À L'ÉCRITURE DE LA LIGNE, pas au COMMIT : c'est là qu'on voit encore
   `josan.intern = 'on'` (les miroirs plan_woche_schreiben_kern / uebernahme_plan_woche le remettent à ''
   avant le COMMIT). Exemptés : `josan.intern = 'on'`, `pg_trigger_depth() > 0` (miroir d'une autre table),
   claims `role = service_role`. Une écriture utilisateur reste jugée sur l'état final (comme 402110).
   Les claims vides (superutilisateur, migrations) restent jugés : non demandés, et le banc T37 en dépend.
   NB : l'écriture du plan par l'app (plan_woche_schreiben → kern) est un miroir KV : le serveur ne la juge
   plus, la porte client (planung.js l.847) la juge. Le serveur juge les écritures REST directes.
2. **Le droit `sonder.arbzg_ausnahme`** (Sonderrecht, groupe Planung, standard `["chefin"]`,
   unentziehbar master). Catalogue + semis `geschaeftsfuehrung` au premier passage (modèle 20261108210000).
   `arbzg_ausnahme_setzen` juge `hat_recht('sonder.arbzg_ausnahme')`. Client : `arbzgSchreibTor` juge
   `hatRecht("sonder.arbzg_ausnahme", drole)` (table vivante, sinon standard). Aucun droit retiré.
   - `src/lib/rechteKatalog.js` : SUR la ligne `sonder.zeit_nachtrag` (sans commentaire, objet collé en fin)
     et SUR la 1re ligne de SERVER_GEPRUEFT (en fin). `wc -l` inchangé.
   - `scripts/w4/rechte-saat.mjs` : NACH_W4 et SERVER_VORHANDEN. `--pruefen` : « W4-Saat = Code ».
   - `src/lib/arbzgSchreiben.js` : 3 lignes modifiées sur place + `darfAusnahme` en fin de fichier.
3. **Lecture de la trace** : policy `arbzg_ausnahmen_lesen` = `hat_recht('sonder.arbzg_ausnahme')` ou
   `hat_recht('sonder.vollzugriff')` ; un Dispo sans le droit ne lit plus rien (lu : « plus par tout Dispo »
   = « non plus par tout Dispo »). `arbzg_ausnahme_setzen` refuse (55000) quand l'interrupteur est AUS.
4. **Coût en AUS** : le WHEN ne met plus rien en file (aucun appel au COMMIT) ; il lit la même ligne
   d'app_config qu'aujourd'hui (une par ligne écrite), après deux tests sans lecture. Rien de plus.

Robustesse : sans 402110 jouée, 402180 ne pose ni déclencheurs ni policy (DO + to_regprocedure/to_regclass)
— le banc T37 « sans le fichier » rejoue toutes les migrations sauf 402110.

## Bancs (rouge sans / vert avec)
- `src/lib/__tests__/t37b-arbzg-server-frei-pglite.test.js` (11) : monde `ohne` = toutes migrations sauf
  402180 dans le même banc → miroir et service_role refusés, TL avec droit refusé, EL lit le grund,
  setzen pose en AUS, écriture AUS jugée au COMMIT si la clé s'allume : tous ROUGES ; avec 402180 verts.
- `src/lib/__tests__/t37b-arbzg-recht.test.js` (4) : fichiers d'origine remis → 3 rouges / 1 vert ; avec → 4/4.
- Lecteurs rejoués : 28 lecteurs de rechteKatalog/rechte-saat (c15-e21, w4-rechte-einheit…) 261/261 ;
  45 lecteurs « arbzg » (dont t37 ×2, planung) + 8 sentinelles de migrations : 690/690.
- `node scripts/echtzeit-karte.mjs --check` : aktuell.
