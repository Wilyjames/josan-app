# RENDU — AUDIT-SUPABASE · inventaire RECALÉ, sondes recevables, **mesure staging NON ACQUISE**

**Branche** `audit-supabase` · tête de départ `da24137a7` · recalage sur
`origin/pose-train12` `23e1e03b` · 25.10.2026 · lecture seule tenue de bout en bout.

## En une ligne

Les points 1, 3 et 4 de la mission sont **livrés** ; le point 2 — jouer les 38 sondes
contre le staging — **n'a pas pu être exécuté**, et ce n'est pas un mur de réseau mais
une **accréditation absente** : aucun jeton Supabase dans cette session. L'empêchement
est mesuré, prouvé ligne par ligne, et il se lève avec **une** variable
d'environnement. Conformément à l'ordre (« dis-le explicitement dans ton RENDU au lieu
de contourner »), **rien n'a été contourné et aucun chiffre n'a été inventé.**

## ① Le recalage — cinq migrations, et ce qu'elles déplacent

`git fetch origin pose-train12` → tête `23e1e03b`. La tête que le brief nomme,
`5dacd70bd`, en est l'**ancêtre direct** (`git merge-base --is-ancestor` → `EXIT=0`).
Diff nominatif `da24137a7 → origin/pose-train12` sur `supabase/migrations/` :
**cinq ajouts, zéro retrait, zéro modification.**

| version | nature | effet sur l'attendu |
|---|---|---|
| `20261024180000_semis_antraege_suit_le_code` | données (1 `update`) | `app_state_schreibmatrix` : `state:antraege`, `state:qualis` → `antraege`. Aucun DDL |
| `20261024181000_semis_antraege_la_troisieme_paire` | données (1 `update`) | `app_state_schreibmatrix` : `state:statistik` → `antraege`. Aucun DDL |
| `20261024182000_la_porte_abwesenheit_revient` | données (1 `insert`) | `app_state_schreibmatrix` : **+1 ligne**. Aucun DDL |
| `20261024220000_w477_rueckfall_app_state_funktionen` | **droits seuls** | 7 fonctions `app_state_*` : `execute` retiré à `public`/`anon`, accordé à `authenticated`/`service_role`. Aucun DDL |
| `20261024230000_t11_divergenz_gezielt_aufheben` | **DDL** | la **seule** qui déplace un nombre de l'inventaire |

**Les neuf nombres, recalés** (détail et source de chacun : `INVENTAIRE-ATTENDU.md` §0 bis) :

| | 24.10 | **recalé 25.10** |
|---|---:|---:|
| migrations | 151 | **156** |
| colonnes | 3031 | **3032** |
| colonnes clefs | 434 / 49 tables | **435 / 50 tables** |
| fonctions | 280 | **282** |
| index nommés | 363 | **364** |
| tables · RLS · policies · triggers · enums · vues | 233 · 231 · 386 · 202 · 103 · 6 | **inchangés** |

**La collision de version est tranchée**, exactement comme l'inventaire du 24.10 le
proposait : `t11_divergenz` est renuméroté `20261024120000` → **`20261024230000`**
(commit `fa86ec7d`, « après la w477 posée (220000), sinon l'outil la saute en silence »).
`20261024120000_t10_divergenz…` reste sur sa branche, **toujours à ne pas poser**.

## ② La mesure staging — CE QUI A ÉTÉ TENTÉ, ET POURQUOI ELLE N'A PAS EU LIEU

La porte SQL de la maison est `scripts/v10/balayage/sql-mondes.mjs` : API Management
Supabase, `POST /v1/projects/<ref>/database/query`. Sept contrôles, tous dans cette
fenêtre :

| contrôle | résultat | ce qu'il prouve |
|---|---|---|
| `SUPABASE_ACCESS_TOKEN`, `KEY_STAGING`, `KEY_PROD`, `DATABASE_URL`, `POSTGRES_*` | **toutes absentes** | aucune accréditation de base dans la session |
| `~/.supabase/access-token` | `No such file or directory` | le second repli de la porte est vide |
| `.env` à la racine | **absent** (seul `.env.example`, ignoré par git) | les adresses ne sont pas lisibles localement |
| `node scripts/v10/balayage/sql-mondes.mjs staging "select current_database()"` | **`EXIT=1`** · `aucun jeton Supabase : ni SUPABASE_ACCESS_TOKEN dans l'environnement, ni /root/.supabase/access-token` | la porte refuse, et elle dit pourquoi |
| `curl https://api.supabase.com/v1/projects` | **HTTP 401** | **le réseau passe** — il ne manque que le jeton |
| `curl https://sbiwnyrmfroabvnbjslj.supabase.co/rest/v1/` | **HTTP 401** | le projet staging répond — il ne manque que la clé |
| TCP `db.sbiwnyrmfroabvnbjslj.supabase.co:5432` | `No address associated with hostname` | **`psql` n'est pas la voie** : egress HTTPS, pas de Postgres direct |

**Les deux 401 sont le cœur du constat : les hôtes répondent, ils refusent un appel non
signé.** Il n'y a donc rien à débloquer côté réseau — il manque **un jeton Supabase en
lecture**, posé dans les variables d'environnement de l'environnement cloud sous le nom
**`SUPABASE_ACCESS_TOKEN`** (le nom que lit `sql-mondes.mjs`, et la CLI `supabase`
elle-même). Il se pose dans les réglages de l'environnement — menu de l'environnement
cloud dans la barre de titre de la session, puis *Edit* — et une **nouvelle session** le
reçoit. `VITE_SUPABASE_URL_STAGING` à côté (l'adresse seule suffit à cette porte) évite
de nommer le `ref` à la main. **Aucun secret n'est à coller dans une conversation.**

Les deux mondes, pour qu'aucune colonne ne se trompe de voisine (`docs/STAGING.md:11`) :
**jumeau = `sbiwnyrmfroabvnbjslj`** (`josan-staging`) · **production =
`uvtruhrykxkvjutbzkup`** (`josan`). La production n'a reçu aucun appel de cette fenêtre.

## ③ Le tableau d'écart — rempli, et honnête sur ce qu'il ne sait pas

`TABLEAU-ECART.md` porte désormais les **38 lignes**, chacune avec son attendu **recalé**
et son verdict. Le verdict de toute la colonne jumeau est le mot qui manquait au
vocabulaire du 24.10 :

> **`NICHT_GEMESSEN`** — aucune mesure n'a eu lieu sur ce monde.

**« vide mesuré » ≠ « vide non mesuré », et ce tableau est du second genre.** Aucune case
ne doit être lue comme un `GRUEN`. Deux verdicts ont été ajoutés au vocabulaire :
`NICHT_GEMESSEN`, et `ASYMMETRIE_GEWOLLT` pour les deux asymétries **voulues** entre les
mondes (sondes 31 et 34).

## ④ CE QUE LE RECALAGE A TROUVÉ SANS TOUCHER UNE BASE — cinq écarts nommés

Aucun n'est une mesure de base : les cinq se lisent dans les **sources**, et les cinq
sont des pièges posés sous la mesure qui viendra.

1. **W477, et c'est le point que le brief demande de surveiller : l'attendu N'EST PAS LE
   MÊME DANS LES DEUX MONDES.** `20261024220000` est posée **au staging seulement**
   (commit `73690aba`, « POSEE AU STAGING SEULEMENT »). Donc sonde 34 — **jumeau : 0
   ligne** ; **production : SEPT lignes attendues** (`app_state_bereich_droles`,
   `app_state_drole`, `app_state_lese_urteil`, `app_state_matrix_urteil`,
   `app_state_override_uebernehmen`, `app_state_schreibrechte_garde`,
   `app_state_signal_setzen`) tant que le correctif n'y est pas posé. **C'est une
   asymétrie connue, pas une dérive** — et sans ce recalage, la première mesure de
   production l'aurait criée comme une quatrième récidive.
2. **Le point aveugle qui explique les trois récidives de w477.** La sonde 32
   n'empreinte que les droits de **table** ; la sonde 34 ne regarde que **`anon`**.
   **Aucune des 38 sondes n'empreinte les droits d'EXÉCUTION de `authenticated`** — or
   c'est précisément ce que le correctif w477 accorde. Une perte de cet `execute` d'un
   seul côté **passerait sous les 38 sondes**. Trou de couverture nommé, non comblé par
   cette fenêtre (ce serait une 39ᵉ sonde, et le brief en nomme 38).
3. **Un faux rouge déjà armé dans l'attendu du 24.10, corrigé AVANT la mesure.**
   L'attendu de la sonde 26 disait « UNE SEULE ligne ». Son filtre est
   `proname like 'divergenz%'` : il rend **toutes** les fonctions du préfixe, dont
   `divergenz_offen` et `divergenz_setzen`, présentes depuis le 12.09 et listées au §4
   du même inventaire (l. 954-955). Un relevé à trois lignes aurait été lu comme un
   écart. L'attendu est maintenant **CINQ lignes** après la pose, et le verdict se prend
   sur une seule : **six** lignes = `divergenz_aufheben(text,text)` a survécu au `drop`,
   et le « lever tout » non borné est resté ouvert.
4. **`material` n'est pas revenu, et le code dit l'inverse du serveur.** La sonde 29
   attendait « UNE ligne après le train 11 ». Les trains 11 **et** 12 sont posés, et
   balayage des **156** migrations : **aucune** n'insère `('material','teamleiter')`.
   L'attendu reste **0** — mais ce 0 n'est plus un repos, c'est une **dette de pose** :
   `MATERIAL_SCHREIBT` nomme le Teamleiter côté code (commit `12b30f83e`), la matrice
   serveur ne le nomme pas. **L'écran offre une écriture que le réseau refuse** — le
   n°403 pris à l'envers. Les comptes 22/23 restent donc **175 / 17**.
5. **Les trois migrations de données du 24.10 au soir ne sont vues par aucune sonde.**
   Elles n'écrivent que `app_state_schreibmatrix` (+1 ligne nette, trois paires
   déplacées de `abwesenheit` vers `antraege`). Les sondes 22 et 23 comptent
   `app_state_bereich_standard` ; les sondes 06 et 36 verront la table et ses colonnes,
   **jamais son contenu**. Second trou de couverture, nommé.

## Le banc — ce qui est VERT, et ce qu'il prouve exactement

```
node docs/AUDIT-SUPABASE-24-10/banc-sondes.mjs docs/AUDIT-SUPABASE-24-10/AUDIT-SONDES.sql
→ sondes=38 instructions=38 syntaxe_fautive=0 ecritures=0        EXIT=0
```

Un vrai moteur PostgreSQL **en mémoire** (PGlite), base **nue**, aucune base distante.
Il découpe les 38 sondes, soumet chacune au moteur et **distingue les causes de refus** :
une `42601 syntax_error` est un défaut de la sonde, une table absente sur une base nue
n'en est pas un. Il vérifie aussi qu'aucune instruction ne commence par `insert`,
`update`, `delete`, `drop`, `alter`, `create`, `grant`, `revoke`, `truncate`, `set` ni
`do`.

**Ce qu'il prouve :** les 38 sondes **parsent** après mon recalage, et elles sont en
**lecture seule** — vérifié par un moteur, pas par relecture.
**Ce qu'il ne prouve pas, et je ne le déguise pas :** il ne dit **rien** de l'état des
deux mondes. Aucune valeur de ce RENDU ne vient d'une base. Le banc du 24.10 annoncé
« validé sur PGlite » n'existait pas comme fichier dans le dépôt ; celui-ci y est.

## Garde-fous tenus

* **Lecture seule absolue.** Aucun `INSERT`/`UPDATE`/`DELETE`/DDL, aucune migration
  appliquée, aucune base écrite. Les seuls appels sortants sont **trois lectures** :
  deux `curl` qui ont reçu `401`, et un `select current_database()` **refusé avant
  d'atteindre le réseau** (jeton absent).
* **Jamais la production.** Aucun appel vers `uvtruhrykxkvjutbzkup`. Sa colonne porte
  *hors fenêtre* dans les 38 lignes du tableau.
* **Rien hors de ma branche.** Quatre fichiers, tous à moi : `RENDU.md` et les trois de
  `docs/AUDIT-SUPABASE-24-10/`, plus le banc neuf dans ce même dossier. Aucun fichier
  d'un autre lot, aucun `src/`, aucune migration.
* **Aucun secret.** Pas de mot de passe de campagne, pas de clé, pas de jeton — ni dans
  un fichier, ni dans un message, ni dans un journal. Les deux `ref` de projet publiés
  ici sont déjà dans le dépôt (`docs/STAGING.md:11`).
* **Aucun chiffre inventé.** Les cases non mesurées sont vides et portent
  `NICHT_GEMESSEN`.

## CE QU'IL RESTE À FAIRE, ET PAR QUI

| | geste | pour qui |
|---|---|---|
| 1 | poser **`SUPABASE_ACCESS_TOKEN`** (lecture) dans les variables de l'environnement cloud, + `VITE_SUPABASE_URL_STAGING` | **Wilfrid / la coordination** — une nouvelle session le reçoit |
| 2 | rejouer les 38 sondes **sur le jumeau**, reporter les sorties dans la colonne *mesuré · jumeau* | une fenêtre de lot, dès le jeton posé |
| 3 | les 38 sondes **en production** | **le guichet seul** — jamais une fenêtre de lot |
| 4 | poser `20261024220000` (w477) **en production** pour refermer l'asymétrie de la sonde 34 | **le guichet** |
| 5 | écrire l'`insert` Q5 `('material','teamleiter')`, ou trancher que le code recule | **la coordination** — la sonde 29 est déjà sa recette |
| 6 | une 39ᵉ sonde pour l'`execute` de `authenticated`, et une 40ᵉ pour le contenu de `app_state_schreibmatrix` | à décider — les deux trous sont nommés |

Le point **1** est le seul qui bloque. Tout le reste est prêt et vert.
