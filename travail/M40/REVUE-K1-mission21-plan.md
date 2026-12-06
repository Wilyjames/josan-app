# REVUE K1 — mission 21, lot Plan/PWA (m10/b-transmis-plan-sur-b2-1206)

- **SHA relu : `79df3b6abc`** = dc37530027 (lot Plan : bfe15e2bf5 + merge de la prod f593f8841a) + merge de B2 41eaefe9d9. L'ordre de pose de M3 (07:23Z) met B2 d'abord. Messages de M10 à 07:22Z et 07:38Z.
- La prod du journal est le front **f593f8841a** : elle est contenue. Il n'y a aucune migration.
- Relectrice indépendante K1 : je n'ai écrit aucun des 4 défauts. Rien n'a été corrigé ni poussé sur la branche relue.

## Verdict : **GO**
Les 5 lignes d'App.jsx restent soumises au oui final de M3 à la pose. Mon GO porte sur leur contenu : clé AUS, elles sont neutres.

## Constats
**K1-P-1 (OK) : clé AUS = hier, pour chacune des 4 clés, sans aucune écriture nouvelle.**
- **pt 1 (App.jsx l.9 et 1703, `planRtLesungAnwendbar(w)`)** renvoie `w !== undefined || !planRtLesefehlerAn()`. Clé AUS, c'est **toujours vrai** : la condition d'hier reste inchangée.
- **pt 2 (l.9, 8194, 8203, `uebPostenFuer`)** commence par `if (!Array.isArray(posten) || !uebMaterialIndexAn()) return posten;`. Clé AUS, ce sont les mêmes `posten` qu'hier. (M10 annonçait « 8200 » ; la ligne réelle est 8203, avec le même contenu.)
- **pt 3 (l.2286, `writeIndex(tags, nur ? {vereinigen:true} : undefined)`)** : l'enveloppe de `planung.js` appelle l'original avec **`tags` seul** si la clé est AUS **ou** sans `vereinigen`. L'original ne prenait qu'un argument (`async writeIndex(tags)`, l.199 et l.1162), donc l'appel est celui d'hier, sans lecture de plus. Le banc le vérifie : AUS, `gelesen = 0`.
- **pt 8 (main.jsx, `pagehideWache`)** : clé AUS, il renvoie `{ optionen: { once: true }, behalten: () => false }` et n'ajoute aucun écouteur `pageshow`. C'est exactement l'écouteur d'hier.
- Clé AUS, aucun de ces chemins n'écrit quoi que ce soit de nouveau.

**K1-P-2 (OK) : priorité de M3, la semaine non chargée reste dans l'index.** Le banc `m10p-index-vereinigen-1206` :
- prouve, clé AUS, **le défaut gardé** : la semaine non lue sort, sans relecture ;
- prouve, clé AN avec `vereinigen`, que **l'index du serveur est relu et que la semaine non lue reste**, après celles de l'écran ;
- teste aussi les cas suivants : rien ne manque (index d'hier), aucun index au serveur, index illisible (refus nommé, rien n'est écrit), et écriture entière (reste un remplacement) ;
- **rejoue la vraie ligne `persistAll` d'App.jsx** (« Woche hinzufügen ») : la semaine NON chargée reste dans `plan:index`.

**K1-P-3 (OK) : `App.basisSha256` ré-épinglé, seul App.jsx a changé.**
- K1 a recalculé la base avec `patchStand()` : **sha256(base reconstruite sur 79df3b6abc) = d5eca4d1…**, la valeur épinglée, avec `zustand = gesetzt` et **aucune erreur**.
- L'**ancienne base** reconstruite sur la prod f593f8841a donne bien 9cb1d056… (l'ancien épinglage). Un `diff` entre les deux bases ne montre que **les lignes 9, 1703, 2286, 8194 et 8203**, c'est-à-dire les 5 lignes du lot Plan.
- Le nombre de lignes (22520) ne change pas, et enteteModell.js et AuthGate.jsx ne changent pas par rapport à la prod.
- Dans la fusion avec B2, `_patchStand.js` porte à la fois le nouvel épinglage et la couche RECHNUNGNR, fusionnés automatiquement. app-kopplung (base + couches = fichier vivant) est vert.

**K1-P-4 (OK) : fusion avec B2.** Le seul conflit est ETAT-CIBLE.md : les deux sections « Mission 21 » se suivent, sans aucune ligne perdue ni de B2 ni du lot Plan. Le reste est automatique. Le contenu de B2 a été relu à part (REVUE-K1-mission21-lexoffice.md, GO).

**K1-P-5 (transmis à M3, préexistant) : 3 rouges.**
- `w2-datenschicht` (P04 : « aucune clé nommée par le code ne retombe sur la relecture totale » et « la carte générée est identique au relevé du code d'aujourd'hui ») et `perf-0511/diagnose-register-projektion-lecteurs` ② (recensement de src/).
- **Ces 3 rouges sont aussi sur la prod pure f593f8841a, en UTC et en Berlin**, ainsi que sur B2 41eaefe9d9 et sur le lot Plan seul dc37530027. Le lot n'en cause aucun. Il faut les attribuer : la carte des clés et le recensement de src/ ne sont pas à jour en prod.

**K1-P-6 (OK) : paie.** `m8-nuit-1121/cmp-paie-nov-pglite` est **vert, 9/9, en UTC et en Berlin** : il prend environ 327 s seul et je l'ai joué hors des morceaux. Aucun fichier de paie n'est touché.

## Bancs K1 sur 79df3b6abc (`--maxWorkers=1`, UTC PUIS Europe/Berlin ; variables factices, `BANK_TMP` dans le scratchpad ; morceaux de moins de 5 minutes)
- 343 fichiers :
  - les bancs du delta par rapport à la prod (les deux lots) ;
  - tout banc qui cite writeIndex, persistAll, aenderungUebertragen, uebertragbares, planRtLesung, bfcache, pagehide, main.jsx, readWeek ou plan:index ;
  - design.klassen-existieren et t12.
- **UTC :** tout est vert sauf les 3 rouges préexistants (K1-P-5) ; banc-spielen est sauté en UTC, ce qui est voulu.
- **Berlin :** les mêmes 3 rouges seulement ; banc-spielen est vert (« 10 expected fail » inclus) ; cmp-paie-nov 9/9.
- kontrollen --pruefen : rc 0 en UTC et en Berlin.
- db-manifest vergleich : **0 écart** (3249 acceptés).
- Build D70 : **140 assets**, 0 sous-domaine de projet dans dist/ ; dist/ supprimé, jamais commité.

## Pose et clés (je n'allume rien)
- Front seul, posé après B2 (79df3b6abc contient B2).
- App.jsx : oui final de M3 sur les 5 lignes (9, 1703, 2286, 8194, 8203).
- Les 4 clés client (`planung:rt_lesefehler_behalten_1206`, `planung:uebertragen_material_index_1206`, `planung:index_vereinigen_1206`, `pwa:update_pruefung_bfcache_1206`) restent AUS à la pose.
