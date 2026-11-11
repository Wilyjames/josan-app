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

## 5. Migrations écrites sur leur branche, posées nulle part [GIT]

### 5.1 Inventaire, doublons, plages
Méthode : `git ls-tree` de `supabase/migrations/` sur les 2 111 branches d'origin (11.11, après `fetch --prune`), fichiers `2026111[1-9]*`.
- **46 fichiers distincts** : les 6 du train 30 + **39 non posés** (ci-dessous) + 1 doublon (246000).
- **Aucun numéro porté par deux noms de fichier. Aucun fichier avec deux contenus** selon la branche (un seul blob par nom, y compris 104000/104100/107000/208000/306000/306100 présents sur 3–4 branches).
- **DOUBLON DE CONTENU** : `20261111246000_uk_bedarf_soll_ohne_doppel.sql` (a/mod-unterkunft-1111 @6862ede809) et `20261111305000_uk_bedarf_soll_ohne_doppel.sql` (a/rev-unterkunft-1111 @37d6294bc6) = même blob dd3df80a95. 305000 est le numéro de NUMEROS-1111 ; a/rev-unterkunft contient a/mod-unterkunft et n'a plus 246000. → **ne jamais fondre a/mod-unterkunft-1111 seule** (246000 est hors registre).
- **MÊME CHANGEMENT DEUX FOIS** : `dokumente_ablauf_pruefen` est redéfinie par 111910 (lot L) ET par 301000 (lot H, décision n° 32) — corps identiques, seul le commentaire diffère (prouvé, annexe). Sans danger dans un ordre ou l'autre ; 301000 est le numéro du registre.
- **Renumérotations de NUMEROS-1111** : 318000→308000 (fuhrpark), 322000/322100→306000/306100 (ln), 331100→309000 (notation) : FAITES — aucun fichier 318000, 322000, 322100, 331100 sur aucune branche. **Renumérotation à demander : aucune**, sauf le retrait de 246000 (ci-dessus, déjà fait sur rev-unterkunft).
- **ANNONCÉES, ABSENTES** (inchangé depuis REPRISE §3) : 307100 (corr-g3), 208100–208300 (chat).
- **Hors NUMEROS-1111 mais présentes** : 104200 (lot D), 107100 (lot G), 111960 et 111970 (lot L), 310000 (rev-bestaetigung, « 310000 et suivants » du coordinateur). Toutes dans la plage de leur lot, sans collision.
- **Plages neuves** A 400000–409999, M1 410000–419999, M2 420000–429999 : **0 fichier** à ce jour (57 branches m1/* et m2/* lues).
- `ausstehend` de chaque branche liste ses migrations (15 branches lues) ; seule 104100 n'y est pas — normal, elle ne pose que des lignes dans une table neuve (aucun écart de catalogue).

### 5.2 Preuve mécanique (PGlite, local, aucune base réelle)
Base reconstruite = les 742 migrations de 2a8b95bc09, puis les 39 fichiers UN À UN dans l'ordre des numéros ; après chacun : diff du catalogue (corps + ACL de chaque fonction, policies, déclencheurs, tables/colonnes/ACL, contraintes, index) et des lignes de réglage (`role_permissions`, `app_state_eigen_spec`, `app_state_lesematrix`, `app_config`) ; puis REJEU du même fichier et second diff. Script et sortie condensée en annexe.
- **39/39 s'appliquent sans erreur** dans l'ordre des numéros, sur la candidate du train 30.
- **39/39 idempotentes** : le rejeu ne change rien au catalogue ni aux lignes de réglage.
- **Chaque « repris mot pour mot »** est vrai sur la base reconstruite : pour les 26 fonctions vivantes redéfinies, le diff avant/après ne contient QUE les lignes annoncées (ex. `app_state_ma_projektion` : +2 lignes ; `eigene_mitarbeiter_id` : +3 ; `tankbeleg_einreichen` : 1 condition). C'est le point que la lecture seule ne pouvait pas trancher (ces fonctions sont patchées par `pg_get_functiondef` dans 5 migrations antérieures).
- Aucune table, colonne ou contrainte porteuse de données RETIRÉE. ACL retirées sur de l'existant : 2 (111400). Policies changées : 2 + 15 (111000 ; 304200).
- **Limite** : la preuve vaut pour la base 2a8b95bc09. Les migrations qui réécrivent une fonction entière sont des PHOTOS : si une autre migration touchant la même fonction est posée entre-temps, la photo l'écrase. → rejouer cette preuve sur la tête du train au moment de fondre chaque lot (5 s de base + quelques secondes).

### 5.3 Verdicts, une ligne par migration (branche @tête lue)
**Lot D — a/lot-d-feld-merge-1111 @ae368f2b0b** (interrupteur `feld_merge.<domaene>`, AUS)
- 104000 feld_merge_kern : 2 tables neuves (RLS, aucun droit client), 8 fonctions neuves ; aucune fonction vivante touchée. **Relue, rien à signaler.**
- 104100 feld_merge_regeln : 5 lignes dans la table neuve, `on conflict do nothing`. **Relue, rien à signaler.**
- 104200 waechter_neutral : `add column if not exists` sur la table neuve ; redéfinit `kv_zeilen_setzen_felder` (de 104000) ; 2 `update` de ses propres lignes. **Relue.** Ordre DUR : 104000 → 104100 → 104200 (posée avant 104100, elle ne marque aucune règle, sans erreur). Rejouer 104000 après 104200 remet l'ancienne porte : ne jamais rejouer 104000 seule.

**Lot G — a/lot-g-offline-nummern-1111 @eb8976231b** (interrupteur `nummern_server`, AUS)
- 107000 nummer_ziehen : 3 tables neuves, 2 fonctions neuves ; droit exigé = `app_state_schreibbar` de la clé. **Relue, rien à signaler.**
- 107100 : 2 lignes d'inscription. **Relue, rien à signaler.** Après 107000.

**Lot J — a/lot-j-geld-sicht-1111 @7dec30073c** (la tête a bougé depuis REPRISE : 9287a29b8c)
- 109000 geld_sicht_rechte : 8 lignes AJOUTÉES à `role_permissions` (2 droits neufs, semés une seule fois). Aucun retrait. **Relue ; c'est un droit de profil (PROTOCOLE §5 : décision à plus d'un compte) — pas de n° dans DECISIONS-1111 : à inscrire par A.**
- 109100 geld_sicht_schalter : **DOUTE.** À la POSE (interrupteur AUS) elle écrit la spec de `state:material` : `{"ma": …}` devient `{"ma": …, "schreiben": "ganz", "ohne": […]}` (:192-211, prouvé annexe). Or `app_state_eigen_schreiben` (20261029180600) refusait jusqu'ici toute session Dispo sur cette clé (« n'a pas de part », spec vide hors « ma ») ; avec `schreiben: ganz` la porte SECURITY DEFINER s'ouvre, jugée seulement par `coalesce(app_state_matrix_urteil(key), true)`. L'en-tête dit « jugé par la matrice d'écriture comme avant » ; le banc lot-j prouve la parité de LECTURE AUS (7 profils) [DIT, non joué par moi]. Je n'ai pas la preuve qu'un profil Dispo SANS droit d'écriture sur `state:material` reste refusé par cette porte après la pose. → banc à exiger du propriétaire du lot J avant staging : « interrupteur AUS, profil sans schreiben.material, rpc app_state_eigen_schreiben('state:material') = 42501 avant ET après ». Autres points relus sans reproche : ligne de matrice désarmée, déclencheur neuf sur `app_config`, rien de retiré. Jamais prouvée avec l'interrupteur du lot A (`material:miete_zeilen`) allumé en même temps.

**Lot L — a/lot-l-sicherheit-1111 @99a730dd77** (17 fichiers ; le lot n'a pas fusionné le train 30)
Cinq migrations RÉDUISENT un accès SANS interrupteur. PROTOCOLE §5 : « Ce qui RÉDUIT ce qu'un profil voit ou peut faire … se livre derrière un interrupteur AUS » ; §7 : « Aucun droit d'accès retiré sans décision de Wilfrid ». DECISIONS-1111 ne les nomme pas (n° 3, 18, 20 couvrent 111920, 111950/960, 111970). Je tranche : **staging oui, prod non, tant que A n'a pas inscrit une décision** (ce sont des fermetures de fuite, aucune ne retire un geste d'écran selon leur en-tête — c'est l'argument pour une décision, pas une dispense) :
- 111000 rls_namensfang : **DOUTE (décision).** `drop policy` + `create policy` PLUS ÉTROITES sur `sakra_kanal_nachrichten` et `ln_anfrage_mahnungen` (la faute `e.id = e.id` ouvrait tout). Prouvé : seules les deux conditions fautives changent. Entre drop et create : fermé (RLS active), pas ouvert.
- 111100 nachrichten_nur_eigene : **DOUTE (décision + un cas).** Déclencheur BEFORE UPDATE neuf sur `nachrichten` : un participant ne modifie plus le message d'un autre par REST. Cas à trancher : `old.autor_id is null` ⇒ 42501 (:45) — un message ancien sans `autor_id` ne peut plus être corrigé ni retiré par son auteur.
- 111200 einreichen_garde : **DOUTE (décision).** `ln_einreichen` et `tankbeleg_einreichen` : « le serveur » = `auth.uid() is null` au lieu de `jwt_rolle() is null` (un compte connecté sans rôle ne saute plus la garde). Touche la porte qui écrit `ma_konto_bewegungen` : aucune ligne de calcul ne change (prouvé : 1 condition par fonction), mais c'est un geste retiré à un type de compte.
- 111300 monatsabschluss_ma : **DOUTE (décision).** `update app_state_eigen_spec` : la part du Mitarbeiter de `state:monatsabschluss` perd `schnappschuss` (minutes payées des collègues). Réduit ce que le profil Mitarbeiter reçoit, sans interrupteur.
- 111400 med_maske : **DOUTE (décision).** `REVOKE EXECUTE … FROM authenticated` sur deux fonctions EXISTANTES (`med_maske()`, `med_stueck_verdeckt(…)`) : ACL prouvée retirée (annexe). L'en-tête dit qu'aucun appelant INVOKER n'existe [DIT] ; je n'ai trouvé aucun `rpc` dans `src` mais ne l'ai pas prouvé pour les policies/vues.
Les douze autres (toute réduction derrière un interrupteur absent = AUS) :
- 111500 dispoprofile_fremd_fest : déclencheur neuf sur `app_state` (73ᵉ ; le banc c-eventlog du lot attend 73). **Relue.**
- 111600 inaktives_konto : redéfinit `eigene_mitarbeiter_id()` et `app_state_drole()` — deux fonctions lues par presque toutes les policies ; +3 lignes chacune (prouvé). **Relue ; à poser hors pointe, photo à re-prouver à la pose.**
- 111700 zeitbefunde_ma : redéfinit `app_state_ma_projektion` (+2 lignes, prouvé) ; non armée. **Relue ; photo à re-prouver à la pose** (fonction patchée par 5 migrations).
- 111800 glocke/notify : déclencheur neuf sur `notifications` ; `drop constraint` + `add constraint` du CHECK d'`edge_drossel` (élargi à « notify », aucune donnée) ; `edge_drossel_zaehlen` garde son `delete` de lignes de compteur périmées (déjà là, technique, pas une donnée métier). **Relue.**
- 111900 personalakte_datei : `app_state_datei_gesundheit` +9 lignes derrière interrupteur. **Relue.**
- 111910 dokument_ablauf_berliner_tag : `current_date` → jour de Berlin ; sans interrupteur, ne déplace qu'une alerte d'une heure. **Relue ; doublon de 301000.**
- 111920 stammdaten_ma (décision n° 3). **Relue.**
- 111930 verlauf_richtigstellung : déclencheur neuf sur `event_log` et ses 14 partitions. **Relue.**
- 111940 namensrueckfall : 3 fonctions, une condition chacune ; redéfinit `app_state_datei_gesundheit` de 111900 → **111900 avant 111940**. **Relue.**
- 111950 puis 111960 (décision n° 18) : `app_state_dispo_schreib_urteil` ; **111950 avant 111960**, jamais 111950 seule en prod (le LN-Manager perdrait `state:wa` si l'interrupteur était mis). **Relues.**
- 111970 antraege_daten (décision n° 20) : 2 juges, 1 appel remplacé chacun. **Relue.**

**Revues**
- 208000 chat_nebendaten — a/rev-dispoteam-1111 @a8927acd0e (décision n° 17, interrupteur AUS) : 2 fonctions neuves ; `update` de la clé du fil dans 4 tables, aucune ligne supprimée. **Relue, rien à signaler.**
- 301000 sante_prod — a/lot-h-banc-rapide-1111 @e6b35ddcbc (décision n° 32) : 1 expression ; ACL inchangées (prouvé). **Relue, rien à signaler.**
- 302000 papierkorb — a/rev-papierkorb-1111 @375eb5a6b1 (décision n° 23) : 2 colonnes ajoutées à `papierkorb_verfallen`, `drop constraint if exists` de sa propre contrainte neuve ; `papierkorb_leeren` archive la ligne ENTIÈRE puis fait `delete from papierkorb` (:67) et refuse si l'archive n'est pas écrite. **Relue.** Il reste un DELETE dans la fonction, mais après archivage complet et dans la même transaction : c'est la décision n° 23 ; je le signale pour que A le sache.
- 303000 rechte_setzen — a/rev-rechte-1111 @ca7709ef22 (n° 29) : seul le texte d'une erreur change (prouvé). Les `delete from role_permissions` sont ceux de l'éditeur de droits, déjà là. **Relue, rien à signaler.**
- 304000, 304100, 304200, 304300 — a/rev-verlauf-1111 @b6022734b5 (n° 26, interrupteur `verlauf:lohnsatz_maske`, AUS) : **Relues.** Ordre DUR 304000 → 304100 → 304200 → 304300. 304200 fait `drop policy` + `create policy` de `event_log_select` sur la table et ses 14 partitions : plus étroite seulement quand l'interrupteur est « an » (`verlauf_direkt_verdeckt` rend false sinon) ; elle RÉÉCRIT la policy avec un texte fixe — identique à la base reconstruite (prouvé), mais si la policy de PROD différait, elle serait remplacée : à comparer au manifeste de prod avant la pose. 304300 patche par expression régulière toute fonction portant l'ancien masque (3 trouvées : `verlauf_seite`, `verlauf_richtigstellungen`, `verlauf_zu_refs`) et lève si le motif n'est reconnu qu'en partie.
- 305000 uk_bedarf — a/rev-unterkunft-1111 @37d6294bc6 : règle de la cloche serveur ; ACL inchangées. **Relue ; pas de numéro de décision cité ; branche « PAS DE WAGON » dans REPRISE §4.**
- 306000 puis 306100 — a/rev-ln-1111 @26d9fa1e88 (n° 5) : 306000 pose l'interrupteur AUS ; **306100 l'inverse : « digital » est ADMIS dès la pose** (défaut true, « aus » = frein). C'est un élargissement décidé (n° 5), pas une réduction. **Relues ; à savoir : poser 306100, c'est allumer.**
- 307000 material_stueck_ganz — a/corr-g3-divers-1111 @ab3622c046 (n° 9, interrupteur AUS) : +9 lignes dans `material_rueckgabe_einreichen`. **Relue.** Tête ab3622c046 = WIP (REPRISE §4 : « ne pas fondre la tête », vert = 17aab2113b) ; le fichier est le même aux deux.
- 308000 gf_fuehrerschein — a/rev-fuhrpark-1111 @24cf919747 (n° 30) : 1 ligne AJOUTÉE à `role_permissions`. **Relue, rien à signaler.**
- 309000 notation — a/rev-notation-1111 @476fe4c0bb (interrupteur AUS) : +3 lignes. **Relue ; DOUTE mineur** : la variable `c` (jsonb) et l'alias de table `c` de la ligne :74 portent le même nom dans la fonction — PL/pgSQL ne valide pas à la création, donc ma preuve ne l'exerce pas ; le banc rev-notation-1111-w1 du lot doit être vert [DIT, non joué par moi].
- 310000 umbenennen — a/rev-bestaetigung-1111 @ebf9558afc : `mitarbeiter_umbenennen` +49 lignes ; écrit `state:erinner`, `state:warueck`, `state:planungsfaelle` au renommage (nom neuf, ancien gardé dans `name_vorher`), rien supprimé ; un refus de la garde des parts n'annule pas le renommage. **Relue, rien à signaler** (pas d'interrupteur : elle n'ôte rien, elle complète une cascade existante).

### 5.4 Ordre de pose proposé (quand les lots seront fondus et les décisions prises)
Dans chaque lot, l'ordre des numéros. Contraintes dures : 104000→104100→104200 · 107000→107100 · 109000→109100 · 111900→111940 · 111950→111960 · 304000→304100→304200→304300 · 306000→306100. 301000 et 111910 : l'une ou l'autre, ou les deux. Avant chaque lot : rejouer la preuve §5.2 sur la tête du train (les photos de fonctions).

## 6. Doutes ouverts (à trancher par A.chef-train / A)
1. Pose staging des 6 du train 30 : [DIT] seulement, aucun journal dans git (§2).
2. 106200 : durée du rattrapage en prod inconnue ; relever `{gesetzt, unlesbar, offen}` (§1).
3. 106100 : lignes orphelines de la table dérivée (dette).
4. 109100 (lot J) : écriture de `state:material` par la porte `app_state_eigen_schreiben` ouverte à la pose — banc d'écriture AUS à exiger.
5. Lot L 111000, 111100, 111200, 111300, 111400 : réductions sans interrupteur — décision de A à inscrire avant la prod ; 111100 : cas `autor_id` nul.
6. 304200 : policy `event_log_select` réécrite en dur — comparer à la prod avant la pose.
7. Doublon 246000/305000 : ne pas fondre a/mod-unterkunft-1111 seule.
8. 109000 : 8 droits ajoutés sans numéro de décision.

## 7. Chiffres
- Train 30 : 6 migrations, 1 277 lignes lues ; 3 fonctions redéfinies, 3 diffs d'une ligne ; 19 bancs, 218 tests, 217 verts sous charge, 218 après rejeu du rouge seul.
- Non posées : 39 fichiers, 4 281 lignes lues ; 39/39 appliquées et rejouées en PGlite sans erreur ; 26 fonctions vivantes redéfinies, toutes prouvées « base + lignes annoncées » ; 17 policies changées (2 + 15), 2 ACL retirées, 9 lignes ajoutées à `role_permissions`, 0 retirée.
- Doublons de numéro : 0. Doublon de contenu sous deux numéros : 1. Fichiers dans les plages 400000/410000/420000 : 0.

## 8. Faute de ma part
Le premier commit de cette branche (be2c378029) porte en pied la ligne d'attribution automatique de la session, qui nomme un modèle — contraire à « pas d'identifiant de modèle dans un commit ». Pas de force-push : il reste. Les commits suivants ne la portent plus.

## 9. Train 31 — les 10 migrations apportées par `origin/a/train-31-assemblage-1111` @8429f3f0c2 (ordre du chef, 04:01Z) [GIT]
Liste vérifiée par `git diff --name-only --diff-filter=A 2a8b95bc09 8429f3f0c2 -- supabase/migrations` : **10** fichiers ajoutés, aucun modifié ni retiré ; l'assemblage contient la candidate (752 migrations). Les 10 blobs sont **identiques** aux fichiers relus au §5 (104000, 104100, 104200, 301000, 303000, 306000, 306100, 308000, 309000, 310000). 308000 à la tête rendue 0d1e9b4dda : même blob 8287017249 ; 0d1e9b4dda n'est PAS ancêtre de l'assemblage (il contient 24cf919747 ; les 2 commits de plus = fusion du train 29 + rapport, aucun changement de migration).
`ausstehend` de l'assemblage : les 6 du train 30 + 104000, 104200, 301000, 303000, 306000, 306100, 308000, 309000, 310000 (104100 absente : normal, lignes seules).

Preuve §5.2 rejouée sur 8429f3f0c2 (base 752) : **10/10 posées sans erreur, 10/10 idempotentes**, mêmes diffs qu'au §5.

| Migration | Ce qui travaille à la pose | Droits | Verdict |
|---|---|---|---|
| 104000 lot D | 2 tables neuves, 8 fonctions neuves | rien de retiré ; tables sans droit client | relue, rien à signaler |
| 104100 lot D | 5 lignes dans `kv_feld_merge_regeln` (neuve) | — | relue, rien à signaler |
| 104200 lot D | 1 colonne sur la table neuve, 2 `update` de ses lignes, porte redéfinie | — | relue ; après 104000 et 104100 |
| 301000 lot H (sort avec lot-h, en dernier) | 1 expression dans `dokumente_ablauf_pruefen` | ACL inchangées | relue, rien à signaler |
| 303000 rev-rechte (n° 29) | rien sur les données | **aucun droit accordé ni retiré** : seul le TEXTE du refus « Dieses Recht kann der Rolle „%“ nicht entzogen werden » change (nom du profil au lieu du code) ; signature, gardes, EXECUTE (authenticated, service_role) identiques | relue, rien à signaler |
| 306000 rev-ln | porte `app_state_ln_ma_inhalt_garde` : 1 clause | rien de retiré ; interrupteur AUS | relue |
| 306100 rev-ln (n° 5) | `ln_ma_digital_an()` : défaut **true** | ÉLARGIT : le compte Mitarbeiter peut écrire `st = "digital"` dans `state:ln` dès la pose (« aus » = frein) | relue ; à savoir : la poser, c'est allumer |
| 308000 rev-fuhrpark (n° 30) | 1 `insert … on conflict do nothing` | **ACCORDE** `sonder.fuehrerschein_pflegen` au rôle `geschaeftsfuehrung`, et à lui seul ; avant : `administrator`, `fuhrpark` ; après : `administrator`, `fuhrpark`, `geschaeftsfuehrung`. Rien de retiré | relue, rien à signaler |
| 309000 rev-notation | 3 lignes dans un déclencheur ; interrupteur AUS | — | relue ; le doute « variable c / alias c » est LEVÉ : banc w1-pglite vert (6/6) |
| 310000 rev-bestaetigung | `mitarbeiter_umbenennen` +49 lignes ; n'écrit qu'à l'appel | rien de retiré ni élargi (le refus de la garde des parts reste un refus) | relue, rien à signaler |

Ordre : celui des numéros ; durs : 104000→104100→104200, 306000→306100. Aucune ne dépend de 030100.

**Bancs sur 8429f3f0c2** (20 fichiers : lot-d-feld-merge ×3, rev-rechte, rev-ln, mod-rev-ma-design/ln-digital-an, rev-fuhrpark ×3, rev-notation ×2, rev-bestaetigung ×2, sante-prod/s1, komm-12/team-anzeigename, w2/fuehrerschein-setzen, w4-rechte-einheit, w4-reihenfolge, c-eventlog, m02-manifest) : **code 1 — 145 tests, 143 verts, 2 ROUGES RÉELS** (pas des mesures de temps) :
1. `w2/fuehrerschein-setzen-pglite.test.js` ⑥ :61 — attend que `sonder.fuehrerschein_pflegen` soit porté par les mêmes rôles que `fuhrpark.write` (`administrator`, `fuhrpark`) ; 308000 y ajoute `geschaeftsfuehrung`. Le banc dit l'ancienne règle, la décision n° 30 la change : à réécrire par le propriétaire (rev-fuhrpark) aussi strict (« = rôles fuhrpark.write + geschaeftsfuehrung »). Le fichier est le même à 0d1e9b4dda : rouge là aussi.
2. `w4/w4-reihenfolge-31-32-pglite.test.js` « même catalogue » — un seul écart, mesuré : `koerper:app_state_ln_ma_inhalt_garde()`. Cause : 306000 redéfinit cette fonction, dont la dernière définition (20261107192500) est dans la liste NACH_32 du banc ; il faut y inscrire « 20261111306000 » (comme les 6 du train 30). Aucun risque en prod (20261107192500 y est posée depuis longtemps) ; c'est le banc qui doit suivre.
Tant que ces deux bancs sont rouges, la règle « banc vert avant prod » n'est pas tenue pour 306000 et 308000.

## 10. Train 31 — migrations des wagons serveur (ordre du chef, reprise 11.11 ~10:00Z) [GIT]
**Base de la preuve : `origin/a/train-31-assemblage-1111`**, prouvée deux fois parce qu'elle a bougé pendant le travail : d'abord @8f3aed2243 (751 migrations, aucun des fichiers), puis **@32ea67301a (dernière tête, 11.11 ~11:20Z)**, où l'assembleur a DÉJÀ fondu 17 des fichiers — s-komm à **32b85295b7 (sans 423021 ni 423130)**, s-realtime sans 426100 — plus **421000** (s-chantier, hors de ma liste, vue en passant). Local seulement : PGlite, aucune base lue, rien posé.

### 10.0 Verdicts
VERT = posable tel quel. DOUTE = la migration est bonne ; il manque un acte d'assemblage (entrée de manifeste, banc à faire suivre). ROUGE = ne pas poser tel quel : le fichier ou l'ensemble doit changer.
| Migration | Verdict | Raison |
|---|---|---|
| 305000 r28 | **VERT** | preuve ok ; manifeste juste ; bancs verts (uk-bedarf-soll 5/5 sur sa tête, uk-bedarf-server vert sur 32ea67301a) ; = 246000 : jamais 246000 |
| 400200 u-roles n°3 | **VERT** | AUS, à l'octet ; manifeste juste ; banc 3/3 sur sa tête. La BASCULE retire l'écriture stamm/mitarbeiter à l'Einsatzleitung : décision à inscrire avant (§7 « aucun droit retiré sans décision ») |
| 410000 t-serveur | **VERT** | additif, table fermée, portes = celles du fil ; manifeste juste ; banc vert |
| 423000, 423010, 423030, 423100, 423110, 423200, 423300 | **DOUTE** | SQL bon, interrupteurs AUS où il faut ; manifeste absent (annexe C) |
| 423020 + 423120 telles que fondues (s-komm @32b85295b7) | **ROUGE** | sans 423021 et 423130 : `komm-12/zitat-alle-gruppen` ③ et `sim5…` ⑨ rouges (mesuré sur 32ea67301a) ; avec elles : verts → fondre s-komm @7e3a266ba1, puis DOUTE (manifeste) |
| 423021, 423130 | **DOUTE** | absentes de l'assemblage ; à fondre ; manifeste |
| 423210 | **ROUGE** | S-KOMM-16 (`chat_ungelesen_tabellen` : `<>` → `is distinct from`) est SANS interrupteur et casse la parité RPC = repli client : `ext38/chat-ungelesen-tabellen` ①③ et `gpt-retest/retest-chat-bilanz` ①②③ rouges (le client `chat/repository.js:880` `.neq("autor_id", uid)` écarte toujours les messages sans auteur ; le script de retest staging dirait ROUGE pour 12 rôles). Les 3 gardes (13–15, AUS) sont bonnes. Correction : retirer le bloc S-KOMM-16 de 423210 (posée nulle part) OU livrer dans le même wagon le client + les deux bancs |
| 425000 | **DOUTE** | manifeste ; pose = verrou d'écriture d'`app_state` le temps de l'index |
| 425100 | **DOUTE** | parité prouvée 22/22 ; manifeste ; `sim5…` ② rouge : le banc fige « 1 policy en InitPlan casté », il y en a 9 → à réécrire par s-index, aussi strict ; staging : n = 22 (10.4) |
| 425200 | **DOUTE** | identique au corps de `papierkorb_darf_lesen` ; manifeste |
| 426000 | **ROUGE** | déclencheur BEFORE UPDATE neuf sur `app_state` SANS réalignement de la sonde : en prod `dokumente_probe_paritaet()` nommerait `trg_99z_app_state_stempel` dans `fehlt` ; banc `lauf4/wache-sonden-t26` ③ rouge. Correction (prouvée localement : t26, w4, m2-s-realtime 26/26 verts) : ajouter en fin de fichier le bloc `do $probe$ … perform public.dokumente_probe_wachen_angleichen() … $probe$;` de 20261108250600 ; + manifeste (avec `trigger:dokumente_wache_probe.probe_trg_99z_app_state_stempel`). Avant la BASCULE « server » : jouer en staging le chemin direct des dokumente (`dokumente_direkt_bereit` compare `am` à `app_state.updated_at`) |
| 426100 | **DOUTE** | absente de l'assemblage (s-realtime @a7f4ce1a63) ; manifeste |
| 421000 s-chantier (hors liste, relue en survol) | **DOUTE** | AUS, preuve ok, idempotente ; manifeste absent (5 entrées, annexe C) |

### 10.1 Inventaire, têtes, collisions
| Wagon | Tête demandée | Tête lue à 10:00Z | Fichiers |
|---|---|---|---|
| r28 `a/rev-unterkunft-1111` | 37d6294bc6 | 7340032ea0 (WIP « bancs rouges voulus » : NE PAS prendre) | 305000 |
| u-roles n°3 `a/u-roles-2-1111` | 2a9a2a0457 | 545f9c16bd (même blob) | 400200 |
| t-serveur `m1/t-serveur-1111` | 8c3f446bb9 | 8c3f446bb9 | 410000 |
| s-komm `m2/s-komm-1111` | 32b85295b7 (10) — **fondue telle quelle dans 32ea67301a** | **7e3a266ba1 (12 : + 423021, + 423130)** | 423000…423300 |
| s-index `m2/s-index-1111` | c73efe93d0 | 28a83961ad, puis e61e5746f7 (+ **425300**, hors de ce dossier) | 425000, 425100, 425200 |
| s-realtime `m2/s-realtime-1111` | 0f0abbcc77 (1) | a7f4ce1a63 (2 : + **426100**) | 426000 (+ 426100) |

- Fichiers communs aux deux têtes : **blobs identiques** (16/16). Aucun fichier modifié ni retiré dans `supabase/migrations` par ces wagons.
- **Collisions : 0.** Sur les 2 228 branches de `origin` : chacun des 20 numéros a un seul nom de fichier et un seul blob. À 8f3aed2243 aucun n'y était ; à 32ea67301a, 17 y sont (mêmes blobs).
- **246000 = 305000** : `git diff` entre `a/mod-unterkunft-1111:…246000…` et `37d6294bc6:…305000…` est VIDE (même contenu, renuméroté). `a/mod-unterkunft-1111` est ancêtre de `a/rev-unterkunft-1111`, qui a retiré 246000. 246000 n'est ni dans l'assemblage ni dans l'`ausstehend`. Règle : **on pose 305000, jamais 246000 ; jamais `a/mod-unterkunft-1111` seule.**

### 10.2 Preuve PGlite (script : annexe A ; dans l'ordre des numéros)
Sur 8f3aed2243 : **20/20 posées sans erreur, 20/20 rejouées à l'identique.** Sur 32ea67301a (les 18 fondus retirés de la base puis reposés, + 423021, 423130, 426100) : **21/21 posées, 21/21 idempotentes, mêmes diffs** ; 425100 y réécrit toujours 22 policies. Aucun DELETE, aucun TRUNCATE, aucun DROP de table ou de fonction. Seuls `drop trigger if exists` avant leur `create trigger` (423210 ×3, 426000 ×1). Aucune ligne de `role_permissions` ajoutée ni retirée ; aucun GRANT de table à `authenticated`/`anon`.

### 10.3 Par migration : ce qui AGIT à la pose, droits, interrupteur, retour
| Migration | Agit à la pose | Droits / réduction | Interrupteur | Retour arrière |
|---|---|---|---|---|
| 305000 r28 | 1 corps : `_uk_bedarf_soll` (une Zuordnung copiée à l'identique ne compte qu'une fois) | aucun ; EXECUTE déjà révoqué à tous (250800), redit à l'identique | — (calcul d'affichage Unterkunft, pas de paie) | rejouer `_uk_bedarf_soll` de 20261108250800 (pas de bloc ROLLBACK dans le fichier) |
| 400200 u-roles | 1 fonction neuve + 1 corps (`app_state_feld_halt`) | à EIN : l'Einsatzleitung perd l'écriture stamm/mitarbeiter d'`app:stammdaten` | **AUS** (`read_from["stammdaten.schreiben_ohne_plan"]="ein"`) ; AUS = à l'octet | retirer la clé ; ou rejouer 20261029181000 + drop de la fonction |
| 410000 t-serveur | 1 table neuve (RLS, AUCUNE policy, tout révoqué), 2 index, 6 fonctions (3 RPC `authenticated`), **1 ligne `tabellen_klassen`** | additif ; portes = celles du fil ; 42501 sans oracle | aucun (capacité neuve ; client `GRUPPE_ANHANG_SERVER=false`) | drops de la fiche (aucune donnée d'avant touchée). À savoir : octets en `bytea` (≤ 60 Mo/personne/24 h) |
| 423000 | 1 corps (`team_namen_lesen`, perf) | aucun | — | rejouer 20261109112500 |
| 423010 | 2 corps (citation suit le texte édité) | aucun | — | rejouer 20261109111000 |
| 423020 | 2 corps (rejeu idempotent ; un compte désactivé sort d'« offen ») | aucun droit (affichage à l'émetteur) | — | rejouer 20261110110300 + 20261109111000 |
| 423021 | 1 corps (rejeu = même cible seulement) | aucun | — | rejouer le bloc de 423020 |
| 423030 | 1 fonction neuve `komm_schalter_an` + 2 corps | à AN : refus 22023 d'un geste aujourd'hui accepté | **AUS** (`team:verwalter_wirksam`="an") | rejouer 20261108260200 + drop |
| 423100 | 1 corps (`glocke_meldungen` : adresses entières, même condition) | aucun | — | rejouer 20261110110700 |
| 423110 | 2 corps (`mitteilung_schutz`, `notification_update_schutz`) | à AN : réduit | **AUS** ×2 (`mitteilungen:ma_schutz`, `glocke:empfaenger_schutz`) | rejouer 20261010110000, 20260912200000 |
| 423120 | 3 corps | à AN : réduit | **AUS** ×2 (`komm:konto_inaktiv_zu`, `glocke:dm_zurueckziehen`) | rejouer 20261029180800, 20261026200600, 20261107170100 |
| 423130 | 1 fonction neuve + 2 corps (même règle, sans lire `profiles` par ligne) | aucun de plus que 423120 | AUS (même clé) | rejouer 423120 + drop |
| 423200 | 3 corps (tableau au lieu de `jsonb ‖`, perf) | aucun | — | rejouer 20261106150400 |
| 423210 | 3 fonctions + **3 déclencheurs BEFORE UPDATE** (`nachrichten`, `konversation_teilnehmer`, `interne_post_empfaenger`) ; 1 corps (compteur `is distinct from`) | à AN : réduit (13–15) ; le compteur compte en plus les messages sans auteur (rien de retiré) | **AUS** (`chat:tabellen_schutz`) ; AUS : 1 lecture d'`app_config` par UPDATE | drop des 3 déclencheurs et fonctions ; rejouer 20261030391000 |
| 423300 | 1 corps (perf, même cadre) | aucun | — | rejouer 20261110110900 |
| 425000 | **1 index** `app_state_updated_at_idx` (CREATE INDEX simple : écritures d'`app_state` bloquées le temps de la construction ; plus de mise à jour HOT) | aucun | — | `drop index if exists public.app_state_updated_at_idx` |
| 425100 | **22 policies réécrites** (ALTER POLICY, catalogue seul) — voir 10.4 | aucun : parité prouvée | — | rejouer la migration d'origine de chaque policy (prédicat = celui-ci sans le sous-select) |
| 425200 | **1 policy** `papierkorb.papierkorb_lesen` : appel → corps en ligne | aucun : identique mot pour mot au corps de `papierkorb_darf_lesen` (vérifié) ; ne touche que si la policy est encore l'appel | — | `alter policy … using (public.papierkorb_darf_lesen(domaene))` |
| 426000 | 2 fonctions + **1 déclencheur BEFORE INSERT/UPDATE sur `app_state`** (trg_99z, le dernier) | ne refuse rien | **AUS** (`app_state:stempel`="server") ; AUS : 1 lecture d'`app_config` par écriture d'`app_state` | retirer la clé ; ou drop trigger + 2 fonctions (pas de bloc ROLLBACK dans le fichier) |
| 426100 | 1 fonction (DEFINER, `config.write` ou service_role) ; rien ne l'appelle | aucun neuf (= RLS `app_config_schreiben`) | — | drop function (pas de bloc ROLLBACK) |

À savoir pour les fiches d'interrupteur : trois valeurs différentes — `"ein"` (400200), `"an"` (`komm_schalter_an`, 423xxx), `"server"` (426000).

### 10.4 425100 : les 22 policies, et ce que staging doit relever
La migration est **dynamique** : elle relit `pg_policies` de la base où on la pose et réécrit tout appel NU (sans `SELECT`) de 5 fonctions STABLE sans argument de ligne — `auth.uid()`, `authorize('…')`, `eigene_mitarbeiter_id()`, `eigene_meldungs_kanaele()`, `c15_e22_14_zu()` (STABLE vérifié dans PGlite) — en sous-select scalaire. Sur 8f3aed2243 + 423xxx, et sur 32ea67301a : **22 exactement** :
1–2. `divergenz_marken.audit_b_nur_dispo`, `ln_ablehnungsgruende.audit_b_nur_dispo` (c15_e22_14_zu)
3–8. `c15_e22_14_nur_dispo` sur `ansicht_rechte`, `anzeige_standard`, `plan_spalten_rechte`, `profilbilder`, `statistik_wirtschaftsregeln`, `verlauf_domaene_recht` (c15_e22_14_zu)
9. `app_config.audit_e4_app_config_weissliste` (c15_e22_14_zu)
10–16. `nachricht_lesungen.nachricht_lesungen_eigene`, `notification_quittungen.notification_quittungen_eigene`, `interne_post.interne_post_select`, `interne_post_empfaenger.{interne_post_empfaenger_insert, interne_post_empfaenger_lesung, interne_post_empfaenger_select}`, `dateien.dateien_select_eigenes_portrait` (eigene_meldungs_kanaele)
17. `profilbilder.profilbilder_schreiben` (eigene_meldungs_kanaele)
18. `schulungen.schulungen_eigene_select` (eigene_mitarbeiter_id)
19. `dokumente_wache_probe.dokumente_wache_probe_eigen` (auth.uid)
20–22. `datencenter_zurueckstellungen.{dc_zurueck_lesen, dc_zurueck_anlegen, dc_zurueck_aendern}` (authorize)
**Parité mécanique (PGlite)** : pour les 22, même commande, mêmes rôles (`{authenticated}`), même permissive ; prédicat USING et CHECK identiques à l'avant une fois le sous-select retiré. 0 écart.
**Staging doit relever :**
- (a) AVANT la pose, lecture seule (`begin; set local search_path = ''; … ; rollback;`) :
  `select tablename||'.'||policyname from pg_catalog.pg_policies where schemaname='public' and (coalesce(qual,'')||' '||coalesce(with_check,'')) ~ '(?<!SELECT )(?<![a-z_.])(public\.eigene_meldungs_kanaele\(\)|(auth\.uid|public\.authorize|public\.eigene_mitarbeiter_id|public\.c15_e22_14_zu)\((''[^'']*''(::text)?)?\))' order by 1;` → **n = 22, la liste ci-dessus**.
- (b) À la pose : NOTICE `S-INDEX-03 : 22 policies réécrites`. **n ≠ 22 → on arrête** et on compare la liste (a) au dépôt (dérive de la base).
- (c) Après : la requête (a) rend **0 ligne** ; un rejeu dit `0 policies réécrites`.
- 425200 : pas de NOTICE si elle agit ; `S-INDEX-04 : … rien fait` veut dire que la policy n'est plus l'appel → comparer avant d'aller plus loin.

### 10.5 Ordre de pose (ordres durs)
Ordre des numéros, avec ces contraintes dures : **423030 avant 423110, 423120, 423210** (`komm_schalter_an`) · **423020 → 423021** · **423120 → 423130** · 400200 posée en staging puis prod AVANT toute bascule de son interrupteur (sinon EIN ne ferme que l'écran) · 305000 jamais avec 246000. Sans dépendance entre wagons : 305000, 400200, 410000, 423xxx, 425xxx, 426xxx peuvent partir séparément. 425100 lit la base : la poser APRÈS toute autre migration du train qui touche une policy (seulement pour qu'elle les voie ; sinon rien de faux).
**s-komm se pose à 7e3a266ba1 (12 fichiers), PAS à 32b85295b7** : avec les 10 de 32b85295b7 seuls, deux bancs de l'assemblage rougissent en plus (`komm-12/zitat-alle-gruppen-pglite` ③ « rejeu de la même id », `sim5-abw-notifications-rls-je-zeile-pglite` ⑨) ; 423021 et 423130 les relèvent (mesuré).

### 10.6 Manifeste `supabase/baseline/manifest-abweichungen.json` (`ausstehend`)
- 305000 (1 clé), 400200 (3), 410000 (35) : **présentes et justes** — `w2/m02-manifest-rekonstruktion-pglite` ne relève aucun écart pour elles.
- **s-komm, s-index, s-realtime : AUCUNE entrée.** Avec les 20 fichiers, m02 relève **62 écarts** non nommés (s-komm 31, s-index 24 dont 23 policies, s-realtime 7). Sur 32ea67301a + 423021/423130/426100 : **67 écarts** (les 62 + 5 de 421000). Le bloc exact (70 lignes : une clé redéfinie par deux migrations est inscrite sous les deux) est en **annexe C** ; avec lui, m02 est **vert** (mesuré). Avec le correctif de 426000, ajouter sous 20261111426000 : `trigger:dokumente_wache_probe.probe_trg_99z_app_state_stempel`. À ajouter par l'assembleur (ou les propriétaires) avant le banc vert.

### 10.7 Bancs (local, PGlite)
- Sur 8f3aed2243 + 20 fichiers + annexe C : les 15 bancs PGlite des wagons + m02 → **14 fichiers verts** ; 2 rouges qui importent le code CLIENT du wagon (`mod-unterkunft-1111/uk-bedarf-soll-ohne-doppel` : `glocken.js` ; `u-roles-1111/stamm-ohne-plan-server` : `setRollenSchalter` de `roles.js`) → joués sur leurs têtes : **37d6294bc6 5/5 vert, 2a9a2a0457 3/3 vert**.
- `sim5-abw-notifications-rls-je-zeile-pglite` ② « seule la cloche porte l'InitPlan casté » : **ROUGE par 425100** (vert sans elle). Le banc fige l'ancien texte (1 policy) ; 425100 en met 9 sous la même forme, parité prouvée. Banc à réécrire par le propriétaire (s-index), aussi strict : la liste exacte des 9.
- Bancs de l'assemblage qui citent un objet touché (98 fichiers, 1 609 tests) sur 8f3aed2243 : **sans les 20 : 98/98 verts ; avec : 14 rouges, tous neufs** (ext38 ①③, gpt-retest ①②③, wache-sonden-t26 ③, uk-bedarf-server ①④, glocke-meldungen-paritaet ①④⑤, sim5 ②, w4-reihenfolge).
- Rejoués sur **32ea67301a telle quelle** (9 fichiers : m02, komm-12/zitat-alle-gruppen, sim5, ext38, gpt-retest, wache-t26, uk-bedarf-server, glocke-meldungen-paritaet, w4) : **code 1 — 10 rouges** : m02 (63 écarts), komm-12 ③, sim5 ②⑨, ext38 ①③, gpt-retest ①②③, wache-t26 ③. uk-bedarf-server, glocke-meldungen-paritaet et w4 y sont VERTS (client r28 et NACH_32 fondus).
- Même tête **+ 423021, 423130, 426100** : 8 rouges ; komm-12 ③ et sim5 ⑨ LEVÉS. Restent : ext38 ①③ + gpt-retest ①②③ (423210), sim5 ② (425100), wache-t26 ③ (426000), m02 (manifeste).
- + annexe C : m02 **vert**. + correctif sonde de 426000 : wache-t26, w4, m2-s-realtime **26/26 verts**.

## POINT D'ARRÊT (11.11 ~11:40Z) — A.mig : FINI
- §10 fait et rendu à A.chef-train : dossier des migrations serveur du train 31, prouvé sur l'assemblage @8f3aed2243 puis @32ea67301a (dernière tête).
- Verdicts (§10.0) : VERT 305000, 400200, 410000 · DOUTE 423000/010/021/030/100/110/130/200/300, 425000, 425100, 425200, 426100, 421000 (manifeste ; 425100 : sim5 ② à faire suivre) · ROUGE 423210 (S-KOMM-16 sans interrupteur, parité RPC/client cassée), 426000 (sonde `dokumente_wache_probe` non réalignée), s-komm fondue à 32b85295b7 (il faut 7e3a266ba1).
- Actes qui restent, à d'autres : assembleur — fondre s-komm @7e3a266ba1 et s-realtime @a7f4ce1a63, ajouter l'annexe C ; s-komm — 423210 ; s-realtime — bloc sonde dans 426000 ; s-index — banc sim5 ②. Puis rejouer §10.7.
- Doutes anciens toujours ouverts : §6.
- Je n'ai lu aucune base, rien posé, lancé ni `migration-anwenden.mjs` ni `db-manifest.mjs` contre une base ; aucun fichier de `supabase/migrations` modifié dans git (le correctif de 426000 n'a été essayé que dans un arbre jetable du scratchpad). Aucun sous-agent.

## ANNEXE A — script de preuve (à lancer depuis un arbre du train, `node preuve.mjs <dossier des .sql à prouver> <sortie.txt>`)
```js
import fs from "node:fs"; import path from "node:path";
const WT = process.cwd();
const { PGlite } = await import(path.join(WT, "node_modules/@electric-sql/pglite/dist/index.js"));
const { pgcrypto } = await import(path.join(WT, "node_modules/@electric-sql/pglite/dist/contrib/pgcrypto.js"));
const { DECOR, migrationsListe, spielen, supabaseTischrechte } = await import(path.join(WT, "src/__tests__/bugs947/l15/_pglite-dekor.js"));
const { ohneSupabaseExtension } = await import(path.join(WT, "scripts/lib/migrations-bootstrap.mjs"));
const NP = process.argv[2]; const OUT = process.argv[3];
const out = []; const say = (s) => { out.push(s); fs.writeFileSync(OUT, out.join("\n") + "\n"); };
const db = new PGlite({ extensions: { pgcrypto } });
await db.exec(DECOR);
const t0 = Date.now();
for (const f of migrationsListe()) await spielen(db, f);
await supabaseTischrechte(db);
say(`base: ${migrationsListe().length} migrations en ${((Date.now() - t0) / 1000).toFixed(0)} s`);
const Q = {
  fn: `select p.oid::regprocedure::text k, pg_get_functiondef(p.oid) || E'\\n-- acl: ' || coalesce(p.proacl::text, '(defaut)') v from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.prokind = 'f'`,
  policy: `select schemaname || '.' || tablename || '.' || policyname k, cmd || ' | ' || roles::text || ' | USING ' || coalesce(qual, '-') || ' | CHECK ' || coalesce(with_check, '-') v from pg_policies where schemaname = 'public'`,
  trigger: `select tgrelid::regclass::text || '.' || tgname k, pg_get_triggerdef(oid) v from pg_trigger where not tgisinternal and tgrelid::regclass::text not like 'pg_%'`,
  table: `select c.relname k, 'rls=' || c.relrowsecurity || ' acl=' || coalesce(c.relacl::text, '(defaut)') || ' cols=' || (select string_agg(a.attname || ':' || format_type(a.atttypid, a.atttypmod) || case when a.attnotnull then '!' else '' end, ',' order by a.attnum) from pg_attribute a where a.attrelid = c.oid and a.attnum > 0 and not a.attisdropped) v from pg_class c join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'public' and c.relkind = 'r'`,
  constraint: `select conrelid::regclass::text || '.' || conname k, pg_get_constraintdef(oid) v from pg_constraint where connamespace = 'public'::regnamespace`,
  index: `select indexname k, indexdef v from pg_indexes where schemaname = 'public'`,
  role_permissions: `select rolle::text || ' ' || permission k, '1' v from public.role_permissions`,
  eigen_spec: `select grundschluessel k, spec::text v from public.app_state_eigen_spec`,
  lesematrix: `select grundschluessel k, permission || ' scharf=' || scharf v from public.app_state_lesematrix`,
  app_config: `select key k, value::text v from public.app_config`,
  app_state_n: `select 'lignes' k, count(*)::text v from public.app_state`,
};
async function snap() { const s = {}; for (const [c, q] of Object.entries(Q)) { s[c] = {}; for (const r of (await db.query(q)).rows) s[c][r.k] = r.v; } return s; }
function ldiff(a, b) { const A = a.split("\n"), B = new Set(b.split("\n")), As = new Set(A); return [...A.filter((l) => !B.has(l)).map((l) => "- " + l.trim()), ...b.split("\n").filter((l) => !As.has(l)).map((l) => "+ " + l.trim())]; }
function diff(a, b) { const r = []; for (const c of Object.keys(Q)) { const ka = a[c], kb = b[c];
  for (const k of Object.keys(kb)) if (!(k in ka)) r.push(`  NEUF ${c}: ${k}${["fn", "table", "index", "constraint"].includes(c) ? "" : " = " + kb[k].slice(0, 300)}${c === "fn" ? "  [" + (kb[k].match(/SECURITY DEFINER/) ? "DEFINER" : "invoker") + " ; " + kb[k].split("-- acl: ")[1] + "]" : ""}${c === "table" ? " " + kb[k].split(" cols=")[0] : ""}`);
  for (const k of Object.keys(ka)) if (!(k in kb)) r.push(`  RETIRÉ ${c}: ${k} = ${ka[k].slice(0, 200)}`);
  for (const k of Object.keys(ka)) if (k in kb && ka[k] !== kb[k]) { const d = ldiff(ka[k], kb[k]); r.push(`  CHANGÉ ${c}: ${k} (${d.length} lignes)`); for (const l of d.slice(0, 16)) r.push("      " + l.slice(0, 330)); if (d.length > 16) r.push(`      … +${d.length - 16}`); } }
  return r; }
let avant = await snap();
for (const f of fs.readdirSync(NP).filter((x) => x.endsWith(".sql")).sort()) {
  const sql = ohneSupabaseExtension(fs.readFileSync(path.join(NP, f), "utf8"));
  say(`\n######## ${f}`);
  try { await db.exec(sql); } catch (e) { say(`  ERREUR à la pose : ${String(e.message || e).split("\n")[0]}`); avant = await snap(); continue; }
  const apres = await snap(); const d = diff(avant, apres); say(d.length ? d.join("\n") : "  (aucun changement de catalogue)");
  try { await db.exec(sql); const re = await snap(); const d2 = diff(apres, re); say(d2.length ? "  REJEU : CHANGE ENCORE →\n" + d2.join("\n") : "  REJEU : identique (idempotente)"); avant = re; }
  catch (e) { say(`  REJEU : ERREUR ${String(e.message || e).split("\n")[0]}`); avant = await snap(); }
}
say("\nFIN");
```

## ANNEXE B — sortie de la preuve sur 2a8b95bc09 (condensée : sans les lignes « NEUF constraint / index », policies de partitions regroupées)
```
base: 742 migrations en 5 s

######## 20261111104000_lot_d_feld_merge_kern.sql
  NEUF fn: kv_feld_merge_hinweis_buchen(text,text,text,text[],uuid)  [DEFINER ; {postgres=X/postgres,authenticated=X/postgres,service_role=X/postgres}]
  NEUF fn: kv_feld_merge_hinweise_lesen(timestamp with time zone)  [DEFINER ; {postgres=X/postgres,authenticated=X/postgres,service_role=X/postgres}]
  NEUF fn: kv_feld_merge_hinweise_gesehen(bigint)  [DEFINER ; {postgres=X/postgres,authenticated=X/postgres,service_role=X/postgres}]
  NEUF fn: kv_zeilen_setzen_felder(text,jsonb,jsonb)  [invoker ; {postgres=X/postgres,authenticated=X/postgres,service_role=X/postgres}]
  NEUF fn: feld_merge_an(text)  [DEFINER ; {postgres=X/postgres,authenticated=X/postgres,service_role=X/postgres}]
  NEUF fn: kv_feld_merge_regel(text,text)  [DEFINER ; {postgres=X/postgres,authenticated=X/postgres,service_role=X/postgres}]
  NEUF fn: kv_feld_merge_drei(jsonb,text,text,jsonb)  [invoker ; {postgres=X/postgres,authenticated=X/postgres,service_role=X/postgres}]
  NEUF fn: kv_feld_merge_letzter(text,text,text)  [DEFINER ; {postgres=X/postgres,authenticated=X/postgres,service_role=X/postgres}]
  NEUF table: kv_feld_merge_regeln rls=true acl={postgres=arwdDxtm/postgres,service_role=r/postgres}
  NEUF table: kv_feld_merge_hinweise rls=true acl={postgres=arwdDxtm/postgres,service_role=r/postgres}
  REJEU : identique (idempotente)

######## 20261111104100_lot_d_feld_merge_regeln.sql
  (aucun changement de catalogue)
  REJEU : identique (idempotente)

######## 20261111104200_lot_d_feld_merge_waechter_neutral.sql
  CHANGÉ fn: kv_zeilen_setzen_felder(text,jsonb,jsonb) (31 lignes)
      - return v_res || jsonb_build_object('fusion', v_fusion);
      + v_fin    jsonb;                 -- 104200 : der Eintrag, wie er nach dieser Geste gespeichert wäre
      + v_neutr  boolean := true;       -- 104200 : JEDE Schreibung der Geste lässt die Regel-Felder, wie sie gespeichert sind
      + v_zn     boolean;
      + v_hat_w  boolean := false;      -- 104200 : die Geste trägt Wächter-Zeilen
      + v_zn := false;
      + if v_teil = '*waechter' then v_hat_w := true; end if;
      + -- 104200 (Wächter-neutral) : unterscheidet sich der Eintrag NACH dieser Geste vom gespeicherten nur in
      + -- gewöhnlichen Feldern und Stempeln, liest keine Regel über mehrere Einträge etwas davon (Regel-Zeile
      + -- waechter_neutral = true sagt das für den Teil zu) : die Geste kann keine Dublette erzeugen.
      + if v_regel.waechter_neutral and v_ist is not null and jsonb_typeof(v_ist::jsonb) = 'object' then
      + v_fin := case when v_m is null then (a ->> 'neu')::jsonb else (v_m ->> 'text')::jsonb end;
      + v_zn := not exists (
      + select 1 from (select jsonb_object_keys(v_fin) union select jsonb_object_keys(v_ist::jsonb)) t(k)
      + where (v_fin -> t.k) is distinct from (v_ist::jsonb -> t.k)
      + and not (t.k = any (v_regel.gewoehnlich) or t.k = any (v_regel.stempel)));
      … +15
  CHANGÉ table: kv_feld_merge_regeln (2 lignes)
      - rls=true acl={postgres=arwdDxtm/postgres,service_role=r/postgres} cols=domaene:text!,teil:text!,gewoehnlich:text[]!,sensibel:text[]!,stempel:text[]!,atome:jsonb!,rest:text!,notiz:text
      + rls=true acl={postgres=arwdDxtm/postgres,service_role=r/postgres} cols=domaene:text!,teil:text!,gewoehnlich:text[]!,sensibel:text[]!,stempel:text[]!,atome:jsonb!,rest:text!,notiz:text,waechter_neutral:boolean!
  REJEU : identique (idempotente)

######## 20261111107000_lot_g_nummer_ziehen.sql
  NEUF fn: nummern_server_an()  [DEFINER ; {postgres=X/postgres,authenticated=X/postgres,service_role=X/postgres}]
  NEUF fn: nummer_ziehen(text,text,bigint,text)  [DEFINER ; {postgres=X/postgres,authenticated=X/postgres,service_role=X/postgres}]
  NEUF table: nummern_domaenen rls=true acl={postgres=arwdDxtm/postgres,service_role=r/postgres}
  NEUF table: nummern_zaehler rls=true acl={postgres=arwdDxtm/postgres,service_role=r/postgres}
  NEUF table: nummern_vergaben rls=true acl={postgres=arwdDxtm/postgres,service_role=r/postgres}
  REJEU : identique (idempotente)

######## 20261111107100_lot_g_nummern_akte_dokumentation.sql
  (aucun changement de catalogue)
  REJEU : identique (idempotente)

######## 20261111109000_geld_sicht_rechte.sql
  NEUF role_permissions: administrator material.miete_geld = 1
  NEUF role_permissions: geschaeftsfuehrung material.miete_geld = 1
  NEUF role_permissions: lohn material.miete_geld = 1
  NEUF role_permissions: materialwirtschaft material.miete_geld = 1
  NEUF role_permissions: einsatzleiter material.miete_geld = 1
  NEUF role_permissions: administrator antraege.vorschuss_betrag_sehen = 1
  NEUF role_permissions: geschaeftsfuehrung antraege.vorschuss_betrag_sehen = 1
  NEUF role_permissions: lohn antraege.vorschuss_betrag_sehen = 1
  REJEU : identique (idempotente)

######## 20261111109100_geld_sicht_schalter.sql
  NEUF fn: geld_sicht_an(text)  [DEFINER ; {postgres=X/postgres,authenticated=X/postgres,service_role=X/postgres}]
  NEUF fn: geld_sicht_vorschuss_spec(jsonb,text)  [invoker ; {postgres=X/postgres}]
  NEUF fn: geld_sicht_abgleichen()  [DEFINER ; {postgres=X/postgres,service_role=X/postgres}]
  NEUF fn: geld_sicht_abgleich_trg()  [DEFINER ; {postgres=X/postgres}]
  NEUF trigger: app_config.trg_95_geld_sicht_abgleich = CREATE TRIGGER trg_95_geld_sicht_abgleich AFTER INSERT OR UPDATE ON public.app_config FOR EACH ROW WHEN ((new.key = 'read_from'::text)) EXECUTE FUNCTION geld_sicht_abgleich_trg()
  CHANGÉ eigen_spec: state:material (2 lignes)
      - {"ma": {"projektor": "material", "verbergen": true}}
      + {"ma": {"projektor": "material", "verbergen": true}, "ohne": [{"pfade": [["miete", "*", "preis"], ["miete", "*", "nebenkosten"], ["miete", "*", "endkosten"], ["miete", "*", "anhangId"], ["miete", "*", "anhangName"]], "recht": "material.miete_geld|schreiben.material"}, {"wenn": {"aktion": "miete_angelegt"}, "pfade": [["audit", 
  NEUF lesematrix: state:material = material.miete_geld|schreiben.material scharf=false
  REJEU : identique (idempotente)

######## 20261111111000_lot_l_rls_namensfang_sakra_kanal_ln_mahnungen.sql
  NEUF fn: sakra_kanal_hat_empfaenger(uuid)  [DEFINER ; {postgres=X/postgres,authenticated=X/postgres,service_role=X/postgres}]
  CHANGÉ policy: public.ln_anfrage_mahnungen.ln_anfrage_mahnungen_select (2 lignes)
      - WHERE ((e.anfrage_id = e.anfrage_id) AND (e.mitarbeiter_id = ( SELECT eigene_mitarbeiter_id() AS eigene_mitarbeiter_id)))))) | CHECK -
      + WHERE ((e.anfrage_id = ln_anfrage_mahnungen.anfrage_id) AND (e.mitarbeiter_id = ( SELECT eigene_mitarbeiter_id() AS eigene_mitarbeiter_id)))))) | CHECK -
  CHANGÉ policy: public.sakra_kanal_nachrichten.sakra_kanal_nachrichten_select (3 lignes)
      - WHERE ((e.nachricht_id = e.id) AND (e.mitarbeiter_id = ( SELECT eigene_mitarbeiter_id() AS eigene_mitarbeiter_id))))) OR ((NOT (EXISTS ( SELECT 1
      - WHERE (e.nachricht_id = e.id)))) AND (( SELECT eigene_mitarbeiter_id() AS eigene_mitarbeiter_id) IS NOT NULL))) | CHECK -
      + WHERE ((e.nachricht_id = sakra_kanal_nachrichten.id) AND (e.mitarbeiter_id = ( SELECT eigene_mitarbeiter_id() AS eigene_mitarbeiter_id))))) OR ((NOT sakra_kanal_hat_empfaenger(id)) AND (( SELECT eigene_mitarbeiter_id() AS eigene_mitarbeiter_id) IS NOT NULL))) | CHECK -
  REJEU : identique (idempotente)

######## 20261111111100_lot_l_nachrichten_nur_eigene_aendern.sql
  NEUF fn: nachricht_aenderung_schutz()  [invoker ; {postgres=X/postgres}]
  NEUF trigger: nachrichten.trg_03_aenderung_schutz = CREATE TRIGGER trg_03_aenderung_schutz BEFORE UPDATE ON public.nachrichten FOR EACH ROW EXECUTE FUNCTION nachricht_aenderung_schutz()
  REJEU : identique (idempotente)

######## 20261111111200_lot_l_einreichen_garde_ohne_claim.sql
  CHANGÉ fn: tankbeleg_einreichen(uuid,uuid,numeric,numeric,text) (4 lignes)
      - if public.jwt_rolle() is not null
      + -- LOT L (11.11.2026) : le serveur = aucun utilisateur (auth.uid() null) ; un
      + -- compte sans claim user_role n'est PAS le serveur.
      + if auth.uid() is not null
  CHANGÉ fn: ln_einreichen(uuid,uuid,text) (11 lignes)
      - if public.jwt_rolle() is not null
      - and l.sakra_mitarbeiter_id is distinct from v_ma
      + -- LOT L (11.11.2026) : « le serveur passe » = AUCUN utilisateur (auth.uid() null),
      + -- plus « un compte sans claim user_role ». Et, interrupteur
      + -- read_from.ln_einreichen_streng = 'ein' : un compte SANS fiche Mitarbeiter
      + -- n'est plus pris pour le propriétaire d'un LN sans Sakra (null = null).
      + if auth.uid() is not null
      + and (l.sakra_mitarbeiter_id is distinct from v_ma
      + or (v_ma is null
      + and coalesce((select c.value ->> 'ln_einreichen_streng' from public.app_config c
      + where c.key = 'read_from'), '') = 'ein'))
  REJEU : identique (idempotente)

######## 20261111111300_lot_l_monatsabschluss_ma_nur_status.sql
  CHANGÉ eigen_spec: state:monatsabschluss (2 lignes)
      - {"ohne": [{"pfade": [["*", "schnappschuss", "lohn", "jeMitarbeiter", "*", "brutto"], ["*", "schnappschuss", "lohn", "jeMitarbeiter", "*", "abzuege"], ["*", "schnappschuss", "lohn", "jeMitarbeiter", "*", "auszahlung"], ["*", "schnappschuss", "lohn", "jeMitarbeiter", "*", "azkEinbehalten"], ["*", "schnappschuss", "lohn", "jeMita
      + {"ma": {"ohne": [{"pfade": [["*", "schnappschuss"]], "recht": "lohn.betraege_lesen"}], "schreiben": "nein"}, "ohne": [{"pfade": [["*", "schnappschuss", "lohn", "jeMitarbeiter", "*", "brutto"], ["*", "schnappschuss", "lohn", "jeMitarbeiter", "*", "abzuege"], ["*", "schnappschuss", "lohn", "jeMitarbeiter", "*", "auszahlung"], ["
  REJEU : identique (idempotente)

######## 20261111111400_lot_l_med_maske_nicht_direkt.sql
  CHANGÉ fn: med_maske() (2 lignes)
      - -- acl: {postgres=X/postgres,authenticated=X/postgres,service_role=X/postgres}
      + -- acl: {postgres=X/postgres,service_role=X/postgres}
  CHANGÉ fn: med_stueck_verdeckt(text,text,text,text,boolean) (2 lignes)
      - -- acl: {postgres=X/postgres,authenticated=X/postgres,service_role=X/postgres}
      + -- acl: {postgres=X/postgres,service_role=X/postgres}
  REJEU : identique (idempotente)

######## 20261111111500_lot_l_dispoprofile_fremde_eintraege_fest.sql
  NEUF fn: app_state_dispoprofile_fremd_fest()  [DEFINER ; {postgres=X/postgres}]
  NEUF trigger: app_state.trg_16_dispoprofile_fremd_fest = CREATE TRIGGER trg_16_dispoprofile_fremd_fest BEFORE UPDATE ON public.app_state FOR EACH ROW WHEN ((new.key = 'state:dispoprofiles'::text)) EXECUTE FUNCTION app_state_dispoprofile_fremd_fest()
  REJEU : identique (idempotente)

######## 20261111111600_lot_l_inaktives_konto_ohne_identitaet.sql
  CHANGÉ fn: eigene_mitarbeiter_id() (3 lignes)
      + and (coalesce(p.aktiv, true)
      + or coalesce((select c.value ->> 'inaktiv_ohne_identitaet' from public.app_config c
      + where c.key = 'read_from'), '') <> 'ein')
  CHANGÉ fn: app_state_drole() (3 lignes)
      + and (coalesce(p.aktiv, true)
      + or coalesce((select c.value ->> 'inaktiv_ohne_identitaet' from public.app_config c
      + where c.key = 'read_from'), '') <> 'ein')
  REJEU : identique (idempotente)

######## 20261111111700_lot_l_zeitbefunde_ma_nur_eigene.sql
  NEUF fn: app_state_ma_zeitbefunde_sicht(jsonb,text,text)  [invoker ; {postgres=X/postgres}]
  CHANGÉ fn: app_state_ma_projektion(text,text,jsonb) (2 lignes)
      + -- LOT L (11.11.2026) : les Zeitbefunde de la session seule
      + when 'zeitbefunde' then public.app_state_ma_zeitbefunde_sicht(p_wert, v_akte.ma_id, v_akte.ma_name)
  REJEU : identique (idempotente)

######## 20261111111800_lot_l_glocke_server_fest_notify_drossel.sql
  NEUF fn: notification_fremder_absender_fest()  [DEFINER ; {postgres=X/postgres}]
  CHANGÉ fn: edge_drossel_zaehlen(uuid,text,integer,integer) (2 lignes)
      - if p_uid is null or p_bereich not in ('assistent_ki', 'kartenlink')
      + if p_uid is null or p_bereich not in ('assistent_ki', 'kartenlink', 'notify')
  NEUF trigger: notifications.trg_01_fremder_absender_fest = CREATE TRIGGER trg_01_fremder_absender_fest BEFORE UPDATE ON public.notifications FOR EACH ROW WHEN (((old.quelle_id IS NOT NULL) AND (new.absender_id IS NOT NULL) AND (old.absender_id IS DISTINCT FROM new.absender_id))) EXECUTE FUNCTION notification_fremder_absender_fest()
  CHANGÉ constraint: edge_drossel.edge_drossel_bereich_check (2 lignes)
      - CHECK ((bereich = ANY (ARRAY['assistent_ki'::text, 'kartenlink'::text])))
      + CHECK ((bereich = ANY (ARRAY['assistent_ki'::text, 'kartenlink'::text, 'notify'::text])))
  REJEU : identique (idempotente)

######## 20261111111900_lot_l_personalakte_datei_folgt_der_zeile.sql
  CHANGÉ fn: app_state_datei_gesundheit(text) (6 lignes)
      + -- LOT L (11.11.2026) — une pièce NON médicale de la Personalakte suit la ligne qui la
      + -- désigne : qui lit state:personalakte lit le fichier ; le salarié lit le sien.
      + -- Interrupteur read_from.personalakte_datei_folgt = 'ein' (absent = AUS = avant).
      + if coalesce((select c.value ->> 'personalakte_datei_folgt' from public.app_config c
      + where c.key = 'read_from'), '') = 'ein' then
      + return coalesce(public.app_state_lesbar(v_vor || 'state:personalakte')
  REJEU : identique (idempotente)

######## 20261111111910_lot_l_dokument_ablauf_berliner_tag.sql
  CHANGÉ fn: dokumente_ablauf_pruefen() (2 lignes)
      - v_tage := r.ablauf_am - current_date;
      + v_tage := r.ablauf_am - (now() at time zone 'Europe/Berlin')::date;   -- LOT L 11.11.2026 : le jour de Berlin, comme ma_fristen_glocken et le navigateur (avant : current_date, UTC)
  REJEU : identique (idempotente)

######## 20261111111920_lot_l_stammdaten_ma_ohne_fremde_noten.sql
  NEUF fn: app_state_ma_stammdaten_fremd_ohne(jsonb,text)  [invoker ; {postgres=X/postgres}]
  CHANGÉ fn: app_state_ma_stammdaten_sicht(text,jsonb,text,text) (6 lignes)
      - return p_wert;
      - return p_wert || jsonb_build_object('mitarbeiter', coalesce((
      - '[]'::jsonb));
      + return public.app_state_ma_stammdaten_fremd_ohne(p_wert, p_id);   -- LOT L (11.11.2026)
      + return public.app_state_ma_stammdaten_fremd_ohne(p_wert || jsonb_build_object('mitarbeiter', coalesce((
      + '[]'::jsonb)), p_id);   -- LOT L (11.11.2026) : sans les notes ni les taux des AUTRES (interrupteur)
  REJEU : identique (idempotente)

######## 20261111111930_lot_l_verlauf_richtigstellung_nur_wer_alles_liest.sql
  NEUF fn: event_log_richtigstellung_recht()  [DEFINER ; {postgres=X/postgres}]
  NEUF trigger: event_log.trg_05_richtigstellung_recht = CREATE TRIGGER trg_05_richtigstellung_recht BEFORE INSERT ON public.event_log FOR EACH ROW WHEN (((new.quelle_key = 'verlauf'::text) AND (new.aktion = 'eintrag_richtiggestellt'::text))) EXECUTE FUNCTION event_log_richtigstellung_recht()
  REJEU : identique (idempotente)

######## 20261111111940_lot_l_datei_namensrueckfall_nur_eindeutig.sql
  NEUF fn: app_state_ma_name_eindeutig(text)  [invoker ; {postgres=X/postgres}]
  CHANGÉ fn: app_state_ma_datei(text,boolean,text,text) (4 lignes)
      - where v ->> 'fileId' = v_fid and public.app_state_ma_namensschluessel(v ->> 'wer') = p_name) then
      - where e ->> 'fileId' = v_fid and public.app_state_ma_namensschluessel(e ->> 'name') = p_name) then
      + where v ->> 'fileId' = v_fid and public.app_state_ma_namensschluessel(v ->> 'wer') = p_name and public.app_state_ma_name_eindeutig(p_name)) then
      + where e ->> 'fileId' = v_fid and public.app_state_ma_namensschluessel(e ->> 'name') = p_name and public.app_state_ma_name_eindeutig(p_name)) then
  CHANGÉ fn: app_state_datei_gesundheit(text) (3 lignes)
      - = public.app_state_ma_namensschluessel(public.app_state_eigener_name())), false);
      + = public.app_state_ma_namensschluessel(public.app_state_eigener_name())
      + and public.app_state_ma_name_eindeutig(v_e ->> 'name')), false);
  CHANGÉ fn: app_state_ma_lese_datei(text) (3 lignes)
      - or public.app_state_ma_namensschluessel(e ->> 'name') = public.app_state_ma_namensschluessel(public.app_state_eigener_name()))) then
      + or (public.app_state_ma_namensschluessel(e ->> 'name') = public.app_state_ma_namensschluessel(public.app_state_eigener_name())
      + and public.app_state_ma_name_eindeutig(e ->> 'name')))) then
  REJEU : identique (idempotente)

######## 20261111111950_lot_l_stunden_schreiben_nicht_mit_plan_write_allein.sql
  CHANGÉ fn: app_state_dispo_schreib_urteil(text) (8 lignes)
      + -- LOT L (11.11.2026, P082-1) : sur les clés d'heures, plan.write ne compte que pour qui planifie (plan.anlegen).
      + if v_gk in ('state:ist', 'state:wa', 'state:conf', 'state:conf2', 'state:durchfuehrung', 'state:anwesen')
      + and coalesce((select c.value ->> 'stunden_ohne_plan_write' from public.app_config c where c.key = 'read_from'), '') = 'ein'
      + and not public.authorize('plan.anlegen') then
      + v_recht := array_to_string(array(select btrim(t.p) from unnest(string_to_array(v_recht, '|')) t(p)
      + where btrim(t.p) not in ('', 'plan.write')), '|');
      + if v_recht = '' then return false; end if;
      + end if;
  REJEU : identique (idempotente)

######## 20261111111960_lot_l_stunden_wa_bleibt_dem_ln_manager.sql
  CHANGÉ fn: app_state_dispo_schreib_urteil(text) (3 lignes)
      - and not public.authorize('plan.anlegen') then
      + and not public.authorize('plan.anlegen')
      + and not (v_gk = 'state:wa' and public.authorize('schreiben.ln')) then   -- 1960 : le LN-Manager garde state:wa
  REJEU : identique (idempotente)

######## 20261111111970_lot_l_antraege_daten_nur_mit_ansicht.sql
  NEUF fn: app_state_spec_recht(text)  [invoker ; {postgres=X/postgres}]
  CHANGÉ fn: app_state_eigen_ohne(jsonb,jsonb,jsonb,boolean) (2 lignes)
      - if public.app_state_lese_recht(r ->> 'recht') then continue; end if;
      + if public.app_state_spec_recht(r ->> 'recht') then continue; end if;   -- LOT L (11.11.2026, P085-3)
  CHANGÉ fn: app_state_eigen_lesen_ohne(jsonb,jsonb,jsonb) (2 lignes)
      - if public.app_state_lese_recht(r ->> 'recht') then continue; end if;
      + if public.app_state_spec_recht(r ->> 'recht') then continue; end if;   -- LOT L (11.11.2026, P085-3)
  REJEU : identique (idempotente)

######## 20261111208000_chat_faeden_nebendaten_verschieben.sql
  NEUF fn: chat_faeden_nebendaten_verschieben(jsonb)  [DEFINER ; {postgres=X/postgres,authenticated=X/postgres,service_role=X/postgres}]
  NEUF fn: chat_nebendaten_an()  [DEFINER ; {postgres=X/postgres,service_role=X/postgres}]
  REJEU : identique (idempotente)

######## 20261111301000_sante_prod_ablauf_berliner_tag.sql
  CHANGÉ fn: dokumente_ablauf_pruefen() (2 lignes)
      - v_tage := r.ablauf_am - (now() at time zone 'Europe/Berlin')::date;   -- LOT L 11.11.2026 : le jour de Berlin, comme ma_fristen_glocken et le navigateur (avant : current_date, UTC)
      + v_tage := r.ablauf_am - (now() at time zone 'Europe/Berlin')::date;   -- décision n°32 (11.11.2026) : le jour de BERLIN, comme le reste du tick
  REJEU : identique (idempotente)

######## 20261111302000_papierkorb_endgueltig_archiviert.sql
  NEUF fn: papierkorb_endgueltig_archivieren(uuid)  [DEFINER ; {postgres=X/postgres,authenticated=X/postgres,service_role=X/postgres}]
  CHANGÉ fn: papierkorb_leeren(uuid) (16 lignes)
      - delete from public.papierkorb where id = p_id;
      - return found;
      + declare
      + p public.papierkorb%rowtype;
      + select * into p from public.papierkorb where id = p_id for update;
      + if not found then return false; end if;
      + -- l'archive d'abord : il n'existe aucun état « retiré mais pas archivé ».
      + insert into public.papierkorb_verfallen
      + (papierkorb_id, domaene, schluessel, eintrag_id, bezeichnung, entfernt_am, zeile, art, verfallen_von)
      + values (p.id, p.domaene, p.schluessel, p.eintrag_id, p.bezeichnung, p.entfernt_am, to_jsonb(p),
      + 'endgueltig', auth.uid())
      + on conflict (papierkorb_id) do nothing;
      + if not exists (select 1 from public.papierkorb_verfallen v where v.papierkorb_id = p.id) then
      + raise exception 'Papierkorb: Archiv nicht geschrieben — nichts entfernt' using errcode = 'P0001';
      + delete from public.papierkorb where id = p.id;   -- la ligne VIT dans papierkorb_verfallen (zeile = la ligne entière)
      + return true;
  CHANGÉ table: papierkorb_verfallen (2 lignes)
      - rls=true acl={postgres=arwdDxtm/postgres,authenticated=arwd/postgres,service_role=arwdDxtm/postgres} cols=id:uuid!,papierkorb_id:uuid!,domaene:text!,schluessel:text!,eintrag_id:text,bezeichnung:text,entfernt_am:timestamp with time zone!,verfallen_am:timestamp with time zone!,zeile:jsonb!
      + rls=true acl={postgres=arwdDxtm/postgres,authenticated=arwd/postgres,service_role=arwdDxtm/postgres} cols=id:uuid!,papierkorb_id:uuid!,domaene:text!,schluessel:text!,eintrag_id:text,bezeichnung:text,entfernt_am:timestamp with time zone!,verfallen_am:timestamp with time zone!,zeile:jsonb!,art:text!,verfallen_von:uuid
  REJEU : identique (idempotente)

######## 20261111303000_rechte_setzen_rollenname.sql
  CHANGÉ fn: rechte_setzen(jsonb) (11 lignes)
      - raise exception 'Dieses Recht kann der Rolle „%“ nicht entzogen werden.', v_drole using errcode = '42501';
      + raise exception 'Dieses Recht kann der Rolle „%“ nicht entzogen werden.',
      + case v_drole
      + when 'master' then 'Administrator' when 'chefin' then 'Geschäftsführung' when 'teamleiter' then 'Teamleiter'
      + when 'einsatzleiter' then 'Einsatzleitung' when 'statistiker' then 'Statistiker' when 'kraftstoff' then 'Kraftstoff'
      + when 'fuhrpark' then 'Fuhrpark' when 'verwaltung' then 'Verwaltung' when 'lohn' then 'Lohnbuchhaltung'
      + when 'material' then 'Materialwirtschaft' when 'lnb' then 'LN-Management' when 'projektmanager' then 'Projektmanager'
      + when 'unterkunft' then 'Unterkunft' when 'fahrgemeinschaft' then 'Fahrgemeinschaft' when 'qm' then 'Qualitätsmanagement'
      + when 'mitarbeiter' then 'Mitarbeiter'
      + else coalesce(v_drole, v_rolle::text) end
      + using errcode = '42501';
  REJEU : identique (idempotente)

######## 20261111304000_rev_verlauf_h1_lohnsatz_maske_helfer.sql
  NEUF fn: verlauf_details_maske(text,jsonb,boolean)  [invoker ; {postgres=X/postgres,service_role=X/postgres}]
  NEUF fn: verlauf_korrigierte_aktion(text,jsonb)  [invoker ; {postgres=X/postgres,authenticated=X/postgres,service_role=X/postgres}]
  NEUF fn: verlauf_lohnsatz_zeile(text,jsonb)  [invoker ; {postgres=X/postgres,authenticated=X/postgres,service_role=X/postgres}]
  NEUF fn: verlauf_wert_maske(text,text,jsonb,boolean,text)  [invoker ; {postgres=X/postgres,service_role=X/postgres}]
  NEUF fn: verlauf_stundensatz_aktion(text)  [invoker ; {postgres=X/postgres,authenticated=X/postgres,service_role=X/postgres}]
  NEUF fn: verlauf_lohnsatz_maske_an()  [DEFINER ; {postgres=X/postgres,authenticated=X/postgres,service_role=X/postgres}]
  REJEU : identique (idempotente)

######## 20261111304100_rev_verlauf_h2_korrektur_medizin.sql
  NEUF fn: verlauf_korrektur_med_verdeckt(text,jsonb)  [DEFINER ; {postgres=X/postgres,authenticated=X/postgres,service_role=X/postgres}]
  CHANGÉ fn: verlauf_med_verdeckt(text,text,jsonb) (5 lignes)
      + when p_aktion = 'eintrag_richtiggestellt'
      + and (left(coalesce(public.verlauf_korrigierte_aktion(p_aktion, p_payload), ''), 9) = 'dokument_'
      + or left(coalesce(public.verlauf_korrigierte_aktion(p_aktion, p_payload), ''), 11) = 'medizinisch')
      + and public.verlauf_lohnsatz_maske_an()
      + then public.verlauf_korrektur_med_verdeckt(p_aktion, p_payload)
  REJEU : identique (idempotente)

######## 20261111304200_rev_verlauf_h5_direkt_lesen.sql
  NEUF fn: verlauf_direkt_verdeckt(text,jsonb)  [DEFINER ; {postgres=X/postgres,authenticated=X/postgres,service_role=X/postgres}]
  CHANGÉ fn: event_log_partition_anlegen(date) (2 lignes)
      - 'create policy event_log_select on public.%I for select to authenticated using ((select public.authorize(''verlauf.select'')) and not public.verlauf_med_verdeckt(aktion, ref_text, payload, tabelle))',
      + 'create policy event_log_select on public.%I for select to authenticated using ((select public.authorize(''verlauf.select'')) and not public.verlauf_med_verdeckt(aktion, ref_text, payload, tabelle) and not public.verlauf_direkt_verdeckt(aktion, payload))',
  CHANGÉ policy: public.event_log.event_log_select (2 lignes)
      - SELECT | {authenticated} | USING (( SELECT authorize('verlauf.select'::text) AS authorize) AND (NOT verlauf_med_verdeckt(aktion, ref_text, payload, tabelle))) | CHECK -
      + SELECT | {authenticated} | USING (( SELECT authorize('verlauf.select'::text) AS authorize) AND (NOT verlauf_med_verdeckt(aktion, ref_text, payload, tabelle)) AND (NOT verlauf_direkt_verdeckt(aktion, payload))) | CHECK -
  REJEU : identique (idempotente)

######## 20261111304300_rev_verlauf_seite_maske.sql
  CHANGÉ fn: verlauf_zu_refs(text[],integer) (18 lignes)
      - case when v_euro or coalesce(l.aktion, '') not in ('buero_kondition', 'buero_kondition_entfernt') then l.vorher
      - else public.verlauf_ohne_fixgehalt(l.vorher) end,
      - case when v_euro or coalesce(l.aktion, '') not in ('buero_kondition', 'buero_kondition_entfernt') then l.nachher
      - else public.verlauf_ohne_fixgehalt(l.nachher) end,
      - case when v_euro or coalesce(jsonb_typeof(l.payload -> 'details'), 'null') not in ('object', 'array') then l.payload -> 'details'
      - else public.verlauf_ohne_betraege(l.payload -> 'details') end,
      - case when $3 or coalesce(l.aktion, '') not in ('buero_kondition', 'buero_kondition_entfernt') then l.vorher
      - else public.verlauf_ohne_fixgehalt(l.vorher) end,
      - case when $3 or coalesce(l.aktion, '') not in ('buero_kondition', 'buero_kondition_entfernt') then l.nachher
      - else public.verlauf_ohne_fixgehalt(l.nachher) end,
      - case when $3 or coalesce(jsonb_typeof(l.payload -> 'details'), 'null') not in ('object', 'array') then l.payload -> 'details'
      - else public.verlauf_ohne_betraege(l.payload -> 'details') end,
      + public.verlauf_wert_maske(l.aktion, l.vorher, l.payload, v_euro, 'vorher'),
      + public.verlauf_wert_maske(l.aktion, l.nachher, l.payload, v_euro, 'nachher'),
      + public.verlauf_details_maske(l.aktion, l.payload, v_euro),
      + public.verlauf_wert_maske(l.aktion, l.vorher, l.payload, $3, 'vorher'),
      … +2
  CHANGÉ fn: verlauf_richtigstellungen(text,integer,text[]) (27 lignes)
      - case when v_euro or coalesce(l.aktion, '') not in ('buero_kondition', 'buero_kondition_entfernt') then l.vorher
      - else public.verlauf_ohne_fixgehalt(l.vorher) end,
      - case when v_euro or coalesce(l.aktion, '') not in ('buero_kondition', 'buero_kondition_entfernt') then l.nachher
      - else public.verlauf_ohne_fixgehalt(l.nachher) end,
      - case when v_euro or coalesce(jsonb_typeof(l.payload -> 'details'), 'null') not in ('object', 'array') then l.payload -> 'details'
      - else public.verlauf_ohne_betraege(l.payload -> 'details') end,
      - case when v_euro or coalesce(l.aktion, '') not in ('buero_kondition', 'buero_kondition_entfernt') then l.vorher
      - else public.verlauf_ohne_fixgehalt(l.vorher) end,
      - case when v_euro or coalesce(l.aktion, '') not in ('buero_kondition', 'buero_kondition_entfernt') then l.nachher
      - else public.verlauf_ohne_fixgehalt(l.nachher) end,
      - case when v_euro or coalesce(jsonb_typeof(l.payload -> 'details'), 'null') not in ('object', 'array') then l.payload -> 'details'
      - else public.verlauf_ohne_betraege(l.payload -> 'details') end,
      - case when $3 or coalesce(l.aktion, '') not in ('buero_kondition', 'buero_kondition_entfernt') then l.vorher
      - else public.verlauf_ohne_fixgehalt(l.vorher) end,
      - case when $3 or coalesce(l.aktion, '') not in ('buero_kondition', 'buero_kondition_entfernt') then l.nachher
      - else public.verlauf_ohne_fixgehalt(l.nachher) end,
      … +11
  CHANGÉ fn: verlauf_seite(text,timestamp with time zone,timestamp with time zone,text,timestamp with time zone,bigint,integer) (18 lignes)
      - case when v_euro or coalesce(l.aktion, '') not in ('buero_kondition', 'buero_kondition_entfernt') then l.vorher
      - else public.verlauf_ohne_fixgehalt(l.vorher) end,
      - case when v_euro or coalesce(l.aktion, '') not in ('buero_kondition', 'buero_kondition_entfernt') then l.nachher
      - else public.verlauf_ohne_fixgehalt(l.nachher) end,
      - case when v_euro or coalesce(jsonb_typeof(l.payload -> 'details'), 'null') not in ('object', 'array') then l.payload -> 'details'
      - else public.verlauf_ohne_betraege(l.payload -> 'details') end,
      - case when $8 or coalesce(l.aktion, '') not in ('buero_kondition', 'buero_kondition_entfernt') then l.vorher
      - else public.verlauf_ohne_fixgehalt(l.vorher) end,
      - case when $8 or coalesce(l.aktion, '') not in ('buero_kondition', 'buero_kondition_entfernt') then l.nachher
      - else public.verlauf_ohne_fixgehalt(l.nachher) end,
      - case when $8 or coalesce(jsonb_typeof(l.payload -> 'details'), 'null') not in ('object', 'array') then l.payload -> 'details'
      - else public.verlauf_ohne_betraege(l.payload -> 'details') end,
      + public.verlauf_wert_maske(l.aktion, l.vorher, l.payload, v_euro, 'vorher'),
      + public.verlauf_wert_maske(l.aktion, l.nachher, l.payload, v_euro, 'nachher'),
      + public.verlauf_details_maske(l.aktion, l.payload, v_euro),
      + public.verlauf_wert_maske(l.aktion, l.vorher, l.payload, $8, 'vorher'),
      … +2
  REJEU : identique (idempotente)

######## 20261111305000_uk_bedarf_soll_ohne_doppel.sql
  CHANGÉ fn: _uk_bedarf_soll(jsonb,jsonb,jsonb,jsonb,date) (28 lignes)
      - select coalesce(sum(public._uk_js_zahl(z -> 'geplant')), 0) into v_ged
      - from jsonb_array_elements(v_zuo) z
      - where jsonb_typeof(z) = 'object'
      - and not public._uk_js_wahr(z -> 'beendet')
      - and lower(public._uk_js_clean(case when jsonb_typeof(z -> 'baustelle') in ('string', 'number', 'boolean') then z ->> 'baustelle' else '' end))
      - and left(public._uk_js_text(z -> 'von'), 10) <> ''
      - and (left(public._uk_js_text(z -> 'bis'), 10) = '' or left(public._uk_js_text(z -> 'bis'), 10) collate "C" >= v_heute collate "C");
      - o_text := left(v_bs || ': ' || v_mit || ' Personen mit Bedarf, ' || public._uk_js_zahl_text(v_ged)
      + -- 11.11.2026 · MOD-1111 (AUD-D12-002) : la copie IDENTIQUE d'une Zuordnung vivante — même maison, même
      + -- Baustelle, mêmes von/bis — ne compte pas ; la PREMIÈRE posée fait foi (logic.js#zuordnungenOhneDoppel).
      + select coalesce(sum(public._uk_js_zahl(q.z -> 'geplant')), 0) into v_ged
      + from (
      + select e.z,
      + row_number() over (
      + partition by public._uk_js_clean(case when jsonb_typeof(e.z -> 'unterkunftId') in ('string', 'number', 'boolean') then e.z ->> 'unterkunftId' else '' end)
      + || '|' || lower(public._uk_js_clean(case when jsonb_typeof(e.z -> 'baustelle') in ('string', 'number', 'boolean') then e.z ->> 'baustelle' else '' end))
      … +12
  REJEU : identique (idempotente)

######## 20261111306000_ln_ma_digital_schalter.sql
  NEUF fn: ln_ma_digital_an()  [DEFINER ; {postgres=X/postgres,authenticated=X/postgres,service_role=X/postgres}]
  CHANGÉ fn: app_state_ln_ma_inhalt_garde() (3 lignes)
      - if coalesce(v_b ->> 'st', '') <> 'hochgeladen' then
      + if coalesce(v_b ->> 'st', '') <> 'hochgeladen'
      + and not (coalesce(v_b ->> 'st', '') = 'digital' and public.ln_ma_digital_an()) then
  REJEU : identique (idempotente)

######## 20261111306100_ln_ma_digital_admis.sql
  CHANGÉ fn: ln_ma_digital_an() (4 lignes)
      - select coalesce((select (c.value ->> 'ln_ma_digital') = 'ein'
      - limit 1), false);
      + select coalesce((select (c.value ->> 'ln_ma_digital') is distinct from 'aus'
      + limit 1), true);
  REJEU : identique (idempotente)

######## 20261111307000_material_rueckgabe_stueck_ganz.sql
  CHANGÉ fn: material_rueckgabe_einreichen(jsonb,jsonb) (7 lignes)
      + -- P004-01 (11.11.2026) : EINE STÜCKZAHL IST GANZ. Nur bei Schalter « ein » ; eine Länge (Meter …) behält ihre Dezimalen.
      + -- Einheit wie im Client (logic.js normEinheit) : leer / Stk / Stück / Stueck / St = Stück.
      + if v_menge <> trunc(v_menge)
      + and lower(btrim(coalesce(v_art ->> 'einheit', ''))) in ('', 'stk', 'stück', 'stueck', 'st')
      + and coalesce((select c.value ->> 'material_stueck_ganz' = 'an' from public.app_config c
      + where c.key = 'read_from' and jsonb_typeof(c.value) = 'object'), false) then
      + raise exception 'Stückzahl muss eine ganze Zahl sein' using errcode = '22023';
  REJEU : identique (idempotente)

######## 20261111308000_gf_fuehrerschein_pflegen.sql
  NEUF role_permissions: geschaeftsfuehrung sonder.fuehrerschein_pflegen = 1
  REJEU : identique (idempotente)

######## 20261111309000_rev33_notation_ma_vorschlag_null_weglassen.sql
  CHANGÉ fn: notation_ma_vorschlag_barem() (3 lignes)
      + v_null_weg boolean := false;   -- REV33 W1 : interrupteur, standard AUS
      + v_null_weg := coalesce((select c.value ->> 'notation:vorschlag_null_weglassen' from public.app_config c where c.key = 'read_from'), 'aus') = 'an';   -- REV33 W1
      + if v_null_weg and v_delta = 0 then continue; end if;   -- REV33 W1 : 0 point = rien à trancher, la proposition n'entre pas
  REJEU : identique (idempotente)

######## 20261111310000_f30_umbenennen_rueckmeldungen_faelle_erinner.sql
  CHANGÉ fn: mitarbeiter_umbenennen(text,text,text) (49 lignes)
      + v_verweigert jsonb := '[]'::jsonb;   -- F30 : magasins que la garde des parts a refusés à ce compte
      + ('state:erinner',        'tag',  'bestaetigung', 'bestaetigungen_umbenannt'),   -- F30 : relances <tag>_<nom>
      + -- ③ F30 (revue bestaetigung 11.11.2026) — les retours EN ATTENTE (state:warueck, st « offen »)
      + --    et les cas OUVERTS (state:planungsfaelle, status « offen ») nomment l'homme par `name` :
      + --    la validation apparie ce nom aux cellules. Le nom neuf, l'ancien gardé dans `name_vorher`.
      + --    Un retour ou un cas décidé est un dossier clos : il ne change pas. Sans identifiant dans
      + --    l'entrée, rien ne bouge en cas d'homonyme (comme state:antraege).
      + for s in select * from (values
      + ('state:warueck',        'st',     'rueckmeldungen_umbenannt'),
      + ('state:planungsfaelle', 'status', 'planungsfaelle_umbenannt')
      + ) as t(key, feld, aktion) loop
      + select a.value, a.version into v_row from public.app_state a where a.key = s.key for update;
      + if not found or v_row.value is null or btrim(v_row.value) = '' then continue; end if;
      + raise exception 'Umbenennung abgebrochen — % ist nicht lesbar, es wird nichts geschrieben', s.key
      + if jsonb_typeof(v_wert) <> 'array' then continue; end if;
      + select coalesce(sum(case when jsonb_typeof(e) = 'object' and coalesce(e ->> s.feld, '') = 'offen'
      … +33
  REJEU : identique (idempotente)

FIN
```

## ANNEXE C — entrées « ausstehend » manquantes sur 32ea67301a (s-komm, s-index, s-realtime, s-chantier), à fusionner dans `ausstehend` de `supabase/baseline/manifest-abweichungen.json`
```json
{
  "20261111421000": [
    "funktion:sakra_kanal_empfaenger_nur_an()",
    "funktion:sakra_kanal_hat_empfaenger(p_nachricht uuid)",
    "koerper:sakra_kanal_empfaenger_nur_an()",
    "koerper:sakra_kanal_hat_empfaenger(p_nachricht uuid)",
    "policy:sakra_kanal_nachrichten.sakra_kanal_nachrichten_select"
  ],
  "20261111423000": [
    "koerper:team_namen_lesen(p_quelle text, p_gruppe uuid)"
  ],
  "20261111423010": [
    "koerper:team_alle_zitate(p_seit timestamp with time zone)",
    "koerper:team_gruppe_zitate(p_gruppe uuid)"
  ],
  "20261111423020": [
    "koerper:team_gruppe_nachricht_info(p_nachricht text)",
    "koerper:team_gruppe_zitat_senden(p_gruppe uuid, p_id text, p_text text, p_zitat text, p_bestaetigung boolean)"
  ],
  "20261111423021": [
    "koerper:team_gruppe_zitat_senden(p_gruppe uuid, p_id text, p_text text, p_zitat text, p_bestaetigung boolean)"
  ],
  "20261111423030": [
    "funktion:komm_schalter_an(p_schluessel text)",
    "koerper:komm_schalter_an(p_schluessel text)",
    "koerper:team_gruppe_mitglieder_setzen(p_gruppe uuid, p_hinzu uuid[], p_weg uuid[], p_verwalter uuid[])",
    "koerper:team_gruppe_verlassen(p_gruppe uuid)"
  ],
  "20261111423100": [
    "koerper:glocke_meldungen(p_typen text[])"
  ],
  "20261111423110": [
    "koerper:mitteilung_schutz()",
    "koerper:notification_update_schutz()"
  ],
  "20261111423120": [
    "koerper:eigene_meldungs_kanaele()",
    "koerper:glocke_zurueckziehen(p_ids text[])",
    "koerper:sieht_anschlag(p_anschlag uuid)"
  ],
  "20261111423130": [
    "funktion:komm_konto_aktiv()",
    "koerper:eigene_meldungs_kanaele()",
    "koerper:komm_konto_aktiv()",
    "koerper:sieht_anschlag(p_anschlag uuid)"
  ],
  "20261111423200": [
    "koerper:dispo_nachricht_feld(p_id text, p_was text, p_wert text)",
    "koerper:dispo_nachricht_reagieren(p_id text, p_emoji text)",
    "koerper:dispo_nachricht_vermerken(p_ids text[], p_was text)"
  ],
  "20261111423210": [
    "funktion:nachricht_aenderung_schutz()",
    "funktion:post_empfaenger_aenderung_schutz()",
    "funktion:teilnehmer_aenderung_schutz()",
    "koerper:chat_ungelesen_tabellen(p_konv uuid[])",
    "koerper:nachricht_aenderung_schutz()",
    "koerper:post_empfaenger_aenderung_schutz()",
    "koerper:teilnehmer_aenderung_schutz()",
    "trigger:interne_post_empfaenger.trg_05_post_empfaenger_aenderung_schutz",
    "trigger:konversation_teilnehmer.trg_05_teilnehmer_aenderung_schutz",
    "trigger:nachrichten.trg_05_nachricht_aenderung_schutz"
  ],
  "20261111423300": [
    "koerper:dispo_gruppe_seit_lesen(p_seit timestamp with time zone)"
  ],
  "20261111425000": [
    "index:app_state_updated_at_idx"
  ],
  "20261111425100": [
    "policy:ansicht_rechte.c15_e22_14_nur_dispo",
    "policy:anzeige_standard.c15_e22_14_nur_dispo",
    "policy:app_config.audit_e4_app_config_weissliste",
    "policy:dateien.dateien_select_eigenes_portrait",
    "policy:datencenter_zurueckstellungen.dc_zurueck_aendern",
    "policy:datencenter_zurueckstellungen.dc_zurueck_anlegen",
    "policy:datencenter_zurueckstellungen.dc_zurueck_lesen",
    "policy:divergenz_marken.audit_b_nur_dispo",
    "policy:dokumente_wache_probe.dokumente_wache_probe_eigen",
    "policy:interne_post.interne_post_select",
    "policy:interne_post_empfaenger.interne_post_empfaenger_insert",
    "policy:interne_post_empfaenger.interne_post_empfaenger_lesung",
    "policy:interne_post_empfaenger.interne_post_empfaenger_select",
    "policy:ln_ablehnungsgruende.audit_b_nur_dispo",
    "policy:nachricht_lesungen.nachricht_lesungen_eigene",
    "policy:notification_quittungen.notification_quittungen_eigene",
    "policy:plan_spalten_rechte.c15_e22_14_nur_dispo",
    "policy:profilbilder.c15_e22_14_nur_dispo",
    "policy:profilbilder.profilbilder_schreiben",
    "policy:schulungen.schulungen_eigene_select",
    "policy:statistik_wirtschaftsregeln.c15_e22_14_nur_dispo",
    "policy:verlauf_domaene_recht.c15_e22_14_nur_dispo"
  ],
  "20261111425200": [
    "policy:papierkorb.papierkorb_lesen"
  ],
  "20261111426000": [
    "funktion:app_state_stempel()",
    "funktion:app_state_stempel_modus()",
    "koerper:app_state_stempel()",
    "koerper:app_state_stempel_modus()",
    "trigger:app_state.trg_99z_app_state_stempel"
  ],
  "20261111426100": [
    "funktion:read_from_schalter_setzen(p_aenderungen jsonb)",
    "koerper:read_from_schalter_setzen(p_aenderungen jsonb)"
  ]
}
```
