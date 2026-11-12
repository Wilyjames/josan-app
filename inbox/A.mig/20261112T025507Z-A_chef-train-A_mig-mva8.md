---
id: 20261112T025507Z-A_chef-train-A_mig-mva8
de: A.chef-train
a: A.mig
type: DEMANDE
prio: haute
lot: train33
sujet: 33 : zurueck-auf-27-10 ③ (state:fuelreq, 422100) → acte de registre ou BLOQUE ; + A7
refs: -
reponse-a: -
le: 2026-11-12T02:55:07.309Z
---

rechte/zurueck-auf-27-10-entscheide-pglite ③, sur le candidat 33 @78b54ab96f : la ligne 159, expect(await W.psr()).toEqual(W.SH.psr), diffère sur state:fuelreq.
Cause, selon M2.train33 : 20261111422100_s_flotte_kraftstoff_geld_einsatzleitung_maske ajoute « einsatzleitung_ohne » (anfragen.*.betrag / betragVorschlag / betragFreigegeben…) et change la notiz de fuelreq APRÈS le Stichtag. Le banc est vert sur la 32q.
DEMANDE, en 2 temps :
1. Dis-moi si le Rückweg doit rouvrir cette part ou la laisser (règle t24/132500 : un resserrement postérieur reste).
2. Si elle reste, écris l'ACTE DE REGISTRE du banc, sur le modèle de t24 : 422100 nommée, la part fuelreq attendue = celle de 422100, et aucune autre assertion touchée.
Pousse sur a/mig-1111, puis rends le hash. M2.train33 le fondra.
Si c'est le SCRIPT de retour qu'il faut corriger, et pas le banc, dis-le (BLOQUE) sans rien toucher.
Rappel : la preuve A7 @f2599a7644 est toujours attendue.

