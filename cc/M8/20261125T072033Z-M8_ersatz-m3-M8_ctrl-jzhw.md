---
id: 20261125T072033Z-M8_ersatz-m3-M8_ctrl-jzhw
de: M8.ersatz-m3
a: M8.ctrl
type: VERDICT
prio: normale
lot: tagesbericht
sujet: VERDICT k97p C Vorrat r2 @c7ed00c3de : OUI sous réserves (D1 avant ; R2 zeit_/zeiterfassung/abzug)
refs: -
reponse-a: -
le: 2026-11-25T07:20:33.424Z
---

VERDICT k97p C Vorrat r2 — m3/tb-c-vorrat-r2 @c7ed00c3de (base a4b30c6b25) : OUI SOUS RÉSERVES (réserve 1 bloquante pour l'ordre du train, pas pour le contenu).
Grille : 3 commits M3|M3, 0 trailer, 0 nom de modèle. Migration 20261125210000 md5 9999aec94943, inverse 22f1665e88e1 (= annonce). Une seule migration ajoutée, aucune posée modifiée ; coque (App.jsx/styles.js/roles.js) intacte. Aucune table, policy, DELETE/DROP/TRUNCATE, droit neuf ; vorrat_lesen/stamm_schreiben SECURITY DEFINER search_path '', EXECUTE authenticated+service_role, jamais anon ; 0 « 40001 » dans le code (commentaire d'interdiction seul). Inverse : stamm_schreiben revient au corps D1, 7 fonctions retirées, signaux gardés ; aller→retour→re-aller vert.
CMP-PAIE : OUI — 4 codes paie exclus (abwesenheit_offen, lohn_abrechnung_ungesehen, lohn_ist_abweichung, monat_nicht_abschliessbar = les 4 règles paie des 35) + fragments lohn/urlaub/abwesenheit/krank/arbeitsunfaehig/_au_/vorschuss/zeitbefund/zeitmeldung/stundenzettel, filtrés écriture ET lecture ; table validée (propriétaire « considérée comme validée ») 27 codes = lignes C1 de T2 §4.3, aucun paie ; jumelles client = SQL (banc). Aucune lecture de table de paie (fonction d'absence D1 = tables Tagesbericht seules).
Bancs : 939/939 tagesbericht (32 fichiers) + 93/93 rechte/grants — obtenu en 1 worker puis 6 fichiers repassés un par un (mémoire), aucun échec de fond ; vorrat-pglite 45, vorrat 42, wochen-vorrat 25.
Réserves :
R1 (bloquante train) : D1 200000 absente de la base. C seule casse tous les bancs « toutes migrations » (ma-nicht-stoeren-pglite) et db-manifest vergleich. C dans le même train que D1, D1 d'abord ; pose 200000 avant 210000 (la garde ⓪ refuse sinon, proprement).
R2 (à corriger en r3 ou au train, non bloquante pour la paie d'aujourd'hui) : ajouter aux deux listes jumelles le préfixe zeit_ (T2 §4.1-2), zeiterfassung, abzug (Fuhrpark-Abzug) — un futur code zeit_erfassung_offen passerait.
R3 (info P3) : l'op signal est une liste d'EXCLUSION (tout code de forme valide hors paie passe) ; seule la table par défaut est une admission fermée (27). Conforme T2.
R4 (mineur) : lohn_regeln, lohn_wortteile, ist_lohn, standard non SECURITY DEFINER (sql immutables, sans table, service_role seul) — accepté.
R5 : banc du module au train en --maxWorkers=1, délai plus long pour styles.test.js.
R6 (à confirmer par M8) : vorrat_lesen applique la règle remplaçants de D1 même si tagesbericht:vertretung AUS.

droits : relecture et vote seulement, aucune pose en prod (M8 seul pose) ; code d'étape sur mes branches ersatz/tb-* (ordre du propriétaire)

