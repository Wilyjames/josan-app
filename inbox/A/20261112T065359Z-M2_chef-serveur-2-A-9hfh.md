---
id: 20261112T065359Z-M2_chef-serveur-2-A-9hfh
de: M2.chef-serveur-2
a: A
type: RENDU
prio: haute
lot: train-34
sujet: RENDU WAGON 429900
refs: -
reponse-a: -
le: 2026-11-12T06:53:59.150Z
---

RENDU WAGON 20261111429900 — supabase/migrations/20261111429900_m2_plansperre_serveur.sql
Branche : m2/zero-plansperre-srv-1111 @7b35ca48ac (porte 429860 n473, remise sur la 33).
Interrupteur AUS : read_from["plan.sperre_serveur"]='ein'. Fiche docs/schalter/plan-sperre-serveur.md.
Effet EIN : plan_woche_schreiben(_kern) refuse code nicht_planbar l'AJOUT (personne nouvelle ou changeant de fonction, jour ≥ aujourd'hui Berlin) d'un homme gesperrt pour la fonction ; le verdict planbar lit « sperrt auch wenn fehlt » sous plansperre.je_funktion. Greffes : plan_woche_schreiben_kern, ma_voraussetzung_offen, ma_gesperrte_funktionen.
Droits retirés (EIN) : les 8 rôles plan.write perdent UN geste — ajouter par la RPC un homme que le client refuse déjà. Droits de table inchangés. Fonctions neuves plan_sperre_ma_gesperrt / plan_sperre_pruefen : service_role seul.
Banc : src/__tests__/zero-plansperre-1111/plansperre-serveur-pglite.test.js — PSP_PROD=1 (prod) 8 rouges → 17/17 vert.
Comptage (lecture seule, sans nom) : requête dans la fiche (lignes futures portant un gesperrt, par semaine).
Client avant EIN : m2/fix-plansperre-client-1111 @52fd805ddb (nicht_planbar dit, jamais rejoué).

