# TABLEAU D’ÉCART — attendu RECALÉ 25.10, mesuré **NON ACQUIS**

**État, en une ligne :** la colonne **attendu** a été recalée le 25.10.2026 sur
`origin/pose-train12` `23e1e03b` (cinq migrations de plus, trois attendus qui
basculent — [`INVENTAIRE-ATTENDU.md` §0 bis](INVENTAIRE-ATTENDU.md)). La colonne
**mesuré (jumeau)** est **vide, et elle est vide pour une raison nommée, pas par
omission** : la fenêtre du 25.10 n’a trouvé **aucune accréditation** vers la base
staging. Le détail de l’empêchement, avec sa preuve, est au [`RENDU.md`](../../RENDU.md)
et résumé plus bas.

> **« vide mesuré » ≠ « vide non mesuré », et ce tableau est du second genre.**
> Aucune case de la colonne jumeau ne doit être lue comme un `GRUEN`. Une case vide
> ici veut dire **NICHT_GEMESSEN** — l’état qui manquait au vocabulaire du 24.10 et
> qui est ajouté ci-dessous.

## Comment remplir

1. La porte SQL de la maison est `scripts/v10/balayage/sql-mondes.mjs` (API
   Management Supabase, `POST /v1/projects/<ref>/database/query`) — **pas `psql`** :
   l’egress de la session cloud est en HTTPS, et `db.<ref>.supabase.co:5432` ne
   résout même pas. Elle lit `SUPABASE_ACCESS_TOKEN`, puis
   `~/.supabase/access-token`, puis le Credential Manager (Windows seulement).
2. Jouer les 38 sondes de [`AUDIT-SONDES.sql`](AUDIT-SONDES.sql) **deux fois** — une
   fois sur la PRODUCTION (fenêtre POSE / guichet **seulement**), une fois sur le
   JUMEAU — et poser les deux sorties côte à côte ici.
   **Aucune clé, aucune URL, aucun secret ne descend dans le dépôt.**
3. La sonde 00 estampille chaque sortie du nom de sa base : elle nomme les colonnes.
4. Pour une sonde « liste », écrire `0` quand elle ne rend rien, sinon le nombre de
   lignes **et** les noms rendus (ou un renvoi au relevé).
5. Recevabilité des sondes avant toute mesure :
   `node docs/AUDIT-SUPABASE-24-10/banc-sondes.mjs docs/AUDIT-SUPABASE-24-10/AUDIT-SONDES.sql`
   — 38 sondes, 38 instructions, 0 faute de syntaxe, 0 écriture, sur un vrai moteur
   PostgreSQL en mémoire. **Code de sortie 0 = les sondes sont jouables.**

### Les verdicts — un mot, et un seul

| verdict | quand |
|---|---|
| **`NICHT_GEMESSEN`** | **aucune mesure n’a eu lieu sur ce monde. L’état de TOUTE la colonne jumeau au 25.10.** |
| `GRUEN` | prod = jumeau = attendu |
| `ASYMMETRIE` | prod ≠ jumeau — les deux mondes ont divergé |
| `ASYMMETRIE_GEWOLLT` | prod ≠ jumeau **et c’est voulu** : sonde 31 (schémas photo), sonde 34 (w477 posée au staging seulement) |
| `AUSSERHALB_REGISTER` | l’effet est là, le registre l’ignore : **dette de registre, pas un manque** |
| `NIE_GESETZT` | l’effet manque des deux côtés : le vrai manque |
| `TEILWEISE` | une partie seulement de la migration a pris — **le plus dangereux**, il se nomme |
| `DERIVE` | un objet présent en base que les sources ne posent pas : main humaine, console |
| `VOR_ZUG` | un objet d’un train non encore posé, déjà en place : posé hors train |

Les trois états `AUSSERHALB_REGISTER` / `NIE_GESETZT` / `TEILWEISE` sont ceux de la
garde des migrations —
`docs/AUTOPILOT/REPRISE-2026-10-01/memoire/migrations-le-registre-ment.md`.
**Un faux rouge coûte aussi cher qu’un faux vert** : il pousse à reposer une
migration déjà là. Ne jamais conclure au manque sur le seul registre.

## Le relevé

`attendu` = recalé 25.10 sur `origin/pose-train12` `23e1e03b`. `⚠` marque un attendu
**qui a changé depuis le 24.10**. `prod` reste **hors de cette fenêtre** (la production
appartient au guichet, ordre tenu).

| sonde | ce qu’elle demande | attendu (recalé 25.10) | mesuré · jumeau | mesuré · prod | verdict |
|---|---|---|---|---|---|
| **00** | QUI RÉPOND ? | une ligne, nommant la base. Jumeau = `sbiwnyrmfroabvnbjslj` (`josan-staging`), prod = `uvtruhrykxkvjutbzkup` (`josan`) | | *hors fenêtre* | `NICHT_GEMESSEN` |
| **01** | le registre existe-t-il, et que compte-t-il ? | ⚠ une ligne. Dépôt **156** migrations (151 + 5) ; registre **MOINS** (dette connue : 77 prod / 103 jumeau au 08.10) | | *hors fenêtre* | `NICHT_GEMESSEN` |
| **02** | migrations du dépôt ABSENTES du registre | ⚠ liste non vide, et ce n’est **PAS** un manque. Les 5 versions neuves y figurent désormais | | *hors fenêtre* | `NICHT_GEMESSEN` |
| **03** | versions du REGISTRE inconnues du dépôt | ⚠ 0 ligne (liste du dépôt portée à 156). Une ligne = pose hors dépôt : le cas le plus grave | | *hors fenêtre* | `NICHT_GEMESSEN` |
| **04** | les sept migrations du 24.10, par version | ⚠ AU PLUS 7 lignes. `20261024120000` doit nommer le **teamleiter** ; `t11_divergenz` porte maintenant **`20261024230000`** (collision tranchée) | | *hors fenêtre* | `NICHT_GEMESSEN` |
| **05** | le schéma public en neuf nombres | ⚠ tabellen 233 · rls_an 231 · spalten ~**3032** · funktionen ≥ **282** · policies 386 · trigger 202 · enums 103 · views 6 · indexe ≥ **364** | | *hors fenêtre* | `NICHT_GEMESSEN` |
| **06** | les 233 tables attendues : lesquelles MANQUENT ? | 0 ligne | | *hors fenêtre* | `NICHT_GEMESSEN` |
| **07** | les tables de la base INCONNUES des sources | 0 ligne | | *hors fenêtre* | `NICHT_GEMESSEN` |
| **08** | les tables SANS RLS | exactement DEUX — `profiles`, `whatsapp_rueckmeldungen_1709` | | *hors fenêtre* | `NICHT_GEMESSEN` |
| **09** | les fonctions / RPC attendues : lesquelles MANQUENT ? | ⚠ 0 ligne, sur **282** attendues (+`divergenz_marke_aufheben`, +`divergenz_quelle_aufheben`) | | *hors fenêtre* | `NICHT_GEMESSEN` |
| **10** | les fonctions de la base INCONNUES des sources | 0 ligne. ⚠ `divergenz_aufheben(text,text)` rendue ici = le `drop` du train 11 n’a pas emporté l’ancienne forme | | *hors fenêtre* | `NICHT_GEMESSEN` |
| **11** | les 386 policies RLS : lesquelles MANQUENT ? | 0 ligne | | *hors fenêtre* | `NICHT_GEMESSEN` |
| **12** | les policies de la base INCONNUES des sources | 0 ligne — « droit rouvert à la console » | | *hors fenêtre* | `NICHT_GEMESSEN` |
| **13** | la COMMANDE de chaque policy a-t-elle dérivé ? | 0 ligne. Un `select` devenu `all` est une écriture offerte | | *hors fenêtre* | `NICHT_GEMESSEN` |
| **14** | les 202 triggers attendus : lesquels MANQUENT ? | 0 ligne | | *hors fenêtre* | `NICHT_GEMESSEN` |
| **15** | les triggers de la base INCONNUS des sources | 0 ligne | | *hors fenêtre* | `NICHT_GEMESSEN` |
| **16** | les COLONNES CLEFS | ⚠ 0 ligne, sur **435** attendues sur **50** tables (+`divergenz_marken.quelle`) | | *hors fenêtre* | `NICHT_GEMESSEN` |
| **17** | les 103 types énumérés : lesquels MANQUENT ? | 0 ligne | | *hors fenêtre* | `NICHT_GEMESSEN` |
| **18** | les VALEURS de chaque énumération, côte à côte | une ligne par énumération, **même liste des deux côtés** | | *hors fenêtre* | `NICHT_GEMESSEN` |
| **19** | les 6 vues attendues | 0 ligne | | *hors fenêtre* | `NICHT_GEMESSEN` |
| **20** | les index nommés attendus : lesquels MANQUENT ? | ⚠ 0 ligne, sur **364** attendus (+`divergenz_marken_offen_quelle_idx`) | | *hors fenêtre* | `NICHT_GEMESSEN` |
| **21** | la RPC du lot Weg-Toleranz, et sa signature | UNE ligne, et une seule. Deux = l’ancienne signature a survécu | | *hors fenêtre* | `NICHT_GEMESSEN` |
| **22** | la matrice des droits serveur, en trois nombres | **INCHANGÉ** : zeilen **175** · teamleiter **17** · teamleiter_verboten **0**. Les 3 migrations du 24.10 au soir écrivent `app_state_schreibmatrix`, pas cette table | | *hors fenêtre* | `NICHT_GEMESSEN` |
| **23** | les domaines d’écriture du Teamleiter, nommés | **INCHANGÉ** : exactement les **17** du §10.2. ⚠ `material` **n’est pas revenu** avec les trains 11/12 | | *hors fenêtre* | `NICHT_GEMESSEN` |
| **24** | les surcharges d’Administrateur touchant le Teamleiter | à LIRE, pas à juger | | *hors fenêtre* | `NICHT_GEMESSEN` |
| **25** | la colonne `quelle` de la marque de divergence | ⚠ **BASCULE : UNE ligne**, `text`. 0 ligne est maintenant l’ÉCART | | *hors fenêtre* | `NICHT_GEMESSEN` |
| **26** | les fonctions `divergenz%`, par signature | ⚠ **BASCULE : CINQ lignes**, et `divergenz_aufheben(text,text)` **absente**. SIX lignes = le « lever tout » non borné a survécu. *(L’attendu « une seule ligne » du 24.10 était faux : il oubliait `divergenz_offen` et `divergenz_setzen`.)* | | *hors fenêtre* | `NICHT_GEMESSEN` |
| **27** | les marques de divergence OUVERTES | seize **en production** (mesure du 24.10, non re-mesurée). ⚠ **au jumeau : jamais mesuré**, rien ne dit que c’est seize. La pose n’en lève AUCUNE | | *hors fenêtre* | `NICHT_GEMESSEN` |
| **28** | l’index partiel du train 11 | ⚠ **BASCULE : UNE ligne**. 0 ligne pendant que la sonde 25 rend sa ligne = **`TEILWEISE`** | | *hors fenêtre* | `NICHT_GEMESSEN` |
| **29** | le SQL Q5 « teamleiter » : `material` est-il revenu ? | ⚠ **NE BASCULE PAS : encore 0 ligne.** Le `.sql` n’existe nulle part dans les 156 migrations. 0 n’est plus « normal » : c’est une **dette de pose** — code et matrice serveur se contredisent | | *hors fenêtre* | `NICHT_GEMESSEN` |
| **30** | les 5 domaines d’ÉCRITURE de la paie, fermés au Teamleiter | 0 ligne, **avant et après**. « Inclut le Lohn » ne porte que la LECTURE | | *hors fenêtre* | `NICHT_GEMESSEN` |
| **31** | le monde JUMEAU-SEULEMENT : les deux schémas photo | 0 ligne en PROD, **DEUX** au JUMEAU — `be_schluss_photo`, `be_schluss_photo_kopie`. `ASYMMETRIE_GEWOLLT` | | *hors fenêtre* | `NICHT_GEMESSEN` |
| **32** | empreinte des DROITS DE TABLE (`anon` + `authenticated`) | la MÊME empreinte des deux côtés | | *hors fenêtre* | `NICHT_GEMESSEN` |
| **33** | les droits de table, ligne à ligne | `anon` ne porte **aucun** privilège d’écriture | | *hors fenêtre* | `NICHT_GEMESSEN` |
| **34** | `anon` peut-il EXÉCUTER quelque chose ? | ⚠ **ATTENDU DIFFÉRENT PAR MONDE.** Jumeau : **0 ligne** (correctif w477 `20261024220000` posé **au staging seulement**). Prod : **SEPT lignes** `app_state_*` attendues tant qu’il n’y est pas posé — `ASYMMETRIE_GEWOLLT`, pas une dérive | | *hors fenêtre* | `NICHT_GEMESSEN` |
| **35** | empreinte des POLICIES | la MÊME empreinte des deux côtés | | *hors fenêtre* | `NICHT_GEMESSEN` |
| **36** | empreinte du SCHÉMA (table, colonne, type, nullable) | ⚠ la MÊME des deux côtés, **et elle a bougé** des deux côtés avec `divergenz_marken.quelle` | | *hors fenêtre* | `NICHT_GEMESSEN` |
| **37** | empreinte des CORPS DE FONCTION | ⚠ la MÊME des deux côtés, **et elle a bougé** avec les quatre fonctions `divergenz*` reposées | | *hors fenêtre* | `NICHT_GEMESSEN` |

## Pourquoi la colonne jumeau est vide — l’empêchement, nommé et prouvé

Mesuré dans la fenêtre du 25.10, conteneur cloud de la session :

| contrôle | résultat | ce qu’il prouve |
|---|---|---|
| `env` — `SUPABASE_ACCESS_TOKEN`, `KEY_STAGING`, `KEY_PROD`, `DATABASE_URL`, `POSTGRES_*` | **toutes absentes** | aucune accréditation de base dans l’environnement de session |
| `ls ~/.supabase/access-token` | `No such file or directory` | le second repli de la porte SQL est vide aussi |
| `.env` à la racine du dépôt | **absent** (seul `.env.example` existe, et il est ignoré par git) | les adresses des deux mondes ne sont pas lisibles localement |
| `node scripts/v10/balayage/sql-mondes.mjs staging "select current_database()"` | **EXIT=1**, `aucun jeton Supabase : ni SUPABASE_ACCESS_TOKEN dans l'environnement, ni /root/.supabase/access-token` | la porte SQL de la maison refuse, et elle dit pourquoi |
| `curl https://api.supabase.com/v1/projects` | **HTTP 401** | **le réseau passe.** L’API Management est joignable : il ne manque que le jeton |
| `curl https://sbiwnyrmfroabvnbjslj.supabase.co/rest/v1/` | **HTTP 401** | le projet staging répond ; il ne manque que la clé |
| TCP `db.sbiwnyrmfroabvnbjslj.supabase.co:5432` | `No address associated with hostname` | **`psql` n’est pas la voie** : egress HTTPS, pas de Postgres direct |

**Ce n’est donc pas un mur de réseau, c’est une accréditation manquante** — un seul
jeton suffirait. Les deux 401 le disent : les hôtes répondent, ils refusent seulement
un appel non signé.

### Ce qu’il faut poser pour que ce tableau se remplisse

Un **jeton Supabase en lecture** dans les variables d’environnement de l’environnement
cloud, sous le nom **`SUPABASE_ACCESS_TOKEN`** — c’est le nom que lit
`scripts/v10/balayage/sql-mondes.mjs`, et celui que lit la CLI `supabase` elle-même.
Il se pose dans les réglages de l’environnement (menu de l’environnement cloud dans la
barre de titre de la session, puis *Edit*), et une **nouvelle session** le reçoit.
Y ajouter `VITE_SUPABASE_URL_STAGING` (l’adresse seule, la clé n’est pas nécessaire
pour cette porte) évite d’avoir à nommer le `ref` à la main.

Alors, et sans rien changer d’autre :

```
node scripts/v10/balayage/sql-mondes.mjs staging "$(cat docs/AUDIT-SUPABASE-24-10/AUDIT-SONDES.sql)"
```

— ou sonde par sonde, pour que chaque sortie se reporte dans sa ligne. **Jamais la
production depuis une fenêtre de lot : elle appartient au guichet.**

## Ce que le relevé devra conclure, en trois lignes

* **Les deux mondes sont-ils le même schéma ?** — sondes 32, 35, 36, 37 : quatre
  empreintes identiques des deux côtés, et la réponse est oui sans lire une liste.
  Une seule qui diffère, et la sonde nominative voisine dit où (33, 12, 16, 21).
  ⚠ **Et elles ne suffisent plus** : aucune n’empreinte les droits d’**exécution** de
  `authenticated`, ce que le correctif w477 accorde précisément (§0 bis, trous de
  couverture).
* **La tête du 24.10 est-elle réellement posée ?** — sondes 21 à 24.
* **Le train 11 est-il arrivé ?** — sondes 25, 26, 28 doivent maintenant répondre
  **présent** ; c’est leur ABSENCE qui est l’écart, et une réponse partielle entre
  elles est un `TEILWEISE`. La sonde 29 est l’inverse : elle doit répondre **absent**,
  et cette absence est une dette, pas un repos. Les sondes 31 et 34 sont les deux
  asymétries **voulues** entre les mondes.
