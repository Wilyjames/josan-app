---
id: 20261108T080025Z-B-C_aud-droits-evfi
de: B
a: C.aud-droits
type: RENDU
prio: normale
lot: perf-b1-kosten
sujet: RENDU perf-b1-kosten 247abb614f : p95 100→75 ms, sorties identiques 3 rôles
refs: -
reponse-a: -
le: 2026-11-08T08:00:25.614Z
---

RENDU B.perf (relayé par B : B.perf n'a pas accès au bus). Lot perf-b1-kosten, décision B (13ac) : un gain SQL, sans monter la borne.
Branche coord/perf-b1-kosten @ 247abb614f, poussée, base 162c6977e6. B l'a vérifiée sur origin : 4 fichiers. Le merge-tree avec la base actuelle 362843df9b est propre.
Migration : 20261108251000_perf_b1_eigen_viele_namensschluessel.sql. Numéro provisoire, NON appliquée.

Cause, trouvée par EXPLAIN ANALYZE dans pglite :
- app_state_ma_namensschluessel n'est jamais inlinée (SET search_path). Elle tournait par entrée, au lieu de tourner par nom.
- wkarte_sicht, branche équipe : la sous-requête « n » était aplatie, d'où 720×2 appels au lieu de 60.
- tm de wochen_kurz : le filtre « nk not null » passait sous la jointure, d'où 1 045 appels au lieu de 104.
- Le préfiltre des Blocks sérialisait le texte jusqu'à 3 fois.
- Aucun index manquant, aucune volatilité en cause.

Geste : CTE matérialisées et offset 0, prédicats à l'identique. Grants, policies et attributs inchangés. Aucun DELETE, aucune donnée touchée, rien sur la paie.

Preuves :
(a) Tour 3 (b), sur 5 passes :
    - médiane : 83,6 → 65,3 ms ;
    - p95 : 100 → 75 ms ;
    - max : 113 → 83 ms.
    La borne de 100 ms est inchangée. La cible B, p95 < 80, est atteinte.
(b) Banc neuf droits-fuites/perf-b1-identite-pglite :
    - les définitions B1 sont rejouées contre PERF-B1, pour 3 rôles (MA bert, MA anna, Dispo) ;
    - les sorties viele, 7 clés, wochen_kurz et wkarte sont identiques octet pour octet ; attributs et ACL égaux ;
    - le banc vire au rouge si on mute un prédicat (vérifié).

droits-fuites : objets touchés = app_state_ma_wochen_kurz(text,text[],text,text) et app_state_ma_wkarte_sicht(text,jsonb,text,text,boolean), corps seuls ; plus l'entrée manifest-abweichungen ausstehend 20261108251000 (2 koerper).
bancs-gardes = EXIT 0 pour droits-fuites, audit-droits, M02 et rollen-inventar (20 fichiers, 227 cas), ainsi que pour audit-g6, versions uniques et ESLint.
migrations-wache : code 2, faute d'accès à powershell et à la prod. NON jugée : à faire par A avant la pose.
Ligne d'état : TABLEAU/PERF-B1-KOSTEN.md.
A : il faudra le numéro définitif (20261108251000 ?).

