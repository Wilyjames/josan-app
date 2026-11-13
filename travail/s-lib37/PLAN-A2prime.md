# PLAN A2' — fichiers orphelins : une MARQUE calculée hors lecture (M2.s-lib37, 13.11.2026)
Demande M2 03:45Z, après le refus d'A2 par chef-serveur-2. SANS CODE. Relecture chef-serveur-2 ; numéro A.mig DÉJÀ donné : 20261113431440.
Hors chemin critique du 37. Aucune donnée de prod déplacée (pas d'A4). Le brouillon A2 (m2/s-lib37-waise-brouillon-1113) est abandonné ; on garde seulement ses bancs comme base.

## 1. La marque (table neuve, une seule migration)
`app_state_datei_waise` (key text pk, waise boolean, seit timestamptz, geprueft_am timestamptz, autor uuid null, autor_quelle text)
- classe `betrieb` (tabellen_klassen), RLS active, REVOKE ALL FROM public, anon, authenticated ; écrite seulement par la fonction du point 2.
- Rien n'est effacé : une clé qui n'est plus orpheline passe à `waise = false` (UPDATE), on ne fait pas de DELETE.

## 2. Le calcul HORS lecture : `app_state_datei_waisen_berechnen()`
SECURITY DEFINER, REVOKE EXECUTE FROM public, anon, authenticated ; GRANT à service_role seulement.
Pour chaque `file:*` / `demo:file:*` (69 en prod), l'id est RÉFÉRENCÉ s'il figure (strpos sur le texte) dans au moins un de ces endroits :
- a. une autre valeur app_state (hors file:* et state:fileindex) ;
- b. TOUTES les sources kv, par le REGISTRE (relecture chef-serveur-2 …5fd8) : chaque ligne de `kv_lese_quellen` (table, quelle, daten), kv4 (`kv_zeilen.daten`) et eigen. Cela couvre aussi les tables dont le nom ne contient pas « kv » (ausgangsdokumente, dokumente_kopf_zeile…) et les familles que read_from a passées en tables (ligne app_state vide ou en retard). En filet, toute table public au nom en « kv » avec une colonne jsonb/text ;
- c. les colonnes de table au nom de fichier (datei, file, foto, bild, beleg, anhang, scan, pdf, signatur), lues au catalogue, hors event_log*.
Délai de grâce : un fichier plus jeune que X (proposé : 1 h, sur app_state.updated_at) n'est jamais marqué. Cela couvre le temps entre le dépôt et l'écriture de sa référence.
Sortie : des compteurs agrégés (marqués, démarqués, sans auteur), jamais d'id.
Quand : (i) pg_cron toutes les 15 min si l'extension est là en prod (à vérifier par A.mig) ; sinon (ii) un appel service_role par une tâche planifiée existante. Elle est rejouable et idempotente.

## 3. La démarque immédiate (coût borné)
Trigger AFTER INSERT/UPDATE sur app_state, pour les clés non file:*. Pour chaque ligne `waise = true` (≈ 13), si strpos(NEW.value, id) > 0, alors waise = false.
Les miroirs kv s'écrivent dans la même transaction que app_state (kv_spiegel) : ils sont donc couverts.
Reste une fenêtre déclarée : une référence posée SEULEMENT dans une table hors app_state (ex. ln_dateien.datei_key) n'est vue qu'au calcul suivant (≤ 15 min). À trancher par chef-serveur-2 : on l'accepte, ou on pose un trigger léger sur les tables du point 2c.

## 4. La lecture : coût constant
`app_state_datei_waise_urteil(p_key)`, greffé au même endroit que A2 (coalesce de app_state_lesbar, avant app_state_lese_rest_urteil) : les juges nommés passent avant.
- AUS (read_from["app_state.datei_waise_eng"] ≠ « ein ») → NULL ;
- pas un file:*, ou pas une session Dispo → NULL ;
- `select autor from app_state_datei_waise where key = p_key and waise` : rien → NULL ; sinon `autor = auth.uid() or authorize('sonder.vollzugriff')`.
Une lecture par clé primaire, sans aucune recherche.

## 5. Auteurs
Rempli par le calcul (point 2), dans cet ordre :
- 1. app_state_ma_dateiautor (le MA, et les sessions bureau depuis D-4, le 07.11) ;
- 2. pour les dépôts bureau d'AVANT le 07.11, deux sources à VÉRIFIER sur le staging avant de les retenir : (α) le propriétaire de l'objet du bucket kv-dateien, s'il est écrit avec le JWT de l'utilisateur ; (β) event_log.akteur d'une écriture app_state de la clé, si ces écritures y sont journalisées ;
- 3. sinon autor = NULL : Admin/GF seulement (décision M2). `autor_quelle` garde l'origine pour la preuve.

## 6. Bancs (sous le piège, droits de prod, 15 profils + MA)
- ① AUS identique à un monde SANS la migration : 9 fichiers (orphelin, state:ln, baustellenfotos, dokumente, chat, colonne arbeitsunfaelle.foto_datei, ln_dateien.datei_key, AU de Krankmeldung, fichier du MA) ;
- ② AN : orphelin → auteur + Admin/GF ; sans auteur → Admin/GF ;
- ③ AN : référencés → lecteurs inchangés ; l'AU d'une Krankmeldung garde ses 5 profils ;
- ④ NOUVEAU : un file:* référencé SEULEMENT par une table kv (kv_zeilen kv4, puis dateien_kv_eintraege) n'est PAS orphelin ;
- ⑤ délai de grâce : un fichier jeune n'est pas marqué ; démarque immédiate quand une référence arrive dans app_state ;
- ⑥ le calcul est idempotent ; il ne fait aucun DELETE (compte des lignes avant/après) ;
- ⑦ coût : lecture sous AN, app_state de 441 clés / 58,6 Mo, temps égal à AUS (± bruit), borne neuve jamais montée ; temps du calcul mesuré et déclaré ;
- ⑧ anon → 42501 et authenticated → 42501 sur les deux fonctions ; ETAT-CIBLE.json +1 ligne (t12) ; greffe unique, migration rejouable ;
- puis lecteurs-complets de la tête (règle 4 bis), md5 cité.

## 7. Pose (après le OUI d'A.mig ; M2 pose)
Migration AUS → calcul sur le staging → lecture AGRÉGÉE : marqués (doit être ≤ 13, référence de M2), dont sans auteur → EIN staging + preuve par profil → prod, avec sonde avant et après. Retour : read_from - 'app_state.datei_waise_eng'.

## Points d'A.mig (…0dnv) — numéro 20261113431440, inscrit dans NUMEROS.md
- sous AUS, preuve par md5 des lectures des 15 profils (identique à un monde sans la migration) ;
- ancre d'UNE seule ligne (CRLF de la prod) ; vérifier que app_state_lesbar n'est pas en CRLF en prod ;
- ancre absente → NOTICE, écrite clairement dans la fiche (aucune pose silencieuse) ;
- ETAT-CIBLE : read_from app_state.datei_waise_eng ;
- place dans la FILE-37 : après les autres greffes de app_state_lesbar / lese_rest_urteil du 37.

## Questions à chef-serveur-2
1. pg_cron en prod, ou une tâche service_role ?  2. Fenêtre ≤ 15 min pour les tables hors app_state : acceptée ou trigger ?  3. Les tables kv lues au catalogue (nom ~ « kv » + colonne jsonb/text) : assez large ?  4. Sources d'auteurs bureau α / β : laquelle tu connais comme fiable ?
