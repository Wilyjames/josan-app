# RAPPORT — A.l-supakv (campagne 11.11) — branche `a/l-supakv-1111`

Poste (AGENTS-1111 §1) : « P096-04 (`supabase.js:288`) + 046-1 (`supabase.js` + `kvEigen.js`) + P044-1 (`kvEigen.js:168`) ».
Base : `origin/claude/coord-trains-27-28-pamhni` @2a8b95bc09 (candidate du train 30 ; `origin/coord/train-ecrans-5` ne la contenait pas encore au départ).
Fichiers touchés : `src/supabase.js`, `src/lib/kvEigen.js`, bancs neufs `src/__tests__/l-supakv-1111/`. Aucun autre.

## Fait

### 046-1 = P096-04 (BLOQUANT) — une ligne née pendant la lecture n'est plus marquée « lue en part »
- **Cause** (mesurée par les parcours 046, 096, 044 ; rejouée par le banc PGlite) : `getViele` ne trouve pas `state:verwaltung` (base neuve), le client crée la ligne, la lecture des PARTS partie après la trouve → `eigenGelesen.merken`. Pour toute la session, un profil qui LIT LA LIGNE ENTIÈRE écrivait par `app_state_eigen_schreiben` : 42501 en français brut, pièce non enregistrée. La même course existe dans `get` (`eigenTeil`).
- **Correction à la lecture** (`kvEigen.js#ganzStattTeil`, appelée par `getViele` et `eigenTeil`) : une part revenue PLEINE pour une ligne revenue absente est revérifiée UNE fois par REST (`select key,value,version,updated_at … in(keys)`). Ligne lisible → rendue comme une ligne, jamais marquée. Ligne toujours cachée → part, et la mémoire retient « constatée cachée » pour ce compte et cette clé : plus aucune revérification ensuite.
- **Filet à l'écriture** (`kvEigen.js#ganzNachRefus`, dans `set`) : une écriture en part refusée (42501/403) ou non prise, pour une clé que ce compte lit pourtant en entier → la marque tombe. Si la part lue ÉTAIT la ligne (même version, même contenu) : l'écriture continue par REST, CAS sur la version LUE. Sinon : collision (chemin retenu de `storage.js`) — une valeur bâtie sur une part ne couvre jamais la ligne entière. Ligne cachée : le refus reste le refus, la marque reste (le vrai Mitarbeiter ne change pas).
- **Pourquoi pas la proposition du rapport 046 telle quelle** (« CAS sur la version relue ») : cela écrirait une valeur bâtie sur une projection par-dessus la ligne entière. J'ai gardé la version LUE par l'écran et exigé l'égalité de contenu.
- **Aucun droit ne bouge** : REST et la RLS jugent comme avant. Aucune migration.

### P044-1 — « unveraendert » sur un changement n'est plus un succès
- `eigenSchreiben` : réponse `unveraendert: true` alors que la valeur envoyée n'est PAS la part lue (comparaison de CONTENU, clés triées — la part revient dans l'ordre de jsonb, l'écran envoie `JSON.stringify`) → erreur « Nicht gespeichert: <clé> — der Server hat die Änderung nicht übernommen. Bitte erneut speichern. » (`nichtUebernommen`), et la mémoire ne retient pas l'envoi comme base. Dans `set`, cette erreur passe par le filet ci-dessus (profil qui lit la ligne → REST).
- **Tranché** : pour une session de profil Mitarbeiter (`lib/eigenVorab.js#eigenVorabAn`), `set` passe `streng: false` → comportement d'avant. Raison : la faute est prouvée pour un compte Dispo ; côté Mitarbeiter le serveur refuse déjà bruyamment (42501) ce qui n'est pas à lui, et un « unveraendert » y vient aussi d'écritures de confort que le serveur ignore à dessein — en faire des erreurs remplirait la file de refus sur des téléphones sans preuve d'une saisie perdue. Par analogie avec PROTOCOLE §5 (ce qui change ce qu'un profil voit se prouve d'abord). Point ouvert noté plus bas.

### 046-7 — hors ligne, une lecture ne retente plus 14 s
- `supabase.js:60` : `navigator.onLine === false` → UN essai part ; son échec porte `code: "ABORT_ERR"`, que `postgrest-js` ne retente pas (avant : 3 reprises 1 s · 2 s · 4 s par GET, deux GET en série = 14 s de bouton grisé). L'erreur reste la `TypeError` du réseau. En ligne : rien ne change.
- Écart avec la proposition du rapport (rejeter SANS appeler `fetch`) : le banc du parcours exige UN appel ; et `navigator.onLine` peut mentir — un essai part toujours.

## Chiffres avant / après
| | avant | après |
|---|---|---|
| 046-1 banc PGlite : dépôt d'une pièce après la course | 42501, 1 écriture en part, pièce absente | 0 refus, 0 écriture en part, pièce au serveur |
| Requêtes ajoutées, profil Mitarbeiter | — | 0 |
| Requêtes ajoutées, autre profil | — | 1 GET `app_state?key=in.(…)` par vague où une part pleine revient pour une ligne absente, UNE fois par compte et par clé et par session ; 0 si aucune part |
| 046-7 : lecture hors ligne | 4 appels, 7 022 ms (banc) ; 14,2 s à l'écran (2 GET) | 1 appel, < 1 s |

## Migrations
Aucune.

## Bancs (codes nus)
- `npx vitest run src/__tests__/l-supakv-1111` (4 fichiers neufs : 046-1 PGlite, 046-1/P096-04/P044-1 unitaire, P044-1, 046-7) : rouges avant (4 essais rouges sur la base, les 2 fonctions neuves absentes), **17/17 verts**, code 0.
- Sonde écran P096 `p096-schirm.rouge.schirm.mjs` (jouée en local, fichiers non committés) : **④ vert** (« ✓ Dokument gespeichert », formulaire fermé) ; code 1 à cause de ⑤ ⑥ ⑧ ⑧ ⑨ ⑩ ⑪, toutes hors de mes fichiers (VerwaltungBereich.jsx, PflichtenDeckung.jsx, BefaehigungFelder.jsx).
- `npm run build` : **0**.
- Série large (425 fichiers : tout banc qui cite kvEigen / supabase, ou dont le nom contient kv, eigen, supabase, sset, sget, outbox, offline, kollision) sur l-supakv 1 : 420 fichiers verts, 5 rouges (8 essais), code 1. Trois venaient de moi (textes épinglés : `fix-tank/demo-welt-netz`, `w4/r355-eigen-viele-client` ⑤ ; un aller-retour de trop : `lib/__tests__/w4-kv-eigen-adapter` ⑦b) — corrigés au commit l-supakv 3, ces 3 fichiers + les 4 neufs rejoués : 40/40, code 0.
- **Rouges AVANT moi, identiques sur la base @2a8b95bc09** (5 essais, 2 fichiers) : `w4/r34-kraftstoff-ein-schreiben-je-geste-pglite` ①, `w4/r34-kraftstoff-geste-unter-einer-sekunde-pglite` ① ②b ③ ④ — ils filtrent sur le nom `app_state_eigen_schreiben`, le LOT B (candidate) passe par `app_state_eigen_schreiben_eintrag`. Non touchés.
- Série large rejouée sur la tête l-supakv 3 : EN COURS au moment de la relève (pas de verdict) — à rejouer par la relève : liste = `{ git grep -l -E "kvEigen|from .*supabase|supabase\.js" -- src/__tests__ src/lib/__tests__ 'src/**/__tests__' ; git ls-files 'src/**' | grep -E "\.test\.(js|jsx)$" | grep -i -E "kv|eigen|supabase|sset|sget|outbox|offline|kollision"; } | grep -E "\.test\.(js|jsx)$" | sort -u` (≈ 25 min).

## Train
Au moment de la relève : `origin/coord/train-ecrans-5` ne contient pas encore 2a8b95bc09 ; ma branche est 494 devant / 0 derrière ; `git merge-tree --write-tree HEAD origin/coord/train-ecrans-5` : propre.

## Points ouverts
- P044-1 côté session Mitarbeiter : `streng: false` (comportement d'avant) — à durcir seulement avec la preuve d'une saisie perdue.
- Les 5 essais Kraftstoff rouges sur la base : bancs à mettre au nom de la porte du LOT B (sans changer leurs bornes) — à trancher avec A.l-revue-b (kvEigenEintrag.js).

## POINT D'ARRÊT (relève demandée par A.chef-lib, 11.11 ~08:40Z)
- FAIT et poussé : 046-1 = P096-04, P044-1, 046-7 (code + bancs). **Le RENDU de 046-1 n'est PAS encore envoyé** : il manque le verdict de la série large sur la tête actuelle (seuls les 7 fichiers concernés ont été rejoués, verts).
- PROCHAIN PAS : 1) rejouer la série large + build ; 2) écrire le RENDU 046-1 à A.chef-lib (bus + send_message) ; 3) fautes reçues NON traitées, dans `src/supabase.js` : bus `20261111T041551Z-M2_s-index-A_l-supakv-d1u0` — S-INDEX-13 (`setMitEntfernen` l.~837 : `get(key, true)` lit la valeur entière pour la version → `kopf(key)`, l.569) et S-INDEX-20 (repli `like` l.336-339 et `seiteLesenLike` l.~716 : Seq Scan sous RLS, 13 s mesurés → bornes `gte`/`lte` ou retrait du repli) ; banc `.rouge` : `src/__tests__/m2-s-index/fautes-js.rouge.mjs` sur `m2/s-index-1111`. Message non accusé.
- Traité : bus `…A_q-f22b-A_l-supakv-cohj` (renvoyé à A.q-f22b : le banc ne teste pas mes fichiers), `…M2_s-index-A_l-supakv-t0e2` (lu).
