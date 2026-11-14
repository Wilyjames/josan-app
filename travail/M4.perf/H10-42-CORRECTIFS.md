# H10 · train 42 — LISTE DES CORRECTIFS (préparation, aucun code)

Fenêtre PERF (M4), 14.11.2026 16:5xZ. Décision M4/CTRL 16:44–16:45Z : la part KIT
est faite au 40 ; la part CORRECTIFS est au 42, portée par PERF, le SQL par A.mig
(numéro **20261113433760**, réservé pour H10, NUMEROS l.212 — absent de toute branche).
Règle M4 tenue partout ici : **0 DELETE, on marque, on ne purge pas.**
Rien n'est codé avant les chiffres du kit. Banc rouge d'abord.

## 0. Ce que le kit doit jouer, et dans quel ordre

Les 5 fichiers de `scripts/perf/hygiene-lecture/` (tous `begin transaction read only`
+ `statement_timeout 15s` + `lock_timeout 2s` + `rollback`), staging d'abord, rôle postgres :

    01-tailles-retention.sql → 02-stockage-double.sql → 03-index.sql → 05-pgss-cron-plan.sql → 04-annulations-temp-schema.sql

**Pourquoi 05 avant 04** : `05 · 5.0` dit où vit `pg_stat_statements` (attendu :
schéma `extensions`). `04 · 4.3` et `05 · 5.1/5.2` écrivent `extensions.pg_stat_statements`
en dur. Si 5.0 répond autre chose, remplacer le préfixe dans 04 et 05 avant de les jouer
(avec `ON_ERROR_STOP=1` le fichier s'arrêterait sinon — sans rien écrire, la transaction
est en lecture seule).

## 1. VERDICTS SUR LES CHIFFRES (kit joué par M4 le 14.11 à 16:57Z, staging + prod)

Six des huit points du registre se ferment sur les chiffres. Les verdicts, un par point :

| point | verdict | le chiffre qui tranche |
|---|---|---|
| index `role_permissions` | **CLOS** | index posé et utilisé (83 173 parcours) ; les 2 693 769 balayages viennent d'une autre forme, et aucun index ne peut les retirer — voir C-1 |
| rétention app_state | **correctif** (le seul) | 71 Mo pour 459 lignes, dont 216 Ko de données : tout est du TOAST. 41 Mo ont déjà leur règle (150310) ; le reste n'en a aucune — voir C-2 |
| stockage en double | **geste seul** | 16 Mo de doublons exacts dans le KV ; 50 Mo de `file:`/`foto:` à la fois dans le KV (73+14 clés) et dans le bucket (88 objets, 50 Mo). 150320 couvre tout |
| index jamais utilisés | **CLOS** | 20 index, le plus gros 768 Ko, les autres ≤ 112 Ko : ~1,3 Mo sur 469 — voir C-3 |
| le plan relit la semaine | **CLOS** | 10 221 appels à 3,4 ms = ~35 s cumulées — voir C-4 |
| fichiers temporaires | **correctif, pas mon couloir** | 224 Go en 35 249 fichiers ; 1er écrivain l'UPDATE d'app_state, 94 577 appels / 13 Go = 144 Ko l'appel — voir C-5 |
| 17 600 annulations/jour | **non calculable** | 494 198 / 7 041 973 = 6,56 %, mais `stats_reset` est null : aucun taux par jour n'est démontrable |
| 95 rechargements de schéma | **ne se reproduit pas** | le compteur dit **4** `notify pgrst, 'reload schema'` |

### C-1 · index role_permissions — CLOS, et la demande de réécriture est RETIRÉE
D'abord la piste : `exists (select 1 from role_permissions where rolle::text = any (…))`
**sans prédicat `permission`** — aucun index (permission, rolle) ne peut la servir. Quatre
corps la portent au gel : `20261031171600_u2_endliste_unterschrieben.sql:210`,
`20261103171100_lotb_dokumente_blob_nachzug.sql:1012`,
`20261104030000_audit_g6_…:90`, `20261104120000_audit_b_…:90`.
Puis la mesure, avant de demander à A.mig de toucher des fonctions d'autres lots —
sonde PGlite, table reconstruite à 1 910 lignes (10 rôles × 191 permissions),
`explain (analyze, buffers)` :

| forme | plan |
|---|---|
| ① prod : cast, sans `permission` | **Seq Scan**, 19 buffers, sortie au 1er trouvé (0,4 ms) |
| ② la même sur l'enum (`rolle = any(…::rolle[])`) | **Seq Scan** quand même |
| ③ ② + un index sur `(rolle)` | **Seq Scan** quand même |
| ④ avec `permission = $1` | **Bitmap Index Scan** : l'index posé fait son travail |

Ni l'enum ni un index ne retirent ce balayage : le planificateur le choisit exprès,
un `exists` s'arrêtant au premier trouvé sur 1 910 lignes qui tiennent dans ~19 buffers.
La prod le confirme : 1 285 658 355 / 2 693 769 = **477 lignes par balayage** sur 1 908,
donc sortie anticipée presque toujours (un balayage complet systématique donnerait
5,1 milliards, pas 1,29). **Rien à corriger ; 433760 ne touche pas ces fonctions.**

### C-2 · familles de clés app_state — LE SEUL correctif SQL, et il est petit
Sans aucune règle : `state:dokumente` 7,1 Mo en **1 clé**, `backup:woche-ersetzen`
8 clés / 1,5 Mo, 73 `file:` + 14 `foto:` (50 Mo). `state:msgs` : 925 244 octets,
**746 messages dans une ligne**, version 261.
La famille `state:eventlog` (147 clés, 41 Mo, plus écrite depuis le 06.11 14:15) a déjà
sa règle (150310) — et si elle compte 147 et non les 121 de l'audit du 06.11, c'est mon
regroupement qui met `state:eventlog` et les `state:eventlog_archiv_tag_*` ensemble,
pas une croissance.

**Une table à part, et c'est mesuré, pas supposé.** `aufbewahrung_inventar()` (150300)
finit par `update … set vorhanden = false where vorhanden and not (objekt = any (v_gesehen))` :
elle marque absent tout ce que SON passage n'a pas vu. Contre-épreuve jouée dans PGlite :
une ligne `art='kv_familie'` posée dans `archiv.aufbewahrung_register` est bien basculée à
`vorhanden = false` par un appel de cette fonction — donc des lignes H10 dans le registre
seraient effacées du radar au premier passage du cron (le 3 du mois, 04:17). D'où
`archiv.kv_familien_befunde`, sa table, comme 150320 s'est donné `speicher_befunde`.

- **Banc, ROUGE d'abord** : `src/__tests__/perf-h10-1114/h10-kv-familien-befunde-pglite.test.js`,
  branche `m4/t42-h10-1114@9489bf2f14`. 12 cas : ⓪ la migration manque (message qui nomme
  le fichier) · ① table + RLS + ni anon ni authenticated · ② à blanc rien n'est écrit
  · ③ chaque famille relevée avec clés et octets, `regel='keine'`, `entscheidung='offen'`
  · ④ rejoué : aucun doublon, `erstmals_gesehen` inchangée · ⑤ une décision à la main
  survit · ⑥ une famille disparue passe `vorhanden=false` et n'est jamais effacée
  · ⑦ **`aufbewahrung_inventar()` ne touche pas ces lignes** · ⑧ jamais d'écriture dans
  app_state · ⑨ le fichier n'a ni delete/truncate/drop · ⑩ aucun GRANT à anon/authenticated · ⑪ `service_role` est le SEUL rôle autorisé (ACL lue dans `pg_proc`).
- **Les deux états sont vérifiés** : 11 rouges sans la migration ; 11 verts avec un corps
  candidat joué dans PGlite ; candidat retiré, 11 rouges à nouveau. Le contrat est donc
  satisfiable, ⑦ comprise.
- **LIVRÉE.** A.mig a écrit 433760 sur `m4/t42-sql-h10-1114@11e43335e7` : corps à l'octet celui du modèle,
  à une ligne près (le `grant execute … to service_role`, retirée au titre de « 0 GRANT »). Banc rejoué sur
  sa branche : **11/11 vert** avec la migration, **11/11 rouge** sans.
- **Décision M4 17:32Z : (a).** Le grant est REMIS, dans la forme gardée des trois sœurs, parce que la mesure
  a montré que les droits par défaut ne le rattrapent pas : sans lui l'ACL vaut `{postgres=X/postgres}` et
  `service_role` reçoit « permission denied for function » ; avec lui, `{postgres=X/postgres,service_role=X/postgres}`.
  Dans tout le dépôt, les `alter default privileges` sur les fonctions ne font que RÉVOQUER (public, anon).
  Corrigé par PERF sur `m4/t42-h10-grant-1114@d417f384d7` (le fichier reste celui d'A.mig ; l'en-tête portait
  cette justification fausse, elle est remplacée par le fait mesuré pour que personne ne retire la ligne deux fois).
  Banc : **12/12 vert** avec la ligne ; sans elle, **⑪ seule tombe** (11 verts). `db-manifest.mjs vergleich` :
  **0 écart avant comme après**, donc aucun ajout au manifeste (la fonction est déjà déclarée entière sous
  `funktion:`/`koerper:` dans `ausstehend`).
- **Modèle pour A.mig** : `travail/M4.perf/433760-MODELE-pour-A.mig.sql` — un corps prouvé
  vert contre ce banc. Ce n'est PAS une migration : le numéro, l'en-tête, le nom, le
  ROLLBACK et l'ordre appartiennent à A.mig, et ce corps n'a été posé nulle part.
- **Part client : aucune.** Si une coupe de `state:msgs` est décidée plus tard, elle touche
  `src/legacy/App.jsx` (fichier à JETON) : lignes sur le bus (E54), derrière un interrupteur AUS.

### C-3 · index jamais utilisés — CLOS
~1,3 Mo sur 469, et `stats_reset` est null : un 0 sur une partition mensuelle ne prouve rien.
Le gain ne paie pas le risque. **Ils ne vont PAS dans la migration** : les mettre au registre
demanderait d'ajouter `'index'` à la contrainte `art` de la table de 150300, donc de toucher
une table qui tourne, pour 1,3 Mo d'information. Ils restent dans cette fiche, c'est tout.

### C-4 · le plan relit la semaine — CLOS
10 221 appels à 3,4 ms. Aucun correctif client sur ce point.

### C-5 · fichiers temporaires — correctif réel, hors de mon couloir
224 Go en 35 249 fichiers. Premier écrivain : l'UPDATE d'app_state, 94 577 appels / 13 Go
= **144 Ko par appel**, soit la taille moyenne d'une ligne (155 Ko). Vérifié avant de
conclure : l'écriture ne demande déjà que `version` en retour (`src/supabase.js:399-402`,
`.select("version")`) — il n'y a donc pas de `return=representation` à retirer. Le
temporaire est proportionnel à **la valeur écrite** : même cause qu'en C-2, une ligne porte
une collection entière. Les deux remèdes existent déjà et ne sont pas du code neuf : les
miroirs kv4 (`chat_kv_nachrichten` pour msgs, `src/data/kvSpiegelKv4.js`) et l'archivage
150310, qui sort 41 Mo de la table chaude. `src/supabase.js` n'est pas à moi : je nomme.
Les autres gros écrivains, pour mémoire : 355 appels / 8 983 Mo à **3 740 ms** de moyenne,
1 155 / 5 504 Mo, `dokumente_blob_nachziehen()` 14 694 / 2 530 Mo (cron **à la minute**),
`kvs_dokumente_paritaet()` 64 / 1 479 Mo à 1 376 ms.

## 2. Fiches (aucun code)

- **Annulations.** 6,56 % (494 198 / 7 041 973), `stats_reset` null → aucun taux par jour
  n'est démontrable, et le « 17 600/jour » du registre ne l'est pas sur ces compteurs.
  Ma piste du 16:53Z (les 3 essais après collision d'App.jsx) **ne tient pas à cette
  échelle** : `state:msgs` est à la version 261, pas à 494 000. Attribution possible
  seulement après un `pg_stat_reset()` et une fenêtre connue — une écriture, qui perd
  l'historique : décision de M4, pas la mienne. 2 deadlocks, 0 conflicts.
- **95 rechargements de schéma.** Le compteur dit 4. Réserve honnête : `pg_stat_statements`
  évince des entrées (`pg_stat_statements.max`), donc l'absence n'est pas une preuve.
- **cron.** 18 tâches actives. `cron.job_run_details` : 11 854 lignes, 2,4 Mo, plus ancienne
  le 11.11 03:17 → ~3 jours d'historique : **la table ne grossit pas sans fin**, aucune
  rétention à écrire (donc aucun DELETE à envisager). Dans la sortie, tous les statuts vus
  sont `succeeded`, mais la ligne [5] est **tronquée** : je ne déclare pas « 0 échec ».
  Deux tâches tournent à la minute (`dokumente-blob-nachzug`, `push-uhr`).
- **pg_stat_statements** vit dans le schéma `extensions` (1.11). Ce n'est pas un correctif :
  c'est la source de C-4 et C-5.
- **Hors H10, à ne pas chasser** : le premier coût de la base est la requête WAL du realtime
  (3 520 454 appels, 10,8 h cumulées) — pas notre code. Le deuxième est la lecture KV d'une
  clé : 685 742 appels à 14,9 ms.

## 3. Demande à A.mig, réduite à une seule chose

**20261113433760**, un fichier rejouable : `archiv.kv_familien_befunde` (table à part, la
contre-épreuve ci-dessus dit pourquoi) + `public.kv_familien_befund_markieren(p_anwenden
boolean default false)`, `security definer`, réservée à service_role/postgres, à blanc par
défaut. Jamais `delete`/`truncate`/`drop`, aucune policy, aucun GRANT à anon ni
authenticated, aucune écriture dans `app_state` ni `storage.objects`. Modèle prouvé :
`travail/M4.perf/433760-MODELE-pour-A.mig.sql`. Banc à rendre vert :
`src/__tests__/perf-h10-1114/h10-kv-familien-befunde-pglite.test.js`.

## 4. Ce que je ne fais pas

`scripts/v10/hygiene-base/pose/pose-hygiene.mjs` (écriture en staging/prod) : coordinateur
seulement, son en-tête l.5 le dit. Les gestes `markieren(true)` / `archivieren(true)` sont
des écritures : M4 les joue à la pose du 42, staging d'abord. Je ne pose rien, je n'allume
rien, je ne lis jamais la prod. Une purge éventuelle est une décision du propriétaire.
