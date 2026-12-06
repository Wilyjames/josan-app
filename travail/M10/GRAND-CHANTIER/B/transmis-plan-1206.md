# M10-P — mission 21, points 1, 2, 3 et 8 (défauts transmis par l'audit des circuits, équipe B) — 06.12.2026

Branche `m10/b-transmis-plan-1206` @bfe15e2bf5, base = prod 4673161e5a (S80 ; front prod inchangé après les lettres LN, VERROU-POSE 05:40Z).
Arbitrage App.jsx : « oui de principe » de M3 (inbox/M10/20261206T060002Z-M3-reponses-D1-mission21.md, 06:00Z) ; le oui final se donne hunk par hunk à la pose.
Aucun défaut n'était déjà corrigé sur 4673161e5a (code actuel relu, git log -S sur chaque ligne).

| # | défaut | statut | commits | banc (rouge avant → vert après) | clé AUS |
|---|---|---|---|---|---|
| 1 | App.jsx:1700-1714, relecture temps réel tombée (`.catch(()=>undefined)`) → semaine retirée de l'écran | **corrigé** (App.jsx l.9, l.1703, oui de principe M3) | 929f6ebe6a (garde, lib), e768f9c6f3 (App.jsx) | `src/lib/__tests__/m10p-plan-rt-lesefehler-1206.test.js` : exécute les VRAIES lignes d'App.jsx ; rouge 1/10 avant la ligne d'App.jsx, vert 10/10 | `planung:rt_lesefehler_behalten_1206` |
| 2 | App.jsx:8194/8200 (uebAusfuehren), « ⇄ Übertragen » vers ≥ 2 jours avec un materialweg coché : index `material:i` décalés | **corrigé** (lib : variante d'un seul appel, quand le materialweg est coché AVANT, même vers 1 jour ; App.jsx l.9, 8194 ×2, 8200 : les 3 boucles) | 49d5ddd527 (lib + uebPostenFuer), bfe15e2bf5 (App.jsx) | `src/lib/__tests__/m10p-uebertragen-material-index-1206.test.js` : rejoue la vraie boucle d'uebAusfuehren ; rouge 2/12 avant, vert 12/12 | `planung:uebertragen_material_index_1206` |
| 3 | App.jsx:2286 persistAll, `writeIndex(d.weeks.map(...))` : une semaine non chargée sortait de `plan:index` (**priorité M3**) | **corrigé** (planung.js fin du fichier : `writeIndex(tags,{vereinigen:true})` relit l'index serveur ; App.jsx l.2286 passe `vereinigen` sur les écritures partielles addWeek/copyWeek ; écritures entières = remplacement, comme hier) | 7843a515bd (planung.js), ab4cb67825 (App.jsx) | `src/data/__tests__/m10p-index-vereinigen-1206.test.js` : vraies lignes de persistAll contre le dépôt réel ; **la semaine non chargée reste dans plan:index** ; rouge 3/14 avant la ligne d'App.jsx, vert 14/14 | `planung:index_vereinigen_1206` |
| 8 | main.jsx:137-140, pagehide `{once:true}` coupe `reg.update()` aussi à l'entrée au bfcache | **corrigé** (prouvé sur les vraies lignes de main.jsx : pagehide persisted puis pageshow persisted → 0 vérification ; main.jsx modifié sur place, aucune ligne décalée ; module `src/modules/pwa/bfcachePruefung.js`) | 1ce3a1bd1b | `src/modules/pwa/__tests__/m10p-bfcache-update-pruefung-1206.test.js` : rouge 2/7 sur 4673161e5a, vert 7/7 | `pwa:update_pruefung_bfcache_1206` |

## Ce qui attend M3
- **Oui final hunk par hunk** sur les 5 lignes d'App.jsx (toutes remplacées sur place, 22520 lignes gardées) : l.9 (imports), l.1703 (pt 1), l.2286 (pt 3), l.8194 et l.8200 (pt 2). `_patchStand.js` : `App.basisSha256` réépinglé (d5eca4d19a…), commentaire sur la ligne, comme M12 lot 3 D9 et josan-vorwarnen.
- Relecture K1 (condition de M3), puis pose ; les 4 clés restent AUS, M3 allume (fiches `docs/schalter/<clé>.md`, une ligne chacune dans ETAT-CIBLE.md, section « Mission 21 »). Aucune migration, aucun calcul de paie touché.
- Écran AUS : identique à l'octet (AUS : la garde rend toujours vrai, `uebPostenFuer` rend `posten` lui-même, `writeIndex` appelle la porte d'hier avec la même promesse, `{ once: true }`).

## Bancs
- Les 4 bancs neufs, avec app-kopplung, f23b, aenderung-uebertragen et uebertragen-ersetzt : **83/83 en UTC et 83/83 à Berlin** (après le dernier commit App.jsx). Rouge prouvé sur la base 4673161e5a (worktree à part) : 11 rouges sur 24 (les 4 fichiers), et les témoins AUS reproduisent les défauts sur le code de la base.
- Voisins des fichiers touchés (1 980 fichiers : tout banc qui cite App.jsx, main.jsx, planung.js / writeIndex / plan:index, aenderungUebertragen, _patchStand, ETAT-CIBLE, plus src/modules/pwa ; navigateur exclu), --maxWorkers=2 :
  - **UTC : 1 968 fichiers verts sur 1 980 (6 skipped) ; tests : 21 024 verts, 4 rouges, 10 expected fail, 196 skipped (21 234).** Les 6 fichiers rouges sont **identiques sur la base** 4673161e5a (rejoués là-bas : mêmes 6 fichiers, mêmes 4 tests) : `w2-datenschicht` P04 ×2 (carte des clés), `perf-0511/diagnose-register-projektion-lecteurs` ②, `t44-i1/i1-fehlerklartext-deckt-die-module`, `lauf4/banc-spielen` (exige Berlin par conception), `m8-nuit-1121/cmp-paie-nov-pglite` (hook à 20 s, temps), `parcours-015-1111/tl-antraege-schirm` (garde du lanceur). Aucun rouge neuf.
  - **Berlin : 1 970 fichiers verts sur 1 980 (6 skipped) ; tests : 21 189 verts, 4 rouges, 10 expected fail, 31 skipped (21 234).** Les 4 fichiers rouges (`w2-datenschicht` P04 ×2, `perf-0511/diagnose-register-projektion-lecteurs` ②, `t44-i1/i1-fehlerklartext-deckt-die-module`, `parcours-015-1111/tl-antraege-schirm`) sont **identiques sur la base** 4673161e5a, rejoués à Berlin : 4 rouges, les mêmes. `lauf4/banc-spielen` et `cmp-paie-nov-pglite` sont verts à Berlin. Aucun rouge neuf.
- Aucun test affaibli, aucune borne relevée, aucun it.fails touché.

## Hygiène
- eslint : 0 sur tous les fichiers touchés, sauf App.jsx, dont les 3 erreurs et l'avertissement préexistants (l.127, 4492, 10203, 10231) sont identiques avant/après.
- Aucun fichier évité par P8 touché (netz-vorschlaege, netzVerbindungen, netzVorschlaege, drahtT15bis). Aucun intouchable touché hors App.jsx (sous le oui de principe de M3). Pas de build (réservé à un autre agent). KW49 et Plansperre : rien.
