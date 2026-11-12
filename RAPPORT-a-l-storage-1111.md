# RAPPORT a/l-storage-1111 — A.l-storage (src/lib/storage.js et ses bancs)

Base : origin/claude/coord-trains-27-28-pamhni @2a8b95bc09 (candidate du train 30 ; le train 30 n'était pas poussé au départ).
Fichiers touchés : src/lib/storage.js, bancs neufs, 5 bancs existants portant sur storage.js. Aucun autre fichier.

## Fait
| n° | faute | commit | ce qui change | banc |
|---|---|---|---|---|
| 1 | **P091-2** (MAJEUR) storage.js:255 `versionVergessen` | 3f114cfcf, 47f7dc6ab | L'oubli retire AUSSI `spiegelstand:<clé>` (la version datée du miroir), puis relit en fond la version du serveur (valeur et version ensemble, une relecture à la fois par clé). Avant : le dépôt pré-réseau (`schreibungVormerken` :1386, `sSet` :819) reprenait la version périmée du miroir, et la saisie se garait au retour (« Jemand anderes hat inzwischen gespeichert ») sur MA propre écriture. `versionVergessen(key, false)` = l'oubli seul (banc qui tient lui-même le réseau). | src/__tests__/parcours-091-1111/plan-vorab-falsche-kollision.test.js (le .rouge du parcours repris : 2 rouges → 6 verts, 4 cas ajoutés) |
| 2 | **P020-F5** rejouée de a/rev-lib-1111 (67129d720c), aussi signalée par M2.v04 | 65c65b439 | Hors ligne (`navigator.onLine === false`), `sGet` / `sGetViele` servent tout de suite le miroir, sans attendre les trois réessais du réseau (~7 s par lecture). Jugée bonne : `onLine === false` est sûr (« pas de réseau »), le chemin pris est l'attrapeur existant. C'est la SEULE modification de storage.js sur a/rev-lib-1111. | src/__tests__/rev-lib-1111/offline-lesung-wartet-auf-wiederholungen.test.js (base : 2 rouges / 3 ; ici 3/3) |
| 3 | **F27** part storage.js (storage.js:487→491, attrapeur de `sGet`) | 127139d9f | `sGetStand(key, fb)` → `{ wert, gefallen }`, `gefallen` = null (lue) · "netz" (lecture tombée) · "sitzung" (session morte, 401). `sGet` inchangé pour ses appelants (3ᵉ argument interne). Couvre le complément du chef (401 : `leseFehlerMelden` n'est pas appelé, `leseFehlerFuer` ne voit rien). | src/__tests__/l-storage-1111/f27-sget-stand-sagt-gefallen.test.js (rouge 7/8 avant, 8/8 après) |
| 4 | **F22b** eslint (A.q-f22b) | 3d242fea8 | storage.js:437 `let ok;` (affectation morte) ; 3 bancs : noms jamais lus retirés, lignes remplacées. | `npx eslint` des fichiers : 0, sauf `'process' is not defined` (h3-backup-filet-juge:19), qui relève de la config F22b |
| 5 | **F99** (« vérifier la relecture storage.js pour W1 notation ») | — | VÉRIFIÉ à la lecture, rien à corriger : après un `sSet`, `sGet` rend la COPIE LOCALE tant que la saisie attend en file (storage.js:483 `ausstandWert`, voulu : S10 « ce qui attend de partir est ce que la personne doit revoir »), sinon la valeur du serveur (ou la valeur gardée à version inchangée, :464). La correction, s'il en faut une, est côté notation (relire après l'envoi). | — |

| 6 | **PR-off-c-01** (M2.p-off-c, HAUTE) storage.js:1029 `kontoAngleichen` | « l-storage 7 » | La saisie hors ligne du compte qui REVIENT (un autre compte est passé sur le téléphone) repart seule quand elle porte sa version attendue (`erw` da + v), n'est pas un dépôt `vorab` et n'est pas déjà retenue. Sans version attendue ou `vorab` : toujours garée `konto_rueckkehr` (H2-ter · 1 inchangé). | src/__tests__/l-storage-1111/off-c-01-rueckkehr-mit-erwartung-geht-allein.test.js (rouge 2/6 avant, 6/6) |
| 7 | **PR-verw-c-09** (M2.p-verw-c, HAUTE) storage.js `zusammenfuehrenUndSenden` | « l-storage 8 » | Porte `nachPruefungSetzen({ name, passt, pruefe })` : la règle du métier annoncée par le module rejuge la valeur FUSIONNÉE du rejeu quand un autre a écrit entre-temps ; un motif (ou une règle qui jette) GARE l'entrée (`geparkt.ursache` « regel », `geparkt.regel`), rien n'est écrit. Sans règle annoncée : chemin d'avant. | src/__tests__/l-storage-1111/verw-c-09-nachpruefung-parkt.test.js (rouge 6/7 avant, 7/7) |
| 8 | **S-INDEX-16** part storage.js (A.l-f12 / M2.s-index) | « l-storage 9 » | `sSchluesselPraefix(praefix)` → `{ zeilen: [{ key }], abgeschnitten }` : les clés d'une famille sans leurs valeurs (porte de l'hôte `schluesselPraefix` si elle existe, sinon repli sur `sGetPraefix`). | src/__tests__/l-storage-1111/s-index-16-schluessel-praefix.test.js (rouge 6/6 avant, 6/6) |
| 9 | **PR-off-l-01** (M2.p-off-l, lenteur : rejeu de la file en N² octets) | — | MESURÉE, NON CORRIGÉE (tranché). Chromium, localStorage réel : 60 entrées = 10,5 ms au total (0,18 ms par entrée), 500 entrées = 391 ms (0,78 ms par entrée), contre ≥ 50 ms de réseau par entrée. Le retrait entrée par entrée est la garantie « une saisie arrivée ne repart pas » (page fermée en plein rejeu) ; la relecture synchrone du disque est la sûreté multi-onglets (H2 · 934). Sortie réelle si la file dépasse quelques centaines d'entrées : `v2:outbox_idb` — DÉCISION DE A. | (banc .rouge de M2 : reste rouge, il borne des octets, pas un temps) |

| 10 | **PR-dispo-c-08** (M2.p-dispo-c, BLOQUANT) storage.js:829/470 | f76b7d550 | Dans un geste `sSeriell`, la version du CAS est celle de la PREMIÈRE lecture partie après l'ouverture du geste ; une relecture d'écran revenue pendant le geste range sa version à part (reprise à la fermeture si plus récente) et ne l'efface pas en tombant. Mesure avant : 1 ligne du collègue perdue par course (banc ① : CAS v2 avec liste lue en v1) ; après : CAS v1 refusé, rejeu, les 3 lignes restent. Le cas « sSet nu hors geste » du banc M2 reste rouge par construction : hors geste, rien ne dit quelle lecture a produit la valeur (contrat = dernière lecture) ; le cas par la file (sSeriell) est vert. | l-storage-1111/pr-dispo-c-08-version-der-gesten-lesung.test.js (① rouge avant) |
| 11 | **PR-ma-c-01** part storage.js | (retirée) | Corrigé par A.l-revue-a dans echtzeitAbgleich.js (report au lieu de jeter). storage.js : commentaire de la garde anti-écho mis à jour seulement ; l'export `echoFensterRest` d'abord posé est retiré (inutile). | — |
| 12 | **R24-08** (M1.r24) storage.js:888 | a2b861544 | `warSchonNetz` lu AVANT le dépôt préventif (`ausstandWert`) : la base d'une saisie sortie de la file ne sert plus. | l-storage-1111/r24-l1-basis-ueberlebt-ihren-eintrag.test.js (2 rouges avant) |
| 13 | **R24-09** (M1.r24, BLOQUANT) storage.js:469 + sGetViele | a2b861544 | Lecture périmée (partie avant notre écriture) → relue UNE fois (sGet ; sGetViele renvoie la clé par sGet). Hors clés à porte de ligne : là, le contrat K2 (umzug/kern-schreib-zeile-pglite (y)/(k2)) veut la lecture d'avant — sans cette borne, 2 rouges. | r24-l1-veraltete-lesung-neue-version.test.js (2 rouges avant) |
| 14 | **R24-10** (M1.r24) storage.js:501 | a2b861544 | Rouverte sans réseau : la saisie en file passe devant le miroir. | r24-l1-kaltstart-offline-wartende-eingabe.test.js |
| 15 | **PR-off-l-01 complément** (M2.p-off-l) | a2b861544 | Les quittances du rejeu partent d'avance, 6 en vol (`QUITTUNG_PARALLEL`), au lieu d'une devant chaque envoi : N allers-retours séquentiels en moins (500 entrées à 100 ms : ~50 s de moins, estimé). Réécriture de la file : refus MAINTENU (garantie d'arrivée), sortie `v2:outbox_idb` = décision de A. | pr-off-l-01-quittung-vorab.test.js (en vol max 1 avant, ≥2 après) |
| 16 | **PR-off-l-03** src/AuthGate.jsx:616/648 (attribué par A) | a2b861544 | Lecture du profil tombée SANS statut HTTP (status 0) ou rejetée : la mémoire de l'appareil est essayée (même chemin que le veilleur/mode avion). Une réponse du serveur passe telle quelle. | pr-off-l-03-netz-tot-gedaechtnis.test.js (3 rouges avant) |
| 17 | **F22b** sim5-journal (7 erreurs) | a2b861544 | `const S/V = await import(…)` → `await import(…)` (effet gardé, ligne remplacée). eslint 0. | sim5 7/7 |
| 18 | **PR-tl-l-03** (M2.p-tl-l) storage.js sKopf | l-storage 15 | La tête d'une clé en vol se partage (copie par appelant) ; 3 appels simultanés = 1 requête. | pr-tl-l-03-kopf-im-flug-geteilt.test.js (3 requêtes avant) |

## Rendus « FAUTE » envoyés (fichiers d'autres propriétaires)
- F27 part src/lib/files.js:195 → A.l-revue-b (qui a déjà `getFileStand` par `leseFehlerFuer` ; accord tenu, trou « session morte » signalé, `sGetStand` offert).
- PR-off-c-01 part src/components/OfflineLeiste.jsx:295 → M1.c-components (une saisie garée n'a aucune sortie en ligne sur l'écran Mitarbeiter).
- PR-verw-c-09 part src/modules/fahrgemeinschaft/repository.js:1670 → M1.c-flotte (annoncer `pruefeKollision` à la porte ; mêmes règles à annoncer pour fuhrpark.zuordnen, kraftstoff.annehmen).
- S-INDEX-16 part src/supabase.js → A.l-supakv (`window.storage.schluesselPraefix`, clés seules).
- F23/F27 signal pour `kv.readWeek` (src/data/repositories/planung.js) → A.l-f19 : `sGetStand().gefallen` (son `leseFehlerFuer` ne voit pas le 401).

## Tranché sans le propriétaire (PROTOCOLE §5)
- P091-2 : relecture de fond (une lecture `app_state` par clé primaire par écriture du plan par la porte D9) plutôt qu'une fonction SQL neuve qui rendrait la version KV : aucune migration, aucun geste serveur. Par analogie avec EXT-19 (« valeur et version viennent ensemble du serveur »). Reste fermé en cas d'échec : un AUTRE qui écrit après la relecture → la saisie reste garée (cas ⑤) ; relecture tombée → rien ne part à l'aveugle (cas ⑥).
- Limite connue, dite : si la page s'en va AVANT que la relecture de fond ait répondu, le dépôt part sans attente et se gare encore (fenêtre = un aller-retour réseau au lieu de toute la durée jusqu'à la lecture suivante). La fermer tout à fait demande que `plan_woche_schreiben_zeile` rende la version KV écrite (fonction SQL, schéma : décision de A).
- PR-off-c-01 : H2-ter · 1 gare l'entrée au retour du compte parce que « sans `erw`, la valeur du collègue est écrasée sans regard » (PLAN H2-TER point 1). Avec `erw`, l'envoi conditionnel et la fusion protègent comme pour toute saisie hors ligne : elle repart seule (ordre de le propriétaire 16.10 / 22.10 cité dans OfflineLeiste.jsx:282-293 : « tout doit se faire automatiquement »). Rien n'est retiré à H2-ter pour les entrées sans version.
- PR-verw-c-09 : porte annoncée par le module (par analogie avec `zeilenTuerSetzen`), fermée en cas d'échec ; « Prüfen & senden » reste la sortie (la personne décide).
- PR-off-l-01 : fonction avant lenteur (voir ligne 9).
- F27 : lecture sœur plutôt que `sGet` qui lève (36 appels de `getFile`, la plupart sans `catch`).

## Chiffres avant / après
- P091-2 : saisies garées à tort au banc 2/2 → 0 ; coût +1 lecture par écriture D9.
- P020-F5 : lecture hors ligne ~7 s (réessais) → < 1 s ; 25 clefs de démarrage ~35 s → < 1 s (banc, horloge simulée).

## Migrations
Aucune.

## Bancs (codes nus)
- Liste complète (`git grep -l "lib/storage"` + noms storage/sget/sset/outbox/offline/kollision/file + h2 + h2bis + bancs neufs), 751 fichiers @127139d9f : **code 1** — 748 verts, 1 sauté, 2 rouges : src/__tests__/w4/r34-kraftstoff-ein-schreiben-je-geste-pglite.test.js (1) et r34-kraftstoff-geste-unter-einer-sekunde-pglite.test.js (4), **rouges à l'identique sur la base 2a8b95bc09** (rejoués dans un arbre de la base : 5 rouges), pas de storage.js. 8909 tests verts, 5 rouges, 5 sautés.
- Bancs du poste seuls @3d242fea8 : parcours-091-1111 + h2bis-7 + l-storage-1111 + rev-lib-1111 + agenten-speicher-kollision + h3-module + perf-0311/journal-rejeu + lot-h : **code 0**.
- `npm run build` @127139d9f : **0**.

## Défaut de forme, dit
Le commit 3f114cfcf (poussé avant la consigne du chef) porte une ligne Co-Authored-By et un lien de session. Non réécrit (aucun force-push). Les suivants n'en portent pas.

## POINT D'ARRÊT (relève, 11.11 ~10:10Z)
- Train 30 fusionné (fc69de5aa, sans conflit). Wagon 3 : n° 10 à 18 ci-dessus, poussés.
- Série large (745 fichiers, liste = celle du point ci-dessous + l-storage-1111 + sim5) @a2b861544 : **code 0** — 744 verts, 1 sauté, 8864 tests ; `npm run build` : **0**.
- RESTE : RENDU wagon 3 à A.chef-lib (bus) ; rien d'autre reçu.

## POINT D'ARRÊT précédent
ARRÊT ordonné par le chef (sauvegarde et relève, 08:48Z). Tout est commité et poussé ; aucun travail en cours dans l'arbre.
- Wagon 1 RENDU (bus 20261111T083522Z-A_l-storage-A_chef-lib-8nt4) : P091-2, P020-F5, F27, F22b, F99 vérifiée — série complète 751 fichiers @127139d9f : 748 verts, 2 rouges de la base (r34-kraftstoff), build 0.
- Wagon 2 FAIT ET POUSSÉ, PAS ENCORE RENDU : PR-off-c-01, PR-verw-c-09, S-INDEX-16 (parts storage.js), PR-off-l-01 mesurée et refusée. Bancs du poste (l-storage-1111 4 fichiers 27 tests, h2, h2bis, h2ter : 44 fichiers 205 tests) : code 0 ; eslint de storage.js et des bancs neufs : 0.
- RESTE À FAIRE par la relève : (1) rejouer la série complète sur la tête (liste : `git grep -l "lib/storage" -- src/__tests__ src/lib/__tests__` + noms storage/sget/sset/outbox/offline/kollision/file + src/__tests__/h2, h2bis, l-storage-1111, rev-lib-1111, parcours-091-1111, hors *.rouge) et `npm run build` — la série lancée sur cette tête n'avait pas rendu son code à l'arrêt ; attendu : les 2 seuls rouges r34-kraftstoff de la base ; (2) écrire le RENDU du wagon 2 au chef ; (3) à l'INFO « TRAIN 30 en prod » : git merge de origin/coord/train-ecrans-5 ; (4) suivre les réponses de A.l-revue-b, A.l-f19, A.l-supakv, M1.c-components, M1.c-flotte, M2.p-off-l.
- Fautes reçues NON TRAITÉES (arrivées pendant l'arrêt, non lues en détail, non accusées) : 20261111T084743Z-M2_p-off-l-A_l-storage-c8i6 (PR-off-l-01 complément : rejeu séquentiel, 2 requêtes par entrée, 500 entrées = 9,9 s — à relire contre ma mesure et mon refus) ; 20261111T083907Z-A_q-f22b-A_l-storage-y98c (F22b eslint, reroutage lib : 7 erreurs).
