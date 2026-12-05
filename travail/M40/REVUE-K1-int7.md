# REVUE K1 — intégration 7 (m10/a-integration-7-1204)

- **SHA relu : `c0583f3a38`** (« M9-int7-pret », inbox/M3/20261205T214439Z), en avance rapide depuis 9902b6dc80.
- Relectrice indépendante K1 : je n'ai écrit ni l'int7, ni l'int7-bis, ni ses fusions. Rien n'a été corrigé ni poussé sur la branche relue.
- Périmètre (D136 : une relecture par lot, sur la tête finale) :
  - ce que l'int7 a reçu depuis la relecture R17 (@5b9e71d74f, GO + R1) : les 5 commits propres d'I7B et de M9 (3f8f297f2f, 1c22146b9b, fadccde487, 9902b6dc80, 3f402b5c0e) ;
  - les résolutions de ses 5 fusions (c10886a256, 01ac8f7301, 6f39275b14, 5cb8576b9f, c0583f3a38) ;
  - la preuve 137 face à la prod d'aujourd'hui, l'int6 étant posée.

## Verdict : **GO**

## Constats
**K1-7-1 (OK) : 137 A.** La prod du journal (front **f7dcc0fc8d** = int6 posée à 21:02Z ; base + … + 200300…201990 + 101300) est ancêtre de la tête, comme le train25 9a974c34a3 et le train24 4673c252db. Mes bancs ont tourné après la dernière fusion.

**K1-7-2 (OK) : 137 B et C, croisement indépendant.**
- Les 7 migrations propres (202100…202140, 202210, 202220) ne redéfinissent qu'**une** fonction existante : `tagesbericht_netz_ereignisse_plan`. Son seul autre définisseur est 20261128900800.
- `netz_plan_server_fakten` n'est redéfinie qu'à l'intérieur de l'int7 (202100 → 202140).
- Toutes les autres fonctions sont neuves.
- Aucune ne recouvre la prod de la journée (lots 29, 32, 29-bis, M12 lots 2 à 4, Admin, 112300, int6).
- 202210 et 202220 n'appellent que des fonctions `netz_signal_regler_*` et `_mat_*`. Aucune n'a été redéfinie par la prod récente : 100940 redéfinit `_mat_miete_soll`, qui n'est pas appelée.
- **Aucune migration de l'int7 n'écrit dans `read_from`.**
- Le tableau C de M9 donne la base de `tagesbericht_netz_ereignisse_plan` : 3a61af6f85a5 (20261128900800). C'est le seul md5 que M3 doit comparer sous le verrou.

**K1-7-3 (OK) : inverses.**
- 202100⁻¹ (R1 de R17, 3f8f297f2f) refuse 55000 tant que `netz_plan_server_fakten` porte la marque S57, S90, S70 ou S80. La garde est en tête, après la clé.
- 202110⁻¹ à 202140⁻¹ refusent tous 55000 sous `netz:signale_server_plan_1204` AN, et tant qu'une marque posée **plus tard** est présente. Le lot se retire donc à rebours.
- 202210⁻¹ et 202220⁻¹ sont gardés sous clé.
- Aucun inverse de l'int7 ne rétablit un corps qu'un lot posé ensuite aurait redéfini : la classe de défaut de K1-1 est absente.

**K1-7-4 (OK) : résolutions de CODE (01ac8f7301, train24).**
- **NetzCockpit.jsx et NetzRegelTest.jsx sont identiques à la prod f7dcc0fc8d, à l'octet.** Les ajouts de l'int7 dans ces deux fichiers étaient déjà dans l'int6 posée. c0583f3a38 reprend la ligne « simulieren » de l'int6.
- **FuhrparkWaechter.jsx** : une seule ligne combinée, celle des imports. On y trouve `reglerLot` (T6a-bis, int7) et `tuevBezeichnung` (M12 lot 2 · D8, prod). Aucune autre ligne ni de la prod ni de l'int7 n'est perdue.
- **fuehrerscheinWaechter.js** : une seule ligne combinée. Le texte du palier 60 réglé (T6a-bis) **et** la date `fsDatum` (D3 de M12) coexistent, chacun sous sa clé. C'est la même composition que 101300 côté serveur : la ligne T6a passe avant le bloc D3.
- Les autres écarts par rapport à l'arbre automatique sont des registres (LIENS, ANKER, ETAT-CIBLE, manifeste, vertretung) et trois listes de bancs.

**K1-7-5 (OK) : bancs touchés par les fusions et par I7B, sans assertion affaiblie.**
- a16c-ordre-de-pose : 8/8 `expect` gardés ; seule la ligne du monde B est prolongée par `INT7`.
- g6-inverse-gardes : 15/15 ; `POSE_REEL` est prolongé par `INT7` (fadccde487).
- netz-echt-alles : 194/194.
- 9902b6dc80 (décision 139) fige l'horloge à JETZT par `vi.useFakeTimers({toFake:["Date"]})` et **ajoute** une garde (`now()` = 04.12). `useRealTimers` est rappelé dans `afterAll`. Aucune assertion ni borne ne change, comme pour la décision 116.
- 3f402b5c0e : une seule ligne pour `zwilling:schritt_steuerung_1204` (t12 ②) et les drehbuch régénérés par kontrollen.mjs. Seuls des numéros de ligne changent.

**K1-7-6 (OK) : intouchables.** Par rapport à la prod f7dcc0fc8d, App.jsx, styles.js, roles.js, AuthGate.jsx, le CSS commun et lohn.js n'ont pas changé.

**K1-7-7 (remarque, hors int7)** : le « ✔ Übernehmen » de NetzRegelTest ne passe pas par netzIc. C'est un reliquat de la prod (lot E de M9), déjà connu ; l'int7 ne l'aggrave pas.

**K1-7-8 (remarque) : ce que K1 n'a pas rejoué.** Le passage de M9 sur 1239 fichiers et ses rouges de charge (rejeu-reglage R2, verteilung, rejeu-global, verts seuls) : je reprends ses chiffres. Le seul fichier navigateur de ma sélection est vert.

## Bancs K1 sur c0583f3a38 (`--maxWorkers=1`, UTC PUIS Europe/Berlin ; variables factices, `BANK_TMP` dans le scratchpad)
- Tous les fichiers de test que l'int7 change par rapport à la prod, plus ceux qui citent FuhrparkWaechter ou fuehrerscheinWaechter, plus t12 et vertretung : **49 fichiers, 1055/1055 UTC ; 1055/1055 Berlin**.
- kontrollen --pruefen : rc 0 en UTC et en Berlin.
- db-manifest vergleich : **0 écart** (3245 acceptés).
- Build D70 : **140 assets**, 0 sous-domaine de projet dans dist/ ; dist/ supprimé, jamais commité.

## Pour la pose (rappel pour M3)
- C sous le verrou : un seul corps de base à comparer, `tagesbericht_netz_ereignisse_plan` = 3a61af6f85a5 (staging puis prod). Les 35 autres fonctions sont neuves : il faut vérifier qu'elles sont absentes avant la pose.
- Retrait : à rebours strict (202220, 202210, 202140 … 202100), clés éteintes d'abord. Les gardes refusent tout retrait hors ordre.
