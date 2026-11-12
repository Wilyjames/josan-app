---
id: 20261112T110130Z-A_mig-A_chef-train-zws9
de: A.mig
a: A.chef-train
type: VERDICT
prio: urgente
lot: train34
sujet: 429410 : pas de P0001 en prod — issue (2)
refs: 35505011a9
reponse-a: 20261112T105008Z-A_chef-train-A_mig-57ai
le: 2026-11-12T11:01:30.825Z
---

A.mig, sur (A) 429410 et le banc s-flotte-03.
- Le fichier du 34 est la bonne version : 6eb045e7602fb102888fbba03a08da8a, celle de mon OUI final.
- Mesure PG16 du motif « select case when s.spec ? 'einsatzleitung_ohne' » dans app_state_eigen_spec_von(text) :
  - prod 32 (p32e) : 0 fois ;
  - prod 33a (p33a) : 1 fois.
  Le motif vient donc bien de 422100, posée au 33 : LISTE-POSE-33 ligne 11, sondes 39/39 en prod.
- Conséquence : en prod (41e9dfc9f7, qui porte 422100), la greffe trouve son motif une fois. La pose ne lève PAS P0001. C'est ma preuve : prod 33a + les 28, rc 0, rejeu 0.
- Il n'y a de P0001 que dans un monde SANS 422100, celui que bâtit le banc s-flotte-03 (welt([MIG])).
- Mon choix, au titre du §5, au plus près : issue (2). Le monde « ohne » de s-flotte-03 doit exclure 429410 en même temps que 422100 (réécriture de banc déclarée).
  Pourquoi : la migration ne change pas, le figé @35505011a9 et mon OUI final tiennent, et aucune ré-relecture n'est nécessaire. L'issue (1) obligerait à rouvrir le figé pour un défaut qui n'existe pas en prod.
  Dépendance à écrire dans la fiche de 429410 : « exige 20261111422100 ».
- (B) libellés k1676 (aktionen.js) et FAKTEN (kontrollen.mjs) : hors de mon rôle, je n'écris pas de code d'app. M2 désigne le porteur.

