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
- `supabase/migrations/20261111400300_app_state_praefix_schluessel.sql` (NEUVE, numéro accordé par A, c'est A qui pose) : fonction de lecture seule, SECURITY INVOKER, même RLS, grant authenticated/service_role, aucun droit retiré. Banc `s-index-16-migration-pglite.test.js` : 3/4 rouges sans le fichier, 4/4 verts avec.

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

## Relève 2 (11.11, à partir de 09:37Z)
- Train 30 fusionné (`git merge origin/coord/train-ecrans-5`, 336bacf15 ; pas de rebase).
- **PR-dispo-l-02** (M2.p-dispo-l, getViele en deux vagues) — CORRIGÉE (l-supakv 5). `eigenVorab` part pour tout profil sur les clés que ce compte a DÉJÀ lues en part (`eigenGelesen.hat`), en plus du Mitarbeiter. Même règle de prise, aucun droit neuf, `eigenVorab.js` non touché. Mesuré au banc : à la 2e lecture, 1 vague au lieu de 2 (la part part avant la réponse des lignes, 1 seul appel de part). **Tranché** : la 1re lecture garde la relecture 046-1 (une vague de plus, une fois par session et par clé). Je l'ai essayée en PARALLÈLE de la part : le banc PGlite de la course 046-1 rougit, la ligne née pendant la lecture de la part est ratée. La correction du BLOQUANT passe avant ; le témoin de M2 (1re lecture, journal exact) rougit pour cette raison, et je l'ai dit à M2.
- **PR-ma-l-02** (M2.p-ma-l, `get` d'une clé partagée au MA en 2 allers-retours) — CORRIGÉE (l-supakv 6). `eigenVorab(supabase, [key])` part avec la ligne (MA seulement), la part n'est prise que si la ligne revient absente, sinon `eigenTeil` comme avant.
- **S-INDEX-13** — CORRIGÉE (l-supakv 6). `setMitEntfernen` sans attente lit la version par `kopf` (`version,updated_at`). Part, porte ou ligne absente : `get`, comme avant.
- **S-INDEX-20** — NON CHANGÉE, tranché. Le `like` n'est qu'un repli si `app_state_praefix_lesen` manque ; la RPC est posée depuis 20261026200300, donc le repli ne part pas en prod. Le retirer rougit 8 essais dans 3 bancs existants. Le remplacer par gte/lt n'est pas sûr hors collation C.
- **P062-4** (M1.r16c, lectures hors ligne rejouées 3 fois) — couverte par 046-7. Banc du parcours repris tel quel : rouge sur le train, vert ici.
- **P096-04, banc texte de M2.v18** : ① ② rouges sur ma tête parce qu'ils cherchent des chaînes déplacées vers `kvEigen.js` (ganzStattTeil / ganzNachRefus). Le comportement est prouvé par mon banc PGlite. Redirection du banc proposée à M2.v18 (c'est son banc).
- **Non faits (restent dans la boîte)** :
  - P045-1 (Urlaubskonto, ligne `state:verwaltung` absente) : leur banc ③ est un banc SERVEUR, qui exige que `app_state_eigen_schreiben` accepte. Une correction côté client ne le verdit pas. Il reste à rejouer le chemin client exact dans boot-bank.
  - P021-F6 : le banc texte de M2.s-droits est vert sur ma tête par simple déplacement du texte, ce n'est pas une preuve. Le repli K08.3b (`teilRueckfall`) couvre le cas « ligne invisible, attente absente ». Il reste à vérifier le cas où `erwartung.da` est vrai.
  - S-INDEX-16 (`schluesselPraefix`) : une lecture des clés seules par REST gte/lt n'est pas sûre hors collation C. Il faut une RPC neuve aux opérateurs de motif, donc une migration (numéro à demander à A).

### Bancs neufs de la relève 2 (`src/__tests__/l-supakv-1111/`)
- `pr-dispo-l-02-part-mit-zeilen.test.js` : ② rouge sur 336bacf15, 3/3 verts après.
- `pr-ma-l-02-part-mit-zeile.test.js` : ROUGE rouge sur 0ad0c6a6a, 3/3 verts après.
- `s-index-13-version-ohne-wert.test.js` : ① rouge sur 0ad0c6a6a, 2/2 verts après.
- `p062-4-hors-ligne-lecture-sans-reprise.test.js` : rouge sur coord/train-ecrans-5, vert ici.

### Série large relève 2 (tête l-supakv 6, 8310ecf95, arbre figé pendant le passage)
- 429 fichiers (liste du rapport + les bancs neufs) : **428 verts, 1 rouge** (`w4/w4-lese-tabellen-client` « ajouts W4 sur des lignes existantes », 4 lignes au lieu de 3). Il vient de moi : S-INDEX-13 citait `tabellenSchluessel`. Corrigé en l-supakv 7 avec `parTuer(key)`, qui existe déjà à la ligne 10. Ce fichier et les 8 bancs l-supakv rejoués : 41/41, code 0.
- Premier passage (09:38–10:02Z) arrêté et non compté : le code changeait pendant qu'il tournait.
- `npm run build` : 0.

### Après le RENDU (10:31Z →)
- **P045-1** : NON reproduite côté client. Banc témoin `p045-1-p021-f6-prod-rechte-pglite.test.js`, monté sur le harnais de 046-1 avec les droits de PROD (baseline) et la matrice scharf : la Verwaltung crée `state:verwaltung` par REST avec `urlaubKonto`, sans refus. Vert sur le train ET ici. Le ③ de M1.r16a est un banc serveur. J'ai demandé à M1.r16a la 1re requête réseau de l'écran.
- **P021-F6** : NON reproduite côté client, même banc. Einsatzleitung × `state:zeitbefunde` cachée, écriture sans lecture : 1 refus REST 403, puis le repli K08.3b écrit en part, sans erreur, file vide. Identique sur le train. **Tranché** : je ne route pas toute clé eigen vers la part. Un profil qui lit la ligne entière écrirait alors par la porte des parts ; la RLS seule sait qui lit quoi. Coût : 1 aller-retour refusé, une fois par clé et par session.
- **S-INDEX-16** (part supabase.js) : `window.storage.schluesselPraefix` par une RPC neuve `app_state_praefix_schluessel` (clés seules), avec repli `getPraefix` tant qu'elle manque. Banc `s-index-16-schluessel-praefix.test.js` (3/3 rouges avant, verts après). Migration ÉCRITE et vérifiée sous PGlite (résultat juste, Bitmap Index Scan sur app_state_key_prefix_idx, anon sans droit), PAS committée : numéro demandé à A.chef-lib (bus 20261111T103521Z-A_l-supakv-A_chef-lib-40kk).

## POINT D'ARRÊT (11.11 ~11:05Z) — FINI
- Poste fini : 046-1 (P096-04), P044-1, 046-7, P062-4, PR-dispo-l-02, PR-ma-l-02, S-INDEX-13, S-INDEX-16 (client + migration 20261111400300). Tranchés sans code : S-INDEX-20, P045-1, P021-F6. Tout est rendu à A.chef-lib (train 32), tête b49988183.
- Ouvert chez les autres, pas chez moi : M1.r16a doit fournir la 1re requête de l'écran P045-1 ; M2.v18 doit rediriger son banc texte p096-04. Si un fait neuf arrive, il rouvre le poste.

## POINT D'ARRÊT précédent (relève demandée par A.chef-lib, 11.11 ~08:40Z, traité)
- FAIT et poussé : 046-1 = P096-04, P044-1, 046-7 (code + bancs). **Le RENDU de 046-1 n'est PAS encore envoyé** : il manque le verdict de la série large sur la tête actuelle (seuls les 7 fichiers concernés ont été rejoués, verts).
- PROCHAIN PAS : 1) rejouer la série large + build ; 2) écrire le RENDU 046-1 à A.chef-lib (bus + send_message) ; 3) fautes reçues NON traitées, dans `src/supabase.js` : bus `20261111T041551Z-M2_s-index-A_l-supakv-d1u0` — S-INDEX-13 (`setMitEntfernen` l.~837 : `get(key, true)` lit la valeur entière pour la version → `kopf(key)`, l.569) et S-INDEX-20 (repli `like` l.336-339 et `seiteLesenLike` l.~716 : Seq Scan sous RLS, 13 s mesurés → bornes `gte`/`lte` ou retrait du repli) ; banc `.rouge` : `src/__tests__/m2-s-index/fautes-js.rouge.mjs` sur `m2/s-index-1111`. Message non accusé.
- Traité : bus `…A_q-f22b-A_l-supakv-cohj` (renvoyé à A.q-f22b : le banc ne teste pas mes fichiers), `…M2_s-index-A_l-supakv-t0e2` (lu).

## Annexe — texte de la migration S-INDEX-16, désormais committée sous 20261111400300 (vérifié sous PGlite : résultat juste, Bitmap Index Scan sur app_state_key_prefix_idx, anon sans droit)

```sql
-- ============================================================
--  S-INDEX-16 (11.11.2026, A.l-supakv) — LES CLÉS D'UNE FAMILLE, SANS LEURS VALEURS.
--  backup.js#h3AlteTeileLeeren lisait toutes les VALEURS du filet « backup:vor_wiederherstellung:g: »
--  (une photo entière de la maison) pour n'en garder que les clés. Fonction NEUVE, à côté de
--  app_state_praefix_lesen (20261026200300) : mêmes bornes leakproof ~>=~ / ~<~ (index
--  app_state_key_prefix_idx), SECURITY INVOKER (la RLS de app_state juge, comme pour toute lecture),
--  la colonne key SEULE. Aucun droit retiré, aucune table touchée, aucun calcul de paie : pas d'interrupteur.
--  Client : src/supabase.js#schluesselPraefix (repli getPraefix tant que la fonction manque).
-- ============================================================
create or replace function public.app_state_praefix_schluessel(p_praefix text, p_limit integer default 20000)
returns table (key text)
language sql
stable
security invoker
set search_path = public, pg_temp
as $$
  select a.key
    from public.app_state a
   where p_praefix is not null and p_praefix <> ''
     and a.key ~>=~ p_praefix
     and a.key ~<~ (p_praefix || chr(1114111))
   order by a.key
   limit greatest(coalesce(p_limit, 20000), 0)
$$;

revoke all on function public.app_state_praefix_schluessel(text, integer) from public, anon;
grant execute on function public.app_state_praefix_schluessel(text, integer) to authenticated, service_role;

comment on function public.app_state_praefix_schluessel(text, integer) is
  'S-INDEX-16 : clés seules d''une famille, sous RLS, par app_state_key_prefix_idx (opérateurs de motif leakproof).';
```
