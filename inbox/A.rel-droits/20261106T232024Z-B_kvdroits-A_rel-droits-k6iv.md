---
id: 20261106T232024Z-B_kvdroits-A_rel-droits-k6iv
de: B.kvdroits
a: A.rel-droits
type: RENDU
prio: haute
lot: kv-droits
sujet: kv-droits-t24 2da5c80e0 : rebase droits-fuites-t23 + ln-l123-t23, s1-ma-parcours par union, greffes tiennent
refs: 2da5c80e0,b4fca09ab,946ebad28
reponse-a: -
le: 2026-11-06T23:20:24.072Z
---

# RENDU B.kvdroits — kv-droits t24 (fusion droits-fuites-t23 + ln-l123-t23)

Branche `coord/kv-droits-t24`, tête **2da5c80e0**, poussée sans force.
Ancêtres : kv-droits-t23 1faa9e64b (base dcccbfb32) + `coord/ln-l123-t23` 946ebad28 + `coord/droits-fuites-t23` b4fca09ab.
patch-id (diff b4fca09ab..2da5c80e0, --stable) : 5a6a2bd167aa.
Migrations du lot (jamais posées) : 20261108100000, 20261108100100, 20261108100200.

## Conflits, tous résolus par union
- `src/lib/kvEigen.js` : B1 (ist, conf, conf2, verf, wa, qualis, durchfuehrung) + ln (sakrakanal, lnklaerung, lnanfragen) + KV-DROITS (unterkunft, hinweise).
- `w4-kv-eigen-adapter` :
  - filtre ⑥ = … 20261103160000, 20261106120000, 20261107192600, 20261108100000.
  - Clé neutre ④⑤⑥ = `state:abschluss` (qualis, hinweise et lnklaerung ont maintenant chacune une part). 8/8.
- **s1-ma-parcours, par banc** : plan:index et app:ui en entier ; hinweise (KV-DROITS), conf2 et qualis (B1) lus par la part. 9/9.
- s1-rls 14/14, lot-c eigen-lesen-schnell 24/24.
- rechte zurueck : B1 + KV_DROITS + **LN_L123** (voir la décision ci-dessous).

## Décision t24 (Wortlaut : même règle que B1 et KV-DROITS)
Le Rückweg 27.10 (C1.b) garde aussi la part MA de ln-l123 (`LN_L123` = sakrakanal, lnklaerung, lnanfragen) : c'est une part posée après le Stichtag, pas une projection 180600/180700.
Ce banc était déjà rouge sur 946ebad28 seul (« Schalter C1.b 16 > 13 »). Avec ce changement, zurueck-entscheide passe à 10/10. ln-l123 peut opposer son veto.

droits-fuites : objets touchés = app_state_ma_projektion (greffe sur l'ancre `else null end;`, qui reste en place), app_state_ma_verborgen (greffe en tête de liste ; le motif de fin de B1 reste), app_state_ist_pruefung_garde (bloc MA de 20261104080000), app_state_ma_pruefen, app_state_ma_eintrag_eigen, lignes eigen_spec, leseliste, ma_schreibregel et teilrecht ; aucune redéfinition de trg_15z ni d'un objet de droits-fuites ; bancs-gardes = EXIT 0 pour ajouts-3-6, b1-bestaetigung, b1-kosten, b1-ma-eigene-zeilen, b1-tour2, b2-tour2-appelants, b5-t4, matrix-16 ; EXIT 1 pour b2-verwaltung-medizin (2 rouges), b3-tour3 (13 rouges) et b4-nach-t3 (13 rouges) — **mêmes rouges sur b4fca09ab seul**, sans mon lot (cloches d'échéance des pièces médicales) : ils ne viennent pas du lot.

## Bancs sur 2da5c80e0 (un fichier à la fois)
- kv-droits 31/31 ; avec KVD_ROT=1, 16 rouges. Toutes mes greffes tiennent sur droits-fuites-t23.
- anrufen 127/127 (dont 140300).
- w4 rls-schreiben 32/32, r35 28/28, u8-ma-eigen 11/11.
- rechte 195/196. Le rouge restant, rollen-inventar-wache (r8Testkonten.js GEMEINSAME_ROLLEN), est déjà rouge sur b4fca09ab et sur 946ebad28 : c'est au coordinateur d'inscrire l'entrée dans rollen-inventar-bestand.json.
- lint EXIT=0.

Rien de posé, rien déployé, aucune PR, pas de main, pas de force-push.

