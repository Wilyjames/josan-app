# Groupe 6 — constats (moteur Netz, escalade, P5 dokumente/todos)

Périmètre (ligne 6 de `perimetre.txt`), lu en entier par tranches :
- `supabase/migrations/20261202000400_netz_perf_lauf.sql` (838 l.)
- `supabase/migrations/20261204100050_netz_eskalation.sql` (1031 l.)
- `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql` (1006 l.)

Contrôle : `registre-pruefen.mjs` → « LECTURE INTÉGRALE PROUVÉE » (3 fichiers, 2875 lignes).

Hors périmètre, consulté par grep ciblé pour répondre aux questions (b) et (a), sans lecture intégrale :
`20261201001100_netz_motor_lauf.sql` (netz_motor_empfaenger, netz_motor_glocke), `20261213696200_n1_eskalation_katalog.sql`
(netz_motor_empfaenger redéfinie), `20261201001000_netz_motor_grund.sql:243` (paliers par défaut). netz_motor_ticken est encore redéfinie
APRÈS mon périmètre (dernière : `20261208022000_netz_dossier_frist_vorgaenger.sql`). Je ne l'ai pas lue : le corps en vigueur peut donc différer.

## Tableau des émetteurs

| job | horaire | fonction | fichier:ligne | type | moment | destinataires | dédoublonnage | clé |
|---|---|---|---|---|---|---|---|---|
| netz-motor (absent du dépôt, seulement en commentaire) | `*/15` (commentaire 20261202000400:47 ; mesuré en prod) | netz_motor_ticken → netz_motor_ausfuehren → netz_motor_glocke | 20261202000400:296-306 (appel), glocke 20261201001100 | `netz_motor` (prio wichtig, notification_upsert) | geste `starten` / `weitergeben` / `erinnern` dû : niveau 3 tout de suite, niveau 2 après `einspruch_stunden` (24 h par défaut, 20261202000400:142,152) ; niveau 1 = proposé, n'émet pas | netz_motor_empfaenger(palier, funktion_id, heute) : 1 Träger du jour, 2 Vertretung, 3 Träger de `leitung_funktion`, 4 toute la GF (profils actifs, tagesbericht_schreibt=false) | quelle_id `netz:motor:<aktion_id>` ; netz_motor_aktionen.schluessel unique (`erinnern:<vorgang>:<palier>:<epoch>[:n]`, `weitergeben:<id>`, `starten:vorschlag:<id>`) ; 1 palier/étape/jour ; plafonds 25 gestes, 10 cloches/passage, 3 cloches/destinataire/jour | netz:motor_1201 (netz_motor_an), netz:stufen_1201, netz:perf_1202, zwilling:eskalation_1204 |
| netz-perf-weiter (absent du dépôt, seulement en commentaire) | `* * * * *` (commentaire 20261202000400:48) | netz_perf_weiter → netz_motor_ticken | 20261202000400:111-126 | comme ci-dessus | reprise d'un passage en tranches | comme ci-dessus | comme ci-dessus | netz:perf_1202 (sinon `{lauf:'nichts'}`) |
| dokumente-ablauf | `0 6 * * *` (UTC, si pg_cron) | dokumente_ablauf_pruefen | p5:584-652 (émission 616-628, cron 647) | `dokument_ablauf` (wichtig) + ligne `erinnerungen` (typ dokument_ablauf, stufe 1 si w≥30 sinon 2, eskalation_rolle teamleiter) | le jour où `ablauf_am - current_date` est EXACTEMENT 30 ou 7 (warnung_tage) | rôles `verwaltung` ET `einsatzleiter` (benachrichtige_rolle) | log_event avec clé `dokument_warnung:<doc>:<w>` (non null = première fois) | aucune |
| dokumente-ablauf (indirect) + trigger trg_60_planbar | quotidien + à chaque écriture de ma_dokumente | mitarbeiter_planbar_setzen | p5:206-255 (238-247) | `dokument_planbar` (einsatzleiter `kritisch`, verwaltung `wichtig`) + INSERT todo auto_vorschlag rôle verwaltung | bascule planbar true→false (Voraussetzung expirée) | rôles einsatzleiter, verwaltung ; todo besitzer_rolle verwaltung | seulement la bascule ; aucune clé sur la notification ni sur le todo (nouveau todo à chaque re-blocage) | aucune |
| trigger trg_60_rueckmeldung | after update todos | todo_rueckmeldung | p5:510-536 (521, 527) | `todo_organisation` / `todo_erledigt` (info) | organisation_status passe à vorgeschlagen ; status passe à erledigt | profil `zugewiesen_von` | transition seulement, aucune clé | aucune |
| trigger trg_60_zuweisung | after insert todos | todo_zuweisung_melden | p5:539-554 (546) | `todo_zugewiesen` (wichtig) | insert quelle=zugewiesen avec besitzer_id | profil besitzer_id | aucune | aucune |

netz_eskalation_* (anwenden/zurueck/lesen) et netz_zwilling_verlauf n'émettent aucune notification.

## Détail

### (a) Calcul des paliers d'escalade côté serveur

- **Où** : `netz_motor_ticken`, phase ⓕ. Dans mon périmètre, version 02.12 : 20261202000400:663-749, version G2 : 20261204100050:804-901.
- **Palier suivant** : `max(palier)` des rappels `erinnern` faits depuis l'époque, plus 1 (20261204100050:848-853). Comptent comme faits : `ausgefuehrt`, `kein_empfaenger` sans `ohne_glocke`, et en simulation `simuliert` de stufe ≥ 2. Au-delà de 4, plus rien (863). Un seul palier par étape et par jour de Berlin (864).
- **Seuil** : `w.paliers.{erinnerung,vertretung,leitung,gf}` lu dans `netz_motor_werte()` (865-866). Les valeurs par défaut sont 1/2/3/5 (20261201001000:243). Le seuil est donc à **+1/+2/+3/+5 jours ouvrés, CONFIRMÉ**.
- **Test** : `netz_motor_werktage_seit(v_ursprung, v_heute) < v_schwelle` → on passe (869). `v_ursprung = greatest(frist, v_epoche_tag)`, lissé pour l'arriéré à `werktage_plus(epoche_tag, rang / max_glocken_pro_empfaenger_tag)` (833-836).
- **Frist du pas** : colonne `netz_motor_vorgaenge.frist` (date), posée par `netz_motor_vorgang_oeffnen` à `netz_motor_werktage_plus(heute, schritt.frist_werktage)`. Défaut 0 (20261202000400:185). Elle vient du JSON `tagesbericht_ablaeufe.schritte[].frist_werktage`.
- **Frist en Std.** : **aucune** côté SQL. `frist_std` n'apparaît dans aucune migration (grep). On ne le trouve que dans `src/modules/planspiel1215/lesen/*.js`, `scripts/ablaeufe-1216/*` et `docs/ablaeufe-1216/*`. `netz_eskalation_pruefen` n'accepte que `palier` et `nach_werktagen`, entiers de 1 à 60 (20261204100050:150-163). Toute autre clé → « unbekanntes Feld ».
- **Chaîne G2** (clé `zwilling:eskalation_1204`) : la chaîne de l'étape, sinon celle de l'Ablauf (netz_eskalation_ketten). Elle remplace le palier (premier palier de la chaîne ≥ palier calculé) et le seuil (`nach_werktagen`) (854-867). Elle reste en jours ouvrés, avec un minimum de 1.
- **Migration additive pour des paliers en heures**, sans changer le comportement quand la clé est AUS :
  1. Nouvelle clé read_from, par ex. `netz:frist_std_…`.
  2. Colonne nullable `netz_motor_vorgaenge.frist_ts timestamptz`, posée dans `netz_motor_vorgang_oeffnen` seulement si la clé est AN et que `schritt.frist_std` existe (`eroeffnet_am + frist_std h`). Point d'insertion : 20261202000400:183-186, dans la dernière redéfinition en vigueur.
  3. Dans ⓕ, une branche juste après le calcul de `v_schwelle` (équivalent de 20261204100050:867) : si clé AN et `frist_ts` non nul, comparer `now() - frist_ts` à un seuil en heures (`w.paliers_std` ou une chaîne `nach_stunden`). Il faut aussi lever, pour ces pas seulement, la règle « un palier par jour » (ligne 864), sinon on ne peut pas sonner deux fois dans la même journée.
  4. Étendre `netz_eskalation_pruefen`/`kanon` pour accepter `nach_stunden`, sous la même clé.
  5. Base obligatoire : le corps EN VIGUEUR (20261208022000), pas celui de mon périmètre.

  Avec la clé AUS, `frist_ts` reste null et la branche n'est jamais prise : le comportement est identique.

### (b) Choix de l'empfaenger et actions à empfaenger vide

- `netz_motor_aktion_anlegen` n'écrit JAMAIS `empfaenger` (20261202000400:146-155).
- La colonne n'est remplie que dans deux cas :
  - par `netz_motor_ausfuehren`, à l'exécution réelle d'un `starten` / `weitergeben` / `erinnern`, et seulement si `cardinality(v_empf) > 0` (310-314) ;
  - en mode test, par le passage qui simule un `weitergeben` ou un `erinnern` (611, 740).
- Elle reste donc vide (NULL) pour :
  1. tous les gestes `schliessen` (la branche ne calcule aucun destinataire, 245-263) ;
  2. tous les gestes non exécutés : `vorgeschlagen` (stufe 1, en attente d'un humain), `wartet`, et les gestes rendus `hinfaellig` avant d'avoir sonné ;
  3. les gestes exécutés pour lesquels `netz_motor_empfaenger` a rendu `{}`. L'état est alors `kein_empfaenger` (293-294).
- Cas 3 en détail : `netz_motor_empfaenger` (20261201001100:90-125, redéfinie par 20261213696200) rend :
  - au palier 1, le Träger du jour de `funktion_id` via `tagesbericht_traeger_am`. Il est vide si le schritt n'a pas de `funktion_id` (`netz_motor_traeger` rend null pour une fonction null) ou s'il n'y a pas de Träger ce jour-là ;
  - au palier 2, une `tagesbericht_zuordnungen` art=`vertretung` présente (ou, clé katalog AN, le catalogue `zwilling_vertretung`) ;
  - au palier 3, il faut `w.leitung_funktion` ;
  - au palier 4, la GF entière.
- Pour `starten` / `weitergeben`, la fonction prise est celle du schritt cible (20261202000400:273, 282, 780-784).
- **Hypothèse non vérifiée ici** (les modèles d'Ablauf ne sont pas dans mon périmètre) : les Abläufe tankbeleg, tank_beleg_fehlt, abwesenheit_ersatz, fahrzeug_nehmen et wochenplan_bestaetigung auraient des schritte sans `funktion_id`, ou une fonction sans Träger, sans Vertretung ou sans leitung_funktion. Sinon, il s'agit simplement de gestes `schliessen` ou non exécutés. À trancher en lisant `tagesbericht_ablaeufe.schritte` et `netz_motor_aktionen.aktion/zustand`.
- Bruit d'origine : un palier sans personne (`kein_empfaenger` sans `ohne_glocke`) compte comme fait et l'échelle monte (851). Le rappel est donc « consommé » sans que personne n'ait été sonné.

### (c) Démarrage d'un Ablauf

Mon périmètre ne contient ni `ausloeser` ni `n3_ereignis_start_ziel`. Le moteur démarre un Ablauf de trois façons :

1. **Proposition** : une ligne `tagesbericht_netz_vorschlaege` avec `stand='offen'`, `tun='starten'` et `erstellt_am >= v_start`, dont la source (`quelle`) est encore vraie (`netz_motor_fakt_da`), avec `netz_motor_stufe('starten', …) >= 2` et pas d'étape 1 vivante. Le moteur crée alors le geste `starten:vorschlag:<id>` (20261202000400:647-657). À l'exécution, `netz_motor_ausfuehren` rejuge le fait, ouvre l'étape 1 (`herkunft 'motor'`) et sonne son Träger (264-276). Qui crée les propositions : hors périmètre.
2. **Observation des dossiers** (ⓑ, 495-521) : pour chaque dossier de `netz_motor_dossiers()` (modell, anlass), le moteur ouvre la plus petite étape non `erledigt` (`herkunft 'dossier'`), **sans cloche**. L'escalade ⓕ peut ensuite sonner.
3. **Relais** : fermer une étape (`erledigt` / `fakt_da`) crée `weitergeben` vers `nr+1` (255-258).

### (d) dokumente-ablauf J-30/J-7

- `dokumente_ablauf_pruefen` (p5:584-641) notifie les **rôles `verwaltung` et `einsatzleiter`** (type `dokument_ablauf`, wichtig). Elle insère aussi une ligne `erinnerungen` avec `eskalation_rolle='teamleiter'`.
- Le MA concerné n'est pas notifié.
- **Défaut** : la condition est `v_tage = w`, strictement (615). Si le job ne tourne pas ce jour-là, l'alerte J-30 ou J-7 est perdue pour toujours.
- Le calcul se fait en `current_date` (UTC sur le serveur), pas sur le jour de Berlin, alors que le cron tourne à 06:00 UTC.
- `mitarbeiter_planbar_setzen` est rappelée une fois par document, donc N fois pour un MA qui a N documents. Il n'y a pas de doublon d'alerte, parce qu'elle ne notifie qu'à la bascule.
- Un MA rebloqué produit un nouveau todo à chaque fois, sans dédoublonnage (244-247).

## Vérification des défauts

- **C.2 « aucun cron.schedule pour netz_motor_ticken dans le dépôt (20261202000400:47) » — VRAI.**
  - 20261202000400:47-48 n'est qu'un commentaire (« CRON (M3, avec la clé AN) : garder "*/15" pour netz_motor_ticken et AJOUTER chaque minute select cron.schedule('netz-perf-weiter', …) »). netz-perf-weiter n'est donc pas planifié non plus.
  - Un grep sur `supabase/` ne trouve aucun `cron.schedule` pour netz-motor. Les seules mentions sont `cron.unschedule('netz-motor')` en commentaire dans `supabase/rollback/20261201001100_netz_motor_lauf_inverse.sql:5`, et la requête de mesure `scripts/ablaeufe-1216/messung.mjs:68` (lit `cron.job` jobname 'netz-motor').
  - Le job `*/15` mesuré en prod a donc été posé à la main, hors migrations.
- **C.3 « paliers uniformes même pour pas à Frist 0 » — VRAI (clé G2 AUS), PARTIEL (clé G2 AN).**
  - Seuils `w.paliers`, identiques pour toutes les étapes (20261202000400:714-717). Une Frist 0 donne `frist = heute` (185) : rappel à +1 WT, Vertretung à +2, Leitung à +3, GF à +5, comme pour tout autre pas.
  - Avec G2, une chaîne par étape est possible (20261204100050:854-867), mais toujours en jours ouvrés, ≥ 1. Rien en heures.
- **C.5 « 60 des 106 actions du moteur n'ont aucun destinataire » — cause dans le code : CONFIRMÉE (mécanisme), répartition NON MESURÉE ici.**
  - `empfaenger` n'est écrit qu'à l'exécution d'un starten/weitergeben/erinnern avec au moins 1 destinataire (20261202000400:314).
  - Il reste donc NULL pour les `schliessen`, pour les gestes `vorgeschlagen`, `wartet` ou `hinfaellig`, et pour les `kein_empfaenger` (schritt sans funktion_id ou fonction sans Träger, sans Vertretung ou sans leitung_funktion).
  - Une partie des 60 est donc « normale » (schliessen, en attente). Seuls les `kein_empfaenger` sont un vrai défaut de destinataire.

## Compte-rendu

- Contrôle : `LECTURE INTÉGRALE PROUVÉE` (3 fichiers, 2875 lignes).
- Escalade : +1/+2/+3/+5 jours ouvrés (`w.paliers`, défaut 20261201001000:243), comptés depuis `netz_motor_vorgaenge.frist` (date, `frist_werktage`). Aucune Frist ni aucun palier en heures dans le SQL (`frist_std` n'existe que dans le front et les docs).
- C.2 VRAI : le cron netz-motor (et netz-perf-weiter) n'existe qu'en commentaire ; la prod a un job posé à la main.
- C.3 VRAI : paliers identiques pour toute étape, Frist 0 comprise ; G2 permet une chaîne par étape mais en jours ouvrés seulement.
- C.5 : `empfaenger` n'est rempli qu'à l'exécution réussie d'un geste qui sonne ; les `schliessen` et les gestes en attente sont toujours vides, et les `kein_empfaenger` viennent d'un schritt sans `funktion_id` ou d'une fonction sans Träger.
- dokumente-ablauf : alerte seulement au jour exact (J-30 ou J-7) ; un jour manqué la perd. Destinataires : rôles verwaltung et einsatzleiter. Le todo de blocage planbar n'est pas dédoublonné.
- netz_motor_ticken est redéfinie après mon périmètre (dernière : 20261208022000) : toute migration additive doit partir de ce corps-là.
