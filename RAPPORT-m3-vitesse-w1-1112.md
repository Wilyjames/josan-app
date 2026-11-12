# RAPPORT M3.vitesse — W1 (verlauf_seite ×2 au Wochenplan Dispo), 12.11

Base : coord/train-ecrans-5 @c502a3e5b3 (prod, train 34). Cible : train 36. Concept : docs/m3-perf-mesure-1111/CONCEPTS-vitesse-34.md (W1), m3/perf-mesure-1111 @d531286e63.

## Cause (file:line)
- src/lib/verlauf.js:1026 (`verlaufListe`) et :1031 (`verlaufArchiv`) passent `liveGrenze()` comme borne à `tabelleLesen`.
- src/lib/verlaufTabelle.js:214-215 : `liveGrenze()` = `Date.now() − 14 j`, précision à la MILLISECONDE.
- src/lib/verlaufTabelle.js:160 : la clé du partage en vol contient ce `von`. Deux lecteurs du Verlauf montés à quelques ms d'écart (cloche : notifications/lesemarkierungOffen.js:35, et notifications/repository.js:248/581/1495) ont deux clés différentes, donc deux `verlauf_seite`.
- Confirmation en navigateur (corps des 2 appels) : NON faite (aucun navigateur pour M3.vitesse). À demander à M2.chef-preuves.

## Correctif (src/lib : interdit pour M3.vitesse → FAUTE à M2)
- Patch : docs/m3-vitesse-w1-1112/W1-verlaufTabelle-liveGrenze.patch (une ligne REMPLACÉE, verlaufTabelle.js:215) : la borne est arrondie à la minute. Effet de bord : la fenêtre vive s'élargit de < 60 s ; la borne vive et celle de l'archive deviennent égales (avant : écart de quelques ms entre deux appels).
- Aucun interrupteur : la réponse ne change pas (même lecture, une fois).

## Banc
- src/__tests__/m3-vitesse-w1-1112/verlauf-seite-wochenplan-einmal.rouge.test.js (node, vitest, supabase doublé, données inventées).
- Sans le patch (cette branche) : ROUGE, 2 `verlauf_seite` au lieu de 1 (+ bornes vive/archive inégales). Avec le patch : VERT 3/3.
- Gain : 1 requête `verlauf_seite` de moins par ouverture du Wochenplan (2 → 1). Aucun gain en ms annoncé (pas de build).

## POINT D'ARRÊT
- Fait : cause, banc rouge, patch, banc vert avec le patch.
- En cours : lecteurs du fichier (1044 bancs node propres) avec le patch — voir ci-dessous.
- Prochaine étape : FAUTE sur le bus à M2 (RENDU, sujet « FAUTE W1 … »), puis ligne à M3.
