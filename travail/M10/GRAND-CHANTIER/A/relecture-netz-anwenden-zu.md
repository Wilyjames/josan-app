# Relecture du lot 32 — `netz_steuerung_anwenden` fermée aux conditions de fin hors catalogue (M40-R17, 05.12)

**Branche relue : `m10/netz-anwenden-zu-1205` @78d84ac5f7**, base prod afd5b1e51c. 2 commits M40-NZ (f52e80c8a4, 78d84ac5f7), 7 fichiers.
Relectrice indépendante : R17 n'a pas écrit le lot 32 (D20). Textes : rapport A/netz-anwenden-zu.md, D69 de M40. Je n'ai rien corrigé.

## Verdict : **GO**

| point | constat |
|---|---|
| AUS = corps de 003700 à l'octet | 003700 est le dernier corps de `netz_steuerung_anwenden`, dans la prod comme dans l'int6 @155f393566 (aucune redéfinition par l'int6). Mon script : le corps posé, **moins le bloc de 17 lignes et la variable `v_kat`, = 003700 à l'octet** ; même en-tête (signature, volatile, definer, `search_path = ''`) ; revoke et grant identiques. Sous AUS, le bloc est sauté. Banc ③ : clé absente = résultat d'avant le lot. |
| entrées neuves ou changées seulement ; retrait permis ; inchangé sans effet ; 22023 avec le texte de T8 | Le contrôle porte sur chaque `jsonb_each(p_werte.schritt_ende)` dont la valeur **diffère** de celle en vigueur. Une entrée retirée n'est pas énumérée, donc permise. Une entrée inchangée est égale, donc ignorée. Refus en 22023, texte et `detail = 'nicht_im_katalog'` **identiques** à ceux de `netz_schritt_steuerung_ende` (T8). Le refus tombe **avant toute écriture** (avant la version, la simulation et le setter), et après le contrôle Leitung du `declare`. |
| catalogue par `to_regprocedure` et EXECUTE ; absent = tout refusé ; EXECUTE sûr | `execute 'select public.netz_schritt_steuerung_ende_katalog()' into v_kat` : **chaîne littérale fixe**, nom de fonction fixe et qualifié, **aucune entrée utilisateur dans le SQL dynamique**. Il n'est joué que si `to_regprocedure` trouve la fonction ; sinon `v_kat = '{}'`, et toute entrée neuve est refusée. Le catalogue de T8 est indexé « ablauf#nr », comme `schritt_ende` : vérifié dans 201000. Aucune copie : le banc ④ et un grep le confirment. |
| type de `schritt_ende` (contrôle en plus) | Le bloc ne joue que si `schritt_ende` est un objet. **Sonde R17** (copie temporaire du banc, retirée), clé AN, sans T8 : `schritt_ende` = chaîne, tableau `[{quelle, wenn}]`, `null` ou `7` → **22023 tous les quatre, rien n'est écrit** (UTC = Berlin). Le setter existant refuse déjà tout `schritt_ende` qui n'est pas un objet (corps 003200/003400/003900). Il n'y a donc **aucun contournement par le type**. |
| aucune fonction neuve | Une seule `create or replace` : `netz_steuerung_anwenden`. La clé est lue en ligne dans `app_config`. Banc ④ : signatures et droits identiques, une seule fonction changée. |
| inverse | La garde 55000 sous AN est **en tête** (bloc `do $inv$`) ; le corps rendu est **003700 à l'octet** (même en-tête) ; les droits sont réémis. Banc ⑤ : 55000, puis AUS = photo d'hier, puis rejouable. |
| banc : 11 tests, rouges sans le bloc | **11/11 UTC et Berlin.** J'ai retiré le bloc **et** `v_kat` d'une copie locale du fichier (restauré, aucun écart) : **4 rouges** en UTC et en Berlin. Ce sont les 3 de NZ (① refus, ② catalogue, ③ corps), plus ④ « seule netz_steuerung_anwenden change ». Ce dernier rougit parce que, sans `v_kat`, le corps redevient exactement 003700, et plus aucune fonction ne change. NZ avait dû garder la variable : c'est cohérent, il n'y a pas de défaut. |
| contrôle anticipé contre l'int6 | Je l'ai rejoué moi-même : worktree jetable à 155f393566, `merge --no-commit` de 78d84ac5f7. Les **3 conflits annoncés** (ETAT-CIBLE.json, ETAT-CIBLE.md, vertretung NACH) sont résolus ainsi : ETAT-CIBLE.json = une seule ligne `zwilling:schritt_steuerung_1204`, celle de T8 ; le .md en union ; NACH en union triée (+100800). Les 11 fichiers de NZ (T8 pglite et client, t11, verteilung, signal-regler, stufe3-vorschlag, netz-anwenden-zu, t12, vertretung, a16c-ordre-de-pose) : **130/130 UTC et 130/130 Berlin**. Rien n'est commité. |
| build D70 | Rapport NZ : les 4 VITE_SUPABASE_* factices, 0 domaine réel dans dist/, rien de dist/ commité. Je ne peux pas revérifier son dist/. La méthode décrite suit D70 ; le `env -u` des noms non suffixés est sans effet (ces variables n'existent pas dans la session). |
| clés à allumer | La section existe : une seule clé, `zwilling:schritt_steuerung_1204`, **après la pose de T8** et le GO de M3 ; allumée seule avant T8, elle refuserait toute condition neuve. C'est **complet** : la seule clé lue par la migration est celle-là. Le client n'est pas touché. Aucune donnée manquante. |

## Remarques (mineures, aucune ne bloque)
- R1. À la fusion dans l'int6, ETAT-CIBLE.json doit garder **une seule** ligne pour la clé (celle de T8, plus une phrase sur le lot 32). Sinon t12
  rougit. NZ l'a écrit ; le fusionneur doit le suivre.
- R2. Le bloc appelle `netz_motor_werte()` une fois par entrée énumérée. C'est négligeable (21 conditions au plus), et ce n'est joué que sous AN.

## Bancs R17 (`--maxWorkers=1`, flock, UTC ET Europe/Berlin)
- Sur 78d84ac5f7 : netz-anwenden-zu-1205, la sonde de type, netz-steuerung ×4 (1201, 4, 5, 6), t12, vertretung : **81/81 UTC, 81/81 Berlin**.
- Sans le bloc : 4 rouges ×2 (attendu, voir ci-dessus).
- Monde fusionné int6 + lot 32 : **130/130 UTC, 130/130 Berlin**.

## Addendum — fusion du lot 29 dans le lot 32 (M40-R17, 05.12)
**Delta relu : merge 0c3bbd76e0** (parents 78d84ac5f7 et 4291a90c71, base commune afd5b1e51c). Seul ce merge est relu.
**Verdict : GO.**
- **Aucun chevauchement de corps.** Le lot 29 (20261205100700) redéfinit `netz_steuerung_zurueck` et crée `netz_zurueck_garde_an()`. Il ne touche pas `netz_steuerung_anwenden` : aucune des migrations apportées par le merge ne la nomme. Le corps de 100800 reste donc juste, avec AUS = 003700 à l'octet (banc ③ vert).
- **Unions** (mon script, ligne à ligne, contre les deux parents) : ETAT-CIBLE.json, ETAT-CIBLE.md et manifest-abweichungen.json ne perdent **aucune ligne** d'un côté et n'en inventent **aucune**. Le JSON se lit. Chaque clé n'y a qu'**une seule** ligne : `zwilling:schritt_steuerung_1204` ×1, `netz:zurueck_garde_1205` ×1. NACH de vertretung : … 100700, 100800, trié, commentaires des deux lots gardés. `netz-echt-alles-1202` = la version du lot 29 (le lot 32 ne l'avait pas touché).
- **Bancs R17 sur 0c3bbd76e0** (`--maxWorkers=1`, flock), tous verts en UTC ET en Berlin :
  - netz-anwenden-zu-1205, netz-zurueck-garde-1205, netz-echt-alles-1202, netz-steuerung ×4 et vertretung : 115/115 ;
  - t12 : 6/6 ;
  - manifeste (rekonstruktion + releve) : 9/9.
- Clés à allumer pour le lot 32 : rien ne change, toujours la seule `zwilling:schritt_steuerung_1204`. La clé du lot 29 appartient au lot 29, déjà en prod.
