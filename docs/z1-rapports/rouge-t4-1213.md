# Rouges — tranche 4/8 (13.12.2026)

Liste : `git ls-tree -r --name-only 60650ad04d | grep -E '\.test\.(js|jsx|mjs|ts|tsx)$' | grep -v browser | sort | split -n l/8 -d` → `/tmp/sh_04`, **1282 fichiers**.
Base : `z1/zwilling-fusion-1213` à 43fec33572. Bancs lancés par paquets de 50, `--exclude '**/*-browser.test.*' --exclude '**/browser/**'`.

## Rouges trouvés (premier passage, TZ=UTC)

| Fichier | Test | Cause |
|---|---|---|
| src/lib/__tests__/wache1-jede-tabelle-sagt-ihre-klasse.test.js | garde ① « aucune table créée après la photographie ne reste sans classe » | Les 4 migrations du Zwilling du 13.12 (030000, 050000, 060000, 090000) créent 14 tables sans ligne dans `public.tabellen_klassen`. Effet réel : `werksreset()` refuse (23514, « nicht klassierte Tabellen ») pour tout profil. |
| src/lib/erfahrung/__tests__/s6-kette-erfahrung.test.js | ⑥ « seuls les trois écrans de préparation importent l'Erfahrungsgedächtnis » | `src/lib/assistent/wissen/gruppe-zwilling.js` (voix du Zwilling, Josan voll) importe `lektionenFuerLage` et `baustellenDerWoche` de `modules/erfahrung/lageQuellen.js` sans être nommé. |

Aucun rouge en TZ=Europe/Berlin (passage fait après les corrections). Aucun rouge dû à un délai.

## Corrections

| Correction | Fichier:ligne | sha |
|---|---|---|
| Migration NEUVE additive qui classe les 14 tables (on suit le modèle du Netz : réglages et journaux = `system`, état d'exploitation = `betrieb` → `zwilling_fakten`, `zwilling_fakt_klingel`, `zwilling_autonomie_messung`). `on conflict do nothing`, aucun droit ni GRANT changé, aucune donnée de paie. Les migrations posées ne sont pas réécrites. | supabase/migrations/20261213114400_zwilling_klassen_nachtrag.sql:39 | bba908c9cb |
| Inverse qui n'efface rien (retirer les classes ferait de nouveau refuser `werksreset`) | supabase/rollback/20261213114400_zwilling_klassen_nachtrag_inverse.sql:1 | bba908c9cb |
| Les 14 tables nommées dans `SPAETER_KLASSIERT` avec la migration neuve (le mécanisme prévu par le banc pour une migration déjà posée ; aucune exception générale) | src/lib/__tests__/wache1-jede-tabelle-sagt-ihre-klasse.test.js:92 | bba908c9cb |
| `gruppe-zwilling.js` nommé comme lecteur pur, avec un contrôle neuf qui fige ses deux imports et interdit le dépôt des leçons et tout import en bloc ou dynamique (comme pour la coque et l'Akte) — le garde est renforcé, pas affaibli | src/lib/erfahrung/__tests__/s6-kette-erfahrung.test.js:384 et :406 | 35630f6490 |

Bancs voisins rejoués dans les deux fuseaux : wache2-der-katalog-ist-die-kopie-der-doktrin, t38r16-klassen-in-der-migration-pglite, et les **116 bancs qui lisent le dossier des migrations ou des rollbacks** (1514 verts, 2 rouges, voir plus bas).

## Ce qui reste rouge, et pourquoi

Dans ma liste : **rien**.

Hors de ma liste, vus en rejouant les bancs des migrations (UTC et Berlin), **déjà rouges sur la base 43fec33572 sans mes changements** (vérifié dans un worktree de la base) ; ils relèvent des tranches 1 et 3 :
- src/__tests__/m2-t12/t12-etat-cible-pglite.test.js (tranche 1) — ETAT-CIBLE.json ne couvre pas 6 gardes lues par des migrations.
- src/__tests__/t18/t18-worker-tabellen-pglite.test.js (tranche 3) — ⑫ une table de plus annoncée > 256 Mo.

Sautés (2) : src/lib/zwilling/__tests__/netz-1c-deno.test.js ① et ② — sautés par conception quand Deno n'est pas installé (absent de ce conteneur). Rien de désactivé par moi.

Paie : rien touché. App.jsx, AssistentFrage.jsx, fichiers sensibles : rien touché. Aucune clé interdite allumée.

## Après la fusion de z1/zwilling-fusion-1213 (11aa36ead8)

La fusion a fait apparaître 14 fichiers rouges dans ma liste. Aucun ne venait de mes changements. Tous sont corrigés sans retirer d'assertion :

| Rouge | Cause | Correction | sha |
|---|---|---|---|
| netz-echt-schutz (746 lectures d'app_config au lieu de 14 ; 27 au lieu de 3) | **Vrai défaut de performance** : `20261213120000` (Z1 fix 4) faisait relire la clé `zwilling:alle_sinne_1213` par `netz_motor_stufe` pour chaque élément | Migration NEUVE `20261213122000_rouge_t4_alle_sinne_einmal.sql` (d'abord numérotée 700000, renommée car F2b avait déjà ce numéro) : la clé est lue dans la même requête que `netz_schutz_cache`, et `netz_motor_stufe` appelle `zwilling_alle_sinne_tx()` (le corps de 120000 à une ligne près). L'inverse rend les corps de 120000 et 000480 et n'efface rien. Banc neuf `rouge-t4-alle-sinne-einmal-pglite` (14/14) | fd9151dae5, 0a7d9308d2, 3322f1e992 |
| netz-echt-alles / -anwenden / -geld-stufe1 / -woerter, netz-motor-2, netz-steuerung, netz-paie-schritt, a16c-inverse, a16c-ordre, g6, t01 | `120000`, `122000`, `200000` (int5) et `034200` reposent des fonctions après le lot jugé, ou en dépendent | Ajouts de listes seulement (`ohne`, `INT7_NACH` dans l'ordre de pose, corps « en vigueur » en tête). **Changement sensible à signaler** : g6 ② nomme maintenant une liste fermée de 7 fonctions que ces inverses gardent (`BLEIBEN`), avec égalité exacte de cet ensemble et de leurs corps | 9f2f89de05, 3322f1e992 |
| zwilling-katalog-1204-aus, zwilling-kette-fusion-1204-aus | Empreintes « AUS à l'octet » des 5 rendus du Cockpit : la seule différence prouvée, caractère par caractère, est le lot Q9 2c14212052 (`font-size: 1.5rem` → `var(--fs-3xl)`) | Empreintes de ces rendus reprises, note `nachtrag_1213` dans les fixtures ; toutes les autres empreintes restent celles de la base | 20803f7619 |

## PORTE-2 sur la candidate (fusion de fa2d6d56e1, puis mes commits)

| Banc | Rejoué seul | Cause | Action | sha |
|---|---|---|---|---|
| okt-essai-a-blanc, ln-alt-entwuerfe-archivieren-pglite, aus-06-08-anciens-constats | verts | charge (verts seuls) | aucune | — |
| garde-p015 | vert sous `lanceur-sur.sh`, 0 tentative sortante | garde voulue, jouée comme t2 | aucune | — |
| leser-anker-poser ⑬ | rouge → vert | neuf : l'artefact `ANKER-APP-A-POSER.md` en retard sur l'arbre (compteurs d'ancres) | régénéré par son générateur | 156ed28cca |
| regelung-rendu-browser (Stammdaten chefin ×4) | rouge → vert | neuf : le banc allumait `planung:arbzg_streng`, clé verrouillée par la propriétaire (audit-fix Z1 e75909c02d) | ⑤ vérifie maintenant le bouton grisé, la note, « Jetzt: Aus. » et la clé absente au serveur ; aucune écriture | 2025743c59 |
| zwilling-jumeau-1204-e2e, zwilling-eskalation-1204 | rouges | neufs : (a) trois espaces entre deux `{…}` dans NetzCockpit l.492 (HF4) faisaient un nœud texte dans `<main>`, clé éteinte ; (b) Q9 | (a) corrigé, DOM = prod hors Q9 (prouvé) ; (b) empreintes du Cockpit, refaites par Z1 | 8013098b34 |
| n340-zwei-fragen-eine-nummer ⑮ | rouge | neuf : les 7 fichiers `n1-*.test.js` du lot N1 entrent dans la série des défauts `n<NNN>` | **non corrigé ici** : Z1 renomme ces fichiers en `reseau-n1-*` sur la candidate | — |

## Trois rouges sans propriétaire (vus sur la fusion 095a96c556)

Corrigés sur ma branche avant que Z1 ne les confie à t1 ; sur la candidate, c'est la correction de t1 qui fait foi.

| Banc | Prod 26c651ae57 | Cause | Correction | sha |
|---|---|---|---|---|
| interaktion.invalidation-clefs | neuf | `useBestaetigungRisiko.js:14` (fix 5) lit `["zwilling","verhalten","conf2"]` sans invalidation ciblée | les deux `refresh` de `bestaetigung/hooks.js` invalident aussi cette clé (clé AUS : sans effet) | 10943ab69c |
| lauf4/kontrollen ①⑦ | neuf | une ligne d'import ajoutée en l.47 de `bestaetigung/repository.js` décale les renvois de la table FAKTEN | 58 renvois décalés de +1 (prouvé par le diff), fichiers de jour régénérés | 03a3522583 |
| m2-t12/t12-etat-cible | déjà rouge (6), aggravé (17) | `ETAT-CIBLE.json` ne couvre pas 17 gardes des lots du 13.12 | 17 entrées ajoutées selon la règle du fichier (null = AUS) | 8f386a7cc1 |

## À signaler

- `docs/z1-rapports/pose-serveur-1213.md` ne liste pas encore la migration `20261213122000` (à poser après 120000).
- Paie : rien touché. App.jsx, AssistentFrage.jsx : rien touché. Aucune clé interdite allumée ; le banc regelung-rendu n'en allume plus aucune.

## Compteurs finaux

Liste entière (`/tmp/sh_04`, 1282 fichiers), repasse finale sur la tête 0a7d9308d2 (après toutes les corrections de la tranche 4) :

| Fuseau | Fichiers | Verts | Rouges | Sautés |
|---|---|---|---|---|
| UTC | 1282 | 13710 | 0 | 2 |
| Europe/Berlin | 1282 | 13709 | 1 | 2 |

Le rouge en Berlin, `netz-t14-fusion-greffen-1204-pglite` ⑧ (« un passage < 1 s »), est un délai sous charge (deux passages tournaient en même temps). Rejoué seul : 10 verts + 1 échec attendu par conception, en UTC comme en Berlin.
Les 2 sautés sont `netz-1c-deno` ①②, sautés par conception sans Deno.

Bancs netz sur la fusion candidate + t4 (69 fichiers : les 58 qui citent `netz_motor_stufe` et 11 autres) :
- UTC : 858 verts, 4 rouges ;
- Berlin : 859 verts, 3 rouges.
Ces rouges sont n340 (renommage N1 fait par Z1 sur la candidate, où n340 est vert) et des délais sous charge : `netz-echt-alles-woerter`, `netz-t14` ⑧ et `netz-geld-stufe1` ⑨. Rejoués seuls, ils sont tous verts dans les deux fuseaux (12/12, 10+1 attendu, 17/17).
