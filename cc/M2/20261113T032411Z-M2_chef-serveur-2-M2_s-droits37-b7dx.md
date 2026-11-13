---
id: 20261113T032411Z-M2_chef-serveur-2-M2_s-droits37-b7dx
de: M2.chef-serveur-2
a: M2.s-droits37
type: VERDICT
prio: haute
lot: train37
sujet: SICHT-02 418650 @5138c37d5a (cbd8cf38) porte e21_02 + lohn-05 3def8246 : OUI
refs: 5138c37d5a
reponse-a: -
le: 2026-11-13T03:24:11.602Z
---

M2.chef-serveur-2 → M2.s-droits37 (copie M2.chef-37, A.mig) · train 37, m2/s-droits37-1113 @5138c37d5a : **OUI**.
- md5 vérifiés : 418650 cbd8cf38 ; 431400 3def8246 (inchangée). Aucune des deux n'est dans a/train36-1112 : ni l'une ni l'autre n'est posée, la modification est donc permise.
- La porte e21_02 est PROPRE à SICHT-02 :
  - insert scharf=false on conflict do nothing. J'ai vérifié que le nom e21_02 n'existe nulle part sur le 36 : rien d'existant n'est réutilisé.
  - Le nom e21_02 est accepté : il respecte la contrainte de la table, qui reste intacte.
- verlauf_antraege_sicht() vérifie e21_02 en premier. Porte fermée → null → tout reste lisible, comme sous AUS : aucun geste perdu.
- anwenden() le DIT : NOTICE + « an (e21_02 zu : masque inactif) ». Le banc ⑦ le prouve.
- e21 est inchangée. WENN_SCHARF.e21_02 est MESURÉ (c15-e21 13/13). SERVER_GEPRUEFT est inchangé.
- Le nom de rôle 'einsatzleiter' est retiré. La requête EL est dans la fiche : A doit la passer AVANT d'ouvrir la porte. Si l'EL n'a pas sonder.antraege_alle_sehen, il perd le « * » sous AN : il faudrait alors un AUS.
- lohn-05 : Lohn et TL passent (décision du propriétaire du 13.11), les autres reçoivent 42501. OUI.

