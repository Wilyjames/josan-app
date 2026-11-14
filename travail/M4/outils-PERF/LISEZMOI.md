# Outils de la fenêtre PERF — deux sondes, et ce qu'elles PROUVENT

Jetables par nature, gardées parce qu'elles portent une **preuve** : sans elles, le repreneur
devrait re-dériver deux faits qui ont chacun changé une décision. Elles ne lisent RIEN en prod :
tout se joue dans une base PGlite reconstruite depuis `supabase/migrations`.

Se lancent depuis la RACINE du dépôt (`node travail/M4/outils-PERF/<fichier>`), avec les
`node_modules` du dépôt. La seconde a besoin d'une branche qui porte la migration 433760.

## sonde-C1-role-permissions.mjs — pourquoi H10 C-1 est CLOS
Reconstruit `role_permissions` à 1 910 lignes (10 rôles × 191 permissions) avec l'index
`(permission, rolle)`, puis `explain (analyze, buffers)` sur quatre formes :

| forme | plan mesuré |
|---|---|
| ① `exists (… where rolle::text = any (…))`, SANS prédicat `permission` (la forme de la prod) | **Seq Scan**, ~19 buffers, sortie au 1er trouvé |
| ② la même, comparée sur l'enum (`rolle = any(…::rolle[])`) | **Seq Scan** quand même |
| ③ ② + un index sur `(rolle)` | **Seq Scan** quand même |
| ④ avec `permission = $1` | **Bitmap Index Scan** |

Conclusion : les 2 693 769 balayages séquentiels de la prod **ne sont pas un défaut à corriger**.
Le planificateur choisit exprès le balayage, parce qu'un `exists` sort au premier trouvé sur une
table qui tient dans ~19 buffers. La prod le confirme : 1 285 658 355 / 2 693 769 = **477 lignes
par balayage** sur 1 908 (un balayage complet systématique donnerait 5,1 milliards).
**Ne pas demander à A.mig de réécrire les corps `u2_endliste:210`, `lotb:1012`, `audit_g6:90`,
`audit_b:90` : ça ne gagnerait rien.**

## sonde-droit-execute.mjs — pourquoi 433760 porte un `grant execute` explicite
Joue toute la chaîne des migrations + le seed, lit l'ACL de
`public.kv_familien_befund_markieren(boolean)`, essaie de l'exécuter sous trois rôles, ajoute le
grant, réessaie. Mesuré le 14.11 :

- ACL sans le grant : `{postgres=X/postgres}` → le rôle de service est **REFUSÉ**
  (« permission denied for function »), comme `anon` et `authenticated` ;
- avec le grant : `{postgres=X/postgres,service_role=X/postgres}` → il passe.

Donc **les droits par défaut ne rattrapent rien** : dans tout le dépôt, les
`alter default privileges` sur les fonctions ne font que RÉVOQUER (public, anon). C'est la mesure
qui a fait trancher M4 en (a) : le grant est remis, dans la forme gardée des trois sœurs
150300 / 150310 / 150320. Le cas ⑪ du banc `h10-kv-familien-befunde-pglite` garde ce droit.

## Ce qui n'est PAS ici, et pourquoi
- Le banc de mesure H9 n'est pas un outil jetable : il est au dépôt,
  `scripts/perf/h9-mesure/mesure-ecrans.mjs` (+ `PERF.csv`, `PERF-salarie.csv`, `RAPPORT-H9.md`).
- Le kit de lecture H10 est au dépôt, `scripts/perf/hygiene-lecture/` (5 SQL + README).
- Le corps modèle de 433760 est sur le bus, `travail/M4.perf/433760-MODELE-pour-A.mig.sql`.
- Trois petits scripts d'étape (un vérificateur de migrations, un compteur de lecteurs, un
  démarrage de monde) avaient des chemins codés en dur vers un arbre de travail supprimé : sans
  valeur de preuve, non gardés.
