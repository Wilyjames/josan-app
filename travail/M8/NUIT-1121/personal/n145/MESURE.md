# n°145 — MESURE (M8.personal relève 2, 2026-11-21T04:58Z) — aucun correctif

EMPILÉ sur N2 7bb3913653. Branche `m8/nuit-personal-lesefehler-mesure-1121` @0635d83a72 (arbre a527af33e0), 1 fichier : `src/__tests__/nuit-1121-personal/n145-lesefehler-mesure.test.js` (+106, banc seul, VERT : il décrit aujourd'hui).
Harnais : build de la base, monde de banc PGlite, Chromium, réseau hors 127.0.0.1 bloqué ; scénario `outils-r9/mesure145.mjs` (sonde d'écran toutes les 100 ms + journal des requêtes). Profil master, menu « Personal ».

## Quelle lecture tombe, combien de fois, quelle attente
- La lecture : `GET /rest/v1/app_state?…key=eq.state:verwaltung` (sGet de `verwaltungRepository.uebersicht()`, queryKey verwaltung/uebersicht), et la lecture groupée `key=in.(state:verwaltung,state:personalakte)`.
- Qui rejoue : PAS l'app. `@supabase/postgrest-js` 2.110.2 rejoue seul tout GET répondu **503 ou 520** (et tout rejet du réseau) : **3 reprises, attentes 1 s · 2 s · 4 s** (en-tête X-Retry-Count 1, 2, 3). L'erreur n'est rendue qu'à **+7 s**. Un 500 / 401 / 408 n'est pas rejoué.
- Pendant ces 7 s, `sGet` n'a rien appris : pas de miroir servi, pas de Lesefehler dit. Le `retry: 2` de TanStack ne joue pas (sGet ne lève jamais). La borne de lecture (30 s) ne joue pas non plus (elle ne vaut que pour une lecture qui ne répond jamais : lu dans le code, non mesuré).

## Ce que voit la Disposition (1280 ; 390 identique à 0,1 s près)
| cas | squelette | ensuite |
|---|---|---|
| 503, clic 3 s après l'arrivée | 8,5 s (lecture seule : appels à +1,2 · +2,3 · +4,3 · +8,3 s) | écran peint depuis le dernier état connu + bandeau « Quelle fehlt — … konnten nicht gelesen werden. Angezeigtes kann unvollständig sein. » |
| 503, clic tout de suite après rechargement | **13,8 s** : lecture groupée (3 appels vus, 7 s) PUIS repli clé par clé (4 appels, 7 s) — deux séries à la suite | idem |
| 503, clic 12 s après l'arrivée | 0 s (une lecture du démarrage avait déjà fini ses 7 s : le cache TanStack porte une valeur) | idem, tout de suite |
| réseau coupé, monde de banc nu | 10,8 s | idem |
| réseau coupé, `start_wache_netz_tot` = an (valeur des cartes prod ET staging de 00:03Z) | **0 s** (1 appel, peint à 0,13 s) | idem |
| lecture saine | 0 s (peint à 0,12 s) | pas de bandeau |
- Pendant le squelette : RIEN d'autre. Deux cartes grises, « Wird geladen … » pour le lecteur d'écran seulement ; aucun message, aucun bouton. Jamais d'écran vide, jamais de plantage (0 pageerror).
- Après : pas de message d'erreur plein écran ; le bandeau « Quelle fehlt » seul. Les relectures continuent en fond, chacune 7 s (27 requêtes tombées en 45 s).
- Le squelette ne vient QUE si la requête verwaltung/uebersicht n'a encore aucune valeur (première lecture de la session en cours de reprises). Cache chaud (staleTime 30 s, gcTime 5 min) : pas de squelette.

## Ce qui reste donc du défaut en prod
Réseau coupé / mort : déjà réglé (046-7 hors ligne ; netzTot derrière start_wache_netz_tot, an). **Reste : le serveur RÉPOND 503 ou 520.** Alors chaque lecture de l'app (toutes les clés, pas seulement state:verwaltung) attend 7 s avant de dire qu'elle est tombée ; à froid 14 s. Le « ~11 s » de la relève 1 = 7 s de reprises + le reste du démarrage.

## Le lot vw17 est-il la réponse ? NON
vw17 (@8d0067923d) change le VERDICT après la chute (`verwaltung/leseFehlerUrteil.js`, `verwaltung/repository.js` l.529–531). Il ne change pas l'attente. Ma proposition ne touche aucun de ses deux fichiers.

## Proposition la plus petite (PAS codée — j'attends le mot de F3/M6)
Fichier : `src/supabase.js` l.60 seulement (l'enveloppe `ohneReprisesHorsLigne` du fetch de `supabase.rest`, remplacement sur la même ligne, aucun numéro ne bouge). Derrière une clé NEUVE AUS (nom à donner par M6 ; le sujet est global aux lectures, pas propre à Verwaltung — p. ex. `verwaltung:lesefehler_frueh_1121` si la règle du préfixe prime).
- Variante A (celle que je propose) : **une seule reprise au lieu de trois**. Un GET répondu 503/520 qui porte déjà X-Retry-Count ≥ 1 n'est plus rejoué. La panne courte (rechargement du cache de schéma, ≤ 1 s) reste absorbée sans rien montrer ; la panne qui dure se dit après ~1 s : dernier état connu + « Quelle fehlt », squelette ≤ ~2 s à froid. Les relectures de fond existent déjà.
- Variante B (« dès le premier échec ») : aucune reprise. Plus rapide, MAIS un 503 d'une seconde ferait refuser tout de suite les gestes à lecture sûre (« … konnte nicht sicher gelesen werden — es wurde nichts geändert ») qui aujourd'hui passent après 1 s. Je la déconseille.
- Ce que la clé changerait de visible : seulement le délai avant le même écran et le même bandeau. Rien de ce qui est lu ni écrit ne change ; aucun fichier Paie/Lohn ; mais les lectures Lohn passent par le même client → lot SEUL, et je demande si le OUI de M3 est requis.
- Ne rien faire est défendable : le cas restant est étroit (503/520 répondus), et l'écran finit toujours par se peindre avec le bon avis.

## Bancs
- `TZ=Europe/Berlin npx vitest run src/__tests__/nuit-1121-personal/n145-lesefehler-mesure.test.js --maxWorkers=2` → 0 (4/4) : 503 → appels à 0 / 1000 / 3000 / 7000 ms, main rendue à 7000 ms ; 520 idem ; 500 → 1 appel ; 503 puis 200 → 2 appels, 1000 ms, aucune erreur ; rejet réseau « en ligne » sans interrupteur → 4 appels, 7000 ms.
- voisins : kontrollen.test.js + dossier nuit-1121-personal + 046-7 → 0 (8 fichiers, 39 verts).
- Non joué : suite entière, chaîne LAUF 4 (aucun écran touché). Aucune écriture en base, aucun SQL.
