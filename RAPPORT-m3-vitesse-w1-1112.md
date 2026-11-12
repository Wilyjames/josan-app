# RAPPORT M3.vitesse — W1 (verlauf_seite ×2 au Wochenplan Dispo), 12.11

Base : coord/train-ecrans-5 @c502a3e5b3 (prod, train 34), puis fusion de a/train35-1112 @3980e182c8 (verdict M2 …50hd). Cible : train 36. Concept : docs/m3-perf-mesure-1111/CONCEPTS-vitesse-34.md (W1), m3/perf-mesure-1111 @d531286e63.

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

## Masque de paie 431350 (condition 1 du verdict M2)
- src/__tests__/m3-vitesse-w1-1112/verlauf-lohn-maske-unveraendert-pglite.test.js : en TL, QM et EL (Dispo), `verlauf_seite` avec la `p_von` du client. AN : aucune paie ; AUS et AN : même lecture qu'avec la borne à la ms ; témoin : sous AUS, TL et QM lisent la paie (le banc a des dents).
- Joué VERT (6/6 avec le banc W1) sur un arbre local : 35 @3980e182c8 + 431350 @15fa3ab089 + patch W1 (fusion locale, jamais poussée). Le banc du masque de M2 (verlauf-lohn-verdeckt-pglite, 9/9, et kosten) est vert aussi avec le patch.
- Sur cette branche, le banc est SAUTÉ tant que 431350 n'est pas dans l'arbre : la fusion 35 × 431350 a un CONFLIT dans supabase/baseline/manifest-abweichungen.json (pas mon fichier, signalé à M2, bus …2jfi).
- « Paie invisible sous AUS » : non, c'est le dessin de l'express (sous AUS, la prod reste comme aujourd'hui). Le banc prouve que W1 ne change RIEN sous AUS comme sous AN.

## Bancs navigateur à jouer au 36 (fenêtre de preuves)
- bank.mjs --vite-dev --pfad view:plan, profil einsatzleiter : `rpc/verlauf_seite` ×1 (au lieu de ×2) à l'ouverture du Wochenplan, et corps de l'appel (p_von à la minute).
- Même parcours en verwaltung et chefin : nombre de requêtes inchangé (3).

## POINT D'ARRÊT
- Fait : cause, banc rouge, patch, banc vert avec le patch.
- En cours : lecteurs du fichier (1044 bancs node propres) avec le patch — voir ci-dessous.
- Prochaine étape : FAUTE sur le bus à M2 (RENDU, sujet « FAUTE W1 … »), puis ligne à M3.
