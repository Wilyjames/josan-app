# TABLEAU D’ÉCART — attendu RECALÉ, **mesuré ACQUIS** le 25.10.2026

**État, en une ligne :** la colonne **attendu** est recalée sur `origin/pose-train12`
`23e1e03b` ([`INVENTAIRE-ATTENDU.md` §0 bis](INVENTAIRE-ATTENDU.md)), et **la mesure des
deux mondes a eu lieu** le 25.10, jouée par la **poseuse** — seule porteuse des jetons.
Cette fenêtre n’en avait aucun et l’a déclaré au lieu de contourner ; la déclaration de
blocage a été la bonne décision, et la mesure est venue d’où elle devait venir.

> **VERDICT D’ENSEMBLE : les deux mondes portent le MÊME schéma et le MÊME code.**
> Un seul écart réel, **sans conséquence** : `tankbeleg_zuordnungen` porte cinq colonnes
> de plus au jumeau, aucune nommée par le code produit sur cette table.

## ⚠ Ce que cette colonne « mesuré » contient, et ce qu’elle ne contient pas

**À lire avant de s’appuyer sur une case.** La coordination a transmis à cette fenêtre
le **verdict d’ensemble** et les **relevés nominatifs de six sondes** (22, 23/29, 34, 36,
37, 39). **Les sorties des autres sondes n’ont pas été transmises ici.** Leurs cases
portent donc `GRUEN (verdict d’ensemble)` : c’est le verdict de la poseuse, **pas un
relevé que cette fenêtre a vu**. Trois états se distinguent, et ils ne valent pas la
même chose comme preuve :

| marque | ce que ça veut dire |
|---|---|
| **`GRUEN` + un nombre** | relevé nominatif transmis et reporté ici. Preuve complète. |
| **`GRUEN (verdict d’ensemble)`** | couvert par le verdict de la poseuse. **La sortie de cette sonde n’a pas été vue ici** : la case est un report de confiance, pas un relevé. |
| **`NICHT_GELESEN`** | la sonde n’a pas été jouée du tout. Une seule : la **13**. |

C’est la même règle que celle qui a tenu ce matin — **« vide mesuré » ≠ « vide non
mesuré »** — appliquée à son tour au mesuré : **un verdict d’ensemble n’est pas 39
relevés.**

## Comment rejouer

1. La porte SQL de la maison est `scripts/v10/balayage/sql-mondes.mjs` (API Management
   Supabase, `POST /v1/projects/<ref>/database/query`) — **pas `psql`** : l’egress de la
   session cloud est en HTTPS, et `db.<ref>.supabase.co:5432` ne résout même pas. Elle
   lit `SUPABASE_ACCESS_TOKEN`, puis `~/.supabase/access-token`, puis le Credential
   Manager (Windows seulement). **Aucune clé, aucune URL, aucun secret ne descend dans
   le dépôt.**
2. Les deux mondes : **jumeau = `sbiwnyrmfroabvnbjslj`** (`josan-staging`),
   **production = `uvtruhrykxkvjutbzkup`** (`josan`) — `docs/STAGING.md:11`. La sonde 00
   estampille chaque sortie du nom de sa base. **La production n’appartient qu’au
   guichet.**
3. Recevabilité des sondes **avant** toute mesure :
   ```
   node docs/AUDIT-SUPABASE-24-10/banc-sondes.mjs docs/AUDIT-SUPABASE-24-10/AUDIT-SONDES.sql
   node docs/AUDIT-SUPABASE-24-10/banc-sonde39.mjs
   ```
   39 sondes, 39 instructions, 0 faute de syntaxe, 0 écriture, sur un vrai moteur
   PostgreSQL en mémoire ; et la sonde 39 **détecte** sur un cas semé. **EXIT=0 des deux.**

### Les verdicts — un mot, et un seul

| verdict | quand |
|---|---|
| `GRUEN` | prod = jumeau = attendu |
| `ASYMMETRIE` | prod ≠ jumeau — les deux mondes ont divergé |
| `ASYMMETRIE_OHNE_FOLGE` | prod ≠ jumeau, **et le code ne s’en sert pas** : constaté, rien à poser (sonde 36, `tankbeleg_zuordnungen`) |
| `ASYMMETRIE_GEWOLLT` | prod ≠ jumeau **et c’est voulu** : sonde 31 (schémas photo) |
| `KONFORM_AUF_BEFEHL` | l’absence mesurée **est** l’état voulu, et un ordre la nomme (sondes 23 et 29, `material`) |
| `NICHT_GELESEN` | la sonde n’a pas été jouée (sonde 13, refusée par le lecteur) |
| `NICHT_GEMESSEN` | aucune mesure sur ce monde. **Plus aucune case au 25.10.** |
| `AUSSERHALB_REGISTER` | l’effet est là, le registre l’ignore : **dette de registre, pas un manque** |
| `NIE_GESETZT` | l’effet manque des deux côtés : le vrai manque |
| `TEILWEISE` | une partie seulement de la migration a pris — **le plus dangereux**, il se nomme |
| `DERIVE` | un objet présent en base que les sources ne posent pas : main humaine, console |
| `VOR_ZUG` | un objet d’un train non encore posé, déjà en place |

Les trois états `AUSSERHALB_REGISTER` / `NIE_GESETZT` / `TEILWEISE` sont ceux de la
garde des migrations —
`docs/AUTOPILOT/REPRISE-2026-10-01/memoire/migrations-le-registre-ment.md`.
**Un faux rouge coûte aussi cher qu’un faux vert** : il pousse à reposer une migration
déjà là. Ne jamais conclure au manque sur le seul registre.

## Le relevé

`⚠` marque un attendu **qui a changé depuis le 24.10**. **`✔`** marque une case dont le
relevé nominatif a été transmis à cette fenêtre.

| sonde | ce qu’elle demande | attendu (recalé) | mesuré | verdict |
|---|---|---|---|---|
| **00** | QUI RÉPOND ? | une ligne nommant la base : jumeau `sbiwnyrmfroabvnbjslj`, prod `uvtruhrykxkvjutbzkup` | les deux mondes ont répondu | `GRUEN` (verdict d’ensemble) |
| **01** | le registre existe-t-il, et que compte-t-il ? | ⚠ dépôt **156** migrations ; registre **MOINS** (dette connue) | — | `GRUEN` (verdict d’ensemble) |
| **02** | migrations du dépôt ABSENTES du registre | ⚠ liste non vide, et ce n’est **PAS** un manque | — | `AUSSERHALB_REGISTER` (dette connue) |
| **03** | versions du REGISTRE inconnues du dépôt | ⚠ 0 ligne — liste du dépôt portée à **156** | — | `GRUEN` (verdict d’ensemble) |
| **04** | les sept migrations du 24.10, par version | ⚠ AU PLUS 7 lignes ; `20261024120000` doit nommer le **teamleiter** ; `t11_divergenz` porte **`20261024230000`** | — | `GRUEN` (verdict d’ensemble) |
| **05** | le schéma public en neuf nombres | ⚠ 233 · 231 · ~**3032** · ≥ **282** · 386 · 202 · 103 · 6 · ≥ **364** | — | `GRUEN` (verdict d’ensemble) |
| **06** | les 233 tables attendues : lesquelles MANQUENT ? | 0 ligne | — | `GRUEN` (verdict d’ensemble) |
| **07** | les tables de la base INCONNUES des sources | 0 ligne | — | `GRUEN` (verdict d’ensemble) |
| **08** | les tables SANS RLS | DEUX — `profiles`, `whatsapp_rueckmeldungen_1709` | — | `GRUEN` (verdict d’ensemble) |
| **09** | les fonctions attendues : lesquelles MANQUENT ? | ⚠ 0 ligne sur **282** (+ les 2 RPC `divergenz_*_aufheben`, ajoutées à la liste) | — | `GRUEN` (verdict d’ensemble) |
| **10** | les fonctions de la base INCONNUES des sources | ⚠ 0 ligne. **Liste recalée** : sans les 2 RPC neuves, la sonde les criait « inconnues des sources » — faux rouge | — | `GRUEN` (verdict d’ensemble) |
| **11** | les 386 policies RLS : lesquelles MANQUENT ? | 0 ligne | — | `GRUEN` (verdict d’ensemble) |
| **12** | les policies de la base INCONNUES des sources | 0 ligne | — | `GRUEN` (verdict d’ensemble) |
| **13** | la COMMANDE de chaque policy a-t-elle dérivé ? | 0 ligne | **✔ NON JOUÉE — refusée par le lecteur** : la sonde porte `insert`/`update`/`delete` comme **données** (valeurs de `cmd` dans `pg_policies`). **La garde ne se desserre pas** : c’est à la sonde de se faire lire autrement | **`NICHT_GELESEN`** |
| **14** | les 202 triggers attendus : lesquels MANQUENT ? | 0 ligne | — | `GRUEN` (verdict d’ensemble) |
| **15** | les triggers de la base INCONNUS des sources | 0 ligne | — | `GRUEN` (verdict d’ensemble) |
| **16** | les COLONNES CLEFS | ⚠ 0 ligne sur **435** / **50** tables (+ `divergenz_marken.quelle`, ajoutée à la liste) | — | `GRUEN` (verdict d’ensemble) |
| **17** | les 103 types énumérés : lesquels MANQUENT ? | 0 ligne | — | `GRUEN` (verdict d’ensemble) |
| **18** | les VALEURS de chaque énumération | une ligne par énumération, même liste des deux côtés | — | `GRUEN` (verdict d’ensemble) |
| **19** | les 6 vues attendues | 0 ligne | — | `GRUEN` (verdict d’ensemble) |
| **20** | les index nommés : lesquels MANQUENT ? | ⚠ 0 ligne sur **364** (+ `divergenz_marken_offen_quelle_idx`, ajouté à la liste) | — | `GRUEN` (verdict d’ensemble) |
| **21** | la RPC du lot Weg-Toleranz, et sa signature | UNE ligne. ⚠ **sonde corrigée** : son `md5` portait le défaut de retour chariot de la sonde 37, jamais signalé | — | `GRUEN` (verdict d’ensemble), **après correctif** |
| **22** | la matrice des droits serveur, en trois nombres | **175** lignes · **17** teamleiter · **0** interdit — **redérivé des sources tuple par tuple** le 25.10 (35 domaines distincts) | **✔ réserve non réconciliée** : la coordination rapporte « 35 domaines, **105** lignes ». Les 35 domaines concordent, **les 105 non** (sources : 175 ; 175 − 105 = 70) | **à trancher au premier relevé** |
| **23** | les domaines d’écriture du Teamleiter | les **17** du §10.2 ; `material` **absent** | **✔ 35 domaines, aucun `material`** — et c’est l’état voulu : `roles.js` porte « *ORDRE DE LE PROPRIÉTAIRE (hotfix), le Teamleiter PERD l’écriture ici* » | **`KONFORM_AUF_BEFEHL`** |
| **24** | les surcharges d’Administrateur touchant le Teamleiter | à LIRE, pas à juger | — | `GRUEN` (verdict d’ensemble) |
| **25** | la colonne `quelle` de la marque de divergence | ⚠ **UNE ligne**, `text` (train 11 posé) | — | `GRUEN` (verdict d’ensemble) |
| **26** | les fonctions `divergenz%`, par signature | ⚠ **CINQ lignes**, `divergenz_aufheben(text,text)` **absente**. SIX = le « lever tout » non borné a survécu. *(L’attendu « une seule ligne » du 24.10 était faux.)* | — | `GRUEN` (verdict d’ensemble) |
| **27** | les marques de divergence OUVERTES | seize en production (mesure du 24.10) ; la pose n’en lève AUCUNE | — | `GRUEN` (verdict d’ensemble) |
| **28** | l’index partiel du train 11 | ⚠ **UNE ligne**. 0 pendant que la 25 rend sa ligne = `TEILWEISE` | — | `GRUEN` (verdict d’ensemble) |
| **29** | le SQL Q5 « teamleiter » : `material` est-il revenu ? | **0 ligne, et c’est CONFORME** | **✔ 0 ligne des deux côtés. Ma « dette de pose » du 25.10 au matin est RÉFUTÉE** : `MATERIAL_SCHREIBT` ne nomme PAS le Teamleiter sur la tête posée — ordre du 24.10 | **`KONFORM_AUF_BEFEHL`** |
| **30** | les 5 domaines d’ÉCRITURE de la paie, fermés au Teamleiter | 0 ligne, avant et après | — | `GRUEN` (verdict d’ensemble) |
| **31** | le monde JUMEAU-SEULEMENT : les deux schémas photo | 0 en PROD, **DEUX** au JUMEAU — `be_schluss_photo`, `be_schluss_photo_kopie` | — | **`ASYMMETRIE_GEWOLLT`** |
| **32** | empreinte des DROITS DE TABLE (`anon` + `authenticated`) | la MÊME des deux côtés | — | `GRUEN` (verdict d’ensemble) |
| **33** | les droits de table, ligne à ligne | `anon` ne porte **aucun** privilège d’écriture | — | `GRUEN` (verdict d’ensemble) |
| **34** | `anon` peut-il EXÉCUTER quelque chose ? | ⚠ **0 ligne, DANS LES DEUX MONDES** | **✔ 0 ligne des deux côtés**, empreinte des droits `109bf6c5…` **identique**. ⚠ **Mon attendu « 0 jumeau / 7 prod » était PÉRIMÉ** : w477 a été posée **en production le 24.10 à 20 h 45 UTC**. Le message du commit `73690aba` (« POSEE AU STAGING SEULEMENT ») était vrai à son écriture, faux ensuite | **`GRUEN`** |
| **35** | empreinte des POLICIES | la MÊME des deux côtés | — | `GRUEN` (verdict d’ensemble) |
| **36** | empreinte du SCHÉMA (table, colonne, type, nullable) | la MÊME des deux côtés | **✔ un écart, le seul réel** : `tankbeleg_zuordnungen` porte **5 colonnes de plus au jumeau** — `akteur_name`, `baustelle_text`, `freigegeben_von_name`, `zr_von`, `zr_bis`. **Aucune n’est nommée par le code produit sur cette table** ; la prod a tout ce que le code demande | **`ASYMMETRIE_OHNE_FOLGE`** |
| **37** | empreinte des CORPS DE FONCTION | la MÊME des deux côtés | **✔ identique après correctif.** La sonde **ne pouvait pas être verte par construction** : 61 corps « différents » ne différaient **que par des retours chariot**. Témoin `kv_ts(p text)` — brutes différentes, **sans `\r` identiques** (`07324fc2…`). Correctif posé : `replace(corps, chr(13), '')` avant le `md5` | **`GRUEN`**, après correctif |
| **39** | empreinte de l’EXÉCUTE de `authenticated` | **219** droits · **0** encore ouverte à `public` · empreinte `e81c4b7f…` | **✔ 219 droits, identiques aux deux mondes, 0 fonction ouverte à `public`.** Sonde **neuve** : elle comble le point aveugle que cette fenêtre avait nommé le matin — aucune sonde n’empreintait l’`execute` de `authenticated`, ce que w477 accorde précisément | **`GRUEN`** |

**Il n’y a pas de sonde 38.** Le numéro 39 a été donné par la coordination pour nommer
le point aveugle de w477 ; on ne renumérote pas un relevé déjà cité.

## Les deux points qui restent ouverts

1. **Sonde 22 — les 105 lignes contre les 175 dérivées.** Les 35 domaines concordent,
   le compte de lignes non. Soit les 105 comptent autre chose
   (`app_state_schreibmatrix` ? un `count` filtré ? 35 domaines × 3 rôles = 105 ?), soit
   **70 lignes de droits d’écriture manquent réellement en base** — ce qui serait un
   écart majeur, et non l’absence d’écart annoncée. **La sonde 22 rend ce nombre en
   clair : son premier relevé tranche.** L’attendu reste **175**, parce qu’il est dérivé
   des sources et vérifiable ligne à ligne.
2. **Sonde 13 — non jouée, et elle doit l’être.** Refusée par le lecteur parce qu’elle
   porte `insert`/`update`/`delete` **comme données**. La garde a raison d’être stricte ;
   c’est la sonde qui doit se faire lire autrement (par exemple en comparant `cmd` à des
   codes au lieu des mots, ou en la jouant par une porte qui n’inspecte pas le texte).
   **Tant qu’elle n’est pas jouée, une dérive de la COMMANDE d’une policy — un `select`
   devenu `all`, c’est-à-dire une écriture offerte — n’est vue par aucune sonde.** C’est
   le dernier trou de couverture ouvert, et il est nommé.

## Ce que le relevé conclut, en trois lignes

* **Les deux mondes sont-ils le même schéma ?** — **oui.** Sondes 32, 35, 36, 37 et,
  désormais, **39** pour les droits d’exécution. Le seul écart est les cinq colonnes de
  `tankbeleg_zuordnungen` au jumeau, qu’aucun code ne lit.
* **La tête du 24.10 est-elle posée ?** — oui, sondes 21 à 24, y compris le retrait
  d’écriture du Teamleiter, qui est **conforme à l’ordre** et non une dette.
* **Le train 11 est-il arrivé ?** — oui : sondes 25, 26, 28 répondent **présent**. La
  sonde 29 répond **absent**, et cette absence est **voulue**.
