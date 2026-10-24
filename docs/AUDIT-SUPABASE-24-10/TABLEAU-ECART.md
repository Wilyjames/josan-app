# TABLEAU D’ÉCART — à remplir par POSE

**Vide à dessein.** Aucune de ces cases n’a été mesurée : la fenêtre qui a écrit ce
tableau n’a exécuté aucun SQL contre aucune base. Les 38 sondes de
[`AUDIT-SONDES.sql`](AUDIT-SONDES.sql) se jouent **deux fois** — une fois sur la
PRODUCTION, une fois sur le JUMEAU — et les deux sorties se posent côte à côte ici.

## Comment remplir

1. `psql <PROD> -f AUDIT-SONDES.sql` puis `psql <JUMEAU> -f AUDIT-SONDES.sql`.
   **Aucune clé, aucune URL, aucun secret ne descend dans le dépôt** : les deux
   chaînes de connexion restent dans la fenêtre POSE.
2. La sonde 00 estampille chaque sortie du nom de sa base : elle nomme les colonnes.
3. Une colonne par monde. Pour une sonde « liste », écrire `0` quand elle ne rend
   rien, sinon le nombre de lignes **et** les noms rendus (ou un renvoi au relevé).
4. **verdict** — un mot, et un seul :

| verdict | quand |
|---|---|
| `GRUEN` | prod = jumeau = attendu |
| `ASYMMETRIE` | prod ≠ jumeau — les deux mondes ont divergé |
| `AUSSERHALB_REGISTER` | l’effet est là, le registre l’ignore : **dette de registre, pas un manque** |
| `NIE_GESETZT` | l’effet manque des deux côtés : le vrai manque |
| `TEILWEISE` | une partie seulement de la migration a pris — **le plus dangereux**, il se nomme |
| `DERIVE` | un objet présent en base que les sources ne posent pas : main humaine, console |
| `VOR_ZUG` | un objet du train 11 déjà en place : posé hors train |

Les trois états `AUSSERHALB_REGISTER` / `NIE_GESETZT` / `TEILWEISE` sont ceux de la
garde des migrations — `docs/AUTOPILOT/REPRISE-2026-10-01/memoire/migrations-le-registre-ment.md`.
**Un faux rouge coûte aussi cher qu’un faux vert** : il pousse à reposer une
migration déjà là. Ne jamais conclure au manque sur le seul registre.

## Le relevé

| sonde | ce qu’elle demande | attendu | prod | jumeau | verdict |
|---|---|---|---|---|---|
| **00** | QUI RÉPOND ? (estampille de la colonne) | une ligne. Le nom de base distingue la production du jumeau ; les deux colonnes du tableau d'écart se nomment par cette sortie. | | | |
| **01** | le registre existe-t-il, et que compte-t-il ? | une ligne. Le dépôt porte 151 migrations ; le registre en comptera MOINS (dette connue, mesurée 77 en prod / 103 au jumeau le 08.10.2026 — supabase… | | | |
| **02** | les migrations du dépôt ABSENTES du registre (dette de registre) | une liste non vide, et ce n'est PAS un manque. Chaque ligne veut dire « le registre ne la connaît pas » — l'effet seul tranche (sondes 10+). | | | |
| **03** | les versions du REGISTRE inconnues du dépôt | 0 ligne. Une ligne = une migration posée hors dépôt (console, main humaine) : à nommer immédiatement, c'est le cas le plus grave. | | | |
| **04** | les trois fichiers qui portent la version 20261024120000 | AU PLUS UNE ligne, et son name doit nommer le teamleiter. Deux lignes sont impossibles (clé primaire) ; une ligne nommant « divergenz » voudrait di… | | | |
| **05** | le schéma public en neuf nombres | — | | | |
| **06** | les 233 tables attendues : lesquelles MANQUENT ? | 0 ligne. Une ligne = une table que les sources posent et que la base n'a pas. | | | |
| **07** | les tables de la base INCONNUES des sources | 0 ligne. Une ligne = une table née hors dépôt (ou survivante d'un drop manqué). | | | |
| **08** | les tables SANS RLS | exactement DEUX lignes, et ce sont celles-ci — profiles (née en supabase/migrations/20260717000000_baseline_dev.sql:111) whatsapp_rueckmeldungen_17… | | | |
| **09** | les 280 fonctions / RPC attendues : lesquelles MANQUENT ? | 0 ligne. Une ligne = une RPC que les sources posent et que la base n'a pas — / c'est le vrai manque (NIE_GESETZT), celui qu'une porte REST révélera. | | | |
| **10** | les fonctions de la base INCONNUES des sources | 0 ligne. Une ligne = une fonction posée à la main, ou une ancienne signature / qu'un `drop function` n'a pas emportée. | | | |
| **11** | les 386 policies RLS attendues : lesquelles MANQUENT ? | 0 ligne. Une ligne = une policy absente : la table reste fermée là où elle / devait s'ouvrir, ou — pire — ouverte là où une policy restrictive manque. | | | |
| **12** | les policies de la base INCONNUES des sources | 0 ligne. Une ligne = un droit rouvert à la main. C'est exactement la dérive que / la garde des migrations appelle « droit rouvert à la console ». | | | |
| **13** | la COMMANDE de chaque policy a-t-elle dérivé ? (select devenu all, etc.) | 0 ligne. Une ligne = une policy présente des deux côtés mais qui n'ouvre plus / le même geste. Un `select` devenu `all` est une écriture offerte. | | | |
| **14** | les 202 triggers attendus : lesquels MANQUENT ? | 0 ligne. Une ligne = un trigger absent : la règle serveur ne se déclenche plus. | | | |
| **15** | les triggers de la base INCONNUS des sources | 0 ligne. | | | |
| **16** | les 434 COLONNES CLEFS (ajoutées après la naissance de leur table) | 0 ligne. Une ligne = une colonne manquante sur une table qui, elle, existe : / c'est l'état TEILWEISE, le plus dangereux, parce que la table répond… | | | |
| **17** | les 103 types énumérés attendus : lesquels MANQUENT ? | 0 ligne. | | | |
| **18** | les VALEURS de chaque énumération, côte à côte | une ligne par énumération, et la même liste de valeurs dans les deux mondes. Une valeur de plus d'un côté = un `alter type add value` joué dans un … | | | |
| **19** | les 6 vues attendues | 0 ligne. | | | |
| **20** | les 363 index nommés attendus : lesquels MANQUENT ? | 0 ligne. Un index absent ne casse rien tout de suite — il casse le jour de la / charge, et le jumeau ne le dira pas s'il l'a, lui. | | | |
| **21** | la RPC du lot Weg-Toleranz est-elle là, et sous quelle signature ? | UNE ligne, et une seule. Deux lignes = l'ancienne signature a survécu à côté de la neuve, et PostgREST peut appeler l'une pour l'autre. | | | |
| **22** | la matrice des droits serveur, en trois nombres | zeilen 175 · teamleiter 17 · teamleiter_verboten 0 (175 et 17 calculés sur les cinq migrations qui écrivent la table : 20261016090000:222, 20261018… | | | |
| **23** | les domaines d'écriture du Teamleiter, nommés | exactement ces 17 lignes, dans cet ordre — antraege, dateien, dokumentation, durchfuehrung, entscheidung, entscheidung_vorschlag, erfahrung, kette,… | | | |
| **24** | les surcharges d'Administrateur qui touchent le Teamleiter | à LIRE, pas à juger. Le retrait du 24.10 ne concerne que le STANDARD : une surcharge qui recoche le Teamleiter doit continuer de valoir. Une surcha… | | | |
| **25** | la colonne `quelle` de la marque de divergence | 0 ligne AUJOURD'HUI. Une ligne = le train 11 est déjà passé par là, hors train. Après la pose du train 11 : UNE ligne, type `text`. | | | |
| **26** | les trois portes de levée, par signature | — | | | |
| **27** | les marques de divergence OUVERTES | seize en production (mesure du 24.10, citée par l'en-tête de …t11_divergenz_gezielt_aufheben.sql). Le train 11 n'en lève AUCUNE : le même nombre do… | | | |
| **28** | l'index partiel du train 11 | 0 ligne aujourd'hui ; UNE ligne après la pose. | | | |
| **29** | le SQL Q5 « teamleiter » : `material` est-il revenu ? | 0 ligne AUJOURD'HUI — la ligne a été retirée le 24.10. UNE ligne après le train 11, parce que le code la nomme déjà (`MATERIAL_SCHREIBT` porte le T… | | | |
| **30** | les cinq domaines d'ÉCRITURE de la paie restent fermés au Teamleiter | 0 ligne, AUJOURD'HUI ET APRÈS LE TRAIN 11. « Inclut le Lohn » ne porte que la LECTURE, et la lecture ne vit pas dans cette table : elle vit dans le… | | | |
| **31** | le monde JUMEAU-SEULEMENT : les deux schémas photo | 0 ligne en PRODUCTION, DEUX lignes au JUMEAU — be_schluss_photo, be_schluss_photo_kopie C'est la seule asymétrie VOULUE entre les deux mondes. Deux… | | | |
| **32** | empreinte des DROITS DE TABLE (anon + authenticated) | la MÊME empreinte des deux côtés. Deux empreintes différentes = un grant diverge ; la sonde 33 dit alors lequel. Une empreinte qui bouge SANS migra… | | | |
| **33** | les droits de table, ligne à ligne (le détail de la précédente) | à comparer ligne à ligne entre les deux mondes. `anon` ne doit porter aucun privilège d'écriture : la révocation du 27.08 est générale. | | | |
| **34** | `anon` peut-il EXÉCUTER quelque chose ? | 0 ligne. La révocation du 27.08 retire l'exécution à `anon` sur tout le schéma public. Une ligne = une fonction rouverte à l'anonyme. | | | |
| **35** | empreinte des POLICIES (nom, geste, rôles, clauses) | la MÊME empreinte des deux côtés. Elle attrape ce que les sondes nominatives ne voient pas : une clause `using` réécrite sous un nom de policy inch… | | | |
| **36** | empreinte du SCHÉMA (table, colonne, type, nullable) | la MÊME empreinte des deux côtés. Un type de colonne élargi d'un seul côté ne manque à aucune liste nominative : seule l'empreinte le dit. | | | |
| **37** | empreinte des CORPS DE FONCTION | la MÊME empreinte des deux côtés. C'est l'empreinte de corps dont parle la coordination ; une RPC reposée avec un corps d'hier la fait bouger sans … | | | |

## Ce que le relevé doit conclure, en trois lignes

* **Les deux mondes sont-ils le même schéma ?** — sondes 32, 35, 36 et 37 : quatre
  empreintes identiques des deux côtés, et la réponse est oui sans lire une liste.
  Une seule qui diffère, et la sonde nominative voisine dit où (33, 12, 16, 21).
* **La tête du 24.10 est-elle réellement posée en production ?** — sondes 21 à 24.
* **Le train 11 est-il encore dehors ?** — sondes 25 à 29 : elles doivent toutes
  répondre *absent* aujourd’hui, et c’est leur présence qui serait l’écart. La
  sonde 31 est l’exception inverse : son asymétrie prod/jumeau est **voulue**.
