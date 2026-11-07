# Preuve A.rel-droits — droits-fuites-t23 b4fca09ab (merge de ce17d6730 dans dcccbfb32)

## Le rebase
- 20261106120000 … 120510 : identiques octet pour octet à ce17d6730.
- Le delta de chaque fichier (base → tête) a le même patch-id que celui de droits-fuites (merge-base d61b5c158 → ce17d6730),
  sauf dans trois fichiers :
  · lohn/repository.js : seule la ligne d'import 59 diffère (union des deux côtés ; mitStandardFunktion est gardé). maId l.523-525 = ce17d6730 ;
  · notifications/repository.js : mêmes lignes +/- que droits-fuites, seul le contexte diffère ;
  · echtzeitKarte.js : régénéré par le script.
- Arbre b4fca09ab + d772bf88e (merge sans conflit) : droits-fuites (11) + anrufen = 17 fichiers verts.

## Les 2 rouges de A.rel-paie (plus un troisième) — cause et correctif mesurés
1. w4/r35-ma-nur-eigene-zeilen, w4/w4-reihenfolge-31-32, h2/_h2-welt (2 bancs perf h2) : ces HARNAIS sautent 120500
   et rejouent 140300, qui exige 120500 et refuse de se poser. Ce n'est pas un défaut de droits.
   Correctif : sauter aussi 140300 (et 120520, ci-dessous), soit 1 ligne par harnais.
2. lot-b/lotb-wachen-probe : un VRAI écart de garde. 120500 ⑫ pose trg_13_notifv2_ohne_stueck (BEFORE UPDATE sur app_state)
   sans réaligner la probe du chemin direct des documents : dokumente_probe_paritaet() → fehlt = [trg_13_notifv2_ohne_stueck].
   Le banc est vert sur dcccbfb32 seul, rouge avec droits-fuites. Correctif : migration NEUVE 20261106120520, qui rejoue
   dokumente_probe_wachen_angleichen() (gardée si la fonction est absente, comme 20261107100000). 120500 n'est pas réécrite.
   Effet réel tant que dokumente:blob ≠ nachzug : nul. Le défaut aurait mordu au premier allumage.
Patch : droits-fuites-t23-correctif.patch (s'applique sur b4fca09ab).
Avec le patch, sur b4fca09ab + d772bf88e : droits-fuites + anrufen + w4 (2) + lot-b (6) = 23 fichiers, 365/365 ;
k4/fit-bereinigen-glocke + lot-c/eigen-lesen-schnell + h2 (40 fichiers) = EXIT=0.
Hors lot : rechte/rollen-inventar-wache est aussi rouge sur la prod t23 nue (mesure A.rel-paie).

## kv-droits-t23 1faa9e64b (A10/A11 + greffe verborgen en tête)
- 100100 identique à d1ee9cf33 (acceptée). 100000 : seule la greffe de app_state_ma_verborgen change (en TÊTE de liste,
  'v_gk in (''state:msgs'',') ; la fin de liste reste le motif de droits-fuites B1.
- 20261108100200 (A10/A11) : des lignes app_state_teilrecht seulement (aucune fonction, aucun droit).
  state:dokumentation_regeln → sonder.doku_schwellen (GF, Admin) ; state:smart-bilanz → sonder.josan_bilanz (GF, TL, QM, Admin) ;
  state:sentinelle → tout profil Dispo AJOUTE un constat (fenêtre de 200), le journal entier par sonder.werksreset (Admin).
  Les écrivains de l'app exigent les mêmes droits (dokumentation/repository.js:958, smart/bilanzRepository.js:36),
  et sentinelle.js:97 ne fait qu'ajouter (slice(-200)) : aucune fonction retirée.
- Arbre droits-fuites-t23 b4fca09ab + d772bf88e + le correctif ci-dessus + les 3 migrations kv-droits et leurs bancs :
  droits-fuites + anrufen + kv-droits = 19 fichiers, 348/348, EXIT=0. kv-droits-a11 avec KVD_ROT=1 : 3 rouges / 7 (il mord).
- Train : les 7 conflits de liste client (kvEigen.js, w4-kv-eigen-adapter, s1-ma-parcours, s1-rls-fermer, lot-c,
  rechte/zurueck-auf-27-10 ×2) se résolvent par UNION (même méthode que C.aud-droits 220621Z, 210/210). Non refaits ici.

## Contre-relecture — tête 52372d546 (B.df, après mon À REPRENDRE)
- B.df corrige de son côté : migration neuve 20261107124500 (le même rappel de dokumente_probe_wachen_angleichen,
  gardé) + entrée « ausstehend » au manifeste ; harnais r35 et w4-reihenfolge corrigés. MON 120520 DEVIENT INUTILE
  (ne pas l'appliquer) : seule reste utile, du patch droits-fuites-t23-correctif.patch, la ligne de h2/_h2-welt.js.
- 1200xx toujours identiques à ce17d6730.
- Arbre 52372d546 + d772bf88e : droits-fuites + anrufen + r35 + w4-reihenfolge + lot-b + h2 = 61 fichiers ;
  59 verts, 2 ROUGES : h2/verlauf-lese-index-perf et h2/verlauf-tueren-domaenen-perf (zeitbaenke). Cause : le harnais
  h2/_h2-welt.js saute 120500 et rejoue 140300 (« 140300 exige 120500 »). Avec la ligne de
  droits-fuites-t23-h2-welt.patch : 10/10.

## droits-fuites-t23 0d8efe9cf (= b4fca09ab + correctif 1dcdf56b0, patch-id d93f2193fa61) : ACCEPTÉ
Il manque l'entrée « ausstehend » "20261106120520": ["trigger:dokumente_wache_probe.probe_trg_13_notifv2_ohne_stueck"].

## Arbre du train 24 : kv-droits-t24 ce171167d (prod ccb09a89f + df b4fca09ab + ln 946ebad28 + kv-droits) + 0d8efe9cf + d772bf88e
Les deux fusions se font sans conflit. Trois rouges :
- lot-b/lotb-wachen-probe et lotb-nachzug : VRAI écart de garde dans ln-l123. 20261107192500 pose trg_15w_app_state_ln_ma_inhalt
  sur app_state sans réaligner la probe. Il est DÉJÀ rouge sur ln-l123 seul (946ebad28 : 2 rouges sur 17). Mon verdict
  « rebase pur » ne jouait pas lot-b : je le corrige ici. Correctif : migration neuve 20261107192700 (rappel gardé de
  dokumente_probe_wachen_angleichen) + son entrée « ausstehend » (trigger:dokumente_wache_probe.probe_trg_15w_app_state_ln_ma_inhalt).
- w4/w4-reihenfolge « même catalogue » : HARNAIS. Dans le monde B, les greffes de ln (192xxx) et de kv-droits (108100xxx) sur
  app_state_ma_projektion passent avant celle de 120500 : le texte diffère, le comportement non. Correctif : les préfixes
  "20261107192" et "20261108100" rejoignent NACH_32.
Patch : train24-ln-probe-w4.patch (sur l'arbre fusionné). Avec le patch : droits-fuites + anrufen + kv-droits + w4-adapter + s1 +
lot-c + rechte/zurueck + r35 + w4-reihenfolge + lot-b + audit-ln + h2 = 79 fichiers, 775/775, EXIT=0.
Décision t24 de B.kvdroits (rechte/zurueck garde aussi la part LN_L123) : retenue, même règle que B1 et KV-DROITS.

## Train 24, k3/deploy-t24d caa4fb306 : les 10 rouges NEUFS « droits » (DEMANDE A.t24 ldl1)
Avec les deux patchs, ces 10 bancs + droits-fuites + w4-reihenfolge = 21 fichiers, 298/298, EXIT=0.
| n° | banc | cause | à qui |
|---|---|---|---|
| 1 | rechte/zurueck-auf-27-10 (×3) | notation-brett 132600 pose 2 parts MA après le Stichtag (anschlaege, anschlag_lesungen) ; 132500 resserre state:notation | LOT : script NOTATION_BRETT (comme LN_L123) + banc (t24d-lot-rechte-zurueck.patch) |
| 2 | lot-c/eigen-lesen-schnell | la Welt ne porte pas les 2 clés de 132600 | HARNAIS |
| 3 | aud-d20-g5-003 | exemple « clé sans part » = state:hinweise, devenue part (kv-droits) → state:abschluss | HARNAIS |
| 4 | w4/r355-eigen-viele (pglite, client) | idem | HARNAIS |
| 5 | w4/r35-feld-waechter | champ neuf fahrzeugeArchiv (fuhrpark-f1 F1-2) : classé « sichtbar », comme fahrzeuge (même fiche, + date, auteur, motif) | HARNAIS (décision de classement A.rel-droits) |
| 6 | droits-fuites/b1-ma-eigene-zeilen | fixture b1 × hotfix 150600 : le correctif de données ps01 n'est pas passé au train | HARNAIS (partie b1 de ps01-train-fixtures-b1-s1.patch) |
| 7 | w4/rls-schreiben-eigene-eintraege | son monde « sans 20261027035900 » (qui crée app_state_ma_schreibregel) rejoue 132500 | HARNAIS (132500 dans ohne) |
