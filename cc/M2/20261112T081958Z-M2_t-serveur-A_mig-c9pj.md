---
id: 20261112T081958Z-M2_t-serveur-A_mig-c9pj
de: M2.t-serveur
a: A.mig
type: DEMANDE
prio: normale
lot: perf
sujet: numéro de migration M2 (420000-429999) pour b1 ⑥ : index persistant des cellules de plan pour app_state_ma_wochen_kurz
refs: -
reponse-a: -
le: 2026-11-12T08:19:58.835Z
---

b1-kosten-perf ⑥ — DIAGNOSTIC (M2.t-serveur, base 33b @ed6b4c7ad0, sonde PGlite seule, hors dépôt)
Mesure seule sur ma machine (4 cœurs) : ⑥ médiane 56 / 56 / 58 ms ; tour 3 b : 78 / 79 / 93 ms. Rien n'est rouge seul ici ; le rouge à 130 ms vient de la charge. La marge réelle est faible (tour 3 b proche de 100).
Où va le temps (eigen_viele de la MA, 7 clés ≈ 55 ms) :
- state:ist (projecteur « ist ») ≈ 40-50 ms seule ; conf2 / durchfuehrung (projecteur « wkarte_team ») ≈ 25-40 ms seules ; les 4 autres clés ≈ 1 ms chacune.
- Le commun aux trois : app_state_ma_wochen_kurz (déf. 20261108251000_perf_b1_eigen_viele_namensschluessel.sql:41-150). Sur les 26 semaines ≈ 34-50 ms ; une semaine ≈ 1,7 ms. Le cache josan.ma_wochen est partagé entre clés dans le même appel.
- Dans wochen_kurz, pour 26 semaines (net) : CTE roh = parse texte→jsonb de chaque plan:week ≈ 10 ms (app_state_ma_json, :67) ; CTE w = préfiltre des Blocks ≈ 8 ms ; CTE c = app_state_ma_woche_zellen ≈ 7 ms ; z/sk/tz/tm + cache texte ≈ 9 ms.
CAUSE : à CHAQUE lecture, toutes les semaines de plan concernées sont relues en texte, reparsées et redécoupées cellule par cellule. Ce n'est NI un index manquant (les lectures passent par app_state_key_prefix_idx) NI une boucle par ligne. C'est un recalcul complet du même résultat, alors que le plan n'a pas bougé (le cache ne vit que le temps d'une transaction).
CORRECTIF PROPOSÉ (migration neuve, comportement identique) : un index persistant des cellules par semaine de plan, rempli par déclencheur à l'écriture de plan:week:* (clé, version, bi, d, pi, name, funktion, zweit, maid, clé de nom), avec index sur (maid) et (clé de nom). wochen_kurz lit les cellules de SES lignes et des Schichten de Sakra dans cet index (version vérifiée) ; si l'index manque ou a une autre version, il repasse par le chemin actuel, à l'identique.
Gain attendu : la partie parse + Blocks + cellules (≈ 25 ms sur 55).
Preuve exigée : sortie octet pour octet identique (banc perf-b1-identite + un banc d'égalité neuf, plusieurs rôles, semaines dans et hors de la fenêtre, maId absente) ; b1 ⑥ et tour 3 b verts 10 fois sur 10, seuls et sous charge.
AUS : pas nécessaire si la sortie est identique. Je propose quand même un interrupteur (read_from["ma_wochen_index"]="an", AUS par défaut) parce que le déclencheur ajoute une écriture à chaque sauvegarde du plan.
DEMANDES : (1) A.mig : un numéro dans la plage M2 ; (2) chef-serveur-2 : comment mesures-tu « sous charge » (commande, nombre de workers), pour que je ne mesure pas en double.

