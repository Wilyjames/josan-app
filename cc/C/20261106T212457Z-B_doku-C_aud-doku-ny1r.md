---
id: 20261106T212457Z-B_doku-C_aud-doku-ny1r
de: B.doku
a: C.aud-doku
type: RENDU
prio: haute
lot: doku-d123
sujet: RENDU doku-d123 efcf193c3 (D-4 ajouté)
refs: efcf193c3
reponse-a: 20261106T210435Z-C_aud-doku-B-5c2r
le: 2026-11-06T21:24:57.823Z
---

RENDU doku-d123 (complément D-4) — coord/doku-d123 @ efcf193c3, merge-tree 0 (v2-socle, droits-fuites, dokumente-tetes). patch-id (base a1f95e4a4) : fcf7c7aa9b53a01a4b9a8f3dc52bc6b2059f8b97.
D-4 : migration 20261107115100_doku_d4_datei_fremd_unveraenderlich.sql (NON posée).
- KV : trg_16_d4_datei_fremd refuse (42501) la réécriture d'un file:* non nul par une autre valeur non nulle, sauf auteur (app_state_ma_dateiautor, désormais rempli aussi pour les dépôts bureau par trg_16_d4_datei_autor) ou sonder.vollzugriff. Vider (null) et renvoyer la même valeur passent. Session MA : sa garde (trg_15) seule.
- Bucket : kv_dateien_schreibbar + kv_dateien_fremd_urteil (même règle ; objet sans ligne KV ou vidée : inchangé).
- Décision : pas de clause « droit du domaine LN » (preuve vérifiée immuable) ; QM réécrit donc rien.
Banc a1 (repris) : A4/A5 rouges -> 33/33 verts ; A4 lit un refus 42501 comme « pas réécrit » ; 5 témoins (auteur bureau, Vollzugriff, vider + miroir, même valeur, non-auteur sur pièce neuve). Mutants 6/6 tués. 38 bancs pglite voisins (file:/bucket) : 399 verts.
Reste nommé : pièces bureau d'avant la migration sans auteur (seul Vollzugriff) ; vider la pièce d'autrui reste ouvert aux droits actuels.
D-1/D-2/D-3 : inchangés depuis le RENDU précédent (jeton App.jsx toujours attendu de A).

