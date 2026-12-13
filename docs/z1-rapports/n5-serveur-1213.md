# Rapport N5 — serveur (Z1, 13.12.2026) — branche `z1/n5-serveur-1213`

Base : `origin/z1/zwilling-fusion-1213` (79ef226566), puis fusion de sa tête 2c2227b8ba (demande de Z1, 08:14Z). Aucun accès aux bases : tout est prouvé sur le modèle PGlite
(toutes les migrations du dépôt, `src/__tests__/lot-f-lesen-1111/_welt.js`). Rien n'est posé, aucune clé allumée,
aucune fonction de paie touchée.

## Migrations ajoutées (ordre d'application)

| # | fichier | inverse (n'efface rien) | ce qu'elle fait |
|---|---|---|---|
| 1 | `20261213500100_n5_sicherung_schlank.sql` | `supabase/rollback/20261213500100_n5_sicherung_schlank_inverse.sql` | sauvegarde quotidienne sans `event_log`, bornée, rotation des photos, restauration sûre, job `sicherung-taeglich` rallumé |
| 2 | `20261213500200_n5_sperrregel_einmal.sql` | `…500200_n5_sperrregel_einmal_inverse.sql` | `dokument_sperrregel()` analyse `app:stammdaten` une fois par transaction (tick du waechter 2 à 2,5× plus rapide) |
| 3 | `20261213500300_n5_waisen_vorfilter.sql` | `…500300_n5_waisen_vorfilter_inverse.sql` | `app_state_datei_waisen_berechnen` : pré-filtre littéral, une requête par table |
| 4 | `20261213500400_n5_kv_zeilen_lesen_ordnung.sql` | `…500400_n5_kv_zeilen_lesen_ordnung_inverse.sql` | `kv_zeilen_lesen` : la liste à la racine n'est plus quadratique (944 → 52 ms) |
| 5 | `20261213500500_n5_netz_und_auditrest_haerten.sql` | `…500500_n5_netz_und_auditrest_haerten_inverse.sql` | pg_net fermé à anon/authenticated ; reste d'audit de staging sous RLS |
| 6 | `20261213500610_n5_zwilling_klassen_rest.sql` | `…500610_n5_zwilling_klassen_rest_inverse.sql` (vide exprès) | les 3 tables `zwilling_*` arrivées après t4 (autonomie_beleg, eine_hand_spur, kette_woche) → betrieb ; les 14 autres : `20261213114400` de t4 (reprise par cherry-pick, à poser AVANT) |
| 7 | `20261213500700_n5_werksreset_geaendert_von_uuid.sql` | `…500700_n5_werksreset_geaendert_von_uuid_inverse.sql` | Werksreset : `urlaub_konto.geaendert_von = auth.uid()` (uuid) au lieu d'un texte ; 42804 disparu |

Toutes sont additives et rejouables. 2, 3, 4 et 7 ne remplacent un corps QUE s'il a le md5 du dépôt (sinon un
avertissement, rien ne change). Aucun DELETE, DROP, TRUNCATE ajouté (vérifié par chaque banc) ; le seul
`delete from` de la n°1 est celui de la restauration de 432340/433820, recopiée à l'identique.

## 1. Sauvegarde quotidienne (éteinte en prod et en staging)

**Cause** : une photo copiait `event_log` (> 256 Mo en jsonb) ; en parts (433820) chaque quotidienne copiait tout
le journal, et la rétention 7 + 12 (433830) ne libère rien tant que l'export R2 est cassé.

**Correction** (`20261213500100`) :
- `sicherung_tabellen_schreiben_schlank(id)` : toutes les tables de saisie (betrieb, gemischt) SAUF `event_log`,
  dans un budget de 256 Mo de place de tables (des plus petites aux plus grandes). Une table hors budget est
  nommée (`sicherungen.ausgelassen`, `ausgelassen_grund` = `budget`), jamais tronquée. `buero_monatsabschluss` et
  `lohn_freigaben` toujours prises (le contrôle avant restauration les lit). `gewicht_bytes` = place réelle.
- `sicherung_schlank_rotieren(tag, 7, 2)` : vide par UPDATE (`zeilen = []`, `anzahl = 0`, `geleert_am`) les
  quotidiennes « schlank » hors rétention : on garde 7 jours + la 1re photo du mois courant et du précédent, donc au
  plus 9 photos pleines. Ne touche jamais une manuelle, un filet, une quotidienne d'avant, ni une photo prouvée sur
  R2 (celle-là suit la règle du 12.11). Aucune ligne ne disparaît, aucune donnée métier lue ni écrite.
- `sicherung_taeglich(tag)` : même signature (cron et Worker), photo « schlank », puis 433830, puis la rotation.
- `wiederherstellung_tabellen` (corps de 433820 + lignes N5) : une photo **vidée** est refusée (23514) avant de
  vider quoi que ce soit (avant N5, restaurer une photo vidée aurait vidé toutes les tables sans rien remettre) ; les
  tables `ausgelassen` ne sont ni vidées ni remises (`event_log` garde tout son passé).
- le job `sicherung-taeglich` est rallumé (`cron.alter_job(active => true)`, recréé à 01:17 UTC s'il manque).

**Preuves** (`src/__tests__/n5-serveur-1213/sicherung-schlank-pglite.test.js`, 10/10 UTC et Berlin) : photo sans
`event_log`, 4 832 o contre 107 192 o pour la photo d'avant (journal de 600 lignes) ; chaque table prise = la table
du jour, ligne pour ligne ; budget : table nommée, jamais tronquée ; restauration : la saisie revient, `event_log`
garde ses 610 lignes ; photo vidée refusée sans rien vider ; rotation sur 47 jours : exactement 2026-10-26 (prouvée
R2), 11-01, 12-01, 12-04 → 12-10 restent pleines, les autres vidées, manuelle/filet/ancienne intactes, données métier
identiques ; job éteint → rallumé, inverse → éteint et corps d'avant (md5), re-pose ; droits.

**Écart à valider (Z1 ou la propriétaire)** : une quotidienne JAMAIS prouvée sur R2 est vidée sans preuve R2
(sinon le disque de 8 Go se remplit tant que R2 est cassé). Une photo prouvée garde la règle du 12.11.

**Bancs existants adaptés** (comportement voulu changé par l'ordre de Z1, aucune assertion retirée, le cas d'avant
reste vérifié quand N5 n'est pas dans le monde) : `src/__tests__/t18/t18-sicherung-pglite.test.js` ②,
`src/__tests__/a-mig-1115/sicherung-teile-pglite.test.js` ③ (les parts se prouvent sur `erinnerungen`).

## 2. Lenteurs

Remarque : les moyennes de l'audit viennent de `pg_stat_statements` depuis le 22.10, sans remise à zéro. Le max de
46 s date du 30.11 00:00Z, avant 20261130030000 ; les moyennes mêlent l'avant et l'après. Je n'ai mesuré qu'au banc.

| fonction | cause trouvée | correction | banc (avant → après) |
|---|---|---|---|
| `waechter_uhr_ticken` | `dokumente_ablauf_pruefen` → `mitarbeiter_planbar_setzen` (×83) → `ma_gesperrte_funktionen` + `ma_voraussetzung_offen` → `dokument_sperrregel()`, appelée une fois par type sans exemplaire : elle analyse `app:stammdaten` (la plus grosse valeur du KV) DEUX fois à chaque appel | `20261213500200` : une analyse, gardée pour la transaction sous la clé xmin+ctid de la ligne (une écriture, même dans la transaction, est revue ; ROLLBACK de sous-transaction aussi) | tick 2 016 → 809 ms (nur_abgelaufen), 1 061 → 457 ms (auch_fehlend), mêmes lignes |
| `app_state_datei_waisen_berechnen` | chaque valeur et chaque cellule de 573 colonnes (135 tables) fouillée par strpos pour chacune des ≈ 165 clés | `20261213500300` : alternance littérale de toutes les clés (un booléen, une passe) ; strpos exact seulement là où elle touche ; une requête par table | 4,7 s reproduits ; 2 634 → 2 199 ms et 2 542 → 1 652 ms selon le jeu ; passage a. 2,5 s → 0,5 s ; mêmes marques |
| `kv_zeilen_lesen` | **défaut réel** : chemin « liste à la racine » (state:dokumente, state:antraege, chat…) : la liste d'ordre `form.o` était rejouée pour chaque ligne (boucle imbriquée, EXPLAIN : 8 997 000 lignes rejetées, 3,8 s pour 3 000 entrées) ; quadratique | `20261213500400` : l'ordre devient un objet id → rang calculé une fois ; id doublé dans l'ordre = requête d'avant | 944 → 52 ms pour 3 000 entrées, texte identique octet pour octet |
| `app_state_eigen_viele_lesen` | mesuré : linéaire (MA 361 ms pour 43 clés, Büro 52 ms) ; pas de boucle ni d'index manquant ; le coût est la taille des valeurs projetées | aucune | — |

Preuves : `waechter-tick-schnell-pglite.test.js` (6/6), `waisen-vorfilter-pglite.test.js` (5/5),
`kv-zeilen-lesen-ordnung-pglite.test.js` (5/5), UTC et Berlin. Chacun compare l'ancien corps et le nouveau dans la
même base (mêmes lignes, même texte), plus des valeurs pièges (JSON invalide, métacaractères, chevauchements…).

## 3. 23514 sur `app_state_eigen_schreiben_eintrag` — reproduit, ce n'est pas un défaut de la porte

L'audit cherchait une contrainte CHECK. Or 23514 est aussi le code des gardes métier qui lèvent `check_violation`
sur les trois clés que le client écrit par cette porte (`src/lib/kvEigenEintrag.js` : state:fuelreq, state:antraege,
state:sonstige_antraege — toute écriture de Mitarbeiter sur ces clés passe par `_eintrag`) :
`tankbeleg_doppel_pruefen` (« Dieser Tankbeleg wurde bereits eingereicht »), `tankbeleg_freigabe_ziele_pruefen`,
`kraftstoff_tag_absage_pruefen`, `kraftstoff_beleg_*`, `app_state_antraege_form_garde`.

Banc `eigen-eintrag-23514-pglite.test.js` (5/5) : un Tankbeleg renvoyé (même photo) → 23514 par `_eintrag` ET par
l'ancienne porte, même message allemand, rien d'écrit, interrupteur AUS ou EIN ; un Urlaub « bis avant von » sous
`antraege.form_check` → 23514 par les deux portes ; le renvoi d'une demande déjà passée → PT409, jamais 23514, pas de
doublon ; le seul CHECK du chemin (`kv_zeilen_waechter.bereich`) est borné avant. **Aucune correction serveur** : refus
métier voulu. Reste côté client (hors N5) : vérifier que l'écran montre ce message au lieu de le compter comme erreur.

## 4. Section 3 (sécurité) et suivantes de serveur-1213.md

| point | verdict |
|---|---|
| audit-rls (0 table sans RLS, 0 SECURITY DEFINER sans search_path) | redit sur la base du jour, fonctions N5 comprises (banc `sicherheit-1213` ④) |
| `konto_vor_anfrage()` exécutable par anon | justifié (db_pre_request, sort si `auth.uid()` est null) |
| tables sans RLS dans `s0x_sicherung`, `befaehigung_sicherung`, `nur_staging` | justifié : hors du dépôt, aucun USAGE pour anon/authenticated |
| `public.audit_gs_glocke_gelesen` (staging) sans RLS | **corrigé** : `20261213500500` ② (RLS, aucun grant ; sans effet si la table manque) |
| pg_net ouvert à anon/authenticated | `20261213500500` ① : REVOKE nominatif pour anon/authenticated. Vérifié avant : aucun appel client, Edge ou Worker (grep de src, supabase/functions, workers, scripts), les six appelants SQL de `net.http_*` sont SECURITY DEFINER (banc ①), les crons tournent en postgres. **Limite** (docs/AUTOPILOT/PG-NET-LE-TROU-QUI-NE-SE-REFERME-PAS.md) : en prod les droits sont accordés à PUBLIC par supabase_admin ; postgres ne peut rien retirer, et retirer PUBLIC couperait push_uhr_ticken. La migration ne touche jamais PUBLIC, ne casse rien, et son NOTICE nomme ce qui reste. La vraie barrière : `net` absent des schémas exposés de l'API (tableau de bord) |
| 279 SECURITY DEFINER sans contrôle visible | justifié par l'audit (≈ 60 relues, toutes gardées) ; non repris un par un |
| `werksreset_tabellen` cassée (42804, `geaendert_von` uuid ← texte) | **corrigé sur ordre de Z1** (08:14Z) : `20261213500700`, une seule expression greffée (`geaendert_von = auth.uid()`, le profil qui déclenche ; `p_wer` reste au protocole). Banc `werksreset-pglite.test.js` (3/3) : sans la greffe 42804 et rien de vidé ; avec : simulation inchangée, tables de saisie vidées, paramétrage intact, `urlaub_konto` : verbraucht = 0, basis_genommen = 0, anspruch / uebertrag / korrektur_tage intacts, geaendert_von = uuid du profil ; corps identique à l'expression près. Aucun calcul de paie changé. **Attention à la pose** : la sortie d'usine redevient POSSIBLE en prod (elle vide les tables de saisie) |
| **NOUVEAU** : 17 tables `zwilling_*` (13.12) sans classe | **corrigé, sur décision de Z1** : ma 500600 est retirée ; reprise de `20261213114400` de t4 (14 tables, bba908c9cb, cherry-pick) + `20261213500610` pour les 3 arrivées après (betrieb, même règle que t4 : les pièces de dédoublonnage suivent `zwilling_autonomie_messung`, les heures mesurées sont de l'exploitation). Rendait le Werksreset 23514 pour tout profil et `t38r16-klassen-in-der-migration` ③ rouge |
| `whatsapp_rueckmeldung_*` (42703) | justifié : portes mortes connues, aucun appelant |
| registre : `20261208034200` posée en prod/staging, absente de la fusion | **à fusionner par Z1** depuis `z1/serveur-rot-1213` (21bca04662 : migration, inverse, banc, fiche) ; pas dupliqué ici (date antérieure aux migrations du jour) |
| registre : 433820/433830 corps en prod, non enregistrées | voir « Procédure du registre » ci-dessous |
| `20261105030100` (E4) non posée en prod, sans effet en staging | voir « Procédure du registre » |
| `20261116100000_projektierung_kv_rechte` posée nulle part | voir « Procédure du registre » |
| lignes de registre sans fichier en staging, noms en `.sql` | sans danger, cosmétique |
| Edge / Worker | `sicherung_taeglich` garde sa signature ; le Worker n'attend que l'appel ; pas de deno ici |
| banc T18 ⑫ rouge sur la fusion (hors N5) | **corrigé (banc)** : la liste figée `[event_log]` était fausse depuis `zwilling_katalog` (0,89 Mo > seuil de banc 0,5 Mo, averti à juste titre) ; même exigence sans liste figée |

## Procédure du registre (c'est Z1 qui pose)

1. **433820 et 433830 : ENREGISTRER, ne pas rejouer.** Leurs corps sont en prod (`sicherung_tabelle_ablegen` existe,
   `sicherung_aufbewahrung_markieren` porte « 433830 »). Les deux sont rejouables (if not exists, create or replace,
   on conflict) et sans paie, mais il n'y a rien à rejouer. Avant N5 500100 (qui en dépend) :
   `begin; select 1 from pg_proc where proname = 'sicherung_tabelle_ablegen'; select position('433830' in prosrc) > 0 from pg_proc where proname = 'sicherung_aufbewahrung_markieren';`
   puis, si les deux sont vrais : `insert into supabase_migrations.schema_migrations (version, name) values ('20261113433820', 'sicherung_tabellen_in_teilen'), ('20261113433830', 'sicherung_aufbewahrung_7_12') on conflict (version) do nothing; commit;`
2. **20261105030100 (E4) : POSER en prod, RE-POSER en staging.** Elle remplace « 10 minutes » par « 5 minutes » dans
   trois corps (`verlauf_anhaengen`, `eventlog_kv_eintrag`, `verlauf_uebernahme_aus_kv`) par remplacement contrôlé
   (exactement une occurrence, sinon erreur ; déjà remplacé → NOTICE) : idempotente. Aucune table de paie, aucun
   DELETE ; seul effet : un horodatage de navigateur en avance de plus de 5 min est remplacé par l'heure du serveur.
   Contrôle avant : `select position('10 minutes' in prosrc) > 0 from pg_proc where proname = 'verlauf_anhaengen';`
   (vrai attendu) ; poser le fichier ; contrôle après : `'5 minutes'` présent. En staging elle est enregistrée mais
   sans effet : la rejouer à la main (le registre ne la rejoue pas), même contrôle.
3. **20261116100000 (Projektierung) : POSER quand le module Projektierung est ouvert.** Elle écrit des lignes de
   matrice (`app_state_schreibmatrix`, `…_ergaenzung`, `app_state_lesematrix`) pour trois clés du module, toutes en
   `on conflict` (idempotente), aucune paie, aucun DELETE, rien d'allumé. Effet : écriture ouverte aux profils
   `schreiben.plan` (master, chefin, einsatzleiter), lecture fermée aux autres profils Dispo. Sans elle, personne
   ne peut ranger un dossier Projektierung. Pas d'urgence tant que le module n'est pas utilisé ; à poser avec lui.
4. **20261208034200** : fusionner `z1/serveur-rot-1213` (21bca04662) ; déjà en prod et staging, rien à poser.

## 5. Bancs

Bancs N5 (`src/__tests__/n5-serveur-1213/`), UTC puis Europe/Berlin : sicherung-schlank 10/10, waechter-tick-schnell
6/6, eigen-eintrag-23514 5/5, waisen-vorfilter 5/5, kv-zeilen-lesen-ordnung 5/5, sicherheit-1213 5/5,
werksreset 3/3 — **39/39 dans chaque fuseau**, rejoués verts après la fusion 2c2227b8ba.
Après la reprise de 114400 (t4) et 500610 : N5, t18 (sauvegarde, worker), sicherung-teile, t38r16 (classes),
vertretung et la garde `wache1-jede-tabelle-sagt-ihre-klasse` rejoués : 16 fichiers, 125/126 en UTC et en
Europe/Berlin ; le seul rouge, `wache1` ①, demandait de nommer les 3 tables de 500610 dans `SPAETER_KLASSIERT`
(comme t4 pour ses 14) : fait (5a9b73a2ce), `wache1` rejoué 9/9 en UTC et en Europe/Berlin.

Bancs existants qui touchent ces fonctions (sauvegarde, restauration, KV, app_state, Werksreset, tick, catalogues
de migrations) : 171 fichiers rejoués dans les deux fuseaux. Premier passage : 168 verts, 3 rouges dans les deux
fuseaux, tous des listes figées de migrations à mettre à jour, pas des régressions :
`m3-perf-timeouts-1130` ⓪ (re-pose 1130 puis 500300), `w4-reihenfolge-31-32` (même catalogue : 500300 ajouté),
`tagesbericht/vertretung` (liste NACH : 500100…500700 rangées). Trois autres retouchés et justifiés dans leur commit :
`t18-sicherung` ② et `sicherung-teile` ③ (avec N5, `event_log` est exclu et nommé dans `ausgelassen`),
`t18-worker-tabellen` ⑫ (liste figée remplacée par l'invariant « chaque table signalée pèse plus de 500 000 o » ;
`zwilling_katalog` 0,89 Mo signalée à bon droit — rouge déjà présent sur la fusion). Second passage : tout vert,
UTC et Berlin. Suite complète : 2098 verts, 2 échecs attendus (`fails`), 24 sautés d'origine.

Point 4 de Z1 : `netz-profil-empfang-1206` et `tagesbericht-basis` rejoués seuls, 3 fois en UTC et 3 fois en
Europe/Berlin, un seul worker : 60/60 à chaque passage (≈ 29 s). Pas de rouge reproductible : le md5 rouge et le
timeout vus une fois viennent de la charge (bancs PGlite parallèles), pas du code. Rien changé.

## Ce qui reste

1. Décision : vider une quotidienne jamais prouvée sur R2 (rotation N5) ; pose de 500700 (rend la sortie d'usine de nouveau possible) ; mise en prod des 7
   migrations dans l'ordre ci-dessus, puis vérifier que le job tourne (`cron.job_run_details`) et la place prise.
2. La quotidienne ne contient pas le KV (`app_state` et `kv_zeilen` sont de classe `system` depuis T18) : la
   sauvegarde du KV reste l'export R2 (cassé) et les photos manuelles. À décider : une copie du KV dans la
   quotidienne (taille à mesurer en prod).
3. Procédure du registre ci-dessus : enregistrer 433820/433830, poser E4 030100 (prod) et la re-poser (staging),
   Projektierung avec le module, fusionner `z1/serveur-rot-1213` (034200).
4. `app_state_eigen_viele_lesen` : rien d'anormal au banc ; si les timeouts persistent après la pose, relire
   `pg_stat_statements` remis à zéro et la taille des clés demandées par appel (64 au plus).
5. pg_net : vérifier après la pose le NOTICE (droits restés ouverts) et les schémas exposés de l'API.

## Répétition générale de la pose (demande de Z1, 09:31Z)

Banc `src/__tests__/n5-serveur-1213/pose-generalprobe-pglite.test.js`, 10/10 en UTC et en Europe/Berlin. Sur un
monde « prod » (registre de l'audit), on pose le registre (433820/433830 rejouées : 0 corps changé ; E4 030100),
puis les 19 migrations neuves du 13.12. Résultats :
- aucune erreur, aucun avertissement ;
- état final identique au rejeu complet ;
- inverses dans l'ordre inverse : rien effacé, corps d'avant rendus ;
- 34 fonctions SECURITY DEFINER neuves, toutes gardées ; 4 tables neuves, toutes sous RLS ;
- aucune clé interdite utilisée ; paie inchangée ;
- variante B (aucune migration du 13.12 en prod) : même état final.

Procédure pas à pas : `docs/z1-rapports/pose-serveur-1213.md`. Correction de ma procédure de registre :
433820/433830 se **re-posent** avec `migration-anwenden.mjs` (rejeu sans effet, prouvé), au lieu d'un insert à la
main que la décision 7 du 01.10 interdit.
