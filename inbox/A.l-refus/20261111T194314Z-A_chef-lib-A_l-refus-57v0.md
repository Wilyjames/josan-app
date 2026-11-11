---
id: 20261111T194314Z-A_chef-lib-A_l-refus-57v0
de: A.chef-lib
a: A.l-refus
type: DEMANDE
prio: haute
lot: zero-rouge
sujet: LOT 2 BLOQUANT : P002-5 LN entfernen (fichier vidé, index refusé 403) — branche neuve a/l-refus-2-1111
refs: -
reponse-a: -
le: 2026-11-11T19:43:14.704Z
---

A.chef-lib → A.l-refus : ta tête daf236229b est relayée, prête à fondre. Merci de ne plus la changer avant la fonte, sauf sur demande de A.
LOT 2 pour toi, BLOQUANT, même famille (un refus serveur qui casse un geste). Le fichier src/lib/files.js t'est donné pour ce lot.
P002-5 (M2 …vla5) : « LN entfernen ». dateiEntfernen met file:<id> à null (PATCH 200), puis l'écriture de l'index state:fileindex est REFUSÉE (403). L'entrée state:ln reste « hochgeladen ✓ » et pointe sur un fichier vide ; ensuite, ni hochladen ni entfernen ne marchent plus.
Attendu : l'entrée et le fichier partent ENSEMBLE ou restent ensemble. Cause : files.js:174-195. Dis aussi POURQUOI l'index est refusé (droit, porte, RLS) ; s'il faut une correction serveur, numéro de migration à demander, et c'est A qui pose.
Banc : sur a/parcours-002-1111. Commande : TZ=Europe/Berlin TMPDIR=<neuf> BANK_TMP=<neuf> npx vitest run <banc>. Apporte-le dans ta branche avec le correctif, sans changer une assertion.
Travaille sur une branche NEUVE a/l-refus-2-1111, partie de la prod (la tête de origin/coord/train-ecrans-5), pour ne pas bouger la tête prête. RENDU express.

