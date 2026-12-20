# BESOIN — I151b (C2-MIGRATIONS-ALLER-RETOUR, 19.12.2026) : inverses exacts des migrations du compte 2

Tête de l'essai : `reprise/pose-1218-n-essai` @ f6dfbfac68. Branche : `reprise/c2-seul-migrations-aller-retour-1219` (le banc seul).
Banc : `src/__tests__/c2-migrations-aller-retour-1219/c2-migrations-aller-retour-1219-pglite.test.js`. Il utilise le harnais de
vertretung-pglite (`migrationsListe`, `spielen`, `DECOR`), qui n'est pas modifié. Toute la chaîne est jouée en PGlite. À chaque
migration c2, le banc mesure :
- ① le schéma juste avant, puis après la migration, puis après l'inverse : celui-ci doit égaler le schéma d'avant, à l'octet.
  Sont comparés : tables, colonnes, corps des fonctions et leurs droits, policies, droits de table, de colonne et de schéma,
  déclencheurs, index, contraintes, vues, RLS, types, et les lignes de role_permissions, rechte_katalog et app_config ;
- ② la migration rejouée après l'inverse passe, et donne le même schéma qu'au premier passage ;
- ③ aucune porte de droits existante n'est modifiée ni retirée : policies, droits de table, de colonne, de schéma et de fonction,
  lignes de droits, fonctions de garde. Les ajouts sont permis ;
- ④ l'inverse existe dans `supabase/rollback/` ;
- ⑤ la migration figure dans la liste NACH de vertretung-pglite.

Pour lire tous les écarts : `C2_AR_JSON=<fichier>` écrit l'inventaire complet.

## 1. Inventaire

| migration | où | inverse | ①② aller-retour | ③ portes | ⑤ NACH |
|---|---|---|---|---|---|
| 20261219503600_v2_chat_ereignis | tête (COMPTE2) | oui | exact | aucune touchée | oui |
| 20261218595000_v2_dossier_grund (= sql-01, 506200) | tête (renumérotée par la pose m) | oui | exact | aucune | oui |
| 20261218595100_v2_r10_schicht_offen_schliessen (= sql-02, 506201) | tête | oui | exact | aucune | oui |
| 20261218595200_v2_l2_konflikt_gedeckt (= sql-03, 506202) | tête | oui | exact | aucune | oui |
| 20261218595300_v2_ueberwachung_puls_gruppen (= sql-04, 506203) | tête | oui | exact | aucune | oui |
| 20261218595400_v2_signal_marken_serverzeit (= sql-05, 506204) | tête | oui | exact | aucune | oui |
| 20261218595600_zwilling_ereignis_frist_vorwaerts (= sql-07, 506206) | tête (pose n) | oui | exact | aucune | oui |
| 20261219506300_kein_40001_entscheidung_selbst | patch `index-chaine/rn02-af04-sur-87de` | oui | exact | aucune | **non sur la tête → patch 01** |
| 20261219506301_v2_erinnerung_version_server | même patch | oui | exact | aucune | **non sur la tête → patch 01** |
| 20261219506200–506204, 506206 (sqln-01…05, 07) | `c2-patchs-en-chaine-1219`, sql-correctifs-n | oui | **NON sur n** (§2) | — | dans leur patch |
| 20261219506205_v2_dossier_zweiter_nicht_entscheider (sql-06) | `c2-f44-variante-l-1219` | oui | **NON sur n** (§2) | — | dans son patch |

Les fonctions existantes que les migrations redéfinissent ne sont pas des gardes :
- 503600 : `zwilling_ereignis_profile`, `zwilling_ereignis_titel` ;
- 506300 : `zwilling_entscheidung_entscheiden`, `zwilling_entscheidung_reservieren`, `zwilling_selbststaendigkeit_zuruecknehmen` ;
- 506301 : `v2_erinnerung_sofort_zurueckziehen` ;
- 5950xx : la fonction du correctif.

Aucune policy, aucun droit (ACL) et aucune ligne de role_permissions ou rechte_katalog n'est changé.

## 2. DÉFAUT : sqln-01…05, sqln-07 et sql-06 font double emploi sur n, et leur inverse y défait un correctif posé

Les migrations 506200–506204 et 506206 sont les mêmes correctifs que 595000–595400 et 595600, déjà sur la tête. 506205 répète
570000 (`v2_dossier_zweiter_entscheider`), déjà sur la tête. Leurs patchs s'appliquent encore sans conflit sur f6dfbfac68
(`git apply --check` = 0), donc rien n'empêche de les poser. Mesuré en PGlite, sur la tête plus ces fichiers :
- **506200** : posée, elle ne change rien (le corps est déjà là). Son inverse rend le corps d'AVANT 595000 : le correctif F40 S1
  (`grund` d'absence refusé dans un dossier) disparaît, alors que 595000 est toujours posée.
- **506201–506204, 506206** : même mécanisme. L'inverse rend le corps d'avant 5951xx–5956xx et retire les correctifs F40 S2,
  F40 S3, F39 B1, F39 B2 et F44.
- **506205** : son inverse rend le corps d'avant 570000. **La garde « zweite Person ≠ celui qui a décidé » de 570000 disparaît**
  (`zwilling_entscheidung_zweiter_setzen` ne refuse plus que `erstellt_von`). C'est une garde de droits affaiblie.

**Décision demandée (compte 1 / coordination)** : sur la pose n, ne poser ni sqln-01…05, ni sqln-07, ni sql-06. Ils sont déjà
couverts par 595000–595400, 595600 et 570000. Leurs inverses ne s'appliquent qu'à une base qui n'a pas ces migrations, c'est-à-dire
la prod d'avant m. Leur ligne dans INDEX-BESOINS-C1 est à marquer « retiré sur n (I151b) ». Aucun code à changer.

## 3. Patch `01-nach-506300-506301-sur-tete.patch` (vertretung-pglite : liste NACH seule)

Le patch `index-chaine/rn02-af04-sur-87de.patch` (506300 + 506301) ne s'applique plus sur f6dfbfac68 : il est en conflit sur
`vertretung-pglite`, `g6-inverse-gardes-1204-pglite` et `SelbstFaelle.jsx`. Il doit être régénéré par son lot.

Ce patch-ci donne la partie NACH sur la tête : 506300 et 506301 sont ajoutées entre 503600 et 510000. C'est un ajout de liste ;
l'assertion ne change pas.

Prouvé sur la tête plus les 4 fichiers SQL de rn02 (2 migrations, 2 inverses) :
- `git apply --check` = 0 ;
- sans le patch, vertretung-pglite échoue (24 tests sautés : la liste ne correspond plus) ;
- avec le patch, vertretung-pglite passe 24/24 en UTC et en Berlin, et le banc c2-migrations-aller-retour passe 55/55 en UTC et
  en Berlin.

Les autres registres de rn02 (g6 SANS_AUCH, zwei-tabs) ne sont pas couverts ici. Ils restent à recaler avec le patch rn02.

## 4. ABANDONNÉS sur n (décision COORDINATION 2) : où ils vivent, marquage, contre-épreuve

Aucun de ces fichiers n'est sur la tête f6dfbfac68. Ils vivent ici :

| patchs | branche @ sha | chemin |
|---|---|---|
| sqln-01…05, sqln-07 (506200–506204, 506206) | `reprise/c2-patchs-en-chaine-1219` @ d22dca66a7 | `docs/plan-1217/compte2/besoins/sql-correctifs-n/0{1..5,7}-*.patch` |
| sql-06 (506205) | `reprise/c2-f44-variante-l-1219` @ cb26896356 | `docs/plan-1217/compte2/besoins/sql-correctifs/06-F49-BK1-zweiter-nicht-entscheider.patch` |
| sql-06 (506205) | `reprise/c2-patchs-sql-1219` @ 9e19230f4c | même chemin |

**Marquage.** Le push direct sur ces trois branches a été refusé de mon côté : le mode automatique bloque l'écriture sur la
branche d'un autre lot. La ligne « ABANDONNÉ (I151b) … NE PAS POSER » est donc livrée en patchs, en tête de chaque LISEZ-MOI.
Chaque patch ajoute 3 lignes et ne supprime rien. `git apply --check` = 0 sur la branche nommée :
- `02-abandonne-c2-patchs-en-chaine-1219.patch` → `sql-correctifs-n/LISEZ-MOI.md` ;
- `03-abandonne-c2-f44-variante-l-1219.patch` → `sql-correctifs/LISEZ-MOI.md`, pour sql-06 seul : 01–05, 07 et pose-l/ ne sont pas visés ;
- `04-abandonne-c2-patchs-sql-1219.patch` → `sql-correctifs/LISEZ-MOI.md`, pour sql-06 seul.

**Contre-épreuve dans le banc.** Les 14 fichiers SQL abandonnés (7 migrations, 7 inverses) sont figés dans
`src/__tests__/c2-migrations-aller-retour-1219/gegenprobe/`, jamais dans `supabase/migrations`. Au bout de la chaîne de la tête,
pour chacun :
- aller puis inverse : les deux passent, et le schéma n'est plus celui de la tête ;
- puis la migration de la tête qui porte le correctif (595xxx ou 570000) est rejouée : le schéma revient à l'octet.

**Garde 570000, vérifiée explicitement.** Le corps de `zwilling_entscheidung_zweiter_setzen` doit contenir
`p_zweiter = e.erstellt_von or p_zweiter is not distinct from e.entschieden_von` :
- au bout de la chaîne de la tête : présent ;
- après l'aller-retour de 506205 : ABSENT ;
- après le rejeu de 570000 : présent.

Banc sur la branche, UTC et Berlin : 65/65, code 0, grep vide.

**Épreuve réelle.** Les 14 fichiers ont été copiés dans `supabase/migrations` et `supabase/rollback` d'une copie locale de la
tête. Résultat : **27 tests rouges sur 107**. On y trouve ① pour les 7, ⑤ (absentes de NACH), « la garde 570000 est en place au
bout de la chaîne », et la contre-épreuve. Le banc refuse donc ces patchs.
