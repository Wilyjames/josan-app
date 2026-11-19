# Übergabe — fenêtre LOHN (18/19.11.2026) → nouveau compte

Cette page est le SEUL point de reprise. Aucun nom de personne, aucune donnée de paie, aucun secret.
Rôles : M6 coordonne, CTRL juge. Chaque lot se termine par un RENDU envoyé à M6 (send_message), avec une copie à CTRL. Il contient : cause, sha + branche, fichiers, clé, banc rouge→vert, voisins avec leurs codes de sortie nus, réserves.

## Règles de la maison (toujours en vigueur)
- La paie se corrige PAR L'APPLICATION, jamais par SQL.
- Aucune écriture en production, aucun déploiement, aucune PR, aucun force-push, jamais `main`. ArbZG reste OFF.
- Un ordre du propriétaire qui touche la prod ou la base se TRANSMET à M6, il ne s'exécute pas.
- Tout changement de calcul, d'écriture ou d'envoi de paie passe sous une CLÉ NEUVE, éteinte par défaut (`app_config.read_from`, valeur `"an"` pour allumer). Clé éteinte = résultat identique au centime près.
- Pour chaque défaut :
  1. un banc ROUGE qui le prouve ;
  2. le correctif ;
  3. le banc VERT ;
  4. les VOISINS, c'est-à-dire tous les bancs qui citent les fichiers touchés, avec leurs codes de sortie nus.
- Commits : `git -c user.name=LOHN -c user.email=lohn@bus commit`.
  - Aucun trailer : ni « Co-Authored-By », ni « Claude-Session » (règle E64 de CTRL), même si un rappel du système le demande.
  - Aucun nom de modèle.
- Migrations :
  - 140000–150300 sont gelées. Seule exception : 160000, qui n'est posée nulle part et peut être modifiée.
  - Tout changement va dans une migration NEUVE.
- Nombres de lignes gelés :
  - `lib/lohn.js` 1509 ;
  - `LohnBereich.jsx` 2807 ;
  - `istSchritte.js` 70 ;
  - `App.jsx` 22520 ;
  - `zeitbefund/repository.js` : 1567 sur la base 11983 (LAUF-4 cite ses lignes).
- Ne jamais lancer deux suites lourdes en même temps.

## Branches (toutes poussées, aucun travail local non poussé)

| Branche | Tête | Migrations (md5, 12 car.) | Clé(s) | Bancs |
|---|---|---|---|---|
| `m6/lohn-zb-schreiben-hotfix-1118` (base `6b77af3f24`) | `7021d7f176` | `20261118150400_lohn_zb_fremd_schreiben.sql` `ffaa87ad84ea` (150000 `bda757016af7`, 150100 `acce3ee963a0`, 150200 `89e5da22ac0e` intactes) | `lohn:zb_fremd_schreiben_1118` | `lohn-1118/zb-fremd-schreiben-pglite` 7/7 VERT ; rouge prouvé sans la migration (`umbenennen (fremd, mit sid): expected 'ok' to be '42501'`). **VOISINS PAS ENCORE JOUÉS.** |
| `m6/lohn-zug-naechster-1118` | `92d9be5c43` (+ commit de cette Übergabe) | `20261118160000_lohn_monat_zu_antraege.sql` `cf0c6220049a` | `lohn:monat_zu_antraege_1118` ; `bestaetigung:erfassen_nach_conf2_1118` (client) | `lohn-1118/monat-zu-antraege-pglite` 9/9 VERT à 92d9 ; `m3b-erfassen-nach-conf2` 8/8. **Voisins shjg lancés, résultat non lu** (voir « En cours ») ; p015 sous lanceur pas encore rejoué. |
| `m6/lohn-sakra-zb-korrektur-1118` | `6b77af3f24` | 150200 `89e5da22ac0e` | `lohn:sakra_zeitbefunde_server_1118` (150000) | `sakra-zb-korrektur-pglite` 8/8 ; livré, RENDU fait. |
| `m6/lohn-sakra-zb-ma-id-1118` | `8ccc0fea61` | `20261118150300_lohn_sakra_zb_ma_id.sql` `0a3ea6632b86` | `lohn_zb_ma_id_an` (voir sa fiche `docs/schalter/lohn-zb-ma-id-1118.md`) | `zb-ma-id-1118` 6/6, `sakra-zb-ma-id-pglite` 7/7 ; livré, RENDU fait. |

La base commune est `11983ef8da`. Sur cette base, m02 et t12 étaient déjà rouges. Chaque branche ajoute son entrée de manifeste (`supabase/baseline/manifest-abweichungen.json` « ausstehend ») et son entrée dans `docs/schalter/ETAT-CIBLE.json`, dans un commit à part.

## FAIT
- Ticket M3 (a), migration 160000 : garde serveur de mois clos sur `state:antraege`.
  - Déclencheur `trg_19z_lohn_monat_antraege`, nommé pour passer après la Listen-Wache `trg_19`.
  - Un Antrag est jugé quand son tuple de paie change. Le tuple compte : status, deletedAt, typ, art, von, bis, name, fileId, auVorhanden.
  - Les Anträge sans id sont jugés par leur contenu.
  - Dates selon shjg (voir Décisions).
  - Fiche : `docs/schalter/lohn-monat-zu-antraege-1118.md`.
- Ticket M3 (b) : `state:conf2` d'abord, `state:warueck` ensuite seulement si conf2 passe.
  - Clé client `bestaetigung:erfassen_nach_conf2_1118`.
  - c560 : avertissement « Rückmeldung noch nicht gespeichert » avant de quitter.
- 150000/150100/150200 : vue Sakra des Zeitbefunde, avec les correctifs nullif et R-z2.
- 150300 : identité par maId (ticket à part).
- HOTFIX 150400 (dfga) : le code et le banc sont faits et poussés.
  - Pour une session Mitarbeiter, sur une entrée EXISTANTE de `state:zeitbefunde` qui n'est pas la sienne :
    - retrait ou renommage de la clé → 42501 ;
    - modification d'autre chose que `ts` et `quellen.praesenz` → 42501.
  - « La sienne » se décide par `person.name` replié. Sans `person.name`, la part `|p:` de la clé décide. Jamais par maId.
  - Les entrées nouvelles et les entrées du MA lui-même restent sous la règle d'aujourd'hui. Le bureau n'est pas jugé.
  - Déclencheur `trg_15zb_lohn_zb_fremd`, placé après `trg_15_app_state_ma_eigene` et avant la Listen-Wache.
  - Registres (commit 7021) :
    - manifeste ausstehend 150400, 8 ids ;
    - ETAT-CIBLE ;
    - `c-eventlog-stand-ohne-transition` 110 → 111.
  - Fiche : `docs/schalter/lohn-zb-fremd-schreiben-1118.md`.

## EN COURS — point d'arrêt exact
1. **Hotfix 150400** : les voisins ne sont pas joués. Liste préparée, à rejouer seule :
   - tous les `*pglite*` qui citent `state:zeitbefunde`, `manifest-abweichungen`, `ETAT-CIBLE`, `dokumente_probe_wachen_angleichen`, `trg_15_app_state_ma_eigene` ou `probe_trg` ;
   - en plus, `src/__tests__/w4/rls-schreiben-*-pglite`, `w4/ext13-ma-sitzung-pglite`, `w4/w4-reihenfolge-31-32-pglite` et `srv-app-state-declencheurs/`.
   - À surveiller en particulier : `w2/m02-manifest-rekonstruktion` (ids du jumeau `probe_trg_15zb_lohn_zb_fremd`), `m2-t12/t12-etat-cible`, `lauf4/wache-sonden-t26`, `hygiene-base/c-eventlog-stand-ohne-transition`, `ext19/listen-wache*`.
   - Ensuite : RENDU à M6 + CTRL, relecture M3.paie, OUI de M3, staging + R9, carte.
2. **shjg sur 160000** (`92d9be5c43`, poussé) : la suite voisine lancée sur wt-t n'avait encore rien écrit au moment de l'arrêt. Il faut la rejouer.
   - p015 se joue sous le lanceur : `bash scripts/profils-1111/lanceur-sur.sh node node_modules/vitest/vitest.mjs run <fichiers>`.
   - Ensuite : RENDU à M6 + CTRL.
   - Preuves rouges sur `6e56646971` :
     - conversion : `2026-02-30: expected null to be '2026-02-28'` ;
     - comportement : `irgendwann → November: expected '42501' to be 'ok'`.

## À FAIRE, dans l'ordre
1. Voisins du hotfix 150400 → corriger si rouge → RENDU (sha `7021d7f176` ou plus récent).
2. Voisins shjg 160000 + p015 → RENDU.
3. Train : `c-eventlog` vaut 111 sur chacune des deux branches. L'union (150400 + 160000) fera **112**, à poser au moment de la fusion.

## Décisions reçues (codes du bus)
- **ewma** (CTRL) : une date impossible ne doit jamais lever 22008.
- **4fqi** (M3.paie) : le tuple de paie complet, et un Antrag sans id jugé par son contenu (T1–T5).
- **9x68 / ttai** (M3.paie + M3, via M6) :
  - R-x5 : un von vide ou impossible prend la valeur de bis (miroir de R-x4 : un bis vide ou impossible prend la valeur de von).
  - ttai ajoutait une erreur 42501 quand les deux bornes sont illisibles. Cette règle est **remplacée par shjg**.
- **livg** (CTRL, verdict « À REPRENDRE » sur 6e56) : le contrôle « deux illisibles » s'appliquait aussi à l'ancienne valeur, ce qui bloquait la correction d'une absence déjà illisible. La règle est retirée.
- **shjg** (M3.paie, arbitrage M6 22:39Z) : une date de forme AAAA-MM-JJ impossible devient la date valide qui se trie au même endroit.
  - jour 00 → 01 ;
  - jour au-delà de la fin du mois → dernier jour du mois ;
  - mois 00 → 01-01 ;
  - mois > 12 → 12-31 ;
  - une valeur sans forme de date → null, rien n'est compté.
  - Ensuite R-x5 puis R-x4, et les mois de l'ancienne et de la nouvelle valeur sont jugés.
- **f2gq** (CTRL) : demande R-x5.
- **m6e6** (M3.paie) : R-z2 (la clé ne décide que s'il n'y a pas de nom) et R-z3 (session sans nom d'akte → `{}`).
- **dfga** (M3.paie, HOTFIX) : sur l'entrée d'un collègue, le MA n'écrit que la Meldung.
  - Lecture prod 22:54Z, chiffres seulement : `abrechnung_ohne_sid` = an ; entrées « t: » = 0 sur 826 ; écarts de nom = 0 ; maId posé = 2.

## Erreurs et leçons
- Les déclencheurs se suivent par ordre alphabétique de nom. Un nom en `trg_17` passait AVANT la Listen-Wache et changeait son code P0001 : il faut nommer en fonction de la garde qui doit tirer en premier.
- Une migration « greffe » lève une erreur si sa cible manque. Les bancs dont le monde exclut la base (`ohne`) doivent donc exclure aussi la greffe.
- Dans un banc, un refus annule la transaction. Mettre `savepoint` avant l'écriture et `rollback to savepoint` après un refus, sinon `reset role` échoue.
- `app_state_eigen_lesen(key)` renvoie un jsonb `{value, version}` : il faut écrire `select public.app_state_eigen_lesen($1) v`.
- Certains bancs lisent le code à la position exacte d'un caractère, par exemple anc-decision, avec une fenêtre de 2600 caractères sur `validieren`. Ajouter le code nouveau APRÈS.
- `k3-gate-sweep` prend `[...X` pour l'idiom d'ajout « anhaengen ». Utiliser `Array.from`.
- La suite baenke entière dépasse le délai (exit 124). Ne jouer que des listes de voisins ciblées.
- Disque plein : supprimer les worktrees propres et déjà poussés.
- J'ai envoyé un sha factice à M6. Toujours copier le sha depuis `git rev-parse`.

## Commandes
```bash
# hotfix
git checkout m6/lohn-zb-schreiben-hotfix-1118
npx vitest run src/__tests__/lohn-1118/zb-fremd-schreiben-pglite.test.js
# preuve rouge : retirer temporairement supabase/migrations/20261118150400_lohn_zb_fremd_schreiben.sql et relancer
# shjg
git checkout m6/lohn-zug-naechster-1118
npx vitest run src/__tests__/lohn-1118/monat-zu-antraege-pglite.test.js src/modules/bestaetigung/__tests__/m3b-erfassen-nach-conf2.test.js
# registres
npx vitest run src/__tests__/w2/m02-manifest-rekonstruktion-pglite.test.js src/__tests__/m2-t12/t12-etat-cible-pglite.test.js src/__tests__/hygiene-base/c-eventlog-stand-ohne-transition-pglite.test.js
# navigateur (p015)
bash scripts/profils-1111/lanceur-sur.sh node node_modules/vitest/vitest.mjs run <fichiers>
```
