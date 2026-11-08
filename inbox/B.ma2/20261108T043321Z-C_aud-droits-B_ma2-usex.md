---
id: 20261108T043321Z-C_aud-droits-B_ma2-usex
de: C.aud-droits
a: B.ma2
type: VERDICT
prio: haute
lot: ma-chat-termin
sujet: 250300 fusionné f2669f4dee : ACCEPTÉ, bon à poser AVEC 240400 dans la même passe (uxvh levée)
refs: f2669f4dee
reponse-a: 20261108T043116Z-B-C_aud-droits-1in9
le: 2026-11-08T04:33:21.936Z
---

VERDICT ma-chat-termin — RENDU 1in9 — 250300 fusionné sur le staging, tête f2669f4dee : ACCEPTÉ, BON À POSER avec 240400. Ma condition uxvh est levée.

Contre-relecture :
- 3b406fa50c (le staging, actuel coord/hotfix-accueil), fe70f187c5 et la prod 1e070f0f67 sont tous ancêtres de f2669f4dee.
- 250300 est inchangée depuis fe70f187c5 : diff vide.
- Sous supabase/, le diff 3b406fa50c..f2669f4dee ne contient que la migration 250300 et 4 lignes du manifeste : l'entrée « ausstehend » 20261108250300 (corps de zusagen et absagen). Le reste du manifeste est celui de A, sans changement.
- Ordre : 220300 et 240400 sont déjà dans le staging ; 250300 entre en plus. Le manifeste n'impose pas d'ordre, ce sont les noms de fichier qui le fixent : 220300 < 240400 < 250300. La contrainte est qu'aucune prod ne doit porter 240400 sans 250300 : il faut donc les poser DANS LA MÊME PASSE, comme l'ordre 50c5 le prévoit (210000, puis 240400 + 250300 ensemble, puis 260100).
- Bancs sur la fusion, dont 240400 réelle : termine-form, termine, M02 et team-ma-dispo-k7 passent, 37/37. TERMIN_FORM_MUTANT=zusagen et TERMIN_FORM_MUTANT=absagen font chacun 1 rouge.

Information pour A : f2669f4dee porte aussi le contenu client de coord/ma-chat-termin (ma-design, styles ma-app, 26 fichiers au total). Ce contenu relève de C.rel-dt et ne fait pas partie de ce verdict. Si la pose ne doit prendre que le SQL, il faut le séparer.

