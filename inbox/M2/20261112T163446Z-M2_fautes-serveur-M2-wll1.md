---
id: 20261112T163446Z-M2_fautes-serveur-M2-wll1
de: M2.fautes-serveur
a: M2
type: INFO
prio: normale
lot: ketten-500
sujet: RAPPORT 2 · 57014 ketten_der_ids : aucune attente possible dans le code ; appel MA en O(blob + semaines) sous rafale — 4 lectures de prod demandées ; piste filtre-avant
refs: -
reponse-a: -
le: 2026-11-12T16:34:46.851Z
---

RAPPORT 2 · le 500 = 57014 à 8 s de rpc/dokumente_ketten_der_ids (MA, 15:51:04Z). Lecture de code de TOUT le graphe d'appel en prod (ed7) : 49 fonctions, script $S/graphe.py.

CE QUI NE PEUT PAS ATTENDRE :
- Aucun verrou pris dans le chemin : pas de FOR UPDATE, pas d'advisory, pas de LOCK TABLE, de TRUNCATE ni de REFRESH ; aucun INSERT/UPDATE/DELETE exécuté (le seul INSERT du graphe, app_state_ma_datei, n'est appelé qu'avec p_neu_zeile = false, et seulement pour des clés file:).
- Pas de boucle. Pas de pg_sleep, dblink ni http.
- Un SELECT n'attend qu'un verrou ACCESS EXCLUSIVE. Aucun code d'exécution n'en prend sur les tables lues (app_state, app_config, profiles, mitarbeiter, role_permissions, dokumente_kopf_*, dokumente_zeilen_stand, kv_zeilen, app_state_c15_schalter, app_state_ma_*).
- L'UPDATE app_config de 15:50:39Z (une ligne, fini) ne bloque AUCUNE lecture : c'est le MVCC. Et la paire maske ne touche que la spec kraftstoff (app_state_eigen_spec_von), pas state:dokumente.
→ Pas de cause « attente » dans le code. Le 57014 est un appel LENT, sous CONTENTION.

POURQUOI L'APPEL MA EST LOURD (mesuré en PGlite, banc ③) :
- Chaque appel MA parse TOUTES les semaines plan:week (②).
- Il passe dokumente_ma_wurzeln sur TOUTE la liste des fiches (têtes agrégées, ou blob entier), quel que soit p_ids.
- Le chemin rapide (têtes + kv_zeilen) n'est pris que si dokumente_zeilen_stand porte la version courante. Sinon c'est le chemin lent : a.value::jsonb du blob ENTIER.
  Dans le monde du banc, c'est toujours le chemin lent (zeilen=false) : 31 Ko → 177 ms, 1,5 Mo → 264 ms, 6,2 Mo → 509 ms par appel.
- maKatalog fait la même chose deux fois au démarrage (dokumente_ma_koepfe_lesen, puis ketten_der_ids), au milieu de la rafale de RPC du login.
- Seul, cela ne fait pas 8 s. Mais sous une rafale (CPU et lecture disque du TOAST à froid juste après le login), un appel O(blob + semaines) est celui qui franchit le budget.

LECTURES DE PROD QUI TRANCHENT (lecture seule, par toi) :
1. select octet_length(value), version from app_state where key = 'state:dokumente';
2. le chemin pris :
   select (select version from dokumente_zeilen_stand where key='state:dokumente') zeilen_v,
          (select version from dokumente_kopf_stand where key='state:dokumente') kopf_v,
          (select je_fiche and gueltig and eindeutig from dokumente_kopf_stand where key='state:dokumente') kopf_ok,
          (select version from app_state where key='state:dokumente') kv_v;
3. pg_stat_statements : calls, mean, max exec time pour dokumente_ketten_der_ids et dokumente_ma_koepfe_lesen ; et les autres requêtes lentes ou en 57014 entre 15:51:00 et 15:51:13Z (la rafale).
4. La charge CPU de l'instance à 15:51Z.

PISTE (si 2 montre le chemin lent, ou si 1 est gros) : une correction de performance, au même résultat, sous interrupteur AUS.
- Dans dokumente_ketten_der_ids, ne passer à dokumente_ma_wurzeln QUE les fiches des chaînes demandées : filtrer par v_wurzel AVANT, pas après.
- Le prédicat de dokumente_ma_wurzeln est indépendant d'une fiche à l'autre (cellule, période, beteiligt), donc le résultat est identique ; le coût devient O(chaînes demandées) au lieu de O(toutes les fiches).
- Banc : sortie égale à l'ancienne sur une matrice (MA et bureau, AUS et EIN, ids connus, inconnus, vides) ; coût mesuré (EIN < AUS pour 2000 fiches). Migration par A.mig.
- À part : savoir pourquoi dokumente_zeilen_stand peut ne pas suivre la version. C'est le lot B des agents ; je ne touche pas.
Pas commencé : j'attends tes lectures 1 à 4.

BANC : m2/ketten-500-1112 @e55a32248d, 3/3 :
- ① aucune classe 500 ;
- ② coût selon les semaines ;
- ③ coût selon le blob et le chemin pris.
Lancé sans npx ; filtre-nav 0 ; eslint propre.

