# Allumage de la pose l — RESTE : les clés encore absentes de `read_from` en prod (C, 18.12.2026)

Ordre COORD 22:23 (« ALLUMAGE POSE L — RESTE »). Pose lue : `reprise/pose-1217-l` @975579de5c (en prod). Ce document
**n'allume rien** : c'est la coordination qui allume. Même forme que `allumage-pose-l.md` et `allumage-pose-m.md` : effet,
prérequis, contrôle SQL **en lecture seule** avant et après (staging puis prod), retour et ordre. Aucune requête n'écrit, sauf
les blocs « Retour ». Aucun secret, aucune paie, aucun nom de personne.

**État de prod utilisé (je ne lis pas la prod)** : `docs/plan-1217/einstellung/ist-prod.json` (relevé 20:30Z), plus les
allumages de COORD : `hotfix:chiffres_c5_1217` et `hotfix:signal_trous_1217` (20:40Z) ; `fix:leser_akteur_1218`,
`fix:material_gsmr_1218`, `concept:v2_ueberwachung_1218`, `concept:v2_signal_zustaende_1218` et `fix:v2_geld_sicht_1218`
(22:19:22Z pour la dernière).

**Relevé** : les 77 fiches `docs/schalter/*.md` ajoutées à partir du 16.12 dans la pose l. Pour chacune, j'ai pris sa clé et je
l'ai comparée à l'état de prod ci-dessus : 47 sont déjà `an` (dont les 7 allumages de COORD), **30 sont absentes** : 28 clés `read_from` (ci-dessous) et 2 fiches qui ne sont pas des clés (§ E).
- **Le critère littéral « Empfehlung: an » ne suffit pas.** Dans la pose l, seule `fix:v2_geld_sicht_1218` l'écrit, et elle est
  allumée. Les autres fiches de la pose l ne donnent pas de recommandation écrite : elles décrivent la clé, son retour et son
  banc.
- **Ce que je retiens donc** : toute clé `read_from` de la pose l encore absente en prod, qui est prête (fiche, retour et banc).
  J'indique pour chacune si c'est un **correctif** (à allumer) ou une **fonction nouvelle** (à allumer sur décision : la
  fiche ne la recommande pas).
- **Hors de cette liste** : 2 fiches qui ne sont pas des clés `read_from` (§ E) et la seule clé proche de la paie, qui reste
  AUS (§ E).

Notation : `:T_AN` = l'heure UTC de l'allumage de la clé, ex. `'2026-12-18 23:00:00+00'`. Toutes les clés ci-dessous sont
**AUS tant qu'elles sont absentes**.

**À savoir avant tout** : `concept:v2_signal_zustaende_1218`, allumée à 22:19, est **sans effet** tant que
`concept:v2_signale_1218` et `concept:v2_echte_daten_1217` restent absentes (voir `allumage-pose-l.md` § 4). Elles sont ici en
B.1 et B.15.

---

## Vue d'ensemble et ordre conseillé

| # | Clé | Nature | Côté | Prérequis (doivent être `an`) |
|---|-----|--------|------|-------------------------------|
| A.1 | `stammdaten:ma_anlage_1218` | **correctif** (PRIORITÄT 1, panel Mitarbeiter) | client | — · **EN ATTENTE** : recette MA sur le staging (COORD 22:36) |
| A.2 | `fix:abwesenheit_fremd_maid_1218` | **correctif** (sécurité) | **client + serveur** (greffe 470000) | — · **FAIT** 22:26:03Z, staging puis prod |
| B.1 | `concept:v2_echte_daten_1217` | fonction (V2 sur données réelles) — **décision** | client | — |
| B.2 | `concept:v2_ecran_lage_1217` | fonction (écran) | client | — |
| B.3 | `concept:v2_ecran_lage_voll_1218` | fonction (écran) | client | B.2 |
| B.4 | `concept:v2_ecran_wochenplan_1217` | fonction (écran) | client | — |
| B.5 | `concept:v2_ecran_dossier_1217` | fonction (écran) | client | B.2 ou B.4 (hôtes) |
| B.6 | `concept:v2_warum_1218` | fonction (écran) | client | un écran V2 allumé (B.2/B.4/B.5/B.9) |
| B.7 | `concept:v2_ecran_vergleich_1217` | fonction (écran) | client | — (Zwilling-Steuerung) |
| B.8 | `concept:v2_ecran_krise_1217` → `concept:v2_krise_voll_1218` | fonction (écran) | client | krise_voll : B.8 a, et B.1 **AUS** (copie), et `concept:v2_krise_finition_1218` **an** avant (`allumage-pose-n.md` § 11.1 : sinon les € d'exemple aux profils sans Geld) |
| B.9 | `concept:v2_ecran_mz_1217` | fonction (écran) | client | `zwilling:mein_zwilling_1205` (an) |
| B.10 | `concept:v2_ecran_selbst_1217` → `concept:v2_selbst_faelle_1217` | fonction (écran) | client ; selbst_faelle lit `v2_selbst_faelle()` (150000/160000, déjà posées) | selbst_faelle : B.10 a |
| B.11 | `concept:v2_ecran_stadt_1217` | fonction (écran Planspiel) | client | `concept:planspiel_1215` (an) |
| B.12 | `concept:v2_ecran_terrain_1217` | fonction (écran, **aussi app Mitarbeiter**) | client | — |
| B.13 | `concept:v2_ergebnis_1218` | fonction (écran) | client | — |
| B.14 | `concept:v2_libellen_1218` | fonction (libellés dans des écrans **V1**) | client | — |
| B.15 | `concept:v2_signale_1218` | fonction (Meine Signale) | client | `concept:signale_v2_1216` (an) **et** B.1 |
| B.16 | `concept:v2_quellen_zeit_1218` | fonction (bandeau des sources) | client | B.1 |
| B.17 | `concept:v2_assistent_1218` | fonction (Josan-Assistent) | client | — |
| B.18 | `concept:v2_modell_1218` | fonction (**moteur** : change les verdicts) | client | — |
| C.1 | `planspiel:pupitre_1217` | fonction (Steuerpult) | client | `concept:planspiel_1215` (an) |
| C.2 | `planspiel:pupitre_regeln_1217`, `planspiel:pupitre_motor_1217` | fonction (**réglages d'autonomie** par la GF) — **décision** | client | C.1 |
| C.3 | `planspiel:pupitre_stopp_1217` | fonction (Stopp par Bereich) | **client + serveur** (450000, déjà posée) | C.1 |
| C.4 | `planspiel:jumeau_live_1218` | fonction (pouls en direct) | client | `concept:planspiel_1215` (an) |
| D.1 | `vernetzung:pont_1218` | fonction (**lance des suites** réelles) — **décision** | client (appelle le serveur V7 existant) | `concept:vernetzung_1217`, `vernetzung:ereignis_1217` (an) |

**Ordre conseillé** :
1. **A d'abord** : deux correctifs. A.2 ne fait que refuser, A.1 est une demande PRIORITÄT 1 de la Chefin.
2. **Puis B**, de haut en bas.
   - Les écrans de lecture viennent en premier (B.2 à B.14 : rien n'est écrit, tout se fait sur la copie ou en lecture seule).
   - Ensuite B.1, qui fait passer les écrans de la copie aux données réelles.
   - Enfin, après B.1 seulement : B.15 et B.16, puis B.17 et B.18.
3. **C et D en dernier**, sur décision de la Geschäftsführung. Ce sont les seules clés qui donnent des **gestes à effet** : réglages
   d'autonomie, Stopp, suites lancées.

**Conflit B.1 ↔ B.8** : `concept:v2_krise_voll_1218` ne s'affiche que sur la copie, donc avec B.1 **AUS**. Dans la pose m,
`concept:v2_vergleich_tranche_1218` est dans le même cas. B.1 AN = « vrais chiffres » partout, mais sans la crise complète :
c'est un choix de la Geschäftsführung, pas une panne.

**Clés avec serveur** : A.2 (greffe 470000), C.3 (450000), et la lecture B.10 b (150000/160000, la fonction ne lit pas de clé).
Toutes les autres clés sont **client seul**.

---

## 0. Contrôle commun (avant et après chaque allumage)

```sql
select k, coalesce(c.value ->> k, '(absente = AUS)') as wert
from public.app_config c,
     unnest(array[
       'stammdaten:ma_anlage_1218', 'fix:abwesenheit_fremd_maid_1218',
       'concept:v2_echte_daten_1217', 'concept:v2_ecran_lage_1217', 'concept:v2_ecran_lage_voll_1218',
       'concept:v2_ecran_wochenplan_1217', 'concept:v2_ecran_dossier_1217', 'concept:v2_warum_1218',
       'concept:v2_ecran_vergleich_1217', 'concept:v2_ecran_krise_1217', 'concept:v2_krise_voll_1218',
       'concept:v2_ecran_mz_1217', 'concept:v2_ecran_selbst_1217', 'concept:v2_selbst_faelle_1217',
       'concept:v2_ecran_stadt_1217', 'concept:v2_ecran_terrain_1217', 'concept:v2_ergebnis_1218',
       'concept:v2_libellen_1218', 'concept:v2_signale_1218', 'concept:v2_quellen_zeit_1218',
       'concept:v2_assistent_1218', 'concept:v2_modell_1218',
       'planspiel:pupitre_1217', 'planspiel:pupitre_regeln_1217', 'planspiel:pupitre_motor_1217',
       'planspiel:pupitre_stopp_1217', 'planspiel:jumeau_live_1218', 'vernetzung:pont_1218',
       -- prérequis déjà « an » au relevé de 20:30Z (à revérifier)
       'concept:planspiel_1215', 'concept:signale_v2_1216', 'zwilling:mein_zwilling_1205',
       'concept:vernetzung_1217', 'vernetzung:ereignis_1217', 'vernetzung:ausfuehrer_1217',
       -- doit rester absente (paie)
       'vernetzung:wirkung_lohn_1217']) as k
where c.key = 'read_from'
order by k;
```

Attendu : seule la clé qu'on vient d'allumer change, et elle vaut exactement `an`. `vernetzung:wirkung_lohn_1217` reste
« (absente = AUS) » à chaque relevé.

**Contrôle des clés client seules** (B.*, C.1, C.2, C.4, D.1, A.1) : en plus du bloc 0, **rien ne doit changer au serveur**
quand la clé change. Pour s'en assurer, avant et 10 min après :

```sql
-- les fonctions et tables touchées par la pose l : aucune nouvelle, aucune redéfinie par l'allumage
select count(*) as funktionen from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public';
select count(*) as tabellen from pg_class c join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'public' and c.relkind = 'r';
-- attendu : les deux comptes identiques avant et après (une clé ne pose aucun objet)
```

---

## A. Correctifs

### A.1 `stammdaten:ma_anlage_1218` (client seulement) — à allumer

**EN ATTENTE (COORD 22:36)** : pas allumée à l'aveugle. Il faut d'abord la recette MA sur le staging, avec un identifiant admin de test.

**Effet** : demande PRIORITÄT 1 de la Chefin (« le panel où on enregistre les Mitarbeiter, rien ne fonctionne ») :
- **« + Mitarbeiter »** ouvre un brouillon.
- **Le nom** s'écrit au blur, à Entrée, et au démontage ou à la fermeture de page. Il ne se perd plus si l'on quitte la vue
  sans blur. Un nom vide ou « Neuer Mitarbeiter » n'est pas écrit, et l'écran le dit.
- **« Einladen »** reste fermé tant qu'il manque un vrai nom ou l'e-mail. Le clic attend les écritures en cours de la ligne.
- **Geburtstag** : une seule écriture de la date entière.
- **« Erneut senden »** dit qu'un nouveau lien remplace l'ancien.

Aucune migration ; rien n'est changé au serveur ; aucune paie lue.

**Contrôle avant / après** : bloc 0. À l'écran (Stammdaten › Mitarbeiter, compte de test) : créer un Mitarbeiter, taper le nom,
quitter la vue sans cliquer ailleurs → le nom est gardé.

Pas de contrôle SQL ici : je n'ai pas trouvé dans le dépôt une clé de stockage des fiches Mitarbeiter assez sûre pour écrire
une requête. Je préfère ne pas en inventer une. Le contrôle se fait à l'écran (ci-dessus) et par le Verlauf de la fiche, la
même source que le constat du 18.12 : une ligne « feld=name » par fiche créée depuis `:T_AN`. Bancs :
`src/modules/stammdaten/__tests__/ma-anlage-1218-browser.test.jsx` et `src/__tests__/t36/_1218-ma-anlage-stamm.js`.

**Retour** (forme de la fiche : `'aus'`, ou retrait — équivalents) :

```sql
update public.app_config set value = value - 'stammdaten:ma_anlage_1218' where key = 'read_from';
```

Les cellules et gestes d'avant, octet pour octet.

### A.2 `fix:abwesenheit_fremd_maid_1218` (client ET serveur ; greffe `20261218470000_abwesenheit_fremd_maid.sql`) — à allumer

**FAIT — allumée par COORD à 22:26:03Z, staging puis prod.** Contrôle avant : greffe = true, droits fermés. Smoke 8/8.

**Effet** : avec deux fiches au même nom, l'une pouvait demander l'annulation ou la réduction de l'Urlaub accordé de l'autre :
`state:antraege` se garde par le **nom**. AN : une ligne qui porte un `maId` n'est à soi que pour la session de **cette**
fiche. Côté serveur, c'est la greffe de `app_state_ma_eintrag_eigen`, marqueur « 470000 ABW-MAID » ; côté client, c'est
`aenderungMaId.js`. **La greffe ne fait que refuser** : elle n'ouvre aucune ligne que le nom refusait. Sans `maId`, autre clé
ou autre mot : le chemin d'avant, octet pour octet.

**Proximité de la paie** : la clé touche les Abwesenheiten. De la ligne, elle ne lit que `name` et `maId`, la clé
d'appartenance : ni motif, ni Vorschuss, ni montant. Aucun calcul, aucune durée, aucun solde changé : elle refuse une écriture
sur la ligne d'une autre fiche. C'est pourquoi je la retiens (COORD l'a citée). Si COORD juge les Abwesenheiten trop proches de
la paie, elle passe au propriétaire comme `bestaetigung:woche_ablehnung_kommend`.

**Contrôle avant** (la greffe est posée, les droits sont fermés) :

```sql
select position('470000 ABW-MAID' in pg_get_functiondef('public.app_state_ma_eintrag_eigen(jsonb,jsonb,text,text,jsonb)'::regprocedure)) > 0 as greffe,
       has_function_privilege('authenticated', 'public.app_state_ma_eintrag_eigen(jsonb,jsonb,text,text,jsonb)', 'execute') as authenticated_darf,
       has_function_privilege('anon', 'public.app_state_ma_eintrag_eigen(jsonb,jsonb,text,text,jsonb)', 'execute') as anon_darf;
-- attendu : true, false, false. greffe = false : 470000 n'est pas posée → NE PAS allumer (le client garderait seul).
```

**Contrôle après** : bloc 0. L'effet ne se mesure pas en SQL sans une session Mitarbeiter. Pour le mesurer : deux comptes de
test au même nom, l'un tente « Änderung beantragen » sur l'Urlaub de l'autre → refusé. Sans ce test, noter « non mesuré ». Le
banc qui le prouve : `src/modules/abwesenheit/__tests__/fremd-maid-1218-pglite.test.js`. **Ne casse pas** : les demandes
d'Änderung sur sa propre fiche passent comme avant.

```sql
-- les écritures de state:antraege continuent (aucune chute à zéro depuis l'allumage)
select date_trunc('hour', updated_at) as stunde, count(*)
from public.app_state where key = 'state:antraege' and updated_at >= :T_AN - interval '1 day'
group by 1 order by 1;
```

**Retour** :

```sql
update public.app_config set value = value - 'fix:abwesenheit_fremd_maid_1218' where key = 'read_from';
```

Immédiat, client et serveur : la greffe lit la même clé. Retour complet seulement sur décision :
`supabase/rollback/20261218470000_abwesenheit_fremd_maid_inverse.sql`.

---

## B. V2 — données réelles et écrans (client seulement, sauf la lecture B.10 b)

Point commun à B.2–B.18 :
- **Aucune migration ni écriture.** La fiche dit « Paie : rien lu » pour chacune.
- **Retour** : clé absente ou ≠ "an" → l'écran hôte est identique à l'octet (banc de chaque fiche).
- **Contrôle SQL** : bloc 0, plus le compte d'objets inchangé (§ 0).
- **Effet** : se constate à l'écran, avec le profil indiqué.

**Retour (forme unique)** :

```sql
update public.app_config set value = value - '<clé>' where key = 'read_from';
```

| # | Clé | Effet (fiche) | Profil | À constater à l'écran |
|---|-----|---------------|--------|-----------------------|
| B.1 | `concept:v2_echte_daten_1217` | les écrans V2 lisent l'état que l'app a **déjà chargé** (Wochenplan, Stammdaten, Qualifikationen, Abwesenheiten, Fuhrpark, Unterkünfte, Material, Vertretungsplan, Katalog) au lieu de la copie ; aucune lecture réseau de plus ; sources de paie non injectées | ceux des écrans V2 | bandeau « Echte Daten · nur lesen » |
| B.2 | `concept:v2_ecran_lage_1217` | la phrase du haut et les verdicts au-dessus du Leitstand | Geschäftsführung, Administrator | Leitstand : la ligne V2 en tête |
| B.3 | `concept:v2_ecran_lage_voll_1218` | la Lage complète (maquette du poste de direction 10.2) à la place du haut de Lage | idem | la Lage en entier |
| B.4 | `concept:v2_ecran_wochenplan_1217` | le verdict sous chaque Schicht du Wochenplan | profils avec la vue « plan » | Wochenplan : une ligne sous chaque Schicht |
| B.5 | `concept:v2_ecran_dossier_1217` | « Zwei Baustellen, ein Mitarbeiter » depuis la Lage ou le Wochenplan ; sur la copie, n'écrit rien | ceux des hôtes | bouton « Dossier » |
| B.6 | `concept:v2_warum_1218` | « Warum? » sous chaque verdict, avec le lien du cas ; sans droit : « nicht freigegeben » | ceux des écrans | « Warum? » sous un verdict |
| B.7 | `concept:v2_ecran_vergleich_1217` | jusqu'à trois variantes P0 · P1 · P2 au-dessus du comparatif A/B | Zwilling-Steuerung | onglet « Vergleich » |
| B.8 a | `concept:v2_ecran_krise_1217` | écran « Krise A · B · C » dans l'onglet Szenarien | Zwilling-Steuerung | onglet « Szenarien » |
| B.8 b | `concept:v2_krise_voll_1218` | la crise complète (16:40, chronologie, Belastungsprobe) ; **sur la copie seulement** (B.1 AUS) | idem | dans la Krise |
| B.9 | `concept:v2_ecran_mz_1217` | « Mein digitaler Zwilling » V2 pour le bureau ; la paie n'est jamais transférée | bureau avec la vue « mein_zwilling » | en tête de Mein Zwilling |
| B.10 a | `concept:v2_ecran_selbst_1217` | Selbstständigkeit par domaine, Stopp par domaine (GF seule) ; Lohn « ausgeschlossen », Geld · Lexoffice jamais automatique | Geschäftsführung | onglet « Selbstständigkeit » |
| B.10 b | `concept:v2_selbst_faelle_1217` | les Fälle par Bereich comptés par le serveur (`v2_selbst_faelle`, 150000 + 160000) ; Stopp avec Rückgängig | GF (`tagesbericht_ablauf_konto() = 'leitung'`) | chiffres par Bereich |
| B.11 | `concept:v2_ecran_stadt_1217` | sur le Planspiel, la couche « Verdikte auf den Baustellen » et « Was wäre, wenn? » ; la ville générée n'est pas touchée | bureau (Planspiel) | couche sous la ville |
| B.12 | `concept:v2_ecran_terrain_1217` | « Terrain et téléphone » : trois hôtes, **dont Heute de l'app Mitarbeiter** | Mitarbeiter (Heute) et Leitung | Heute d'un MA de test |
| B.13 | `concept:v2_ergebnis_1218` | écran « Ergebniskontrolle » (chargé seulement si AN) | Steuerung | le choix « Ergebniskontrolle » mène à l'écran |
| B.14 | `concept:v2_libellen_1218` | les libellés §10.2 dans des écrans **V1** (Wochenplan, Machbarkeit, Cockpit, Kraftstoff) | ceux des hôtes | libellés |
| B.15 | `concept:v2_signale_1218` | les verdicts réels dans « Meine Signale » ; aucun envoi ; **rend effective `v2_signal_zustaende_1218`** | via la porte de `concept:signale_v2_1216` | Meine Signale |
| B.16 | `concept:v2_quellen_zeit_1218` | « Quellen und Zeit » sur le bandeau des sources ; « Neu lesen » réutilise la lecture existante | ceux des écrans V2 | bandeau des sources |
| B.17 | `concept:v2_assistent_1218` | Josan-Assistent lit le modèle V2 (domaine ajouté à `aktiveDomaenen`) ; `AssistentFrage.jsx` intouché | vue « plan » | une question au Josan-Assistent |
| B.18 | `concept:v2_modell_1218` | le **moteur** complété (F1 + F3) : `welt.modell` posé dans `lauf` ; les verdicts peuvent changer (prouvé sur 200 mondes) | ceux des écrans V2 | verdicts |

**Contrôle propre à B.10 b** (la fonction serveur est là, sans clé serveur) :

```sql
select exists (select 1 from pg_proc where proname = 'v2_selbst_faelle') as funktion,
       has_function_privilege('anon', 'public.v2_selbst_faelle(int)', 'execute') as anon_darf;
-- attendu : true, false. L'appel lui-même demande une session de la Leitung (sinon refus) : le constater à l'écran.
```

**Contrôle propre à B.12** (l'app Mitarbeiter est touchée) : avant et 30 min après, le nombre de sessions et d'erreurs côté
Mitarbeiter ne bouge pas. Les journaux du projet le disent ; je n'ai pas de requête SQL pour cela. Sans trafic MA dans la
fenêtre : « non mesuré ».

---

## C. Planspiel — Steuerpult et pouls (décision de la Geschäftsführung)

Le Steuerpult répond à l'ordre de la Chefin du 17.12 (« régler tout le système depuis le Planspiel, sauf la paie »). Les
gestes sont réservés à la Geschäftsführung. Lohn y est toujours « manuell », en lecture seule, et jamais réglé.

| # | Clé | Effet | Contrôle | Retour |
|---|-----|-------|----------|--------|
| C.1 | `planspiel:pupitre_1217` | le Steuerpult sous la ville (son morceau n'est chargé que si AN) ; aucune écriture par la clé | bloc 0, compte d'objets inchangé | `value - 'planspiel:pupitre_1217'` |
| C.2 a | `planspiel:pupitre_regeln_1217` | les règles d'autonomie : aperçu avec le compte exact puis « Ja, anheben » (**écrit des réglages d'autonomie quand la GF confirme**) | ci-dessous | `value - 'planspiel:pupitre_regeln_1217'` |
| C.2 b | `planspiel:pupitre_motor_1217` | régler le moteur ; « Alle Ketten auf Maximum » avec aperçu et confirmation ; une ligne « eigen » n'est jamais touchée ; Lohn : 0 | ci-dessous | `value - 'planspiel:pupitre_motor_1217'` |
| C.4 | `planspiel:jumeau_live_1218` | le pouls en direct de la ville (abonnement et minuterie) ; aucune table ajoutée au Realtime ; paie jamais relue | bloc 0 ; à l'écran, la ville se met à jour sans rechargement | `value - 'planspiel:jumeau_live_1218'` (au prochain montage, le pouls ne repart pas) |

**C.2 — la clé ne règle rien d'elle-même** : elle donne les gestes. Contrôle après allumage, pour constater qu'aucun réglage ne
change sans un geste de la GF :

```sql
select date_trunc('minute', am) as minute, count(*)
from public.zwilling_regler_verlauf
where am >= :T_AN
group by 1 order by 1;
-- attendu : 0 ligne tant que la GF n'a fait aucun geste ; chaque ligne ensuite = un geste confirmé.
-- (colonne « am » : 20261213090000_zwilling_regler ; les trois fonctions de geste de C.2 y écrivent une ligne)
```

### C.3 `planspiel:pupitre_stopp_1217` (client ET serveur ; `20261218450000_bereich_stopp.sql`, déjà posée et classée)

**Effet** : un Stopp par Bereich, posé par la Geschäftsführung. Côté serveur, `zwilling_bereich_stopp_an()` lit la clé.
- **AN** : `vernetzung_stufe` tient compte d'un Stopp posé dans `zwilling_bereich_stopp`.
- **AUS** : `vernetzung_stufe` rend exactement ce qu'elle rendait, même si une ligne existe, et les gestes refusent (55000).
- **Lohn** : jamais (0A000) ; il n'en a pas besoin.

**Contrôle avant** :

```sql
select to_regclass('public.zwilling_bereich_stopp') is not null as tabelle,
       public.zwilling_bereich_stopp_an() as schalter_an,                 -- false avant, true après
       (select count(*) from public.zwilling_bereich_stopp) as stopps;     -- attendu 0
```

**Contrôle après** : `stopps` reste 0 tant que la GF n'a rien stoppé. Après un Stopp, les ordres de ce Bereich ne partent plus :

```sql
select status, count(*) from public.zwilling_auftraege where erstellt_am >= :T_AN group by status;
```

**Retour** :

```sql
update public.app_config set value = value - 'planspiel:pupitre_stopp_1217' where key = 'read_from';
-- puis : select public.zwilling_bereich_stopp_an();  → false ; les Stopps posés restent sans effet (gardés)
```

---

## D. `vernetzung:pont_1218` (client ; appelle le serveur V7 existant) — décision de la Geschäftsführung

**Effet** : un Ablauf **fini à la main** lance ses suites, comme un Ablauf fini par le Zwilling (V7).
- **Portée** : 92 Abläufe sur les 324 qui ont une suite, par le registre `src/lib/vernetzung/pont.gen.js`.
- **Niveau** : chaque suite part au niveau réglé par la Vernetzung (de `nichts` à `starten`).
- **Paie** : marquée, jamais d'écriture sans Ja. `vernetzung:wirkung_lohn_1217` reste AUS (§ 0).

**Ce n'est pas un correctif** : cela met en marche des actions réelles à partir des gestes humains. À allumer quand la
Geschäftsführung le décide, après avoir regardé les niveaux réglés.

**Contrôle avant** :

```sql
select (select count(*) from public.vernetzung_ereignis) as journal_vorher,
       coalesce((select value ->> 'vernetzung:wirkung_lohn_1217' from public.app_config where key = 'read_from'), 'AUS') as lohn;
-- attendu : lohn = 'AUS'
```

**Contrôle après** :

```sql
-- ce que chaque suite a fait depuis l'allumage
select tun, count(*) from public.vernetzung_ereignis where am >= :T_AN group by tun order by tun;
-- attendu : 'paie' ne vaut jamais 'starten' (une suite paie est notée 'paie', rien ne part) ;
-- pas de saut brutal de 'starten' par rapport à la même fenêtre d'hier
```

**Retour** :

```sql
update public.app_config set value = value - 'vernetzung:pont_1218' where key = 'read_from';
```

Plus aucun Ablauf fini à la main n'émet. Ce qui est déjà parti suit le retour de la Vernetzung (Rückgängig par l'exécuteur unique).

---

## E. Hors de cette liste

| Fiche ou clé | Pourquoi |
|--------------|----------|
| `vernetzung:wirkung_lohn_1217` | **proche de la paie** : les suites Lohn restent sans écriture automatique (ordre du Chef, « Lohn: manuell »). Elle doit rester AUS ; le bloc 0 le vérifie. |
| `bestaetigung:woche_ablehnung_kommend` (pose m, rappel) | « Betrifft Lohnstunden » : décision du propriétaire, comme dans `allumage-pose-m.md`. |
| `perf:vendor_export_1216` | interrupteur de **build** (`scripts/lib/chunk-plan.mjs`), pas une clé `read_from` : il se règle au déploiement, pas dans `app_config`. |
| `dokumente-work-mem-1216` | migration sans clé (`20261216100900_dokumente_work_mem.sql`, « écrite seulement ») : rien à allumer. Si elle n'est pas posée, c'est une décision de pose. |

---

## Ce que ce document ne fait pas

- Il n'allume rien et ne lit pas la prod : l'état de départ est celui que COORD m'a donné (relevé de 20:30Z + 7 allumages).
  Revérifier le bloc 0 avant chaque allumage.
- **Noms de colonnes à revérifier au staging avant la prod** :
  - `zwilling_regler_verlauf.am` est vérifié dans `20261213090000_zwilling_regler.sql`. Les gestes de C.2 y écrivent
    (`zwilling_ablauf_stufe_setzen`, `zwilling_kette_stufe_setzen`, `zwilling_selbststaendigkeit_setzen`).
  - `zwilling_auftraege` (`erstellt_am`, `status`) et `vernetzung_ereignis` (`am`, `tun`) sont pris dans leurs migrations
    (120400, 120600).
- Sans trafic dans la fenêtre, un contrôle « après » vide se dit « non mesuré », jamais « 0 erreur, donc bon ».
