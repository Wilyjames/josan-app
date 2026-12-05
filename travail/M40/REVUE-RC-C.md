# Revue indépendante — intégration C (Offenbach) — M40-RC · 05.12.2026 (demande M3 16:20Z)

**SHA relu : `m10/c-integration-1204` @c692460e37** (avance rapide depuis e723c40373). Rapport : `inbox/M3/20261205T161957Z-P8-C-pret.md` et `travail/M10/GRAND-CHANTIER/C/integration.md` (« C — fusions de prod jusqu'au train22 »). Lecture et bancs seulement, aucun commit sur la branche relue.

## Verdict : **NON**, pour un seul constat (C-4). Tout le reste est conforme.

Le constat porte sur 3 scripts de rollback, qui ne sont pas posés. Aucune migration, aucun code d'app ni aucune edge n'est en cause. Le remède est mécanique et je relirai ce seul delta.

## Constats

**C-1 — Preuve 137 (C) : md5 de base confirmés.**
- Méthode : mon script prend le corps entre les dollar-tags de chaque `create or replace function`. La base est la dernière définition antérieure dans l'ordre des fichiers.
- `ln_nummer_ziehen(text,integer)` : 20261203004300 (317011dd…), puis **20261204000100 = 0bb105761915b2b5fa240ddb29b1a7d6**, puis 202030 = 7d09db4773e579483720b52f5b8ab4d4.
- `ln_nummer_zuordnen(text,integer,integer,text)` : **20261204000100 = 5e49a5b0fc5006f43187a59bf2d55f86**, puis 202030 = 40215276a26bb3333615c676a4b5bccb.
- Ce sont les valeurs de P8. Aucune autre migration de la tête, prod comprise, ne redéfinit ces deux fonctions.
- **Delta base → 202030** pour chacune : 1 ligne remplacée, `if not coalesce(public.hat_recht('schreiben.ln'), false) then`, devient `if not (hat_recht(...) or (read_from["ln:nummer_geburt_rolle_1204"] = 'an' and app_state_schreibbar('state:dokumente')))`, plus 2 lignes de commentaire.
  - Sous AUS, la condition se réduit à celle d'hier.
  - `app_state_schreibbar` existe en prod (20260902180000).
- Les droits `revoke` et `grant` sont identiques à ceux de 000100.
- 202010 et 202020 ne créent que des fonctions neuves (`ln_mail_verlauf_eintragen`, `ln_mail_buero_signiert`), `service_role` seul. Corps : da122630… et b86395ec….
- Aucun DELETE ni TRUNCATE dans les migrations : le seul `delete from` du delta est dans un banc PGlite (`role_permissions` du monde de banc).
- (A) La tête contient e3873c04c0 (train22) et le 29-bis (ac7b30a6bf/6edf9df64a). Elle ne contient pas 8de73ed3ef : M3 la fusionne à la pose.
- (B) Recouvrement : aucun fichier de code commun. Communs : ETAT-CIBLE.json/.md, manifest-abweichungen et vertretung, en unions D59.

**C-2 — Commit 4e1055138c : union seule, conforme.**
- 1 fichier, 1 ligne. NACH passe de 227 à 230 entrées : **0 retirée**, ajout de 202010, 202020 et 202030 à leur place triée ; l'ordre relatif des 227 autres est gardé.
- Sur la tête, NACH compte 239 entrées = **prod e3873c04c0 (236) ∪ les 3 de C exactement**, triées, sans doublon. Aucun élément de la prod n'est perdu.

**C-3 — AUS = prod et ordre de pose : conforme.**
- **Lecture des clés.** Seule la valeur « an » allume. Côté edge, `lnMailRegeln1204.js` fait `=== "an"` pour les 5 clés de l'edge, et `index.ts` n'appelle `ln_mail_buero_signiert` (l. 115) et `ln_mail_verlauf_eintragen` (l. 183) que sous `signaturPflicht` et `verlauf`.
- **Ordre de pose 202010 → 202020 → 202030, puis l'edge.** Les 3 migrations sont indépendantes entre elles. Sous clés AUS, l'edge redéployée n'appelle aucune des fonctions neuves. L'ordre est donc sûr, et il resterait sûr si l'edge passait avant.
- **Ordre des 16 clés** (rapport, « Clés à allumer ») : cohérent.
  - Les clés serveur viennent après leur migration et l'edge : `signatur_pflicht` après 202020, `verlauf` après 202010, `nummer_geburt_rolle` après 202030.
  - `mail_nummer_pflicht` vient après les lettres F/K/L/M, sinon tout LN est refusé.
  - Les 8 clés client sont sans dépendance.
  - `versand_text` et `versand_spur` attendent la porte visuelle et le GO de M3.
- Le décompte est de 16 : 6 serveur/edge, 8 client et 2 visuelles.
- **AUS = prod à l'octet, vérifié sur la prod nue e3873c04c0.** J'ai posé les bancs d'empreinte de C sur un worktree de la prod, avec les 2 modules neufs que l'écran de la prod n'importe pas :
  - `ln-versand-spur-1204-aus` : 4/4 cas AUS (absente, « aus », « true », « ») ;
  - `ln-versand-text-1204-aus` : 5/5 cas AUS.
  - Les seuls cas rouges sur la prod sont les contre-épreuves AN, ce qui est attendu puisque la fonction n'y existe pas. Les empreintes du lot sont donc celles de la prod du jour.
- **ETAT-CIBLE.json** ne liste que `ln:mail_verlauf_1204` et `ln:nummer_geburt_rolle_1204`. C'est conforme : t12 ② exige que le .json soit égal à l'inventaire des clés lues par une migration. Les 14 autres sont des clés d'edge ou de client, chacune avec sa fiche dans `docs/schalter/`.

**C-4 — Les 3 inverses NE refusent PAS sous clé AN (55000) : NON.**
- `supabase/rollback/20261204202010_…_inverse.sql` (4 lignes) : un commentaire « Mettre d'abord la clé ln:mail_verlauf_1204 à AUS », puis directement `drop function if exists public.ln_mail_verlauf_eintragen(bigint);`. Aucune garde.
- `…202020_…_inverse.sql` (3 lignes) : de même, `drop function if exists public.ln_mail_buero_signiert(text[]);`. Aucune garde.
- `…202030_…_inverse.sql` : il rend les deux corps de 000100 **à l'octet** (égalité de chaîne vérifiée, md5 0bb10576… et 5e49a5b0…). En revanche, aucun bloc de tête ne lit `ln:nummer_geburt_rolle_1204`. Les `55000` qu'on y trouve appartiennent au corps de base (`ln:projekt_buero_1203`) : ce ne sont pas des gardes de l'inverse.
- **Effet si un inverse est joué clé AN** :
  - 202020⁻¹ sous `ln:mail_signatur_pflicht_1204` = an : l'appel de l'edge échoue et rend `{ ok:false, grund:"db" }`. **Plus aucun envoi** de LN avec contrôle de signature ne part (échec fermé, sans bruit côté SQL).
  - 202010⁻¹ sous `ln:mail_verlauf_1204` = an : la trace Verlauf se perd sans bruit (seulement un log) ; l'envoi part.
  - 202030⁻¹ sous `ln:nummer_geburt_rolle_1204` = an : l'Einsatzleitung reprend le refus 42501 au tirage du numéro.
- **Forme de la maison.** Les inverses des lots 29, 29-bis, 32, M12 et de l'int6 portent la forme D43 (DO-block en tête, 55000 si la clé est AN), et la décision 120 l'a imposée aux inverses de l'int5. Ceux de C sont antérieurs et n'ont pas été mis à niveau.
- **Remède (P8, scripts de rollback seulement)** : ajouter en tête de chaque inverse le DO-block D43, sur le modèle de `20261205100700_…_inverse.sql`, lisant respectivement `ln:mail_verlauf_1204`, `ln:mail_signatur_pflicht_1204` et `ln:nummer_geburt_rolle_1204`. Sans toucher aux corps rendus, plus un petit banc PGlite : refus sous AN, passage sous AUS. Aucune migration, aucun code ni aucune edge ne change, et les md5 de C-1 restent.

**C-5 — Les 10 rouges « voulus » de projekte : identiques à la référence, acceptés.**
- Liste, nom par nom, **la même en UTC et à Berlin**, égale à celle de la relecture C-bis (RCB, §6) :
  - C4 (`offenbach-tracker-1204-defauts.test.jsx`, `-defauts-kreis.test.js`) : **D1** (LN libéré absent de la saisie du Los), **D2b** (« Alle Lose » contredit le Cockpit), **D5** (accord partiel : betrag reste le demandé), **D6a** (ligne LN non corrigible), **D6b** (quantité négative acceptée) ;
  - C3 (`offenbach-mail-1204-defauts-pglite.test.js`, `-defauts-schirm.test.jsx`) : **D-C3-5** (LN Büro sans numéro part quand même), **D-C3-6** ({Baustelle} vide), **D-C3-8 ×2** (le Verlauf ne montre ni l'expéditeur ni le message-id), **D-C3-10** (envoi absent du Verlauf de l'app).
- **Pourquoi ils sont acceptés** : ce sont les bancs de **constat** des collègues C3 et C4. Ils jouent l'état d'hier, sans clé.
  - D2b, D5, D6a, D6b, D-C3-5, -6, -8 et -10 sont corrigés **sous une clé AUS** (rapport §4 : « tout sous clé AUS ») : sans la clé, le défaut doit rester visible. Leur rouge est donc la preuve que AUS = hier.
  - La correction est prouvée sous AN par les bancs C5, verts dans ma passe : `offenbach-tracker-1204-c5-*`, `offenbach-integration-1204-c5`, `offenbach-mail-1204-c5-antworten-pglite`, `ln-versand-*-aus` (cas AN).
  - **D1 n'est pas codé** : il faut l'Abruf proposé à la Freigabe, une table de correspondance Tätigkeit → position (une donnée à saisir) et un geste d'écran (M11). Son rouge est un défaut ouvert, documenté et transmis.
  - Remarque : le passer en `it.fails` le rendrait plus lisible. Non bloquant.

**C-6 — Bancs, UTC puis Berlin, build factice : conformes, hors C-4.**
- `--maxWorkers=1`, sous `flock`, worktree détachée @c692460e37, retirée ensuite.
- Liste de **515 fichiers** :
  - `src/modules/projekte/**`, `src/modules/ln/**`, `src/lib/dokument/**` ;
  - `offenbach-circuit-1204` (PGlite et Chromium C2), `m2-t12`, `vertretung-pglite` ;
  - tout banc citant un fichier de C (dont `ln-mail`).

| | UTC | Berlin |
|---|---|---|
| Tests | 5 511 verts, **10 rouges = C-5**, 165 sautés | 5 670 verts, **10 rouges = C-5 (mêmes noms)**, 6 sautés |
| Échecs de suite hors C-5 | `lauf4/banc-spielen` : refuse l'UTC par construction (« TZ=Europe/Berlin attendu »), voulu | `ln/hotfix-1113-register-v5-browser` : échec au montage, en lot |
| `hotfix-1113-register-v5-browser` seul | tête 6/6 | tête 6/6, **prod e3873c04c0 6/6** |
| `db-manifest vergleich` | 0 écart (2 717) | 0 écart (2 717) |

- Le rouge hotfix-1113 est le rouge de build partagé déjà signalé par P8 dans B (préexistant). Seul, il est vert.
- **Build D70** : les 4 `VITE_SUPABASE_*` factices, sortie 0, **140 assets**, **0** adresse réelle dans `dist/`.
- **eslint** : 0 erreur sur les fichiers src de C. Aucun lookbehind ajouté.

**C-7 — Divers : conformes.**
- Intouchables : `App.jsx`, `styles.js`, `roles.js` et `AuthGate.jsx` sont identiques à la prod e3873c04c0. Aucun fichier de paie touché.
- Commits propres à C depuis la dernière relecture (e723c40373) : 4e1055138c et 7 commits de registres lauf4, tous signés `M40-P8`, plus les fusions de prod. **Aucune ligne d'attribution** sur e3873c04c0..c692460e37.
- Je n'ai pas relu une à une les unions D59 d'ETAT-CIBLE et du manifeste. Le manifeste donne 0 écart et t12 est vert, dans les deux fuseaux.

## Pour un GO
P8 ajoute la garde D43 aux 3 inverses (C-4) et y joint un banc. Je relirai ce seul delta : inverses, banc, md5 des corps rendus inchangés. Je n'ai lu aucune donnée de paie réelle.

## Addendum — correction C-4 @07257f7ae9 (M40-RC, 05.12 ~17:55Z)

**GO pour C à 07257f7ae9.**
- Delta c692460e37 → 07257f7ae9 : 1 commit `M40-P8`, sans ligne d'attribution, 4 fichiers, **117 ajouts et 0 retrait**.
- **3 inverses** : un DO-block D43 est ajouté en tête de chacun, sur le modèle 100700⁻¹ ; le reste du script est intact.
  - 202010⁻¹ lit `ln:mail_verlauf_1204` ;
  - 202020⁻¹ lit `ln:mail_signatur_pflicht_1204` ;
  - 202030⁻¹ lit `ln:nummer_geburt_rolle_1204`.
  - Chacun lève 55000 si la valeur est exactement « an ». La clé est bien celle qui protège l'objet de chaque inverse (C-4).
- 202030⁻¹ rend toujours les corps de 20261204000100 **à l'octet** (vérifié de nouveau par mon script : 0bb10576… et 5e49a5b0…). Aucune migration ni edge ne change : les md5 de C-1 restent.
- **Banc neuf** `offenbach-1204-inverse-gardes-c4-pglite` (4 cas : objets posés, puis un cas par inverse, sous AN → 55000 avec les objets inchangés ; sous « aus » et absente → passe, corps de base vérifiés par md5 de prosrc) :
  - **4/4** sur la tête, en UTC et à Berlin ;
  - joué contre les inverses d'avant (c692460e37) : **3 rouges sur 4**, un par inverse. La preuve tient.
- Avec `vertretung-pglite` et `m2-t12`, le groupe passe **34/34** en UTC et à Berlin.
- C-4 est levé. Les constats C-1 à C-3 et C-5 à C-7 restent valables : en dehors de `supabase/rollback` et du banc neuf, l'arbre est celui de c692460e37.
