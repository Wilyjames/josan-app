# RAPPORT a/mig-1111 — A.mig (relecture et preuve des migrations)

Fenêtre A.mig, chef A.chef-train. Session de RELECTURE : aucune base lue (ni staging ni prod), `migration-anwenden.mjs` et `db-manifest.mjs` jamais lancés, aucun fichier de `supabase/migrations` modifié. Tout ce qui suit est lu dans git ou joué en local (PGlite).
Marques : [GIT] = relu par moi dans git / rejoué en local · [DIT] = écrit par un autre, non rejouable sans base · DOUTE = à trancher avant le geste.

## 1. Les 6 migrations du train 30 — candidate `claude/coord-trains-27-28-pamhni` @2a8b95bc09 [GIT]

Méthode : lecture ligne à ligne des 6 fichiers (1 277 lignes) ; pour chaque fonction REDÉFINIE, `diff` du corps contre sa dernière définition antérieure ; recherche de toute définition intermédiaire ; balayage `delete|drop|truncate|alter|revoke|grant|policy|update|insert` (chaque ligne trouvée est citée ci-dessous).

Constat commun aux 6 [GIT] : **aucun `DELETE`, aucun `TRUNCATE`, aucun `DROP TABLE/COLUMN/CONSTRAINT`, aucune policy créée, modifiée ou supprimée, aucun `role_permissions` touché, aucune écriture dans `app_state`, rien posé dans `app_config`.** Tous les `REVOKE` portent sur des objets NEUFS de la migration, ou répètent mot pour mot le `REVOKE` déjà présent dans la définition précédente (3 fonctions, citées). Toute nouvelle conduite est derrière un interrupteur absent = AUS.

### 20261111101000_lot_a_miete_zeilen.sql (248 lignes)
- **Fait** : 3 fonctions neuves — `material_miete_zeilen_an()` :89 (lit l'interrupteur `read_from["material:miete_zeilen"]`), `material_spiegel_spec()` :105 (les 9 parties + `miete` si interrupteur AN), `material_miete_zeilen_schalten(boolean)` :156 (la bascule) — et REDÉFINIT `kvs_material_voll` :126.
- **Redéfinition prouvée** : seule définition antérieure = 20261027080000:139-171 (20261031180000 ne la cite qu'en commentaire). `diff` des corps : UNE différence, le littéral des 9 parties remplacé par `public.material_spiegel_spec()` :144 ; le littéral de :112-117 est identique caractère pour caractère à celui de 20261027080000. Interrupteur AUS ⇒ même spécification.
- **DELETE** : aucun. **DROP** : aucun. **Droits** : `revoke` :101, :123, :248 sur fonctions neuves ; `revoke` :153 sur `kvs_material_voll` = identique à 20261027080000:171 (déjà fermée à public/anon/authenticated). Rien de retiré. `grant execute … to authenticated` :102 sur le lecteur d'interrupteur (un booléen).
- **À la pose** : aucune ligne de table n'est écrite. Les `insert/update` (:139, :147 `kv_spiegel_fehler` ; :201-204 `app_config` ; :208 `kv_zeilen_domaenen` ; :215 `kv_lese_quellen`) sont DANS les corps de fonctions ; `material_miete_zeilen_schalten` n'est appelée par personne (aucun droit à anon/authenticated/service_role, :248).
- **Idempotence / rejeu** : `create or replace` ×4, `comment`, `revoke/grant` : rejouée, elle redonne le même état (banc `lot-a/miete-zeilen-pglite` :196 la rejoue).
- **Ordre** : indépendante des 5 autres. Dépend d'objets en prod : `kvs_material`, `kv4_spiegeln`, `kv_zeilen_rueckfuellen`, `kv_spiegel_an`, `kv_lese_paritaet`, `app_config`.
- **Retour** : interrupteur jamais mis ⇒ rien à défaire côté données. Fonctions : rejouer `kvs_material_voll` de 20261027080000 puis `drop function` des 3 neuves (en-tête :81-85).
- **Remarque pour le jour de la bascule (pas pour la pose)** : `…_schalten(true)` réécrit `kv_lese_quellen.spec` de « material » par `material_spiegel_spec()` (:215). Vérifié [GIT] : aucune migration après 20261027080000 ne change cette spec ; les 9 parties sont donc bien l'état actuel.
- **Verdict : relue, rien à signaler.**

### 20261111102000_lot_b_ma_eigen_schreiben_je_eintrag.sql (411 lignes)
- **Fait** : 5 fonctions NEUVES, aucune redéfinition : `app_state_eigen_eintrag_an` :87 (interrupteur `read_from["eigen_eintrag"]` / `["eigen_eintrag.<clé>"]`), `…_fuegen` :108 (fusion par ligne, pure), `…_nz` :246 et `…_bereiche` :264 (zones de garde, pures), `app_state_eigen_schreiben_eintrag` :319 (la porte neuve).
- **DELETE / DROP** : aucun. **Droits** : `revoke` :102, :240, :259, :315, :410 sur fonctions neuves ; `grant execute … to authenticated` :411 sur la porte neuve = un droit AJOUTÉ, pas retiré. Les deux anciennes portes ne sont pas touchées.
- **Élargit-elle un droit ?** Non, relu : la porte neuve est SECURITY DEFINER mais (a) interrupteur AUS ⇒ :341-343 rend la main à `app_state_eigen_schreiben` telle quelle ; (b) AN ⇒ elle ne fait que choisir la VALEUR et la VERSION passées à l'ancienne porte (:387), elle-même SECURITY DEFINER avec ses gardes sur `auth.uid()` (20261029180600:801-957) ; la part comparée vient de `app_state_eigen_lesen` (SECURITY DEFINER, 20261103172000:464), donc de ce que le compte lit déjà.
- **Écritures (dans le corps, seulement interrupteur AN, seulement `state:antraege`)** : `insert … on conflict do update` dans `kv_zeilen_waechter` :399-401 ; `update kv_zeilen_fremd set version = v_marke` :402. Si aucune marque n'existait, la ligne reste avec version 0 (pas de DELETE) : équivalent à « absente », car les lecteurs font `coalesce(kv_zeilen_fremd_version(…), 0) > v_bv` (20261101565000:160, :173).
- **Idempotence / rejeu** : `create or replace` ×5 ; rejouée = même état.
- **Ordre** : indépendante. Dépend d'objets en prod (`app_state_eigen_schreiben`, `app_state_eigen_lesen`, `app_state_grundschluessel`, `app_state_hat_eigen`, `app_state_eigene_ids`, `app_state_eigener_name`, `app_state_ma_namensschluessel`, `kv_zeilen_fremd`, `kv_zeilen_waechter`).
- **Retour** : retirer l'interrupteur (immédiat, en-tête :76-79) ; au besoin `drop function` des 5 (:80-83) — le client retombe seul sur l'ancienne porte (PGRST202/42883).
- **Détail vérifié** : les classes de caractères de `…_nz` (:253, :257) contiennent bien U+00A0 (octets `302 240` lus par `od`), conforme au commentaire :244-245.
- **Verdict : relue, rien à signaler.**

### 20261111106000_lot_f_dokumente_ma_seit.sql (149 lignes)
- **Fait** : 2 fonctions NEUVES de lecture : `dokumente_wahlkoepfe_seit(p_marke)` :59 (SECURITY INVOKER, sous la RLS de l'appelant) et `dokumente_ma_koepfe_seit(p_marke)` :93 (SECURITY DEFINER, première garde `dokumente_ma_eingeschraenkt()` :113 rejouée à chaque appel). Marque identique ⇒ `{unveraendert,…}` sans contenu ; sinon l'ancienne lecture `|| {marke}`.
- **DELETE / DROP / écriture** : aucun (les deux sont `stable`). **Droits** : `revoke` :89, :148 sur fonctions neuves ; `grant … to authenticated` :90, :149 = ajout. Aucune ancienne fonction touchée.
- **La marque couvre-t-elle tout ce dont dépend la réponse ?** Relu : `dokumente_ma_koepfe_lesen` → `dokumente_ma_wurzeln` → `app_state_ma_akte` (profiles, `app:stammdaten`, `mitarbeiter` via `ma_von_source` : tous dans la marque, :118-128) et `dokumente_ma_kaesten` (`plan:week:%` : dans la marque, :130-133) ; `state:dokumente` : :114. Ni `current_date` ni `now()` dans cette chaîne. Les interrupteurs (`app_state_ma_sitzung`, `c15_tuer_zu`) ne sont pas dans la marque mais sont rejugés à chaque appel par la garde :113.
- **Idempotence / rejeu** : `create or replace` ×2 ; même état.
- **Ordre** : indépendante des 5 autres. **Retour** : `drop function` des 2 (:52-53), le client retombe sur les anciennes portes.
- **Verdict : relue, rien à signaler.**

### 20261111106100_lot_f_datei_kopf.sql (214 lignes)
- **Fait** : table NEUVE `app_state_datei_kopf` :59 (dérivée : une ligne par clé `file:%`), RLS activée :72, aucun droit client :73, classée `system` :74-78 ; fonctions neuves `…_kopf_an` :81, `…_kopf_setzen` :94, `…_kopf_folgen` :119 (déclencheur), `…_kopf_holen` :145, `app_state_datei_meta_kopf` :162 ; **déclencheur NEUF `trg_98_datei_kopf` sur `app_state`** :137-142 (AFTER INSERT OR UPDATE, `when (new.key like 'file:%')`).
- **DELETE** : aucun. **DROP** : un seul, `drop trigger if exists trg_98_datei_kopf` :137 — le déclencheur de cette même migration, recréé à la ligne suivante ; aucune donnée. **Droits** : `revoke` :73 sur la table neuve, :90, :117, :135, :158, :213 sur fonctions neuves. `app_state_datei_meta` (ancienne porte) non touchée.
- **Fuite possible par `…_kopf_holen` (DEFINER, ouverte à authenticated) ?** Non : :156 exige `app_state_lesbar(p_key)`, la fonction même de la policy de lecture de `app_state` (20261105030000:7), en plus du triple version/horloge/longueur.
- **« Mot pour mot »** vérifié : le repli :201-207 est identique au corps de `app_state_datei_meta` de 20261105030000 ; `audit_g6_datei_kopf` est exécutable par authenticated (20261104030300:61).
- **Effet à la pose** : `create trigger` prend un verrou SHARE ROW EXCLUSIVE sur `app_state` le temps de l'instruction (écrivains en attente, lecteurs non). Ensuite chaque écriture d'une clé `file:%` calcule l'en-tête ; une erreur est avalée (:127-131) et ne casse jamais l'écriture de la pièce.
- **Idempotence / rejeu** : `create table if not exists`, `on conflict do nothing`, `create or replace`, `drop trigger if exists` + `create trigger` : rejouée = même état, les lignes de la table dérivée sont gardées.
- **Ordre** : DOIT précéder 106200 (qui appelle `…_kopf_setzen` et lit la table). Dépend de `audit_g6_datei_kopf`, `tabellen_klassen`, `app_state_lesbar` (en prod).
- **Retour** : en-tête :46-53 (retirer l'interrupteur, `drop trigger`, `drop function` ×5 ; la table peut rester).
- **Banc de structure** : le compte de déclencheurs d'`app_state` passe à 72 et `trg_98_datei_kopf` est nommé (hygiene-base/c-eventlog ⑤ :103-118, vert).
- **DOUTE (mineur, ne bloque pas la pose)** : quand une pièce `file:%` est retirée d'`app_state`, sa ligne reste dans `app_state_datei_kopf` (nom de fichier, type, taille, sha256) — l'en-tête le dit :39-40. Aucun client ne peut la lire (aucun droit ; `holen` exige le triple d'une ligne vivante). Ce n'est pas un DELETE manquant au sens des règles (on ne supprime pas), mais c'est une trace nominative qui survit à la pièce : à inscrire comme dette pour le propriétaire du lot F (archivage/purge de la table dérivée par une migration neuve si Wilfrid le veut). Tranché : la pose n'attend pas — Wortlaut « on archive, on ne fait jamais de DELETE en prod » ; la table n'est lisible par aucun profil.
- **Verdict : relue ; DOUTE mineur noté (lignes orphelines de la table dérivée), rien qui bloque.**

### 20261111106200_lot_f_datei_kopf_nachziehen.sql (63 lignes)
- **Fait** : fonction NEUVE `app_state_datei_kopf_nachziehen(p_max)` :19 (service_role seul, :60-61) et **l'appelle une fois** :63 : pour chaque clé `file:%` sans en-tête à jour, calcule l'en-tête dans la table dérivée. Lit `app_state`, n'y écrit rien.
- **DELETE / DROP** : aucun. **Droits** : `revoke` :60 sur fonction neuve.
- **Idempotence / rejeu** : ne touche que ce qui manque ou diffère (:36-37) ; rejouée sur un état à jour = 0 ligne (banc datei-kopf ⑤ :161, vert).
- **Ordre** : APRÈS 106100, obligatoirement (sinon `relation app_state_datei_kopf does not exist`).
- **Retour** : `drop function` (:16) ; les lignes dérivées peuvent rester.
- **DOUTE (durée en prod)** : c'est la SEULE des 6 qui travaille sur des données à la pose : elle lit en entier chaque pièce `file:%` (détoast). L'en-tête annonce « staging 251 pièces / 36 Mo : quelques secondes » [DIT]. Le nombre et le poids des pièces en PROD sont [INCONNU] de moi (je ne lis aucune base). Si la porte d'API coupe la requête (délai), rien n'est perdu : la fonction existe peut-être déjà ou pas (une seule requête = à relire), et un rejeu reprend où il faut ; `select public.app_state_datei_kopf_nachziehen(200)` par tranches est prévu par la signature. À faire par celui qui pose : relever dans le journal staging la durée de 106200 avant la prod, et poser 106200 hors pointe.
- **DOUTE (résultat non journalisé)** : le `select` final :63 rend `{gesetzt, unlesbar, offen}` ; rien dans le fichier n'échoue si `unlesbar > 0` ou `offen > 0`. Le journal de pose ne le montre que si l'outil imprime le résultat. Sans effet de droit ni de donnée (interrupteur `datei_kopf` AUS ; une pièce sans en-tête est lue comme aujourd'hui), mais avant de mettre l'interrupteur à « ein » il faut lire ce compte.
- **Verdict : relue ; DOUTE : durée du rattrapage en prod inconnue, compte `unlesbar/offen` à relever — ne bloque pas la pose, bloque la bascule de `datei_kopf`.**

### 20261111106300_lot_f_eigen_lesen_viele_eintraege.sql (192 lignes)
- **Fait** : fonction NEUVE `app_state_eigen_lesen_viele(jsonb)` :41 (interrupteur `read_from["eigen_lesen_viele"]` + plus de 64 entrées) ; REDÉFINIT `app_state_eigen_lesen_pfade` :61 et `app_state_eigen_lesen_projektion` :106.
- **Redéfinitions prouvées** : seule définition antérieure des deux = 20261103172000 (aucune migration intermédiaire ne les redéfinit). `diff` : UNE condition changée dans chacune (:79 et :133, `and not public.app_state_eigen_lesen_viele(…)`), plus une ligne de commentaire. Interrupteur AUS ⇒ `…_viele` rend toujours false ⇒ même chemin qu'avant.
- **DELETE / DROP / écriture** : aucun. **Droits** : `revoke` :58 (neuve) ; :104 et :192 = identiques à 20261103172000:309 et :452. Rien de retiré.
- **Idempotence / rejeu** : `create or replace` ×3 ; même état.
- **Ordre** : indépendante des 5 autres ; dépend de 20261103172000 (en prod).
- **Retour** : retirer l'interrupteur (immédiat) ; entier : rejouer les deux fonctions de 20261103172000 puis `drop function …_viele` (:32-35).
- **Verdict : relue, rien à signaler.**

### Ordre de pose
101000 → 102000 → 106000 → 106100 → 106200 → 106300 (ordre des numéros). Seule contrainte réelle : **106100 avant 106200**. Aucune des 6 ne dépend de 20261105030100 (qui reste hors prod) : vérifié, aucune ne cite un objet de ce fichier.

## 2. Preuve de la pose en staging : ce que le dépôt contient
| Élément | Nature | Où |
|---|---|---|
| Les 6 fichiers présents à 2a8b95bc09 ; 742 fichiers dans `supabase/migrations` | [GIT] | `git ls-tree 2a8b95bc09 supabase/migrations/` |
| `ausstehend` de `supabase/baseline/manifest-abweichungen.json` à 2a8b95bc09 = 20261105030100 + les 6 (7 clés) | [GIT] | lu par moi |
| `ausstehend` sur `origin/coord/train-ecrans-5` @ac82d59cc9 (train 29, prod) = 20261105030100 seul | [GIT] | lu par moi |
| `manifest-produktion.json` : 735 migrations, dernière 20261110121000 ; aucun des objets des 6 n'y figure (0 occurrence) | [GIT] | lu par moi — cohérent avec « pas en prod » |
| « 6 migrations posées en STAGING, journaux : inscrit dans supabase_migrations.schema_migrations, code 0 » | **[DIT]** | REPRISE-PAR-A-1111.md §1.6 et §3 ; UEBERGABE-A-1111.md §2 |
| Journaux de pose staging (sortie de `migration-anwenden.mjs`) | **ABSENTS du dépôt** | cherchés dans `coord/uebergabe`, `coord/bus-1111`, la candidate : aucun fichier |
| Registre du bus `registre/jetons.md`, tableau « Poses en prod par A » | [GIT] : **vide** | aucune pose inscrite ; une ligne du journal (03:45Z) dit « relecture des 6 par A … GO prod après deploy du train 30 + journaux staging » |

**Conclusion** : la pose en staging des 6 n'est prouvée par AUCUN artefact dans git ; elle n'est que [DIT] par l'ancien coordinateur. Le dépôt prouve seulement que les 6 sont attendues (`ausstehend`) et absentes du manifeste de prod. Pour en faire une preuve, il faut une relecture du registre du staging (`select version from supabase_migrations.schema_migrations where version in (…)` + existence des objets) par celui qui a le droit de lire le staging — pas par moi dans cette session.

## 3. Bancs qui couvrent les 6, joués en local sur 2a8b95bc09 [GIT]
Commande : `npx vitest run <19 fichiers> --maxWorkers=4 --reporter=json`. **Code nu : 1** — 19 fichiers, 218 tests, 217 verts, 1 rouge. Rouge rejoué SEUL deux fois (`--maxWorkers=1`) : **code 0, 5/5**, deux fois.

| Banc | Tests | Code |
|---|---|---|
| lot-a/miete-zeilen-pglite (rejoue 101000, bascule EIN/AUS, parité, idempotence) | 26 | vert |
| lot-a-planung/zwei-planer-pglite (pris par le motif `lot-a`) | 10 | vert |
| lot-b-1111/lb-ma-je-eintrag-pglite · lb-client-pglite · lb-client | 44 · 7 · 24 | vert |
| lot-f-lesen-1111/dokumente-seit-pglite · ma-katalog-seit | 7 · 7 | vert |
| lot-f-lesen-1111/datei-kopf-pglite | 5 | **rouge sous charge (4/5)** : ④ `expect(tEin).toBeLessThan(tAlt)` 58,1 ms ≥ 48,3 ms ; pages TOAST 1749 → 0 vertes. Seul : 30,4 < 46,1 ms et 31,9 < 48,8 ms, **vert ×2** |
| lot-f-lesen-1111/datei-meta-client · eigen-viele-eintraege-pglite | 4 · 3 | vert |
| w4/w4-reihenfolge-31-32-pglite (ordre, les 6 dans NACH_32) | 3 | vert |
| hygiene-base/c-eventlog-stand-ohne-transition-pglite (72 déclencheurs, trg_98 nommé) | 8 | vert |
| w2/m02-manifest-rekonstruktion-pglite (manifeste + `ausstehend`) | 2 | vert |
| audit-e9/e9-status-check-4-pglite · e9-warueck-proposition-pglite | 16 · 8 | vert |
| kollision-0311/aufraeumen-indizes-pglite · lauf4/wache-sonden-t26-pglite | 5 · 7 | vert |
| qcm-los-n2/w1k2-waechter-uhr-pglite · s03/s03-schreib-quittung-aktivierung | 26 · 6 | vert |

Le rouge est une mesure de temps (PGlite en mémoire, 4 ouvriers) ; la preuve dure de ce test (0 page TOAST lue) est verte dans les deux cas. Même famille que le rouge « GEWINN bei AUS » déjà noté dans train-30.md.

## 4. Verdicts des 6 (une ligne chacune)
- 20261111101000 : relue, rien à signaler.
- 20261111102000 : relue, rien à signaler.
- 20261111106000 : relue, rien à signaler.
- 20261111106100 : relue ; DOUTE mineur : les lignes de la table dérivée survivent à la pièce retirée (dette, ne bloque pas).
- 20261111106200 : relue ; DOUTE : durée du rattrapage en prod inconnue (lit toutes les pièces `file:%`) ; relever `{gesetzt, unlesbar, offen}` — ne bloque pas la pose, bloque la bascule de `datei_kopf`.
- 20261111106300 : relue, rien à signaler.
- Preuve staging : **[DIT] seulement** — aucun journal dans git.

## 5. Migrations écrites sur leur branche, posées nulle part
(en cours — voir plus bas quand la section sera remplie)

## POINT D'ARRÊT
- Fait : §1 à §4 (les 6 du train 30), dossier envoyé à A.chef-train.
- En cours : §5 — relecture des 39 fichiers `20261111*` des branches `a/*` (4 281 lignes), contrôle des doublons et des plages.
- Je n'ai lu aucune base, posé aucune migration, modifié aucun fichier de `supabase/migrations`.
