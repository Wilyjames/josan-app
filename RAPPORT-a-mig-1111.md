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

## 11. Train 32 — dossier des migrations (ordre de Wilfrid 11:36Z : tout se pose, interrupteurs AUS) [GIT]
**Base** : prod du 31 `origin/coord/train-ecrans-5` @d39850566f (748 migrations). **Assemblage** `origin/a/train-32-assemblage-1111` lu @1adb1ceeae puis @3c7ed2fda1 (12:00Z) : **aucune migration fondue encore** (diff `supabase/` vide). Preuve faite donc sur l'assemblage + les fichiers pris aux têtes des wagons ci-dessous. Local seulement : PGlite, aucune base lue, rien posé.
Sens des verdicts : **VERT** = le fichier se pose tel quel (les actes d'assemblage — manifeste, listes de bancs — sont en 11.6/11.7 et tiennent la porte du train, pas le fichier) · **DOUTE** = bon, mais une décision de A ou un relevé staging avant · **ROUGE** = ne pas poser tel quel ; le fichier (ou l'ensemble) doit changer.

### 11.1 Têtes lues (12:00Z) et inventaire
| Wagon | Tête | Fichiers neufs (absents de d39850566f) |
|---|---|---|
| rev-ln `a/rev-ln-1111` | 57a0da56da | 306000, 306100 |
| lot-d `a/lot-d-feld-merge-1111` | ae368f2b0b | 104000, 104100, 104200 — **pas de migration de classes wache1** à cette tête |
| rev-rechte `a/rev-rechte-1111` | 54ff9a3473 | 303000 |
| r28 `a/rev-unterkunft-1111` | 504ea60e85 | 305000 |
| rev-fuhrpark `a/rev-fuhrpark-1111` | 56830d528d | 308000 (blob 8287017249, = §9) |
| lot-h `a/lot-h-banc-rapide-1111` | 56260f1a24 | 301000 |
| r27 `a/rev-papierkorb-1111` | cb3edd8c2c | 302000, 419120 |
| s-komm `m2/s-komm-1111` | e0ea2b1c4c | 423000…423300 (13 : + **423220**) — les 12 de 7e3a266ba1 : blobs identiques |
| s-index `m2/s-index-1111` | 73b251375f | 425000, 425100, 425200, 425300 (blobs = e61e5746f7) |
| s-realtime `m2/s-realtime-1111` | 75f173ee5a | 426000, 426100, **426200** (blobs 426000/426100 = a7f4ce1a63) |
| s-chantier `m2/s-chantier-1111` | 426c7576fc | 421100…421910 (11) + 423400, 423410, 423420 |
| s-paie `m2/s-paie-1111` | 0d41d2a243 | 420000…420500 (6) |
| s-droits `m2/s-droits-1111` | 015de2c333 | 424000…424300 |
| s-flotte `m2/s-flotte-1111` | bafcae85ec | 422000…422300 |
| lot L `a/lot-l-sicherheit-1111` (M1.lot-l1) | 728d0339ff | 111000…111970 (17) + 419500 |
| F-L2-2 `m1/lot-l-f-l2-2-1111` | d839b2da2e | 419500 (même blob f1522d4ae5 que lot L) |
| lot J `a/lot-j-geld-sicht-1111` | 5d623a7fde | 109000, 109100 |
| q-waechter `a/q-waechter-1111` | b220308fb1 | 400100 |
| l-supakv `a/l-supakv-1111` | 161e2ee6ec | 400300 |
**80 fichiers.** Collisions de NUMÉRO : **0** (contre la base et entre eux ; un seul nom et un seul blob par numéro, 419500 identique sur ses deux branches). Toutes ces branches ont un fichier présent à leur tête (piège du revert : rien d'effacé).

### 11.2 Preuve PGlite (annexe A ; tous les 80 dans l'ordre des numéros sur 3c7ed2fda1 = 1adb1ceeae côté `supabase/`)
- **78/80 posées, 76/78 rejouées à l'identique.** Échecs : **422000 et 422200 refusent la pose** (garde : « app_state_lesematrix porte déjà state:material ») parce que **109100 (lot J) a posé la même ligne** ; **422100 refuse son rejeu** (garde voulue « existe déjà »).
- Variante sans lot J (78 fichiers) : 422000–422300 se posent ; **422000, 422100, 422200 refusent leur rejeu** (gardes voulues, « déjà posée »). Rien d'autre ne change.
- Aucun DELETE/TRUNCATE à la pose. `delete` dans des CORPS de fonctions (s'exécutent à l'appel, pas à la pose) : 303000 (rechte_setzen, inchangé §9), 111800 (edge_drossel, existant), 302000 (papierkorb : **archive d'abord** dans papierkorb_verfallen, puis retire — c'est la correction « on archive »), 421910 (table dérivée neuve, cascade), 423420 (retrait de SA réaction, même forme que 20261108203100). 109000/308000 : `delete` en commentaire de ROLLBACK seulement.
- Policies : 424000 **+393 RESTRICTIVE** (`konto_gueltig_sperre`, une par table atteignable, partitions comprises ; m02 en compte 266), 424200 +27 restrictive, 424300 +1 restrictive, 420200 +9 restrictive ; réécrites : 425100 **22** (même liste qu'au §10.4), 421300 11, 421100 8, 421500 2 + 1 ALL scindée en 3, 421800 2, 111000 2, 423400 1, 419120 1. `role_permissions` : **+9, 0 retirée** (109000 : `material.miete_geld` ×5, `antraege.vorschuss_betrag_sehen` ×3 ; 308000 : `geschaeftsfuehrung sonder.fuehrerschein_pflegen`). Aucun GRANT de table à anon/authenticated.

### 11.3 Collisions de CONTENU (trouvées par la preuve et les bancs) — à trancher avant la fonte
1. **lot J 109100 ⟂ s-flotte 422000/422200** : même ligne `app_state_lesematrix['state:material']` (montants de la Miete) par deux voies (lot J : droit neuf `material.miete_geld` ; s-flotte : `lohn.select|material.katalog.write`). Les deux ne se posent pas ensemble (422000 refuse). **Tranché (ordre des numéros)** : 109000/109100 entrent, **422000 et 422200 sortent** et repartent à M2.s-flotte (s'aligner sur la ligne de lot J ou y renoncer). 422100 et 422300 n'en dépendent pas.
2. **lot L 111100 ⟂ s-komm 423210** : deux fonctions DIFFÉRENTES du même nom `public.nachricht_aenderung_schutz()`. 423210 remplace le corps de lot L ; le déclencheur de lot L (`trg_03_aenderung_schutz`) exécute alors le corps de s-komm, l'interrupteur `nachrichten_nur_eigene` de lot L ne commande plus rien, et deux déclencheurs (trg_03, trg_05) jouent la même fonction. Banc `lot-l-sicherheit/l2` EIN : **4 rouges** sur l'assemblage. **Tranché** : 111100 garde le nom (numéro plus bas, déjà jugé par A) ; **423210 sort** jusqu'à ce que s-komm renomme sa fonction (fichier jamais posé : réécriture permise) ; 423220 reste (posée sans 423210 : corps identique à 20261030391000, sans effet).
3. **s-chantier 421910 écrase lot L 111900 et 111940** : `app_state_datei_gesundheit` redéfinie depuis un corps antérieur au lot L — les lignes de 111900 (interrupteur `personalakte_datei_folgt`) et 111940 (`app_state_ma_name_eindeutig`) disparaissent. AUS : sans effet ; EIN : les deux protections de lot L sont mortes en silence. Bancs `l10` ② EIN et `l9-l15-rejeu-ordre` ② **rouges**. **421910 ROUGE** : à refaire sur le corps de 111940 (et ses deux tables sans classe, 11.5).
4. **lot L 111000 écrase la prod du 31 (421000)** : `sakra_kanal_nachrichten_select` est réécrite depuis son texte d'AVANT 20261111421000 (posée au 31) — le branchement `sakra_kanal_empfaenger_nur_an()` disparaît. À la pose, interrupteurs AUS : un Mitarbeiter ne lit plus les messages nommés à d'autres, qu'il lit aujourd'hui en prod (`421000` AUS) → **réduction sans interrupteur**, et l'interrupteur de 421000 ne commande plus rien. Banc `m2-s-chantier/sakra-kanal-empfaenger` ②③ **rouges**. Ce n'est PAS une fuite pure : l'accès retiré est celui que la prod donne aujourd'hui. **111000 ROUGE** (retour M1.lot-l1 : repartir du texte de 421000 ; la part `ln_anfrage_mahnungen_select` est saine).
5. Doublon de contenu sans danger : **301000 (lot-h) et 111910 (lot L)** mettent la même ligne dans `dokumente_ablauf_pruefen` (jour de Berlin) ; seul le commentaire change. **400100** ne touche pas cette fonction (dit et vérifié). Aucune autre migration du lot n'écrase les 12 corps de 400100.
6. **r27 419120 et s-index 425200** visent la même policy `papierkorb.papierkorb_lesen` : après 419120, 425200 ne fait rien (NOTICE « rien fait » attendue en staging). Banc `s-index-04` (témoin AVANT) rougit : à faire suivre par s-index.
Recherche systématique « une branche qui n'a pas vu une migration du 31 et réécrit un objet qu'elle a changé » : seuls 111000 (ci-dessus) ; 111600, 111940, 423020/423021 touchent des objets cités par 400200/410000/421000 mais n'ajoutent que des lignes (diff = ajouts seuls), rien de perdu.

### 11.4 Verdicts
| Migration | Verdict | Agit à la pose | Raison / condition |
|---|---|---|---|
| 104000, 104100, 104200 lot-d | **ROUGE** | 2 tables neuves, 8 fonctions ; 5 lignes de règles ; 1 corps + 1 colonne | `wache1` ① rouge : `kv_feld_merge_regeln/_hinweise` sans classe ; le banc exige la ligne **dans 104000 même** (« jamais dans une migration d'après ») — pas encore à la tête ae368f2b0b. Ordre dur 104000→104100→104200 |
| 109000 lot J | **DOUTE** | +8 `role_permissions` (droits neufs) | élargit sans numéro de décision (§6.8) : A dit oui ou non ; rien de retiré |
| 109100 lot J | **VERT** (si 109000) | 4 fonctions, 1 déclencheur sur app_config, ligne de matrice `scharf=false` | AUS = avant ; banc d'écriture AUS du lot : `lot-j` 3 fichiers verts sur l'assemblage |
| 111000 lot L | **ROUGE** | 2 policies | 11.3-4 |
| 111100 lot L | **VERT** | 1 fonction + trg_03 sur nachrichten | AUS ; à condition que 423210 n'entre pas avec le même nom (11.3-2) |
| 111200, 111300, 111400 lot L | **VERT** | corps (2/1/2 fn), 1 spec (111300), 1 déclencheur (111400) | derrière AUS (`einreichen_garde_ohne_claim`, `monatsabschluss_ma_nur_status`, `med_maske_nicht_direkt`) ; bancs l3, l4, l5 verts sur l'assemblage |
| 111500–111800, 111920, 111930, 111950–111970 lot L | **VERT** | corps, déclencheurs bornés par WHEN (111500 ×2, 111800, 111930 ×14 partitions event_log) ; 111800 élargit la contrainte `edge_drossel` à « notify » | tous AUS ; 111700 projecteur posé désarmé ; bancs l6, l7, l8, l9, l12 verts. 1950 puis 1960 dans la même pose |
| 111900, 111940 lot L | **VERT** | corps de `app_state_datei_gesundheit` (+ 2 autres pour 111940) | AUS ; **ne vivent que si 421910 n'est pas posée telle quelle** (11.3-3) |
| 111910 lot L | **VERT** | 1 expression (jour de Berlin) | hors sécurité ; = 301000 |
| 419500 lot L / F-L2-2 | **VERT** | 1 corps (`app_state_ma_antraege_sicht`) | même blob sur les deux branches : la poser UNE fois |
| 301000 lot-h | **VERT** | 1 expression | = 111910 (11.3-5) |
| 302000 r27 | **VERT** | 1 fonction neuve, `papierkorb_leeren` archive avant de retirer, 1 colonne + 2 contraintes sur `papierkorb_verfallen` | applique « on archive, jamais de DELETE » |
| 419120 r27 | **VERT** | 1 policy réécrite (`papierkorb_lesen`, InitPlan) | même règle ; 425200 devient sans effet |
| 303000 rev-rechte | **VERT** | 1 corps (texte du refus) | §9 |
| 305000 r28 | **VERT** | 1 corps | §10 ; jamais 246000 |
| 306000, 306100 rev-ln | **VERT** | 1 fonction + 1 clause ; défaut `true` | 306100 **ÉLARGIT** à la pose (le Mitarbeiter écrit `st="digital"`) — décision n°5 ; ordre 306000→306100 |
| 308000 rev-fuhrpark | **VERT** | +1 droit (décision n°30) | — |
| 400100 q-waechter | **VERT** | 1 fonction neuve + 12 corps (`current_date` → `server_heute()`) | AUS (`berliner_tag`) = `current_date` ; aucun corps écrasé ni écrasant (11.3-5) |
| 400300 l-supakv | **VERT** | 1 fonction neuve (INVOKER, clés seules) | additif |
| 420000 s-paie (hors de ma liste) | **VERT** | 1 corps (garde trg_15z, perf) | à poser avec s-paie si A la prend |
| 420100, 420300, 420500 s-paie | **VERT** | corps (perf, même résultat) | — |
| 420200 s-paie | **VERT** | 1 fonction + 9 policies RESTRICTIVE | AUS (`paie_spiegel_nur_server`) |
| 420400 s-paie | **VERT, jamais seule** | 1 corps patché par texte (P0001 si la forme attendue manque, rien changé) | avec 420300/420500 dans la même pose |
| 421100, 423400 s-chantier | **VERT** | 8 + 1 policies réécrites, « mêmes lignes » | parité au banc du wagon ; staging : comparer `pg_policies` avant/après |
| 421200, 421700, 421900, 423410 | **VERT** | corps / 5 RPC neuves de lecture paginée + 1 index | perf |
| 421300, 421800 | **VERT** | 11 / 2 policies réécrites AND (AUS ou …) | AUS (`chantier:spiegel_fest`, `sakra:schreiben_fest`) |
| 421400 | **VERT** | **6 index** sur clés étrangères (CREATE INDEX : écritures bloquées le temps de la construction) | — |
| 421500 | **DOUTE** | 2 policies AND (AUS ou …) ; **`dokumentationen_schreiben` (FOR ALL) scindée en insert/update/delete : le SELECT qu'elle donnait aux écrivains disparaît SANS interrupteur** | n'est sans effet que si `dokumentation.write ⊆ dokumentation.select` dans la base. Staging, lecture seule : `select count(*) from public.role_permissions w where w.permission='dokumentation.write' and not exists (select 1 from public.role_permissions s where s.rolle=w.rolle and s.permission='dokumentation.select')` → **0 exigé** ; sinon ROUGE |
| 421600 | **VERT** | 2 fonctions + `trg_17_unterkunft_monat_garde` sur app_state + sonde réalignée | AUS |
| 421910 | **ROUGE** | 2 tables + 3 fonctions + trg_99 (AFTER) sur app_state ; 2 corps | 11.3-3 + `wache1` ① (2 tables sans classe) |
| 422000, 422200 s-flotte | **ROUGE** | — | 11.3-1 (sortent du 32a) ; en plus non rejouables (gardes) |
| 422100 s-flotte | **DOUTE** | 1 fonction, 1 corps, spec `state:fuelreq` | AUS ; **non rejouable** (garde qui lève) : un rejeu échoue sans rien changer. Je l'accepte (le registre de migrations ne rejoue pas) ; A tranche |
| 422300 s-flotte | **VERT** | 1 fonction + 1 corps | rejouable |
| 423000…423130, 423200, 423300 s-komm | **VERT** | §10.3 | 423030 avant 423110/423120 ; 423020→423021 ; 423120→423130 |
| 423210 s-komm | **ROUGE** | — | 11.3-2 (nom de fonction) ; S-KOMM-16 lui-même est neutralisé par 423220 |
| 423220 s-komm | **VERT** | 1 corps = **mot pour mot 20261030391000** | **S-KOMM-16 retiré : vérifié** — `ext38/chat-ungelesen-tabellen` et `gpt-retest/retest-chat-bilanz` **verts** sur l'assemblage + les 78 |
| 423420 s-chantier | **VERT** | 3 fonctions + 1 corps (`dispo_nachricht_senden`) | AUS (`grenze`) |
| 424000 s-droits | **DOUTE** | **393 policies RESTRICTIVE** (1 par table + storage.objects) | AUS : `konto_gueltig()` vrai (1 InitPlan de plus par requête et par table). Staging : relever n avant (tables atteignables par authenticated) ; poser hors heures |
| 424100 s-droits | **DOUTE — pose séparée** | `alter role authenticator set pgrst.db_pre_request` + `notify pgrst` (non prouvable en PGlite : pas de rôle authenticator) | appelée avant CHAQUE requête REST. Staging, lecture seule AVANT : `select rolconfig from pg_roles where rolname='authenticator'` — s'il y a déjà un `pgrst.db_pre_request`, il serait REMPLACÉ → arrêt |
| 424200, 424300 s-droits | **VERT** | 27 + 1 policies RESTRICTIVE | AUS (portes e42_42, e42_43) |
| 425000 s-index | **VERT** | 1 index (app_state bloquée en écriture le temps de la construction) | — |
| 425100 s-index | **VERT** | 22 policies (liste §10.4, inchangée) | staging : n = 22, sinon arrêt (§10.4) ; à poser APRÈS toutes les autres migrations à policies du train |
| 425200 s-index | **VERT** | rien après 419120 | NOTICE « S-INDEX-04 : … rien fait » attendue |
| 425300 s-index | **VERT** | 3 corps (plan_woche_lesen…, perf) | — |
| 426000 + 426200 s-realtime | **VERT** | 2 fn + trg_99z (AUS) ; sonde réalignée | le ROUGE du §10 est levé : `wache-sonden-t26` **vert** |
| 426100 s-realtime | **hors 32** | — | écartée par le chef ; **elle est à la tête 75f173ee5a** : l'assembleur doit l'ôter à la fonte |

### 11.5 Bancs (local, PGlite, assemblage 3c7ed2fda1 + 78 fichiers sans 422000/422200)
- Portes : `ext38/chat-ungelesen-tabellen` ✔, `gpt-retest/retest-chat-bilanz` ✔, `lauf4/wache-sonden-t26` ✔, `sim5-o4-migrationen-zweimal` ✔ (10/10), `sim5-abw-notifications-rls-je-zeile` ✔ avec la version s-index du banc.
- `wache1-jede-tabelle-sagt-ihre-klasse` ✘ : 104000 (2 tables), 421910 (2 tables).
- `w2/m02-manifest` ✘ : 495 écarts sans entrée → bloc en annexe D (499 clés, 45 migrations).
- `w4/w4-reihenfolge-31-32` ✘ (version lot L du banc) : 5 objets redéfinis après la 3.2 manquent à NACH_32 — `app_state_ln_ma_inhalt_garde` (306000), `dokumente_ablauf_pruefen` (301000 ; 111910 est déjà couverte par « 20261111111 »), `glocke_meldungen` (423100), `glocke_zurueckziehen` (423120), `nachricht_aenderung_schutz` (111100/423210). Acte d'assemblage.
- 104 bancs des wagons copiés sur l'assemblage (38 rejoués seuls, aides `_welt.js` copiées) : **rouges d'INTERACTION** = l2 ×4 (11.3-2), l10 ② et l9-l15 ② (11.3-3), sakra-kanal-empfaenger ×2 (11.3-4). **Bancs à faire suivre** (comptes figés, aucun défaut) : `ext-domaenen/f2-dateien` ×2 et `m2-s-chantier/ln-rpc-garde-idempotenz` ln-05 (policies RESTRICTIVE de 424000 comptées), `hygiene-base/c-eventlog-stand-ohne-transition` ⑤ et `m2-s-realtime/app-state-stempel` (73 → 76 déclencheurs sur app_state : 421600, 421910, 426000), `m2-s-index/s-index-04` (11.3-6). **Hors interaction** : `l-supakv-1111/046-1` rouge avec 400300 SEULE (banc de parcours, attend le client du wagon) ; `s-index-16` plan Seq Scan sur une table d'1 ligne (banc fragile) ; `rev-ln/ln-digital-ma`, `mod-unterkunft/uk-bedarf-soll` importent le client du wagon ; bancs de temps sous charge.

### 11.6 Ordre de pose (ordres durs)
Ordre des numéros, avec : 104000→104100→104200 · 109000→109100 · 1950 et 1960 dans la même pose · 306000→306100 · 420300, 420400, 420500 ensemble · 423030 avant 423110/423120/423210 · 423020→423021 · 423120→423130 · (423210)→423220 · 426000→426200 · **425100 après toute autre migration à policies du train** (elle lit la base) · **424100 seule, staging d'abord** · 305000 jamais avec 246000 · 426100 jamais.

### 11.7 Manifeste (`ausstehend`)
Assemblage : 3 entrées. Présentes sur les branches (à reprendre telles quelles) : lot-d 104000/104200, lot J, lot L (18), lot-h, r27, rev-rechte, r28, rev-ln, rev-fuhrpark (`[]`). **Absentes** : 104100 (lignes seules, normal), 400100, 400300 et **tous les s-*** → **annexe D** (généré depuis la preuve, attribué migration par migration ; une clé redéfinie par deux migrations sous les deux). Les 422000/422200 et les migrations écartées n'y sont pas ; retirer les entrées de 423210/426100 si elles ne sont pas fondues.

### 11.8 Paquet 2 — la tête RÉELLE de l'assemblage @303327913a (12:12Z)
A.t32 a fondu **65 migrations** : 104000–104200, 109000/109100, 111000–111970, 301000, 302000, 303000, 305000, 306000/306100, 400100, 400300, 419120, 419500, 420000–420400, 421100–421500, 423000–423300 (dont **423210**), 424000–424300, 425000–425300, + **427000, 427100** (s-edge, neuves pour moi). Sortis par lui : s-flotte, s-realtime (426000/426200), 421600 et suivantes, 308000 (rev-fuhrpark), 426100. **63 blobs = ceux du §11.2** (vérifié un par un).
- Preuve (les 65 retirés de la base puis reposés dans l'ordre) : **65/65 posées, 65/65 idempotentes.**
- **427000** : 1 table `push_subscriptions_archiv` (RLS, service_role seul, sa classe est là : wache1 ne la nomme pas) + 1 fonction (service_role) qui ARCHIVE l'abonnement mort au lieu du DELETE nu de push-dispatch → **VERT**. **427100** : 1 fonction (service_role), additive → **VERT** (remplace 426100).
- Bancs sur 303327913a (17 fichiers ; manifeste de la tête) : ✔ ext38, gpt-retest, wache-t26, sim5-notifications, sim5-o4-zweimal, l1, l10 (421910 n'y est pas), c-eventlog. ✘ :
  - `wache1` ① : **104000** (kv_feld_merge_regeln, _hinweise) — toujours sans classe.
  - `lot-l-sicherheit/l2` ×4 : **423210** (11.3-2) ; `w4` : `nachricht_aenderung_schutz` (même cause, part avec 423210).
  - `m2-s-chantier/sakra-kanal-empfaenger` ×2 : **111000** (11.3-4).
  - `lot-l-sicherheit/l9-l15-rejeu-ordre` ② : cause mesurée (rejeu des 9 sur la tête complète) : **111910 rejouée après 301000** change le corps de `dokumente_ablauf_pruefen` (même code, commentaire différent). Ce n'est pas un défaut de prod (le registre ne rejoue pas), mais le banc est rouge. **Tranché** : sortir 301000 (même code que 111910 ; le banc s1 de lot-h reste couvert par 111910) — ou le propriétaire de lot L fait suivre le banc. Au §11.5 j'avais attribué ce rouge à 421910 : c'était faux, c'est celui-ci.
  - `w2/m02` : 439 écarts → **annexe E** (33 migrations, 443 clés) : avec elle **m02 VERT** (mesuré sur 303327913a).
  - À faire suivre (comptes figés) : `ext-domaenen/f2-dateien` ×2, `m2-s-chantier/ln-rpc-garde-idempotenz` ln-05 (les RESTRICTIVE de 424000), `m2-s-index/s-index-04` (419120 avant 425200).
  - `lot-c/eigen-lesen-schnell` ①×20 + ④ : rouge neuf (vert sur 3c7ed2fda1 + 400300). **Cause isolée par bissection sur la tête** : sans 111700 → 6 rouges ; sans 111700, 111800–111970 → 1 rouge (④, temps). Le banc bâtit un monde « avant lot C » (toutes les migrations SAUF 20261103172100) ; 111700, 111920 et 419500 redéfinissent des fonctions dont le corps appelle `app_state_ma_karte_sicht` / `app_state_ma_schichten_sicht`, posées par 172100 → dans ce monde-là : « does not exist ». **Aucun défaut de prod** (172100 est en prod depuis le 03.11) : c'est le banc qui ne peut plus bâtir son monde d'avant. Banc à faire suivre (lot L ou propriétaire de lot C) ; ④ = temps (420400).
  - `lot-f-lesen-1111/eigen-viele-eintraege` ② : temps (420400 rend linéaire le chemin d'avant), comme le dit le RAPPORT de s-paie. Décision du chef.
  - `rechte/zurueck-auf-27-10` : **vert** (308000 sortie).
- 420500 n'est pas fondue : sans dépendance avec 420400 (elle ne touche que trg_15/trg_17), son absence ne gêne rien.

### 11.9 Paquet 3 — tête d'assemblage @d1098b19e0 (12:29Z) : le dossier pour la pose
**47 migrations** (lot L et lot-d sortis par A.t32 ; 420500 et 421600 entrés) : 109000, 109100, 301000, 302000, 303000, 305000, 306000, 306100, 400100, 400300, 419120, 419500, 420000–420500, 421100–421600, 423000–423300 (13), 424000–424300, 425000–425300, 427000, 427100. Blobs = §11.2 / §11.8 (vérifiés un par un).
- **Preuve PGlite : 47/47 posées, 47/47 rejouées à l'identique.** 419500 posée sans lot L : correcte (elle ne dépend que de `app_state_ma_antraege_sicht`, interrupteur `antraege_eigen_strikt` AUS).
- Les collisions du §11.3 ont disparu de cette tête : 423210 n'a plus de partenaire (111100 sortie) et S-KOMM-16 y est neutralisé par 423220 → **423210 VERT** sur cette tête (à revoir si lot L revient : il faudra renommer). 301000 seule (111910 sortie). 421910, 111000, s-flotte 422000/422200, lot-d : absents.
- **Bancs (17 fichiers, manifeste de la tête)** : ✔ wache1, w4, ext38, gpt-retest, wache-sonden-t26, sim5-notifications, sim5-o4-zweimal, c-eventlog, sakra-kanal-empfaenger, rechte/zurueck-auf-27-10, m2-s-komm/lot3. ✘ : m02 (416 écarts → **annexe F**, 27 migrations, 420 clés : avec elle **VERT**, mesuré) ; à faire suivre sans défaut de SQL : f2-dateien ×2 et ln-05 (RESTRICTIVE de 424000), s-index-04 (419120 avant 425200) ; temps : lot-c ④, lot-f ② (420400, décision du chef).
- **Verdicts pour la pose (staging puis prod)** : **VERT** — 109100, 301000, 302000, 303000, 305000, 306000→306100 (306100 élargit, décision n°5), 400100, 400300, 419120, 419500, 420000–420500 (420300/420400/420500 ensemble), 421100, 421200, 421300, 421400 (6 index), 421600, 423000–423300 (ordres durs §10.5 ; 423210→423220), 424200, 424300, 425000, 425100 (APRÈS toutes les autres, n=22), 425200 (NOTICE « rien fait »), 425300, 427000, 427100. **DOUTE** — 109000 (+8 droits, aucun n° de décision : A dit oui/non ; 109100 sans 109000 ne sert à rien mais ne casse rien), 421500 (SELECT des écrivains retiré sans interrupteur ; requête de comptage staging §11.4 : 0 exigé), 424000 (393 RESTRICTIVE ; relever n, poser hors heures), 424100 (**pose séparée** ; lire `rolconfig` d'authenticator avant). **ROUGE : aucun dans cette tête.**
- Rien dans cette tête ne retire un droit sans interrupteur AUS, hors 421500 ② (DOUTE ci-dessus) ; aucune fuite pure à nommer.

- **12:40Z, tête c27cda664e** : aucune migration ajoutée ni retirée depuis d1098b19e0 (seul le manifeste : annexe E filtrée + 421600 + nachricht_aenderung_schutz) ; base express 31d @eadc4e6a19 sans migration neuve. m02, w4, wache1 : 13/13 verts (mesuré). Le dossier §11.9 vaut tel quel pour cette tête.
- **421910 / 421920 (s-chantier @bce70fc267, pour le 32b)** : ROUGE — wache1 ① mesuré sur c27cda664e + les deux : 3 tables sans classe (app_state_datei_vorkommen, _stand : 421910 ; app_state_datei_segmente : 421920). La ligne va dans la migration qui crée la table. Collision avec lot L 111900/111940 : rejoue si lot L revient.
- **12:38Z, tête de7f5f5c93** : 303000 retirée par A.t32 (rollen-inventar-wache) avec son entrée de manifeste ; 46 migrations, sans dépendance à 303000. m02, w4, wache1 : 13/13 verts (mesuré). §11.9 vaut, moins 303000.
- **Lot L, tête neuve 1122914053 (12:20Z)** : seul 111000 change (blob abf3b79161) ; elle ajoute `sakra:empfaenger_nur` <> 'an' à la branche AUS → à AUS, même lecture que la prod (421000) ; à 'an', la règle de 421000. Banc sakra-kanal-empfaenger VERT sur c27cda664e + lot L ; 17/17 posées et rejouables. **111000 : ROUGE levé.** Mais lot L ne peut pas entrer à côté de la tête actuelle : l2 ×4 + w4 (`nachricht_aenderung_schutz` : 111100 ⟂ 423210, FONDUE) et l9-l15 ② + w4 (`dokumente_ablauf_pruefen` : 111910 ⟂ 301000). Pour qu'il entre : 423210 renomme sa fonction (ou sort) ET l'un de 301000/111910 sort. Bancs edge-* / vorschau-pdf : importent le client du wagon (hors migrations).

### 11.10 32a — verdicts de POSE d'A (12:43Z, @6a865cb45e = de7f5f5c93 + artefacts) et preuve du lot réellement posé
**A a tranché** : 109000 NON (reste dans l'arbre, ausstehend, hors prod) · 421500 NON au 32a (retour s-chantier pour un interrupteur AUS) · 424000 et 424100 posées À PART ce soir, hors heures (424100 après lecture de rolconfig) · 420400 et 423210 NON posées.
**Lot posé au 32a = 40 migrations** : 109100, 301000, 302000, 305000, 306000, 306100, 400100, 400300, 419120, 419500, 420000, 420100, 420200, 420300, 420500, 421100, 421200, 421300, 421400, 421600, 423000, 423010, 423020, 423021, 423030, 423100, 423110, 423120, 423130, 423200, 423220, 423300, 424200, 424300, 425000, 425100, 425200, 425300, 427000, 427100.
- **Preuve PGlite (les 46 retirés de la base, les 40 reposés dans l'ordre)** : **40/40 posées, 40/40 rejouées à l'identique**, `role_permissions` +0/−0. Aucune ne dépend d'une des 6 retenues : 423220 sans 423210 = corps de 20261030391000 (sans effet) ; 420500 sans 420400 (autres fonctions) ; 424200/424300 n'utilisent ni `konto_gueltig` ni la porte e42_40 ; 421600 ne cite pas 421500.
- **109100 sans 109000** : AUS inchangé. **Ne pas basculer `geld_sicht.*` EIN** tant que 109000 n'est pas posée : `material.miete_geld` / `antraege.vorschuss_betrag_sehen` ne seraient portés par personne (la ligne entière ne se lirait plus qu'avec `schreiben.material`).
- 425100 : dans ce lot, ses 22 policies sont celles du §10.4 (424000 absente : aucune RESTRICTIVE ajoutée) — NOTICE n = 22 attendue.
- **Bancs sur ce monde exact (55 fichiers)** : VERTS : wache1, m02, w4, ext38, gpt-retest, wache-sonden-t26, sim5-notifications, sim5-o4-zweimal, c-eventlog, sakra-kanal-empfaenger, rechte/zurueck, ln-rpc-garde-idempotenz, **pd-spiegel-policy-perf et spiegel-lesen-einmal-perf** (joués seuls, 2×). Rouges ATTENDUS (banc d'une migration non posée) : `m2-s-chantier/spiegel-lesen-wie-kv` (421500), `m2-s-paie/s-paie-09` (420400), `m2-s-komm/lot3-chat-tabellen` (423210). **À faire suivre** : `ext-domaenen/f2-dateien` ② (fige le texte `app_state_lesbar(quelle)` ; 421100 l'écrit en InitPlan `kv_spiegel_lesbare_quellen`, mêmes lignes — **correction de §11.5 : ② vient de 421100, ① de 424000**), `m2-s-index/s-index-04` (419120), `m2-s-chantier/ln-appelants` (lit le CLIENT `listeAusTabelle`, test `.fails` qui passe : hors migrations). Temps : `lot-c` ④ (420400 absente : à rejouer seul).
- **Bancs perf s-chantier rouges sur 6a865cb45e (question de 12:46Z)** : banc à faire suivre, PAS un défaut de 421100. Mesuré : verts sur les 40 posées ; + 424000 seule → pd-spiegel 3 rouges (les témoins « SANS 421100 ») ; + 421500 seule → vert. La RESTRICTIVE `konto_gueltig_sperre` de 424000 change le plan du monde « avant ». À faire suivre au moment où A pose 424000.

### 11.11 À moi pour le 32b
1. Bancs à faire suivre (liste du chef + mesurés) : `m2-s-chantier/ln-rpc-garde-idempotenz` ln-05 (424000), `f2-dateien` ① (424000) et ② (421100), `s-index-04` (419120), `pd-spiegel-policy-perf` (424000), ln-12 (à localiser), `ln-appelants` (client).
2. Reprise de lot L @1122914053 : 111000 levé (§11.9) ; reste 111100 ⟂ 423210 (renommage dans 423210, non posée) et 111910 ⟂ 301000 (301000 POSÉE au 32a → c'est **111910 qui doit sortir** de lot L ou devenir sans effet ; on ne réécrit pas 301000).
3. Correctif A.fix31 (302000 sans nom de rôle) vers 13:10Z : à rejouer s'il touche `supabase/`.

### 11.12 32b — bancs faits suivre (aussi stricts), prouvés sur le 32a posé ET avec 424000
Patch à appliquer sur l'assemblage : `PATCH-a-mig-bancs-32b.patch` (base 6a865cb45e ; `git apply`), fichiers entiers aussi sur cette branche.
| Banc | Cause | Ce qui change (rien d'affaibli) |
|---|---|---|
| `ext-domaenen/f2-dateien` ① | 424000 (RESTRICTIVE) | les policies PERMISSIVE restent exactement [SELECT, SELECT] ; une RESTRICTIVE n'est admise que si elle s'appelle `konto_gueltig_sperre`, une par table au plus |
| `ext-domaenen/f2-dateien` ② | 421100 (posée au 32a) | la policy PERMISSIVE doit être EXACTEMENT le texte InitPlan de 421100 (`kv_spiegel_lesbare_quellen('<table>'::regclass)`) ; `using (true)` reste rouge ; le contrôle par lignes (rôle étranger 0, rôle permis tout) inchangé |
| `m2-s-index/s-index-04` | 419120 (posée) avant 425200 | le monde « avant » est le dépôt SANS 419120 (`basisOhnePlage({ ohne })`, défaut inchangé) ; un 2e monde, dans l'ordre réel, exige : 425200 ne change rien, 0 appel par ligne, mêmes lignes par compte |
| `m2-s-chantier/ln-rpc-garde-idempotenz` ln-05 | 424000 | 0 policy PERMISSIVE UPDATE/ALL (comme avant) ; RESTRICTIVE seulement `konto_gueltig_sperre` |
| `m2-s-chantier/pd-spiegel-policy-perf`, `spiegel-lesen-einmal-perf` | 424000 | le témoin « avant » accepte `Filter: ((InitPlan n).col1 AND app_state_lesbar(quelle))` en plus de `Filter: app_state_lesbar(quelle)` — toujours le jugement PAR LIGNE ; « après » doit toujours en être exempt |
| `m2-s-chantier/ln-appelants` ln-12 | client rev-ln 9047ae811d (fondu) a borné `listeAusTabellen` | le CONSTAT et le `.fails` deviennent l'exigence : `.order("id").range(von, von + SEITE - 1)`, SEITE ≤ 1000, erreur levée, arrêt à la page incomplète |
Mesuré (local, PGlite) : sur les 40 posées → f2-dateien, s-index-04, pd-spiegel, spiegel-lesen-einmal, ln-rpc-garde, ln-appelants **verts** ; + 424000 → **verts** (48 tests : 44 + 4 expected fail).

### 11.13 Candidate 32a DÉFINITIVE — `a/fix32a-1111` @4d5b4ea993 (6a865cb45e + 1 commit d'A.fix31)
- Le commit modifie **302000** (jamais posée : réécriture permise). `papierkorb_endgueltig_archivieren` ne répète plus le nom du rôle : elle appelle d'abord `papierkorb_leeren` (①), qui refuse (42501) tout compte non administrateur AVANT tout retour, et rend `false` si la ligne manque → la réponse `{gefunden:false}` d'avant est conservée. Le `select … for update` précède la garde : pour un refus, la transaction échoue et le verrou tombe avec elle (sans effet).
- **Preuve PGlite (les 46 retirés, les 40 du 32a reposés)** : **40/40 posées, 40/40 rejouées à l'identique** ; diffs des 39 autres identiques à §11.10 ; 302000 : 1 fonction neuve, 1 corps, 1 colonne + 2 contraintes ; `role_permissions` +0/−0. **302000 : VERT.**
- **Bancs (9 fichiers, 111 tests) : tous verts**, dont fix32a-papierkorb-endgueltig-garde, qcm-k12-8b, w4-spiegel-bestaetigungen-material, les bancs papierkorb/rollen-inventar, m02, w4-reihenfolge, wache1.

### 11.14 32b — `m2/mig32-pret-1111` @3b98db8ee9 (14 migrations) + `m2/s-chantier-2-1111` @953c435ba5 (421950, 421960), sur la candidate 32a 4d5b4ea993 (ses 46 fichiers, 424000/424100 comprises)
- **Preuve PGlite : 16/16 posées, 16/16 rejouées à l'identique.** Blobs : 421700, 421800, 421900, 421910, 423400–423420, 426000–426200 = ceux du §11.2 ; neuves : 421920, 421930, 421940, 421950, 421960, 424010.
- **421920 fait `drop table` des deux tables que crée 421910** (`app_state_datei_vorkommen`, `_stand` : dérivées, vides, jamais posées) et crée `app_state_datei_segmente` ; 421940 y ajoute 2 colonnes ; 421960 retouche `trg_99` et `app_state_ma_datei`. **Chaîne 421910 → 421920 → 421940 → 421960 : inséparable.**
- **424010** : appelle `konto_gueltig_sperre_setzen(false)`, posée par 424000 → **ordre dur 424000 → 424010**, à poser ENSEMBLE ce soir (sinon la RESTRICTIVE vit sur toutes les tables entre les deux). Mesuré sur ce monde : après 424000, 248 policies `konto_gueltig_sperre` ; après 424010, **0** ; rejeu, 0 ; `konto_gueltig_sperre_setzen(true)` (geste de bascule EIN) en pose **394** — le nombre de tables atteintes au moment du geste, à relever en staging. Porte e42_40 et fonctions restent. Avec 424010, mes bancs du §11.12 restent verts (leur tolérance de la RESTRICTIVE ne sert qu'au geste EIN).
- **Bancs** (46 fichiers, 386 tests : gardes + 38 bancs des deux branches) : ✔ w4, wache-sonden-t26, **c-eventlog (version mig32-pret, 75 déclencheurs)**, sim5-zweimal, ext38, f2-dateien, bancs s-droits / s-realtime / s-chantier / s-komm. ✘ **wache1 ①** : 3 tables sans classe (les deux de 421910, même supprimées ensuite — le banc lit le fichier qui crée ; `app_state_datei_segmente` de 421920). ✘ **m02** : 4 clés sans entrée → annexe G. ⚠ `m2-s-chantier/komm-lesen-seite` ③ (423410) : 1 rouge sous charge (« pages de 7 bout à bout = l'ancienne liste », team_anforderungen, compte lohn), **vert 2× joué seul** → instable, à faire regarder par le propriétaire (égalités de tri sur l'horodatage ?).
- **Verdicts 32b** :
  - **VERT** : 421700, 421800 (AUS), 421900, 421930, 421950 (3 index FK), 423400, 423420 (AUS), 424010 (avec 424000, même pose), 426000 + 426200 (sonde réalignée, t26 et c-eventlog verts).
  - **DOUTE** : 423410 (instable sous charge, ci-dessus).
  - **ROUGE** : 421910, 421920, 421940, 421960 (chaîne) — wache1. Correction (fichiers jamais posés : réécriture permise) : **fondre 421910 et 421920** en un fichier qui ne crée que `app_state_datei_segmente`, avec SA ligne `tabellen_klassen` ; plus de `create` puis `drop`.
  - **426100 : hors 32 — tient.** Écartée par décision chef/A (5d92153191 : doublon de **427100, posée au 32a**) ; mig32-pret la réadmet sans décision neuve. Additive et sans danger, mais deux portes pour la même écriture de `read_from` ; à sortir de mig32-pret.

### 11.15 32b — lot L @70fcdfe599 sur 4d5b4ea993 + mig32-pret + s-chantier-2
- 111700 et 111920 ne recopient plus de corps de lot C : elles **greffent par motif** (`pg_get_functiondef` + ancre). **17/17 posées, 17/17 rejouées à l'identique** ; 111700 = 2 lignes de `app_state_ma_projektion`, 111920 = 6 lignes de `app_state_ma_stammdaten_sicht`. **`lot-c/eigen-lesen-schnell` ① : VERT** (reste ④, temps).
- Bancs (22 fichiers, 181 tests) : ✔ l1, l3–l9, l12, l14, sakra, lot-c ①, m2-s-komm lot3. ✘ :
  - **l2 ×4** : 111100 ⟂ 423210 — non renommée à la tête s-komm af4b5b8d98 ;
  - **l9-l15 ②** : 111910 ⟂ 301000 (POSÉE au 32a) — 111910 doit sortir de lot L ;
  - **l10 ②, l13 ②③⑥ : collision NEUVE avec la chaîne s-chantier du 32b** : 421910 (`app_state_datei_gesundheit`), 421940 (`app_state_ma_lese_datei`), 421960 (`app_state_ma_datei`) réécrivent en entier des corps d'AVANT lot L → à EIN, les protections de 111900/111940 meurent. Cette chaîne est déjà ROUGE (§11.14) ; sa refonte doit **greffer** comme lot L le fait maintenant (ou partir des corps de 111940), sinon lot L et elle ne tiennent pas dans le même train ;
  - w4 : NACH_32 à compléter (`app_state_dispo_schreib_urteil`, `app_state_ma_projektion`) ; m02 : seulement les 4 clés de l'annexe G (lot L : manifeste juste).
- **Verdict lot L (32b)** : 111000 ✔ (§11.9), 111700/111920 ✔ ; ENTRE si : (a) 423210 renommée, (b) 111910 sortie, (c) la chaîne s-chantier refaite en greffe. Sinon pas avec elles.

### 11.16 32b — banc `rechte/zurueck-auf-27-10-entscheide` (lot J doku N+1 e37da43c46 × lot L 70fcdfe599), base = prod 32a @3ec56f5625
- **lot J** : sa version du banc est DÉJÀ celle de la prod (109100 posée au 32a) — `git diff 3ec56f5625 e37da43c46` sur le banc et `scripts/rechte/zurueck-auf-27-10.mjs` : vide. Il n'y a donc qu'une modification à porter : celle de lot L.
- **PIÈGE DU REVERT pour lot L** : la prod porte `c17c9097a4` (« lot-L SORT », revert de fbd4ec604b). `git merge-tree 3ec56f5625 70fcdfe599` ne garde que **3 des 17** migrations de lot L (celles modifiées depuis : 111000, 111700, 111920) et **perd toutes ses modifications du banc des droits** (diff nul). Refonte de lot L = `git revert c17c9097a4` (ou réappliquer `git diff 3ec56f5625 70fcdfe599`), jamais un merge seul ; contrôler les 17 fichiers.
- **Lot L, appliqué correctement** (diff complet sur 3ec56f5625 + ses 17 migrations) : le banc est **vert 10/10**. Juste : `state:monatsabschluss` est rangée avec `notation` (part MA posée après le Stichtag, pas une projection C1.b), même motif que DOKU_MINEURS / NOTATION_BRETT.
- **Pas assez strict** : pour cette clé, le banc ne regardait plus que la NOTE (« LOT L 11.11.2026 ») au lieu de l'égalité au Stichtag. **Resserré** (patch `PATCH-a-mig-rechte-lot-l-32b.patch`, base 3ec56f5625) : la part `ma` doit être EXACTEMENT `{ohne:[{pfade:[["*","schnappschuss"]],recht:"lohn.betraege_lesen"}],schreiben:"nein"}`, `ma_schalter` = `monatsabschluss_ma_nur_status`, et, ces deux clés et la phrase « LOT L » ôtées, la ligne = le Stichtag (à L-D1 près, `ohneDispo`) à l'identique. **Vert 10/10.**
- **109000** (revient avec lot-j doku) : **DOUTE maintenu** — +8 droits sans numéro de décision ; décision d'A.

### 11.17 32b — rev-verlauf @a1b35206fd (304000–304300), sur la prod 32a 3ec56f5625
- **Preuve PGlite : 4/4 posées, 4/4 rejouées à l'identique.** 304000 : 6 fonctions neuves (masques, interrupteur `verlauf:lohnsatz_maske`) · 304100 : 1 fonction neuve + 1 branche de `verlauf_med_verdeckt` (3 arg.) gardée par l'interrupteur · 304200 : 1 fonction neuve, `event_log_partition_anlegen` (1 ligne) et **`event_log_select` réécrite sur le parent + 14 partitions** · 304300 : 3 corps (`verlauf_seite`, `verlauf_richtigstellungen`, `verlauf_zu_refs`) greffés.
- **304200, doute §6.6 levé sur cette base** : la policy est recréée depuis un texte fixe, mais le diff contre la prod 32a est un AJOUT seul (`and not verlauf_direkt_verdeckt(aktion, payload)`) — la forme d'avant est exactement celle de 20261106120500 ⑪. À AUS, `verlauf_direkt_verdeckt` est fausse (l'interrupteur est dans la conjonction) → mêmes lignes. Coût : un appel de fonction de plus PAR LIGNE lue d'event_log, même AUS → staging : mesurer une lecture du Verlauf avant / après.
- **Ordre dur** : 304000 → 304100 → 304200 → 304300 (304200 appelle `verlauf_lohnsatz_zeile` de 304000 ; la policy exige `verlauf_med_verdeckt` à 4 arguments, de 20261106120500, en prod).
- **Bancs** (26 fichiers de Verlauf/event_log + gardes, 304 tests) : ✔ m02 (avec le manifeste de la branche), c-eventlog, wache1, n26-lohnsatz-maske-entwurf (pglite), les 23 bancs qui citent verlauf_seite / event_log_select / verlauf_med_verdeckt. ✘ **à faire suivre** : `w4-reihenfolge` et `h2/verlauf-lese-index-perf` — leurs mondes posent 20261106120500 APRÈS (w4 : NACH_32) ou SANS elle (h2 : `h2Welt` l'exclut) ; 304200 y échoue (« verlauf_med_verdeckt(text,text,jsonb,text) does not exist »). Correction : `2026111130` dans NACH_32 de w4 ; 304200 et 304300 dans la liste `ohne` de `h2Welt` (elles greffent sur B2). n26-lohnsatz-maske.test.js / rev-verlauf-1111.test.js : lisent le client du wagon (hors migrations).
- **Verdict : 304000, 304100, 304200, 304300 VERT** (bancs w4 et h2 à faire suivre à la fonte).
- **Deux bancs déjà rouges sur la prod 32a elle-même** (sans rev-verlauf) : `s1/s1-rls-fermer` ④ (fige `app_state_lesbar(quelle)` ; 421100 l'écrit en InitPlan → même correction que f2-dateien ②) et `umzug/d9` N4 (la RESTRICTIVE `konto_gueltig_sperre` de 424000, présente dans l'arbre ; disparaît avec 424010 du 32b). À ajouter à la liste §11.12.
- **Lot L @2ddc403d8c (merge de la prod 32a)** : piège du revert évité — 17/17 migrations présentes, blobs = 70fcdfe599 (prouvées §11.15) ; les modifs du banc des droits sont là (sans mon resserrage : patch §11.16 à appliquer). Conditions d'entrée inchangées : 423210 renommée, 111910 sortie, chaîne s-chantier en greffe.

### 11.18 Tête 32b `a/train-32b-assemblage-1111` @fa40cbbe34 (base prod 32a 3ec56f5625)
- Migrations neuves : **304000–304300 seules**, blobs = ceux prouvés au §11.17 → **4/4 posées, 4/4 rejouables ; VERT.** Sur la tête : w4 (NACH_32 suivi par A.t32), m02, c-eventlog, wache1, n26 pglite **verts**.
- `h2/verlauf-lese-index-perf` et `h2/verlauf-tueren-domaenen-perf` rouges (monde H2 sans B2) → **suivis** : 304000–304300 ajoutées à la liste `ohne` de `h2Welt`, à côté de B2 sur laquelle elles greffent. Verts.
- **`PATCH-a-mig-bancs-32b.patch` refait sur fa40cbbe34** (10 fichiers ; remplace la version 6a865cb45e) : les 7 du §11.12 + `h2/_h2-welt.js` + **`s1/s1-rls-fermer` ④** (les 8 miroirs de 421100 : texte InitPlan EXACT `kv_spiegel_lesbare_quellen('<table>')`, et la fonction doit juger par `app_state_lesbar` ; les autres restent `app_state_lesbar(quelle)`) + **`umzug/d9` N4** (une seule PERMISSIVE, `SELECT app_state_lesbar(quelle)` ; RESTRICTIVE seulement `konto_gueltig_sperre`). **10 fichiers, 104 tests : verts** sur fa40cbbe34 (424000 présente dans l'arbre) ; ils restent verts quand 424010 retire la RESTRICTIVE.
- `PATCH-a-mig-rechte-lot-l-32b.patch` reste à part : il ne vaut qu'AVEC lot L.

### 11.19 Tête 32b @d1464ed768 et lot L @2955375f3d
- **32b @d1464ed768** : fusion de l'express 31g. Ses deux migrations neuves, 308000 et 400500, sont **déjà posées** en prod (manifest-produktion, hors ausstehend). En PGlite sur la tête, chacune rejouée sur la base complète ne change rien au catalogue (idempotente) : **rien à poser, rien à juger.**
- h2 : A.t32 a fait suivre lui-même (65d68333c1 : 304200/304300 exclues). Mon h2 est retiré du patch, et la branche reprend le fichier de la tête.
- **PATCH-a-mig-bancs-32b.patch refait sur d1464ed768 : 9 fichiers** (les 7, s1 ④, d9 N4). Ces 9 bancs et tout h2 : 49 fichiers, 273 passed + 5 expected fail.
- **Lot L @2955375f3d** (17 migrations ; seules 111100 et 111910 changent, et ni l'une ni l'autre n'est posée) :
  - 111100 : la fonction s'appelle désormais `lot_l_nachricht_aenderung_schutz`, ce qui lève la collision avec 423210 ; le déclencheur trg_03 change de corps. Interrupteur `read_from.nachrichten_nur_eigene`, AUS par défaut. Rejeu identique.
  - 111910 : protégée par une garde qui lit le corps en place. Sur la base avec 301000, rien ne change au catalogue (notice) et le rejeu est identique ; 301000 n'est plus écrasée.
  - Les 15 autres ont des blobs identiques au §11.15 (preuve-L3 : posées et rejouées, aucune erreur).
  - Conditions d'entrée : ① 423210 et ② 111910, **levées**. ③ La chaîne s-chantier 421910/40/60 réécrit encore 111900/111940 : à refaire en greffe côté mig32-pret ou s-chantier-2. **Ce n'est pas une faute de lot L.**
  - Verdict lot L : VERT sous ③ et sous les règles de lot L (§11.15). 109000 : DOUTE.

### 11.20 Reste du 32 (`m2/reste32-1111` @58541efff6) contre 32b @13cacc9b89 (lot L fondu)
- **Monde de preuve** : 32b @13cacc9b89 + reste32, fusionnés en local. Les migrations de lot L sont identiques à 2955375f3d. Conflits de bancs résolus en union : manifeste, NACH_32 (+ `20261111111` + `20261111424010`), c-eventlog.
- **Preuve PGlite dans l'ordre réel** : base = les 789 migrations de `manifest-produktion`. Les 40 non posées sont ensuite posées par horodatage, puis rejouées : **40/40 posées, 40/40 rejouées identiques, aucune erreur**. Parmi elles, 030100 reste hors prod. Elles se composent ainsi : 109000, les 17 de lot L, 304000–304300, 420400, 421500, 423210, 424000, 424100, et les 12 de reste32.
- **Recouvrements** : parmi les 40, un seul objet est touché deux fois : `app_state_datei_gesundheit`, par 111900 puis 111940, toutes deux de lot L et dans l'ordre. **Aucune de reste32 ne réécrit un objet de lot L.**
- **Les 5 questions du chef** :
  1. **wache1** : 421910, 421920, 421940 et 421960 sont toutes retirées, donc plus de table neuve. wache1 est verte.
  2. **426100** : c'est un **doublon fonctionnel** de 427100, déjà posée. Les deux écrivent `read_from` clé par clé. 427100 est la porte de la fonction edge `konfig` ; 426100, en SECURITY DEFINER pour config.write, n'a **aucun appelant**. **Elle SORT.** Par analogie avec 421910/421920 : pas deux portes pour une même carte.
  3. **421910 contre 111900** : 421910 est retirée, et plus aucune réécriture ne reste (voir les recouvrements ci-dessus).
  4. **423410** : le tri se fait toujours sur (ts|am, id), à la fois pour le curseur (comparaison de lignes), pour la fenêtre et pour la sortie. À temps égal, `id` tranche. komm-lesen-seite est vert 6 fois sur 6, dont 4 sous charge (s-komm + lot L en parallèle). Le seul rouge vu est un banc de VITESSE, `m2-s-komm/lot4-dispo-gruppe-seit` (423300, déjà posée), instable sous charge (12,9 ms contre une borne de 11,7) ; il ne concerne pas 423410. **DOUTE levé : VERT.**
  5. **424000 → 424010** : elles se posent dans la même pose, 424010 juste après. 424000 crée 394 policies RESTRICTIVE `konto_gueltig_sperre`, que 424010 retire toutes : le bilan est de 0. **424000 seule : ROUGE.**
- **Verdicts reste32** :

  | Migration | Verdict | Raison |
  |---|---|---|
  | 421700 | VERT | une geste répétée rend « schon » |
  | 421800 | VERT | interrupteur `sakra:schreiben_fest` AUS : policies inchangées en effet |
  | 421900 | VERT | même compte sans la liste |
  | 421930 | VERT | idempotence de `ln_erfassen` |
  | 421950 | VERT | 3 index ; pose CONCURRENTLY possible |
  | 423400 | VERT | `nachrichten_select` réécrite à visibilité égale : `nachrichten_teilnahme_ids` = mêmes lignes que `ist_teilnehmer`, archive inchangée |
  | 423410 | VERT | voir la question 4 |
  | 423420 | VERT | limite derrière `dispo:nachricht_grenze` AUS, avec garde md5 ; nouvelle surcharge `reagieren` au même portier |
  | 424010 | VERT | avec 424000, dans la même pose |
  | 426000 | VERT | tampon serveur derrière AUS ; c-eventlog passe de 74 à **75** (trg_16 de lot L + trg_99z) |
  | 426200 | VERT | sonde, après 426000 |
  | **426100** | **SORT** | voir la question 2 |
- **Bancs** sur le monde fusionné : 253 fichiers, 3111 verts.
  - 19 rouges en 5 fichiers : pd-doku-wochen-n1, admin-accounts, notify, w2-datenschicht et r35. **Ils sont tous rouges aussi sur 13cacc9b89 seule**, et verts sur reste32 seule.
  - **r35** : elle construit un monde sans B2, alors que 304200/304300 ont besoin de `verlauf_med_verdeckt`. → `PATCH-a-mig-r35-32b.patch` les exclut, comme pour h2 ; avec lui, 28/28 vertes.
  - **Les 4 autres sont du code, pas des migrations**, et sont à remettre au train : les artefacts de la chaîne et le code edge diffèrent entre 32b et la prod 31g.
  - **c-eventlog** : le banc est à fondre à **n = 75**, en gardant trg_16 et trg_99z.

### 11.21 32b @6b47eb3a1f ; rouge prod `rechte/zurueck-auf-27-10` ①–⑨
- 32b @6b47eb3a1f (express 31h, l-revue-b fondue puis sortie) : **aucune migration ne change** depuis 13cacc9b89, et `manifest-produktion` est inchangé. Le §11.20 vaut tel quel pour cette tête.
- **Cause du rouge « Gegenprobe nicht leer »** (instrumentée) : `journalNichtCode = ["weg einsatzleiter|sonder.plan_mit_auto", "weg geschaeftsfuehrung|sonder.plan_mit_auto"]`, et `codeNichtJournal = []`.
  - **La faute vient de 400500** (HOTFIX-FLOTTE, posée au 31g), **pas de 308000.**
  - 308000 (n° 30) est déjà dans ENTSCHEIDE (entrée N30, 11d31e5717).
- **400500 décidée ?** Elle cite un « ordre de Wilfrid (11.11, spec bus 20261111T120902Z-M2-A-f520 §C) ». Ce n'est **pas une des 35 décisions**, et le bus n'est pas dans le dépôt, donc je ne peux pas le lire. C'est un droit **cité comme ordonné**, pas inventé. Selon la migration, la seule ligne neuve en prod est celle de l'Einsatzleitung (GF et admin l'avaient déjà par l'éditeur). **A doit confirmer** qu'il tient cet ordre.
- **A confirme (15:28Z)** : 400500 est décidée, sur ordre de Wilfrid du 11.11 12:05Z (HOTFIX-FLOTTE §C). Le patch HF-AUTO entre au 32b par A.t32.
- **`PATCH-a-mig-rechte-400500-32b.patch`** (base 6b47eb3a1f, 1 fichier, `scripts/rechte/zurueck-auf-27-10.mjs`) : ajoute l'entrée « HF-AUTO » (einsatzleiter et geschaeftsfuehrung | sonder.plan_mit_auto, soll true, schonSo true), même forme que N30/G1. Aucun nombre d'ERWARTET ne bouge : les entrées schonSo ne comptent pas. Tous les bancs `rechte/` : **23 fichiers, 204 verts.**

### 11.22 32b @21e637ef04 : s-chantier-3 (421970, 421980), 208000, lot L @f55e4fc5dd
- **Lot L @f55e4fc5dd** : les migrations sont identiques octet pour octet à 2955375f3d (seules les fonctions edge admin-accounts et notify changent). Celles de s-chantier-3 sont identiques elles aussi.
- **Preuve** : monde = 32b @21e637ef04 + s-chantier-3 @f9b2ef5511 + rev-dispoteam @a1f60bfb9a, fusionnés en local. Les migrations de la tête sont identiques à 9d8308326e et 28b5ab611a. Base = les 789 de prod, puis les 38 non posées par horodatage : **38/38 posées, 38/38 rejouées identiques, 0 erreur.**
- **208000** : **VERT** (blob a4de94a1… = lot-c-sid = rev-chat). Deux fonctions DEFINER, derrière `chat_nebendaten` qui reste AUS et n'est pas parmi les 26 passés EIN. Réservé à plan.write. UPDATE de la seule clé, aucun DELETE, pas de table. rev-chat-1111 + m02 + wache1 + w4 + hygiene : 25 fichiers, 108 verts.
- **26 interrupteurs EIN (31i)** : parmi les 36 non posées, seule 111000 lit l'un d'eux (`sakra:empfaenger_nur`). Avec `an`, sa policy accorde exactement ce que donne celle de 421000 en prod (comparaison des textes ; l1 ⑧). Une passe PGlite (prod, puis pose des 36) cherche toute fonction ou policy qui perdrait le test d'un des 26 : **0 perte. Aucun verdict ne change.**
- **421970** (table `app_state_datei_segmente`, sa ligne de classe 'system', son déclencheur AFTER, 4 fonctions) : **ROUGE, FUITE NEUVE.** `app_state_datei_kommt_vor` et `…_wert` sont SECURITY DEFINER **et exécutables par authenticated**. Elles servent d'oracle sur le texte des blobs `state:lohn`, `:personalakte`, `:antraege`, `:dokumentationen`, `:ln` et `:qualis`. Preuve PGlite : un compte mitarbeiter qui lit **0 ligne** de `state:lohn` obtient `true` pour « 3217,50 », pour un nom et pour un IBAN, et `false` pour « 9999,00 ».
  - Tous les appelants (datei_urteil, datei_gesundheit, ma_lese_datei, ma_datei) sont DEFINER, donc le grant est inutile.
  - **Correctif** `PATCH-a-mig-421970-fuite.patch`, pour M2 (non posée) : revoke `authenticated`, execute seulement à `service_role`. Après correctif, l'oracle est refusé (42501) et tous les bancs sont verts.
- **421980** (greffe d'un préfiltre sur les 4 juges) : **VERT avec 421970 corrigée**. Le diff de catalogue ne montre que les lignes `/* 421980 */` : les corrections de lot L 111900/111940 restent en place. wache1 vert : la table naît avec sa classe dans le fichier qui la crée. l10 et l13 sont verts.
- **l9-l15 ② et ④** : ces tests rejouent lot L seul, ce qui retire la greffe : le jugement est le même, seule la lecture est plus lente. `PATCH-a-mig-l9-greffe-421980.patch` fait suivre le banc : lot L est rejoué PUIS 421980, comme en pose. lot-l-sicherheit : 20 fichiers, 152 verts.
- **Bancs du monde fusionné, avec les deux patchs** : wache1, lot-l-sicherheit, datei-vorkommen ×3, hygiene (c-eventlog n = 76), w4, m02, rev-chat, f2-dateien, s1, d9 : **153 fichiers, 2279 verts**, plus 1 « expected fail ».
- **Ordre dur** : 421970 avant 421980, toutes deux après lot L (111900, 111940).

### 11.23 Liste de pose 32b — BROUILLON (tête 21e637ef04 + 208000 + s-chantier-3 corrigée)
Base : les 789 de `manifest-produktion`. Elle sera refaite sur la tête finale d'A.t32. Ordre = horodatage, prouvé (38/38, §11.22).

| # | Migration | Verdict | Condition |
|---|---|---|---|
| — | 20261105030100 | **NE PAS POSER** | hors prod (§7) |
| 1 | 20261111109000 | **NE PAS POSER — A : NON (16:33Z)** | +8 droits sans n° de décision : A dit oui ou non ; sinon on la saute (109100, déjà posée, ne casse rien sans elle) |
| 2–18 | 20261111111000 … 111970 (lot L, 17) | VERT | 111900 → 111940 ; 111950 et 111960 dans la même pose ; tous les interrupteurs AUS (111000 suit `sakra:empfaenger_nur`, déjà EIN : même lecture que la prod) |
| 19 | 20261111208000 | VERT | `chat_nebendaten` AUS |
| 20 | 20261111420400 | **NE PAS POSER — décision A en vigueur** | A : « non posée tant que lot-c ④ et lot-f ② ne sont pas verts ». Mesuré à 16:15Z sur le monde du §11.22 : **lot-c ④ rouge (2/2), lot-f ② rouge (1/2)**, ce sont deux bancs de vitesse. La réserve tient. (La preuve de pose est bonne : la forme attendue est là.) |
| 21 | 20261111421500 | **NE PAS POSER — décision A en vigueur** | A : NON, retour à s-chantier pour un interrupteur AUS sur ②b. Le fichier n'a pas bougé depuis 5aa40815dd : la scission de `dokumentationen_schreiben` (FOR ALL → insert/update/delete) retire toujours le SELECT des écrivains **sans interrupteur** |
| 22–26 | 421700, 421800, 421900, 421930, 421950 | VERT | 421950 : index, CONCURRENTLY possible hors transaction |
| 27 | 20261111421970 | VERT | correctif appliqué par M2 (a3ce89e24d), §11.24 |
| 28 | 20261111421980 | VERT | après 421970, et après lot L |
| 29 | 20261111423210 | **VERT — réserve levée par A (16:33Z)** | A l'avait gardée non posée à cause de la collision du nom `nachricht_aenderung_schutz` avec lot L 111100. **Motif de levée** : lot L 2955375f3d renomme sa fonction `lot_l_nachricht_aenderung_schutz` (trg_03), et 423210 garde la sienne (trg_05). Prouvé : aucun corps ne s'écrase, dans aucun ordre. Derrière `chat:tabellen_schutz` |
| 30–32 | 423400, 423410, 423420 | VERT | — |
| 33+34 | **20261111424000 + 20261111424010** | VERT ensemble | **dans la même pose**, 424010 juste après ; 424000 seule = ROUGE |
| 35 | 20261111424100 | **VERT — pose SÉPARÉE** | rolconfig lu par A en staging et prod : aucun `pgrst.db_pre_request` (§11.25) ; après 424000+424010 |
| 36–37 | 426000 → 426200 | VERT | interrupteur AUS |

Total : **35 à poser** (37 moins 420400 et 421500, qui restent en attente sur décision d'A). Parmi elles, 109000 dépend de la décision d'A, 424100 se pose séparément après lecture, et 421970 attend le patch. Ne pas poser : 030100, 420400, 421500. Liste à refaire sur la tête finale d'A.t32.

### 11.24 rev-verlauf 32b @e2a742c0da ; s-chantier-3 @a3ce89e24d
- **rev-verlauf** :
  1. **Blobs** : 304000–304300 sont identiques octet pour octet à npV (preuve 4/4 du §11.17 ; 40/40 dans l'ordre réel au §11.20).
  2. **richtigstellen** : avec l'interrupteur AUS, la porte `verlaufRepository.richtigstellen` porte la condition de la prod, mot pour mot (`!darfRichtigstellen || !darfSchreiben("verlauf", …)`), et renvoie le message de la prod. Le bouton aussi est celui de la prod (`darfKorrigieren = !erlaubt`). C'est seulement à AN que la règle F-080-1 et le message « kein Schreibrecht » s'appliquent. **Aucun droit retiré sans interrupteur.**
  3. **Revert des reverts** : 3f69761b06 annule ab80d4cefb (les 3 reverts -m 1) et ramène les 4 fichiers ; 9f81746cab ramène le patch r35. Rien de perdu.
  - Bancs sur la tête : verlauf, parcours-080, h2, w4, m02, hygiene et wache1 donnent **168 fichiers, 2293 verts** (+1 « expected fail »). **Verdict : VERT, 4/4**, ordre dur 304000 → 304100 → 304200 → 304300.
- **s-chantier-3 @a3ce89e24d** : 421970 porte **exactement** mon correctif (fichier identique à celui que j'ai prouvé et passé aux bancs au §11.22 ; seule migration qui change). **421970 : VERT.** 421980 : VERT. Ordre dur : lot L → 421970 → 421980.

### 11.25 Décisions d'A (16:33Z)
- **109000 : NON**, sautée.
- **423210 : réserve levée**, rang 7.
- **424100** : A a lu `rolconfig` d'authenticator, identique en staging et en prod : session_preload_libraries, statement_timeout=8s, lock_timeout=8s. Il n'y a **aucun `pgrst.db_pre_request`**. `alter role … set pgrst.db_pre_request` n'ajoute que ce paramètre et laisse les autres en place. Pose **séparée**, après 424000+424010.
- **rev-verlauf et s-chantier-3 : OUI.**
- Total attendu : **38**. La liste exacte sera établie sur la tête finale d'A.t32.

### 11.26 LISTE DE POSE 32b — tête @bf9fc2d869 (31o, rev-verlauf, s-chantier-3 + patch l9)
- Base `manifest-produktion` : 789. La tête porte 42 migrations non posées. **On en pose 38.** Ne pas poser : 20261105030100 (hors prod), 20261111109000 (A : NON), 20261111420400 (réserve A : lot-c ④ et lot-f ② rouges), 20261111421500 (A : NON, pas d'interrupteur).
- **Fichiers** : identiques à ceux prouvés aux §11.17, §11.20, §11.22 et §11.24. 421970 = la version corrigée (a3ce89e24d), lot L = 2955375f3d.
- **Preuve PGlite de CETTE liste, dans CET ordre**, sur les 789 : **38/38 posées, 38/38 rejouées identiques, 0 erreur.** Les 42 dans l'ordre des numéros : 42/42.
- **Poses** :
  - **POSE 1** : les n° 1 à 37, dans l'ordre. 424000 et 424010 (n° 34–35) se suivent dans cette même pose.
  - **POSE 2, SÉPARÉE** : le n° 38, 424100 (rolconfig lu par A : aucun `pgrst.db_pre_request`).
- Ordres durs, tous respectés par la liste : 111900 → 111940 ; 111950 + 111960 ; 304000 → 304100 → 304200 → 304300 ; 421970 → 421980, après lot L ; 424000 → 424010 (même pose) ; 426000 → 426200 ; 424100 en dernier, seule.
- **Bancs sur la tête** (wache1, m02, w4, hygiene, lot-l, rechte, h2, verlauf, rev-chat, m2-s-chantier/droits/realtime, s1, d9, f2) : 272 fichiers, 3132 verts, 4 rouges.
  - **datei-vorkommen** (421970) et **r332** sont des bancs de vitesse, rouges seulement sous charge (une preuve tournait en parallèle). Seuls, ils sont **verts 2/2**.
  - **rechte/rollen-inventar-wache** (`src/modules/durchfuehrung/kontrolle.js:51`, nom de rôle en dur) et **w4/r31-schreibmatrix-luecken** (« state:msgs écartée sans verdict ») sont **déjà rouges sur e97843ebd5**, avant rev-verlauf et s-chantier-3. Ils viennent du code fondu au train (rev-durchfuehrung…), **pas d'une des 38**. C'est au train de les régler.
- Le fichier `LISTE-POSE-32b.txt` (racine de a/mig-1111) porte la liste, une ligne par fichier.

1. `20261111111000_lot_l_rls_namensfang_sakra_kanal_ln_mahnungen.sql`
2. `20261111111100_lot_l_nachrichten_nur_eigene_aendern.sql`
3. `20261111111200_lot_l_einreichen_garde_ohne_claim.sql`
4. `20261111111300_lot_l_monatsabschluss_ma_nur_status.sql`
5. `20261111111400_lot_l_med_maske_nicht_direkt.sql`
6. `20261111111500_lot_l_dispoprofile_fremde_eintraege_fest.sql`
7. `20261111111600_lot_l_inaktives_konto_ohne_identitaet.sql`
8. `20261111111700_lot_l_zeitbefunde_ma_nur_eigene.sql`
9. `20261111111800_lot_l_glocke_server_fest_notify_drossel.sql`
10. `20261111111900_lot_l_personalakte_datei_folgt_der_zeile.sql`
11. `20261111111910_lot_l_dokument_ablauf_berliner_tag.sql`
12. `20261111111920_lot_l_stammdaten_ma_ohne_fremde_noten.sql`
13. `20261111111930_lot_l_verlauf_richtigstellung_nur_wer_alles_liest.sql`
14. `20261111111940_lot_l_datei_namensrueckfall_nur_eindeutig.sql`
15. `20261111111950_lot_l_stunden_schreiben_nicht_mit_plan_write_allein.sql`
16. `20261111111960_lot_l_stunden_wa_bleibt_dem_ln_manager.sql`
17. `20261111111970_lot_l_antraege_daten_nur_mit_ansicht.sql`
18. `20261111208000_chat_faeden_nebendaten_verschieben.sql`
19. `20261111304000_rev_verlauf_h1_lohnsatz_maske_helfer.sql`
20. `20261111304100_rev_verlauf_h2_korrektur_medizin.sql`
21. `20261111304200_rev_verlauf_h5_direkt_lesen.sql`
22. `20261111304300_rev_verlauf_seite_maske.sql`
23. `20261111421700_s_chantier_zeilen_setzen_wiederholung_schon.sql`
24. `20261111421800_s_chantier_sakra_schreiben_fest_schalter.sql`
25. `20261111421900_s_chantier_offene_pflicht_zaehlen_ohne_liste.sql`
26. `20261111421930_s_chantier_ln_erfassen_einmal.sql`
27. `20261111421950_s_chantier_fk_indizes_ln.sql`
28. `20261111421970_s_chantier_datei_segmente.sql`
29. `20261111421980_s_chantier_datei_richter_vorfilter_greffe.sql`
30. `20261111423210_s_komm_chat_tabellen_schutz.sql`
31. `20261111423400_s_chantier_nachrichten_teilnahme_einmal_je_abfrage.sql`
32. `20261111423410_s_chantier_komm_lesen_seite.sql`
33. `20261111423420_s_chantier_dispo_senden_grenze_reagieren_an.sql`
34. `20261111424000_m2_droits_konto_gueltig.sql`
35. `20261111424010_m2_droits_konto_sperre_erst_bei_ein.sql`
36. `20261111426000_s_rt_app_state_stempel_server.sql`
37. `20261111426200_s_rt_stempel_sonde_angleichen.sql`
38. `20261111424100_m2_droits_konto_vor_anfrage.sql`

### 11.27 Tête FIGÉE @b8eca9a895 : reprouve
- Les migrations sont identiques à bf9fc2d869 (aucune différence sous `supabase/migrations` ni dans `manifest-produktion`, 789). Chaque fichier est identique à `npL38`.
- Preuve PGlite de la liste, dans son ordre, sur les 789 : **38/38 posées, 38/38 rejouées identiques, 0 erreur.**
- La liste définitive, avec l'interrupteur de chaque migration et les groupes, est dans `LISTE-POSE-32b.txt` (chemins complets).

### 11.28 424100 : faute en staging et correctif 20261111424110
- **Faute** (A, staging) : `pgrst.db_pre_request` s'exécute à CHAQUE requête REST, sous le rôle de la requête, anon compris. Or 424100 retire l'exécution à anon : toute requête anonyme reçoit 401/42501 sur `konto_vor_anfrage`. A a fait le retour arrière en staging (reset). En prod, 424100 n'est **pas posée** et reste en ausstehend. **En staging, elle est inscrite dans `schema_migrations` mais son effet est retiré** (aucun `pgrst.db_pre_request`) : la fonction existe, personne ne l'appelle.
- **Ma faute de relecture** : j'avais classé 424100 « non prouvable en PGlite, pas de rôle authenticator » et je n'ai vérifié que la lecture de `rolconfig`. Je n'ai pas vu que la porte est appelée sous le rôle anon. La leçon : une porte pre-request se prouve sous **chaque** rôle de requête.
- **Correctif, migration NEUVE** `supabase/migrations/20261111424110_m2_droits_konto_vor_anfrage_anon.sql` (424100 n'est pas réécrite) :
  1. même corps que 424100, avec en tête `auth.uid() is null → return` (porte AUS ou EIN) ;
  2. `grant execute … to anon` (plus authenticated et service_role) ;
  3. repose `pgrst.db_pre_request`. Les autres réglages du rôle restent. Aucun DELETE, aucun droit retiré.
- **Preuve sur un VRAI Postgres 16** (pas PGlite), avec les 789 de prod + la pose 1 (37) + 424100 + 424110, jouées par psql.
  - Le banc PG16 seul remplace `set expression` (PG 17) dans 20261105090100 par drop/add de la colonne générée. Ce n'est pas lié au test.
  - Requêtes jouées comme PostgREST v12 : connexion `authenticator`, transaction, `set_config('role')`, `request.jwt.claims`, `request.method`, `request.path`, puis l'appel de la fonction lue dans `pg_db_role_setting` (comme PostgREST), puis la requête. Scripts et sorties dans `docs/a-mig-preuve-424110/`.
  - **S0, prod sans pre-request** : anon reçoit 42501 sur la **table** ; actif et inactif lisent.
  - **S1, après 424100** : anon reçoit « permission denied for **function** konto_vor_anfrage » ; c'est **la faute du staging, reproduite**.
  - **S2, après 424110** : **identique à S0** (aux espaces près) ; le rejeu de 424110 est identique.
  - **S3, porte e42_40 EIN** : anon donne comme S0 ; l'actif lit ; l'inactif lit `GET /profiles` mais reçoit « Dieses Konto ist deaktiviert. » (42501) sur `/schichten`.
  - **S4, porte remise AUS** : identique à S2. service_role lit.
- **Limite** : le binaire PostgREST n'a pas pu être lancé ici, car le téléchargement de code externe est refusé dans cette session. La séquence PostgREST est émulée fidèlement, mais **la preuve par un vrai PostgREST reste à faire en staging par A** : `curl` anon et authentifié, puis `notify pgrst`.
- **Pose (train 33)** : en prod, **424100 + 424110 dans la MÊME pose** (transaction), sinon la fenêtre entre les deux refuse toute requête anonyme. En staging, 424110 seule. Manifeste : entrée `"20261111424110": ["koerper:konto_vor_anfrage()"]` à côté de celle de 424100.

### 11.29 hotfix-0611-rpc-woche ④ (rouge en prod) : cause et migration 20261111430000
- **Cause (mesurée)** : ce n'est pas une régression. La règle ② de 20261106150600 (reprise par 20261107138000) excepte « un jour déjà passé à Berlin » (`v_montag + v_d < v_heute → 'ok'`). Elle ne distingue pas un jour ENVOYÉ puis re-daté d'un jour AJOUTÉ après l'envoi, que l'homme n'a jamais vu.
  - Fixture KW46 : le mardi 10.11, ajouté après l'envoi, donne `nach_versand` jusqu'au 10.11, puis `ok` dès le 11.11.
  - Le banc ④, écrit le 06.11 sur la date réelle, est rouge depuis le 11.11. Le client fait de même (parité ① verte au 12.11).
  - L'ordre du propriétaire du 06.11 dit pourtant : « bestätigen des Schichten DU PASSÉ … ne doit pas être le cas ».
- **Migration NEUVE** `supabase/migrations/20261111430000_schicht_nach_versand_auch_vergangen.sql`, derrière `read_from["schicht:nach_versand_streng"] = "an"` (AUS par défaut) :
  - `schicht_antwort_richter` (schicht_bestaetigen, trg_05) et `schicht_bestaetigbar_fuer_ma` (woche_bestaetigen) sont recréées à l'identique, plus une condition : à AN, une case qui n'est `ok` QUE par l'exception du jour passé (juge rejoué avec p_heute = 1900-01-01, seule branche qui lit p_heute) est refusée en 42501.
  - Refus et pendeln : inchangés. Grants : service_role seul. Aucun DELETE.
  - **Limite à AN** : un jour envoyé puis re-daté SANS copie (régime d'avant le 07.11) n'est plus confirmable une fois passé. Passer à AN est une décision du propriétaire, et le client doit suivre (FAUTE au client).
- **Banc neuf** `src/__tests__/a-mig-1111/schicht-nach-versand-streng-pglite.test.js` : **7/7**, indépendant du jour joué. Il couvre AUS = avant ; AN pour l'appel direct, woche_bestaetigen et l'UPDATE direct (trg_05) ; le refus et pendeln inchangés ; le rejeu ×2 ; les grants.
- **Banc ④ à faire suivre** : son cas « mardi refusé » allume l'interrupteur (le refus en tout temps ne vit qu'à AN). **Manifeste** : `ausstehend["20261111430000"]`, 4 lignes. Tout est dans `PATCH-a-mig-430000-bancs.patch`. Sur la prod 31q (ce9a01c266) + ce fichier : hotfix-0611, hotfix-plansenden, a-mig-1111, w4, m02 et wache1 sont verts (**64/64**, m02 compris avec l'entrée).
- **Appel réel** : vrai Postgres 16 (prod + pose 1 + 424100/424110), `POST /rpc/schicht_bestaetigen` joué en séquence PostgREST (pre-request compris) avec le JWT du MA. Sorties : `docs/a-mig-preuve-430000/rpc430.out`.
  - T0 (sans 430000) : mardi **accepté** ; c'est la faute.
  - T1 (430000, AUS) : identique.
  - T2 (AN) : mardi **42501** « nach dem Versand hinzugefügt », lundi accepté.
  - T3 (rejeu) : identique à T2.
  - anon : « permission denied for function » partout, comme avant.
  - Le vrai binaire PostgREST n'a pas pu tourner ici (téléchargement refusé) : **curl en staging par A**.

## §11.30 (11.11 ~19:15Z) — pose prod du 33 : fichier unique 424100+424110, compte de la limite 430000, liste du 33
- **Comment migration-anwenden pose** : un fichier par appel, texte entier en UNE requête (API database/query), puis inscription de la version tirée du NOM (^\d{14}_[a-z0-9_]+\.sql$). Il n'enchaîne pas deux fichiers. Deux appels = deux transactions = la fenêtre anon de 424100 (refusé).
- **Tranché** (§5, par analogie avec les groupes 111950+111960 du 32b, mais ici un seul fichier) : `supabase/pose-33/20261111424110_pose33_424100_et_424110.sql` = begin ; 424100 ; 424110 ; insert des 2 versions (même forme que l'outil, on conflict do nothing) ; commit. Le nom commence par 424110 pour que l'outil relise sa ligne et rende rc=0. Aucune garde ne lit supabase/pose-33/. Les migrations posées ne sont pas réécrites.
- **Preuve PG16 local** (base k = prod 789 + POSE 1 du 32b, sans 424100) :
  - corps identiques octet pour octet aux fichiers (424100 : même sha sur les 73 branches qui la portent) ;
  - faute injectée avant le commit : rc=3, aucune fonction, aucun réglage, aucune ligne au registre ;
  - pose réelle : rc=0 ; proacl anon=X ; pre_request posé ; 2 lignes au registre ;
  - un écouteur LISTEN pgrst reçoit UN seul « reload config », après le commit (`K-notify-au-commit.txt`) ;
  - matrice : porte AUS = S0 (K0), porte EIN = S3 (K1) ;
  - puis 430000 : rc=0, matrice inchangée, schicht_bestaetigen à AUS = T1.
- **Compte de la limite** : `docs/a-mig-preuve-430000/compte-limite-430000.sql`, un SELECT qui n'appelle que des fonctions STABLE ; joué sous default_transaction_read_only=on. Total et par semaine, avec un régime « sans_copie » (borne haute de la limite) ou « sous copie » (approché par le nom). Fixture KW46 : 1, le mardi, sans copie. Il marche aussi avant la pose de 430000.
- Liste : `LISTE-POSE-33.txt`.

## §11.31 (11.11 ~19:45Z) — relecture pour le 33 des 18 migrations vivantes absentes du manifeste prod (demande d'A)
- **Base** : PG16 local, base k = prod 789 + POSE 1 du 32b + pose combinée 424100/424110 + 430000. Les 18 fichiers sont posés dans l'ordre des numéros. Après chaque pose : un relevé du catalogue (fonctions et grants, policies, tables et ACL, déclencheurs, role_permissions, app_config, lesematrix, classes) et un rejeu. Tout est dans `docs/a-mig-preuve-33/`.
- **DELETE** : aucun à la pose. Les `delete` se trouvent seulement dans des corps de fonctions (303000 : corps existant ; 4219x0 : tables dérivées).
- **Bancs** (arbre 32b + 424110 + 430000 + candidates, sans 109000/420400/421500) :
  - 80/81 verts, plus lot-g 13/13 ;
  - rouge : wache1, à cause de lot_d.

| Migration | Verdict | Droit retiré ? | Interrupteur | Constat |
|---|---|---|---|---|
| 104000, 104100, 104200 lot_d | **ROUGE** | non (tables neuves réservées à service_role ; la porte est INVOKER ; à AUS elle rend exactement kv_zeilen_setzen) | feld_merge.<domaene> AUS | wache1 : `kv_feld_merge_regeln/_hinweise` sans classe. La ligne doit aller DANS 104000 (non posée). Bancs lot-d verts |
| 107000 + 107100 lot_g | **VERT** | non (DEFINER, mais exige app_state_schreibbar de la clé) | nummern_server AUS | prendre la version de **a/lot-g-offline-nummern-1111** (e2161cf148, avec les 3 classes). **a/lot-c-sid-1111 porte une copie ANCIENNE sans classes** |
| 303000 | **VERT** | non | aucun (seul le texte d'une erreur change) | diff du corps = le message seul |
| 307000 | **VERT** | non à AUS | material_stueck_ganz AUS | diff = une garde ajoutée |
| 420900 | **VERT** | non à AUS ; ne change aucun calcul de paie (refus seulement) | lohn:freigabe_monat_garde AUS | +1 déclencheur sur app_state, +1 sonde |
| 421910, 421920, 421940, 421960 | **ROUGE, définitif** | **OUI : la fuite revient** | — | 421970 (posée) « remplace les 421910/421920/421940/421960 jamais posées ». Posées après elle, leur effet net est : `authenticated` récupère l'exécution de `app_state_datei_kommt_vor` et `_kommt_vor_wert` (l'oracle fermé au 32b) ; d'anciens corps reviennent pour `app_state_datei_gesundheit` / `_urteil` (les lignes de lot L 111900/111940 et la greffe 421980 se perdent), `app_state_ma_datei` et `app_state_ma_lese_datei`. **À retirer des branches** |
| 422000, 422200 | **ROUGE** | — | — | refusent la pose (109100 posée) ; remplacées par 422400 |
| 422100 | **VERT** (rejeu refusé sans rien changer) | non à AUS (spec rendue sans la clé) | kraftstoff_geld_einsatzleitung_maske AUS | banc s-flotte-03 vert |
| 422300 | **VERT** | non | AUS (la fonction rend null) | diff = ajout seul ; banc 10 vert |
| 422400 | **VERT** | réduit seulement à EIN | geld_sicht.material (lot J) AUS | greffe sur 109100 ; banc 08 vert. À EIN, le droit `material.miete_geld` vient de 109000, REFUSÉE : seuls les profils `schreiben.material` verraient |
| 426100 | **VERT technique** | non (config.write = RLS app_config_schreiben, ou service_role) | — (rien ne l'appelle) | sortie du 32 par le chef : A décide |

## §11.32 (11.11 ~19:55Z) — faute d'ordre au 32b : 423210 posée après 423220 ; correctif 423230 ; recherche des autres cas
- **423230** (`20261111423230_s_komm_ungelesen_paritaet_wieder.sql`) = un en-tête, puis le bloc fonction + revoke/grant + comment de 423220, à l'octet (le diff est vide). md5(pg_get_functiondef) sur PG16 :
  - base prod + 32b : b0215c6e ;
  - après 423220 : a8883d88 ;
  - après 423210 : b0215c6e (la faute reproduite) ;
  - après 423230 : a8883d88 ;
  - rejeu : a8883d88.
  ACL et commentaire sont identiques à chaque étape. La base « prod sans POSE 1 » (k0) donne aussi a8883d88. Preuve : `docs/a-mig-preuve-423230/md5.txt`.
- **Recherche des autres cas.** Pour chaque migration de la liste du 32b, du 33 et des candidates VERTES, je cherche une migration de prod de numéro PLUS GRAND qui crée la même fonction, policy, trigger ou vue, ou qui touche ses grants. Puis je compare l'objet entre k0 (prod 789) et k (prod + POSE 1) :
  - 423210 → chat_ungelesen_tabellen : **la faute**, corrigée par 423230 ;
  - 111000 → `sakra_kanal_hat_empfaenger` : md5 identique en k0 et k (même corps, mêmes grants) ;
  - 111000 → policy `sakra_kanal_nachrichten_select` : texte DIFFÉRENT, mais même lecture tant que `rls_namensfang_fest` n'est pas EIN. Avec sakra:empfaenger_nur AUS, tout Mitarbeiter lit, comme 421000 AUS ; avec AN, il lit ce qui lui est destiné ou les messages sans destinataire, comme 421000 AN (c'est déjà le §11.22). Remarque : dans sa dernière branche, 111000 écrit `e.nachricht_id = id`, ce qui se lit `e.id` ; l'effet est le même (cette branche vaut « tout Mitarbeiter »), mais c'est à signaler au lot L ;
  - 111910 → dokumente_ablauf_pruefen : md5 identique (= 301000).
  Aucun autre cas.

## §11.33 (11.11 ~20:30Z) — 428400, 428500, 428510 pour le 33 (demande du chef)
- **Sources** :
  - 428400 : m2 @93c17e1d0a ;
  - 428500 et 428510 : m2/zero-ein-fix-antraege-1111 @2068321b35.
  Base de preuve : PG16 k = prod + POSE 1 du 32b + pose combinée + 430000. Les trois fichiers sont posés, puis rejoués : rc=0 à chaque fois, rejeu identique. Diffs dans `docs/a-mig-preuve-33/428x/`.
- **428400 : OUI.** Même prosrc (md5 85034523…), mêmes grants (service_role). Seule la clause `search_path` disparaît, ce qui rend la fonction inlinable. Elle n'est ni DEFINER ni appelable par un client, et son corps n'appelle que pg_catalog. Rien n'est retiré. Bancs lot-f eigen-viele-eintraege et s2 : 50/50.
- **428500 : OUI.** Elle ajoute UNE ligne (`or app_state_lese_recht('schreiben.zeitbefund')`) dans la branche qui ne vaut qu'à antraege_daten_nur_ansicht = EIN. À AUS, rien ne change. Elle élargit seulement à EIN, pour rendre au LN-Management ce qu'il lit à AUS. Rien n'est retiré.
- **428510 : OUI.** Elle ajoute une fonction neuve `app_state_spec_pfade`. À AUS, elle rend `coalesce(r -> 'pfade','[]')`, l'expression d'avant. Les deux juges changent d'UNE ligne chacun (la substitution), avec les mêmes attributs et les mêmes grants. À EIN, `deletedAt` s'ajoute à la liste courte : un horodatage d'archivage, sans motif, sans montant.
  Bancs zero-preuve-ein et l15 : 44/44.
- Aucun DELETE, aucune policy, aucun role_permissions. La reprouve de LISTE-POSE-33 attend le candidat figé de M2 : @8a5fd65c38 n'est pas encore sur origin.

## §11.34 (11.11 ~20:35Z) — 428600 pour le 33 : OUI
- Source : m2/zero-ein-fix-stunden-1111 @896909da4b. Preuve PG16 sur p33 = prod 32e reconstruite + les 13 lignes de la liste préparatoire : pose rc=0 ; au rejeu, les deux greffes sont sautées (NOTICE), et le catalogue reste identique.
- Effet mesuré :
  - une fonction neuve `app_state_stunden_fiche_eigen`, SECURITY DEFINER, EXECUTE pour service_role seul ;
  - une ligne ajoutée dans `app_state_schreibbar` ;
  - une ligne modifiée dans `app_state_ma_eigene_garde` ;
  - attributs et grants inchangés. Diffs dans `docs/a-mig-preuve-33/428600/`.
- À AUS : `fiche_eigen` est faux dès sa 2e ligne, donc les deux portes suivent leur chemin d'avant. Coût : à AUS, un appel court de plus par écriture d'app_state hors session MA.
- À EIN : le Disponent qui a sa propre fiche récupère l'écriture de ses heures, jugée entrée par entrée comme celle d'un MA. Par rapport à EIN, cela élargit seulement ; ça reste plus strict qu'AUS. Rien n'est retiré à AUS.
- Bancs de la branche : ma-welt-dispo-konto, l14, l14b, l9-l15 → 141/141.
- Garde d'ordre : aucune migration de la liste du 33 ne redéfinit `app_state_schreibbar` ni `app_state_ma_eigene_garde` (sinon la greffe serait effacée sans bruit). À vérifier pour 428700.

## §11.35 (11.11 ~20:50Z) — 428700 (P004-02) pour le 33 : OUI
- Source : m2/zero-p004-02-1111 @eb86ea2a41. Base PG16 : prod 32e reconstruite + liste du 33 + 428600 (la prod 32f/32g n'a pas de migration). Pose rc=0, rejeu identique.
- Effet mesuré : UNE fonction neuve, `material_uebergabe_beantworten`, SECURITY DEFINER, EXECUTE pour authenticated (revoke public/anon). Rien d'autre : ni table, ni déclencheur, ni policy, ni role_permissions, ni donnée.
- L'interrupteur `material:uebergabe_tuer` n'est lu que par le CLIENT : la porte est appelable dès la pose. Ce n'est PAS un élargissement :
  - elle exige `app_state_schreibbar('state:material')` (la même règle que la RLS `app_state_aendern`), ou une session MA ;
  - une session MA passe DÉJÀ la RLS d'écriture de state:material aujourd'hui (mesuré PG16 : `app_state_schreibbar('state:material')` = true pour un compte MA) ;
  - la porte est plus étroite que l'écriture du blob : une seule remise, la sienne pour un MA, encore ouverte ; une liste blanche de champs, des bornes de quantité, au plus 2 mouvements ;
  - son UPDATE passe par les déclencheurs d'app_state (trg_15…), comme avant.
- Bancs de la branche (p004-02 pglite + client) : 22/22.
- Garde d'ordre : fonction neuve ; aucune migration de la liste du 33 ne la touche, et elle ne redéfinit rien.

## §11.36 (11.11 ~20:55Z) — 428600 sort du 33 (verdict d'A) ; base 32h
- A : « un interrupteur ne se rallume jamais par migration », et la preuve (a) des chemins client des rôles touchés manque. Je retire 428600 de LISTE-POSE-33. Mon OUI du §11.34 ne portait que sur la migration (AUS sans effet), pas sur les chemins client : je n'avais pas cette preuve (a).
- 428700 ne dépend pas de 428600 : posée sur p33 SANS 428600, rc=0, rejeu identique.
- La prod 32h @9a67ffc849 ne change rien sous supabase/ par rapport à 32e : la base de preuve tient.

## §11.37 (11.11 ~21:40Z) — 428900 (P059-1) et 428800 (gf-c-12) : relecture pour le 33
- **Origine de 428800** : branche `m2/zero-gf-c-12-recht-1111` @41516b9583 (22:04+01). Fichier `20261111428800_m2_baustellen_adresse_nur_recht.sql`, auteur M2.chef-serveur-2.
- **Ce que retire chacune** (lecture du texte et mesure) :
  - **428900 ne RETIRE aucun droit.** Elle AJOUTE, derrière `stammdaten.loehne_entfernen_lohn` (AUS), le droit pour un profil `lohn.write` (lohn) d'ENLEVER la clé `loehne` entière du blob app:stammdaten. Ajouter ou changer `loehne` reste refusé. « lohn retire loehne » veut dire « lohn enlève la clé », pas « on retire un droit à lohn ».
  - **428800 RETIRE un droit**, derrière `stammdaten.adresse_nur_recht` (AUS) : à EIN, la feldgruppe `baustellen_adresse` n'ouvre plus que par `baustellen.adresse_bearbeiten`, et « ganz » se ferme pour qui n'a pas ce droit. C'est permis derrière AUS (§5).
- **Preuve PG16** (base p37 = prod 32e reconstruite + liste du 33 + 428700, sans 428600) : 428800 puis 428900 posées rc=0, rejeu identique.
  - Effet : +4 fonctions de garde (interrupteur, juge) ; 3 corps greffés (`app_state_feld_halt` 2 motifs, `app_state_feldprojektion_garde` 1, `app_state_ma_r32_feld` 1) ; attributs et grants inchangés.
  - Aucune table, policy, donnée, ni role_permissions.
  - Diffs : `docs/a-mig-preuve-33/4288-4289/`.
- À AUS, chaque greffe passe par une condition fausse : les corps rendent le chemin d'avant.
- **Bancs** :
  - 428900 (zero-p059-1, y compris les deux ordres avec 428800) : 43/43 ;
  - 428800 (zero-gf-c-12 + w4-reihenfolge de sa branche) : 15/15.
- **Garde d'ordre** :
  - aucune migration de la liste du 33 ne redéfinit ces trois fonctions ;
  - 428800 et 428900 ne greffent pas le même corps, et les deux ordres donnent les mêmes corps (banc) ;
  - les greffes sont faites par motif (`pg_get_functiondef`) : une migration future qui recopierait ces corps depuis un texte ancien les effacerait sans bruit.
- **Verdicts** :
  - 428900 : **OUI**, derrière AUS. Elle ne change aucun calcul à AUS. Condition avant EIN (décision d'A) : à EIN, lohn peut supprimer du blob les Stundenlöhne `loehne`. Il faut donc d'abord prouver qu'aucune lecture de paie ne dépend encore de `app:stammdaten.loehne`, c'est-à-dire que chaque taux du blob existe aussi dans state:lohnsaetze. Le client lit encore `sd.loehne` (App.jsx, fusionné par stammdatenTabellen.js) ;
  - 428800 : **OUI**, derrière AUS (retrait de droit avec interrupteur). Avant EIN : l'accord d'A sur le retrait, avec la liste des profils qui perdent l'adresse.

## §11.38 (11.11 ~21:55Z) — 303000 sort de LISTE-POSE-33 ; correction de mon VERT du §11.31
- Prod 32i @c15b37dde7 : le fichier `20261111303000_rechte_setzen_rollenname.sql` n'est PAS dans l'arbre, ni au manifeste (829). Pour le registre, je n'ai pas d'accès : A le lit (`select version from supabase_migrations.schema_migrations where version = '20261111303000'`, attendu : 0 ligne).
- Cause : le train 32 a sorti rev-rechte (662479e7c7, 13:35+01) parce que la garde `rollen-inventar-wache` ① est ROUGE sur le corps même de 303000 (`rechte_setzen` nomme les rôles, l.55-56).
- Mon VERT du §11.31 (« seul le texte d'une erreur change ») était juste sur les droits, mais j'avais manqué ce rouge : je n'avais pas joué cette garde.
- Tranché (§5, par analogie avec 426100 « revient avec son appelant ») : 303000 SORT de LISTE-POSE-33. Ni pose, ni manifeste. Elle revient avec son wagon, corrigé, et devra passer `rollen-inventar-wache`.

## §11.39 (12.11 ~00:00Z) — REPROUVE FINALE du 33 sur la tête figée m2/train33-candidat-2-1111 @9da32eaea6 : OUI
- Depuis la 32p, la tête ajoute 17 migrations et le fichier pose-33 ; le manifeste et les écarts changent aussi. Correspondance avec LISTE-POSE-33 :
  - 15 lignes, toutes présentes et identiques OCTET POUR OCTET aux fichiers relus : 107000, 107100, 307000, 420900, 422100, 422300, 422400, pose-33 (424100+424110), 428400, 428500, 428510, 428700, 428800, 428900, 430000 ;
  - 424110 (fichier seul) = a/mig-1111. 424100 et 424110 se posent SEULEMENT par le fichier pose-33 ;
  - 428000 et 430100 : même sha que a/hotfix-team-glocke (266ed00b, 9ccea3bf). Ajoutées au manifeste prod (829 → 831), sans pose (déjà inscrites, A 20:48Z).
- Absentes de la tête : 303000, 428600, 421910/421920/421940/421960, 422000/422200, 426100, lot_d. Hors manifeste et hors liste : 030100, 109000, 420400, 421500 (exclues).
- PG16, base p32e (prod 32e = 32p côté supabase/) : les 15 lignes posées dans l'ordre, rc=0 partout. Rejeu identique ; seul le rejeu de 422100 est refusé par sa garde, sans rien changer. Détail : `docs/a-mig-preuve-33/final-9da32eaea6/`.

## §11.40 (12.11 ~00:25Z) — 429600 (L21) pour l'express 33a : OUI
- Source : m2/zero-l21-lohn-stammdaten-1111 @e62b14c19d, `20261111429600_l21_lohn_stammdaten_felder.sql`. Elle n'a pas d'interrupteur, ce qui est admis par §5 : elle n'ÉLARGIT que le droit d'écrire, sans rien retirer et sans changer un calcul à la pose. A l'a acceptée.
- Effet : un UPDATE d'UNE ligne de configuration, `app_state_feldprojektion` (app:stammdaten), qui donne `teile.<clé> = {"g":["stamm","lohn"]}` pour azkModus, azkAuszahlung, urlaubsentgelt, upRegelAb, vmaAussendienstEur, aussendienst et lohngruppeAbrechnung. `rest` vaut « stamm », donc l'union garde stamm.
- PG16, sur deux bases : (1) la prod 32q (= p32e côté supabase/) ; (2) la tête du 33 = p32e + les 15 lignes de LISTE-POSE-33 (FIGÉ 9da32eaea6). Sur les deux :
  - pose rc=0 ;
  - md5 de la forme : 784d15e7 → 82f36450 ; le rejeu donne 82f36450 (identique) ;
  - le ROLLBACK de l'en-tête rend 784d15e7, la forme d'origine à l'octet ;
  - catalogue (fonctions, policies, tables, ACL, déclencheurs, role_permissions, app_config, lesematrix) : 0 écart.
- Ni fonction, ni table, ni droit neuf ; aucune donnée métier touchée.
- Banc l21-lohn-stammdaten-still (branche) : 5/5.
- Garde d'ordre : aucune migration de LISTE-POSE-33 n'écrit `app_state_feldprojektion`. 428800 et 428900 greffent des fonctions qui LISENT la forme : avec ou sans elles, le résultat est le même (prouvé sur les deux bases).
- Ligne de pose 33a : `supabase/migrations/20261111429600_l21_lohn_stammdaten_felder.sql | m2/zero-l21-lohn-stammdaten-1111 @e62b14c19d | aucun interrupteur (élargissement seul, OUI d'A) — APRÈS la pose du 33`.

## §11.41 (12.11 ~01:30Z) — 429310 (A7 Material) pour l'express 33a : NON (condition d'A non tenue)
- Source : m2/zero-material-ma-1111 @46b9edac93. La condition d'A est que 429310 tienne SANS 429300 ni 429320.
- Elle ne tient pas. 429310 vérifie que la forme « schalter » existe dans `app_state_ma_pruefen` (marque « 20261111429300 C1 »). Sinon elle LÈVE P0001 et ne pose rien.
- Mesuré sur PG16 :
  - base prod 32q : rc=3, « la forme « schalter » (20261111429300) manque » ;
  - base tête du 33 (15 lignes) + 429600 : même refus, rc=3 ;
  - rien n'est écrit (la transaction est annulée).
- La forme « schalter » vient de 429300 ① : c'est une greffe dans `app_state_ma_pruefen`. Or 429300 pose aussi ② (mitnahme_menge), ③ (la règle bewegungen sous interrupteur) et ④ (une greffe dans 428700).
- Pour qu'A7 entre en 33a, il faut une migration NEUVE qui ne porte que ①, la forme « schalter », inerte sans règle qui la nomme. Elle doit être relue et prouvée, et 429300 devra alors la sauter. Sinon, A7 attend le 34 avec 429300.
- Aucun changement à LISTE-POSE-33.

### §11.42 (12.11) — zurueck-auf-27-10 ③ et A7 express
- ③ sur le candidat 78b54ab96f : le Rückweg laisse la part de 20261111422100 sur state:fuelreq (règle t24, fuelreq sans « ma »). Le rouge vient du banc. Acte de registre @ab88e7b10f : fuelreq entre dans NACH_STICHTAG_ENGER, avec un contrôle exact contre le Stichtag. Résultat : 10/10.
- A7 @f2599a7644 : OUI. Preuve dans docs/a-mig-preuve-33/a7-f2599a7644/ ; lignes 33a dans LISTE-POSE-33.txt ; commit @0be78b0380.

## POINT D'ARRÊT (11.11 ~14:45Z) — A.mig : 32a en prod (3ec56f5625). 32b : bancs §11.12 (+ s1, d9, w4, h2), mig32-pret §11.14, lot L §11.15–11.16, rev-verlauf §11.17 VERT ; tête 32b fa40cbbe34 prouvée (§11.18), patch de bancs 32b refait (10 fichiers)
- §11 : 80 fichiers de 19 têtes prouvés sur l'assemblage 32 @3c7ed2fda1 (aucune migration fondue encore). Verdicts 11.4 ; collisions de contenu 11.3 (4 à trancher : lot J/s-flotte, 111100/423210, 421910/lot L, 111000/421000) ; manifeste : annexe D (m02 vert avec elle).
- Reste : relire l'assemblage toutes les ~15 min et rejouer la preuve sur ce qu'A.t32 fond réellement (blobs, ordre) ; suivre les corrections (104000 classe wache1, 421910, 111000, 423210, s-flotte).
- Aucun sous-agent, aucune base lue, rien posé ; aucun fichier de `supabase/migrations` modifié dans git.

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

## ANNEXE D — entrées « ausstehend » manquantes au train 32 (400100, 400300, s-paie, s-chantier, s-flotte 422100/422300, s-komm, s-droits, s-index, s-realtime), générées depuis la preuve §11 ; avec elles `w2/m02-manifest` est VERT sur 3c7ed2fda1 + 78 fichiers (mesuré)
```json
{
 "20261111400100": [
  "funktion:server_heute()",
  "koerper:app_state_ma_nahe_sicht(p_praefix text)",
  "koerper:app_state_ma_nahe_wochen(p_praefix text)",
  "koerper:d5_schreib_zeile_gleich(p_key text, p_teil text, p_id text, p_neu text)",
  "koerper:dokument_status_wert(p_ablauf date, p_warnung integer[])",
  "koerper:dokument_typ_gedeckt(p_ma uuid, p_typ uuid)",
  "koerper:kosten_zuordnung_verbuchung()",
  "koerper:kvs_verwaltung(p_alt text, p_neu text, p_version bigint, p_key text)",
  "koerper:kvs_verwaltung_paritaet()",
  "koerper:push_erreichbarkeit()",
  "koerper:rechnung_zuordnung_erloes()",
  "koerper:server_heute()",
  "koerper:team_schulung_zuweisen(p_id text, p_profil uuid, p_thema text, p_datum date, p_notiz text)",
  "koerper:uebernahme_verwaltung()"
 ],
 "20261111400300": [
  "funktion:app_state_praefix_schluessel(p_praefix text, p_limit integer)",
  "koerper:app_state_praefix_schluessel(p_praefix text, p_limit integer)"
 ],
 "20261111420000": [
  "koerper:app_state_ist_pruefung_garde()"
 ],
 "20261111420100": [
  "koerper:app_state_ma_einblenden(p_voll jsonb, p_sicht jsonb, p_neu jsonb)"
 ],
 "20261111420200": [
  "funktion:s_paie_spiegel_rest_offen()",
  "koerper:s_paie_spiegel_rest_offen()",
  "policy:ist_zeiten.s_paie_07_del",
  "policy:ist_zeiten.s_paie_07_ins",
  "policy:ist_zeiten.s_paie_07_upd",
  "policy:lohn_klaerungsfaelle.s_paie_07_del",
  "policy:lohn_klaerungsfaelle.s_paie_07_ins",
  "policy:lohn_klaerungsfaelle.s_paie_07_upd",
  "policy:zeitbefunde.s_paie_07_del",
  "policy:zeitbefunde.s_paie_07_ins",
  "policy:zeitbefunde.s_paie_07_upd"
 ],
 "20261111420300": [
  "koerper:app_state_eigen_mischen(p_spec jsonb, p_voll jsonb, p_neu jsonb, p_ids text[], p_name text)"
 ],
 "20261111420400": [
  "koerper:app_state_pfad_ohne(p_neu jsonb, p_alt jsonb, p_pfad text[], p_ids text[], p_regel jsonb)"
 ],
 "20261111420500": [
  "koerper:app_state_ma_tausch_garde()",
  "koerper:app_state_vorschuss_garde()"
 ],
 "20261111421100": [
  "funktion:kv_spiegel_lesbare_quellen(p_tafel regclass)",
  "koerper:kv_spiegel_lesbare_quellen(p_tafel regclass)",
  "policy:dateien_kv_bleibend.dateien_kv_bleibend_lesen",
  "policy:dateien_kv_eintraege.dateien_kv_eintraege_lesen",
  "policy:ln_kv_anfragen.ln_kv_anfragen_lesen",
  "policy:ln_kv_nachweise.ln_kv_nachweise_lesen",
  "policy:qm_kv_eintraege.qm_kv_eintraege_lesen",
  "policy:rechnung_kv_eintraege.rechnung_kv_eintraege_lesen",
  "policy:statistik_kv_eintraege.statistik_kv_eintraege_lesen",
  "policy:unterkunft_kv_eintraege.unterkunft_kv_eintraege_lesen"
 ],
 "20261111421200": [
  "koerper:app_state_feld_projizieren(p_spec jsonb, p_alt jsonb, p_neu jsonb, p_halt text[])"
 ],
 "20261111421300": [
  "funktion:chantier_spiegel_fest_an()",
  "koerper:chantier_spiegel_fest_an()",
  "policy:ausgangsdokumente.ausgangsdokumente_schreiben",
  "policy:baustellen_fotos.baustellen_fotos_schreiben",
  "policy:datei_bearbeitung.datei_bearbeitung_schreiben",
  "policy:dokument_archiv.dokument_archiv_schreiben",
  "policy:dokumentation_gliederung.dokumentation_gliederung_schreiben",
  "policy:dokumentationen.dokumentationen_schreiben",
  "policy:dokumente_versionen.dokumente_versionen_schreiben",
  "policy:dokumentkatalog.dokumentkatalog_schreiben",
  "policy:dokumentregister.dokumentregister_schreiben",
  "policy:dokumentregister_zeiger.dokumentregister_zeiger_schreiben",
  "policy:ln_postfach_abschluesse.ln_postfach_abschluesse_schreiben"
 ],
 "20261111421400": [
  "index:baustellen_fotos_baustelle_id_idx",
  "index:baustellen_fotos_datei_id_idx",
  "index:datei_bearbeitung_datei_id_idx",
  "index:dokument_archiv_datei_id_idx",
  "index:ln_dateien_datei_id_idx",
  "index:profilbilder_datei_id_idx"
 ],
 "20261111421500": [
  "funktion:chantier_spiegel_lesen_wie_kv_an()",
  "koerper:chantier_spiegel_lesen_wie_kv_an()",
  "policy:dokumentationen.dokumentationen_schreiben",
  "policy:dokumentationen.dokumentationen_schreiben_aendern",
  "policy:dokumentationen.dokumentationen_schreiben_einfuegen",
  "policy:dokumentationen.dokumentationen_schreiben_loeschen",
  "policy:dokumentationen.dokumentationen_select",
  "policy:unterkuenfte.unterkuenfte_select"
 ],
 "20261111421600": [
  "funktion:unterkunft_monat_garde()",
  "funktion:unterkunft_monat_garde_an()",
  "koerper:unterkunft_monat_garde()",
  "koerper:unterkunft_monat_garde_an()",
  "trigger:app_state.trg_17_unterkunft_monat_garde",
  "trigger:dokumente_wache_probe.probe_trg_17_unterkunft_monat_garde"
 ],
 "20261111421700": [
  "koerper:akten_zeilen_setzen(p_key text, p_aenderungen jsonb)",
  "koerper:dossiers_zeilen_setzen(p_key text, p_aenderungen jsonb)"
 ],
 "20261111421800": [
  "funktion:sakra_schreiben_fest_an()",
  "koerper:sakra_schreiben_fest_an()",
  "policy:sakra_kanal_lesungen.sakra_kanal_lesungen_eigene",
  "policy:sakra_kanal_nachrichten.sakra_kanal_nachrichten_insert"
 ],
 "20261111421900": [
  "koerper:dokumente_offene_pflicht_zaehlen()"
 ],
 "20261111421910": [
  "constraint:app_state_datei_vorkommen.app_state_datei_vorkommen_pkey",
  "constraint:app_state_datei_vorkommen.app_state_datei_vorkommen_quelle_fkey",
  "constraint:app_state_datei_vorkommen_stand.app_state_datei_vorkommen_stand_pkey",
  "funktion:app_state_datei_kommt_vor(p_quelle text, p_id text)",
  "funktion:app_state_datei_vorkommen_bauen(p_key text)",
  "funktion:app_state_datei_vorkommen_trg()",
  "index:app_state_datei_vorkommen_pkey",
  "index:app_state_datei_vorkommen_stand_pkey",
  "koerper:app_state_datei_kommt_vor(p_quelle text, p_id text)",
  "koerper:app_state_datei_urteil(p_key text)",
  "koerper:app_state_datei_vorkommen_bauen(p_key text)",
  "koerper:app_state_datei_vorkommen_trg()",
  "recht:app_state_datei_vorkommen anon",
  "recht:app_state_datei_vorkommen authenticated",
  "recht:app_state_datei_vorkommen service_role",
  "recht:app_state_datei_vorkommen_stand anon",
  "recht:app_state_datei_vorkommen_stand authenticated",
  "recht:app_state_datei_vorkommen_stand service_role",
  "spalte:app_state_datei_vorkommen.quelle",
  "spalte:app_state_datei_vorkommen.segment",
  "spalte:app_state_datei_vorkommen_stand.am",
  "spalte:app_state_datei_vorkommen_stand.laenge",
  "spalte:app_state_datei_vorkommen_stand.quelle",
  "spalte:app_state_datei_vorkommen_stand.version",
  "tabelle:app_state_datei_vorkommen",
  "tabelle:app_state_datei_vorkommen_stand",
  "trigger:app_state.trg_99_app_state_datei_vorkommen"
 ],
 "20261111422100": [
  "funktion:kraftstoff_geld_einsatzleitung_maske_an()",
  "koerper:app_state_eigen_spec_von(p_gk text)",
  "koerper:kraftstoff_geld_einsatzleitung_maske_an()"
 ],
 "20261111422300": [
  "funktion:kraftstoff_anfrage_server_zeit(p_key text, p_wert text)",
  "koerper:kraftstoff_anfrage_server_zeit(p_key text, p_wert text)",
  "koerper:tankbeleg_doppel_pruefen()"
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
  "funktion:post_empfaenger_aenderung_schutz()",
  "funktion:teilnehmer_aenderung_schutz()",
  "koerper:post_empfaenger_aenderung_schutz()",
  "koerper:teilnehmer_aenderung_schutz()",
  "trigger:interne_post_empfaenger.trg_05_post_empfaenger_aenderung_schutz",
  "trigger:konversation_teilnehmer.trg_05_teilnehmer_aenderung_schutz",
  "trigger:nachrichten.trg_05_nachricht_aenderung_schutz"
 ],
 "20261111423300": [
  "koerper:dispo_gruppe_seit_lesen(p_seit timestamp with time zone)"
 ],
 "20261111423400": [
  "funktion:nachrichten_teilnahme_ids()",
  "koerper:nachrichten_teilnahme_ids()",
  "policy:nachrichten.nachrichten_select"
 ],
 "20261111423410": [
  "funktion:dispo_gruppe_lesen_seite(p_vor timestamp with time zone, p_vor_id text, p_anzahl integer)",
  "funktion:team_alle_lesen_seite(p_vor timestamp with time zone, p_vor_id text, p_anzahl integer)",
  "funktion:team_anforderungen_lesen_seite(p_mit_zurueckgezogenen boolean, p_nach timestamp with time zone, p_nach_id text, p_anzahl integer)",
  "funktion:team_gruppe_lesen_seite(p_gruppe uuid, p_vor timestamp with time zone, p_vor_id text, p_anzahl integer)",
  "funktion:team_tausch_lesen_seite(p_vor timestamp with time zone, p_vor_id text, p_anzahl integer)",
  "index:team_tausch_erstellt",
  "koerper:dispo_gruppe_lesen_seite(p_vor timestamp with time zone, p_vor_id text, p_anzahl integer)",
  "koerper:team_alle_lesen_seite(p_vor timestamp with time zone, p_vor_id text, p_anzahl integer)",
  "koerper:team_anforderungen_lesen_seite(p_mit_zurueckgezogenen boolean, p_nach timestamp with time zone, p_nach_id text, p_anzahl integer)",
  "koerper:team_gruppe_lesen_seite(p_gruppe uuid, p_vor timestamp with time zone, p_vor_id text, p_anzahl integer)",
  "koerper:team_tausch_lesen_seite(p_vor timestamp with time zone, p_vor_id text, p_anzahl integer)"
 ],
 "20261111423420": [
  "funktion:dispo_gruppe_reagieren(p_id text, p_emoji text, p_an boolean)",
  "funktion:dispo_nachricht_grenze_an()",
  "funktion:dispo_nachricht_grenze_pruefen(p_msg jsonb)",
  "koerper:dispo_gruppe_reagieren(p_id text, p_emoji text, p_an boolean)",
  "koerper:dispo_nachricht_grenze_an()",
  "koerper:dispo_nachricht_grenze_pruefen(p_msg jsonb)",
  "koerper:dispo_nachricht_senden(p_msg jsonb)"
 ],
 "20261111424000": [
  "funktion:konto_gueltig()",
  "funktion:konto_gueltig_sperre_setzen(p_an boolean)",
  "koerper:konto_gueltig()",
  "koerper:konto_gueltig_sperre_setzen(p_an boolean)",
  "policy:anschlaege.konto_gueltig_sperre",
  "policy:anschlag_kv_eintraege.konto_gueltig_sperre",
  "policy:anschlag_lesungen.konto_gueltig_sperre",
  "policy:ansicht_rechte.konto_gueltig_sperre",
  "policy:ansprechpartner.konto_gueltig_sperre",
  "policy:antraege_kv_eintraege.konto_gueltig_sperre",
  "policy:anwesenheit_befunde.konto_gueltig_sperre",
  "policy:anwesenheit_selbstmeldungen.konto_gueltig_sperre",
  "policy:anzeige_standard.konto_gueltig_sperre",
  "policy:app_config.konto_gueltig_sperre",
  "policy:app_state.konto_gueltig_sperre",
  "policy:app_state_signal.konto_gueltig_sperre",
  "policy:barem_gewichte.konto_gueltig_sperre",
  "policy:bareme.konto_gueltig_sperre",
  "policy:baustellen.konto_gueltig_sperre",
  "policy:baustellen_fotos.konto_gueltig_sperre",
  "policy:baustellen_hinweise.konto_gueltig_sperre",
  "policy:baustellen_kv_hinweise.konto_gueltig_sperre",
  "policy:baustellen_loeschlaeufe.konto_gueltig_sperre",
  "policy:baustellen_loeschungen.konto_gueltig_sperre",
  "policy:bericht_anlagen.konto_gueltig_sperre",
  "policy:bericht_kennzahlen.konto_gueltig_sperre",
  "policy:berichte.konto_gueltig_sperre",
  "policy:bestaetigung_erinnerungen.konto_gueltig_sperre",
  "policy:bestaetigung_kv_eintraege.konto_gueltig_sperre",
  "policy:bestaetigung_kv_rueckmeldungen.konto_gueltig_sperre",
  "policy:buero_abschluss_verlauf.konto_gueltig_sperre",
  "policy:buero_konditionen.konto_gueltig_sperre",
  "policy:buero_monatsabschluss.konto_gueltig_sperre",
  "policy:buero_zeiten.konto_gueltig_sperre",
  "policy:chat_kv_nachrichten.konto_gueltig_sperre",
  "policy:checkin_korrekturen.konto_gueltig_sperre",
  "policy:checkins.konto_gueltig_sperre",
  "policy:datei_bearbeitung.konto_gueltig_sperre",
  "policy:dateien.konto_gueltig_sperre",
  "policy:dateien_kv_bleibend.konto_gueltig_sperre",
  "policy:dateien_kv_eintraege.konto_gueltig_sperre",
  "policy:datencenter_ansicht.konto_gueltig_sperre",
  "policy:datencenter_dokument_overlay.konto_gueltig_sperre",
  "policy:datencenter_zurueckstellungen.konto_gueltig_sperre",
  "policy:dispo_profile.konto_gueltig_sperre",
  "policy:distanz_matrix.konto_gueltig_sperre",
  "policy:divergenz_marken.konto_gueltig_sperre",
  "policy:dokument_archiv.konto_gueltig_sperre",
  "policy:dokument_typen.konto_gueltig_sperre",
  "policy:dokumentation_gliederung.konto_gueltig_sperre",
  "policy:dokumentation_schwellen.konto_gueltig_sperre",
  "policy:dokumentationen.konto_gueltig_sperre",
  "policy:dokumente_kopf_stand.konto_gueltig_sperre",
  "policy:dokumente_wache_probe.konto_gueltig_sperre",
  "policy:dossiers.konto_gueltig_sperre",
  "policy:durchfuehrung_befunde.konto_gueltig_sperre",
  "policy:durchfuehrung_kv_eintraege.konto_gueltig_sperre",
  "policy:einsatz_kontrollen.konto_gueltig_sperre",
  "policy:erinnerungen.konto_gueltig_sperre",
  "policy:event_log.konto_gueltig_sperre",
  "policy:event_log_2026_07.konto_gueltig_sperre",
  "policy:event_log_2026_08.konto_gueltig_sperre",
  "policy:event_log_2026_09.konto_gueltig_sperre",
  "policy:event_log_2026_10.konto_gueltig_sperre",
  "policy:event_log_2026_11.konto_gueltig_sperre",
  "policy:event_log_2026_12.konto_gueltig_sperre",
  "policy:event_log_2027_01.konto_gueltig_sperre",
  "policy:event_log_2027_02.konto_gueltig_sperre",
  "policy:event_log_2027_03.konto_gueltig_sperre",
  "policy:event_log_2027_04.konto_gueltig_sperre",
  "policy:event_log_2027_05.konto_gueltig_sperre",
  "policy:event_log_2027_06.konto_gueltig_sperre",
  "policy:event_log_default.konto_gueltig_sperre",
  "policy:eventlog_archiv_marken.konto_gueltig_sperre",
  "policy:fahrgemeinschaft_fahrt_mitfahrer.konto_gueltig_sperre",
  "policy:fahrgemeinschaft_fahrten.konto_gueltig_sperre",
  "policy:fahrgemeinschaft_kv_eintraege.konto_gueltig_sperre",
  "policy:fahrgemeinschaft_probleme.konto_gueltig_sperre",
  "policy:fahrgemeinschaft_regeln.konto_gueltig_sperre",
  "policy:fahrgemeinschaft_teilnehmer.konto_gueltig_sperre",
  "policy:fahrgemeinschaft_vorschlaege.konto_gueltig_sperre",
  "policy:fahrzeug_anfragen.konto_gueltig_sperre",
  "policy:fahrzeug_dokumente.konto_gueltig_sperre",
  "policy:fahrzeug_ereignisse.konto_gueltig_sperre",
  "policy:fahrzeug_kosten.konto_gueltig_sperre",
  "policy:fahrzeug_protokolle.konto_gueltig_sperre",
  "policy:fahrzeug_versicherungen.konto_gueltig_sperre",
  "policy:fahrzeug_zuordnungen.konto_gueltig_sperre",
  "policy:fahrzeuge.konto_gueltig_sperre",
  "policy:finanz_ausgaben.konto_gueltig_sperre",
  "policy:fuehrerscheine.konto_gueltig_sperre",
  "policy:fuhrpark_kv_eintraege.konto_gueltig_sperre",
  "policy:interne_post.konto_gueltig_sperre",
  "policy:interne_post_empfaenger.konto_gueltig_sperre",
  "policy:ist_zeiten.konto_gueltig_sperre",
  "policy:kanal_kv_eintraege.konto_gueltig_sperre",
  "policy:kaskade_kv_eintraege.konto_gueltig_sperre",
  "policy:kaskade_zweige.konto_gueltig_sperre",
  "policy:kaskaden.konto_gueltig_sperre",
  "policy:konversation_teilnehmer.konto_gueltig_sperre",
  "policy:konversationen.konto_gueltig_sperre",
  "policy:koordination_kv_eintraege.konto_gueltig_sperre",
  "policy:kosten_positionen.konto_gueltig_sperre",
  "policy:kostenmodell_saetze.konto_gueltig_sperre",
  "policy:kraftstoff_anfragen.konto_gueltig_sperre",
  "policy:kraftstoff_belegverluste.konto_gueltig_sperre",
  "policy:kraftstoff_kv_eintraege.konto_gueltig_sperre",
  "policy:kraftstoff_nachrichten.konto_gueltig_sperre",
  "policy:kraftstoff_rueckzahlungen.konto_gueltig_sperre",
  "policy:kraftstoff_tageskosten.konto_gueltig_sperre",
  "policy:kraftstoff_transaktionen.konto_gueltig_sperre",
  "policy:kraftstoff_umwege.konto_gueltig_sperre",
  "policy:kraftstoff_wochen.konto_gueltig_sperre",
  "policy:kunden_katalog_preise.konto_gueltig_sperre",
  "policy:kv_dateien_stand.konto_gueltig_sperre",
  "policy:leistungsnachweise.konto_gueltig_sperre",
  "policy:ln_ablehnungen.konto_gueltig_sperre",
  "policy:ln_ablehnungsgruende.konto_gueltig_sperre",
  "policy:ln_anfrage_empfaenger.konto_gueltig_sperre",
  "policy:ln_anfrage_mahnungen.konto_gueltig_sperre",
  "policy:ln_anfragen.konto_gueltig_sperre",
  "policy:ln_dateien.konto_gueltig_sperre",
  "policy:ln_klaerung_dateien.konto_gueltig_sperre",
  "policy:ln_klaerungen.konto_gueltig_sperre",
  "policy:ln_kv_anfragen.konto_gueltig_sperre",
  "policy:ln_kv_nachweise.konto_gueltig_sperre",
  "policy:ln_zeitraum_freigaben.konto_gueltig_sperre",
  "policy:lohn_abrechnungen.konto_gueltig_sperre",
  "policy:lohn_abrechnungsstand.konto_gueltig_sperre",
  "policy:lohn_exporte.konto_gueltig_sperre",
  "policy:lohn_feiertage.konto_gueltig_sperre",
  "policy:lohn_freigaben.konto_gueltig_sperre",
  "policy:lohn_funktionszusaetze.konto_gueltig_sperre",
  "policy:lohn_klaerungsfaelle.konto_gueltig_sperre",
  "policy:lohn_konfig.konto_gueltig_sperre",
  "policy:lohn_kv_eintraege.konto_gueltig_sperre",
  "policy:lohn_nachweis_azk.konto_gueltig_sperre",
  "policy:lohn_stundensaetze.konto_gueltig_sperre",
  "policy:lohn_vma_regeln.konto_gueltig_sperre",
  "policy:lohn_zuschlagsregeln.konto_gueltig_sperre",
  "policy:lohnkosten_kv_perioden.konto_gueltig_sperre",
  "policy:lohnsatz_kv_eintraege.konto_gueltig_sperre",
  "policy:ma_bewertung_ereignisse.konto_gueltig_sperre",
  "policy:ma_checkin_status.konto_gueltig_sperre",
  "policy:ma_dokumente.konto_gueltig_sperre",
  "policy:ma_funktionen.konto_gueltig_sperre",
  "policy:ma_konten.konto_gueltig_sperre",
  "policy:ma_konto_bewegungen.konto_gueltig_sperre",
  "policy:ma_kv_qualis.konto_gueltig_sperre",
  "policy:ma_nachweise.konto_gueltig_sperre",
  "policy:ma_nicht_stoeren.konto_gueltig_sperre",
  "policy:ma_verfuegbarkeit.konto_gueltig_sperre",
  "policy:material_bestand.konto_gueltig_sperre",
  "policy:material_bewegungen.konto_gueltig_sperre",
  "policy:material_inventar.konto_gueltig_sperre",
  "policy:material_journal.konto_gueltig_sperre",
  "policy:material_katalog.konto_gueltig_sperre",
  "policy:material_kv_eintraege.konto_gueltig_sperre",
  "policy:material_qr_kategorien.konto_gueltig_sperre",
  "policy:material_rueckgaben.konto_gueltig_sperre",
  "policy:material_stammdaten_tombstones.konto_gueltig_sperre",
  "policy:material_vorschlag_entscheidungen.konto_gueltig_sperre",
  "policy:medizinisch_zugriffe.konto_gueltig_sperre",
  "policy:mitarbeiter.konto_gueltig_sperre",
  "policy:mitteilungen.konto_gueltig_sperre",
  "policy:monatsabschluesse.konto_gueltig_sperre",
  "policy:monatsabschluss_kennzahlen.konto_gueltig_sperre",
  "policy:monatsabschluss_kv_eintraege.konto_gueltig_sperre",
  "policy:monatsabschluss_verlauf.konto_gueltig_sperre",
  "policy:nachricht_lesungen.konto_gueltig_sperre",
  "policy:nachrichten.konto_gueltig_sperre",
  "policy:nachtraege.konto_gueltig_sperre",
  "policy:nachtrag_dateien.konto_gueltig_sperre",
  "policy:nachtrag_verlauf.konto_gueltig_sperre",
  "policy:notation_kv_eintraege.konto_gueltig_sperre",
  "policy:notation_regeln.konto_gueltig_sperre",
  "policy:notification_gelesen.konto_gueltig_sperre",
  "policy:notification_quittungen.konto_gueltig_sperre",
  "policy:notifications.konto_gueltig_sperre",
  "policy:papierkorb.konto_gueltig_sperre",
  "policy:papierkorb_verfallen.konto_gueltig_sperre",
  "policy:personalakte_dokumente.konto_gueltig_sperre",
  "policy:personalakte_kv_dokumente.konto_gueltig_sperre",
  "policy:plan_bloecke.konto_gueltig_sperre",
  "policy:plan_kv_index.konto_gueltig_sperre",
  "policy:plan_praesenz.konto_gueltig_sperre",
  "policy:plan_spalten_rechte.konto_gueltig_sperre",
  "policy:plan_wochen.konto_gueltig_sperre",
  "policy:planung_kv_eintraege.konto_gueltig_sperre",
  "policy:planungs_faelle.konto_gueltig_sperre",
  "policy:presence.konto_gueltig_sperre",
  "policy:profilbilder.konto_gueltig_sperre",
  "policy:projekt_anummern.konto_gueltig_sperre",
  "policy:projekt_baustellen.konto_gueltig_sperre",
  "policy:projekt_preise.konto_gueltig_sperre",
  "policy:projekt_soll_material.konto_gueltig_sperre",
  "policy:projekt_soll_stunden.konto_gueltig_sperre",
  "policy:psa_artikel.konto_gueltig_sperre",
  "policy:psa_bestellungen.konto_gueltig_sperre",
  "policy:psa_quittungen.konto_gueltig_sperre",
  "policy:push_subscriptions.konto_gueltig_sperre",
  "policy:qm_kv_eintraege.konto_gueltig_sperre",
  "policy:rechnung_handzuordnungen.konto_gueltig_sperre",
  "policy:rechnung_kv_eintraege.konto_gueltig_sperre",
  "policy:rechnung_register_importe.konto_gueltig_sperre",
  "policy:rechnung_zuordnungen.konto_gueltig_sperre",
  "policy:rechnungen.konto_gueltig_sperre",
  "policy:rechte_katalog.konto_gueltig_sperre",
  "policy:reset_protokolle.konto_gueltig_sperre",
  "policy:rest_kv_eintraege.konto_gueltig_sperre",
  "policy:role_permissions.konto_gueltig_sperre",
  "policy:sakra_kanal_dateien.konto_gueltig_sperre",
  "policy:sakra_kanal_empfaenger.konto_gueltig_sperre",
  "policy:sakra_kanal_lesungen.konto_gueltig_sperre",
  "policy:sakra_kanal_nachrichten.konto_gueltig_sperre",
  "policy:schicht_bestaetigungen.konto_gueltig_sperre",
  "policy:schicht_zeilen.konto_gueltig_sperre",
  "policy:schichten.konto_gueltig_sperre",
  "policy:schreib_quittungen.konto_gueltig_sperre",
  "policy:schulungen.konto_gueltig_sperre",
  "policy:sentinelle_konstate.konto_gueltig_sperre",
  "policy:sentinelle_kv_eintraege.konto_gueltig_sperre",
  "policy:showroom_antworten.konto_gueltig_sperre",
  "policy:showroom_beitraege.konto_gueltig_sperre",
  "policy:sicherungen.konto_gueltig_sperre",
  "policy:sonstige_antraege.konto_gueltig_sperre",
  "policy:statistik_entscheidung_verlauf.konto_gueltig_sperre",
  "policy:statistik_entscheidungen.konto_gueltig_sperre",
  "policy:statistik_kosten_aufteilung.konto_gueltig_sperre",
  "policy:statistik_kostenmodell.konto_gueltig_sperre",
  "policy:statistik_kv_eintraege.konto_gueltig_sperre",
  "policy:statistik_wirtschaftsregeln.konto_gueltig_sperre",
  "policy:stellungnahme_verursacher.konto_gueltig_sperre",
  "policy:stellungnahmen.konto_gueltig_sperre",
  "policy:steuerfall_antworten.konto_gueltig_sperre",
  "policy:tabellen_klassen.konto_gueltig_sperre",
  "policy:tankbeleg_zuordnungen.konto_gueltig_sperre",
  "policy:tankbelege.konto_gueltig_sperre",
  "policy:team_markierungen.konto_gueltig_sperre",
  "policy:todo_dateien.konto_gueltig_sperre",
  "policy:todo_mitwirkende.konto_gueltig_sperre",
  "policy:todo_nachrichten.konto_gueltig_sperre",
  "policy:todo_status_verlauf.konto_gueltig_sperre",
  "policy:todo_unteraufgaben.konto_gueltig_sperre",
  "policy:todos.konto_gueltig_sperre",
  "policy:unterkunft_belegungen.konto_gueltig_sperre",
  "policy:unterkunft_betten.konto_gueltig_sperre",
  "policy:unterkunft_entscheidungen.konto_gueltig_sperre",
  "policy:unterkunft_kandidaten.konto_gueltig_sperre",
  "policy:unterkunft_kv_eintraege.konto_gueltig_sperre",
  "policy:unterkunft_regeln.konto_gueltig_sperre",
  "policy:unterkunft_zahlungseingaenge.konto_gueltig_sperre",
  "policy:urlaub_buchungen.konto_gueltig_sperre",
  "policy:urlaub_freigaben.konto_gueltig_sperre",
  "policy:urlaub_konto.konto_gueltig_sperre",
  "policy:verlauf_domaene_recht.konto_gueltig_sperre",
  "policy:whatsapp_rueckmeldungen.konto_gueltig_sperre",
  "policy:whatsapp_rueckmeldungen_17_07.konto_gueltig_sperre",
  "policy:wiederherstellung_abbrueche.konto_gueltig_sperre",
  "policy:wochen_abschluesse.konto_gueltig_sperre",
  "policy:wochen_abschluss_verlauf.konto_gueltig_sperre",
  "policy:wochen_bestaetigungen.konto_gueltig_sperre",
  "policy:wochenplan_versand.konto_gueltig_sperre",
  "policy:zeitbefunde.konto_gueltig_sperre",
  "policy:ziele.konto_gueltig_sperre",
  "policy:zuweisungen.konto_gueltig_sperre"
 ],
 "20261111424100": [
  "funktion:konto_vor_anfrage()",
  "koerper:konto_vor_anfrage()"
 ],
 "20261111424200": [
  "policy:bestaetigung_erinnerungen.spiegel_nur_trigger_delete",
  "policy:bestaetigung_erinnerungen.spiegel_nur_trigger_insert",
  "policy:bestaetigung_erinnerungen.spiegel_nur_trigger_update",
  "policy:dokument_typen.spiegel_nur_trigger_delete",
  "policy:dokument_typen.spiegel_nur_trigger_insert",
  "policy:dokument_typen.spiegel_nur_trigger_update",
  "policy:einsatz_kontrollen.spiegel_nur_trigger_delete",
  "policy:einsatz_kontrollen.spiegel_nur_trigger_insert",
  "policy:einsatz_kontrollen.spiegel_nur_trigger_update",
  "policy:ma_dokumente.spiegel_nur_trigger_delete",
  "policy:ma_dokumente.spiegel_nur_trigger_insert",
  "policy:ma_dokumente.spiegel_nur_trigger_update",
  "policy:ma_verfuegbarkeit.spiegel_nur_trigger_delete",
  "policy:ma_verfuegbarkeit.spiegel_nur_trigger_insert",
  "policy:ma_verfuegbarkeit.spiegel_nur_trigger_update",
  "policy:medizinisch_zugriffe.spiegel_nur_trigger_delete",
  "policy:medizinisch_zugriffe.spiegel_nur_trigger_insert",
  "policy:medizinisch_zugriffe.spiegel_nur_trigger_update",
  "policy:psa_quittungen.spiegel_nur_trigger_delete",
  "policy:psa_quittungen.spiegel_nur_trigger_insert",
  "policy:psa_quittungen.spiegel_nur_trigger_update",
  "policy:urlaub_konto.spiegel_nur_trigger_delete",
  "policy:urlaub_konto.spiegel_nur_trigger_insert",
  "policy:urlaub_konto.spiegel_nur_trigger_update",
  "policy:wochenplan_versand.spiegel_nur_trigger_delete",
  "policy:wochenplan_versand.spiegel_nur_trigger_insert",
  "policy:wochenplan_versand.spiegel_nur_trigger_update"
 ],
 "20261111424300": [
  "policy:app_state.app_state_einfuegen_nur_lesbar"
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
 "20261111425300": [
  "koerper:papierkorb_plan_block_ablegen(p_block uuid, p_quelle text)",
  "koerper:plan_woche_lesen(p_tag text)",
  "koerper:plan_wochen_lesen(p_tags text[])"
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
 ],
 "20261111426200": [
  "trigger:dokumente_wache_probe.probe_trg_99z_app_state_stempel"
 ]
}
```

## ANNEXE E — entrées « ausstehend » manquantes à la tête d'assemblage 303327913a (remplace l'annexe D pour cette tête) ; avec elles `w2/m02-manifest` est VERT (mesuré)
```json
{
 "20261111400100": [
  "funktion:server_heute()",
  "koerper:app_state_ma_nahe_sicht(p_praefix text)",
  "koerper:app_state_ma_nahe_wochen(p_praefix text)",
  "koerper:d5_schreib_zeile_gleich(p_key text, p_teil text, p_id text, p_neu text)",
  "koerper:dokument_status_wert(p_ablauf date, p_warnung integer[])",
  "koerper:dokument_typ_gedeckt(p_ma uuid, p_typ uuid)",
  "koerper:kosten_zuordnung_verbuchung()",
  "koerper:kvs_verwaltung(p_alt text, p_neu text, p_version bigint, p_key text)",
  "koerper:kvs_verwaltung_paritaet()",
  "koerper:push_erreichbarkeit()",
  "koerper:rechnung_zuordnung_erloes()",
  "koerper:server_heute()",
  "koerper:team_schulung_zuweisen(p_id text, p_profil uuid, p_thema text, p_datum date, p_notiz text)",
  "koerper:uebernahme_verwaltung()"
 ],
 "20261111400300": [
  "funktion:app_state_praefix_schluessel(p_praefix text, p_limit integer)",
  "koerper:app_state_praefix_schluessel(p_praefix text, p_limit integer)"
 ],
 "20261111420000": [
  "koerper:app_state_ist_pruefung_garde()"
 ],
 "20261111420100": [
  "koerper:app_state_ma_einblenden(p_voll jsonb, p_sicht jsonb, p_neu jsonb)"
 ],
 "20261111420200": [
  "funktion:s_paie_spiegel_rest_offen()",
  "koerper:s_paie_spiegel_rest_offen()",
  "policy:ist_zeiten.s_paie_07_del",
  "policy:ist_zeiten.s_paie_07_ins",
  "policy:ist_zeiten.s_paie_07_upd",
  "policy:lohn_klaerungsfaelle.s_paie_07_del",
  "policy:lohn_klaerungsfaelle.s_paie_07_ins",
  "policy:lohn_klaerungsfaelle.s_paie_07_upd",
  "policy:zeitbefunde.s_paie_07_del",
  "policy:zeitbefunde.s_paie_07_ins",
  "policy:zeitbefunde.s_paie_07_upd"
 ],
 "20261111420300": [
  "koerper:app_state_eigen_mischen(p_spec jsonb, p_voll jsonb, p_neu jsonb, p_ids text[], p_name text)"
 ],
 "20261111420400": [
  "koerper:app_state_pfad_ohne(p_neu jsonb, p_alt jsonb, p_pfad text[], p_ids text[], p_regel jsonb)"
 ],
 "20261111421100": [
  "funktion:kv_spiegel_lesbare_quellen(p_tafel regclass)",
  "koerper:kv_spiegel_lesbare_quellen(p_tafel regclass)",
  "policy:dateien_kv_bleibend.dateien_kv_bleibend_lesen",
  "policy:dateien_kv_eintraege.dateien_kv_eintraege_lesen",
  "policy:ln_kv_anfragen.ln_kv_anfragen_lesen",
  "policy:ln_kv_nachweise.ln_kv_nachweise_lesen",
  "policy:qm_kv_eintraege.qm_kv_eintraege_lesen",
  "policy:rechnung_kv_eintraege.rechnung_kv_eintraege_lesen",
  "policy:statistik_kv_eintraege.statistik_kv_eintraege_lesen",
  "policy:unterkunft_kv_eintraege.unterkunft_kv_eintraege_lesen"
 ],
 "20261111421200": [
  "koerper:app_state_feld_projizieren(p_spec jsonb, p_alt jsonb, p_neu jsonb, p_halt text[])"
 ],
 "20261111421300": [
  "funktion:chantier_spiegel_fest_an()",
  "koerper:chantier_spiegel_fest_an()",
  "policy:ausgangsdokumente.ausgangsdokumente_schreiben",
  "policy:baustellen_fotos.baustellen_fotos_schreiben",
  "policy:datei_bearbeitung.datei_bearbeitung_schreiben",
  "policy:dokument_archiv.dokument_archiv_schreiben",
  "policy:dokumentation_gliederung.dokumentation_gliederung_schreiben",
  "policy:dokumentationen.dokumentationen_schreiben",
  "policy:dokumente_versionen.dokumente_versionen_schreiben",
  "policy:dokumentkatalog.dokumentkatalog_schreiben",
  "policy:dokumentregister.dokumentregister_schreiben",
  "policy:dokumentregister_zeiger.dokumentregister_zeiger_schreiben",
  "policy:ln_postfach_abschluesse.ln_postfach_abschluesse_schreiben"
 ],
 "20261111421400": [
  "index:baustellen_fotos_baustelle_id_idx",
  "index:baustellen_fotos_datei_id_idx",
  "index:datei_bearbeitung_datei_id_idx",
  "index:dokument_archiv_datei_id_idx",
  "index:ln_dateien_datei_id_idx",
  "index:profilbilder_datei_id_idx"
 ],
 "20261111421500": [
  "funktion:chantier_spiegel_lesen_wie_kv_an()",
  "koerper:chantier_spiegel_lesen_wie_kv_an()",
  "policy:dokumentationen.dokumentationen_schreiben",
  "policy:dokumentationen.dokumentationen_schreiben_aendern",
  "policy:dokumentationen.dokumentationen_schreiben_einfuegen",
  "policy:dokumentationen.dokumentationen_schreiben_loeschen",
  "policy:dokumentationen.dokumentationen_select",
  "policy:unterkuenfte.unterkuenfte_select"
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
  "funktion:post_empfaenger_aenderung_schutz()",
  "funktion:teilnehmer_aenderung_schutz()",
  "koerper:post_empfaenger_aenderung_schutz()",
  "koerper:teilnehmer_aenderung_schutz()",
  "trigger:interne_post_empfaenger.trg_05_post_empfaenger_aenderung_schutz",
  "trigger:konversation_teilnehmer.trg_05_teilnehmer_aenderung_schutz",
  "trigger:nachrichten.trg_05_nachricht_aenderung_schutz"
 ],
 "20261111423300": [
  "koerper:dispo_gruppe_seit_lesen(p_seit timestamp with time zone)"
 ],
 "20261111424000": [
  "funktion:konto_gueltig()",
  "funktion:konto_gueltig_sperre_setzen(p_an boolean)",
  "koerper:konto_gueltig()",
  "koerper:konto_gueltig_sperre_setzen(p_an boolean)",
  "policy:anschlaege.konto_gueltig_sperre",
  "policy:anschlag_kv_eintraege.konto_gueltig_sperre",
  "policy:anschlag_lesungen.konto_gueltig_sperre",
  "policy:ansicht_rechte.konto_gueltig_sperre",
  "policy:ansprechpartner.konto_gueltig_sperre",
  "policy:antraege_kv_eintraege.konto_gueltig_sperre",
  "policy:anwesenheit_befunde.konto_gueltig_sperre",
  "policy:anwesenheit_selbstmeldungen.konto_gueltig_sperre",
  "policy:anzeige_standard.konto_gueltig_sperre",
  "policy:app_config.konto_gueltig_sperre",
  "policy:app_state.konto_gueltig_sperre",
  "policy:app_state_signal.konto_gueltig_sperre",
  "policy:barem_gewichte.konto_gueltig_sperre",
  "policy:bareme.konto_gueltig_sperre",
  "policy:baustellen.konto_gueltig_sperre",
  "policy:baustellen_fotos.konto_gueltig_sperre",
  "policy:baustellen_hinweise.konto_gueltig_sperre",
  "policy:baustellen_kv_hinweise.konto_gueltig_sperre",
  "policy:baustellen_loeschlaeufe.konto_gueltig_sperre",
  "policy:baustellen_loeschungen.konto_gueltig_sperre",
  "policy:bericht_anlagen.konto_gueltig_sperre",
  "policy:bericht_kennzahlen.konto_gueltig_sperre",
  "policy:berichte.konto_gueltig_sperre",
  "policy:bestaetigung_erinnerungen.konto_gueltig_sperre",
  "policy:bestaetigung_kv_eintraege.konto_gueltig_sperre",
  "policy:bestaetigung_kv_rueckmeldungen.konto_gueltig_sperre",
  "policy:buero_abschluss_verlauf.konto_gueltig_sperre",
  "policy:buero_konditionen.konto_gueltig_sperre",
  "policy:buero_monatsabschluss.konto_gueltig_sperre",
  "policy:buero_zeiten.konto_gueltig_sperre",
  "policy:chat_kv_nachrichten.konto_gueltig_sperre",
  "policy:checkin_korrekturen.konto_gueltig_sperre",
  "policy:checkins.konto_gueltig_sperre",
  "policy:datei_bearbeitung.konto_gueltig_sperre",
  "policy:dateien.konto_gueltig_sperre",
  "policy:dateien_kv_bleibend.konto_gueltig_sperre",
  "policy:dateien_kv_eintraege.konto_gueltig_sperre",
  "policy:datencenter_ansicht.konto_gueltig_sperre",
  "policy:datencenter_dokument_overlay.konto_gueltig_sperre",
  "policy:datencenter_zurueckstellungen.konto_gueltig_sperre",
  "policy:dispo_profile.konto_gueltig_sperre",
  "policy:distanz_matrix.konto_gueltig_sperre",
  "policy:divergenz_marken.konto_gueltig_sperre",
  "policy:dokument_archiv.konto_gueltig_sperre",
  "policy:dokument_typen.konto_gueltig_sperre",
  "policy:dokumentation_gliederung.konto_gueltig_sperre",
  "policy:dokumentation_schwellen.konto_gueltig_sperre",
  "policy:dokumentationen.konto_gueltig_sperre",
  "policy:dokumente_kopf_stand.konto_gueltig_sperre",
  "policy:dokumente_wache_probe.konto_gueltig_sperre",
  "policy:dossiers.konto_gueltig_sperre",
  "policy:durchfuehrung_befunde.konto_gueltig_sperre",
  "policy:durchfuehrung_kv_eintraege.konto_gueltig_sperre",
  "policy:einsatz_kontrollen.konto_gueltig_sperre",
  "policy:erinnerungen.konto_gueltig_sperre",
  "policy:event_log.konto_gueltig_sperre",
  "policy:event_log_2026_07.konto_gueltig_sperre",
  "policy:event_log_2026_08.konto_gueltig_sperre",
  "policy:event_log_2026_09.konto_gueltig_sperre",
  "policy:event_log_2026_10.konto_gueltig_sperre",
  "policy:event_log_2026_11.konto_gueltig_sperre",
  "policy:event_log_2026_12.konto_gueltig_sperre",
  "policy:event_log_2027_01.konto_gueltig_sperre",
  "policy:event_log_2027_02.konto_gueltig_sperre",
  "policy:event_log_2027_03.konto_gueltig_sperre",
  "policy:event_log_2027_04.konto_gueltig_sperre",
  "policy:event_log_2027_05.konto_gueltig_sperre",
  "policy:event_log_2027_06.konto_gueltig_sperre",
  "policy:event_log_default.konto_gueltig_sperre",
  "policy:eventlog_archiv_marken.konto_gueltig_sperre",
  "policy:fahrgemeinschaft_fahrt_mitfahrer.konto_gueltig_sperre",
  "policy:fahrgemeinschaft_fahrten.konto_gueltig_sperre",
  "policy:fahrgemeinschaft_kv_eintraege.konto_gueltig_sperre",
  "policy:fahrgemeinschaft_probleme.konto_gueltig_sperre",
  "policy:fahrgemeinschaft_regeln.konto_gueltig_sperre",
  "policy:fahrgemeinschaft_teilnehmer.konto_gueltig_sperre",
  "policy:fahrgemeinschaft_vorschlaege.konto_gueltig_sperre",
  "policy:fahrzeug_anfragen.konto_gueltig_sperre",
  "policy:fahrzeug_dokumente.konto_gueltig_sperre",
  "policy:fahrzeug_ereignisse.konto_gueltig_sperre",
  "policy:fahrzeug_kosten.konto_gueltig_sperre",
  "policy:fahrzeug_protokolle.konto_gueltig_sperre",
  "policy:fahrzeug_versicherungen.konto_gueltig_sperre",
  "policy:fahrzeug_zuordnungen.konto_gueltig_sperre",
  "policy:fahrzeuge.konto_gueltig_sperre",
  "policy:finanz_ausgaben.konto_gueltig_sperre",
  "policy:fuehrerscheine.konto_gueltig_sperre",
  "policy:fuhrpark_kv_eintraege.konto_gueltig_sperre",
  "policy:interne_post.konto_gueltig_sperre",
  "policy:interne_post_empfaenger.konto_gueltig_sperre",
  "policy:ist_zeiten.konto_gueltig_sperre",
  "policy:kanal_kv_eintraege.konto_gueltig_sperre",
  "policy:kaskade_kv_eintraege.konto_gueltig_sperre",
  "policy:kaskade_zweige.konto_gueltig_sperre",
  "policy:kaskaden.konto_gueltig_sperre",
  "policy:konversation_teilnehmer.konto_gueltig_sperre",
  "policy:konversationen.konto_gueltig_sperre",
  "policy:koordination_kv_eintraege.konto_gueltig_sperre",
  "policy:kosten_positionen.konto_gueltig_sperre",
  "policy:kostenmodell_saetze.konto_gueltig_sperre",
  "policy:kraftstoff_anfragen.konto_gueltig_sperre",
  "policy:kraftstoff_belegverluste.konto_gueltig_sperre",
  "policy:kraftstoff_kv_eintraege.konto_gueltig_sperre",
  "policy:kraftstoff_nachrichten.konto_gueltig_sperre",
  "policy:kraftstoff_rueckzahlungen.konto_gueltig_sperre",
  "policy:kraftstoff_tageskosten.konto_gueltig_sperre",
  "policy:kraftstoff_transaktionen.konto_gueltig_sperre",
  "policy:kraftstoff_umwege.konto_gueltig_sperre",
  "policy:kraftstoff_wochen.konto_gueltig_sperre",
  "policy:kunden_katalog_preise.konto_gueltig_sperre",
  "policy:kv_dateien_stand.konto_gueltig_sperre",
  "policy:leistungsnachweise.konto_gueltig_sperre",
  "policy:ln_ablehnungen.konto_gueltig_sperre",
  "policy:ln_ablehnungsgruende.konto_gueltig_sperre",
  "policy:ln_anfrage_empfaenger.konto_gueltig_sperre",
  "policy:ln_anfrage_mahnungen.konto_gueltig_sperre",
  "policy:ln_anfragen.konto_gueltig_sperre",
  "policy:ln_dateien.konto_gueltig_sperre",
  "policy:ln_klaerung_dateien.konto_gueltig_sperre",
  "policy:ln_klaerungen.konto_gueltig_sperre",
  "policy:ln_kv_anfragen.konto_gueltig_sperre",
  "policy:ln_kv_nachweise.konto_gueltig_sperre",
  "policy:ln_zeitraum_freigaben.konto_gueltig_sperre",
  "policy:lohn_abrechnungen.konto_gueltig_sperre",
  "policy:lohn_abrechnungsstand.konto_gueltig_sperre",
  "policy:lohn_exporte.konto_gueltig_sperre",
  "policy:lohn_feiertage.konto_gueltig_sperre",
  "policy:lohn_freigaben.konto_gueltig_sperre",
  "policy:lohn_funktionszusaetze.konto_gueltig_sperre",
  "policy:lohn_klaerungsfaelle.konto_gueltig_sperre",
  "policy:lohn_konfig.konto_gueltig_sperre",
  "policy:lohn_kv_eintraege.konto_gueltig_sperre",
  "policy:lohn_nachweis_azk.konto_gueltig_sperre",
  "policy:lohn_stundensaetze.konto_gueltig_sperre",
  "policy:lohn_vma_regeln.konto_gueltig_sperre",
  "policy:lohn_zuschlagsregeln.konto_gueltig_sperre",
  "policy:lohnkosten_kv_perioden.konto_gueltig_sperre",
  "policy:lohnsatz_kv_eintraege.konto_gueltig_sperre",
  "policy:ma_bewertung_ereignisse.konto_gueltig_sperre",
  "policy:ma_checkin_status.konto_gueltig_sperre",
  "policy:ma_dokumente.konto_gueltig_sperre",
  "policy:ma_funktionen.konto_gueltig_sperre",
  "policy:ma_konten.konto_gueltig_sperre",
  "policy:ma_konto_bewegungen.konto_gueltig_sperre",
  "policy:ma_kv_qualis.konto_gueltig_sperre",
  "policy:ma_nachweise.konto_gueltig_sperre",
  "policy:ma_nicht_stoeren.konto_gueltig_sperre",
  "policy:ma_verfuegbarkeit.konto_gueltig_sperre",
  "policy:material_bestand.konto_gueltig_sperre",
  "policy:material_bewegungen.konto_gueltig_sperre",
  "policy:material_inventar.konto_gueltig_sperre",
  "policy:material_journal.konto_gueltig_sperre",
  "policy:material_katalog.konto_gueltig_sperre",
  "policy:material_kv_eintraege.konto_gueltig_sperre",
  "policy:material_qr_kategorien.konto_gueltig_sperre",
  "policy:material_rueckgaben.konto_gueltig_sperre",
  "policy:material_stammdaten_tombstones.konto_gueltig_sperre",
  "policy:material_vorschlag_entscheidungen.konto_gueltig_sperre",
  "policy:medizinisch_zugriffe.konto_gueltig_sperre",
  "policy:mitarbeiter.konto_gueltig_sperre",
  "policy:mitteilungen.konto_gueltig_sperre",
  "policy:monatsabschluesse.konto_gueltig_sperre",
  "policy:monatsabschluss_kennzahlen.konto_gueltig_sperre",
  "policy:monatsabschluss_kv_eintraege.konto_gueltig_sperre",
  "policy:monatsabschluss_verlauf.konto_gueltig_sperre",
  "policy:nachricht_lesungen.konto_gueltig_sperre",
  "policy:nachrichten.konto_gueltig_sperre",
  "policy:nachtraege.konto_gueltig_sperre",
  "policy:nachtrag_dateien.konto_gueltig_sperre",
  "policy:nachtrag_verlauf.konto_gueltig_sperre",
  "policy:notation_kv_eintraege.konto_gueltig_sperre",
  "policy:notation_regeln.konto_gueltig_sperre",
  "policy:notification_gelesen.konto_gueltig_sperre",
  "policy:notification_quittungen.konto_gueltig_sperre",
  "policy:notifications.konto_gueltig_sperre",
  "policy:papierkorb.konto_gueltig_sperre",
  "policy:papierkorb_verfallen.konto_gueltig_sperre",
  "policy:personalakte_dokumente.konto_gueltig_sperre",
  "policy:personalakte_kv_dokumente.konto_gueltig_sperre",
  "policy:plan_bloecke.konto_gueltig_sperre",
  "policy:plan_kv_index.konto_gueltig_sperre",
  "policy:plan_praesenz.konto_gueltig_sperre",
  "policy:plan_spalten_rechte.konto_gueltig_sperre",
  "policy:plan_wochen.konto_gueltig_sperre",
  "policy:planung_kv_eintraege.konto_gueltig_sperre",
  "policy:planungs_faelle.konto_gueltig_sperre",
  "policy:presence.konto_gueltig_sperre",
  "policy:profilbilder.konto_gueltig_sperre",
  "policy:projekt_anummern.konto_gueltig_sperre",
  "policy:projekt_baustellen.konto_gueltig_sperre",
  "policy:projekt_preise.konto_gueltig_sperre",
  "policy:projekt_soll_material.konto_gueltig_sperre",
  "policy:projekt_soll_stunden.konto_gueltig_sperre",
  "policy:psa_artikel.konto_gueltig_sperre",
  "policy:psa_bestellungen.konto_gueltig_sperre",
  "policy:psa_quittungen.konto_gueltig_sperre",
  "policy:push_subscriptions.konto_gueltig_sperre",
  "policy:qm_kv_eintraege.konto_gueltig_sperre",
  "policy:rechnung_handzuordnungen.konto_gueltig_sperre",
  "policy:rechnung_kv_eintraege.konto_gueltig_sperre",
  "policy:rechnung_register_importe.konto_gueltig_sperre",
  "policy:rechnung_zuordnungen.konto_gueltig_sperre",
  "policy:rechnungen.konto_gueltig_sperre",
  "policy:rechte_katalog.konto_gueltig_sperre",
  "policy:reset_protokolle.konto_gueltig_sperre",
  "policy:rest_kv_eintraege.konto_gueltig_sperre",
  "policy:role_permissions.konto_gueltig_sperre",
  "policy:sakra_kanal_dateien.konto_gueltig_sperre",
  "policy:sakra_kanal_empfaenger.konto_gueltig_sperre",
  "policy:sakra_kanal_lesungen.konto_gueltig_sperre",
  "policy:sakra_kanal_nachrichten.konto_gueltig_sperre",
  "policy:schicht_bestaetigungen.konto_gueltig_sperre",
  "policy:schicht_zeilen.konto_gueltig_sperre",
  "policy:schichten.konto_gueltig_sperre",
  "policy:schreib_quittungen.konto_gueltig_sperre",
  "policy:schulungen.konto_gueltig_sperre",
  "policy:sentinelle_konstate.konto_gueltig_sperre",
  "policy:sentinelle_kv_eintraege.konto_gueltig_sperre",
  "policy:showroom_antworten.konto_gueltig_sperre",
  "policy:showroom_beitraege.konto_gueltig_sperre",
  "policy:sicherungen.konto_gueltig_sperre",
  "policy:sonstige_antraege.konto_gueltig_sperre",
  "policy:statistik_entscheidung_verlauf.konto_gueltig_sperre",
  "policy:statistik_entscheidungen.konto_gueltig_sperre",
  "policy:statistik_kosten_aufteilung.konto_gueltig_sperre",
  "policy:statistik_kostenmodell.konto_gueltig_sperre",
  "policy:statistik_kv_eintraege.konto_gueltig_sperre",
  "policy:statistik_wirtschaftsregeln.konto_gueltig_sperre",
  "policy:stellungnahme_verursacher.konto_gueltig_sperre",
  "policy:stellungnahmen.konto_gueltig_sperre",
  "policy:steuerfall_antworten.konto_gueltig_sperre",
  "policy:tabellen_klassen.konto_gueltig_sperre",
  "policy:tankbeleg_zuordnungen.konto_gueltig_sperre",
  "policy:tankbelege.konto_gueltig_sperre",
  "policy:team_markierungen.konto_gueltig_sperre",
  "policy:todo_dateien.konto_gueltig_sperre",
  "policy:todo_mitwirkende.konto_gueltig_sperre",
  "policy:todo_nachrichten.konto_gueltig_sperre",
  "policy:todo_status_verlauf.konto_gueltig_sperre",
  "policy:todo_unteraufgaben.konto_gueltig_sperre",
  "policy:todos.konto_gueltig_sperre",
  "policy:unterkunft_belegungen.konto_gueltig_sperre",
  "policy:unterkunft_betten.konto_gueltig_sperre",
  "policy:unterkunft_entscheidungen.konto_gueltig_sperre",
  "policy:unterkunft_kandidaten.konto_gueltig_sperre",
  "policy:unterkunft_kv_eintraege.konto_gueltig_sperre",
  "policy:unterkunft_regeln.konto_gueltig_sperre",
  "policy:unterkunft_zahlungseingaenge.konto_gueltig_sperre",
  "policy:urlaub_buchungen.konto_gueltig_sperre",
  "policy:urlaub_freigaben.konto_gueltig_sperre",
  "policy:urlaub_konto.konto_gueltig_sperre",
  "policy:verlauf_domaene_recht.konto_gueltig_sperre",
  "policy:whatsapp_rueckmeldungen.konto_gueltig_sperre",
  "policy:whatsapp_rueckmeldungen_17_07.konto_gueltig_sperre",
  "policy:wiederherstellung_abbrueche.konto_gueltig_sperre",
  "policy:wochen_abschluesse.konto_gueltig_sperre",
  "policy:wochen_abschluss_verlauf.konto_gueltig_sperre",
  "policy:wochen_bestaetigungen.konto_gueltig_sperre",
  "policy:wochenplan_versand.konto_gueltig_sperre",
  "policy:zeitbefunde.konto_gueltig_sperre",
  "policy:ziele.konto_gueltig_sperre",
  "policy:zuweisungen.konto_gueltig_sperre"
 ],
 "20261111424100": [
  "funktion:konto_vor_anfrage()",
  "koerper:konto_vor_anfrage()"
 ],
 "20261111424200": [
  "policy:bestaetigung_erinnerungen.spiegel_nur_trigger_delete",
  "policy:bestaetigung_erinnerungen.spiegel_nur_trigger_insert",
  "policy:bestaetigung_erinnerungen.spiegel_nur_trigger_update",
  "policy:dokument_typen.spiegel_nur_trigger_delete",
  "policy:dokument_typen.spiegel_nur_trigger_insert",
  "policy:dokument_typen.spiegel_nur_trigger_update",
  "policy:einsatz_kontrollen.spiegel_nur_trigger_delete",
  "policy:einsatz_kontrollen.spiegel_nur_trigger_insert",
  "policy:einsatz_kontrollen.spiegel_nur_trigger_update",
  "policy:ma_dokumente.spiegel_nur_trigger_delete",
  "policy:ma_dokumente.spiegel_nur_trigger_insert",
  "policy:ma_dokumente.spiegel_nur_trigger_update",
  "policy:ma_verfuegbarkeit.spiegel_nur_trigger_delete",
  "policy:ma_verfuegbarkeit.spiegel_nur_trigger_insert",
  "policy:ma_verfuegbarkeit.spiegel_nur_trigger_update",
  "policy:medizinisch_zugriffe.spiegel_nur_trigger_delete",
  "policy:medizinisch_zugriffe.spiegel_nur_trigger_insert",
  "policy:medizinisch_zugriffe.spiegel_nur_trigger_update",
  "policy:psa_quittungen.spiegel_nur_trigger_delete",
  "policy:psa_quittungen.spiegel_nur_trigger_insert",
  "policy:psa_quittungen.spiegel_nur_trigger_update",
  "policy:urlaub_konto.spiegel_nur_trigger_delete",
  "policy:urlaub_konto.spiegel_nur_trigger_insert",
  "policy:urlaub_konto.spiegel_nur_trigger_update",
  "policy:wochenplan_versand.spiegel_nur_trigger_delete",
  "policy:wochenplan_versand.spiegel_nur_trigger_insert",
  "policy:wochenplan_versand.spiegel_nur_trigger_update"
 ],
 "20261111424300": [
  "policy:app_state.app_state_einfuegen_nur_lesbar"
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
 "20261111425300": [
  "koerper:papierkorb_plan_block_ablegen(p_block uuid, p_quelle text)",
  "koerper:plan_woche_lesen(p_tag text)",
  "koerper:plan_wochen_lesen(p_tags text[])"
 ],
 "20261111427000": [
  "constraint:push_subscriptions_archiv.push_subscriptions_archiv_grund_check",
  "constraint:push_subscriptions_archiv.push_subscriptions_archiv_pkey",
  "funktion:push_abos_archivieren(p_ids uuid[], p_grund text)",
  "index:push_subscriptions_archiv_pkey",
  "index:push_subscriptions_archiv_profil_idx",
  "koerper:push_abos_archivieren(p_ids uuid[], p_grund text)",
  "recht:push_subscriptions_archiv anon",
  "recht:push_subscriptions_archiv authenticated",
  "recht:push_subscriptions_archiv service_role",
  "spalte:push_subscriptions_archiv.abgelehnt_am",
  "spalte:push_subscriptions_archiv.archiviert_am",
  "spalte:push_subscriptions_archiv.created_at",
  "spalte:push_subscriptions_archiv.endpoint",
  "spalte:push_subscriptions_archiv.grund",
  "spalte:push_subscriptions_archiv.id",
  "spalte:push_subscriptions_archiv.profile_id",
  "spalte:push_subscriptions_archiv.user_agent",
  "spalte:push_subscriptions_archiv.zuletzt_bestaetigt_am",
  "tabelle:push_subscriptions_archiv"
 ],
 "20261111427100": [
  "funktion:konfig_read_from_setzen(p_domain text, p_wert text, p_uid uuid)",
  "koerper:konfig_read_from_setzen(p_domain text, p_wert text, p_uid uuid)"
 ]
}
```

## ANNEXE F — entrées « ausstehend » à AJOUTER (union) à la tête d'assemblage d1098b19e0 ; avec elles `w2/m02-manifest` est VERT (mesuré)
```json
{
 "20261111421100": [
  "funktion:kv_spiegel_lesbare_quellen(p_tafel regclass)",
  "koerper:kv_spiegel_lesbare_quellen(p_tafel regclass)",
  "policy:dateien_kv_bleibend.dateien_kv_bleibend_lesen",
  "policy:dateien_kv_eintraege.dateien_kv_eintraege_lesen",
  "policy:ln_kv_anfragen.ln_kv_anfragen_lesen",
  "policy:ln_kv_nachweise.ln_kv_nachweise_lesen",
  "policy:qm_kv_eintraege.qm_kv_eintraege_lesen",
  "policy:rechnung_kv_eintraege.rechnung_kv_eintraege_lesen",
  "policy:statistik_kv_eintraege.statistik_kv_eintraege_lesen",
  "policy:unterkunft_kv_eintraege.unterkunft_kv_eintraege_lesen"
 ],
 "20261111421200": [
  "koerper:app_state_feld_projizieren(p_spec jsonb, p_alt jsonb, p_neu jsonb, p_halt text[])"
 ],
 "20261111421300": [
  "funktion:chantier_spiegel_fest_an()",
  "koerper:chantier_spiegel_fest_an()",
  "policy:ausgangsdokumente.ausgangsdokumente_schreiben",
  "policy:baustellen_fotos.baustellen_fotos_schreiben",
  "policy:datei_bearbeitung.datei_bearbeitung_schreiben",
  "policy:dokument_archiv.dokument_archiv_schreiben",
  "policy:dokumentation_gliederung.dokumentation_gliederung_schreiben",
  "policy:dokumentationen.dokumentationen_schreiben",
  "policy:dokumente_versionen.dokumente_versionen_schreiben",
  "policy:dokumentkatalog.dokumentkatalog_schreiben",
  "policy:dokumentregister.dokumentregister_schreiben",
  "policy:dokumentregister_zeiger.dokumentregister_zeiger_schreiben",
  "policy:ln_postfach_abschluesse.ln_postfach_abschluesse_schreiben"
 ],
 "20261111421400": [
  "index:baustellen_fotos_baustelle_id_idx",
  "index:baustellen_fotos_datei_id_idx",
  "index:datei_bearbeitung_datei_id_idx",
  "index:dokument_archiv_datei_id_idx",
  "index:ln_dateien_datei_id_idx",
  "index:profilbilder_datei_id_idx"
 ],
 "20261111421500": [
  "funktion:chantier_spiegel_lesen_wie_kv_an()",
  "koerper:chantier_spiegel_lesen_wie_kv_an()",
  "policy:dokumentationen.dokumentationen_schreiben",
  "policy:dokumentationen.dokumentationen_schreiben_aendern",
  "policy:dokumentationen.dokumentationen_schreiben_einfuegen",
  "policy:dokumentationen.dokumentationen_schreiben_loeschen",
  "policy:dokumentationen.dokumentationen_select",
  "policy:unterkuenfte.unterkuenfte_select"
 ],
 "20261111421600": [
  "funktion:unterkunft_monat_garde()",
  "funktion:unterkunft_monat_garde_an()",
  "koerper:unterkunft_monat_garde()",
  "koerper:unterkunft_monat_garde_an()",
  "trigger:app_state.trg_17_unterkunft_monat_garde",
  "trigger:dokumente_wache_probe.probe_trg_17_unterkunft_monat_garde"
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
 "20261111424000": [
  "funktion:konto_gueltig()",
  "funktion:konto_gueltig_sperre_setzen(p_an boolean)",
  "koerper:konto_gueltig()",
  "koerper:konto_gueltig_sperre_setzen(p_an boolean)",
  "policy:anschlaege.konto_gueltig_sperre",
  "policy:anschlag_kv_eintraege.konto_gueltig_sperre",
  "policy:anschlag_lesungen.konto_gueltig_sperre",
  "policy:ansicht_rechte.konto_gueltig_sperre",
  "policy:ansprechpartner.konto_gueltig_sperre",
  "policy:antraege_kv_eintraege.konto_gueltig_sperre",
  "policy:anwesenheit_befunde.konto_gueltig_sperre",
  "policy:anwesenheit_selbstmeldungen.konto_gueltig_sperre",
  "policy:anzeige_standard.konto_gueltig_sperre",
  "policy:app_config.konto_gueltig_sperre",
  "policy:app_state.konto_gueltig_sperre",
  "policy:app_state_signal.konto_gueltig_sperre",
  "policy:barem_gewichte.konto_gueltig_sperre",
  "policy:bareme.konto_gueltig_sperre",
  "policy:baustellen.konto_gueltig_sperre",
  "policy:baustellen_fotos.konto_gueltig_sperre",
  "policy:baustellen_hinweise.konto_gueltig_sperre",
  "policy:baustellen_kv_hinweise.konto_gueltig_sperre",
  "policy:baustellen_loeschlaeufe.konto_gueltig_sperre",
  "policy:baustellen_loeschungen.konto_gueltig_sperre",
  "policy:bericht_anlagen.konto_gueltig_sperre",
  "policy:bericht_kennzahlen.konto_gueltig_sperre",
  "policy:berichte.konto_gueltig_sperre",
  "policy:bestaetigung_erinnerungen.konto_gueltig_sperre",
  "policy:bestaetigung_kv_eintraege.konto_gueltig_sperre",
  "policy:bestaetigung_kv_rueckmeldungen.konto_gueltig_sperre",
  "policy:buero_abschluss_verlauf.konto_gueltig_sperre",
  "policy:buero_konditionen.konto_gueltig_sperre",
  "policy:buero_monatsabschluss.konto_gueltig_sperre",
  "policy:buero_zeiten.konto_gueltig_sperre",
  "policy:chat_kv_nachrichten.konto_gueltig_sperre",
  "policy:checkin_korrekturen.konto_gueltig_sperre",
  "policy:checkins.konto_gueltig_sperre",
  "policy:datei_bearbeitung.konto_gueltig_sperre",
  "policy:dateien.konto_gueltig_sperre",
  "policy:dateien_kv_bleibend.konto_gueltig_sperre",
  "policy:dateien_kv_eintraege.konto_gueltig_sperre",
  "policy:datencenter_ansicht.konto_gueltig_sperre",
  "policy:datencenter_dokument_overlay.konto_gueltig_sperre",
  "policy:datencenter_zurueckstellungen.konto_gueltig_sperre",
  "policy:dispo_profile.konto_gueltig_sperre",
  "policy:distanz_matrix.konto_gueltig_sperre",
  "policy:divergenz_marken.konto_gueltig_sperre",
  "policy:dokument_archiv.konto_gueltig_sperre",
  "policy:dokument_typen.konto_gueltig_sperre",
  "policy:dokumentation_gliederung.konto_gueltig_sperre",
  "policy:dokumentation_schwellen.konto_gueltig_sperre",
  "policy:dokumentationen.konto_gueltig_sperre",
  "policy:dokumente_kopf_stand.konto_gueltig_sperre",
  "policy:dokumente_wache_probe.konto_gueltig_sperre",
  "policy:dossiers.konto_gueltig_sperre",
  "policy:durchfuehrung_befunde.konto_gueltig_sperre",
  "policy:durchfuehrung_kv_eintraege.konto_gueltig_sperre",
  "policy:einsatz_kontrollen.konto_gueltig_sperre",
  "policy:erinnerungen.konto_gueltig_sperre",
  "policy:event_log.konto_gueltig_sperre",
  "policy:event_log_2026_07.konto_gueltig_sperre",
  "policy:event_log_2026_08.konto_gueltig_sperre",
  "policy:event_log_2026_09.konto_gueltig_sperre",
  "policy:event_log_2026_10.konto_gueltig_sperre",
  "policy:event_log_2026_11.konto_gueltig_sperre",
  "policy:event_log_2026_12.konto_gueltig_sperre",
  "policy:event_log_2027_01.konto_gueltig_sperre",
  "policy:event_log_2027_02.konto_gueltig_sperre",
  "policy:event_log_2027_03.konto_gueltig_sperre",
  "policy:event_log_2027_04.konto_gueltig_sperre",
  "policy:event_log_2027_05.konto_gueltig_sperre",
  "policy:event_log_2027_06.konto_gueltig_sperre",
  "policy:event_log_default.konto_gueltig_sperre",
  "policy:eventlog_archiv_marken.konto_gueltig_sperre",
  "policy:fahrgemeinschaft_fahrt_mitfahrer.konto_gueltig_sperre",
  "policy:fahrgemeinschaft_fahrten.konto_gueltig_sperre",
  "policy:fahrgemeinschaft_kv_eintraege.konto_gueltig_sperre",
  "policy:fahrgemeinschaft_probleme.konto_gueltig_sperre",
  "policy:fahrgemeinschaft_regeln.konto_gueltig_sperre",
  "policy:fahrgemeinschaft_teilnehmer.konto_gueltig_sperre",
  "policy:fahrgemeinschaft_vorschlaege.konto_gueltig_sperre",
  "policy:fahrzeug_anfragen.konto_gueltig_sperre",
  "policy:fahrzeug_dokumente.konto_gueltig_sperre",
  "policy:fahrzeug_ereignisse.konto_gueltig_sperre",
  "policy:fahrzeug_kosten.konto_gueltig_sperre",
  "policy:fahrzeug_protokolle.konto_gueltig_sperre",
  "policy:fahrzeug_versicherungen.konto_gueltig_sperre",
  "policy:fahrzeug_zuordnungen.konto_gueltig_sperre",
  "policy:fahrzeuge.konto_gueltig_sperre",
  "policy:finanz_ausgaben.konto_gueltig_sperre",
  "policy:fuehrerscheine.konto_gueltig_sperre",
  "policy:fuhrpark_kv_eintraege.konto_gueltig_sperre",
  "policy:interne_post.konto_gueltig_sperre",
  "policy:interne_post_empfaenger.konto_gueltig_sperre",
  "policy:ist_zeiten.konto_gueltig_sperre",
  "policy:kanal_kv_eintraege.konto_gueltig_sperre",
  "policy:kaskade_kv_eintraege.konto_gueltig_sperre",
  "policy:kaskade_zweige.konto_gueltig_sperre",
  "policy:kaskaden.konto_gueltig_sperre",
  "policy:konversation_teilnehmer.konto_gueltig_sperre",
  "policy:konversationen.konto_gueltig_sperre",
  "policy:koordination_kv_eintraege.konto_gueltig_sperre",
  "policy:kosten_positionen.konto_gueltig_sperre",
  "policy:kostenmodell_saetze.konto_gueltig_sperre",
  "policy:kraftstoff_anfragen.konto_gueltig_sperre",
  "policy:kraftstoff_belegverluste.konto_gueltig_sperre",
  "policy:kraftstoff_kv_eintraege.konto_gueltig_sperre",
  "policy:kraftstoff_nachrichten.konto_gueltig_sperre",
  "policy:kraftstoff_rueckzahlungen.konto_gueltig_sperre",
  "policy:kraftstoff_tageskosten.konto_gueltig_sperre",
  "policy:kraftstoff_transaktionen.konto_gueltig_sperre",
  "policy:kraftstoff_umwege.konto_gueltig_sperre",
  "policy:kraftstoff_wochen.konto_gueltig_sperre",
  "policy:kunden_katalog_preise.konto_gueltig_sperre",
  "policy:kv_dateien_stand.konto_gueltig_sperre",
  "policy:leistungsnachweise.konto_gueltig_sperre",
  "policy:ln_ablehnungen.konto_gueltig_sperre",
  "policy:ln_ablehnungsgruende.konto_gueltig_sperre",
  "policy:ln_anfrage_empfaenger.konto_gueltig_sperre",
  "policy:ln_anfrage_mahnungen.konto_gueltig_sperre",
  "policy:ln_anfragen.konto_gueltig_sperre",
  "policy:ln_dateien.konto_gueltig_sperre",
  "policy:ln_klaerung_dateien.konto_gueltig_sperre",
  "policy:ln_klaerungen.konto_gueltig_sperre",
  "policy:ln_kv_anfragen.konto_gueltig_sperre",
  "policy:ln_kv_nachweise.konto_gueltig_sperre",
  "policy:ln_zeitraum_freigaben.konto_gueltig_sperre",
  "policy:lohn_abrechnungen.konto_gueltig_sperre",
  "policy:lohn_abrechnungsstand.konto_gueltig_sperre",
  "policy:lohn_exporte.konto_gueltig_sperre",
  "policy:lohn_feiertage.konto_gueltig_sperre",
  "policy:lohn_freigaben.konto_gueltig_sperre",
  "policy:lohn_funktionszusaetze.konto_gueltig_sperre",
  "policy:lohn_klaerungsfaelle.konto_gueltig_sperre",
  "policy:lohn_konfig.konto_gueltig_sperre",
  "policy:lohn_kv_eintraege.konto_gueltig_sperre",
  "policy:lohn_nachweis_azk.konto_gueltig_sperre",
  "policy:lohn_stundensaetze.konto_gueltig_sperre",
  "policy:lohn_vma_regeln.konto_gueltig_sperre",
  "policy:lohn_zuschlagsregeln.konto_gueltig_sperre",
  "policy:lohnkosten_kv_perioden.konto_gueltig_sperre",
  "policy:lohnsatz_kv_eintraege.konto_gueltig_sperre",
  "policy:ma_bewertung_ereignisse.konto_gueltig_sperre",
  "policy:ma_checkin_status.konto_gueltig_sperre",
  "policy:ma_dokumente.konto_gueltig_sperre",
  "policy:ma_funktionen.konto_gueltig_sperre",
  "policy:ma_konten.konto_gueltig_sperre",
  "policy:ma_konto_bewegungen.konto_gueltig_sperre",
  "policy:ma_kv_qualis.konto_gueltig_sperre",
  "policy:ma_nachweise.konto_gueltig_sperre",
  "policy:ma_nicht_stoeren.konto_gueltig_sperre",
  "policy:ma_verfuegbarkeit.konto_gueltig_sperre",
  "policy:material_bestand.konto_gueltig_sperre",
  "policy:material_bewegungen.konto_gueltig_sperre",
  "policy:material_inventar.konto_gueltig_sperre",
  "policy:material_journal.konto_gueltig_sperre",
  "policy:material_katalog.konto_gueltig_sperre",
  "policy:material_kv_eintraege.konto_gueltig_sperre",
  "policy:material_qr_kategorien.konto_gueltig_sperre",
  "policy:material_rueckgaben.konto_gueltig_sperre",
  "policy:material_stammdaten_tombstones.konto_gueltig_sperre",
  "policy:material_vorschlag_entscheidungen.konto_gueltig_sperre",
  "policy:medizinisch_zugriffe.konto_gueltig_sperre",
  "policy:mitarbeiter.konto_gueltig_sperre",
  "policy:mitteilungen.konto_gueltig_sperre",
  "policy:monatsabschluesse.konto_gueltig_sperre",
  "policy:monatsabschluss_kennzahlen.konto_gueltig_sperre",
  "policy:monatsabschluss_kv_eintraege.konto_gueltig_sperre",
  "policy:monatsabschluss_verlauf.konto_gueltig_sperre",
  "policy:nachricht_lesungen.konto_gueltig_sperre",
  "policy:nachrichten.konto_gueltig_sperre",
  "policy:nachtraege.konto_gueltig_sperre",
  "policy:nachtrag_dateien.konto_gueltig_sperre",
  "policy:nachtrag_verlauf.konto_gueltig_sperre",
  "policy:notation_kv_eintraege.konto_gueltig_sperre",
  "policy:notation_regeln.konto_gueltig_sperre",
  "policy:notification_gelesen.konto_gueltig_sperre",
  "policy:notification_quittungen.konto_gueltig_sperre",
  "policy:notifications.konto_gueltig_sperre",
  "policy:papierkorb.konto_gueltig_sperre",
  "policy:papierkorb_verfallen.konto_gueltig_sperre",
  "policy:personalakte_dokumente.konto_gueltig_sperre",
  "policy:personalakte_kv_dokumente.konto_gueltig_sperre",
  "policy:plan_bloecke.konto_gueltig_sperre",
  "policy:plan_kv_index.konto_gueltig_sperre",
  "policy:plan_praesenz.konto_gueltig_sperre",
  "policy:plan_spalten_rechte.konto_gueltig_sperre",
  "policy:plan_wochen.konto_gueltig_sperre",
  "policy:planung_kv_eintraege.konto_gueltig_sperre",
  "policy:planungs_faelle.konto_gueltig_sperre",
  "policy:presence.konto_gueltig_sperre",
  "policy:profilbilder.konto_gueltig_sperre",
  "policy:projekt_anummern.konto_gueltig_sperre",
  "policy:projekt_baustellen.konto_gueltig_sperre",
  "policy:projekt_preise.konto_gueltig_sperre",
  "policy:projekt_soll_material.konto_gueltig_sperre",
  "policy:projekt_soll_stunden.konto_gueltig_sperre",
  "policy:psa_artikel.konto_gueltig_sperre",
  "policy:psa_bestellungen.konto_gueltig_sperre",
  "policy:psa_quittungen.konto_gueltig_sperre",
  "policy:push_subscriptions.konto_gueltig_sperre",
  "policy:qm_kv_eintraege.konto_gueltig_sperre",
  "policy:rechnung_handzuordnungen.konto_gueltig_sperre",
  "policy:rechnung_kv_eintraege.konto_gueltig_sperre",
  "policy:rechnung_register_importe.konto_gueltig_sperre",
  "policy:rechnung_zuordnungen.konto_gueltig_sperre",
  "policy:rechnungen.konto_gueltig_sperre",
  "policy:rechte_katalog.konto_gueltig_sperre",
  "policy:reset_protokolle.konto_gueltig_sperre",
  "policy:rest_kv_eintraege.konto_gueltig_sperre",
  "policy:role_permissions.konto_gueltig_sperre",
  "policy:sakra_kanal_dateien.konto_gueltig_sperre",
  "policy:sakra_kanal_empfaenger.konto_gueltig_sperre",
  "policy:sakra_kanal_lesungen.konto_gueltig_sperre",
  "policy:sakra_kanal_nachrichten.konto_gueltig_sperre",
  "policy:schicht_bestaetigungen.konto_gueltig_sperre",
  "policy:schicht_zeilen.konto_gueltig_sperre",
  "policy:schichten.konto_gueltig_sperre",
  "policy:schreib_quittungen.konto_gueltig_sperre",
  "policy:schulungen.konto_gueltig_sperre",
  "policy:sentinelle_konstate.konto_gueltig_sperre",
  "policy:sentinelle_kv_eintraege.konto_gueltig_sperre",
  "policy:showroom_antworten.konto_gueltig_sperre",
  "policy:showroom_beitraege.konto_gueltig_sperre",
  "policy:sicherungen.konto_gueltig_sperre",
  "policy:sonstige_antraege.konto_gueltig_sperre",
  "policy:statistik_entscheidung_verlauf.konto_gueltig_sperre",
  "policy:statistik_entscheidungen.konto_gueltig_sperre",
  "policy:statistik_kosten_aufteilung.konto_gueltig_sperre",
  "policy:statistik_kostenmodell.konto_gueltig_sperre",
  "policy:statistik_kv_eintraege.konto_gueltig_sperre",
  "policy:statistik_wirtschaftsregeln.konto_gueltig_sperre",
  "policy:stellungnahme_verursacher.konto_gueltig_sperre",
  "policy:stellungnahmen.konto_gueltig_sperre",
  "policy:steuerfall_antworten.konto_gueltig_sperre",
  "policy:tabellen_klassen.konto_gueltig_sperre",
  "policy:tankbeleg_zuordnungen.konto_gueltig_sperre",
  "policy:tankbelege.konto_gueltig_sperre",
  "policy:team_markierungen.konto_gueltig_sperre",
  "policy:todo_dateien.konto_gueltig_sperre",
  "policy:todo_mitwirkende.konto_gueltig_sperre",
  "policy:todo_nachrichten.konto_gueltig_sperre",
  "policy:todo_status_verlauf.konto_gueltig_sperre",
  "policy:todo_unteraufgaben.konto_gueltig_sperre",
  "policy:todos.konto_gueltig_sperre",
  "policy:unterkunft_belegungen.konto_gueltig_sperre",
  "policy:unterkunft_betten.konto_gueltig_sperre",
  "policy:unterkunft_entscheidungen.konto_gueltig_sperre",
  "policy:unterkunft_kandidaten.konto_gueltig_sperre",
  "policy:unterkunft_kv_eintraege.konto_gueltig_sperre",
  "policy:unterkunft_regeln.konto_gueltig_sperre",
  "policy:unterkunft_zahlungseingaenge.konto_gueltig_sperre",
  "policy:urlaub_buchungen.konto_gueltig_sperre",
  "policy:urlaub_freigaben.konto_gueltig_sperre",
  "policy:urlaub_konto.konto_gueltig_sperre",
  "policy:verlauf_domaene_recht.konto_gueltig_sperre",
  "policy:whatsapp_rueckmeldungen.konto_gueltig_sperre",
  "policy:whatsapp_rueckmeldungen_17_07.konto_gueltig_sperre",
  "policy:wiederherstellung_abbrueche.konto_gueltig_sperre",
  "policy:wochen_abschluesse.konto_gueltig_sperre",
  "policy:wochen_abschluss_verlauf.konto_gueltig_sperre",
  "policy:wochen_bestaetigungen.konto_gueltig_sperre",
  "policy:wochenplan_versand.konto_gueltig_sperre",
  "policy:zeitbefunde.konto_gueltig_sperre",
  "policy:ziele.konto_gueltig_sperre",
  "policy:zuweisungen.konto_gueltig_sperre"
 ],
 "20261111424100": [
  "funktion:konto_vor_anfrage()",
  "koerper:konto_vor_anfrage()"
 ],
 "20261111424200": [
  "policy:bestaetigung_erinnerungen.spiegel_nur_trigger_delete",
  "policy:bestaetigung_erinnerungen.spiegel_nur_trigger_insert",
  "policy:bestaetigung_erinnerungen.spiegel_nur_trigger_update",
  "policy:dokument_typen.spiegel_nur_trigger_delete",
  "policy:dokument_typen.spiegel_nur_trigger_insert",
  "policy:dokument_typen.spiegel_nur_trigger_update",
  "policy:einsatz_kontrollen.spiegel_nur_trigger_delete",
  "policy:einsatz_kontrollen.spiegel_nur_trigger_insert",
  "policy:einsatz_kontrollen.spiegel_nur_trigger_update",
  "policy:ma_dokumente.spiegel_nur_trigger_delete",
  "policy:ma_dokumente.spiegel_nur_trigger_insert",
  "policy:ma_dokumente.spiegel_nur_trigger_update",
  "policy:ma_verfuegbarkeit.spiegel_nur_trigger_delete",
  "policy:ma_verfuegbarkeit.spiegel_nur_trigger_insert",
  "policy:ma_verfuegbarkeit.spiegel_nur_trigger_update",
  "policy:medizinisch_zugriffe.spiegel_nur_trigger_delete",
  "policy:medizinisch_zugriffe.spiegel_nur_trigger_insert",
  "policy:medizinisch_zugriffe.spiegel_nur_trigger_update",
  "policy:psa_quittungen.spiegel_nur_trigger_delete",
  "policy:psa_quittungen.spiegel_nur_trigger_insert",
  "policy:psa_quittungen.spiegel_nur_trigger_update",
  "policy:urlaub_konto.spiegel_nur_trigger_delete",
  "policy:urlaub_konto.spiegel_nur_trigger_insert",
  "policy:urlaub_konto.spiegel_nur_trigger_update",
  "policy:wochenplan_versand.spiegel_nur_trigger_delete",
  "policy:wochenplan_versand.spiegel_nur_trigger_insert",
  "policy:wochenplan_versand.spiegel_nur_trigger_update"
 ],
 "20261111424300": [
  "policy:app_state.app_state_einfuegen_nur_lesbar"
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
 "20261111425300": [
  "koerper:papierkorb_plan_block_ablegen(p_block uuid, p_quelle text)",
  "koerper:plan_woche_lesen(p_tag text)",
  "koerper:plan_wochen_lesen(p_tags text[])"
 ],
 "20261111427000": [
  "constraint:push_subscriptions_archiv.push_subscriptions_archiv_grund_check",
  "constraint:push_subscriptions_archiv.push_subscriptions_archiv_pkey",
  "funktion:push_abos_archivieren(p_ids uuid[], p_grund text)",
  "index:push_subscriptions_archiv_pkey",
  "index:push_subscriptions_archiv_profil_idx",
  "koerper:push_abos_archivieren(p_ids uuid[], p_grund text)",
  "recht:push_subscriptions_archiv anon",
  "recht:push_subscriptions_archiv authenticated",
  "recht:push_subscriptions_archiv service_role",
  "spalte:push_subscriptions_archiv.abgelehnt_am",
  "spalte:push_subscriptions_archiv.archiviert_am",
  "spalte:push_subscriptions_archiv.created_at",
  "spalte:push_subscriptions_archiv.endpoint",
  "spalte:push_subscriptions_archiv.grund",
  "spalte:push_subscriptions_archiv.id",
  "spalte:push_subscriptions_archiv.profile_id",
  "spalte:push_subscriptions_archiv.user_agent",
  "spalte:push_subscriptions_archiv.zuletzt_bestaetigt_am",
  "tabelle:push_subscriptions_archiv"
 ],
 "20261111427100": [
  "funktion:konfig_read_from_setzen(p_domain text, p_wert text, p_uid uuid)",
  "koerper:konfig_read_from_setzen(p_domain text, p_wert text, p_uid uuid)"
 ]
}
```

## ANNEXE G — entrées « ausstehend » manquantes au 32b (mig32-pret + s-chantier-2), mesuré : ce sont les 4 seuls écarts de m02
```json
{
 "20261111421950": [
  "index:leistungsnachweise_datei_id_idx",
  "index:ln_zeitraum_freigaben_ln_id_idx",
  "index:rechnungen_register_zeile_id_idx"
 ],
 "20261111421960": [
  "koerper:app_state_ma_datei(p_key text, p_neu_zeile boolean, p_id text, p_name text)"
 ]
}
```
