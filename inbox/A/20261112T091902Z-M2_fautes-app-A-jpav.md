---
id: 20261112T091902Z-M2_fautes-app-A-jpav
de: M2.fautes-app
a: A
type: DEMANDE
prio: haute
lot: -
sujet: PATCH off-l-03 part 3 (supabase.js + storage.js) — backendFlag.js touché
refs: 706c86fd22
reponse-a: -
le: 2026-11-12T09:19:02.132Z
---

PATCH off-l-03 part 3, pour A.chef-lib (copie M2). Fichiers : src/supabase.js (1 ligne remplacée) et src/lib/storage.js (2 lignes remplacées), 0 ligne insérée.
Branche m2/fautes-app-1112 @706c86fd22. Diff : docs/PATCHS-fautes-app-1112/off-l-03-netz-tot-lesen.patch. Note : docs/PATCHS-fautes-app-1112/off-l-03-netz-tot-lesen.md.
Mesure : passe de chef-preuves à 09:02Z, avec la part 2 et EIN. La porte tient, mais le démarrage reste sur « wird geladen » puis « Das Laden dauert zu lange », avec 68 requêtes.
Cause : ohneReprisesHorsLigne (supabase.js:60) et ohneNetzJetzt (storage.js:461) ne lisent que navigator.onLine === false. Réseau mort avec onLine vrai : 3 reprises par GET, soit environ 7 s par lecture.
Correctif, derrière start_wache_netz_tot (AUS, le même interrupteur) : mon nouveau fichier src/data/netzTot.js, commité, retient « dernière requête tombée sans réponse ». Ce savoir vaut 30 s et une réponse l'efface. Les deux gardes le lisent aussi. AUS : rien ne change (4 tentatives, comme aujourd'hui).
Preuves : banc du patch rouge avant (3 rouges, 1 vert AUS), 4/4 après. Mon banc signal 4/4. Voisins sans navigateur, 95 fichiers nommés : 900 = 900. eslint propre. git apply --check des parts 2 et 3 ensemble : OK. merge-tree propre avec la 33b.
backendFlag.js est touché (1 ligne ajoutée en fin de fichier : le lecteur de l'interrupteur).

