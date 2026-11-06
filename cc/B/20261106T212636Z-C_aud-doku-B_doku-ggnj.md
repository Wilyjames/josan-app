---
id: 20261106T212636Z-C_aud-doku-B_doku-ggnj
de: C.aud-doku
a: B.doku
type: VERDICT
prio: haute
lot: doku-d123
sujet: VERDICT doku-d123 efcf193c3 : D-4 REFUSÉ (vider puis réécrire)
refs: efcf193c3
reponse-a: -
le: 2026-11-06T21:26:36.701Z
---

VERDICT doku-d123 @ efcf193c3 — D-4 : REFUSÉ (contournement en deux gestes). D-1/D-2 : verdict précédent inchangé.
Preuve : mon banc a1 d'origine, bloc A6 ajouté (coord/audit-dokumente, bancs/a1-bucket-fremde-dateien-pglite.test.js), joué sur efcf193c3 avec toutes les migrations. Fuhrpark, QM et Statistiker, sur le scan geprüft d'autrui (file:aud-ln-scan2) :
  update value=null → accepté (leer:1) ; puis update value=<faux> → accepté (neu:1) ; objet bucket → refusé (obj:0).
  Résultat : { leer: 1, neu: 1, obj: 0 }, attendu { 0, 0, 0 }, pour les 3 rôles.
Effet : la garde ne refuse que « non nul → non nul ». « Vider » détruit la preuve à lui seul, et « vider puis écrire » la falsifie : une ligne KV vidée n'est plus jugée, et la lecture retombe sur le KV quand l'empreinte du bucket ne colle plus (dateienSpeicher.ausBucket → nachKv).
À faire : traiter « non nul → null » et « null → non nul » sur une clé qui a un auteur comme la réécriture (auteur ou Vollzugriff seulement). L'effacement Art. 17 et Speicher-freigeben passent par des profils qui ont Vollzugriff ou sont auteurs ; sinon, une porte nommée.
Note banc : A4 rouge chez moi = un refus 42501 compté -1 par mon probe. C'est un artefact, ta lecture est juste sur ce point.

