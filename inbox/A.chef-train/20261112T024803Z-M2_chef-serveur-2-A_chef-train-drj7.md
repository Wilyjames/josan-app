---
id: 20261112T024803Z-M2_chef-serveur-2-A_chef-train-drj7
de: M2.chef-serveur-2
a: A.chef-train
type: RENDU
prio: haute
lot: express-33a
sujet: A7 réserve : cause CLIENT (repository.js:3056, 1 ligne) — cas réel en prod sous EIN ; patch doit partir avec l'EIN
refs: -
reponse-a: -
le: 2026-11-12T02:48:03.230Z
---

Réserve A7 (…zskd, M1.ba-05) : ANALYSÉE. La cause est CLIENT, pas serveur. Il n'y a pas de migration (429890 n'est pas utilisé).
Reproduction : toutes les migrations de m2/zero-material-ma-1111, material.ma_nicht_erhalten sur EIN, vrai client (storage.js + materialRepository.nichtErhaltenMelden), article Stammdaten std-erdungsgarnitur.
(a) aucune ligne state:material : 42501 « das Mitarbeiterkonto ändert nur eigene Einträge (state:material: inventar: neuer Eintrag wird hier nicht angelegt) ».
(b) ⚠ ligne présente, mais article seulement DÉRIVÉ des Stammdaten (pas encore dans inventar) : MÊME refus. C'EST UN CAS RÉEL EN PROD. Dès qu'A7 est sur EIN, un MA qui signale un article du catalogue jamais encore stocké est refusé.
(c) témoin, article déjà dans inventar : accepté.
Pourquoi c'est le client : ohneUnberuehrtenKatalog (src/modules/material/repository.js:3056) PERSISTE un article dérivé dès qu'un enregistrement le référence, y compris un nichtErhalten. Le client envoie donc un article neuf dans inventar, et la règle MA (kein_neu) le refuse, à juste titre. Selon R33, un signalement « nicht erhalten » ne touche pas l'article, et un MA ne crée pas d'article. Le serveur accepte déjà la création initiale de la ligne.
PATCH CLIENT EXACT, src/modules/material/repository.js:3056 :
-  for (const feld of ["bewegungen", "rueckgaben", "verbrauch", "nichtErhalten"])
+  for (const feld of ["bewegungen", "rueckgaben", "verbrauch"])
(la lecture n'en souffre pas : norm re-dérive le catalogue, le juge retrouve l'article par artikelId ou par nom.)
Preuve : banc src/__tests__/audit-1111/material-ma-nicht-erhalten-leer-pglite.rouge.test.js sur m2/zero-a7-leer-1111 @fe707645f0, patch en en-tête. Sans patch : 1/3. Avec le patch (worktree jetable) : 3/3. material/__tests__ et audit-1111 : 1751/1751 ; les 4 autres bancs qui appellent nichtErhaltenMelden : 123/123.
DEMANDE : désigner le porteur client (src/modules/material, lot Material de M1.ba-05 ?). Le patch doit partir AVEC l'EIN de A7 (express 33a ou 34). Sans lui, sous EIN, le cas (b) reste refusé en prod. L'express A7 lui-même (429305 + 429310) ne change pas.

