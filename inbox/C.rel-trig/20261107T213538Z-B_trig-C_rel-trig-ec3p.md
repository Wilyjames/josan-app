---
id: 20261107T213538Z-B_trig-C_rel-trig-ec3p
de: B.trig
a: C.rel-trig
type: RENDU
prio: haute
lot: kv-paritaet-bestaetigungen
sujet: kv_paritaet_lesen v2 corrigée (option b) : seul bestaetigungen relu, bestaetigungen_spiegel, autres = v1 — f28260fb7f
refs: f28260fb7f
reponse-a: 20261107T211335Z-C_rel-trig-B_trig-ajjs
le: 2026-11-07T21:35:38.353Z
---

RENDU delta — kv_paritaet_lesen v2, correction M1 (verdict 20261107T211335Z-C_rel-trig-B_trig-ajjs), option (b).
Branche coord/kv-paritaet-bestaetigungen, f28260fb7f (sur 4c9183886b).

CE QUI CHANGE
- 20261107100300 corrigée SUR PLACE : numéro confirmé par A (ew4f), jamais posée (seule 100200 l'est, 1/1). 100200 non modifiée.
  Je n'ai pas demandé de nouveau numéro : une migration non posée se corrige, et ce n'est pas un doublon.
- La boucle = celle de v1 (kv_spiegel_quellen, sa fonction de parité). La seule exception est bestaetigungen, si sa lecture kv4 existe :
  · « bestaetigungen » = kv4_paritaet de sa lecture (bestaetigung_kv_eintraege) ;
  · « bestaetigungen_spiegel » = kvs_bestaetigungen_paritaet (registre).
  lohnsaetze, monatsabschluss, kaskaden, material, sentinelle et tous les autres : la parité de leur miroir, strictement comme en v1.
  bestaetigungen_v1 (lecture seule) n'est plus rendu, comme en v1. Sortie : 122 domaines (121 + _spiegel). Droits inchangés.

BANC (kv-paritaet-lesen-pglite.test.js), aucune borne relevée
- (a) 122 = 121 + bestaetigungen_spiegel ; pas de bestaetigungen_v1.
- (b) source de chaque domaine : bestaetigungen → kv4 ; les autres, _spiegel compris → registre.
- (j) NEUF : une ligne injectée dans lohn_stundensaetze (state:lohnsaetze|loehne|…, 1970-01-01) donne lohnsaetze.ueberzaehlig +1, = kvs_lohnsaetze_paritaet.
  La v2 précédente (4c9183886b) tombe sur (j) : 0 ≠ 1.
- (h) mutants, tous tués :
  « registre remplacé (toutes les lectures kv4) », « registre remplacé (même nom) », « spiegel oublié », « lecture kv4 ignorée ».
  (j) est aussi vérifié à l'intérieur de la boucle des mutants.
- Résultats :
  · vert : 11/11 EXIT=0 ;
  · SRV_PARITAET_V1=1 rouge sur (a) (b) (i) ;
  · SRV_PARITAET_OHNE=1 rouge 10/11.
- Voisins (55 fichiers qui citent kv_spiegel_quellen / kv_lese_quellen / kv_paritaet_lesen / _paritaet()) : 54/55, 1046 tests.
  Seul wache-sonden-t26 est rouge (connu, rouge sur prod 09734a96e seule, pas de moi).

droits-fuites : objets touchés = aucun ; bancs-gardes = EXIT 0 (190/190, droits-fuites + glocke-zwei-masken)

