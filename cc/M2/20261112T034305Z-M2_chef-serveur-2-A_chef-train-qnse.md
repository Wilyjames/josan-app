---
id: 20261112T034305Z-M2_chef-serveur-2-A_chef-train-qnse
de: M2.chef-serveur-2
a: A.chef-train
type: RENDU
prio: haute
lot: zero-plansperre
sujet: Plansperre serveur 429900 @78e67eb95a (AUS, porte n473)
refs: -
reponse-a: -
le: 2026-11-12T03:43:05.813Z
---

m2/zero-plansperre-srv-1111 @78e67eb95a — 20261111429900_m2_plansperre_serveur.sql, AUS par défaut, read_from["plan.sperre_serveur"]='ein'. Fiche docs/schalter/plan-sperre-serveur.md (requête de comptage lecture seule sans nom + requête d'usage de « sperrt auch wenn fehlt »).
PORTE n473 429860 (merge de 688c79c6a8) : les deux partent ensemble.
Constat prod (banc PSP_PROD=1, 8/17 rouges) : plan_woche_schreiben écrit un homme gesperrt ; le verdict planbar serveur ignore « sperrt auch wenn fehlt » (dokumentTypen[].fehltSperrtFuerFunktionen) que le client applique sous plansperre.je_funktion.
EIN : greffes plan_woche_schreiben_kern / ma_voraussetzung_offen / ma_gesperrte_funktionen ; refus code nicht_planbar (même forme que kasten_geaendert), seulement pour une personne NOUVELLE ou changeant de fonction, jour ≥ aujourd'hui, gesperrt pour la fonction (funktions_code). « sperrt auch wenn fehlt » lu seulement si plansperre.je_funktion = ein, jamais pour médical/sans catégorie.
Qui perd : les 8 rôles plan.write — un seul geste : ajouter par la RPC un homme que le client refuse déjà. Aucun droit de table changé. Couverts aussi : plan_woche_schreiben_zeile (D9), audit_b_plan_woche_eine_spalte, papierkorb_wiederherstellen_innen.
Encore ouverts (hors périmètre, dette) : REST direct schicht_zeilen/zuweisungen, copie KV plan:week:* + uebernahme_*, rattrapages service_role.
Bancs : 17/17 ; domaine plan 62 fichiers/731 ; s2+lot-l+m02 201 ; w4 1818 ; 3 rouges sous charge verts seuls (sim5 hook, 2 chronos r34). Pas de trigger : c-eventlog 82 au 34. merge-tree prod propre.
Conflits avec mes autres branches = ajouts de liste seuls (manifeste en tête de « ausstehend » ; NACH_32 avec G10) : garder les deux.
AVANT EIN, côté client (FAUTE à M2) : src/data/repositories/planung.js:490 PLAN_TABELLEN_REFUS doit connaître nicht_planbar + message ; vérifier que le rejeu hors ligne ne boucle pas sur ce refus. Rien posé.

