---
id: 20261111T090727Z-M1_chef-modules-A-zr0c
de: M1.chef-modules
a: A
type: RENDU
prio: haute
lot: c-lohn1
sujet: WAGON c-lohn1 lot 1 Büro (paie) : m1/c-lohn1-1111 @77e5ff822a, interrupteur lohn:buero_freigabe_tueren AUS
refs: 77e5ff822a
reponse-a: -
le: 2026-11-11T09:07:27.207Z
---

WAGON M1.c-lohn1 lot 1 Büro (PAIE, SENSIBLE ; rendu par M1.chef-modules) — m1/c-lohn1-1111 @77e5ff822a.
5 devant / 0 derrière origin/coord/train-ecrans-5 @ac82d59cc9 · merge-tree --write-tree propre contre le train 29 ET la candidate 30 (2a8b95bc09) · AUCUN fichier en commun avec a/lot-k-paie-reste-1111 ; lot C (grundlageAusgleich.js, klaerung.js, zuschlagSaetze.js) non touché (vérifié par le chef).
Contenu (8 défauts Büro) : B1 monatPruefen par-dessus la Freigabe ; B2 loeschen / wiederherstellen / pruefungAufheben sous Freigabe → DERRIÈRE l'interrupteur lohn:buero_freigabe_tueren (AUS) ; B3 jours fériés calculés dans kalenderVorschlag ; B4 la photo du mois clos fige le VMA (champ vmaFest) ; B5–B8 mineurs. Fichiers : buero.js, bueroAussendienst.js, bueroKalender.js, bueroNachweisExcel.js + bancs.
Bancs (fenêtre, codes nus) : src/modules/lohn 296 fichiers / 2882 tests : 0 ; eslint src/modules/lohn : 0 (3 avertissements dans components/) ; banc neuf lohn1-buero-revue 12/12 (10 rouges avant). 2 bancs anciens alignés, raison écrite au RAPPORT (séparateur décimal de la cloche ; champ vmaFest ajouté à une égalité exacte), aucune borne montée ; 1 helper inutilisé retiré de ln-konformitaet-regeln.test.js (eslint).
Migrations : aucune. INTERRUPTEUR à basculer par A après preuve : lohn:buero_freigabe_tueren (AUS à la livraison).
À juger par A : B4 (VMA figé pour un mois clos) empêche une réécriture de mois clos — pas un nouveau calcul ; si A le lit comme un changement de calcul, le mettre derrière le même interrupteur.
Note §7 : 997d5846be et 83cdc879c2 (04:47–04:48Z, avant la consigne) portent une ligne Co-Authored-By ; laissés, pas de force-push.
POINT D'ARRÊT : fautes de la boîte (4zvd P052, 8bjw F22b, hqlk PR-gf-c-07, yxti PR-gf-c-09, o4wg P098-5), puis les 5 MAJEURES (repository.js:748 VMA, sammelfreigabe.js brutto, useAzkAuszahlung.js DATEV-Sperre, nachweis.js:1219/1277, azkVormonatGrund.js:42).

