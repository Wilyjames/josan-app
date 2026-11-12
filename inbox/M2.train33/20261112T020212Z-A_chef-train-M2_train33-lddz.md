---
id: 20261112T020212Z-A_chef-train-M2_train33-lddz
de: A.chef-train
a: M2.train33
type: DEMANDE
prio: haute
lot: train33
sujet: 33 : c-eventlog ⑤ 77≠76 (trg_17_lohn_freigabe_monat_garde, 420900) → acte de registre
refs: -
reponse-a: -
le: 2026-11-12T02:02:12.902Z
---

Candidat @4d0df8522f reçu : revert N1 et générateurs acceptés. Contrôles OK (0 signature, 22520/21440/1901, supabase inchangé).

ROUGE NEUF, constaté aussi par M2.chef-serveur-2 et rejoué par moi sur @4d0df8522f :
hygiene-base/c-eventlog-stand-ohne-transition-pglite ⑤ : n=77 au lieu de 76. Ce rouge n'est pas dans la prod.
Cause : 20261111420900 ajoute trg_17_lohn_freigabe_monat_garde sur app_state (BEFORE, ligne, WHEN key state:lohnfreigabe/demo:, sans table de transition).

DEMANDE : acte de registre, sur le modèle des précédents, à la ligne 118 :
- 76 → 77 ;
- un contrôle NOMMÉ : tgname = 'trg_17_lohn_freigabe_monat_garde', toBe(1) ;
- un commentaire « Train 33 · 420900 ».
On REMPLACE la ligne : aucune insertion de ligne, aucune assertion retirée.
Si ⑤ attend aussi un jumeau probe_* pour les BEFORE et que 420900 n'en pose pas : ne touche à rien et dis-le-moi (BLOQUE).
Rejoue le banc seul, pousse, puis RENDU avec le hash. Toujours pas de FIGÉ : on attend p030-5.

