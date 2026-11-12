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

## W2 (tâche longue Lohn) — consigne M3 21:00Z : patch + banc rouge en FAUTE à M1.ba-17, rien dans le fichier de paie
- Mesure (node --cpu-prof, 80 hommes inventés, Lohn-Monat + AZK, hors build, relative) : la pile chaude n'est PAS maByName (29 appels par homme, linéaire, comme le concept le supposait) mais src/lib/lohn.js `zuschlaegeFuer` (665 ms en propre) et src/lib/dates.js `isoDay` (447 ms).
- Cause : src/lib/lohn.js:738, `fey.has(isoDay(d))` à CHAQUE minute de la Schicht et pour chaque règle « feiertag », alors que `d` est UN objet Date par jour (gelebteMinuten, lohn.js:1404, jamais modifié).
- Patch : docs/m3-vitesse-w2-1112/W2-lohn-zuschlaegeFuer-isoDay.patch (2 lignes REMPLACÉES dans src/lib/lohn.js) : l'isoDay du jour se garde pour le dernier `d` vu.
- Banc : src/__tests__/m3-vitesse-w2-1112/zuschlaege-isoday-zaehlen.rouge.test.js. ROUGE sans patch : 651 isoDay par appel. VERT avec : ≤ 12. Résultat ÉPINGLÉ (sha256 des Zuschläge de 8 Schichten : férié, nuit, dimanche, Silvester, heure d'été, avant le Stichtag) : identique.
- Gain : environ 650 → ≤ 12 appels isoDay par Schicht. Aucun gain en ms annoncé (pas de build).

## W1 POSÉ (jeton M2 …4f3s, ligne 215 seule)
- src/lib/verlaufTabelle.js:215 remplacée (patch ci-dessus). Banc W1 renommé en .test.js : VERT 3/3. eslint 0.
- Refusion sur a/train35-1112 @75ab3cf2d4 : propre. 431350 n'est pas encore dans le 35 : le banc du masque est SAUTÉ ici, et VERT sur 35 @3980e182c8 + 431350 + patch (arbre local).
- Voisins (566 bancs node qui nomment verlaufTabelle, liveGrenze, verlauf_seite, tabelleLesen, verlaufListe, verlaufArchiv ; 2 bancs navigateur écartés par filtre-transitif) : 565 verts, 1 sauté (masque), 0 rouge.
- Build : AUCUN (en attente du OUI d'A, DEMANDE …itcr). dist/ supprimé.
- Bancs navigateur : demandés à M2.preuves-36 (bus …byqi).
- W2 : banc rangé en docs/m3-vitesse-w2-1112/*.txt (patch à M1.ba-17, …5wqu + …iddk : 404/406 lecteurs verts, 1 rouge déjà là sans patch).

## Refusion 22:30Z (consigne M3 22:25Z)
- Fusion de a/train35-1112 @a5949920d9 : propre. W1 3/3 vert. Masque 431350 sur 35 @a5949920d9 + 431350 @15fa3ab089 + W1 (arbre local, conflit manifest-abweichungen.json résolu localement, jamais poussé) : 15/15 (W1 3, masque 3, M2 9). Voisins : 566 fichiers → 565 verts, 1 sauté (masque), 0 rouge.
- W2 : au train SUIVANT (verdict M2 …ysn9), porteur M1.ba-17.

## Enveloppe navigateur (consigne M3 22:37Z)
- src/__tests__/m3-vitesse-w1-1112/wochenplan-verlauf-seite-nav.test.js : sautée sans M3_NAV=1 (vérifié, 0 navigateur). Avec M3_NAV=1, sous piège : bank.mjs --vite-dev (repris de m3/perf-mesure-1111 @f07727d6df) par sondes-garde/sonde-lauf.test.js. Critère : einsatzleiter verlauf_seite ×1 ; verwaltung et chefin sans doublon ; fehler [] ; fremd 0.
- Donnée à M2.preuves-36 (…yxqm). RENDU à M2.chef-36 (…s1p3), copies A.chef-train, M2, M3.

## POINT D'ARRÊT (12.11, 22:40Z)
- Fait : W1 complet pour le 36 (tête @6340651d29), enveloppe navigateur, RENDU.
- En cours : rien.
- Prochaine étape : si une autre tête finale du 35 arrive avant 23:45Z, refusion et mêmes bancs. Sinon LIBRE.
