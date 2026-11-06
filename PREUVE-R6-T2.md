# PREUVE-R6-T2 — relecture adverse du lot okt, corrections A–F (06.11.2026)

**Objet** : `origin/coord/okt-umschluesseln`, plage `c680c7fa8..9d71d4b25` (e50327803, 964aa767d, 9d71d4b25, au-dessus de bb4286b75).
**Patch-id --stable** : `git diff c680c7fa8..9d71d4b25 | git patch-id --stable` donne `b0248d0661b1e37eeaa9aba11a7dbbe8229e8679`. L'annonce était `b0248d0661b1…` : **✔ conforme**.
**Lu d'abord** : PREUVE-R6.md (f77f898da), avec ses majeurs M-1 et M-2 et ses mineurs m-1 à m-9.

Tout a été jugé en local : PGlite avec toutes les migrations, des sondes `node --import` qui bloquent réseau et sous-processus, et des mutants. Il n'y a eu aucune connexion à la prod ni au staging et aucun `--anwenden` contre une base réelle. Aucun `.env` n'a été lu : le worktree jetable n'a que `.env.example`. Les bancs ont tourné avec `SUPABASE_ACCESS_TOKEN` retiré.

## VERDICT : **REJETÉ** (tête 9d71d4b25), 1 Majeur

Les deux majeurs du tour précédent sont **levés** :
- **M-1 (trace non bornée, puis échec silencieux)** : le ref est borné, la trace est éprouvée à blanc avant la photo, et un échec de la trace donne un secours, puis la relecture, le rapport et rc 1.
- **M-2 (garde)** : les 10 formes sont vues, ainsi que kaskade, verlauf-zuruecksetzen et production-factory-reset.

Il reste **un nouveau Majeur** : un autre chemin de woche-ersetzen, ouvert, écrit **sans aucune trace**.

---

## MAJEUR

**MAJ-1 — `scripts/dispo/woche-ersetzen.mjs:560` et `:569-573` : après la photo, un compare-and-swap qui échoue sort en rc 1 AVANT les traces. Il ne reste alors aucune trace dans event_log, aucun fichier de secours et aucun rapport.**

*Sonde W5* (PGlite, en autocommit comme la Management API) : l'app écrit `state:ist` (version +1) entre la vérification des versions (l.489-492) et le CAS du magasin recalé.
- Résultat : **rc 1**, « ÉCHEC sur state:ist : COLLISION… La semaine EST écrite ».
- Ce qui est **écrit** :
  - app:stammdaten, avec **4 fiches créées** (« Frau von Juri », « Ringo Fischer », « Tchapda Romeo », « Kai Neuling ») ;
  - `plan:week:12.10-18.10.26` remplacée ;
  - `backup:okt-umschluesseln:…` recalée.
- Ce qui **manque** :
  - traces `mitarbeiter_angelegt` / `plan_woche_ersetzt` / `plan_positionen_umgeschluesselt` : **+0** dans event_log ;
  - **VERLAUF-SECOURS : absent** ;
  - **rapport WORTLAUT-527-ERSETZT : absent**.

Le même trou existe à la l.560 : le CAS de la semaine échoue alors que les fiches sont déjà créées (l.555), et `mitarbeiter_angelegt` n'est jamais posée.

C'est la classe de M-1 (« une écriture sans aucune trace », celle de R6), sur un outil **ouvert** (`ANWENDEN_FREIGEGEBEN = true`, l.111). Le scénario est réaliste : les clés recalées (`state:ist`, `chat:konv:*`) sont écrites par l'app pendant les secondes du geste. Si l'opérateur relance au lieu de jouer le retour, les fiches existent déjà, `neueFiches` est vide et les `mitarbeiter_angelegt` sont **perdues pour de bon**.

Le chemin existe depuis c680c7fa8 et le tour précédent ne l'avait pas relevé. Mais la correction A promet « trace manquante après les écritures → secours, relecture, rapport, rc 1 », et ce chemin y échappe. Aucun banc ne le couvre.

**Correctif attendu** : tout `process.exit(1)` placé après la photo (l.557, 560, 572) passe d'abord par la même fin que `spurFehler`. Il faut :
- poser les traces de ce qui EST écrit (au minimum `mitarbeiter_angelegt` pour les fiches créées et `plan_woche_ersetzt` si la semaine l'est), sinon le fichier de secours ;
- écrire le rapport ;
- sortir en rc 1 ;
- ajouter un banc « CAS en collision sur un magasin recalé ».

---

## Ce qui tient (vérifié)

### A. woche-ersetzen
- **Essai à blanc vraiment sans effet** :
  - Sonde W1 : `verlaufProbe` en **autocommit** (porte directe, sans savepoint). event_log 2147 → 2147, event_idempotenz identique, app_state identique (clé, version, md5 de chaque valeur). Rend `{ok:true}`.
  - Le bloc `do … raise exception` annule l'insert, l'idempotence et le miroir KV (les déclencheurs sont dans la même transaction). Seule une valeur de séquence peut être consommée, ce qui est sans effet.
  - Mutant A2 (sans l'exception, l'essai commite) : **tué** (25 rouges).
- **Refus nommé** : sonde W1b, akteur désactivé → `{ok:false, aktion:"mitarbeiter_angelegt", fehler:"verlauf_anhaengen : compte inconnu ou désactivé"}`. Mutants A1 et A3 tués.
- **Passe à blanc, puis échoue pour de vrai** :
  - Les entrées éprouvées sont **les mêmes objets** (mêmes id et mêmes longueurs) que les entrées écrites. La longueur ne peut donc pas changer entre les deux.
  - Le seul cas réel est un akteur désactivé entre-temps. Sonde W2 : désactivation juste après la photo. Résultat : « ÉCHEC : la trace … manque », le secours est écrit dans `JOSAN_SICHERUNG_DIR` (**hors dépôt**), la trace y est complète (6), puis viennent « Fait. Rapport : … » et **rc 1**. Les tables ne sont pas écrites (ATTENTION, le KV l'est), comme avant.
- **Ref borné** : `{tags, familien: 23, hash}` fait 62 à 75 signes. Mutant A4 (liste dans ref) : tué.
- **Hash 12** : `sha256(sorted.join("\n")).slice(0,12)`. Sonde W3 : le même hash (`0af300d82fdf`) quel que soit l'ordre d'entrée, et il se recalcule depuis `details.schluessel`. Il est stable et reproductible.
- **akteur** :
  - `--akteur` est obligatoire et vérifié (existe, `aktiv === true`, pas `@josan-test.invalid`) avant la photo. Mutant A8 : tué.
  - Plus de « premier master » nulle part (plan-tabellen, woche-leeren, plan-divergenz, --pruefen). Mutant C1 : tué.
- **Mutant M8** du tour précédent (trace manquante devenue rc 0) : **tué**.

### B. woche-leeren
- Les deux traces (`woche_geleert`, `woche_geleert_tabellen_nicht`) sont éprouvées avant la photo.
- Si les tables échouent, seule `woche_geleert_tabellen_nicht` est posée, avec rc 1.
- Mutants B1 et B2 : tués.

### D. R6
- **Idempotence** (sonde R1, PGlite, `--anwenden`) :
  - passage 1 : 4 recopiées, rc 0, event_log +4 ;
  - passage 2 : plan à 0, « Rien à recopier », rc 0, event_log **+0**.
- **600 Kio** : l'entrée est mise de côté et nommée (« appel de plus de 512 Kio »). Mutant D1 : tué.
- **Non-objets** (`"chaîne"`, `42`, `null`) : « 3 entrée(s) qui ne sont pas des objets ». Mutant D2 : tué.
- **--erwartet** : `4.0`, `0x4`, ` 4`, `4e0` et `+4` sont refusés (« n'est pas un entier »). Mutant D4 : tué.
- **nurLesend** : `select public.verlauf_anhaengen(…)`, sa forme `with … select` et `select * from public.verlauf_anhaengen(…)` sont classés comme **écriture**. Mutant D5 : tué.

### E. La garde
- **Liste** :
  - 11 fermés, dont kaskade-von-hand-schliessen, verlauf-zuruecksetzen et production-factory-reset ;
  - 1 NUR_STAGING (staging-sol) ;
  - les lecteurs listés avec leur raison ;
  - la liste est exacte dans les deux sens (banc vert).
- **Les 10 formes de la relecture précédente**, déposées comme vrais fichiers sous `scripts/zz-sonde-r6b/` : **10/10 attrapées**. Ce sont l'alias, `'state:'+'eventlog'`, le gabarit, l'appel sur deux lignes, la parenthèse imbriquée, `eventlogAnhaengen as anh`, `schluesselSchreiben`, le SQL à clé interpolée, le SQL sur deux lignes, et la constante dans un autre fichier (attrapée par le fichier qui la définit).
- **Faux positif** : un `public.event_log` sans rapport n'est **pas** pris. La règle est `/eventlog/i`, et le tiret bas la sépare.
- **Mutant Mb4** du tour précédent (`const LOG = "state:eventlog"; cas(welt, LOG, …)` sous scripts/dispo) : **tué**. Mutants E1 et E2 (une fermeture retirée) : tués.
- **Audit des lecteurs** : aucun des lecteurs listés n'écrit state:eventlog dans une base réelle. Les écritures relevées ont lieu en PGlite (db-test, w4/archiv-suche-bank, r33/boot-bank, sur d'autres clés) ou dans un bac à sable mémoire.

### F. Refus et lancement
- Le refus dit « Aucune connexion, rien n'est écrit ».
- La garde lance avec `env: {PATH, HOME}` et `--import netz-sperre` (net, tls, http(s), fetch et child_process bloqués). Mutant F1 (refus sans arrêt) : tué (8 rouges).

### staging-sol
Sonde `--import` qui bloque réseau et sous-processus et journalise `readFileSync`, `env -i` :

| arguments | résultat |
|---|---|
| `--welt=prod`, `--welt=production`, `--welt=` | REFUS, rc 2 |
| `--welt prod`, `--welt staging` (forme espacée) | REFUS, rc 2 |
| `--welt=staging --welt=prod` et l'ordre inverse | REFUS, rc 2 |
| `--welt=Staging` | REFUS, rc 2 |
| `--WELT=prod` | « drapeau inconnu », rc 2 |

- Dans tous ces cas : **0 lecture de fichier, 0 connexion**. Le refus part avant `.env`, et l'import statique de reset-september n'a aucun effet au chargement.
- **Variable d'environnement** : le module n'en lit aucune pour choisir la cible. Les refs viennent de `.env`, et l'écrivain refuse la ref prod (`REF_PROD`, l.114). Pas de contournement possible par l'environnement.
- Mutants E3 (premier argument seul) et E4 (seul prod refusé) : tués.

### production-factory-reset
- Aucun code de haut de module ne lit ou ne se connecte : seulement des constantes et des fonctions pures.
- `historischGesperrt` est appelé en tête du bloc if-main, avant `main()`. Sonde : rc 2, refus nommé, **0 lecture, 0 connexion**. Les exports (pures) restent importables.

### Verrous

| verrou | c680c7fa8^ | bb4286b75 | 9d71d4b25 |
|---|---|---|---|
| `REPARATUR_FREIGEGEBEN` (`_rahmen.mjs:23`) | false | false | **false** |
| `LEEREN_FREIGEGEBEN` (`woche-leeren.mjs:55`) | false | false | **false** |
| `ANWENDEN_FREIGEGEBEN` (`woche-ersetzen.mjs:111`) | true | true | **true** (inchangé) |

---

## MINEURS
- **m-1** `r6-verlauf-nachtragen.mjs:40` : `zu_gross` mesure l'entrée telle qu'elle est stockée, alors que `verlaufAnhaengen` envoie `{demo:false, …e}` (`_rahmen.mjs:212`, +15 octets).
  - Sonde R2 : une entrée de 524 285 octets dans le stockage pèse 524 300 octets à l'envoi. Elle n'est **pas** mise de côté.
  - `--anwenden` sort en rc 1 « appel trop lourd », avec « Recopiées : 0/2 ». L'entrée suivante, plus récente, n'est jamais recopiée, et chaque rejeu bute au même endroit.
  - La fenêtre ne fait que 15 octets, mais le blocage est déterministe. Correctif : mesurer `jsonb_build_array('{"demo":false}'::jsonb || x)`.
- **m-2** `r6-verlauf-nachtragen.mjs:48-61` (`anders`) : `(l.payload -> 'details') is distinct from (x -> 'details')` ne traite pas `details: null`. La porte supprime le null du payload ; elle compare avec `coalesce(…,'null')`.
  - Sonde R4 : une entrée **identique** à sa ligne event_log, posée par la porte elle-même, est annoncée « déjà présente, contenu différent : contenu ».
  - L'effet reste informatif (aucune écriture), mais le résumé « des milliers » en prod peut être gonflé par ce faux écart.
- **m-3** La garde par le texte (`eventlog-direkt-garde.test.js:106`) ne voit pas :
  - une clé fendue (`'state:event' + 'log'`, `` `state:event${L}` ``). Mutant Mb4b : **survit** ;
  - l'**importeur** d'une constante définie dans un fichier listé comme lecteur. Seul le fichier qui définit la constante doit être classé.

  Le faux positif sur une sous-chaîne (`preventlogging`) est cosmétique.
- **m-4** `staging-sol.mjs:59,275` : `STAGING_REFUS` est exporté, mais le module lance `main()` à l'import, sans if-main.
  - Un import depuis un outil sans argument lancerait l'inventaire, qui **lit la production**.
  - Avec d'autres drapeaux, l'import tue l'importeur (exit 2).
  - Aucun importeur aujourd'hui.
  - Cosmétique : `--welt prod` (forme espacée) nomme « --welt= » dans le refus.
- **m-5** Le fichier de secours (`woche-ersetzen.mjs:584-587`) :
  - (a) Il contient les **noms** des fiches créées (`mitarbeiter_angelegt.nachher`) et les **imprime en entier sur stderr** (W2 : « Kai Neuling »). C'est la même classe de données que le rapport WORTLAUT-527, mais elle va en plus au terminal et aux journaux.
  - (b) Son nom `VERLAUF-SECOURS-*` n'est pas reconnu par `PROD_SICHERUNG` (`sicherungAblage.mjs:53`), donc la garde `istProdSicherung` ne le voit pas. `.gitignore:140` couvre `*-prod-<ISO>Z.json`, mais **pas le staging**. Le mutant A7 (secours écrit dans le cwd) a laissé `VERLAUF-SECOURS-staging-….json` dans le worktree, en `??` (non ignoré), et il **survit** au banc : aucun banc n'affirme « hors dépôt ».
  - (c) Sans `JOSAN_SICHERUNG_DIR` et lancé depuis un sous-dossier, `sicherungZiel` rend un chemin **dans** le dépôt (W4 : `scripts/josan-sicherungen/…`). Le défaut est préexistant et touche toutes les sauvegardes.
  - (d) Le remède imprimé (« à reposer par r6 … une fois copiée dans le journal ») demande d'écrire state:eventlog à la main, c'est-à-dire exactement ce que la garde ferme. Aucun outil ne repose depuis ce fichier.
- **m-6** `woche-leeren.mjs:316` : une trace qui échoue après le vidage sort en `halt(1)` sans fichier de secours. L'outil est verrouillé (`LEEREN_FREIGEGEBEN=false`).
- **m-7** Trous de banc (mutants survivants, code juste d'après mes sondes) :
  - A5 : hash calculé sur l'ordre non trié ;
  - A7 : secours dans le dépôt ;
  - A9 : photo posée avant l'essai de la trace ;
  - B3 : seule `spurOk` éprouvée.

  Les assertions « rien n'est écrit » des tests A d'okt-pruefen (`okt-pruefen-pglite.test.js:163,172`) comparent l'état **après** le `rollback` de `mitAenderung`. Elles sont donc **tautologiques**.
- **m-8** `nurLesend` (`_rahmen.mjs:44`) prend `select public."verlauf_anhaengen"(…)` (identifiant entre guillemets) pour une lecture. Les outils n'émettent pas cette forme.

---

## Bancs

| banc | 9d71d4b25 | bb4286b75 (code) + tests de 9d71d4b25 |
|---|---|---|
| eventlog-direkt-garde | **14/14** | 14 rouges |
| okt-pruefen-pglite | **16/16 + 1 skip** (verrou ouvert) | 4 rouges |
| okt-staging-reihenfolge-pglite | **8/8** | 8/8 |
| r34-werkzeug-kv-gleich-tabellen-pglite | **2/2** | 1 rouge |
| reparatur-r6-verlauf-pglite | **12/12** | 4 rouges |
| woche-leeren-pglite | **28/28** | 3 rouges |
| **total** | **80 verts + 1 skip / 81** | **26 rouges** |

Le banc a été rejoué vert (80 + 1 skip) après les mutants.
- **ESLint** sur les 19 fichiers touchés : **0** erreur (rc 0).
- **Portes au code nu** :
  - `node scripts/v10/lauf4/liens.mjs --plan --controle` → **rc 0** (7487 gestes, « Rien à relancer ») ;
  - `node scripts/v10/lauf4/refus-motif-leer.mjs` → **rc 0** (0 violation sur 7487).

## Mutants : 21 tués / 26

| # | mutant | résultat |
|---|---|---|
| M8 | (R6) woche-ersetzen : trace manquante → rc 0 | tué |
| A1 | refus de l'essai à blanc de la trace retiré | tué |
| A2 | essai à blanc sans exception (commite) | tué (25) |
| A3 | toute erreur prise pour l'annulation | tué |
| A4 | ref non borné | tué |
| A5 | hash sur l'ordre non trié | **survit** |
| A6 | rc 1 avant relecture et rapport | tué |
| A7 | secours dans le dépôt (cwd) | **survit** |
| A8 | akteurPruefen sauté | tué |
| A9 | photo avant l'essai de la trace | **survit** |
| B1 | woche_geleert malgré les tables en échec | tué |
| B2 | woche-leeren : essai de la trace retiré | tué |
| B3 | woche-leeren : seule spurOk éprouvée | **survit** |
| C1 | plan-tabellen : retour au premier master | tué |
| D1 | R6 : zu_gross ignoré | tué |
| D2 | R6 : non-objets tus | tué |
| D3 | R6 : « contenu différent » tu | tué |
| D4 | R6 : --erwartet laxiste | tué |
| D5 | nurLesend sans « anhaengen » | tué |
| E1 | kaskade rouvert | tué |
| E2 | production-factory-reset rouvert | tué |
| E3 | staging-sol : premier --welt seul | tué |
| E4 | staging-sol : prod seule refusée | tué |
| F1 | refus historique sans arrêt | tué (8) |
| Mb4 | (R6) nouvel écrivain alias + cas() | **tué** |
| Mb4b | nouvel écrivain, clé fendue | **survit** |

## Méthode, reproductible
- **Worktree** : détaché et jetable (`scratchpad/rv-r6b`), `node_modules` par lien symbolique, sans `.env`, Vitest 4.1.11. Supprimé à la fin.
- **Rouges** : `git checkout bb4286b75 -- scripts src/lib` avec les tests de 9d71d4b25, puis restauration.
- **Sondes woche-ersetzen** : en-tête et monde d'okt-pruefen, sortie dans un fichier.
  - W1 / W1b : verlaufProbe, autocommit et akteur désactivé ;
  - W2 : désactivation après la photo ;
  - W3 : hash ;
  - W4 : sicherungZiel depuis un sous-dossier ;
  - W5 : CAS concurrent sur state:ist.
- **Sondes R6** : en-tête de reparatur-r6.
  - R1 : idempotence ;
  - R2 : 600 Kio et frontière 524 285 / 524 300 ;
  - R3 : non-objets ;
  - R4 : details null ;
  - R5 : --erwartet ;
  - R6 : nurLesend.
- **Garde** : vrais fichiers déposés sous `scripts/zz-sonde-r6b/`, puis retirés.
- **staging-sol / factory-reset** : `env -i` et `node --import spion.mjs`, sans `--anwenden`.
- **Mutants** : une substitution vérifiée (motif présent une seule fois), le banc concerné, puis `git checkout --` du fichier.
