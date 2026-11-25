---
type: VERDICT
lot: tagesbericht
sujet: VERDICT k97p E4 Zielgespräch r1 @dc850d28f4 : OUI SOUS RÉSERVE — R1 audit-schirm-rendu rouge neuf (ZielgespraechTeile sans défaut, à déclarer SANS_DEFAUT), R2 branche bâtie sur 62deb3d85b (avec D3) : à reprendre en cherry-pick sur la livraison finale 2c7b702064 (8 conflits mécaniques + `ohne` 310000/200000), R3 lien FK E4 → tagesbericht_ziele contre la purge A+3 et Auskunft sans Zielgespräche
refs: dc850d28f4
---

# VERDICT k97p · E4 Zielgespräch r1 (dc850d28f4) · relecture pour M8.tb2

Relecture en lecture seule pour TB.2. L'auteur, M8.ersatz-m3, ne vote pas. RENDU relu : ztni (07:28Z).

- Branche `ersatz/tb-e4-zielgespraech-r1` fetchée : tête **dc850d28f4**, un commit au-dessus de **62deb3d85b** (livraison TB.2 B+E qui **contient encore D3**).
- Diff 62deb3d85b..dc850d28f4 : 24 fichiers, +2406 / −5.
- Worktree jetable `/home/user/tb2-e4rev` (détaché, lien node_modules). Il a été retiré à la fin, avec son `.pgmodell`.
- Chaque vitest a été préfixé par `flock …/banc.lock`, avec `--maxWorkers=1`, uniquement sur des bancs ciblés.
- Aucun commit, aucune pose, aucun réseau Supabase, aucune variable d'accès lue.
- Les bancs temporaires n'ont jamais été suivis par git. Ils sont copiés dans `k97p-e4/banc/`.

## Grille k97p (15 points)

| # | Point | Verdict | Preuve |
|---|---|---|---|
| 1 | Identité, 0 trailer, aucun nom de modèle | **OK** | 1 commit `M8.ersatz-m3\|ersatz-m3@bus\|M8.ersatz-m3\|ersatz-m3@bus`. Le RENDU écrit « M8.ersatz-m3\|M8.ersatz-m3 », mais le courriel réel est ersatz-m3@bus (même écart d'écriture que dans t7dc). 0 Co-Authored-By, 0 Claude-Session. Aucun nom de modèle dans le message, les lignes ajoutées ou les noms de fichiers. Message en français « Tagesbericht E4 r1 : … ». |
| 2 | Migration au numéro réservé, inverse qui garde les tables, md5 | **OK** | `supabase/migrations/20261125300000_tagesbericht_zielgespraech.sql` : md5 **c84245982f93**, = annonce. 300000 est bien réservé à X5 E4 (zm24, 4jt5, hq1n). Inverse `supabase/rollback/20261125300000_tagesbericht_zielgespraech_inverse.sql` : md5 **bc4eee0206ee**, = annonce. L'inverse fait 8 `drop function if exists` dans l'ordre inverse, 0 DROP TABLE, 0 DELETE : les 2 tables et les Entwicklungsziele convenus restent. Le banc ⑪ joue aller → retour → re-aller. Seule migration touchée par le diff : `A` 300000. Aucune migration existante modifiée, en particulier ni 220000 ni 240000. |
| 3 | SECURITY DEFINER, search_path '' | **OK** | 8 fonctions, **8/8** `security definer` et `set search_path = ''`. |
| 4 | RLS sans policy, revoke | **OK** | `tagesbericht_zielgespraeche` et `tagesbericht_zielgespraech_ziele` : la boucle DO pose RLS on, `revoke all … from public, anon, authenticated` et `grant all … to service_role`, comme le gabarit basis. **0 `create policy`**. Classe `betrieb` dans `tabellen_klassen`. Voir NIT 3 pour `grant all`. |
| 5 | EXECUTE, 42501, aucun droit neuf | **OK** | 3 RPC (`_lesen(uuid)`, `_schreiben(jsonb)`, `_uebersicht()`) : revoke public, anon, puis grant authenticated, service_role. 5 internes à service_role seul. **6 × 42501** : clé AUS, lecture d'autrui sans être leitung, planen hors GF, gestes GF par une autre GF ou l'Admin, gestes de la personne par un tiers, Übersicht hors leitung. La leitung passe par la porte E existante (`tagesbericht_ziele_konto` → `sonder.vollzugriff`), la GF par `tagesbericht_dialog_gf` de B. **0 `role_permissions`**, aucun droit neuf. Le banc ⑩ compare `role_permissions` avant et après. |
| 6 | **0 × 40001 (PT409)** | **OK** | `grep -c 40001` sur la migration = **0**. 1 × `PT409` pour la version périmée. Côté client, `zielgespraechRepository.fehlerAus` traduit PT409 en KONFLIKT_CODE. La course de planen (index unique partiel) passe en 22023, pas en 40001. Le banc ⑫ vérifie le texte et `prosrc`. |
| 7 | Aucun DELETE | **OK** | 0 `delete`, 0 `truncate`. `absagen` archive (`archiviert_am`). Les cloches sont retirées par `tagesbericht_dialog_glocke_weg` de B, qui fait un UPDATE de `zurueckgezogen_am`, pas un DELETE. |
| 8 | Paie P2/P6 | **OK** | Lignes ajoutées : « Lohn », « Urlaub », « Abwesenheit », « Zeitbefund » et « Stundenzettel » n'apparaissent que dans des commentaires, la fiche et les regex des bancs Brandmauer (⑨) qui prouvent leur absence. La migration ne lit que `profiles` (role, aktiv), `app_config` (read_from), `tagesbericht_zuordnungen` et `tagesbericht_ziele`, et appelle les aides B/E. Aucune table ni fonction de paie ou de RH. |
| 9 | P4 (aucune échelle, note, classement, prime) | **OK** | Protocole en structure fermée sur trois couches : liste blanche des clés de l'op (`v_erlaubt`), liste blanche des clés du protocole et de chaque sous-objet (`_protokoll_pruefen`), puis protocole **reconstruit** à partir des 4 clés fixes. Aucune valeur numérique. La vue d'ensemble ne rend que des dates et un statut, triés par nom. Voir NIT 1 sur la couverture du banc. |
| 10 | Coque intouchée, pas de `tb-kopf` | **OK** | App.jsx, enteteModell.js, AuthGate.jsx, roles.js et styles.js ne figurent pas dans le diff. **0 `tb-kopf`** dans les lignes ajoutées : les classes sont `tb-zg-*`. Ce qui sort du module passe par le doc de patch `docs/tagesbericht/E4-APP-PATCH.md` (remplacement d'une ligne, sans insertion, sur le modèle B4). |
| 11 | Section de styles | **OK** | `src/styles/tagesbericht.js` : **§23** « Le Zielgespräch (E4…) », conforme à la table ztni/y4oy (§19 F1, §20 D3, §21 G3, §22 B, §23 E4, §24 F3/F4, §25 G2, §26 G1, §27 F2, §28 D4, §29 A+2b, §17 dernière). Ordre physique : 16 bis, 20, 22, 18, 21, **23**, 19, 17. Elle est avant 19 et 17, et §17 reste la dernière. `styles.test.js` vert. |
| 12 | S38 : `audit-schirm-rendu`, `audit-knopf-ohne-grund` | **KO : 1 rouge NEUF dans audit-schirm-rendu** (R1) | `audit-knopf-ohne-grund` : vert. `audit-schirm-rendu` : **506/507**, rouge « tagesbericht/ZielgespraechTeile se peint sans poison » : *aucun composant par défaut*. `ZielgespraechTeile.jsx` n'exporte que `ProtokollAnsicht` (nommé). Preuve du correctif : avec `"tagesbericht/ZielgespraechTeile"` ajouté à `SANS_DEFAUT` (l.297, à titre d'essai, puis `git checkout --`), le fichier passe **507/507**. |
| 13 | Clé AUS : rendu identique au bit près | **OK (rejoué)** | Voir ci-dessous : 208 rendus AUS, 3 392 092 octets, md5 **7732a85860170220dc8d6b9de3f7daa1** des deux côtés. |
| 14 | Rouge d'abord | **OK** | 5 gardes, plus une sixième garde dont la neutralisation seule ne rougit pas (NIT 1). Voir ci-dessous. |
| 15 | Conflits `git merge-tree` | **e7448b1dd1 : 0 conflit, mais importe D3** ; **2c7b702064 : 19 (merge) / 8 (cherry-pick)** (R2) | Voir ci-dessous. |

## Concept (v7 §0 Q1/Q4, §4 E, §6 P4 ; T4 §2.4 ; décisions TB.2)

- **Rôles :**
  - la GF (B : `sonder.vollzugriff` sans Administrator) ouvre l'entretien ;
  - seule la GF qui l'a ouvert peut ensuite le déplacer, l'annuler, écrire le protocole et le clore ;
  - l'Administrator lit.
- **La personne :**
  - elle prépare l'entretien, et cette préparation reste privée jusqu'à « freigeben », puis gelée ;
  - elle voit le protocole seulement une fois l'entretien clos ;
  - elle répond par bestätigen ou par une Stellungnahme, dans un délai de 14 jours ; passé ce délai, l'entretien est « nicht bestätigt », sans conséquence.
- **Entwicklungsziele :** ils naissent dans `tagesbericht_ziele` (art `person`, stand `offen`) **seulement** au bestätigen. Une Stellungnahme n'en crée aucun.
- **Cloches :** les aides existantes de B, avec des titres neutres.
- **Planification :** au plus un entretien planifié par personne (index unique partiel).
- **Conforme.** Le seuil « une fois par an » n'est pas forcé : la vue d'ensemble montre la dernière date, c'est la réponse par défaut.

## Clé AUS : rendus React réels (banc temporaire `zz-k97p-aus.test.jsx`, non suivi)

- **Méthode :**
  - `react-dom/server` avec les vrais composants `MeinTagesbericht` et `TagesberichteTeam` ;
  - mode démo ;
  - les lectures sont réellement jouées dans le `queryClient` de la maison : 4 passes, et chaque requête en attente est lancée par `query.fetch()` ;
  - Heute = 2026-11-25.
- **Les 26 rendus d'une carte :**
  - `MeinTagesbericht` : vues tag, KW et Monat, × J, J−1 et J−5, × écriture et lecture (`nurLesen`), soit 18 rendus ;
  - `TagesberichteTeam` : 8 onglets demandés (cockpit, kalender, lesen, stamm, stand, vorschlaege, vertretung, ziele).
- **Les 8 cartes AUS :**
  - vide ;
  - modul ;
  - modul + ziele ;
  - modul + ziele + dialog + erinnerung ;
  - zielgespraech « aus » (avec modul et ziele) ;
  - zielgespraech « an » sans ziele ;
  - zielgespraech « an » sans modul ;
  - zielgespraech seul.

| Rendus | Base 62deb3d85b | Base, 2e passage (déterminisme) | dc850d28f4 |
|---|---|---|---|
| 208 AUS (3 392 092 octets, **0 « wird geladen »**) | `7732a85860170220dc8d6b9de3f7daa1` | même md5 | `7732a85860170220dc8d6b9de3f7daa1` |

Chaque carte est identique des deux côtés :
- `1644c3737540…` sans ziele ;
- `7fa891894678…` avec modul + ziele ;
- `7c74f5030964…` avec dialog et erinnerung.

**Témoin positif** (modul + ziele + zielgespraech « an ») : **10 rendus sur 26 changent**. Ce sont les 9 vues d'écriture de Mein Tagesbericht (« Mein Zielgespräch » monté) et l'onglet `ziele` de Team (« Zielgespräche »). Les 9 vues de lecture (`nurLesen`) et les 7 autres onglets restent identiques, comme voulu.

Un premier passage avec `refetchQueries` laissait 145 rendus sur 208 en « wird geladen ». Il donnait aussi un md5 identique des deux côtés, mais il a été écarté comme preuve faible et remplacé par le passage ci-dessus.

## Bancs (worktree à dc850d28f4, `TZ=Europe/Berlin`, `PGLITE_MODELL_ORT=<wt>/.pgmodell`, `--maxWorkers=1`, sous flock)

| Banc | Résultat |
|---|---|
| `zielgespraech-pglite` + `zielgespraech-ansichten` | **26/26** (14 + 12, = RENDU) |
| `styles.test.js`, `schalter.test.js`, `audit-knopf-ohne-grund`, `interaktion.repository-surface` | verts |
| `audit-schirm-rendu` | **506/507, 1 rouge NEUF** (R1). 507/507 avec le correctif d'essai |
| `interaktion.repository-methodes` | 4/5. Le rouge « lernenRepository.quellen() — appelé dans hooks.js » est **antérieur** (G3, a4b30c6b25) et corrigé par e7448b1dd1. Rien d'E4 |
| Lot 1 : 8 fichiers | **674/676**, les 2 rouges ci-dessus |
| `aufbewahrung-`, `datenschutz-`, `dialog-`, `tagesbericht-basis-` et `ziele-pglite` (lignes `ohne:` touchées) | **5 fichiers, 129/129** |
| `node scripts/db-manifest.mjs vergleich` | **0 écart** (741 acceptés), = RENDU |

La suite complète du module n'a pas été rejouée : la consigne demande des bancs ciblés. Le RENDU annonce 39 fichiers, 1008/1008.

## Rouge d'abord (une garde à la fois, puis `git checkout --`, `git diff` vide après chaque restauration)

| Garde neutralisée | Résultat sur zielgespraech-pglite + ansichten (26) |
|---|---|
| (b) version périmée en `40001` au lieu de `PT409` | **3 rouges** : ② et ④ (« version périmée → PT409 ») et ⑫ (« aucune fonction … ne contient 40001 ») |
| (c) `_json` rend `vorbereitung` sans la condition « soi ou freigegeben » | **1 rouge** : ③ « préparation privée jusqu'à freigeben » |
| (d) client : `tagesberichtZielgespraechAn` sans `tagesberichtZieleAn()` | **1 rouge** : ansichten ④ « une des trois clés absente → rien de monté » |
| (e) bestätigen/Stellungnahme sans la garde des 14 jours | **1 rouge** : ⑦ « … après 14 jours (nicht bestätigt) → 22023 » |
| (a) liste blanche des clés de tête dans `_protokoll_pruefen` (seule) | **0 rouge, 26/26** : la garde est masquée par la liste blanche de l'op. Voir NIT 1 |
| (a2) liste blanche des clés de l'op (`v_erlaubt`) dans `_schreiben` (seule) | **6 rouges sur 14** (pglite) : ②, ③ (« clé hors liste »), ④ (« op.note »), et en cascade ⑤, ⑥ et ⑧. C'est cette garde qui porte P4 au premier rang. |

## Conflits (`git merge-tree --write-tree`)

- **Sur e7448b1dd1 :** rc 0, **0 conflit**, arbre 0dd4a40796.
  - **Mais** dc850d28f4 descend de 62deb3d85b. Ce merge importe donc toute la livraison TB.2 **avec D3** et le 220000 de 62deb3d85b (md5 d37389d771a2, alors que la livraison finale a 13c71ade897f).
  - Or D3 est sorti de la livraison TB.2 (jxlp, 0as8 : D3 vient de l'intégration D).
  - **Ce merge ne doit pas être fait tel quel.**
- **Sur la livraison finale 2c7b702064, en merge direct :** rc 1, **19 conflits**. Les deux réécritures de B+E (62deb3d85b et 1c7a4a286c) n'ont que a4b30c6b25 en commun.
- **Sur 2c7b702064 / 2b088865ae, en cherry-pick équivalent** (`--merge-base 62deb3d85b 2c7b702064 dc850d28f4`, = merge sur 2b088865ae) : rc 1, **8 conflits**, tous mécaniques :
  - `VERTRAG-STUFE-A.md` ;
  - `manifest-abweichungen.json` ;
  - les lignes `ohne:` de 5 bancs (aufbewahrung, datenschutz, dialog, tagesbericht-basis, ziele) : la version finale y a ajouté 200000 et 310000, E4 y ajoute 300000. Solution : union ;
  - `MeinTagesbericht.jsx` : le contexte d'E4 porte encore la ligne D3 `const vertretungAn = …`, retirée de la version finale. **Il faut la laisser tomber** et garder les 3 lignes E4.
- **Monde du banc E4 après intégration sur 2c7b702064 :** rejoué en copiant `20261125310000_tagesbericht_dsgvo_etapes.sql` de 2c7b702064, non suivi, retiré ensuite. Résultat : **`zielgespraech-pglite` tombe entier (14 skipped, rc 1)** sur `P0001 « A+3 (20261125310000) braucht … 200000 … »`. Les `ohne:` d'E4 ne connaissent ni 310000 ni 200000 : à ajouter à l'intégration (R2).

## Réserves

- **R1 · À CORRIGER avant le train (bloquant).**
  - Le problème : `audit-schirm-rendu` rougit, parce que `ZielgespraechTeile.jsx` n'a pas d'export par défaut (seulement `ProtokollAnsicht`, nommé).
  - Le correctif : ajouter `"tagesbericht/ZielgespraechTeile"` à `SANS_DEFAUT` (l.297 d'`audit-schirm-rendu.test.js`), avec sa raison en commentaire, sur le modèle de `tagesbericht/DialogGesten`. Autre voie : lui donner un export par défaut.
  - Preuve : 507/507.
- **R2 · Base d'intégration (bloquant pour le train, pas pour le code).**
  - Le problème : E4 r1 est bâti sur 62deb3d85b, qui porte D3, et non sur la livraison finale sans D3 (2c7b702064 / 2b088865ae).
  - Ce qu'il faut faire : l'intégrer **en cherry-pick du seul commit dc850d28f4** sur la tête qui porte la livraison finale, jamais en merge de la branche. Puis :
    - résoudre les 8 conflits par union, en retirant la ligne D3 de `MeinTagesbericht.jsx` ;
    - ajouter `20261125310000_tagesbericht_dsgvo_etapes.sql` (et `20261125200000_tagesbericht_vertretung.sql` quand D1 entre) au `ohne:` de `zielgespraech-pglite`, ainsi que 300000 au `ohne:` des bancs ajoutés depuis (`dsgvo-etapes-pglite`, `parcours`, etc.) ;
    - rejouer le module, les deux audits et vergleich sur la tête intégrée.
  - Alternative : demander à l'auteur un r2 rebasé sur 2b088865ae.
- **R3 · DSGVO, interaction avec A+3 (310000), avant le réel de la purge et avant la clé « an ».**
  - **(a) La purge casse.** `tagesbericht_zielgespraech_ziele.ziel_id` pointe vers `tagesbericht_ziele(id)` **sans ON DELETE**. Or la purge A+3 réelle (`20261125310000` l.452–520) supprime les `tagesbericht_ziele` échus. Sa fermeture « gardé si cité » ne connaît que `folgt_auf` et `eintraege.ziel_id`, pas le lien E4, et elle ne verrouille pas les tables E4. Dès qu'un Entwicklungsziel convenu dans un entretien passe l'échéance (fin d'année + 3 ans), la purge réelle échoue tout entière en **23503** : rien n'est purgé. C'est latent, puisque la purge est à blanc par défaut et que l'échéance est lointaine.
  - **(b) L'Auskunft ne voit pas E4.** `tagesbericht_auskunft` (Art. 15, A+3) ne rend **aucune** section Zielgespräch : préparation, protocole, Stellungnahme. Ce sont pourtant les données les plus « RH » du module. La fiche E4 dit seulement que l'Aufbewahrung (T4 : 2 ans après l'entretien suivant) est « un Entscheid für sich ».
  - **À trancher par TB.2 :** soit un A+3 bis (section `zielgespraeche` sous la clé, fermeture de purge étendue au lien E4, Aufbewahrung des entretiens), soit un E4 r2. Dans tous les cas, avant l'allumage de `tagesbericht:zielgespraech` et avant `aufbewahrung_loeschen`.

## NIT (non bloquants)

- **NIT 1.** La garde P4 « clé de tête hors liste » de `_protokoll_pruefen` n'a pas de banc qui lui soit propre : neutralisée seule, les 26 cas restent verts, car la liste blanche de l'op passe avant. Le protocole est de toute façon reconstruit à partir de 4 clés fixes (aucune clé étrangère ne peut être stockée). Un cas direct sur `_protokoll_pruefen` (service_role) rendrait la garde visible.
- **NIT 2.** L'en-tête de la migration dit « Base : 5446cc2601 », alors que la base réelle du r1 est 62deb3d85b. À corriger à la prochaine retouche : la migration n'est pas posée, son md5 changerait.
- **NIT 3.** `grant all … to service_role` sur deux tables « Nie löschen » : service_role garde DELETE et TRUNCATE. C'est conforme au gabarit basis, mais c'est le même constat que G1 NIT 1 (FIX5 a resserré `loeschprotokoll`).
- **NIT 4.** `(e ->> 'ziel_id')::uuid` dans `_protokoll_pruefen` et `markiert` : une kennung invalide est bien rattrapée en 22023 par les blocs `exception`. Rien à faire, c'est noté comme vérifié.
- **Info.** `ziel_sichtbar` s'appuie sur `tagesbericht_zuordnungen` (haupt et vertretung). Quand D1 entrera, il faudra vérifier si la notion de remplaçant doit suivre `traeger_am`.

## Vote

**OUI SOUS RÉSERVE** pour dc850d28f4.

**Ce qui tient :**
- **Grille et migration :** identité, 0 trailer, md5 c84245982f93 / bc4eee0206ee conformes à l'annonce, numéro réservé, inverse qui garde les tables.
- **Serveur :** 8/8 DEFINER avec search_path '', RLS sans policy, revoke, 6 × 42501, 0 × 40001 (PT409), aucun DELETE, aucun droit neuf.
- **Fond :** aucun accès paie ; P4 tenu par une structure fermée.
- **Client :** coque intouchée, 0 tb-kopf, §23 conforme.
- **Preuves :** clé AUS au bit près (208 rendus, md5 identique, témoin positif 10/26) ; rouge d'abord prouvé ; vergleich 0 écart.

**Conditions du OUI :**
- R1 corrigé ;
- R2 : intégration en cherry-pick sur la livraison finale sans D3, conflits résolus comme indiqué, bancs rejoués sur la tête intégrée ;
- R3 tranché avant l'allumage de la clé et avant le réel de la purge.

R3 et les NIT ne bloquent pas un deploy avec la clé AUS.

droits : relecture et vote k97p seulement, aucune pose (M8 seul pose)
