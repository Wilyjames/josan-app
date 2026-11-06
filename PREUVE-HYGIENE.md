# PREUVE-HYGIENE — relecture adverse LAUF 4, lot « hygiène base »

Date : 06.11.2026. Aucune connexion prod ni staging. Aucune donnée personnelle, aucun secret.

## Cible
- Branche `coord/hygiene-base`, tête relue **5b3d92f69** (= ea4108171 + 1 commit doc seul, `HYGIENE-BASE.md` +17 lignes). Base 0da52d588.
- `git diff 0da52d588 ea4108171 | git patch-id --stable` = **09ebd12c3fd0**d43e… (conforme à l'annonce).
- Fichiers : 1 doc, 3 scripts de mesure (requêtes seules), 3 bancs, 4 migrations. Aucun fichier client (App.jsx, roles.js, styles.js inchangés).
- 20260912155000 : blob 3abbfa1fb, identique à l'octet à b1213da9f. (Le numéro « 20261106155000 » de la consigne n'existe pas : c'est 20260912155000.)

## Bancs
| Contrôle | Résultat |
|---|---|
| bancs du lot sur la tête | 3 fichiers, 27/27 verts |
| mêmes bancs sans les 4 migrations (base) | 3 rouges (ordre 155000) + h6 en échec de beforeAll, 16 sautés ; p8 vert sur les deux (caractérisation, aucun code client) |
| `npm run test:db` (tête) | 825/825 |
| `liens.mjs --plan --controle` | 0 |
| `refus-motif-leer.mjs` | 0 |
| ESLint `src/__tests__/hygiene-base/` | 0 |
| `npm run build` | 0 |
| invariants | App.jsx 22520 (src/legacy/), roles.js 1901, styles.js 21440 |
| merge-tree contre 78c7a3e0d | propre (arbre 64d41e03d) ; contre 0da52d588 : propre |
| collision de numéros dans 78c7a3e0d | aucune (dernière : 20261105090200) |

## Sondes du relecteur (pglite, chaîne entière, les 3 fichiers joués deux fois)
- R1 triggers d'app_state : 52 avant, 52 après, mêmes noms, mêmes états. OK.
- R2 les 3 fonctions : `security definer`, `search_path=public, pg_temp`. OK.
- R3 **ROUGE** : `kv_auch_im_bucket` marque une clé dont l'objet de bucket a une taille différente (KV 4 o, objet 99 o → marquée).
- R4 **ROUGE** : échéance proposée d'une table sans date : posée au 01.01.2026, réécrite à date du jour + 90 à l'inventaire suivant.
- R5 deux appels de chaque fonction dans une seule transaction : OK (tables temporaires on commit drop).
- R6 grosses clés : 30 × 1,4 Mo (42 000 050 o) copiées en 85 ms, md5 à parité, second passage 0 copie (84 ms) ; marquage + inventaire 13 ms. Les fonctions ne font que SELECT sur app_state (AccessShareLock, aucun verrou de ligne).
- R7 app_state (clé, valeur, updated_at) identique après les 3 fonctions en mode réel. OK.

## Mutants SQL du relecteur (banc h6, 16 cas)
13 tués / 16 : m1 sans garde md5, m2 inventaire réécrit entscheidung, m3 sans marquage « absent », m4 la référence se marque doublon, m6 orphelins hors kv-dateien, m7 substr décalé, m8 et m9 écriture à blanc, m10 règle public, m11 grant select authenticated, m13 référence = la plus récente, m14 usage du schéma à public, m15 md5 tronqué.
Survivants :
- m5 sans `revoke … from anon, authenticated` sur speicher_befund_markieren. CORRIGÉ À LA SECONDE PASSE : ce n'est pas un trou. La chaîne retire déjà le droit d'exécution par défaut des fonctions à authenticated (20260912260000:78) et à anon (20260827140000:188). Le revoke explicite est une ceinture en plus. Mutant équivalent.
- m12 sans `set search_path` : non couvert.
- m16 le marquage réécrit entscheidung d'un constat encore présent : non couvert (le banc ne vérifie la décision que sur un constat disparu).

## Constats
- MAJEUR : 20261106150320:122 (et en-tête :25). `kv_auch_im_bucket` ne compare pas la taille, alors que l'en-tête dit « même nom et même taille » et que ce motif désigne les candidates à la future purge du KV. Scénario : en mode dual, une écriture KV réussit et l'upload du bucket échoue ; l'objet du bucket est périmé, mais la clé est marquée « candidate ». Une purge décidée sur cette table perdrait la seule copie à jour. Correction : ajouter `and coalesce((o.metadata->>'size')::bigint, -1) = f.octets` (au mieux, comparer le sha256). Sans effet tant qu'aucune purge n'existe : à corriger avant toute décision de purge, pas avant la pose.
- MINEUR : 20261106150300:107/110. Pour une table sans date (regel 'keine'), `frist_vorschlag = coalesce(v_datum, v_jetzt::date) + 90` est réécrit à chaque passage mensuel : l'échéance glisse toujours de 90 jours et n'arrive jamais. Garder la première échéance (`coalesce(a.frist_vorschlag, excluded.frist_vorschlag)`) ou partir de erstmals_gesehen.
- MINEUR : trous du banc (m12, m16, ci-dessus ; m5 est équivalent, voir plus haut).
- MINEUR (pose) : `db push --include-all` pose TOUTES les migrations locales absentes de l'historique distant. Lancer d'abord `--dry-run` et vérifier que la liste est exactement 155000, 150300, 150310, 150320.
- INFO : cron passe de 10 à 11 tâches actives (aufbewahrung-inventar, le 3 du mois à 04:17 UTC, inventaire seulement) ; à mettre à jour dans les relevés de cron.
- Compatibilité avec le client 0da52d588, avant et après la pose : aucun objet lu ou écrit par le client n'est modifié (nouveau schéma archiv, 3 fonctions réservées à service_role). 155000 ne fait rien sur une base qui a déjà la table.
- Aucun DELETE de données ; aucun droit existant retiré (archiv est un schéma neuf : aucune migration antérieure ne le crée).

## Verdict
**ACCEPTÉ** (tête 5b3d92f69 ; contenu de code = ea4108171). Le Majeur est à corriger avant toute décision de purge du KV, pas avant la pose.

---

# SECONDE PASSE (élargissement du coordinateur, 06.11 vers 19 h 45)

## ① coord/hygiene-base, tête 5b3d92f69 — puis bf0763a4f
- 5b3d92f69 = ea4108171 + `HYGIENE-BASE.md` (+17), sans code ni migration. Patch-id `--stable` depuis 0da52d588 : **05fdffc1d4a8** (conforme).
- La branche a encore avancé : **bf0763a4f** (avance rapide sur 5b3d92f69) ajoute `HYGIENE-SUITE-PLAN.md` (+39) et `scripts/v10/hygiene-base/MESURES-SUITE.json` (+15). Ce sont des requêtes seulement : aucun insert, update, delete, drop, alter, truncate, grant, revoke, create ni reset. Ni code ni migration.
- merge-tree de bf0763a4f contre 78c7a3e0d : propre.
- **VERDICT 5b3d92f69 : ACCEPTÉ. VERDICT bf0763a4f : ACCEPTÉ** (doc et requêtes seulement). Les constats de la première passe tiennent : 1 Majeur (kv_auch_im_bucket sans contrôle de taille), Mineurs R4, m12, m16, include-all.

## ② coord/hygiene-pose, tête 164a6224f (kit de pose)
- Patch-id `--stable` de 5b3d92f69 à 164a6224f : **1f1e9e64aa72** (conforme). 3 fichiers : le kit, la notice, le banc.
- Le manifeste sha256 est conforme aux 4 fichiers (0fcfe2eb4c0c, 877928348ee7, 8c0f029f5dc9, 1a823a1c6167). Ordre 155000 → 150300 → 150310 → 150320, et la version est tirée du nom du fichier.
- Bancs `hygiene-base` sur 164a6224f : 4 fichiers, 33/33 verts. liens 0, refus 0, ESLint (kit + bancs) 0, build 0. Invariants 22520 / 1901 / 21440. merge-tree contre 78c7a3e0d, 0da52d588 et bf0763a4f : propre.
- **Aucun chemin vers 20261105030100** : le kit ne joue que les 4 entrées fixes du MANIFEST (sha256), jamais le répertoire ; aucun appel à `supabase db push` ; un nom commençant par 030100 est refusé à la lecture (:52) ; après la pose, une apparition de 030100 au registre fait échouer la chaîne (:140).
- Production : refusée sans registre du staging (:99), s'il manque une version (:101), et avec `--zweimal` (:97).
- Secrets : le jeton ne vient que de l'environnement. Il ne sert que dans l'en-tête Authorization et n'est jamais journalisé (les messages d'erreur rendent le corps de la réponse de l'API, pas la requête). Les journaux ne contiennent que des comptes et des empreintes md5, aucun nom de clé ni contenu. Les refs de projet en dur ne sont pas des secrets.
- Le script en ligne de commande N'A PAS été lancé par le relecteur (même en `--trocken` : refusé par la garde de session). Seul `poser()` a été joué, en pglite.

### Mutants du kit (banc du kit, 6 cas) : 7 tués / 13
Tués : k1 garde du staging, k2 sha256, k3 saut des déjà-inscrites, k5 empreintes, k6 inscription au registre, k9 zweimal en prod, k13 registre du staging absent.
Survivants :
- k7 : la boucle de rejeu de `--zweimal` est retirée (:131) et le banc reste vert. Il ne prouve donc pas que le second passage rejoue quoi que ce soit.
- k8 : le contrôle `auth_speicher` est retiré de NACHHER_SOLL (cas négatif absent). Même constat avec une vraie migration sans son revoke et un sha recalculé : le banc reste vert, mais c'est juste, puisque les default privileges de la chaîne ferment déjà le droit (voir m5).
- k4, k10, k11, k12 : gardes de défense (030100 au registre, versions absentes après la pose, nom interdit, écart ×2) jamais exercées.

### Sonde K1 (pglite) — ROUGE
Un usager écrit une clé neuve pendant la pose (simulé : `plan:praesenz:*` après chaque inscription). Les 4 versions sont posées et inscrites, puis la chaîne s'arrête : « NACHHER : app_state ou storage a BOUGÉ : kv_n=6 (attendu 2) ».

## Constats du kit
- MAJEUR — `pose-hygiene.mjs:59-65` et `:122-123`. L'empreinte compare `kv_n` (toutes les clés d'app_state), `kv_file_n` et `kv_file_h` (toutes les file:/foto:) et `storage_n` (tous les objets) entre VORHER et NACHHER, sur une prod VIVANTE. Une présence, un envoi de pièce ou un nouvel objet de bucket pendant la pose (quelques secondes, plus deux appels à blanc qui lisent ≈ 80 Mo) donne « CHAÎNE ARRÊTÉE … a BOUGÉ ». Le code de sortie vaut alors 1 alors que les 4 versions sont DÉJÀ posées et inscrites, et le contrôle final du registre (:137-140) n'est pas joué. Faux rouge qui pousse au rollback, ou qui habitue à ignorer cette alarme. Correction : ne comparer à l'octet que ce que les migrations pourraient toucher et que la vie ne touche plus (la famille du journal, figée depuis le 02.11), plus l'empreinte des clés file: DÉJÀ présentes dans VORHER (même ensemble de clés, mêmes md5) ; noter kv_n et storage_n à titre d'information ; et dire dans le message que les versions sont posées.
- MINEUR — `:110-111`. Le fichier et son inscription partent en deux requêtes. Si l'inscription échoue (réseau), le fichier est posé sans être inscrit. Le rejeu reste sûr, puisque les fichiers sont idempotents (vérifié en première passe). Mieux : les envoyer dans une seule requête.
- MINEUR — `:100`. La garde de la production ne vérifie que la PRÉSENCE des versions au registre du staging. Elle ne vérifie ni que `--zweimal` a été joué, ni le contenu posé. Un staging inscrit par une autre voie suffit à l'ouvrir.
- MINEUR — `:83-87`. `archiv_journal_n: 0` et `archiv_speicher_n: 0` dans NACHHER_SOLL : après le geste 2 ou 3 de la notice, un rejeu du kit (pour contrôle) échoue par construction. Le dire dans la notice.
- MINEUR — banc du kit : k7, k8, k4, k10, k11, k12 ci-dessus.

## Verdicts de la seconde passe
- coord/hygiene-base **5b3d92f69 : ACCEPTÉ** ; **bf0763a4f : ACCEPTÉ** (doc et requêtes seulement).
- coord/hygiene-pose **164a6224f : ACCEPTÉ POUR LE STAGING, REJETÉ POUR LA PRODUCTION en l'état**. Rien de destructif : les migrations sont posées avant le faux rouge, et le kit n'écrit dans app_state ni dans storage. Mais son verdict en production n'est pas fiable sous trafic (K1). Lever la réserve : corriger l'empreinte, ou lancer la production dans une fenêtre sans usager ET lire un « a BOUGÉ » sur kv_n, kv_file ou storage_n comme une information, en vérifiant le registre à la main.

---

# TROISIÈME PASSE — têtes FINALES après correction (06.11, vers 20 h 15)

Cibles, conformes au message du coordinateur :
- BASE `coord/hygiene-base` **77fad088a** ; patch-id `--stable` 0da52d588..77fad088a = **2fbfc59e64d5** ✔. Elle contient e59b1f748 (R3, R4, m12, m16, C/150330), 6242a9884 (A-a rétabli) et 77fad088a (lot7:39).
- KIT `coord/hygiene-pose` **d3b78d05b** = acb047837 + fusion de 77fad088a ; patch-id du kit 77fad088a..d3b78d05b = **8e0b6e4ae284** ✔.

## Base 77fad088a
| Contrôle | Résultat |
|---|---|
| bancs `hygiene-base` + lot7 (sur d3b78d05b, qui porte 77fad088a) | 7 fichiers, 70/70 |
| sans les 5 migrations (base) | 3 fichiers rouges, 26 cas sautés |
| A-a sur le planSenden.js de 0da52d588 | rouge en ①, ⑥ (comme annoncé) ; vert sur la tête |
| tests qui lisent planSenden / state:msgs | 36 fichiers, 775/775 |
| bugs947/l01 + ext32 (ancien banc du compteur) | 52 fichiers, 411/411 |
| `npm run test:db` | 825/825 |
| liens 0 · refus 0 · ESLint 0 · build 0 | ✔ |
| invariants App.jsx / roles.js / styles.js | 22520 / 1901 / 21440 |
| merge-tree contre 78c7a3e0d, 0da52d588 et a1f95e4a4 (client en prod, train 22) | propre |
| sha256 des 5 migrations | 0fcfe2eb4c0c, a7195e2e35e5, 8c0f029f5dc9, bdd71c845202, b83661600370 (= manifeste du kit) |

**Corrections de la relecture.**
- R3 : 150320:120-127 exige la même taille ; une taille absente n'en fait pas une candidate. Ma sonde : 3 objets (taille différente, égale, absente) → 1 seul candidat. VERT.
- R4 : 150300:110-113 garde la première échéance, et une table passée sous s2 prend null. Ma sonde : 01.01.2026 gardée. VERT.
- m12 et m16 couverts par le banc.

**150330 (C, compteur du journal sans table de transition).** Même comptage que l'ancien mécanisme : deux mondes PGlite côte à côte, avec et sans 150330. Le banc du lot fait 6 cas. Mes 5 sondes donnent un état identique à chaque pas :
- P1 : un déclencheur ligne AVANT et APRÈS trg_39 réécrit app_state (imbriqué) ;
- P2 : une tranche illisible ;
- P3 : une tranche renommée en clé ordinaire (même angle mort des deux côtés : l'UPDATE ne regarde que la nouvelle clé, ce n'est pas une régression) ;
- P4 : un savepoint annulé ;
- P5 : un UPDATE à 0 ligne, suivi de deux tranches dans la même transaction.

Côté structure : 53 déclencheurs, 0 table de transition, 1 d'instruction ; les fonctions sont en security definer avec search_path, sans EXECUTE pour anon ni authenticated. Upsert mixte (insertion et mise à jour) : un seul recomptage au lieu de deux, même anzahl, aucun recomptage perdu.

Coût sur l'écriture d'une autre clé : 100 upserts de state:msgs à 475 Ko, 1 104 / 1 218 ms sans 150330 contre 1 132 / 1 119 ms avec. Neutre en PGlite. Le gain attendu (blocs temporaires de la table de transition) ne se mesure pas en PGlite : il se mesure en staging (`c-mesure-staging.sql`).

Mutants SQL de 150330 contre le banc C : 8 tués sur 10.
- Tués : c1 (WHEN neu sans tranches du jour), c2 (marque non consommée), c3 (consommateur par ligne), c4 (chemin incrémental retiré), c7 (incrémental avant consommation), c10 (sans delete), c11 (marque de session), c12 (WHEN élargi à `state:eventlog*`).
- Survivants : c8 (WHEN de l'UPDATE sur old.key) et c9 (pas de repli « retrait de server » en cas d'échec du recomptage).

Compatibilité avec le client en prod (a1f95e4a4) avant et après la pose : la fusion est propre. Le client n'écrit ni ne lit les déclencheurs ; la clé `state:eventlog_stand` garde son contenu (`anzahl`, `server`). Aucune migration de a1f95e4a4 ne touche app_state.

**A-a (planSenden.js:230 et :280-296).**
- Seule la DERNIÈRE Mitteilung « dispo » du même maId compte, et le texte porte la KW et le tag de la semaine. Deux semaines au même horaire ne se confondent donc pas.
- La cloche et waState restent calculés sur `add` entier ; la lecture se fait sur la valeur fraîche `p`.
- lot7:39 n'est pas un affaiblissement : le test exige toujours la forme fonctionnelle `setMsgs((p) => …)` (valeur fraîche, S013-4), et seule la fonction appelée change.

**Constats de la base.**
- MAJEUR DE TRAIN (pas imputable à la tête, à arbitrer au train) : `planSenden.js` entre en CONFLIT avec `coord/ma-erreichbarkeit` 1d9916f39 (tour 9, en cours) et `coord/mae-pose`. Deux morceaux sont touchés : la ligne `setMsgs` (:230, que D2 réécrit) et la fin du fichier (UNVOLLSTAENDIG contre msgsOhneGleicheWiederholung). La résolution est mécanique (garder les deux), mais le second qui fusionne doit refaire passer lot7 et A-a.
- MINEUR : c8 et c9 survivent (ci-dessus).
- MINEUR (pose) : 150330 fait des `drop trigger` sur app_state, donc un AccessExclusiveLock. Sans `lock_timeout`, une transaction longue sur app_state met toute l'app en file derrière la pose. Faire précéder le fichier de `set local lock_timeout = '5s'` dans la requête du kit.
- INFO : `coord/lenteur` porte encore `src/lib/planMitteilung.js` (c951efb61, 5a « remplace ») et son banc, branchés nulle part. C'est du code mort au train si lenteur est fusionnée ; à retirer là-bas.

**VERDICT BASE 77fad088a : ACCEPTÉ** (le conflit avec ma-erreichbarkeit est à résoudre au train).

## Kit d3b78d05b (v2)
- Manifeste de 5 fichiers ; les sha256 sont égaux aux fichiers de la tête ; empreinte du manifeste 410571f77dc67cb6. 030100 : toujours aucun chemin (lecture refusée avant le sha, :52 ; registre relu dans tous les cas, :163).
- Bancs du kit verts. Le script en ligne de commande n'a pas été lancé (garde de session) ; seul `poser()` a été joué, en PGlite.
- Mes sondes :
  - K1 (trafic pendant la pose : clés neuves, file: neuve, objet de bucket neuf, à chaque inscription) : la chaîne passe, 5 posées, marque ZWEIMAL posée. **K1 VERT.**
  - K1b : une file: présente AVANT change pendant le contrôle → « VERSIONS POSÉES : … — registre relu — ÉCARTS : … ». VERT.
  - K2 : prod refusée avec la marque d'un autre manifeste et sans marque ; acceptée avec la bonne ; 030100 absent. VERT.
  - K3 : un fichier qui échoue au milieu → ni ses objets ni son inscription (une seule requête, atomique en PGlite). VERT.
- Mutants du kit v2 (banc du kit) : 11 tués sur 15.
  - Tués : v1 (marque), v2 (file: changée), v3 (kv_n strict, l'ancien K1), v4 (ERSTPOSE), v5 (marque non posée), v6 (deux requêtes), v7 (pas de rejeu ×2), v8 (030100), v12 (version manquante au staging), v13 (absentes après la pose), v15 (écarts avalés).
  - Survivants :
    - v9 : contrôles des transitions et de c_nach retirés de NACHHER_SOLL ;
    - v10 : marque ZWEIMAL posée SANS --zweimal. Le code est juste, mais si on le cassait, la garde de la production se réduirait à un seul passage staging ; c'est le survivant qui compte ;
    - v11 : empreinte du journal non vérifiée ;
    - v14 : appel à blanc qui écrirait dans archiv.

**Constats du kit.**
- MINEUR : survivants v10, v9, v11, v14 (ajouter un cas négatif pour chacun ; v10 d'abord).
- MINEUR : une erreur PENDANT la boucle de pose (:120-124 ; K3 : « division by zero ») remonte brute, sans la liste des versions déjà posées dans ce passage. C'est le cas où le coordinateur en a le plus besoin (ex. 150330 refusé sur verrou après les 4 autres). Envelopper la boucle comme les contrôles.
- MINEUR : `lock_timeout` pour 150330 (voir la base).
- INFO : l'atomicité « fichier + inscription en une requête » est prouvée en PGlite, pas sur la Management API (non joignable ici). À vérifier au premier passage staging : un fichier qui échoue ne doit laisser aucune ligne au registre.

**VERDICT KIT d3b78d05b : ACCEPTÉ (staging et production)**, avec les mineurs ci-dessus.
