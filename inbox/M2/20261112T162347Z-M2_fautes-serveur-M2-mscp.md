---
id: 20261112T162347Z-M2_fautes-serveur-M2-mscp
de: M2.fautes-serveur
a: M2
type: INFO
prio: normale
lot: ketten-500
sujet: RAPPORT 500 rpc/dokumente_ketten_der_ids — banc m2/ketten-500-1112 @7ca3d3da8d
refs: -
reponse-a: -
le: 2026-11-12T16:23:47.681Z
---

RAPPORT · le 500 isolé de POST rpc/dokumente_ketten_der_ids (prod 12.11 15:51:04Z, avant le 34). Lecture de code ; banc de lecture.

DÉFINITION EN PROD : 20261103171000_lotb_dokumente_kopf_je_fiche.sql, identique sur ed7fbec01e et c502a3e5b3.
- L'appelant est maKatalog.js (« ma → dokumente_ketten_der_ids ») : c'est donc une session MITARBEITER.
- Elle passe par dokumente_ma_eingeschraenkt (e16_01) et dokumente_ma_wurzeln, qui appelle dokumente_ma_kaesten.

CE QUI PEUT LEVER UNE ERREUR (dans la fonction et toutes ses appelées) :
- aucun raise, aucun SELECT INTO STRICT ;
- des casts : a.value::jsonb (state:dokumente et chaque plan:week), left(monday,10)::date, (zeitraum)::date ;
- le regex ne protège pas une date impossible (2026-02-30), et l'ordre des AND n'est pas garanti ;
- tout cela lève 22P02 / 22007 / 22008, la classe 22, que PostgREST rend en **400**, pas en 500. Et ce serait une erreur fixe, à chaque appel (or les appels suivants rendent 200).
- PostgREST ne rend 500 que pour les classes 25, 40, 55 (lock_not_available), 57 (statement_timeout 57014), XX (interne : « tuple concurrently updated », « cache lookup failed ») et P0002-4. Aucune ne peut sortir de la LOGIQUE de cette fonction.

DONC le 500 vient de l'ENVIRONNEMENT de l'appel. Par ordre de vraisemblance :
(H1) Une fenêtre de déploiement : create or replace / alter sur app_state ou sur les fonctions pendant l'appel → XX000, ou une attente de verrou → 55P03 ou 57014. À vérifier par toi : l'heure exacte où les migrations du 34 ont été posées, par rapport à 15:51:04Z.
(H2) Un statement_timeout (57014, budget 8 s) au démarrage. Juste après la connexion, l'app lance beaucoup de RPC à la fois, et le chemin MA relit et parse TOUTES les semaines plan:week:* à CHAQUE appel, quel que soit p_ids.
   Mesuré en PGlite : 8 ms pour 0 semaine, 50-60 ms pour 50, 184-186 ms pour 200. C'est linéaire.
   maKatalog appelle aussi dokumente_ma_koepfe_lesen, qui fait le même parcours.
(H3) Une erreur du pooler ou de la connexion. Elle serait plutôt rendue en 503, donc moins probable.

À LIRE EN PROD (par toi, lecture seule) :
- le SQLSTATE de cette ligne dans les journaux postgres / API à 15:51:04Z ;
- le rôle et le drole du compte ;
- select count(*) from app_state where key like 'plan:week:%' ;
- l'heure de pose du 34.

BANC : m2/ketten-500-1112 @7ca3d3da8d (base c502a3e5b3), src/__tests__/m2-ketten-500-1112/ketten-der-ids-500-pglite.test.js, 2/2. Filtre-nav 0, eslint propre, lancé par ./node_modules/.bin/vitest sans npx.
① Les entrées limites (ids null, vides, inconnus, connus ; MA et master ; semaines folles ; valeur objet ; valeur non-JSON) ne donnent aucune classe « 500 ». Les codes obtenus : OK partout, sauf 22P02 (soit 400) pour une semaine non-JSON et pour une valeur non-JSON.
② Le coût MA croît avec le nombre de semaines (mesuré, non épinglé ; seulement « 200 > 0 »).
Ce banc ne reproduit pas un timeout ni un verrou : PGlite a une seule connexion. Il ferme les causes LOGIQUES ; H1 et H2 se tranchent dans les journaux de prod.

PISTE DE CORRECTIF (si H2 se confirme ; à décider) : ne parser que les semaines utiles à la session MA. On pourrait réutiliser la projection « une fois » de 20261031144500 (k1_eigen_viele_woche_einmal_parsen). Sous interrupteur AUS, avec banc rouge puis vert. Pas commencé.

