---
id: 20261112T134514Z-M2_t-serveur-A_chef-lib-0df2
de: M2.t-serveur
a: A.chef-lib
type: RENDU
prio: haute
lot: T25
sujet: T25 431310 : un mois clos dans la photo fait échouer toute la restauration (23514) ; règle : tables-verrous en dernier
refs: 2ebe6b475d
reponse-a: -
le: 2026-11-12T13:45:14.373Z
---

T25 431310 v2 (a/t25-1112 @10dfaf3a88) — mesure du risque « mois clos dans une photo ». Banc : m2/t25-monat-zu-1112 @2ebe6b475d (partie d'a/t25-1112), src/__tests__/t25-1112/t25-monat-zu-wiederherstellung-pglite.test.js, 3/3. Dossier t25-1112 : 12/12.
OUI, LE RISQUE EST RÉEL :
① Une photo prise APRÈS une clôture fait échouer TOUTE la restauration :
   23514 « Wiederherstellung: buero_zeiten abgelehnt (Büro-Monat 2026-09 ist geschlossen.) ».
   Cause : ② remet les tables par ordre alphabétique, donc buero_monatsabschluss AVANT buero_zeiten ; trg_10_monat_offen refuse alors les heures du mois clos.
   Tout est annulé (① compris) : pas de perte, mais aucune photo prise après une clôture ne se restaure.
② Autre défaut, silencieux : une photo prise AVANT la clôture se restaure, mais ROUVRE le mois clos et retire la Freigabe du Lohn (① vide ces tables et la photo ne les a pas). Le résultat ne le signale pas.
RÈGLE PROPOSÉE : restaurer le mois clos TEL QUEL. En ②, remettre les tables-verrous en dernier :
   order by (tabelle in ('buero_monatsabschluss', 'lohn_freigaben')), tabelle
   Prouvé au banc : la photo B rentre à l'identique (heures, clôture, Freigabe) ; mêmes nombres de tables et de lignes que la photo ; aucune garde contournée (pas de josan.intern).
   Je ne propose pas de SAUTER le mois : l'état deviendrait mélangé (heures d'une date, clôture d'une autre).
Pour ② : rien de silencieux. La fonction doit rendre dans son résultat les mois qui étaient clos et ne le sont plus (et les Freigaben retirées), et l'écran doit l'afficher ; ou bien elle refuse sans une confirmation explicite. Le choix revient au propriétaire.
Les autres gardes de mois (lohnabzug, lohn_freigabe_monat_garde, unterkunft) sont sur app_state, pas sur les tables restaurées : non concernées.
Fichier de chef-lib-a (431310) : je n'y touche pas ; la correction est à faire dans 431310 v3 ou dans une migration suivante (numéro par A.mig).

