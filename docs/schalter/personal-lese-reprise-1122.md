# personal:lese_reprise_1122

- **Clé** : `app_config.read_from["personal:lese_reprise_1122"]`, allumée par `"an"` (`schalterAn`, `src/lib/schalterKarte.js`). Absente, ou toute autre valeur (`"aus"`, `true`, `"ein"`) : AUS.
- **Lecteurs** :
  - `src/modules/verwaltung/personalLeseReprise1122.js` (`personalLeseAn`, `mitPersonalFrist`, `personalLeseOptionen`) ;
  - `src/modules/verwaltung/hooks.js` (`useVerwaltung` : les options de la requête `["verwaltung", "uebersicht"]` et le champ `leseOhneDaten`) ;
  - `src/modules/verwaltung/components/VerwaltungBereich.jsx` (l'écran « Personal » rend `PersonalLeseFehler.jsx` à la place du squelette).
- **État à la livraison** : AUS. Clé neuve, 22.11.2026, lot `m3/hf-personal-lese-reprise-1122` (défaut n°145, ex-n°202). Aucune migration.

## Cause mesurée
Banc `src/__tests__/m3-n145-personal-lese/personal-lese-reprise.test.jsx`, horloge de banc, sur fd93c08627 :
- L'écran Personal (`VerwaltungBereich.jsx:3076`) reste en squelette tant que `vw.laedt` est vrai, c'est-à-dire `q.isLoading` de `useVerwaltung` (`hooks.js:24`).
- La requête lit `kv.uebersicht` (`verwaltung/repository.js:531`), puis `sGet("state:verwaltung")` et `sGet("state:personalakte")` (`lib/storage.js:461`), puis `window.storage.get` (`supabase.js:226`), qui fait un GET sur app_state.
- @supabase/postgrest-js rejoue seul un GET répondu 503 ou 520, ou rejeté par le réseau : 3 reprises, avec des attentes de 1 s, 2 s puis 4 s. La requête rend la main à **7 000 ms**.
- Si la clé a déjà été lue une fois (version connue), `sGet` envoie d'abord la tête de version (`gleicheVersion`, `storage.js:446`), qui est rejouée elle aussi, puis la lecture : **14 000 ms**. Au navigateur, il faut ajouter la latence de chaque aller-retour. Cela donne les 8,5 à 13,8 s observées (n°145).
- Après ce temps, `sGet` ne lève pas : il rend le miroir, ou le repli vide s'il n'y a pas de miroir. `q.isError` reste faux. L'écran sort du squelette sur « Alle Mitarbeiter sind planbar » sans afficher aucune erreur ni proposer « Erneut versuchen ». Un 500, qui n'est pas rejoué, donne tout de suite ce même écran muet.
- La reprise de TanStack (`retry: 2`, `data/queryClient.js`) ne joue pas ici, puisque la requête ne lève pas.

## AUS (défaut)
Rien ne change. `useVerwaltung` passe à `useQuery` le même objet qu'avant (`queryKey`, `queryFn`), et il ne pose pas de champ `leseOhneDaten`. L'écran ne rend jamais `PersonalLeseFehler`. Banc : avec la clé absente, `"aus"`, `true` ou `"ein"`, le squelette dure jusqu'à 7 s et aucun bouton n'apparaît.

## AN
- La requête Personal a une **échéance de 2,5 s** (`PERSONAL_LESE_FRIST_MS`) et `retry: false`. C'est le bouton qui fait la reprise.
- La requête passe en erreur dans deux cas : quand l'échéance est atteinte, ou quand la lecture tombe sans miroir (`lesungOhneSpiegel`, `leseFehlerUrteil.js`). L'écran garde alors l'en-tête « Personal » et affiche `role="alert"` avec « Personal konnte nicht geladen werden — die Liste ist also nicht unbedingt leer. » et le bouton **« Erneut versuchen »**, qui appelle `vw.refresh`.
- La lecture déjà partie continue. Si elle rend plus tard une valeur servable (fraîche, ou le miroir), cette valeur remplace l'erreur, à condition que la requête soit encore en erreur. Une lecture plus récente n'est jamais écrasée.
- Une lecture tombée avant l'échéance mais qui a un miroir rend le miroir, comme aujourd'hui, avec le bandeau « Quelle fehlt ».
- Banc : 503, rejet du réseau et 500 donnent l'erreur et le bouton en 2,5 s au plus. Dans le cas « déjà lue une fois », l'erreur apparaît en 2,5 s au plus, puis le miroir, rendu à 14 s, prend sa place. Après « Erneut versuchen » avec le serveur revenu, l'écran sort de l'erreur.

## Ce qui ne change pas
Les écritures, les droits, la paie, `src/supabase.js` et les reprises de postgrest-js pour les autres écrans ne changent pas. Le Lesefehler et le miroir de `sGet` non plus.

## Risques
- Si le serveur est lent mais vivant et répond en plus de 2,5 s, l'écran affiche d'abord l'erreur, puis la valeur quand elle arrive. Sous AUS, il serait resté en squelette.
- Quand l'écran est remonté sur une requête restée en erreur (cache de 5 min), TanStack relance la lecture : le squelette revient pour 2,5 s au plus, puis l'erreur ou la valeur s'affiche.
- La lecture abandonnée par l'échéance continue en arrière-plan jusqu'au bout des reprises de postgrest-js, ce qui fait au plus 4 GET, comme sous AUS.

## Retour arrière
Retirer la valeur.

## n°251 (22.11.2026) — débit en panne : pas de rafale de relectures

Banc : `src/__tests__/m3-n251-personal-debit/personal-panne-debit.test.jsx` (60 s de panne, vrai client, vrai hook, faux timers). Requêtes HTTP Personal émises, AUS / AN :

| Scénario (60 s de panne) | AUS | AN avant n°251 | AN après |
|---|---|---|---|
| écran monté seul | 16 (1 lecture) | 16 (1) | 16 (1) |
| + focus de fenêtre toutes les 10 s | 8 (1) | 8 (1) | 8 (1) |
| + retour du réseau toutes les 15 s | 8 (1) | 8 (1) | 8 (1) |
| + un autre consommateur de `useVerwaltung` monté toutes les 5 s | 16 (2) | **56 (13)** | 16 (2) |
| tout + 2 clics « Erneut versuchen » | 24 (3) | **56 (13)** | 24 (3) |
| tout, réseau rejeté (« Failed to fetch ») | 16 (2) | **56 (13)** | 16 (2) |

Cause : sous AN la requête finit en erreur, donc périmée ; chaque montage d'un consommateur (20 fichiers appellent `useVerwaltung`) la relançait.
Correctif, sous la même clé : un montage ne relance la requête en erreur que si aucune lecture n'est en vol et que la dernière est finie depuis 30 s
(`PERSONAL_LESE_RUHE_MS`, le `staleTime` de la maison — la cadence de AUS). « Erneut versuchen » relit toujours tout de suite.
Focus de fenêtre : sans effet (`refetchOnWindowFocus: false` global). AUS : inchangé, rien de ce code n'est appelé.

### Revue M8 (22.11) — « déjà lu, puis panne »

`retryOnMount` ne joue que pour une requête SANS donnée. Lue une fois, la requête en erreur garde sa donnée périmée et les montages passaient par `refetchOnMount`.
La même garde y est posée (`refetchOnMount: (q) => q.state.status !== "error" || personalMontageDarfLesen()`), lue au montage.

| Scénario (une lecture réussie, puis 60 s de panne, montages toutes les 5 s) | AUS | AN avant | AN après |
|---|---|---|---|
| avec miroir (la valeur tardive remplace l'erreur) | 20 (2 lectures) | 24 (5) | 20 (2) |
| avec miroir, + focus + réseau | 20 (2) | 24 (5) | 20 (2) |
| sans miroir (l'erreur reste, avec la donnée) | 16 (2) | **48 (12)** | 16 (2) |
