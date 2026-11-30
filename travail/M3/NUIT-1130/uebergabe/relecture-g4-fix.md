# Relecture indépendante G4-fix — état de passation (30.11.2026, ~19:35 UTC)

Branche relue : `origin/m3/v4-g4-fix` @ c3a41caa4b (fusion train58 a7aed44721, puis 198600 / 198700).
Worktree détaché sparse : `/home/user/wt-g4fr` (node_modules en lien). Fichiers de travail : `/tmp/claude-0/-home-user-josan-app/9ca9b0bc-a9bd-5e71-a51c-1b02f8e529bd/scratchpad/g4r/`.
Aucun commit, aucun push, aucune pose, aucune écriture en prod. Aucun correctif en cours (rien à pousser sur m3/v4-g4-fix2 pour l'instant).

## Déjà vérifié

### 1. 198600 sous AUS — identique à l'octet : OK (analyse statique + sonde)
- Corps extraits et diffés (`g4r/e6_old|new|inv.sql`, `be_*`, `bep_*`) :
  - e6 : seuls ajouts = (a) hors garde, `gesendet` ôté de v_daten (`nullif(v_daten - 'gesendet', '{}')`), (b) comparaison du contenu `daten - 'gesendet'` des deux côtés (garde jsonb_typeof = 'object'), (c) clause de résurrection `v_1064 and excluded.gesendet non nul and différent`. Le `do update set` et l'`insert values` sont inchangés.
  - meneurs : une seule ligne changée chacun (ajout de `'gesendet', to_char(... UTC ...)` dans p_daten). Sous AUS, retiré par e6 → daten écrit = `{erinnerung}` / `{erinnerung, weekTag, maId}` comme avant ; comptes rendus inchangés.
  - Sous AUS, clause (c) fausse ; clause (b) équivaut à l'ancienne tant qu'aucune ligne ne porte `gesendet` → un upsert sur une ligne ouverte identique ne la touche pas (WHERE faux : ni update, ni updated_at, ni re-push).
- md5 des corps du dépôt : 198000/150200/180100 = d5ca3aa0… / a527b175… / c0358aca… ; 198600 = 118627f2… / f3154aa4… / 51af1348… (= en-tête) ; inverse = d5ca3aa0… / a527b175… / c0358aca… (IDENTIQUE à 198000, aucun DELETE/DROP, aucun comment touché).
- Sonde prod (lecture seule, agrégats) : md5 prod e6 d5ca3aa055e8360f4b952b9f837130f0, bestaetigung_erinnern a527b17598ce4dd346d725804e19e145, bestaetigung_einsatzplanung_erinnern c0358aca02374b203f663d29cad0562c = attendus. Attributs prod : SECURITY DEFINER, volatile, search_path=public, pg_temp, ACL {postgres=X, service_role=X}, owner postgres ; en-têtes de 198600 et de l'inverse identiques (create or replace + même revoke ; commentaires des meneurs conservés).
- Sonde prod : 0 notification avec `daten ? 'gesendet'`, 0 daten non objet ; 26 lignes bestaetigung-erinnerung (3 ouvertes), 168 bestaetigung-ep (18 ouvertes). Clés : 1064 = an ; meneurs_1130 absente ; uebergabe_am_garde_1130 absente.
- Appelants d'e6 (grep migrations) : 040000 dok_ablauf (s.daten), 040100 unterweisung (s.daten), 040200/050100 LN (x.daten || erinnerung), 150350/150351 push_fehlt, 402130 notify_auto (aufgabeId/auto ou dok s.daten || auto), 101000 abgelehnt (weekTag/maId), 131000/133000 eskalation ('{}'). Aucun littéral `'gesendet'` comme clé de daten ailleurs (grep), aucune donnée client ne l'écrit (grep src) ; prod confirme 0 ligne.

### 2. 198700
- Corps diffé contre 198300 (`g4r/u_old|new|inv.sql`) : seul le bloc de garde change (raise → neutralisation + `new.value := jsonb_set(new.value::jsonb,'{todos}',v_ug)::text` si v_uneu). Sous AUS : bloc entier sauté, aucune réécriture (vérifié aussi en PGlite minimal : texte stocké = texte écrit).
- md5 : prod e9b988855a386712fc48c35553363dda = 198300 ; 198700 = e845d491… (= en-tête) ; inverse = e9b98885… ; en-tête de fonction identique (md5 ef9cf675… ×3) ; commentaire prod md5 f4464c59… = 198300 = inverse.
- Déclencheurs app_state (sonde) : avant trg_18 seulement des gardes ; après trg_18 : listen_wache, version_halten (WHEN évalué sur NEW modifié), kv_blob_aus, stempel ; AFTER (signal, kv_spiegel, kv_lese_form, kv_zeilen_form, papierkorb…) voient la valeur neutralisée → cohérent.
- **RÉSERVE trouvée (sous AN seulement)** : la réécriture passe par jsonb → TOUT le document state:koordination est re-sérialisé (ordre des clés jsonb, séparateurs « , » / « : » avec espaces). Démontré : `node g4r/pg/t.mjs` → écrit `{"todos":[{"id":"t1","titel":"A","besitzerRolle":"lohn",...}],...,"berichte":{"zz":1,"a":2}}`, stocké `{"todos": [{"id": "t1", "titel": "A", "uebergabeAm": ..., "besitzerRolle": "lohn"}], ..., "berichte": {"a": 2, "zz": 1}}`. Pas de perte de champ. La fusion client (storage.js `gleichwertig` = JSON.stringify(kanonisch)) est insensible à l'ordre ; aucun hash de texte dans schreib_quittung. Prod : state:koordination n'est PAS aujourd'hui au format jsonb (8 todos, 0 avec uebergabeAm). Précédent connu : 20261130122000 (réordonnancement jsonb → révision de trop en projektierung). Critère « ordre des clés, format JSON » NON tenu sous AN → réserve, sans effet à la pose (clé absente).

### 3. Fusion train58 : OK
- merge-base(train58, v4-g4) = 16041bcb1c. `git diff origin/m3/train58 HEAD --name-only` : uniquement fichiers G4/G4-fix (migrations 198000–198700 + inverses, bancs v4-g4/v4-g4-fix, fiches schalter, quittungAuto + 3 écrans, ereignisse.js, ajustements de bancs NACH/SPAETER). Seuls fichiers touchés des deux côtés : ETAT-CIBLE.json (ajouts G4 seulement, train58 intact) et vertretung-pglite.test.js (liste NACH : 198000–198700 insérés entre 197000 et 230300, rien de train58 perdu).

## Correctif livré (≈ 20:40 UTC)
- Branche `m3/v4-g4-fix2` @ 4d75be7f77 (depuis c3a41caa4b), poussée. Worktree `/home/user/wt-g4fr2`.
- 198700 : `new.value` recomposé sur le TEXTE écrit (json_each / json_array_elements avec ordinalité) ; seuls les uebergabeAm neutralisés changent ; retenu seulement si `v_utxt::jsonb` = `jsonb_set(new.value::jsonb,'{todos}',v_ug)`, sinon repli jsonb (clé todos en double…). md5 APRÈS = 11c70efdfab251c72c5fa1b9743c3596 (en-tête + fiche mis à jour). Inverse inchangé (198300).
- Banc `v4-g4-fix/uebergabe-am-neutralisieren` : nouveau test « texte gardé à l'octet » (rejeu update/upsert + toute la matrice) + AUS texte = écrit. Avec fix2 : 9/9 ; avec le 198700 de c3a41 : 1 rouge (le nouveau) ; G4FIX_OHNE=1 : 5 rouges.
- Attention : pendant ~1 min (≈ 20:36 UTC) le fichier 198700 du worktree de banc `/home/user/wt-g4fr` a porté la version fix2 (restaurée ensuite) : un banc lancé dans cette fenêtre a pu jouer fix2.

## Bancs / build (≈ 20:50 UTC)
- Build (worktree fix2, front identique à c3a41) : OK, dist/assets = 140 (≤ 140, à la limite).
- fix2, 26 fichiers (v4-g4*, w4-reihenfolge, t12-etat-cible, vertretung, gf03, eskalation, koordination pglite) : 26/26, 197/197.
- Grand banc c3a41 (581 fichiers, `g4r/banc.txt`) en cours ; échecs vus jusqu'ici, tous PRÉEXISTANTS sur train58 d1b7a5e9be (rejoués dans `/home/user/wt-g4fr-t58`) : hotfix28-auto-erinnerung ⑤ (texte « Noch offen » daté), audit-e3 / audit-e6 « script trocken » (×1 chacun).

## Clôture (19:46 UTC)
- Grand banc c3a41 : 581 fichiers, 575 verts, 2 sautés, 4 rouges, tous PRÉEXISTANTS sur train58 d1b7a5e9be (rejoués à l'identique) : hotfix28-auto-erinnerung ⑤ (date), audit-e3 et audit-e6 « trocken » (docs/BUSINESS-AUDIT-* absents du checkout sparse), m2-s-komm/lot2-glocke (230300 : team_tausch_lesen_seite absente du monde du banc). Tests : 3 rouges, 4746 verts.
- Worktrees /home/user/wt-g4fr, /home/user/wt-g4fr2 et /home/user/wt-g4fr-t58 retirés. Branche m3/v4-g4-fix2 @ 4d75be7f77 sur origin.
- Rien ne reste à faire pour cette relecture.

## Verdict final
GO avec réserves pour c3a41caa4b. 198600 est identique à l'octet sous AUS ; les md5 de départ sont conformes à la prod ; les inverses ramènent exactement à 198000 et 198300 ; la fusion train58 est propre ; le build sort 140 assets.
Réserve : sous AN, le 198700 de c3a41 réécrit tout le document dans l'ordre jsonb. Le correctif est sur m3/v4-g4-fix2 (md5 après = 11c70efd…). Recommandé : poser fix2 à la place de c3a41 (même 198600, même inverse). Sinon, intégrer fix2 avant d'allumer koordination:uebergabe_am_garde_1130.
