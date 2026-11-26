# RENDU M9 · lot Signale (m9/tb-schrift2, depuis df25e5eebc)

Ordre de M8 : bus n1ik (tableau validé, migration neuve, note grise Aufgabe, réserve useC2Quellen). App.jsx : non touché. Paie : rien.
Aucun fichier de style du design touché (tagesbericht.js, MeinTagesbericht.jsx, TeamCockpit.jsx : bus p1m6).

## 1. Tableau signal → fonction → Aufgabe (38 lignes)
- `vorrat.js` : `VORRAT_STANDARD` = les 38 lignes de `travail/M8/signale/mapping-signale.json`, telles quelles, dans l'ordre (les 27 de T2 §4.3, puis les 11 des fiches C2). `aufgabe` null = « ohne feste Aufgabe », voulu (5 lignes).
- `signale.js` : `SIGNALE_C2` = les 11 lignes C2 de cette table (`SIGNALE_C2_TYPEN`). `SIGNAL_VORSCHLAEGE` = la table entière, `quelle` standard/c2. Une proposition dont l'aufgabe est null ne porte aucun avertissement.
- Migration neuve `20261126250000_tagesbericht_vorrat_standard_reell.sql` :
  - garde P0001 si `tagesbericht_vorrat_standard()` est absente ;
  - recrée la fonction dans la forme de 210000 ②bis à l'octet (sql, immutable, `search_path ''`, service_role seul). Seule la constante change.
  - Aucune table, aucune donnée, aucun DELETE, aucun droit neuf.
- Inverse `supabase/rollback/20261126250000_…_inverse.sql` : le bloc de 210000 à l'octet.
- md5 (migration / inverse) : cdf50e3ccd37 / d619ab2a0485.
- `manifest-abweichungen.json` : `koerper:tagesbericht_vorrat_standard()` accepté pour 250000. vergleich : **0 écart**.
- **À noter pour la pose** : comme l'original de 210000, la fonction n'est PAS SECURITY DEFINER. C'est une constante immuable, réservée à service_role et lue par les RPC definer. La forme est gardée à l'identique, et le banc ⑥bis le vérifie.
- Ordre de pose : après 240000, avec le client du même lot.
- Les 20 listes PGlite excluent 250000 du monde (ordre de pose).

## 2. Note grise pour l'Aufgabe (Signale.jsx, clé design)
- Une PROPOSITION dont la tâche manque au Stamm affiche `Aufgabe nicht im Stamm — ohne feste Aufgabe` en gris (`data-warnung="aufgabe_fehlt"`).
- Une ligne POSÉE dont la tâche est archivée reste en rouge.
- Clé design AUS : le span rouge d'hier.
- Captures `docs/tagesbericht/captures-signale2/` (démo, clés design + signale + vorrat), bureau 1500 et téléphone 390, vorher/nachher :
  - 38 lignes, **0 rouge**, 36 notes grises, 0 chevauchement, aucune page plus large que l'écran ;
  - la démo garde ses ids d'hier (disposition, abrechnung, verwaltung), d'où 33 « Vorschlag nicht im Stamm ».

## 3. Réserve m3/tb-app2 : useC2Quellen (src/hooks/useC2Quellen.js)
- `useQueries` sur un tableau FILTRÉ : seules les requêtes allumées sont montées.
- Clé AUS : ni observer ni entrée de cache sur material, fuhrpark, sonstige_antraege et LV. Leur donnée retrouve le cycle d'hier (gcTime).
- Mêmes clés, mêmes fonctions et mêmes options pour les requêtes allumées ; c2Abfragen et les droits sont inchangés.

## Bancs
- `vorrat.test.js` : la jumelle est lue dans la DERNIÈRE migration (250000) ; 38 lignes, 27 réelles + 11 C2, aucune paie, 5 aufgabe null.
- `vorrat-pglite.test.js` :
  - ⑥ : le monde sans 250000 = le littéral de 210000 (27) ;
  - **⑥bis** : garde P0001 (transaction annulée), serveur = `VORRAT_STANDARD` sur les 38 lignes, rejouable, même forme et mêmes droits, seule la constante change, inverse = 210000 à l'octet et rejouable.
- `signale.test.js`, `signale-ansicht.test.jsx`, `wochen-vorrat.test.jsx` : adaptés aux fonctions réelles. Dans signale-ansicht, la fonction « disposition » de la démo prend l'id réel « einsatzleitung » ; la démo elle-même est inchangée.
- `m9-signale-zeile.test.jsx` : ⑤ (note grise Aufgabe ; posée et archivée : rouge ; null : rien) et ⑤bis (design AUS).
- `c2-quellen.test.jsx` ⑤ : clés AUS → 0 requête et 0 observer ; profil sans droit → 0 ; une clé AN → la seule requête material/inventar.

## Suite et build (tête 2ef64fb6a6)
- Modules (tagesbericht, lib, hooks, dispoteam, notifications, todo, fuhrpark, kraftstoff, material, anforderungen, projekte, antraege) : **1666 fichiers, 18241 verts, 2 skipped, 0 rouge**.
- `src/__tests__` : 8 rouges vus, TOUS rouges aussi à df25e5eebc (rejoués sur un worktree de df25e5eebc) — voir « Ouvert ».
- `vite build` : OK. Lint des fichiers touchés : aucune erreur. vergleich : 0 écart.

## Mutants (tous rouges, puis restaurés)
- Note grise Aufgabe retirée (Signale.jsx) → m9-signale-zeile ⑤.
- `ohneAufgabe` forcé à faux (signale.js) → signale ② et m9-signale-zeile ⑤.
- useC2Quellen d'hier (5 useQuery montées avec enabled) → c2-quellen ⑤ (3 cas) et ④.

## Ouvert (hors lot, préexistant : rouges aussi à df25e5eebc)
- `perf-0511/diagnose-register-projektion-lecteurs` ② : `MeineDaten.jsx` (fe179c1fe6, G1 R2) nomme deux fichiers `.json` non épinglés dans PFADE.
- `lauf4/kontrollen` ①, `lauf4/liens` ⑦ ⑧, `lauf4/leser-anker-poser` ⑬, `v10.loi` ③c : fichiers générés en retard sur leur source.
- `m8-nuit-1121/zuruecknehmen-glocke-tabellen-pglite` : dépend de la date (« Die Schicht ist vorbei »).
- `rechte/zurueck-auf-27-10-entscheide-pglite` ③ : note du hotfix des droits du 24.11.
- Aucun de ces fichiers n'est touché par ce lot.

droits : code sur m9/tb-schrift2, aucune pose ; aucune donnée personnelle
