PASSATION M10-A6 — lot A6 (t3) — donnée par l'ancien agent Fable 5.2 à 13:2x UTC, recopiée telle quelle par M10.

Branche m10/a-t3-1204, worktree /home/user/wt/t3, base ecb654f141. Clé : `netz:signal_einmal_1204`.
Rien n'est commité ni poussé par moi (HEAD = ecb654f141). Depuis ta consigne « n'écris rien », je n'ai fait que lire.

**1. Fichiers**

Finis (écrits, jamais exécutés par un banc) :
- `src/lib/zwilling/signalEinmal.js` — pur, sans import. Table des 10 types de Glocke → 9 signaux, `glockeSignal`, `glockeAusgabe`, `kanalSignal` (glocke, file, kompass, tagesbericht, todo, postfach, radar, material), `gemeinsamerStand`, `einmalFalten`, `einmalGeschwister`, `signalEinmalAnbringen`.
- `src/modules/notifications/repository.js` — UNE ligne d'accroche, juste avant `export const notificationsRepository = mitWache(...)`, marquée « lot T3 ».
- `supabase/migrations/20261204200600_netz_signal_einmal.sql` — 4 fonctions neuves + déclencheur `trg_06_netz_signal_einmal` sur `public.notifications`. Aucune fonction existante redéfinie, 0 DELETE. Jamais jouée dans PGlite par moi.
- `supabase/rollback/20261204200600_netz_signal_einmal_inverse.sql` — refuse 55000 sous clé « an ». Jamais joué.
- `src/lib/zwilling/__tests__/_signal-einmal-daten.js` — décor inventé (16 cloches, 5 lecteurs, 5 gestes).

Inachevés :
- `src/lib/zwilling/__tests__/signal-einmal-1204-aus.test.js` — le décor n'est pas déterministe (voir 2). À corriger avant toute empreinte.
- `src/lib/zwilling/__tests__/fixtures/signal-einmal-1204-aus.json` — mon empreinte (9f0d99…) ne valait rien. Le fichier porte maintenant 04f5f0…, réécrit par le successeur : je ne sais pas si elle a été prise sur le code de base.
- `src/lib/zwilling/__tests__/signal-einmal-1204.test.js` — écrit en entier, jamais lancé. Assertions non vérifiées :
  - les 9 signaux existent tous dans `signalVon` ;
  - `plan_luecke` est bien une règle hors des neuf ;
  - `sende()` accepte les adresses `dispo:kraftstoff`, `dispo:material` et `dispo` du décor ;
  - la cloche `an: "dispo"` arrive au lecteur fuhrpark (le bloc ⑧ en attend 4 `fz-tuev`) ;
  - la 4e assertion de « laquelle montrer » est mal tournée, à réécrire.
- `src/lib/zwilling/__tests__/netz-signal-einmal-1204-pglite.test.js` — pas de moi (successeur), je ne l'ai pas lu.

Pas commencés : fiche `docs/schalter/netz-signal-einmal-1204.md` ; lignes dans `docs/schalter/ETAT-CIBLE.md` et `.json` ; entrée `ausstehend["20261204200600"]` dans `supabase/baseline/manifest-abweichungen.json` ; rapport `/home/user/rapports/A/t3.md`.

**2. Bancs lancés**

Un seul :
- Commande : `EINMAL_FIXTURE_SCHREIBEN=1 TZ=UTC flock /tmp/m10-banc.lock npx vitest run src/lib/zwilling/__tests__/signal-einmal-1204-aus.test.js --maxWorkers=1`
- Fuseau : UTC seulement. Code de base (ligne d'accroche retirée, `git diff` de repository.js vide).
- Résultat : 2 rouges, 1 vert.
  - Rouge « décor stable » : deux passes sous la même carte donnent deux md5 différents.
  - Rouge « empreinte de la base » : conséquence du premier.
  - Vert « contre-épreuve AN » : sans valeur, puisque l'empreinte bouge toute seule.
- Sortie : `/tmp/claude-0/-home-user-josan-app/65137546-a10f-5c0e-b095-7bc4678846bb/tasks/b72dcckx9.output`

Le diagnostic du remplaçant (ids aléatoires nés pendant le décor) est cohérent avec ce rouge. Je n'ai pas isolé la source moi-même. Mon gel de `Date` et de `Math.random` ne suffit pas.

Jamais lancés : banc unitaire, PGlite, Berlin, voisins, build, eslint, `db-manifest vergleich`.

**3. Reste à faire, dans l'ordre**

1. Rendre le décor AUS déterministe : neutraliser dans la trace les champs aléatoires ou geler leur source.
2. Reprendre l'empreinte sur la base, ligne d'accroche retirée et `git diff` de repository.js vide, puis remettre la ligne.
3. Lancer le banc unitaire, corriger ses assertions, prouver le rouge du bloc ⑧ sans la ligne d'accroche.
4. Banc PGlite avec `weltAufbauen()` et `weltAufbauen({ohne:["20261204200600_netz_signal_einmal.sql"]})` :
   - AUS : lignes égales à la base, colonne par colonne ;
   - AN : autre type du même fait muet (`push_ergebnis 'einmal'`), même émission par autre adresse muette, plus urgente sonne, autre palier du même type sonne, sœur lue donc ça sonne, objet illisible sonne, autres types intacts, réponse de l'émetteur inchangée ;
   - égalité JS ⇔ SQL de `_von` et `_ausgabe` cas par cas ; droits ; inverse.
5. Fiche, ETAT-CIBLE (.md et .json), manifest (clés exactes de `node scripts/db-manifest.mjs vergleich`).
6. Tous les bancs en UTC et en Berlin sous flock, avec les voisins : `signal-register.test.js`, bancs notifications, `team-dispo-server/dm-stumm-pglite`, `m2-t12/t12-etat-cible-pglite`, bancs de chunks.
7. `npx vite build` (140 assets), eslint sur les fichiers neufs.
8. Commit signé M10-A6, push, rapport.

**4. Faits invisibles sur le disque**

- Mon résumé de contexte affirme que `push_ergebnis` est un texte libre et que l'enum de priorité s'ordonne info < wichtig < kritisch. Seul le `add column push_ergebnis text` (migration 20260925090000) a été revu ; mon grep de contrainte CHECK n'a rien rendu. L'ordre de l'enum n'a pas été re-vérifié.
- Le serveur ne fait taire que le push, jamais la ligne. Un autre palier du même type et une cloche plus urgente sonnent toujours.
- Seule la Glocke est accrochée (budget : 1 ligne). File, Kompass, Tagesbericht, TodoEcke, Postfach, Radar, Material n'ont que des adaptateurs purs : écart au concept à déclarer, lignes d'accroche à proposer aux propriétaires des modules.
- Chez l'Administrator, `list` brut applique déjà `faecherZusammenfassen` ; mon repli passe par-dessus. Non testé.
- Non propagés aux sœurs : `markUngelesen`, les corrections R7, « alle gelesen ».
- TodoEcke : la référence de `auto:beleg:` peut être un nom de salarié quand l'id manque (`x.id || x.mitarbeiter`). Un nom en un seul mot passerait comme objet, en mémoire seulement. À borner ou à signaler.
- `mat-nicht-erhalten-zurueck:` porte un autre type (`material_nicht_erhalten_zurueckgezogen`) : hors liste, voulu.
- Identité d'objet entre canaux prouvée par le code seulement pour stock bas, retour de matériel, Tankanfrage. Pour les ids de la file et pour Beleg (belegId ou anfrageId), pas de fusion affirmée.
- Allumage : poser la migration 20261204200600 avant la clé « an ». Aucune dépendance envers un autre lot.
- `docs/ANFORDERUNGEN-WORTLAUT.md` : lu seulement aux sections (39), (160), (164).
- Temporaire à supprimer : `/tmp/claude-0/s/978880248723/scratchpad/repository.mit-accroche.js` (copie de repository.js avec la ligne d'accroche). `tmp-t3-dump.test.js` n'est plus sur le disque.

**5. Questions ouvertes**

- Propriétaire : `fahrzeug_tuev` (« Kraftstoff-Anfrage abgelehnt: TÜV abgelaufen ») est-il bien un doublon du signal TÜV ? Cela vient de `KANAL_VORSCHLAEGE`, qui n'est qu'une proposition.
- Propriétaire / M10 : accrocher seulement la Glocke suffit-il pour ce lot, ou faut-il une ligne d'accroche par canal dans les modules des autres ?
- M3 : la valeur `'einmal'` dans `push_ergebnis` gêne-t-elle un lecteur de cette colonne (chaîne de push, System-Health) ?
- M10 : quand la cloche montrée disparaît, une sœur encore non lue prend sa place et le son d'arrivée dans l'app peut rejouer. Acceptable ?
