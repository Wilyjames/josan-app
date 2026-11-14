# D8 — PLAN zuweisungen → schicht_zeilen (A.mig, 14.11.2026)

Hors train (V5), staging d'abord, M4 seul pour toute pose et toute lecture de base.
Sources : arbre prod @4220f6b695 (aucune migration entre 46b5f01613 et 4220f6b695 ne touche ces deux tables),
copie locale PG16 de la prod (structure seulement, aucune donnée), 20261105010300 (audit E3).
Rien n'est écrit en prod ni lu en prod par ce plan.

## 0. La décision (propriétaire, 05.11)
« BASCULER déclencheurs/droits vers schicht_zeilen (bancs, pas de double heures/cloches), puis mettre
zuweisungen à l'arrêt ; staging d'abord ; aucune suppression. »

## 1. État (structure posée, copie de la prod)
- zuweisungen : 20 colonnes (statut de confirmation : status, bestaetigte_version, antwort_am, deadline_am, quelle, verbucht_*).
  14 déclencheurs : arbzg_zuweisung_tor, trg_00 spalten_check, trg_01 plan_sperre, trg_04 created_by, trg_05 basis,
  trg_05 status_richter, trg_06 deadline_reset, trg_20 verbuchung, trg_70 benachrichtigung, trg_72 ln_anfordern,
  trg_74 chat_team (+ _del), trg_90 updated_at, trg_99 audit. 4 policies (authenticated). Pas dans supabase_realtime.
- schicht_zeilen : 19 colonnes (gemeldet_/abgerechnet_mitarbeiter_id, zuweisung_id, source_key, roh…), aucune colonne de statut.
  4 déclencheurs (spalten_check = audit_g6_plan_tabellen_wache, created_by, updated_at, audit). Écrite par plan_woche_schreiben_kern.
- Lignes (mesure du 05.11, à refaire, étape 0) : zuweisungen prod 0, staging 1.
  → AUJOURD'HUI, tout ce qui lit zuweisungen voit une table VIDE en prod.

## 2. Qui lit encore zuweisungen
- 32 fonctions (copie de la prod). Quatre familles :
  - A. Écrivains par RPC (morts : la confirmation vit dans la KV) : schicht_bestaetigen/_ablehnen/_pendeln,
    woche_bestaetigen, zuweisung_antwort_anwenden, rpc_schicht_antwort, whatsapp_rueckmeldung_erfassen/_validieren,
    backfill_woche_ersetzen, backfill_zuweisungen_ersetzen.
  - B. Aides RLS : ist_kollege, ist_im_gleichen_schicht, ist_eigene_zuweisung, hat_zuweisung_auf_baustelle,
    ist_sakra_auf_schicht_key, ln_zustaendig, team_kollege. Elles portent 11 policies sur 8 tables :
    ansprechpartner, anwesenheit_befunde (×3), baustellen, checkins (×2), plan_bloecke, schichten,
    schicht_zeilen, zuweisungen. Table vide → leurs branches « zuweisung » ne donnent RIEN aujourd'hui.
  - C. Logique : arbzg_schicht_tor, arbzg_tag_befund, buero_tag_nicht_doppelt, kraftstoff_anfrage_einreichen,
    ln_anfordern, ln_verantwortliche_melden, presence_genehmigt_pruefen, push_nicht_stoeren_lage,
    plan_sperre_tabelle_pruefen, plan_sperre_zuweisung_wache, schicht_storno_benachrichtigen, schicht_version_sync,
    uebernahme_sonstige_antraege, bestaetigung_erinnerung_setzen, whatsapp_eingang_benachrichtigen, pruefe_spalten_rechte.
  - D. Fonctions des déclencheurs de zuweisungen (verbuchung, benachrichtigen, ln_anfordern, team_sync/_entfernen,
    status_richter, deadline_reset, basis).
- Client (src, hors bancs) :
  - bestaetigung/repository.js:309 zuweisungIdFinden → null → la RPC de confirmation est sautée (KV seule) ;
  - :334 rpcWoche → woche_bestaetigen (boucle sur zuweisungen vide : 0 ligne) ;
  - todo/logic.js:438 refTabelle "zuweisungen" (texte).

## 3. Le vrai risque (audit E3, toujours vrai)
Heures, cloches, demandes LN et équipes de chat naissent AUJOURD'HUI par les chemins KV du client.
Brancher verbuchung / benachrichtigung / ln_anfordern / chat_team sur schicht_zeilen les ferait partir
À CHAQUE enregistrement du plan, EN PLUS des chemins KV : double heures, double cloches. C'est ce que la décision interdit.

## 4. Étapes (une migration par étape, numéro A.mig à la demande, chacune sous AUS, staging puis prod)
- Étape 0 — Mesure (M4, lecture AGRÉGÉE seulement, staging puis prod) : count(*) de zuweisungen, de schicht_zeilen,
  et de schicht_zeilen sans gemeldet_mitarbeiter_id. Aucune ligne lue.
  Si zuweisungen ≠ 0 en prod : STOP, re-plan (des données vivent encore).
- Étape 1 — Bancs d'équivalence (aucune migration). Monde PGlite avec zuweisungen VIDE.
  Pour chaque fonction A/B/C et chaque policy : sortie identique si on retire la branche zuweisungen.
  Cela prouve que retirer la branche ne change RIEN, et c'est le cas de presque toutes.
- Étape 2 — Aides RLS (famille B) vers schicht_zeilen. Interrupteur read_from["d8:rls_schicht_zeilen"] (AUS = corps d'aujourd'hui).
  ⚠ ÉLARGISSEMENT DE LECTURE : sous AN, un MA verrait ses collègues, Baustellen et checkins par schicht_zeilen.
  Il faut d'abord une DÉCISION ÉCRITE du propriétaire, qui dit quelle colonne vaut « affecté » (gemeldet_ ou abgerechnet_mitarbeiter_id).
  Bancs : par policy, MA affecté / non affecté / Dispo / anon 42501 ; mutant.
- Étape 3 — Famille C, une fonction à la fois : branche zuweisungen retirée (morte, prouvé à l'étape 1),
  ou relue sur schicht_zeilen sous AUS si elle doit vraiment agir (ArbZG, plan_sperre). Toujours à partir de la dernière définition prod.
- Étape 4 — Déclencheurs d'effet (verbuchung, benachrichtigung, ln_anfordern, chat_team). DEUX VOIES, au propriétaire :
  - (a) RECOMMANDÉE : ne PAS les recréer sur schicht_zeilen. Les chemins KV restent la source (aucun doublon possible).
    La décision « basculer les déclencheurs » est remplie au sens « plus rien ne part de zuweisungen ».
  - (b) les recréer sur schicht_zeilen derrière UN SEUL interrupteur par famille, lu PAR LE CLIENT ET LE SERVEUR
    (AN = le serveur fait, le chemin KV se tait), lot App.jsx au jeton. Gros lot, un banc « une seule heure / une seule cloche » par famille.
- Étape 5 — Client (lot app, sous AUS) : zuweisungIdFinden, rpcAntwort et rpcWoche ne partent plus.
- Étape 6 — Arrêt de zuweisungen (AUCUNE suppression, aucun DELETE) : pas de REVOKE sec (ce serait un droit retiré).
  Une garde BEFORE INSERT/UPDATE/DELETE sous read_from["d8:zuweisungen_zu"] = "an" → 42501, service_role passe.
  Les 14 déclencheurs restent (inertes : plus aucun écrivain). COMMENT mis à jour. Les RPC A rendent une erreur claire ou 0.

## 5. Sondes (par étape, a/mig-1111, testées sur copie locale de la prod)
- GARDES : count(zuweisungen) = valeur de l'étape 0 ; md5(prosrc) AVANT de chaque fonction touchée = dernière définition prod ;
  interrupteur de l'étape absent ; numéros précédents posés.
- APRÈS : md5 des corps neufs ; REVOKE public/anon (+ banc anon 42501) sur toute fonction neuve ;
  déclencheurs de app_state / schicht_zeilen comptés (AVANT + n) ; dokumente_wache_probe réalignée si un déclencheur bouge ;
  aucune ligne de zuweisungen ni de schicht_zeilen changée (count égal).

## 6. Retour
Chaque étape : clé read_from retirée = AUS = comportement d'aujourd'hui. Code : create or replace avec le corps prod d'avant (dans l'en-tête).
Étape 6 : clé retirée = zuweisungen réécrivable. Rien n'est supprimé, donc rien n'est à restaurer.

## 7. Décisions demandées à M4 / au propriétaire
1. Étape 2 : colonne « affecté » (gemeldet_ ou abgerechnet_) et OUI à l'élargissement de lecture sous AN.
2. Étape 4 : voie (a) ou (b).
3. Ordre : 0 → 1 → 3 → 6 d'abord (aucun changement de comportement, AUS), puis 2 et 5. La 4 suivra la réponse.
