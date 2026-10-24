# TRAIN 5 — MANIFESTE DES MIGRATIONS, ET L'ORDRE DE POSE

**Écrit par la coordination des migrations du train 5, le 23.10.2026 au soir.**
Branche de travail : `claude/coord-migrations-train5-d793a8`. Tête du train mesurée :
`origin/train5-compo` = **`36a956c71`**. Tête en ligne aux deux mondes au moment de
cette mesure : **`3eaf3c4c9`** (hotfix Lohn).

> **Rien n'est posé par ce document, et aucune migration n'a été appliquée pour
> l'écrire.** Toutes les mesures de base sont des `select`. La lecture SQL de la
> PRODUCTION a été refusée par le garde « Production Reads » : ce qui n'a donc pas pu
> être mesuré est nommé au §7, avec la requête exacte qui le trancherait. Un chiffre
> relayé n'est pas un chiffre publié : tout ce qui m'a été transmis a été re-mesuré, et
> **deux des chiffres relayés se sont révélés faux** (§1.4 et §7.3).

---

## ÉTAT FINAL DE CHAQUE VERDICT — à lire D'ABORD

> **Pourquoi cette section existe.** Ce document a été écrit en vingt-quatre commits sur une
> nuit, au fil des mesures, et **plusieurs de ses verdicts ont été corrigés deux ou trois fois**.
> Un lecteur qui tombe sur un paragraphe du milieu peut donc lire un chiffre que j'ai retiré
> depuis. C'est exactement le défaut que j'ai reproché à un fichier de preuve au §9.5 — *un
> verdict se périme, et un nom ne porte pas sa date de péremption*. **La règle s'applique à moi :
> voici l'état final, et la liste de ce qui est dépassé.**

### Ce qui est VRAI à la clôture

| question | verdict final | où |
|---|---|---|
| le train 5 ajoute-t-il une migration ? | **non, aucune** — et aucun des trains 6, 7, 8 non plus | §1.0, §9.7 |
| `20261016170000` | effet **posé**, ligne de registre absente : dette assumée, **rien à faire** | §1.1 |
| `20261018110000` (lnb → sakra, Massnahmen) | **POSÉE aux deux mondes le 24.10**, sur le mot de Wilfrid ; `{1, 1, 5}` vérifié | §2.1, §9.3 |
| `20261022000500` (migration B) | **toujours en attente** : après le client, de nuit, réversible, et seulement si §7.2 montre `app_state` encore publiée en prod | §1.3 |
| `20261022130000` | **posée des deux côtés. La divergence n'a jamais existé** (md5 identiques) | §1.4 |
| le contrôle avant pose | **C1** : toute empreinte de la tête EN LIGNE doit être dans la tête de pose. ⚠ **C0 était une LISTE** et serait passé sur une tête qui effaçait une fonction posée une heure plus tôt | **§0, C1** |
| têtes en ligne | trains **5, 6, 7 et 8 posés** ; tête `31b1c260d`, build **`index-_1PI6PM4.js`** (relu à la clôture) | §9.7 |
| les deux dettes « laissées au poseur » | **les deux inexistantes** : le `gate-sweep` se fermait par git, le `996` était juste dans chaque arbre | §5.1, §5.2 bis |
| le compte des pointeurs périmés | **question abandonnée, et elle était fausse** : l'outil les RÉSOUT et tolère délibérément une ligne déplacée | §5.2 octies |
| les 7 fichiers gelés | cause établie : un **`process.exit`** entre deux écritures. Réparation **côté CLI**, lot `t9` chez d2 | §5.2 sexies, §10.8 ② |
| A3 et A5 | **vertes au staging** ; **A5 ne se joue PAS en production**, tranché par Wilfrid après que le coût ait été nommé | §9.4 bis, §10.8 ① |
| le trou de motif `{was}` | **36 fiches** ; enrichir est bon pour le lecteur et **ne gagne AUCUNE rigueur** ; la fermeture est une campagne de la maison | §6.6 |
| la fonte du lot PDF | ✅ **POSÉE AUX DEUX MONDES**, tête **`060506593`**, build **`index-DzlWMLpF.js`** (relu par moi), C0 sur les six, suite à **zéro échec**, registres **148/148** | **§10.9** |
| les deux gestes d'écran du lot PDF | ⚠ toujours **non joués**, mais **ATTEIGNABLES** : l'exigence ① par l'écran **`lnb`** (LnManagementView l.1138), l'exigence ② par **Fuhrpark, Kraftstoff, Dokumentation ou Verwaltung**. Le §10.9 les cloturait à tort | **§10.10 ①** |
| `20261022130000`, la ligne de registre | ✅ **RIEN à corriger.** Écrite au staging contre mon §1.4, mais la ligne est vraie (l'outil a réellement rejoué) — et le « coût de la date » que j'avais nommé **n'existe pas** : la table n'a aucune colonne de date | §10.9 |

### Les dettes qui SURVIVENT à tout ce qui précède

1. **Les fiches `monat` pauvres** du générateur : la pauvreté se transmet par les modèles qu'on
   désigne. ⚠ `unterkunftRepository.freigeben` **n'en fait pas partie** (son motif est `null`).
   §6.5 ②, §6.6.
2. **Dix-huit citations d'appel périmées** dans les `was` de la famille `fahrgemeinschaft*`,
   écart de +5 à +80 croissant avec la ligne. **À ne pas recaler** — le libellé se retrouve
   toujours. §6.7.
3. **Le `process.exit` de `leser-anker.mjs`** : sept sorties structurellement inatteignables
   depuis la marche. §5.2 sexies.
4. **La migration B.** §1.3.

### ⛔ Les paragraphes DÉPASSÉS, et par quoi

| dépassé | remplacé par |
|---|---|
| §5.2 quinquies (« 297 », cinq tables) | **§5.2 sexies** (dix fichiers), puis **§5.2 octies** (la question était fausse) |
| §5.2 septies (« lu, non résolu, armé ») | **§5.2 octies** (lu, **résolu**, toléré) |
| §5.2 octies, la phrase « une quatrième forme » | **§5.2 nonies** (deux axes indépendants) |
| §6.5 ② (« trois fiches à enrichir ») | **§6.6** (36 fiches, et aucune rigueur gagnée) |
| §9.4 (« A5 attend le mot ») | **§10.8 ①** (tranché : pas de production) |
| §9.5 (« le train 7 est refusé ») | **§9.7** (trains 7 et 8 posés) |
| §10.7 (« A5 déléguée à la coordination ») | **§10.8 ①** (d2 s'est rectifiée elle-même) |
| mon « 33 fiches », mon « 2 167 ≈ 2 168 » | **§6.6** et **§5.2 septies** : les deux retirés, le second était un *faux acquittement* |

### La loi, en une ligne

**Désigner une chose autrement que par ce qu'elle EST produit un résultat plausible et faux** —
et un chiffre a besoin de son **arbre**, de son **ensemble de fichiers**, de son **unité** et de
son **périmètre** pour se comparer à quoi que ce soit. Neuf corrections en une nuit, dans les
deux sens, et pas une qui ait tenu sans une mesure rejouable.

---

## 0. LE CONTRÔLE QUI PASSE AVANT LE BUILD — et pourquoi il ne s'écrit PAS en ancêtre

La session de pose demande, à juste titre, qu'aucun train ne se pose s'il ferait reculer
la production. Elle propose de l'épingler ainsi :

    git merge-base --is-ancestor 3eaf3c4c9 <tête>   # doit rendre 0

**Ce contrôle est juste dans son intention et faux dans sa forme, et il rougirait ce soir
sur un arbre qui porte déjà tout le hotfix.** Mesuré :

| mesure | résultat |
|---|---|
| `git merge-base --is-ancestor 3eaf3c4c9 36a956c71` | **1 (NON)** |
| `git merge-base 3eaf3c4c9 36a956c71` | `bd56ec5ea` (train 4) |

Et pourtant, les cinq commits que la session de pose craint de perdre sont dans le train 5,
**rejoués à l'octet**. `git patch-id --stable` des deux côtés :

| le correctif | en ligne | dans le train 5 | patch-id |
|---|---|---|---|
| J-LOHN-BLOCK ① | `9b8d57db5` | `21e0d9274` | `021ea72961cb14bf…` **identique** |
| J-LOHN-BLOCK ② | `f79716649` | `138372ed2` | `37270f246f201eb7…` **identique** |
| J-LOHN-BLOCK ②bis | `3eaf3c4c9` | `7a2661788` | `d38f97233102917c…` **identique** |
| J-LOHN-BLOCK ③ | `6836a0a0c` | `5f0266b3c` | `b688d6b60b6a7faf…` **identique** |
| §9.3 refus muets | `35b75828f` | `f0624b714` | `4c3a695f4ecdef67…` **identique** |

Et au niveau des fichiers, `3eaf3c4c9` contre `36a956c71` : `src/components/OfflineLeiste.jsx`,
`src/lib/lohnsaetze.js` et `src/styles.js` sont **identiques au blob près** ; les quatre bancs
du hotfix (`sim5-j-lohn-block-1/2/3`, `sim5-t5-refus-muet-beim-nachsenden`) sont **identiques
au blob près** ; `src/lib/storage.js` ne diffère que d'un pointeur de ligne dans un
commentaire (`planung.js:436-441` → `:506-511`).

**Le seul commit de la lignée du hotfix qui ne soit pas rejoué est `373208e55`**, « sorties de
chaîne du rejeu » — et il n'emporte aucun comportement : son `src/diagnose/gate-sweep.json`
est **le même blob que celui de `bd56ec5ea`** (`95d32c9bc…`), c'est-à-dire que la régénération
n'a rien déplacé. Voir §5.1.

**Et c'est mesuré jusqu'au bout, parce que c'est le seul résidu de C0 et qu'il reparaît à chaque
train** (vérifié de nouveau au train 9) : `373208e55` touche **quatorze fichiers, TOUS sous
`docs/`, et pas une ligne de code** — onze artefacts LAUF-4, `WORTLAUT-ABDECKUNG.md`,
`ORAKEL-2026-11-30.json`, et `k3-datencenter-messung.json`. **Zéro fichier hors `docs/`.**

⭐ Et la boucle se ferme sur elle-même : `k3-datencenter-messung.json` est précisément le fichier
qui porte une mesure **Linux** et que le §10.9 interdit de commiter depuis une course Windows.
Le même artefact apparaît donc aux deux bouts — innocent dans le résidu de C0, dangereux s'il
est commis par une course. **C'est la différence entre un artefact qu'on TRANSPORTE et un
artefact qu'on RÉÉCRIT.**

### La garde, réécrite en CRITÈRE

Une garde qui épingle la FORME d'un correctif (un ancêtre, un compte, une signature) rougit
sur un arbre DEVENU PLUS SÛR. Celle-ci doit juger ce que la tête PORTE :

**Contrôle C0, à passer avant le build, sur la tête de pose `$T` :**

```bash
for p in 9b8d57db5 f79716649 3eaf3c4c9 6836a0a0c 35b75828f; do
  a=$(git show $p | git patch-id --stable | cut -d' ' -f1)
  trouve=non
  for q in $(git rev-list bd56ec5ea..$T); do
    [ "$(git show $q | git patch-id --stable | cut -d' ' -f1)" = "$a" ] && trouve=oui && break
  done
  echo "$p : $trouve"
done
```

**Les cinq doivent rendre `oui`.** Un `non` arrête la pose. Le `--is-ancestor` reste utile
comme RACCOURCI : s'il rend 0, C0 est acquis sans boucle. S'il rend 1, **il ne conclut rien**
et c'est C0 qui tranche.

**Contrôle C0 bis, qui ne dépend d'aucun sha** — le même critère dit par l'écran, et le seul
qui vaille après une fusion : sur la tête de pose, les quatre bancs du hotfix passent.

```bash
npx vitest run src/__tests__/sim5-j-lohn-block-1-schirm-nur-lesen.test.js src/components/__tests__/sim5-j-lohn-block-2-band-verwerfen.test.js src/lib/__tests__/sim5-j-lohn-block-3-porte-ohne-lohnrecht.test.js src/lib/__tests__/sim5-t5-refus-muet-beim-nachsenden.test.js
```

**Verdict du §0 : le train 5 (`36a956c71`) satisfait C0. Il ne retire rien du hotfix Lohn.**
Le train 6 ne le satisfait pas — §6.

### ⚠⚠ C0 EST UNE LISTE. VOICI C1, QUI EST LE CRITÈRE — et C0 en devient un cas particulier

**Le 24.10 à 13 h 22, C0 serait passé sur une tête qui aurait effacé une fonction posée une
heure plus tôt.** La fenêtre KW44 a posé `f57c34cf9` en production ; le train 9 (`a4cb6d07a`)
diverge de la même base et **ne la contient pas**. Mesuré :

| | |
|---|---|
| `planSenden.js`, `PlanSendenKnopf.jsx` | **présents** à `f57c34cf9`, **ABSENTS** de `a4cb6d07a` |
| `merge-base(f57c34cf9, a4cb6d07a)` | `060506593` — **les deux divergent, aucune ne contient l'autre** |
| empreintes servies par la production depuis `060506593` | **1** |
| ... absentes de `a4cb6d07a` | **1** |

→ **Poser le train 9 n'aurait pas « défait » le hotfix : il l'aurait EFFACÉ.** Le bouton
« Plan an alle senden » aurait disparu du bundle.

**Et mon C0 ne l'aurait pas vu.** C0 épingle **cinq empreintes nommées** — le hotfix Lohn, plus
`d666dc35c`. Le hotfix KW44 **n'existait pas quand j'ai écrit C0**. C'est donc une LISTE, et
j'ai passé deux jours à écrire qu'une liste n'est pas un critère. **La mienne vieillissait
pendant que je le disais.**

#### C1 — LE CRITÈRE, qui ne demande aucun entretien

> **Toute empreinte atteignable depuis la tête QUE LA PRODUCTION SERT doit être présente dans
> la tête de pose.**

```bash
BASE=$(git merge-base "$EN_LIGNE" "$TETE")
git log -p --format="commit %H" "$BASE".."$EN_LIGNE" | git patch-id --stable \
  | cut -d' ' -f1 | sort -u > /tmp/prod.txt
git log -p --format="commit %H" "$BASE".."$TETE"     | git patch-id --stable \
  | cut -d' ' -f1 | sort -u > /tmp/tete.txt
comm -23 /tmp/prod.txt /tmp/tete.txt        # doit être VIDE
```

**Ce que C1 apporte, et que C0 ne pouvait pas :**

- il couvre **ce qui n'existe pas encore** — toute pose faite par une autre fenêtre entre deux
  mesures, sans que personne ait à mettre une liste à jour ;
- il **subsume C0** : les cinq empreintes du hotfix Lohn sont atteignables depuis la tête en
  ligne, donc elles sont vérifiées d'office ;
- et il dit la vraie règle du §6.1 — *une tête de pose se mesure contre CE QUI EST EN LIGNE* —
  au lieu de l'approximer par une liste de ce qu'on craignait de perdre **le jour où on l'a
  écrite**.

**C0 reste utile comme contrôle NOMMÉ** : quand C1 rougit, il dit *combien* d'empreintes
manquent, pas lesquelles comptent pour Wilfrid. Les cinq du hotfix Lohn méritent d'être nommées
parce que leur perte est un retour de défaut connu. **Jouer les deux : C1 pour la complétude,
C0 pour le sens.**

⭐ **Et la formulation qui vaut d'être retenue, de la session de pose :** *avant toute pose,
vérifier que la tête CONTIENT ce que la production sert, pas seulement qu'elle en DESCEND.*
Descendre d'une base commune ne dit rien ; deux têtes peuvent descendre de la même base et
s'effacer l'une l'autre.

---

## 1. LES QUATRE MIGRATIONS ABSENTES DU REGISTRE — chacune mesurée par son EFFET

### 1.0 Ce que le train 5 ajoute : RIEN

    git diff --name-only 3eaf3c4c9 origin/train5-compo -- supabase/migrations   → VIDE
    git diff --name-only bd56ec5ea  origin/train5-compo -- supabase/migrations   → VIDE

**Le train 5 n'ajoute, ne modifie et ne retire AUCUNE migration.** Les quatre absences
ci-dessous sont antérieures à lui : elles ne sont pas les siennes, et elles ne bloquent pas
sa pose.

Le dépôt à `36a956c71` porte **149** migrations. Mesuré ce soir :

| monde | au registre | absentes du registre | au registre et inconnues du dépôt |
|---|---|---|---|
| staging `sbiwnyrmfroabvnbjslj` | **145** | 4 | **0** |
| production `uvtruhrykxkvjutbzkup` | **146** | 3 | **0** |

### 1.0 bis LE REGISTRE EST UNE LISTE, PAS UN EFFET

La garde de la maison le dit elle-même, et c'est sa propre phrase qui sépare les deux cas
(`docs/AUTOPILOT/V10/MIGRATIONS-WACHE-LETZTER-LAUF.json`, `gruende`) :

> « N migration(s) absente(s) du registre **dont l'effet ne se lit pas** (ni fonction, ni
> table, ni RLS) : … »

> « **DETTE DE REGISTRE (pas un manque)** : N migration(s) POSÉE(S) HORS REGISTRE, **leurs
> objets répondent en base** : … »

Et la cause de la dette est connue, datée et **assumée** —
`scripts/v10/balayage/migration-anwenden.mjs`, en-tête du 01.10 :

> « CE QU'IL N'INSCRIT PAS, ET C'EST UNE DÉCISION PRISE (décision 7 du 01.10). Les
> trente-six et les dix d'hier ne sont PAS rattrapées à la main. Une ligne de ce registre se
> lit « la chaîne officielle a posé ceci » : l'écrire après coup effacerait la seule chose
> qui distingue encore une migration posée par la chaîne d'une migration posée à la main, et
> **fabriquerait une histoire pour faire taire un contrôle**. »

**Conséquence de doctrine : une ligne de registre absente ne se rattrape JAMAIS à la main, et
une migration dont l'effet est en place ne se « repose » pas pour faire taire un compte.**
C'est pourquoi les quatre ont été jugées sur leur EFFET, une requête par migration.

### 1.1 `20261016170000_bugs947_002_override_delete_mit_where.sql` — **POSÉE, hors registre**

Absente des deux registres. Mesure de l'effet au staging, sur le corps de la fonction :

```sql
select (prosrc like '%where bereich is not null%') as where_nomme,
       (prosrc like '%where not exists%')          as perimees_seules
  from pg_proc p join pg_namespace n on n.oid = p.pronamespace
 where n.nspname = 'public' and proname = 'app_state_override_uebernehmen';
```

→ `{"where_nomme": true, "perimees_seules": true}`

**Les deux marques du correctif sont dans le corps vivant de la fonction.** L'effet est posé.
C'est cohérent avec son propre en-tête, qui dit d'où vient l'absence de ligne : l'URGENCE du
16.10 a été réparée par SQL direct (« Dernière écriture acceptée : 14:46:39 UTC (elle venait
de SQL direct, où safeupdate ne se charge pas) »).

- **Posable ?** Il n'y a rien à poser : l'effet est là.
- **Dans quel monde ?** Staging : prouvé. Production : §7.1.
- **À quelle condition ?** Aucune. **Ne pas la rejouer pour corriger le registre** (décision 7).
- **La phrase qui la défait :** la requête ci-dessus rendant `where_nomme: false`. Alors, et
  alors seulement, elle se pose par
  `node scripts/v10/balayage/migration-anwenden.mjs <monde> supabase/migrations/20261016170000_bugs947_002_override_delete_mit_where.sql --anwenden`.

### 1.2 `20261018110000_train4_lnb_in_sakra_standard.sql` — **JAMAIS POSÉE. C'est un vrai manque. ET ELLE SE POSE : mot de Wilfrid, §2.1.**

Absente des deux registres. Mesure de l'effet au staging, les trois écritures du fichier :

| ce que le fichier insère | mesure au staging |
|---|---|
| `app_state_bereich_standard` += (`sakra`, `lnb`) | **0 ligne** |
| `app_state_schreibmatrix` += (`state:nichtkonformitaeten`, `nichtkonformitaet_massnahme`) | **0 ligne** |
| `app_state_bereich_standard` += `nichtkonformitaet_massnahme` × 5 rôles | **0 ligne** |

**C'est la SEULE des quatre dont l'effet ne se lit pas.** Et le fichier dit lui-même ce que
son absence coûte :

> « sans cette ligne, **la porte REST refuse au LN-Management d'écrire le canal que l'écran
> lui donne**, et le banc l15 (josan-v2-001, clause 6 « le semis ne peut pas dériver du
> code ») le compte comme une dérive. »

⚠ **La seconde moitié de cette phrase ne tient pas, et c'est mesuré au §3.4 :** le banc `l15`
joue les migrations dans PGlite et ne touche aucune base. Il ne compte comme une dérive que si
la ligne manque **au fichier**. Elle y est. Elle manque **au monde**, et ce banc-là ne le voit
pas — il est vert dans une suite de 37 831 verts pendant que les deux mondes sont en défaut.

Le code la porte depuis `cb176afcb` (`roles.js`, `SCHREIB_BEREICHE.sakra.standard`), et
l'écran tient le segment (`LnManagementView.jsx`, ancre `lnb-sakra-kanal`). **Le train 4 a été
posé cet après-midi sans elle : l'écran propose donc aujourd'hui un geste que le serveur
refuse.**

- **Posable ? OUI — elle était refusée, elle ne l'est plus : MOT DE WILFRID DU 23.10 AU SOIR
  (§2.1). Les DEUX droits sont accordés.**
- **Dans quel monde, dans quel ordre ?** Les deux, **staging d'abord, mesuré, puis production**.
  Aucune dépendance d'ordre : trois `insert … on conflict do nothing`, rejouables, indépendants
  de tout. **Elle ne dépend pas du train 5 et le train 5 ne dépend pas d'elle** (§3.3).
- **À quelle condition ?** Plus aucune. **Et sa pose ne dépend PAS du §7.1** : les trois
  écritures sont `on conflict do nothing`, donc l'appliquer à une base qui porterait déjà les
  lignes est un no-op. La production peut la recevoir sans avoir été lue d'abord.
- **La phrase qui la défait :**
  `delete from public.app_state_bereich_standard where (bereich, drole) in (('sakra','lnb'),('nichtkonformitaet_massnahme','master'),('nichtkonformitaet_massnahme','chefin'),('nichtkonformitaet_massnahme','teamleiter'),('nichtkonformitaet_massnahme','qm'),('nichtkonformitaet_massnahme','einsatzleiter'));`
  puis
  `delete from public.app_state_schreibmatrix where (grundschluessel, bereich) = ('state:nichtkonformitaeten','nichtkonformitaet_massnahme');`

### 1.3 `20261022000500_cpu_2110_app_state_verlaesst_die_publikation.sql` — **effet POSÉ au staging, REFUSÉE pour la production**

Absente des deux registres. Mesure de l'effet au staging :

```sql
select tablename from pg_publication_tables
 where pubname = 'supabase_realtime' and schemaname = 'public' order by tablename;
```

→ **22 tables, `app_state_signal` PRÉSENTE, `app_state` ABSENTE.**

**C'est exactement l'état d'après la migration.** Et ses prérequis sont au registre du
staging : `20261021234500` et `20261021235000` y sont tous deux. La note du 22.10 03 h 27 la
disait « ⛔ NON posée » ; **un fait d'absence se périme** : entre cette note et ce soir,
`app_state` a quitté la publication du staging. Par quelle main, ma mesure ne le dit pas, et
je ne l'invente pas (§7.2).

Ce qui la refuse est écrit dans son propre en-tête, mot pour mot :

> « ⚠ **ELLE NE SE POSE QU'APRÈS LE DÉPLOIEMENT DU CLIENT.** Tant qu'un navigateur sert
> l'ancien build, c'est `app_state` qu'il écoute ; l'en sortir avant **tuerait son temps réel
> en silence** — il retomberait sur le filet des 20 s et des 2 min d'`App.jsx`, sans un mot à
> la console, et l'écran aurait l'air lent sans que rien ne dise pourquoi. »

Et l'ordre de Wilfrid la place en dernier (COORDINATION.md l.349-350, ses mots, 22.10 06 h 05,
sha `7879a7eff`) :

> « Oui : pose 20261021234500 puis 20261021235000 en production, puis enchaîne le worktree, la
> suite, le build, deploy:beide, la preuve des octets servis, **et enfin 20261022000500 aux
> deux mondes.** »

- **Posable ?** **Oui, mais APRÈS le déploiement du client, jamais avant.** Pré-approuvée par
  Wilfrid dans la phrase ci-dessus. Au staging, son application serait un **no-op mesuré** :
  son premier `do` ne retire `app_state` que `if exists`, et son assertion finale
  (`raise exception 'app_state est encore dans la publication'`) ne peut pas lever puisque
  `app_state` est déjà sortie. Elle n'y ajouterait que la ligne de registre — et par la
  décision 7, **ce n'est pas une raison de la jouer**.
- **Dans quel monde, dans quel ordre ?** **Production, en fast-follow immédiat après le
  déploiement du client et la preuve des octets.** Et seulement si §7.2 montre
  qu'`app_state` y est encore publiée.
- **À quelle condition ?** Les trois du dossier de re-pose
  (`docs/AUTOPILOT/CPU-2210/REPOSE-NUIT/MANIFESTE.md`) : **de nuit**, **en fast-follow
  immédiat**, **réversible, compteurs sous les yeux**. Et le correctif `cpu/signal-fanout`
  vert : c'est lui, pas elle, qui a saturé la production le 22.10 — un canal qui livre enfin
  réveille les défauts latents de ses abonnés.
- **La phrase qui la défait**, telle que son en-tête la donne :
  `alter publication supabase_realtime add table public.app_state;`

### 1.4 `20261022130000_cpu_2210_plan_woche_schreiben_schneller.sql` — **POSÉE DES DEUX CÔTÉS. LA DIVERGENCE N'EXISTE PAS.**

C'est ici qu'un chiffre relayé s'est révélé faux. Il m'a été transmis que « les schémas des
deux mondes DIVERGENT sur ce point ». **Mesuré : ils ne divergent pas.**

- **Production** : la migration **est au registre** (c'est la seule des 149 que la production
  porte et que le staging ne porte pas — d'où 146 contre 145).
- **Staging** : absente du registre, mais **son effet y est posé à l'octet**. Les trois choses
  que le fichier pose, mesurées une par une :

| ce que le fichier pose | mesure au staging |
|---|---|
| ① l'index `mitarbeiter_namens_schluessel_idx` | **présent** (1 ligne dans `pg_class`) |
| ② `plan_woche_lesen` en une requête | voir les empreintes ci-dessous |
| ③ `plan_woche_schreiben` à trois gestes près | voir les empreintes ci-dessous |

| fonction | md5 du corps dans `20261022130000` | md5 vivant au staging | verdict |
|---|---|---|---|
| `plan_woche_lesen` | `0d2d43f575780515615d6756a542cf0b` | `0d2d43f575780515615d6756a542cf0b` | **IDENTIQUE** |
| `plan_woche_schreiben` | `fd74c3d814eb0c552d708a948356a4af` | `fd74c3d814eb0c552d708a948356a4af` | **IDENTIQUE** |

Longueurs, pour écarter les définitions antérieures : vivant au staging **2 652** et **16 896**
caractères ; le fichier `20261022130000` donne **2 652** et **16 896** ; `K14`
(`20261011140000`) donnait 14 530 ; l'urgence du 14.10 (`20261014170000`) donnait 2 296 ;
`W532` (`20261010100000`) donnait 2 155 et 14 543.

**Et le second chiffre relayé qui est faux : « ce fichier porte des `revoke execute` /
`grant execute`, c'est-à-dire exactement la classe que la condition de pose du train 3
interdit ».** Il porte bien ces quatre lignes (l.136, 137, 476, 477), mais **ce sont des
reprises À L'IDENTIQUE** :

| ligne de `20261022130000` | reprise de |
|---|---|
| `revoke execute on function public.plan_woche_lesen(text) from public, anon;` | `20261014170000` l.113 |
| `grant execute on function public.plan_woche_lesen(text) to authenticated, service_role;` | `20261014170000` l.114 |
| `revoke execute on function public.plan_woche_schreiben(text, jsonb, jsonb) from public, anon;` | `20261011140000` l.943 |
| `grant execute on function public.plan_woche_schreiben(text, jsonb, jsonb) to authenticated, service_role;` | `20261011140000` l.944 |

Or la condition du train 3 classe elle-même ce cas, dans son propre tableau §4, et elle le
classe **libre** :

> « `revoke execute … from public, anon, authenticated, service_role` (l.189) — **reprise À
> L'IDENTIQUE** de `20260925090000_push_kette_zustellung.sql` l.670 ; aucun droit ne change →
> **libre** (un REVOKE présent, inchangé) »

**Aucun droit ne change ici non plus. `20261022130000` est LIBRE au regard de la condition du
train 3.** Ce qu'elle porte et qui mérite d'être nommé est autre chose : **un index neuf**
(`create index if not exists`), que le train 3 n'avait pas dans son lot. Ce n'est pas une
violation de la condition, qui ne parle que des GRANT, des policies RLS et des droits de
profil ; c'est un fait à écrire.

- **Posable ?** Il n'y a rien à poser, dans aucun des deux mondes.
- **Verdict explicite sur la divergence, demandé :** **ni aligner le staging, ni retirer de la
  production. ON LAISSE, ET ON L'ÉCRIT — c'est ce paragraphe.** Les trois options proposées
  présupposaient une divergence de SCHÉMA ; la mesure dit que les deux mondes portent le même
  schéma et ne diffèrent que par une LIGNE DE REGISTRE au staging. La rattraper à la main est
  interdit par la décision 7 ; rejouer la migration au staging pour obtenir la ligne serait
  jouer un `create or replace` sans objet, donc poser pour faire taire un compte. **Retirer de
  la production serait un rollback d'un correctif de CPU mesuré, sans défaut à son passif :
  exclu.**
- **La phrase qui la défait**, si jamais `plan_woche_schreiben` devait revenir à K14 :
  rejouer `20261011140000_w532_k14_plan_montag_in_berlin.sql`, en sachant ce que son propre
  dossier dit du retour (la RPC frôlait déjà le mur, 7 463,5 ms pour un budget de 8 000 ms).
  **Et l'index se retire par** `drop index if exists public.mitarbeiter_namens_schluessel_idx;`

---

## 2. LES DEUX QUE WILFRID VISE

Wilfrid a dit « le train 5 est prêt », puis « il y a 2 migrations qui sont refusées ».
**Des quatre absences, deux et deux seulement étaient REFUSÉES par une règle écrite. Les deux
autres n'avaient rien à refuser : leur effet est déjà en place.**
**La A est LEVÉE depuis le soir du 23.10 — §2.1. La B reste en attente de sa fenêtre.**

| # | fichier | ce qui la refusait, cité |
|---|---|---|
| **A** | `20261018110000_train4_lnb_in_sakra_standard.sql` — **LEVÉE, §2.1** | **La condition de pose du train 3, §4** (`TRAIN-3/MANIFESTE-MIGRATIONS.md`) : « aucune migration ne touche un GRANT, une policy RLS, roles.js côté SQL ou **un droit de profil** ». Elle en touche deux : `lnb` gagne le domaine d'écriture `sakra`, et cinq profils (master, chefin, teamleiter, **qm**, einsatzleiter) gagnent le domaine neuf `nichtkonformitaet_massnahme`. C'est exactement la classe que le train 3 avait d'abord RETENUE pour sa n° 7 (« Elle donne un domaine d'écriture neuf à un profil : c'est la réserve de Wilfrid »), et qui n'est partie que sur son mot du 23.10 03 h 58. **Même procédure ici, même issue : §2.1.** |
| **B** | `20261022000500_cpu_2110_app_state_verlaesst_die_publikation.sql` | **Son propre en-tête** : « ⚠ ELLE NE SE POSE QU'APRÈS LE DÉPLOIEMENT DU CLIENT. […] l'en sortir avant tuerait son temps réel en silence ». Et **la décision de rollback du 22.10** : la pose CPU a été retirée sur l'ordre de Wilfrid, et sa re-pose est conditionnée — de nuit, en fast-follow, réversible. |

**C'est aussi le seul couple qui tient par les deux lectures possibles de « refusée » :**

- lecture « une règle écrite l'interdit aujourd'hui » → **A et B**, par les citations ci-dessus ;
- lecture « la garde la compterait rouge », c'est-à-dire « absente du registre **dont l'effet
  ne se lit pas** » → **A seule au staging**, prouvé ; la production n'a pas pu être lue (§7.1).
  Cette lecture ne peut donc **pas** rendre deux au staging, et ne rendrait deux en production
  que si `20261016170000` n'y était pas posée non plus.

**Ce que je n'ai pas tranché à sa place : A était à lui.** Ce n'était pas une question de
mesure, c'était un droit de profil, et la maison a une procédure pour exactement ce cas (la
n° 7 du train 3). La question lui a été posée. Elle a été tranchée.

### 2.1 MOT DE WILFRID, 23.10.2026 au soir — LES DEUX DROITS SONT ACCORDÉS

**Consigné tel qu'il s'est dit, sans l'arrondir.** Wilfrid a d'abord écrit, en réponse à la
question « poser à Wilfrid la question du droit de profil de 20261018110000 ? » :

> « va y »

Puis, à la question que je lui ai posée — et dont le texte est le mien, pas le sien, ce qui
est dit ici parce que le Wortlaut fait foi et qu'un Wortlaut se cite sans se fabriquer :

> « La migration 20261018110000 porte DEUX droits d'écriture côté serveur. Lesquels pose-t-on ?
> ① Les deux : le LN-Management écrit le canal Sakra (`lnb` → domaine `sakra`), ET
> l'Einsatzleiter écrit les Massnahmen sous le contrôle du QM (domaine
> `nichtkonformitaet_massnahme` : master, chefin, teamleiter, qm, einsatzleiter).
> ② Seulement `lnb` → `sakra`. ③ Seulement les Massnahmen. ④ Ni l'une ni l'autre. »

**il a répondu : « Les deux ».**

→ **`20261018110000_train4_lnb_in_sakra_standard.sql` SE POSE, ENTIÈRE, SANS COUPE.** Les trois
`insert` du fichier partent ensemble. Le fichier n'est pas à scinder.

Et ce mot ne crée rien de neuf : il met la matrice serveur d'accord avec **deux ordres qui
existaient déjà dans son Wortlaut**, cités par le fichier lui-même — 18.10 : « AJOUTE lnb au
domaine sakra (le canal Sakra est son métier écrit) » ; Q4 du 07.10 pour les Massnahmen, « sous
le contrôle du Qualitätsmanager », mot pour mot. **Le code et l'écran les portaient depuis le
train 4 ; c'est le serveur qui était en retard.**

Ce que le mot NE dit PAS, et qui reste donc tel quel : le QM **pointe**, il ne décide rien.
L'évaluation reste à `nichtkonformitaet`, la clôture à la direction (ordre du 07.10 Q4, et
même doctrine que le « Nachfassen » du train 3 : « le QM pointe, il ne décide rien »).

**B, en revanche, était déjà tranchée** (COORDINATION.md l.349-350, sha `7879a7eff`) : elle
part après le client. Rien à lui redemander, et rien ne change pour elle ce soir.

---

## 3. L'ORDRE DE POSE DU TRAIN 5 — la marche, pas à pas

> **⚑ CETTE MARCHE A ÉTÉ JOUÉE. Le train 5 est EN LIGNE depuis la nuit du 23 au 24.10, fondu
> avec le train 6. Ce qui suit reste écrit tel quel comme trace de ce qui a été demandé, et le
> §9 dit ce qui a réellement été posé, mesuré par moi.**

**Tête de pose.** Ni `f2f13d4dd` ni `36a956c71` tel quel. La preuve du train nomme
`f2f13d4dd` comme « la tête posée » ; `36a956c71` est la tête de branche. Mesuré, **ce qui les
sépare n'est que de la documentation** : `git diff --name-status f2f13d4dd 36a956c71` rend
**onze fichiers, tous sous `docs/`** (la preuve `TRAIN-5/suite-complete.txt` et dix artefacts
LAUF-4 réestampillés). **Aucun fichier de `src/`, aucun de `supabase/`, aucun de `scripts/`.**
Le code construit par `f2f13d4dd` et par `36a956c71` est donc le même. La preuve elle-même le
dit mieux encore : les quatre shards ont tourné sur `dfc4fbd1d`, « c'est-à-dire `f2f13d4dd`
plus les sorties d'outils réestampillées ».

**La tête de pose est donc `36a956c71` FUSIONNÉE avec `3eaf3c4c9`**, et cette fusion n'est pas
une formalité : §3.1.

### 3.1 La fusion — treize fichiers en conflit, tous FABRIQUÉS, et UN seul qui compte

Mesuré en lecture seule, sans toucher aucun arbre
(`git merge-tree --write-tree --name-only origin/train5-compo 3eaf3c4c9`, rc=1) :

**Onze artefacts LAUF-4 + un `.md` d'artefacts :** `ANCRES-PAR-VUE-LAUF-4.json`,
`ANKER-APP-A-POSER.md`, `ANKER-LECTEUR-K7-TABLE.json`, `ANKER-LECTEUR-KONTROLLE-TABLE.json`,
`ANKER-LECTEUR-V3-TABLE.json`, `JOUBAR-TABELLE.json`, `LESEPLAN-P5.json`, `LIENS-LAUF-4.json`,
`LIENS-PLAN.json`, `PORTES-TABLES-LAUF-4.json`, `PROFIL-TAGE.json`.
→ **fichiers fabriqués : ils appartiennent à leur générateur.** Ne résoudre aucun à la main et
n'en choisir aucun côté sur le fond : prendre le côté du train 5 pour débloquer, puis
**REJOUER la chaîne** (étapes a, b, c de la preuve) sur la tête fusionnée et commiter ce
qu'elle réécrit.

**Et un fichier de source : `src/i18n.auto.js`** — lui aussi fabriqué (« Généré par
`scripts/complete-i18n.cjs` »), mais c'est le piège de cette fusion, et il est mesuré :

| clé | BASE `bd56ec5ea` | EN LIGNE `3eaf3c4c9` | TRAIN 5 `36a956c71` |
|---|---|---|---|
| fr `SAP-Nr. (FWD)` | `Numéro SAP (AVN)` | `Numéro SAP (AVN)` | **`N° SAP (FWD)`** |
| tr `SAP-Nr. (FWD)` | `SAP hayır. (İLERİ)` | `SAP hayır. (İLERİ)` | **`SAP No. (FWD)`** |
| fr `Share-ID` | `Partager l'identifiant` | `Partager l'identifiant` | **`Share-ID`** |
| fr `🔗 Share-ID:` | `🔗 Partager l'identifiant :` | `🔗 Partager l'identifiant :` | **`🔗 Share-ID :`** |

**Le côté en ligne est IDENTIQUE À LA BASE sur ces quatre clés : le hotfix ne les a pas
touchées.** C'est le train 5 qui les a corrigées (commit A4 `bb34fc70d`) — et la valeur turque
de la base, `SAP hayır.` (« hayır » = « non »), dit assez ce que valait la traduction
automatique qu'il remplace.

Et dans l'autre sens, les **deux** clés que le hotfix ajoute par langue (les deux phrases de
refus des Stundenlöhne) sont **déjà dans le train 5, avec les mêmes valeurs, dans les cinq
langues** : vérifié clé par clé, `0 écart` sur les clés du hotfix.

→ **`src/i18n.auto.js` : prendre le côté du TRAIN 5, et NE PAS le régénérer pendant la
fusion.** Il contient tout ce que la tête en ligne contient, plus ses propres corrections.
Le régénérer ici rouvrirait la question des quatre valeurs sans aucun besoin.

**`src/diagnose/gate-sweep.json` NE CONFLICTE PAS** : la tête en ligne porte le même blob que
la base (`95d32c9bc…`), donc git prend le côté du train 5 tout seul. C'est le §5.1.

### 3.2 La marche

| # | geste | preuve exigée avant de passer au suivant |
|---|---|---|
| **1** | Fusionner `3eaf3c4c9` dans `origin/train5-compo` dans un arbre de pose propre. Résoudre les 13 conflits comme au §3.1 (train 5 partout ; `i18n.auto.js` non régénéré). | `git status` propre, aucun marqueur de conflit |
| **2** | **Contrôle C0 et C0 bis du §0** sur la tête fusionnée. | les cinq patch-id à `oui` ; les quatre bancs du hotfix verts |
| **3** | Rejouer la chaîne des artefacts : `npx vitest run src/__tests__/gate-sweep.test.js` (38/38, il RÉÉCRIT `gate-sweep.json`), puis `node scripts/v10/lauf4/kontrollen.mjs` **jusqu'au point fixe en 2 passes**, puis les 11 commandes de la chaîne (étape c de la preuve). Commiter ce qu'elles réécrivent, **jamais à la main**. | rc=0 partout ; empreinte des `*.kontrolle.json` identique aux deux passes |
| **4** | **La suite complète sous serrure**, sur la tête fusionnée. `grep -c setup-netzsperre vite.config.js` = 1 AVANT de lancer. Quatre shards séquentiels, `--maxWorkers=1`. | **ZÉRO rouge.** Un rouge ne se pose pas. |
| **5** | `npm run build`. **Noter l'empreinte du bundle produit.** Celle du train 5 seul était `index-CFU45IwK.js` ; la tête fusionnée en produira une AUTRE. C'est celle-là qui fait foi. | `rc=0`, nom du bundle relevé |
| **6** | **Déployer le STAGING.** | octets et md5 du `index-*.js` servi = ceux du bundle local, comparés octet pour octet |
| **7** | Mesures d'écran du staging : les gestes que le train 5 porte (les neuf portes `unterkunft` au mois clos, le Nachfassen du QM, le Stundenzettel imprimé, la Schulung). | chaque geste vu à l'écran |
| **8** | **MIGRATIONS DU TRAIN 5 : AUCUNE.** Il n'en ajoute pas (§1.0). **Ne pas poser B à cette occasion** : elle attend sa fenêtre de nuit (§1.3). **La A ne passe pas par cette marche : elle a la sienne, au §3.3, et elle peut être jouée AVANT.** | `git diff --name-only 3eaf3c4c9 <tête fusionnée> -- supabase/migrations` → vide |
| **9** | **Déployer la PRODUCTION**, à l'identique. | octets et md5 du servi = bundle local |
| **10** | Sondes : REST, auth, les 4 services `ACTIVE_HEALTHY`, `0,0` rollback/s, 0 requête longue, puis **4 minutes de garde**. | toutes vertes → « POSE FAITE » |
| **11** | Retour en arrière si une sonde rougit : `npx wrangler rollback` sur les deux configurations, **sans rebuild** (prouvé en moins de 2 minutes le 22.10). Aucune migration à défaire, puisqu'aucune n'est posée. | le build d'avant servi de nouveau, octets prouvés |

**Rien n'attend un OK dans cette marche, et aucune bande jaune n'est en ligne.** Plus aucun mot
de Wilfrid n'est attendu : celui du §2 est venu (§2.1).

### 3.3 LA MARCHE DE LA MIGRATION A — courte, séparée, et jouable tout de suite

`20261018110000_train4_lnb_in_sakra_standard.sql`, sur le mot du §2.1.

**Pourquoi elle est séparée, et pourquoi elle passe DEVANT le train 5 :** elle ne dépend de
rien du train 5, et le train 5 ne dépend pas d'elle. Elle répare un désaccord **déjà en
ligne** : depuis la pose du train 4 de cet après-midi, l'écran offre le segment
« Sakra-Kanal » au LN-Management et les Massnahmen à l'Einsatzleiter, et **le serveur les
refuse**. Chaque heure qui passe est une heure où un bouton existe et où le geste tombe.
L'attacher à la fusion du train 5 la ferait attendre sans aucune raison technique.

| # | geste | preuve |
|---|---|---|
| **A1** | **STAGING.** `node scripts/v10/balayage/migration-anwenden.mjs staging supabase/migrations/20261018110000_train4_lnb_in_sakra_standard.sql --anwenden` — l'outil applique PUIS inscrit au registre PUIS relit (son contrat, en-tête du 01.10). **Jamais de SQL collé à la main :** cet outil existe pour que plus aucun script jetable ne touche la base, et c'est lui qui écrit la ligne de registre. | les trois comptes passent de 0 à 1, 1 et 5 : `select (select count(*)::int from public.app_state_bereich_standard where bereich='sakra' and drole='lnb') as lnb_sakra, (select count(*)::int from public.app_state_schreibmatrix where grundschluessel='state:nichtkonformitaeten' and bereich='nichtkonformitaet_massnahme') as matrix_nk, (select count(*)::int from public.app_state_bereich_standard where bereich='nichtkonformitaet_massnahme') as droles_nk` → `{1, 1, 5}` ; et la ligne `20261018110000` au registre |
| **A2** | **RIEN À JOUER ICI — et c'est une correction de ma part, §3.4.** Le banc `l15` que le fichier nomme comme sa garde **ne peut pas prouver cette pose** : il joue les migrations dans PGlite, en process, et ne touche aucune base réelle. Il est **déjà vert aujourd'hui**, la migration posée nulle part. | — |
| **A3** | **L'écran du staging**, les deux gestes que le serveur refusait : le LN-Management écrit le canal Sakra ; l'Einsatzleiter dépose une Massnahme. | les deux passent, et le Verlauf porte sa ligne |
| **A4** | **PRODUCTION**, même commande avec `production`. **Sans attendre le §7.1** : les trois écritures sont `on conflict do nothing`, donc sans effet si les lignes y sont déjà. | les mêmes trois comptes à `{1, 1, 5}`, et la ligne au registre |
| **A5** | **L'écran de la production**, les deux mêmes gestes. | les deux passent |

**Ce qui la défait**, si l'un des deux droits devait être retiré — les deux `delete` du §1.2,
nommés ligne par ligne (jamais un `delete` sans `where` : la leçon du 16.10 tient, `safeupdate`
le refuserait et murerait les écritures de l'API).

**Et ce que la pose de A ne fait PAS :** elle ne touche aucun GRANT, aucune policy RLS, aucune
fonction, aucune table, aucun index. Trois lignes de matrice, c'est tout. Le `rollback` du
client ne la concerne pas, et elle n'a pas besoin d'un build.

### 3.4 CORRECTION — le banc que ce fichier nomme comme sa garde NE VOIT PAS son absence

J'ai d'abord écrit, en reprenant l'en-tête de la migration, que le banc `l15` serait la preuve
de la pose de A. **C'est faux, et je le retire.** Mesuré :

`src/__tests__/bugs947/l15/josan-v2-001-app-state-rechte-serverseitig.test.js`, son propre
en-tête :

> « Le banc joue TOUTES les migrations dans PGlite (**en process : aucune base n'est
> touchée**) »

et sa clause ⑥, lue en clair :

```js
const aus = matrixAusDemCode(ROOT);
const semeeS = await q("select bereich, drole from public.app_state_bereich_standard");
expect(istS, "le standard de chaque domaine est celui de roles.js").toEqual(sollS);
```

Le `q(…)` interroge **le PGlite dans lequel tous les fichiers de migration du dépôt viennent
d'être joués**, et le compare à `roles.js`. Ce que la clause ⑥ prouve est donc : **le FICHIER
de migration est d'accord avec le code.** C'est vrai aujourd'hui, et ça le reste que la
migration soit posée dans zéro, un ou deux mondes.

**La preuve est dans la suite complète elle-même :** 37 831 verts, zéro rouge, et ce banc est
dedans — alors que `20261018110000` n'est posée dans aucun des deux mondes. **Un banc vert
pendant que le monde est en défaut.**

**Ce que l'en-tête de la migration dit, et qui est à moitié vrai :** « sans cette ligne, la
porte REST refuse au LN-Management d'écrire le canal que l'écran lui donne, et le banc l15 le
compte comme une dérive ». La seconde moitié ne vaut que si la ligne manque **au fichier**.
Ici la ligne est au fichier et manque **au monde** : la clause ⑥ est structurellement aveugle
à ce cas, puisque les deux côtés de sa comparaison viennent du dépôt. **Une garde qui se
compare à elle-même reste verte.**

**Conséquence sur la marche de A :** les seules preuves de sa pose sont **les comptes relus
dans la base vivante** (A1 et A4) et **le geste à l'écran** (A3 et A5). Rien d'autre dans le
dépôt ne peut l'attester. Et `l15` garde sa valeur **avant** la pose, comme vérification que le
fichier et `roles.js` disent la même chose — il est déjà vert, donc il n'y a rien à jouer.

**Et la leçon générale, qui dépasse A :** aucun banc du dépôt ne peut voir « migration présente
au fichier, absente du monde ». C'est exactement ce que la garde des migrations existe pour
nommer, et c'est la LISTE du registre qui l'attrape — §1.0 bis. D'où la valeur de mesurer
l'EFFET monde par monde, comme au §1 : c'est le seul angle sous lequel ce défaut-là est
visible.

---

## 4. LE RÉCAPITULATIF DES QUATRE, EN UNE TABLE

| migration | staging | production | posable ? | ordre | condition | la phrase qui la défait |
|---|---|---|---|---|---|---|
| `20261016170000` override delete | **effet POSÉ**, registre absent | §7.1 | rien à poser | — | aucune ; ne pas rattraper le registre (décision 7) | voir §1.1 |
| `20261018110000` lnb → sakra | **JAMAIS POSÉE** | §7.1 | **OUI — mot de Wilfrid du 23.10 soir (§2.1)** | **staging puis prod, DEVANT le train 5** (§3.3) | plus aucune ; idempotente, donc le §7.1 ne la bloque pas | voir §1.2 |
| `20261022000500` sortie de publication | **effet POSÉ**, registre absent | §7.2 | **NON MAINTENANT — REFUSÉE** | **après le client**, prod en fast-follow | de nuit, réversible, fanout vert | `alter publication supabase_realtime add table public.app_state;` |
| `20261022130000` plan_woche plus vite | **effet POSÉ à l'octet** (md5), registre absent | **AU REGISTRE** | rien à poser | — | **on laisse et on l'écrit** (§1.4) | voir §1.4 |

---

## 5. LES DEUX DETTES LAISSÉES AU POSEUR — tranchées

### 5.1 `gate-sweep.json` en retard de neuf portes → **DETTE INEXISTANTE POUR LE TRAIN 5. Elle se ferme par la fusion, par git, sans une main.**

Mesuré. Les quatre arbres :

| arbre | `erzeugtAm` | `summe` |
|---|---|---|
| `bd56ec5ea` (train 4) | — | blob `95d32c9bc…` |
| `3eaf3c4c9` (EN LIGNE) | 2026-10-23T07:17:58.787Z | `{portes: 684, gruen: 4268, rot: 0, ohne: 3256}` |
| `36a956c71` (train 5) | 2026-10-23T15:08:46.921Z | `{portes: 684, gruen: 4277, rot: 0, ohne: 3247}` |
| `origin/train6-compo` | 2026-10-23T16:20:58.381Z | `{portes: 684, gruen: 4277, rot: 0, ohne: 3247}` |

**+9 verts, −9 `ohne`, `rot: 0` des deux côtés**, exactement comme annoncé. Les neuf, nommées,
cellule par cellule — toutes `CLOSED MONTH`, toutes `ohne → gruen` :

| # | porte | ligne |
|---|---|---|
| 1 | `unterkunftRepository.aendern` | `src/modules/unterkunft/repository.js:129` |
| 2 | `unterkunftRepository.loeschen` | `:174` |
| 3 | `unterkunftRepository.belegen` | `:281` |
| 4 | `unterkunftZuordnungRepository.anlegen` | `:1189` |
| 5 | `unterkunftZuordnungRepository.aendern` | `:1221` |
| 6 | `unterkunftZuordnungRepository.beenden` | `:1245` |
| 7 | `unterkunftVertragRepository.anlegen` | `:1351` |
| 8 | `unterkunftVertragRepository.aendern` | `:1372` |
| 9 | `unterkunftVertragRepository.beenden` | `:1438` |

**Et la dette n'est pas où elle a été posée.** Le retard est dans la tête EN LIGNE, pas dans le
train 5 : `3eaf3c4c9` porte **le même blob que `bd56ec5ea`**, c'est-à-dire que le commit
`373208e55` (« sorties de chaîne du rejeu ») a bien régénéré le fichier et n'a **rien déplacé**
— le hotfix Lohn ne touche aucune porte. Le train 5 et le train 6 portent déjà les neuf.

**Conséquence mesurée sur la fusion :** parce que le côté en ligne est identique à la base,
`gate-sweep.json` **ne figure pas dans les 13 conflits** de `git merge-tree` (§3.1). Git prend
le côté du train 5 tout seul.

**Sur la clause `befunde-01`**, qui est bien celle que ce fichier fait basculer : le train 5 l'a
réécrite dans le même mouvement, et dans le bon sens. Elle exigeait
`expect(surDieDefinition).toEqual(["unterkunftRepository.mitarbeiterEntfernt"])` ; elle exige
maintenant `toEqual([])`, **et** que `mitarbeiterEntfernt` soit vert sur la ligne de SON APPEL,
dérivée du contenu :

```js
const appelZeile = q.findIndex((z, i) => i + 1 > porteZeile && z.includes('await monatSperrePruefen(m, "Auszug")')) + 1;
expect(me.kontrollen["CLOSED MONTH"].zeile).toBe(appelZeile);
```

C'est une garde **réécrite en critère**, pas un numéro figé — et le commentaire du banc dit
pourquoi : « mitarbeiterEntfernt la quitte à son tour, **PAR RÉPARATION**, pas parce que le
balayage aurait changé ». La clause et le `gate-sweep.json` du train 5 sont donc d'accord entre
eux, et la suite complète est verte sur cette paire.

**Verdict : rien à fermer avant la pose du train 5. Rien à fermer avant celle du train 6 non
plus — le train 6 porte le même `summe`.** La seule chose à ne pas faire est de résoudre un
conflit sur un de ces fichiers en prenant le côté en ligne, ou en l'éditant à la main. L'étape
3 de la marche (§3.2) est ce qui les tient : **un fichier fabriqué appartient à son
générateur.**

### 5.2 `kontrollen ①` rouge sur `FuhrparkBereich.jsx:996` contre `992` → **NE SE REPRODUIT SUR AUCUNE TÊTE POUSSÉE. Rien à recaler.**

Mesuré sur les trois arbres :

| arbre | ligne RÉELLE de l'ancre `fuhrpark-fuehrerschein-datenbank` | ce que citent les artefacts | fichiers citant `:996` |
|---|---|---|---|
| `3eaf3c4c9` (en ligne) | **992** (fichier de 2318 lignes) | `…jsx:992` | **0** |
| `36a956c71` (train 5) | **992** | `…jsx:992` | **0** |
| `origin/train6-compo` | **992** | `…jsx:992` | **0** |

`git grep "FuhrparkBereich.jsx:996"` ne rend **aucun fichier dans aucun des trois arbres**.
L'ancre est à 992 dans la source et à 992 dans les artefacts : **ils sont d'accord.**

Et la preuve du train 5 le confirme du côté de l'outil : étape b,
« `kontrollen.mjs` — boucle au point fixe, passe 1 rc=0, passe 2 rc=0, empreinte identique →
POINT FIXE EN 2 PASSES », et étape e, le banc LAUF-4 **13/13 fichiers, 192/192 essais**, les
bancs `kontrollen` et `kontrollen-motif` compris.

**Verdict : rien à recaler, et surtout ne PAS lancer
`scripts/v10/lauf4/recalage-par-motif.mjs` « pour fermer la dette ».** Cet outil déplace des
pointeurs de ligne ; le lancer sur un arbre où ils sont déjà justes est le geste qui casse.

### 5.2 bis LA CAUSE, DONNÉE PAR LA SESSION DU TRAIN 6 ET RE-MESURÉE ICI

Interrogée, elle a répondu **le 996 est dans SON arbre, et il y est JUSTE** — son lot édite
`FuhrparkBereich.jsx`. Re-mesuré par moi, sans la croire sur parole :

| arbre | ligne de l'ancre `fuhrpark-fuehrerschein-datenbank` | lignes du fichier |
|---|---|---|
| `c76f70b69` (sa base) | **992** | 2318 |
| `72f1b89f1` (sa tête) | **996** | **2313** |
| `36a956c71` (train 5) | 992 | 2318 |

Et son diff, vérifié : `+4` lignes AVANT l'ancre (son bloc d'imports), `−9` après. **Donc
992 + 4 = 996, et 2318 − 5 = 2313. L'arithmétique ferme.** L'ancre n'a pas dérivé, elle a été
POUSSÉE.

**La bonne formulation du verdict est donc plus simple que la mienne.** Je l'avais écrit
« un arbre où les pointeurs sont déjà justes ». En réalité : **chaque arbre a ses pointeurs
justes POUR SA PROPRE SOURCE** — 992 chez le train 5, 996 chez le lot PDF, et les artefacts des
deux côtés disent la même chose que leur source. **Il n'y a jamais eu de décalage.** Il y a eu
une comparaison entre deux arbres, où un numéro de ligne ne veut rien dire.

Elle corrige aussi son attribution : elle avait annoncé à la session de pose « un décalage
996 contre 992, pas le mien ». La paire vient de son édition, et sa régénération l'a fermée
(`ba3ce682f`). Ce qui reste vrai et mesuré de son côté : `kontrollen ①` était rouge à la base
`c76f70b69`, **cause non établie**, et sur sa tête il est vert (2 920 fichiers, 37 894 clauses,
0 rouge).

⚠ **Et le §6.4 dit où cette histoire a une vraie suite :** les deux branches ont écrit les
MÊMES neuf fiches `FAKTEN` de `kontrollen.mjs`, séparément. Là, il y a bien quelque chose à
trancher — mais à la fonte, pas par un recalage.

### 5.2 ter LE `996` EXISTE MAINTENANT AU DÉPÔT — et la correction n'est inscrite QU'À MOITIÉ

Mesuré sur sa tête du 24.10, `8ab3b30fc` (23 commits ; la correction du 996/992 y est
annoncée comme inscrite, commit `ba3ce682f`). **Ce que j'écrivais au §5.2 reste vrai pour les
trois arbres que j'y nomme** — `3eaf3c4c9`, `36a956c71`, `origin/train6-compo`, où `996`
n'existe nulle part. Mais dans SON arbre, il existe désormais, **et pas partout où il devrait** :

| dans `8ab3b30fc` | mesure |
|---|---|
| l'ancre dans sa SOURCE | **996** |
| `FuhrparkBereich.jsx:996` au dépôt | 13 fichiers, **6 occurrences** sous LAUF-4 — les fichiers de jour du drehbuch (`2026-11-26`, `2026-11-30`, `2026-12-04`) et un inventaire |
| l'ancre `fuhrpark-fuehrerschein-datenbank@…jsx:` dans les tables LAUF-4 | **38 fois `:992`, ZÉRO fois `:996`** |

→ **Sa régénération a fermé les fichiers de JOUR du drehbuch, et pas les tables d'ancres du
LECTEUR.** `ANKER-LECTEUR-K7-TABLE.json`, `ANKER-LECTEUR-KONTROLLE-TABLE.json` et
`ANKER-LECTEUR-V3-TABLE.json` citent encore 992 pour un geste qui vit à 996 dans sa propre
source. Ce sont les étapes [8] à [11] de la chaîne (`leser-anker.mjs --tabelle`,
`--lots v3 --tabelle`, `--lots kontrolle --tabelle`, `leser-anker-poser.mjs`) qui les écrivent.

**Et une fois de plus, personne ne le lit.** Les bancs `leser-anker.test.js` et
`leser-anker-uebertragen.test.js` lisent `ANKER-LECTEUR-KONTROLLE.json` — **pas** les
`…-TABLE.json`. C'est pourquoi sa suite peut annoncer 0 rouge avec ces 38 citations périmées.
Même classe que le `monat.was` du §6.5 : **un pointeur que rien ne compare à sa source ne
rougit jamais.**

**Ma lecture bénigne est ÉCARTÉE, et par le code :** `scripts/v10/lauf4/leser-anker.mjs:334`
compose l'identifiant à la volée, `${x.a}@${x.datei}:${x.zeile}`, depuis le balayage de la
source. **Ces tables sont un artefact DÉRIVÉ de l'arbre courant, pas une citation du socle.**
Et la chaîne n'a pas tourné après `ba3ce682f` : aucun commit de `c76f70b69..8ab3b30fc` ne
touche les trois tables, alors que `ba3ce682f` touche bien les fichiers de jour. **Sa dette, son
seul arbre** — et voir §5.2 quater pour l'étendue vraie, qui est bien plus grande que mes 38.

**Rien de ceci ne change un verdict publié :** les arbres posés sont cohérents, et
« ne pas lancer `recalage-par-motif.mjs` » valait et vaut pour EUX. Ce qui précède concerne le
seul arbre du lot PDF, qui n'est posé nulle part (§6.5 ⑤).

### 5.2 quater L'ÉTENDUE VRAIE — et la PRODUCTION EST PROPRE, contre nos DEUX relevés

Elle annonce « 430 citations périmées sur 201 ancres, **identiques dans les trois autres
arbres, Y COMPRIS celui que la production sert** ». **Je ne le reproduis pas, et le chiffre qui
compte est zéro.** Mesuré sur les citations `nom@fichier:ligne` des trois
`ANKER-LECTEUR-*-TABLE.json`, chacune résolue contre la source du MÊME arbre :

| arbre | citations distinctes | à la bonne ligne | **décalées** | ancre introuvable |
|---|---|---|---|---|
| base `c76f70b69` | 896 | 896 | **0** | 0 |
| `origin/train5-compo` | 899 | 899 | **0** | 0 |
| **tête EN LIGNE `b07cbee53`** | **899** | **899** | **0** | **0** |
| lot PDF `8ab3b30fc` | 896 | 822 | **74** | 0 |

**Les trois arbres propres sont EXACTS, à la citation près. La production ne porte aucune
citation périmée.** Et son delta est réel : les 74 citations distinctes du lot PDF sont les
2 744 occurrences qu'elle compte avec leurs répétitions — **nous sommes d'accord sur le delta,
et c'est la base de référence qui était fausse des deux côtés.**

⭐⭐ **ET LA CAUSE EST LA MÊME ERREUR, POUR LA TROISIÈME FOIS CETTE NUIT.** Mon premier relevé
rendait 0 décalées mais **11 805 citations « introuvables »**, dont je m'apprêtais à faire une
dette structurelle. Un échantillon l'a défait : `renta-aus-agregat@…StatistikBereich.jsx:1296`
existe **exactement à la ligne 1296** — déclaré `data-testid="renta-aus-agregat"` et non
`data-anker=`. **Mon comparateur ne connaissait qu'UNE des deux formes de déclaration.** Les
deux formes prises ensemble, tout tombe à zéro.

Elle le dit elle-même de son propre outil : « mon comparateur ne résout que les ancres posées
en `data-anker=` ». **C'est précisément ce qui fabrique une base de 430 : les ancres de l'autre
forme deviennent des faux périmés.** Nos deux relevés avaient le même angle mort, et nous
l'aurions publié tous les deux.

**La leçon, qui est la loi de la maison et que j'ai enfreinte trois fois en une nuit** (le bloc
`monat` désigné par une sous-chaîne au §6.6, les 173 ancres ici, et son 430) : **désigner une
chose par UNE de ses formes fabrique un chiffre faux et plausible.** Un relevé qui rend une
grosse classe « introuvable » accuse le relevé, pas le dépôt — il faut l'ouvrir avant d'en
faire une dette.

⭐ **ET LE POINT ACTIONNABLE POUR LA FONTE, qu'elle a vu et que je reprends entièrement.** Ces
tables sont DÉRIVÉES : l'ancre vit à 992 dans les arbres posés, à 996 dans le sien, **et chacun
est JUSTE pour sa propre source**. Donc, pour un fichier dérivé, **aucun des deux jumeaux n'est
le bon** : la fonte ne doit pas CHOISIR un côté, elle doit **RE-DÉRIVER** en relançant l'outil
sur l'arbre fondu, sinon la table est fausse pour la source fondue. Vaut pour les cinq
`ANKER-LECTEUR-*-TABLE` et pour les fichiers de jour du Drehbuch.

**C'est la forme INVERSE de la loi du §6.4 :**

| | ce que la fonte doit faire |
|---|---|
| table tenue à la MAIN (`kontrollen.mjs`, les neuf fiches `FAKTEN`) | prendre le plus RICHE, champ par champ |
| artefact DÉRIVÉ (les `…-TABLE.json`, les jours du Drehbuch, `gate-sweep.json`) | **ne prendre NI l'un NI l'autre — relancer l'outil** |

L'étape 3 de la marche (§3.2) faisait déjà cela sans le nommer. **Elle est maintenant nommée, et
c'est la bonne raison de la jouer.**

### 5.2 quinquies MON « ZÉRO » ÉTAIT JUSTE, ET INCOMPLET : il y a CINQ tables, pas trois

> ⛔ **DÉPASSÉ. Le « 297 » de ce paragraphe est faux et le périmètre de cinq tables est
> incomplet : il y en a DIX (§5.2 sexies). Et surtout, la question elle-même était fausse —
> l'outil résout ces pointeurs et tolère délibérément une ligne déplacée (§5.2 octies). Gardé
> comme trace de la mesure, pas comme verdict.**

Elle a retiré son « 430 dans la production » et m'a rendu la mesure qui nous départage : **je ne
mesurais que trois des cinq tables.** Vérifié — cinq existent, et leur dernier commit les
sépare en deux classes :

| table | dernier commit qui la touche |
|---|---|
| `ANKER-LECTEUR-K7-TABLE.json` | `09aa18e9f` — **24.10** (la fonte du train 8) |
| `ANKER-LECTEUR-KONTROLLE-TABLE.json` | `09aa18e9f` — **24.10** |
| `ANKER-LECTEUR-V3-TABLE.json` | `09aa18e9f` — **24.10** |
| `ANKER-LECTEUR-DECKUNG-TABLE.json` | `5f8654216` — **15.10**, neuf jours |
| `ANKER-LECTEUR-REGRESSION-TABLE.json` | `5f8654216` — **15.10**, neuf jours |

Et la mesure, table par table, sur trois arbres :

| table | EN LIGNE `31b1c260d` | `train5-compo` | base `c76f70b69` |
|---|---|---|---|
| K7 | 898 justes, **0 décalée** | 898 / **0** | 895 / **0** |
| KONTROLLE | 824 justes, **0 décalée** | 824 / **0** | 821 / **0** |
| V3 | 899 justes, **0 décalée** | 899 / **0** | 896 / **0** |
| **DECKUNG** | 97 justes, **295 décalées** sur 295 ancres / 31 fichiers | **295** | **295** |
| **REGRESSION** | 0 juste, **2 décalées** | **2** | **2** |

**Les deux verdicts tiennent ensemble, et c'est ça le résultat :**

1. **Les trois tables que la chaîne MAINTIENT sont exactes à la citation près, dans l'arbre que
   la production sert.** Mon §5.2 quater n'est pas démenti : ce que la pose régénère est juste.
2. **Les deux tables que la chaîne N'A PLUS RÉGÉNÉRÉES depuis le 15.10 portent 297 citations
   périmées — IDENTIQUEMENT dans les trois arbres.** Identiques partout : ce n'est donc le
   défaut d'aucune pose, ni le sien ni le nôtre. C'est un artefact que la chaîne a abandonné il
   y a neuf jours et que personne ne lit.

*(Son 2 168 compte les OCCURRENCES, mes 297 les citations DISTINCTES : même objet, deux unités.
Et je ne reproduis pas son « base 1 386 / 49 ancres » sur les trois tables vivantes — j'y
mesure 0 des deux côtés. Elle lit le champ vivant `zeilen[].ecrans[].ancres[]`, moi le texte
brut ; sur les trois tables maintenues nos deux lectures concordent à zéro, et je ne tranche pas
l'écart sur la base, qui ne change aucun verdict.)*

→ **Décision pour la marche : ne RIEN faire de ces deux tables pendant une fonte.** Elles sont
identiques dans tous les arbres, donc elles ne conflictent pas, et rien ne les lit. Mais **je les
nomme, parce qu'une chaîne qui a cessé de régénérer deux de ses cinq sorties pourrit en
silence** : soit la chaîne les reprend (et alors les 297 tombent d'elles-mêmes, comme les
pointeurs du train 5 sont tombés), soit elles sont archivées avec leur date. C'est une décision
de la maison, de la même forme que la campagne du §6.6 — et c'est la seule dette de cette
famille qui survive à toutes les poses de la nuit.

**Et sa règle de contrôle, que je reprends, parce qu'elle m'aurait servi aussi :** *quand
l'outil a écrit la table EN DERNIER sur l'arbre mesuré et qu'un comparateur la contredit, c'est
le comparateur qui a tort.* Il suffit de demander la date à `git log -1 -- <la table>` avant de
publier un périmé. Les trois tables justes portaient `09aa18e9f` ; les deux fausses portaient
le 15 octobre. **La question se répondait par git, pas par un balayage.**

### 5.2 sexies LE BALAYAGE COMPLET, demandé par Wilfrid — DIX fichiers, pas cinq

**Mot de Wilfrid, 24.10 : « stp verifie toutes les table de l app…l app est au train 8 deja ».**
Balayé sur la tête EN LIGNE `31b1c260d` : tous les fichiers de `docs/AUTOPILOT/VT2609/LAUF-4/`
et de `src/diagnose/` qui portent un pointeur **`ancre@fichier:ligne`** — la seule forme
vérifiable mécaniquement, puisqu'elle dit ce qu'on doit trouver à la ligne. Chaque pointeur
résolu contre la source du MÊME arbre, les deux formes de déclaration (`data-anker=`,
`data-testid=`) acceptées.

**Dix fichiers en portent, et la date de leur dernier commit les coupe en deux, net :**

| fichier | dernier commit | pointeurs | justes | **périmés** |
|---|---|---|---|---|
| `ANKER-LECTEUR-V3-TABLE.json` | `09aa18e9f` **24.10** | 899 | 899 | **0** |
| `ANKER-LECTEUR-K7-TABLE.json` | `09aa18e9f` **24.10** | 898 | 898 | **0** |
| `ANKER-LECTEUR-KONTROLLE-TABLE.json` | `09aa18e9f` **24.10** | 824 | 824 | **0** |
| `ANKER-LECTEUR-K7-PREUVES.json` | `4d2901095` 14.10 | 707 | 251 | **456** |
| `ANKER-LECTEUR-V3-PREUVES.json` | `e267b33e7` 14.10 | 707 | 251 | **456** |
| `ANKER-LECTEUR-DECKUNG-PREUVES.json` | `5f8654216` 15.10 | 680 | 237 | **443** |
| `ANKER-LECTEUR-KONTROLLE-PREUVES.json` | `55b015c71` 14.10 | 647 | 222 | **425** |
| `ANKER-LECTEUR-DECKUNG-TABLE.json` | `5f8654216` 15.10 | 392 | 97 | **295** |
| `ANKER-LECTEUR-REGRESSION-PREUVES.json` | `5f8654216` 15.10 | 90 | 0 | **90** |
| `ANKER-LECTEUR-REGRESSION-TABLE.json` | `5f8654216` 15.10 | 2 | 0 | **2** |
| **TOTAL** | | **5 846** | **3 679** | **2 167** |

**Le verdict se lit sur une seule colonne, celle des dates :**

- **les TROIS fichiers que la fonte du train 8 a réécrits : 2 621 pointeurs, ZÉRO périmé.**
  Ce que la chaîne régénère est exact, dans l'arbre que l'app sert.
- **les SEPT gelés depuis le 14–15 octobre : 3 225 pointeurs, 2 167 périmés — soit 67 %.**

⚠ **Et mon « 297 » du §5.2 quinquies était encore incomplet** : je n'avais regardé que les
fichiers `…-TABLE`. Les quatre `…-PREUVES` en portent 1 870 de plus, et je ne les avais jamais
ouverts. **Troisième fois que mon périmètre est trop étroit sur le même objet : 3 tables,
puis 5, puis 10.**

⚠⚠ **ET JE RETIRE CE QUE J'AVAIS ÉCRIT ICI : « le 2 168 du lot PDF était donc JUSTE, à une
unité de mon 2 167 ». C'ÉTAIT UN FAUX ACCORD, et elle a refusé elle-même ma confirmation.**
Les deux nombres ne mesurent pas la même chose et ne se comparent à rien :

| | son compte | mon compte |
|---|---|---|
| ensemble de fichiers | **DEUX** (`DECKUNG-TABLE` + `REGRESSION-TABLE`) | **SEPT** |
| unité | occurrences dans `zeilen[].ecrans[].ancres[]` | **citations DISTINCTES** |
| `DECKUNG-TABLE` | 2 579 pointeurs, 2 095 décalés | 392 distinctes, 295 décalées |

Et remesuré en comptant les occurrences brutes, je ne tombe sur AUCUN des deux :

| fichier | occurrences | dont décalées | distinctes | dont décalées |
|---|---|---|---|---|
| `DECKUNG-TABLE` | **728** | 570 | 392 | 295 |
| `REGRESSION-TABLE` | 2 | 2 | 2 | 2 |
| `K7-TABLE` | 4 568 | **0** | 898 | **0** |
| `K7-PREUVES` | 12 876 | 8 986 | 707 | 456 |

**Trois unités, trois réponses, et pas deux qui se recoupent.** Mon 2 167 et son 2 168 sont
tombés à une unité l'un de l'autre **par accident**. Dans la colonne qui compte — les fichiers
que la fonte régénère — le verdict est le même quelle que soit l'unité : **zéro**.

→ **La règle, et c'est elle que je retiens de l'échange : un chiffre a besoin de son ARBRE, de
son ENSEMBLE DE FICHIERS et de son UNITÉ. Sans les trois il ne se compare à rien — et deux
chiffres proches ne se confirment pas, ils coïncident.** J'ai pris une coïncidence pour une
preuve, ce qui est la même faute qu'un faux rouge, dans l'autre sens : **un faux
acquittement.**

### 5.2 septies CE QUI MET FIN AU COMPTE — et pourquoi sa prémisse à elle était fausse aussi

> ⛔ **DÉPASSÉ sur sa conclusion. « Lu, non résolu, armé si quelqu'un les résout » est FAUX :
> l'outil les résout déjà, et la tolérance est écrite dans le code (§5.2 octies). Ce qui reste
> juste ici : les 290 citations vivent bien dans le champ que le banc lit, et les comptes de
> texte étaient des artefacts.**

Elle conclut, et elle a raison sur le fond : **affiner ce compte ne change aucun verdict.** Mais
sa prémisse est une erreur de la même famille que les miennes, et il faut la corriger, sinon la
garantie qu'on en tire est plus forte qu'elle n'est.

Elle écrit : « **ZÉRO.** Le fichier que le banc lit ne porte aucun numéro de ligne. » Mesuré sur
les cinq fichiers NUS de la tête en ligne :

| fichier nu | forme `ancre@fichier:ligne` | **toute forme `fichier:ligne`** |
|---|---|---|
| `ANKER-LECTEUR-V3.json` | 0 | **373** |
| `ANKER-LECTEUR-KONTROLLE.json` | 0 | **290** |
| `ANKER-LECTEUR-K7.json` | 0 | 94 |
| `ANKER-LECTEUR-DECKUNG.json` | 0 | 25 |
| `ANKER-LECTEUR-REGRESSION.json` | 0 | 1 |

**Son « zéro » ne vaut que pour UNE des deux formes** — exactement la faute qu'elle me
reprochait, d'un cran plus loin. Et pire pour sa conclusion : les 290 citations de
`ANKER-LECTEUR-KONTROLLE.json` vivent **toutes dans le champ `decisions`**, et c'est
**précisément le champ que le banc lit** :

```
leser-anker.test.js:89    const r = pruefeTabelle(signe.decisions || {});
leser-anker.test.js:267   const r = pruefeTabelle(signe.decisions, KONTROLLE, true);
```

→ **Le champ est lu, et il porte les 290.** Ce qui sauve la situation n'est donc pas que
personne ne lise, c'est **ce que le lecteur FAIT du champ** : les deux clauses ne font que
COMPTER (`expect(r.zeilen.length + r.portees.length).toBe(Object.keys(signe.decisions).length)`,
`expect(z.sansEcran + z.surEcranReel).toBe(z.n)`). **Aucune assertion ne résout un numéro de
ligne contre la source.**

### 5.2 octies ⭐⭐ NI ELLE NI MOI : c'est LU, RÉSOLU, et la tolérance est DÉJÀ ÉCRITE

**Je retire « armé si quelqu'un les résout ».** Quelqu'un les résout déjà, et a décidé que non.
Vérifié ligne pour ligne dans `scripts/v10/lauf4/leser-anker.mjs` de la tête en ligne :

```js
// l.431  Z = readFileSync(join(RACINE, datei), "utf8").split("\n")
// l.434  passt = (l) => l.includes(g.praefix) && /data-(?:anker|testid|geste)=\{/.test(l)
// l.436  if (passt(Z[zl - 1] || "")) return { ort: g.ort }          // la ligne citée tient
// l.433  catch → fehler.push(`RÉGRESSION — ${datei} n'existe plus`)        → ROUGE
// l.437  j < 0  → fehler.push(`RÉGRESSION — ne construit plus d'ancre`)    → ROUGE
// l.438  sinon  → abweichungen.push(`dérive … ${g.ort} -> ${datei}:${j+1}`) → NOMMÉE, NON BLOQUANTE
```

**`pruefeTabelle` ne compte pas : il ouvre le fichier et juge la ligne.** Et il distingue
exactement ce que nous avons passé la nuit à redécouvrir : **l'écrivain a disparu du fichier →
ça rougit ; il y est à une autre ligne → c'est nommé avec sa correction et ça ne rougit pas.**
Le CLI l'imprime à chaque tour : `console.log("(dérive, non bloquante) " + x)`.

La raison est écrite dans le code même, au-dessus de la fonction :

> « **Une table de propositions qui rougirait au premier commit qui déplace dix lignes ne serait
> jamais signée.** »

**Donc nos deux verdicts tombent, et le sien aussi :**

| | ce qui était dit | ce qui est |
|---|---|---|
| elle | « du papier que personne ne lit » | **faux** : c'est lu |
| moi | « lu, non résolu, armé si quelqu'un les résout » | **faux** : c'est résolu, et la tolérance est délibérée |

**Ce que nous comptions tous les deux comme « périmé » est exactement ce que la maison classe en
`abweichungen` : nommé, corrigé à la volée, délibérément vert.** Elle le savait avant nous deux.

⚠ **ET LA FORMULE JUSTE TIENT EN DEUX AXES — j'avais d'abord écrit « une quatrième forme »,
c'est faux et ça refabriquerait notre faute.** Corrigé sur sa précision, re-vérifié par moi dans
les deux résolveurs :

| axe | ce que le vérificateur exige |
|---|---|
| **① le NOM de l'attribut** | **TROIS**, dans les deux résolveurs : `/data-(?:anker\|testid\|geste)=/` (l.475) et `/data-(?:anker\|testid\|geste)=\{/` (l.433). **`id` n'y est PAS** — `grep` sur `leser-anker.mjs` ne le rend dans aucun prédicat. Il ne vit que dans `ecran/seite.mjs`, et pour un autre métier : **sélectionner** une page, ce qui demande aussi `#id`. **Quatre pour sélectionner, trois pour résoudre.** |
| **② la FORME de la valeur** | **contrainte SEULEMENT là où le sens l'exige.** `={` n'est pas un attribut : c'est une contrainte de valeur, et elle ne s'applique qu'à `preuveGebautPruefen`, où l'ancre est **construite** — donc nécessairement une expression JSX, puisque c'est la définition de « construite ». L'autre résolveur (l.475) ne contraint rien : `=` nu, le littéral comme l'expression. |

→ **Notre faute n'était donc pas « il manquait une forme sur quatre ». Elle était : nous
exigions tous les deux une valeur LITTÉRALE ENTRE GUILLEMETS** (`data-anker="nom"`), ce qui
écarte d'un coup **toute** ancre dont la valeur est une expression. Une faute sur l'axe ②, pas
un oubli sur l'axe ①. **Un comparateur écrit depuis « quatre formes plus `={` » serait faux deux
fois** : il ajouterait `={` comme attribut et chercherait `id` là où aucun résolveur ne le
cherche.

**La formule à garder : le nom de l'attribut et la forme de la valeur sont deux axes
INDÉPENDANTS, et le vérificateur ne contraint le second que là où le sens l'exige.** C'est
d'ailleurs la vraie raison pour laquelle « lire le vérificateur » est le bon arrêt : il porte la
définition de la faute **sur les deux axes**, et aucun des deux ne se devine.

### 5.2 nonies ⭐⭐ D'OÙ VIENT LE « QUATRE » — la cause, et c'est la loi de toute la nuit

J'avais noté que le commentaire du résolveur annonce « LES QUATRE ECRITURES » et en nomme
trois, et j'en avais conclu « la prose surcompte ». **C'est plus tranchant que ça, et la
filiation est mesurée.** Vérifié dans `scripts/v10/lauf4/ecran/seite.mjs` :

```
l.5-6   « l'ancre se cherche sous trois écritures, [data-anker], [data-testid]
          et #id (selektorVon, …/_hauswahl.mjs) »
l.51-52 « QUATRE ÉCRITURES, PAS TROIS. selektorVon cherche sous data-anker,
          data-testid et id. Mais l'app pose aussi data-geste »
l.76      return `${selektor},[data-geste="…"]`      ← le quatrième s'ajoute aux trois
```

Et `leser-anker.mjs:470` cite **précisément** `ecran/seite.mjs:5 et :52`, puis nomme trois
attributs sous le titre « LES QUATRE ECRITURES ».

→ **Le commentaire du résolveur n'est pas négligent : il a emprunté un chiffre JUSTE à son
voisin, et ce chiffre est FAUX chez lui.** Quatre est exact pour le **sélecteur**, où `#id`
compte — un sélecteur CSS doit pouvoir trouver `#id`. Trois est exact pour le **résolveur**, où
`id` n'a aucun sens : **on ne prouve pas qu'une ligne de source déclare une ancre en y lisant
`id=`.**

**⭐⭐ LA LOI, et c'est celle de toute la nuit, enfin dite par sa cause :**

> **Un chiffre juste dans un périmètre devient faux dans le périmètre voisin, et il voyage par
> la PROSE.**

« C'est la regex qui règne » est le garde-fou pratique ; celle-ci en est la cause. Les deux vont
ensemble : **le commentaire a transporté le compte, le prédicat a gardé le sens.**

**Et c'est exactement ce que les deux sessions se sont fait l'une à l'autre, six fois en une
nuit — sans une seule erreur de calcul :**

| les deux chiffres | ce qui les séparait |
|---|---|
| son 28 contre mon 37 (fiches portant `was`) | **deux ARBRES** |
| son 2 168 contre mon 2 167 (pointeurs périmés) | **deux ENSEMBLES DE FICHIERS** |
| ses 471 contre mes 290 (citations dans `decisions`) | **deux UNITÉS** |
| le « quatre » du commentaire contre les trois du prédicat | **deux PÉRIMÈTRES** |

**Jamais une faute d'arithmétique. Toujours un chiffre déplacé hors de son périmètre.** C'est la
même loi que le §0 (une garde qui épingle la forme), que le §5.2 quater (artefact dérivé contre
table tenue à la main) et que le §6.6 (un trou de motif qui ne vérifie rien) : **désigner une
chose autrement que par ce qu'elle EST produit un résultat plausible et faux.** Neuf corrections
en une nuit, dans les deux sens, et pas une qui ait tenu sans une mesure rejouable.

⚠ **Et les « 290 » et « 471 » étaient eux-mêmes des artefacts de balayage de texte.** Parcouru
par la STRUCTURE, en ne comptant que les chaînes qui SONT un pointeur (valeur de champ, pas
sous-chaîne dans une phrase), `decisions` en porte **huit** : `preuveGebaut.ort` 6, `preuve` 1,
`preuveRendu` 1. **Nos deux chiffres comptaient des numéros de ligne cités dans des MOTIFS en
prose.** Trois unités pour la même question, et aucune des trois n'était la bonne.

⚠ **Ils ne sont pas abandonnés par décision** : dix scripts de la chaîne les nomment. Et
**pourquoi la chaîne ne les réécrit plus est maintenant établi — c'est un `process.exit`.**
Vérifié dans `leser-anker.mjs` de la tête en ligne :

```js
// l.700  if (--pruefen || --tabelle) { … writeFileSync(DATEIEN.tabelle) …
// l.716    process.exit(fehler.length ? 1 : 0)     ← LA SORTIE
// l.718  const d = dossier(LOTS)                   ← jamais atteint
// l.720  if (--dossier) { writeFileSync(DATEIEN.preuves) }   ← la seule écriture des PREUVES
```

Et la marche de la chaîne (`LANCEMENT-CLOUD-LAUF-4.md:183`) passe **trois appels, tous
`--tabelle`, jamais `--dossier`** :
`leser-anker.mjs --tabelle`, `--lots v3 --tabelle`, `--lots kontrolle --tabelle`.

→ **Les sept gelés sont STRUCTURELLEMENT INATTEIGNABLES depuis l'appel de la marche**, et
depuis que la marche est écrite ainsi. Ce n'est ni une décision ni un oubli ponctuel : c'est
une sortie de programme placée entre les deux écritures. **Et personne ne l'a vu parce que rien
en aval ne les réclame** : `leser-anker-poser.mjs:511` exige la TABLE (« table absente — jouer
d'abord … `--pruefen --tabelle` »), jamais le dossier.

**La réparation tient en une ligne, et elle n'est ni à moi ni à la session du lot PDF :** soit
la marche passe trois appels de plus avec `--dossier`, soit le CLI écrit les deux AVANT de
sortir. **Le second est plus sûr — une marche se réécrit, un `process.exit` ne s'oublie pas.**
C'est l'outil d'un autre lot ; la décision revient à la maison, et elle se prend sur ce
paragraphe plutôt que sur un compte.

**⭐ LA LOI, qui dépasse ce cas :** *deux sorties d'un même outil séparées par un `process.exit`
— une marche qui ne passe qu'un drapeau abandonne l'autre sortie EN SILENCE, et aucun banc ne
le dit puisque rien en aval ne la réclame.* C'est la jumelle exacte du §6.5 ③ : un CHAMP que
rien ne lit n'a aucun banc pour le défendre ; ici, une **SORTIE que rien ne réclame** n'en a pas
non plus.

→ **Verdict, et il est inchangé pour la pose :** ces sept fichiers sont **identiques dans tous
les arbres** (base, train 5, tête en ligne), donc ils ne conflictent à aucune fonte et aucune
pose ne les a dégradés. **Rien à faire pendant une fonte.** Mais c'est désormais la dette la
mieux mesurée du dossier, et elle ne se refermera pas d'elle-même : soit la chaîne reprend
l'écriture de ces sept-là (et les 2 167 tombent comme sont tombés les pointeurs du train 5),
soit on les archive avec leur date du 14–15 octobre pour qu'aucun lecteur ne les prenne pour
l'état du jour. **Décision de la maison, et elle se prend sur ce tableau.**

---

## 6. LA RÈGLE GÉNÉRALE, ET CE QUE CHAQUE FONTE DOIT EMPORTER

### 6.1 La règle

**Une tête de pose se mesure contre CE QUI EST EN LIGNE, jamais contre le train précédent.**
Un train vert mais en retard sur la production est un retrait déguisé en pose, et **la suite
verte ne le voit pas** : elle mesure la cohérence d'un arbre avec lui-même, pas sa complétude
par rapport au monde. Trente-sept mille huit cent trente-un verts ne disent rien de ce qui
manque.

**Et le corollaire, appris ce soir :** cette règle ne s'épingle PAS par `--is-ancestor`.
L'ascendance mesure une FORME (le graphe) ; ce qu'on veut savoir est un CONTENU (le correctif
est-il là). Un cherry-pick porte le contenu sans l'ascendance — c'est précisément le cas du
train 5 ce soir. Une garde qui confond les deux **accuse un arbre devenu plus sûr**, et la
réparation évidente (fusionner pour verdir la garde) repose le piège au train suivant. Le
critère s'écrit en patch-id, ou mieux, **en bancs qui passent** (C0 bis du §0).

### 6.2 Ce que la fonte du TRAIN 5 doit emporter

| morceau | sha | état |
|---|---|---|
| le train 5 | `36a956c71` | la base de la fonte |
| la tête en ligne | `3eaf3c4c9` | **à fusionner** — 13 conflits, tous fabriqués (§3.1) |

Rien d'autre. **C0 est déjà satisfait par le contenu** ; la fusion ne sert qu'à rendre
l'ascendance vraie et à ne pas laisser la production devant la branche.

### 6.3 Ce que la fonte du TRAIN 6 doit emporter — mesuré, et c'est plus lourd

| mesure | résultat |
|---|---|
| `3eaf3c4c9` ancêtre de `origin/train6-compo` (`3be65483b`) ? | **NON** |
| `36a956c71` (train 5) ancêtre de train 6 ? | **NON** |
| `0c3d07c90` (lot PDF) ancêtre de train 6 ? | **NON** |
| `git merge-base origin/train5-compo origin/train6-compo` | **`64c8e99bc`** |

Le train 6 **part du train 5**, à `64c8e99bc` (« befunde-01 L'EMPREINTE »). Il lui manque donc,
du train 5, **un seul commit de code** : `d666dc35c` (dette K-1676, le libellé
`dokumenttypen_hausfunktion_angelegt` et ses cinq traductions).

Ce commit existe des DEUX côtés, sous deux patch-id différents : `d666dc35c` au train 5,
`422a67459` au train 6, patches `a78902969a…` et `51e660d13…`.

⚠ **CORRECTION. J'avais écrit que le résoudre « peut perdre une des cinq traductions ». C'est
FAUX, et la session du train 6 a eu raison de le contester. Mesuré :**

```
lignes ajoutées par d666dc35c, triées   \  diff vide
lignes ajoutées par 422a67459, triées   /  => IDENTIQUE À L'OCTET
```

Neuf lignes de chaque côté, **que des ajouts, aucune suppression** : 5 dans `src/i18n.auto.js`
(la clé « Prüfungsschein für Hausfunktion angelegt » × cinq langues) et 4 dans
`src/modules/verlauf/aktionen.js`. Les patch-id diffèrent par le CONTEXTE et la POSITION, pas
par le contenu. **Aucune des cinq traductions ne peut se perdre, et aucune ne peut se
dédoubler** : vérifié dans l'arbre de la fusion à l'essai, la clé y apparaît **exactement 5
fois**, et `aktionen.js` **ne conflicte même pas** (les deux côtés insèrent au même endroit,
`@@ -434,0 +435,4 @@`, et git déduplique).

**Le vrai conflit de cette fonte, mesuré sur l'arbre que `git merge-tree` rend
(`865a28664…`) :** `src/i18n.auto.js`, **cinq hunks**, un par bloc de langue — et dans les
cinq, **le côté du train 5 est VIDE** :

| hunk | ligne | côté train 5 | côté train 6 |
|---|---|---|---|
| 1 | 13904 | **0 ligne** | 3 lignes |
| 2 | 27792 | **0 ligne** | 3 lignes |
| 3 | 41680 | **0 ligne** | 3 lignes |
| 4 | 55574 | **0 ligne** | 3 lignes |
| 5 | 69463 | **0 ligne** | 3 lignes |

Les trois lignes du train 6 sont ses clés neuves (« Plan nicht lesbar… », « Kein Schreibrecht
„Kraftstoff“… », « Keine Berechtigung: der Server hat diese Änderung abgelehnt… »).
→ **Prendre le côté du train 6 à ces cinq endroits ne perd RIEN**, puisque le train 5 n'y écrit
pas. C'est un conflit de position, pas de fond.

Le lot PDF a avancé depuis : sa tête est **`72f1b89f1`**, 22 commits sur **`c76f70b69`** (un
commit de `train5-compo`), arbre propre, poussée, et il annonce sa suite complète verte à
`079c31e99` (ancêtre de sa tête). Il n'entre quand même dans aucune fonte ce soir, mais il
n'est plus « 10 rouges » : §6.4.

**La fonte du train 6 doit donc emporter : `3be65483b` + `3eaf3c4c9` + `d666dc35c`** (ou le
train 5 entier, ce qui est plus simple et plus sûr), **et repasser C0 et C0 bis**, puis
l'étape 3 et la suite complète. Le lot PDF à sa propre heure.

**Et l'ordre entre les deux trains : le train 5 d'abord.** Poser le train 6 avant le train 5
retirerait `d666dc35c` de ce qui est en ligne — le même défaut, d'un cran plus petit.

### 6.4 LE LOT PDF (`72f1b89f1`) — DEUX CONFLITS DE SOURCE, ET UN JUMEAU PLUS PAUVRE

Mesuré en lecture seule : `git merge-tree --write-tree --name-only origin/train5-compo 72f1b89f1`
→ rc=1, **huit fichiers**. Et la répartition n'est pas celle du §3.1 :

| fichier | nature | comment le résoudre |
|---|---|---|
| 4 artefacts LAUF-4 + `drehbuch/2026-12-03.kontrolle.json` + `src/diagnose/gate-sweep.json` | **fabriqués** | régénérer par la chaîne |
| **`scripts/v10/lauf4/kontrollen.mjs`** | **SOURCE** — 9+/9− de chaque côté | **à lire, §ci-dessous** |
| **`src/__tests__/lauf4/befunde-01-auszug-monat-geschlossen.test.js`** | **SOURCE** — train 5 27+/10−, lot PDF 70+/11− | **à lire ligne à ligne** |

⚠ **`scripts/v10/lauf4/kontrollen.mjs` est le GÉNÉRATEUR, et il n'est pas régénérable.** 1 999
lignes, **2 065 836 octets**, ligne la plus longue **13 798 caractères** : il porte la table
`FAKTEN` tenue à la main, et c'est lui qui écrit les `*.kontrolle.json` (« Ne pas éditer à la
main : relancer le générateur » est ce qu'il écrit dans SES SORTIES, pas ce qui le gouverne
lui). On ne peut donc pas s'en sortir en le régénérant.

**Et ce qu'il porte en conflit, c'est exactement les NEUF portes du §5.1** — les deux branches
ont fait le même travail, séparément :

| | enregistrements `FAKTEN` modifiés |
|---|---|
| train 5 | les neuf `unterkunft*` |
| lot PDF | **les neuf mêmes** |

Le bloc `monat` de ces neuf fiches est **ABSENT de la base `c76f70b69`** : les deux côtés l'ont
**ajouté**, chacun de son côté. Longueurs du bloc, fiche par fiche :

| porte | base | train 5 | lot PDF |
|---|---|---|---|
| `unterkunftRepository.aendern` | 0 | **482** | 230 |
| `unterkunftRepository.belegen` | 0 | **512** | 300 |
| `unterkunftRepository.loeschen` | 0 | **459** | 270 |
| `unterkunftZuordnungRepository.anlegen` | 0 | **574** | 329 |
| `unterkunftZuordnungRepository.aendern` | 0 | **436** | 259 |
| `unterkunftZuordnungRepository.beenden` | 0 | **450** | 316 |
| `unterkunftVertragRepository.anlegen` | 0 | **590** | 380 |
| `unterkunftVertragRepository.aendern` | 0 | **484** | 290 |
| `unterkunftVertragRepository.beenden` | 0 | **480** | 351 |

Les neuf diffèrent, et **le jumeau du lot PDF est le plus pauvre** : il porte `eingabe`,
`motif` et `quelle`, et **pas le champ `was`** que le train 5 y met, celui qui nomme l'appel,
le calcul et la provenance de la mesure. Exemple, `unterkunftRepository.aendern` :

- train 5 : `…"quelle":"src/modules/unterkunft/repository.js:65","was":"Unterkunft ändern (appel l.134, calcul kostenPatchMonate de monatsTore.js) ; vt2609-uk-01 n'a aucun contrat qui couvre le 15.11 …"`
- lot PDF : `…"quelle":"src/modules/unterkunft/repository.js:65"}` — et c'est tout.

Ils ne mesurent même pas la même chose : le train 5 éprouve `vt2609-uk-01` avec
`kostenMonat: 777`, le lot PDF `vt2609-uk-03` avec `760`.

→ **VERDICT : sur ces neuf fiches, prendre le côté du TRAIN 5.** Et le dire, parce que c'est
exactement le cas où le réflexe se trompe : le lot PDF est la branche la plus RÉCENTE, et un
`-X theirs` ou un « prends la plus à jour » **effacerait silencieusement les neuf champs `was`
et changerait ce que l'instrument éprouve**. Une réparation faite deux fois produit des jumeaux
d'inégale richesse, et la fonte doit prendre le plus RICHE, jamais le plus récent.

**Bonne nouvelle au passage, et elle contredit une inquiétude que j'avais relayée :
`src/i18n.auto.js` NE CONFLICTE PAS dans cette fusion** (`Auto-merging src/i18n.auto.js`, sans
`CONFLICT`). Les +25 lignes du lot PDF sont mi-bloc, à côté de leur clé voisine ; les 5 de
K-1676 sont en queue de chaque bloc de langue. Régions différentes, git s'en sort seul.
**Mais trois parties écrivent dans ce dictionnaire engendré** (train 5, train 6, lot PDF) :
à la fonte, prendre les trois apports, et ne jamais le trancher au `-X`.

### 6.5 LA SUITE, DONNÉE PAR LA SESSION DU LOT PDF — ET LA DETTE EST À LA SOURCE

> ⛔ **DÉPASSÉ sur deux points, voir §6.6. ① La dette ne compte pas trois fiches mais TRENTE-SIX,
> et `unterkunftRepository.freigeben`, nommée ici, n'en fait PAS partie (son motif est `null`,
> donc aucun trou à combler). ② Enrichir ces fiches est bon pour le lecteur et ne gagne AUCUNE
> rigueur, parce qu'un motif à trou accepte n'importe quel libellé. Ce qui reste entièrement
> juste ici : la pauvreté se transmet par les MODÈLES qu'on désigne, et rien ne lit `monat.was`.**

Interrogée et invitée à contredire le §6.4, elle **concède**, et elle apporte trois faits qui
rendent le verdict plus solide, pas moins. Re-mesurés par moi.

**① `was` n'est pas une richesse que le train 5 aurait inventée.** Mesuré, `"was":` dans
`kontrollen.mjs` :

| arbre | fiches portant `was` | par famille |
|---|---|---|
| base `c76f70b69` | **28** | `fahrgemeinschaften` 12, `fahrgemeinschaft` 8, `fuhrpark` 7, `fgVorschlag` 1 |
| lot PDF `8ab3b30fc` | **28** | les mêmes |
| train 5 | **37** | les 28 **+ les 9 `unterkunft*`** |

Et **les 37 vivent toutes dans un bloc `monat`, zéro ailleurs** (251 blocs `monat` au total).

⚠ Deux précisions, parce que son compte et le mien diffèrent et que c'est instructif : elle dit
« 28 » et je mesure « 37 » — **c'est la même mesure dans deux arbres**, exactement la leçon du
§5.2 bis, une seconde fois dans la même nuit. Et elle dit « toutes `fahrgemeinschaftRepository.*` » :
il y a en réalité **quatre familles**, `fuhrpark` comprise.

**② LA DETTE EST DANS LES TROIS MODÈLES, et c'est le fait le plus utile de la soirée.** Elle
avait donné à son agent trois fiches `unterkunft` comme modèles. Clés de leur bloc `monat`,
mesurées :

| fiche donnée comme MODÈLE | clés de son bloc `monat` | `was` ? |
|---|---|---|
| `unterkunftRepository.belegungWiederOeffnen` | `akteur, belegungId, eingabe, grund, id, motif, quelle` | **non** |
| `unterkunftRepository.belegungAendern` | `akteur, belegungId, bis, eingabe, id, motif, patch, quelle` | **non** |
| `unterkunftRepository.freigeben` | `akteur, belegungId, bis, eingabe, id, motif, quelle` | **non** |

**Les trois modèles sont eux-mêmes le jumeau pauvre.** Son agent les a suivis fidèlement. La
pauvreté ne vient donc pas de lui : **elle se transmet par les modèles qu'on désigne**, et elle
attend le prochain lot qui copiera ces trois fiches.

→ **DETTE À NOMMER, et elle survit à cette fonte** — mais elle ne compte ni trois fiches ni
celles que j'avais nommées, et elle ne gagne pas ce que je croyais : **§6.6**.

**③ ET VOICI POURQUOI PERSONNE NE POUVAIT LE VOIR : rien ne lit `monat.was`.** Vérifié par moi
dans le générateur lui-même — aucune ligne de CODE de `kontrollen.mjs` ne consomme `.was`
(ni `motifKonkret`), et les `{was}` qu'on trouve dans `L07-FICHES-monat.test.js` sont le
**paramètre du gabarit du message** (`Monat {m} ist geschlossen — {was} nicht mehr möglich`),
pas une lecture de la fiche ; le `.was` de `kontrollen-motif.test.js:104` est un
`erwartet.werte[].was`, sans rapport.

**C'est un champ de pure documentation.** Son jumeau pauvre était donc **vert partout** :
`L07-FICHES-monat` 14/14, `kontrollen` 9/9, suite complète à 0 rouge. **Aucun banc ne peut
protéger ce champ, et aucun ne le pourra** : la seule chose entre lui et la perte silencieuse
est quelqu'un qui compare les deux jumeaux à la fonte. C'est exactement ce que le §6.4 fait, et
c'est la raison pour laquelle il fallait l'écrire plutôt que s'en remettre à la suite.

**④ Sur la fiche d'essai, elle avait un argument et elle le retire.** Son agent choisissait
`vt2609-uk-03` avec `kostenMonat` parce qu'`aendern` ne porte **aucune date** : son exposition
au mois clos ne passe que par le repli `kostenMonat` de `monatsKostenAm`. Le raisonnement est
juste — et le côté du train 5 **l'a raisonné aussi et l'a ÉCRIT**, dans son `was` :
« `vt2609-uk-01` n'a aucun contrat qui couvre le 15.11 ». Les deux ont vu le même piège ; l'un
l'a consigné. **Entre les deux, celui qui l'écrit gagne** — et c'est une bonne formulation de
pourquoi la richesse l'emporte sur la récence.

**⑤ Le lot PDF est ENTIÈREMENT hors production, mesuré.** Sa tête est `8ab3b30fc` (23 commits
sur `c76f70b69`, un de plus que les 22 d'hier : la correction du 996/992 inscrite au dépôt).
Empreintes comparées en un passage :

```
patch-id de bd56ec5ea..b07cbee53 (production) : 81
patch-id de c76f70b69..8ab3b30fc (lot PDF)    : 23
en commun                                     : 0
```

**Zéro sur vingt-trois.** La fonte a été coupée à 23 h 54, quand sa branche n'était encore que
locale. Rien de son travail n'est en ligne, et le §6.4 reste donc entièrement devant nous.

### 6.6 ⭐⭐ LE TROU DU MOTIF NE VÉRIFIE RIEN — et ça renverse ma dette du §6.5 ②

La session du lot PDF est allée mesurer **pourquoi** le champ `was` existe, et ce qu'elle a
trouvé défait une partie de ce que j'avais écrit. **Je l'ai éprouvé en exécutant le
comparateur, pas en le lisant** — `scripts/v10/lauf4/banc/ergebnis.mjs`, autonome, chargé tel
quel :

```
gabarit « Monat {m} ist geschlossen — {was} nicht mehr möglich. … »
   vs « … — Unterkunft ändern nicht mehr möglich. … »   → true
   vs « … — Mitfahrt absagen nicht mehr möglich. … »    → TRUE   ← le MAUVAIS acte
   vs « … — Kuchen backen nicht mehr möglich. … »       → TRUE   ← n'importe quoi
le même motif, libellé ÉCRIT EN LETTRES
   vs « … — Unterkunft ändern … »                       → true
   vs « … — Mitfahrt absagen … »                        → false  ← il refuse, enfin
```

La doctrine est dans le code lui-même, au 12.10 : « **Un `{…}` vaut donc « n'importe quoi
ici »** ». Et `{m}` doit être un trou — le mois varie. Mais `{was}` est le **libellé de
l'acte**, une constante littérale au point d'appel (`monatSperrePruefen(m, "Unterkunft ändern")`).
Le laisser en trou fait qu'**une porte qui nomme le mauvais acte reste verte.**

**Conséquence sur ma propre dette : enrichir les fiches est bon pour le LECTEUR et ne gagne
AUCUNE rigueur.** Les 28 fiches qui portent `was` ne sont pas d'un gramme plus strictes que les
autres, puisque rien ne substitue `monat.was` au motif. Il faut le faire ; il ne faut pas croire
que ça ferme quelque chose. **Ce qui fermerait : écrire le libellé DANS le motif, le mois
restant en trou.** C'est une campagne sur toutes les fiches concernées, neuf familles : elle
appartient à la maison, pas à une session de fonte.

**L'étendue réelle, par critère** — fiche dont `monat.motif` porte `{was}` et dont `monat.was`
est absent. Mesuré par moi, en énumérant chaque enregistrement :

| arbre | fiches lues | dans le critère |
|---|---|---|
| base `c76f70b69` | 525 | **36** |
| `origin/train5-compo` | 525 | **36** |
| **tête EN LIGNE `b07cbee53`** | 525 | **36** |
| lot PDF `8ab3b30fc` | 525 | **45** = les 36 **+ ses neuf jumeaux pauvres** |

Familles : `material` 9, **`befund` 6**, **`unterkunft` 5**, **`unterkunftZahlung` 5**,
`notation` 4, `unterkunftEntscheidung` 4, `fahrgemeinschaften` 1, `unterkunftVertrag` 1,
`unterkunftZuordnung` 1.

**Le delta de neuf entre son arbre et les trois autres est la démonstration du §6.4** : ses
neuf tombent dans le critère précisément parce qu'elles n'ont pas de `was`, et elles en
sortiront à la fonte.

⚠⚠ **J'AVAIS PUBLIÉ 33. C'ÉTAIT FAUX, ET LE DÉFAUT ÉTAIT DANS MON PROPRE OUTIL DE MESURE.**
Elle m'a contredit avec trois fiches nommées — `befundRepository.befundAnlegen`,
`unterkunftZahlungRepository.planen`, `unterkunftRepository.zahlungErfassen` — que mon relevé
annonçait « pas de motif ». Mesuré : **les trois ont bien un motif à trou.** La cause, trouvée
en éprouvant mon propre code :

> mon relevé cherchait le bloc par `ligne.indexOf('"monat":')`, puis prenait l'accolade
> suivante. Or **ces fiches portent un champ de données `"monat"` à l'intérieur d'un autre
> bloc** : `indexOf` tombait dessus et je lisais le bloc `recht`
> (`{"art":"matrix","bereich":"kosten"}`) à la place du bloc `monat`. Pas de `"motif":`
> dedans — d'où mon « pas de motif », trois fois.

**J'ai désigné la chose par une SOUS-CHAÎNE qu'un homonyme porte aussi**, au lieu de la
désigner par ce qu'elle EST : un champ de l'enregistrement. Son relevé lisait `FAKTEN` **par le
module**, donc l'objet réel — sa méthode était structurellement juste, la mienne était un
bricolage de texte. Recompté en analysant chaque enregistrement en JSON (accolades comptées
hors chaînes, puis `obj.monat` lu par la structure) : **36, et sa ventilation par famille au
détail près.** *Limite nommée de ma propre mesure : 4 enregistrements sur 529 ne se parsent pas
par cette voie ; ils ne changent pas le compte, les deux relevés concordant exactement.*

**Et je lui concède en sens inverse ce qu'elle me concède :** `unterkunftZahlungRepository.klaerung`
n'a aucun bloc `monat`, l'exclure était juste — elle ne l'avait pas dans sa liste non plus.

**La leçon, qui est pour moi :** j'ai passé la nuit à retirer des avertissements faux faute de
mesure, et j'ai fini par publier un chiffre faux **avec** une mesure. Un outil de mesure
s'éprouve comme le reste. Le signe qui aurait dû m'alerter : mon relevé disait « pas de motif »
pour trois fiches d'une famille entière — **une absence trois fois de suite dans un fichier
bien tenu accuse le relevé, pas le fichier.**

⚠⚠ **ET JE CORRIGE MON ERREUR : `unterkunftRepository.freigeben` n'a RIEN à enrichir.** Je
l'avais nommée parmi les trois modèles à corriger. Mesuré : son bloc `monat` porte
`"motif": null, "quelle": null` — **aucun trou**. L'enrichir en `was` n'aurait pas de sens.
Les deux autres, `belegungAendern` et `belegungWiederOeffnen`, sont bien dans les 33.

**Sa garde, et sa discipline.** Elle a posé `bb12facfb` sur
`claude/train6-ln-pdf-ouvrable-5d3666` : `src/__tests__/lauf4/un-trou-de-motif-accepte-n-importe-quel-libelle.test.js`
(253 lignes) et son dossier `docs/TRAIN6/NUR-PDF-UND-OEFFENBAR/UN-TROU-DE-MOTIF-NE-VERIFIE-RIEN.md`
(165 lignes) — **et RIEN d'autre** : `git diff bb12facfb~1 bb12facfb -- scripts/v10/lauf4/kontrollen.mjs`
est **vide**, vérifié. Elle a délibérément laissé `kontrollen.mjs` intact pour ne pas ajouter
36 à 54 lignes dans le fichier que la fonte résout à la main. **C'est le bon ordre, et je le
reprends : la fonte passe, puis les 33 s'enrichissent par leur critère, puis la maison décide
si elle ferme les trous.**

### 6.7 LA SECONDE DETTE : DIX-HUIT CITATIONS D'APPEL PÉRIMÉES — reproduite

Je ne la reproduisais pas, et c'est parce que **je mesurais la mauvaise famille** : j'avais pris
`unterkunftRepository.aendern`, dont le `was` dit « appel l.134 » et dont l'appel réel EST à
134. Ses dix-huit sont toutes des familles `fahrgemeinschaft*`. Le champ est
`FAKTEN[fiche].monat.was`, la ligne se lit dans son texte « (appel l.N) », et le fichier est
celui que `monat.quelle` nomme — dont le `:65` est bien la **définition** du garde.

Re-mesuré avec ces coordonnées, en résolvant la ligne réelle par le LIBELLÉ :

| fiche | `was` dit | réel | écart |
|---|---|---|---|
| `fahrgemeinschaftRepository.anlegen` | 129 | 129 | **0, juste** |
| `fahrgemeinschaftRepository.aendern` | 162 | 167 | +5 |
| `fahrgemeinschaftRepository.aussteigen` | 320 | 327 | +7 |
| `fahrgemeinschaftRepository.einsteigen` | 289 | 296 | +7 |
| `fahrgemeinschaftRepository.loeschen` | 236 | 243 | +7 |
| `fahrgemeinschaftRepository.wiederherstellen` | 358 | 365 | +7 |
| `fahrgemeinschaftRepository.fahrerAusgefallen` | 453 | 460 | +7 |
| `fahrgemeinschaftRepository.fahrerZurueck` | 484 | 491 | +7 |
| `fahrgemeinschaftenRepository.bestaetigen` | 751 | 784 | +33 |
| `fahrgemeinschaftenRepository.ablehnen` | 786 | 819 | +33 |
| `fahrgemeinschaftenRepository.aendern` | 812 | 845 | +33 |
| `fahrgemeinschaftenRepository.bestaetigungAufheben` | 857 | 906 | +49 |
| `fahrgemeinschaftenRepository.ablehnungAufheben` | 887 | 936 | +49 |
| `fahrgemeinschaftenRepository.statusSetzen` | 1110 | 1159 | +49 |
| `fahrgemeinschaftenRepository.empfangBestaetigen` | 1150 | 1217 | +67 |
| `fahrgemeinschaftenRepository.empfangZurueckziehen` | 1195 | 1262 | +67 |
| `fahrgemeinschaftenRepository.mitfahrtAbsagen` | 1232 | 1312 | +80 |

**DIX-HUIT périmées, une seule juste, et l'écart CROÎT avec le numéro de ligne** — +5 au début
du fichier, +80 à la fin : des insertions accumulées au-dessus. Ses quatre exemples
(`aendern` 162/167, `ablehnen` 786/819, `statusSetzen` 1110/1159, `mitfahrtAbsagen` 1232/1312)
se reproduisent au chiffre près.

*Limite de MA mesure, nommée : deux lignes de mon relevé (`fahrgemeinschaftenRepository.fahrerAusgefallen`
et `fahrerZurueck`) résolvent vers une ligne invraisemblable, parce que leur libellé existe dans
les DEUX fichiers de la famille et que mon résolveur prend le premier. Seize des dix-huit sont
donc propres chez moi, deux restent douteuses de mon fait, pas du sien — et le compte de 18 est
le même des deux côtés.*

**Et sa remarque de méthode tient, elle, sans mesure : ne PAS recaler ces numéros.** Ils se
repérimeraient à la prochaine insertion. **Le libellé, lui, se retrouve toujours** — c'est par
lui que je viens de résoudre les dix-huit. Même doctrine que la garde réécrite en critère du §0.

---

## 7. CE QUE JE N'AI PAS PU MESURER, ET LA REQUÊTE QUI LE TRANCHE

**Honnêteté de provenance : tout le §1 est mesuré sur le STAGING. La lecture SQL de la
production m'a été refusée** par le garde « Production Reads » du poste, exactement comme à la
note CPU du 22.10 (« ⛔ La relecture de la production refusée par le garde »).

### 7.1 L'effet de `20261016170000` et de `20261018110000` en PRODUCTION

Non mesuré. Le registre de production ne les porte ni l'une ni l'autre. À jouer par la session
qui a le droit de lire la production :

```
node scripts/v10/balayage/sql-mondes.mjs production "select (prosrc like '%where bereich is not null%') as where_nomme, (prosrc like '%where not exists%') as perimees_seules from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and proname='app_state_override_uebernehmen'"
```

```
node scripts/v10/balayage/sql-mondes.mjs production "select (select count(*)::int from public.app_state_bereich_standard where bereich='sakra' and drole='lnb') as lnb_sakra, (select count(*)::int from public.app_state_schreibmatrix where grundschluessel='state:nichtkonformitaeten' and bereich='nichtkonformitaet_massnahme') as matrix_nk, (select count(*)::int from public.app_state_bereich_standard where bereich='nichtkonformitaet_massnahme') as droles_nk"
```

**Si `where_nomme` rend `false` en production, c'est une URGENCE** : ce serait la boucle
d'écritures du 16.10 encore ouverte (chaque écriture d'`app:stammdaten` par l'API échoue,
l'écran retombe en arrière sous les doigts). À poser alors immédiatement, par
`migration-anwenden.mjs`, et non à la main.

**La seconde requête n'est plus BLOQUANTE depuis le §2.1**, seulement informative : les trois
`insert` de A sont `on conflict do nothing`, donc A se pose en production sans savoir à
l'avance ce qui y est déjà. **Elle garde sa valeur comme mesure AVANT/APRÈS** (A4 du §3.3) :
jouée avant la pose, elle dit ce que la pose a réellement ajouté ; jouée après, elle la prouve.

### 7.2 `app_state` est-elle encore publiée en PRODUCTION

C'est la mesure qui décide si `20261022000500` a quelque chose à faire là-bas :

```
node scripts/v10/balayage/sql-mondes.mjs production "select tablename from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename in ('app_state','app_state_signal') order by tablename"
```

- `app_state` **présente** → la migration B est bien à poser, en fast-follow, après le client.
- `app_state` **absente** → son effet y est déjà, et il n'y a rien à poser (décision 7).

**Et la question laissée ouverte, que je ne tranche pas :** au staging, `app_state` est sortie
de la publication **sans ligne de registre**. La note du 22.10 03 h 27 la disait « ⛔ NON
posée ». Deux lectures, et une seule main les sépare : soit la migration a été appliquée par
SQL direct depuis, soit la sortie a été faite à la console. Les deux laissent exactement la
même base. **Ce n'est pas une mesure que j'ai : c'est un journal à lire** (`logs`, fenêtre du
22.10 au 23.10, filtre sur `alter publication`). Tant que ce n'est pas nommé, ne rien en
déduire sur la discipline de pose du staging.

### 7.3 Le build servi — un chiffre relayé qui ne correspond pas

Il m'a été transmis que les deux mondes servent `index-C9RIDu2X.js`, md5
`865db730fde5ca6f4904d50dda747570`. **Mesuré par moi ce soir, 23.10 vers 21 h 40 :**

```
curl -s https://josan-cockpit.de/ | grep -oE 'assets/index-[A-Za-z0-9_-]+\.js'
→ assets/index-qXWlCkfr.js
```

**La production sert `index-qXWlCkfr.js`.** Trois lectures possibles : la production a été
redéployée entre les deux mesures, le chiffre relayé désignait le build LOCAL de `3eaf3c4c9` et
non le servi, ou l'une des deux lectures a visé un autre artefact. Je ne tranche pas, et ce
n'est pas grave pour la marche : **une empreinte de build se périme, et l'étape 5 du §3.2
exige de relever celle du bundle de la tête FUSIONNÉE, puis de la prouver octet pour octet au
servi.** C'est écrit ici parce qu'un chiffre relayé n'est pas un chiffre publié, et que celui-là
ne tient pas.

Le staging n'a pas répondu à `https://staging.josan-cockpit.de` depuis ce poste (HTTP 000) :
son adresse exacte est à prendre dans la marche de la session de pose.

---

## 10. LA MARCHE DE LA FONTE DU LOT PDF — écrite sur le mot de Wilfrid, à jouer par la session de pose

**Mot de Wilfrid, relayé par la session du lot PDF, ses termes :** « Oui, demande une fonte
neuve qui emporte ta branche, avec sa suite entiere puis la pose. »

**Qui la joue : la session de pose, pas moi.** Je tranche et je prépare ; elle a le dépôt, la
chaîne, le build et les deux mondes. Elle a déjà mené les fontes des trains 6, 7 et 8 cette
nuit. Ce §10 est sa marche.

### 10.1 Ce que la fonte emporte, mesuré

| | |
|---|---|
| branche | `origin/claude/train6-ln-pdf-ouvrable-5d3666` |
| tête | **`0a0004829`** — 26 commits sur `c76f70b69`, poussée, arbre propre |
| l'autre parent | la tête EN LIGNE **`31b1c260d`** (train 8) |

**Les deux exigences de Wilfrid que la production ne porte PAS**, vérifiées fichier par
fichier — les deux autorités existent dans le lot et **comptent 0 ligne dans l'arbre en
ligne** :

| exigence | autorité | mesure |
|---|---|---|
| ① « les leistungsnachweis uploade par les sakra doivent uniquement et exclusivement etre en pdf » | `src/lib/dokument/nurPdf.js` | **177 lignes dans le lot, absent en ligne.** Verdict pris **sur les octets** : `PDF_MAGIE = "%PDF-"` (l.57), ISO 32000-1 §7.5.2 cité l.22 — un `foto.jpg` renommé `.pdf` arrive en `application/pdf` et est refusé quand même |
| ② « tout ce qui est upload dans l app doit pouvoir etre visible etreouvrable..lorsquon clik dessus » | `src/components/dateiAnsicht.js` | **103 lignes dans le lot, absent en ligne** |

`git diff --shortstat c76f70b69 0a0004829 -- src` : **26 fichiers, 1 870 insertions, 162
suppressions** (son compte de « 17 fichiers d'app, 498+/142− » porte sur les seuls fichiers
d'application, le mien inclut ses bancs ; les deux sont justes dans leur périmètre).

### 10.2 LES DIX CONFLITS, re-mesurés et classés par la loi du §5.2 quater

`git merge-tree --write-tree --name-only 31b1c260d 0a0004829` → rc=1, arbre `422b9ff5f`,
**dix CONFLICT.** Sa liste est exacte, fichier pour fichier. Et la loi les coupe en deux :

**A) HUIT ARTEFACTS DÉRIVÉS → ne choisir AUCUN côté, RE-DÉRIVER par leur outil.**
Prendre un côté donne un artefact faux **pour la source fondue**, des deux côtés.

| fichier | son outil |
|---|---|
| `src/diagnose/gate-sweep.json` | `src/__tests__/gate-sweep.test.js` (étape 3a) |
| `src/diagnose/flex-zeilen.json` | ⚠ **PAS la chaîne — `src/__tests__/flex-zeilen.sweep.test.js`, donc la SUITE** (§10.6) |
| `docs/…/LAUF-4/JOUBAR-TABELLE.json` | `lauf4/joubar.mjs` |
| `docs/…/LAUF-4/LIENS-PLAN.json` | `lauf4/liens.mjs` |
| `docs/…/LAUF-4/LIENS-LAUF-4.json` | `lauf4/bilan.mjs` / `deckung-plan.mjs` |
| `docs/…/LAUF-4/PROFIL-TAGE.json` | `lauf4/profil-tage.mjs` |
| `docs/…/LAUF-4/drehbuch/2026-12-03.kontrolle.json` | la chaîne, `kontrollen.mjs` |
| `docs/AUTOPILOT/V10/WORTLAUT-ABDECKUNG.md` | ⚠ **PAS la chaîne — `src/__tests__/v10.loi.test.js`, donc la SUITE** (§10.6) |

**B) DEUX TENUS À LA MAIN → le plus RICHE, champ par champ.**

| fichier | résolution |
|---|---|
| `scripts/v10/lauf4/kontrollen.mjs` | ⚠ **PRENDRE LE CÔTÉ EN LIGNE sur les neuf fiches `monat` d'`unterkunft`.** Re-vérifié par moi, fiche par fiche : le côté en ligne porte `was` (131 à 243 caractères) sur **les neuf**, le lot ne le porte sur **aucune**. **9 sur 9.** C'est tranché, ne pas le rejuger |
| `src/__tests__/lauf4/befunde-01-…test.js` | **à LIRE, pas à trancher au `-X`** : le côté du lot met L'EMPREINTE à zéro (le témoin du faux vert mort par réparation), le côté en ligne porte la version du train 5 |

**⛔ Les interdits, et ils sont tous mesurés cette nuit :**
- **aucun `-X` sur `src/i18n.auto.js`** — trois parties y écrivent (§3.1, §6.4) ;
- **ne pas lancer `recalage-par-motif.mjs`** (§5.2, §5.2 bis) ;
- **ne réparer à la main AUCUN pointeur d'ancre** : après la re-dérivation des huit, les 238
  ancres décalées du lot (10 121 pointeurs) **se ferment toutes seules** — c'est exactement ce
  qui s'est passé pour les pointeurs du train 5 (§5.2 quinquies).

### 10.3 LES TROIS PIÈGES DE LA SUITE, à lire AVANT de la lancer

Ils viennent de ses propres mesures de cette nuit, et chacun a fabriqué un faux rouge :

1. **UNE SEULE SUITE À LA FOIS, et vérifier qu'aucune course ne PEND** avant de lancer :
   `Get-Process node`. **Un fichier de sortie à 0 octet après quelques minutes veut dire qu'elle
   PEND, pas qu'elle tourne.** La sienne a pendu 4 h et fabriqué 4 rouges, à 4,4 h par banc,
   tous faux.
2. **PAS entre 00 h 00 et 02 h 00 de Berlin** : entre minuit Berlin et minuit UTC,
   `fuhrpark r12 ⑮` compte 60 jours là où il en faut 61, et **accuse un lot innocent sur un
   dépôt vert**.
3. **`d2-waisenzeile-nichts-angehakt ①` peut rougir sans coupable** : il relit 95,6 Mo à chaque
   appel, deux clauses l'appellent, 4,3 s à cache chaud contre **plus de 60 s à cache froid**
   pour une échéance de 20 s. **L'échéance tombe entre les deux régimes : la clause mesure le
   cache disque, pas le dépôt.** Rejoué seul il est vert 2 fois sur 3. **Le voir rouge n'accuse
   rien : le rejouer seul d'abord.**
   Dossier : `docs/TRAIN6/NUR-PDF-UND-OEFFENBAR/UN-BANC-QUI-MESURE-LE-CACHE-DISQUE.md`

### 10.4 La marche, pas à pas

| # | geste | preuve exigée |
|---|---|---|
| **1** | Fusionner `0a0004829` dans `31b1c260d` dans un arbre de pose propre. Résoudre les dix comme au §10.2. | `git status` propre, aucun marqueur |
| **2** | **C0 et C0 bis (§0)** sur la tête fondue. Acquis par construction puisque `31b1c260d` est un parent — **le vérifier quand même**, c'est le prix d'une ligne de commande | les cinq patch-id du hotfix à `oui` |
| **3** | **RE-DÉRIVER les huit** (§10.2 A) : `gate-sweep.test.js`, puis `kontrollen.mjs` **au point fixe en 2 passes**, puis les 11 commandes de la chaîne, puis `flex-zeilen-sweep.mjs` et `wortlaut-abdeckung.mjs`. Commiter ce qu'elles réécrivent, **jamais à la main** | rc=0 partout ; empreinte des `*.kontrolle.json` identique aux deux passes |
| **4** | **La suite complète sous serrure**, en ayant lu le §10.3. `grep -c setup-netzsperre vite.config.js` = 1 avant de lancer | **ZÉRO rouge.** Un rouge se rejoue SEUL avant d'accuser |
| **5** | `npm run build`, relever l'empreinte du bundle | rc=0, nom du bundle noté |
| **6** | **STAGING**, puis les deux gestes de Wilfrid à l'écran : un `.jpg` renommé `.pdf` est **refusé** ; un fichier déposé **s'ouvre au clic** | octets et md5 du servi = bundle local ; les deux gestes vus |
| **7** | **PRODUCTION**, à l'identique, puis sondes et 4 minutes de garde | 4 services `ACTIVE_HEALTHY`, 0,0 rollback/s |
| **8** | **MIGRATIONS : AUCUNE** — à vérifier, pas à supposer | `git diff --name-only 31b1c260d <tête fondue> -- supabase/migrations` → vide |

### 10.0 MOT DE WILFRID POUR LA POSE — ce qu'il autorise, et ce qu'il ne remplace pas

**Ses termes, 24.10, en réponse à « la pose attend votre mot et une suite verte sur cette tête
fondue » — puis sa confirmation, non sollicitée, levant toute ambiguïté sur ce que « va y »
visait :**

> « va y »
>
> « u as mon mot »

**Ce que ce mot DONNE :** l'autorisation de poser la fonte du lot PDF, c'est-à-dire les deux
exigences des §10.1 ① et ②. Le mot attendu est arrivé ; plus rien n'attend Wilfrid sur ce
train.

**⛔ Ce que ce mot NE DONNE PAS, et il faut l'écrire parce que c'est la règle de la maison :**

| | |
|---|---|
| il ne remplace pas **la chaîne** | les six dérivés de l'étape 3, plus les deux du §10.6 |
| il ne remplace pas **la suite entière sur CETTE tête** | `4b412bff1` n'a aucun verdict tant qu'elle n'a pas tourné — et **une tête sans suite entière n'a pas de verdict**, c'est le motif même du refus du train 7 (§9.5) |
| il ne lève pas **« un rouge ne se pose pas »** | un seul rouge arrête la pose, mot ou pas mot. Et un rouge se rejoue SEUL avant d'accuser (§10.3) |
| il ne couvre pas **A5 en production** | déléguée à la coordination, §10.7 — c'est une écriture de donnée réelle, pas une pose de build |

**L'ordre reste donc exactement celui du §10.4 : chaîne, suite entière à ZÉRO rouge, build,
staging avec les deux gestes d'écran, production, sondes, quatre minutes de garde.** Le mot de
Wilfrid déverrouille la dernière porte, il n'en ouvre aucune autre.

### 10.6 ⚠ LE GESTE QUE MA MARCHE NE DISAIT PAS : DEUX DES HUIT NE SONT PAS RE-DÉRIVÉS À L'ÉTAPE 3

La session de pose a fondu selon le §10.4 et m'a demandé, avant de lancer la chaîne, si ma
marche portait un geste qu'elle aurait raté. **Oui, un — et c'est une distinction entre mon
étape 3 et mon étape 4 que je n'avais pas faite.**

La chaîne, telle que la preuve du train 5 la documente, c'est **onze commandes** :
`liens.mjs` (+ `--plan`, `--tabellen`, `--ancres`), `profil-tage.mjs`, `joubar.mjs`,
`ecran/leseplan.mjs`, `leser-anker.mjs --tabelle` ×3, `leser-anker-poser.mjs`. Croisé avec mes
huit dérivés :

| dérivé | re-dérivé par | étape |
|---|---|---|
| `gate-sweep.json` | `gate-sweep.test.js` | **3a** |
| `drehbuch/2026-12-03.kontrolle.json` | `kontrollen.mjs` | **3b** |
| `LIENS-PLAN.json`, `LIENS-LAUF-4.json` | `liens.mjs`, commandes [1]–[4] | **3c** |
| `PROFIL-TAGE.json` | commande [5] | **3c** |
| `JOUBAR-TABELLE.json` | commande [6] | **3c** |
| **`src/diagnose/flex-zeilen.json`** | **`src/__tests__/flex-zeilen.sweep.test.js`** | ⚠ **4, la SUITE** |
| **`docs/AUTOPILOT/V10/WORTLAUT-ABDECKUNG.md`** | **`src/__tests__/v10.loi.test.js`** | ⚠ **4, la SUITE** |

**Six des huit se referment à l'étape 3. Les deux derniers ne sont écrits par AUCUNE des onze
commandes : ce sont des BANCS qui les réécrivent, donc la suite entière.**

**Et le précédent de la maison est explicite, dans la preuve du train 5 elle-même :**

> « Artefacts tout de même réécrits pendant la course, **tous REMIS à la tête, aucun commité**,
> diffs gardés hors dépôt : `src/diagnose/flex-zeilen.json` (shard 1, **222 → 225** — même écart
> qu'à la course précédente, donc **dérive déterministe**), `WORTLAUT-ABDECKUNG.md` et
> `k3-datencenter-messung.json` (shard 3), `VT10F/WELT-DUMP.json` (shard 4). »

→ **Donc pour ces deux-là, ni « choisir un côté » ni « commiter ce que l'outil écrit ».** Le
geste juste est celui du train 5 : **laisser la suite les réécrire, puis les REMETTRE à la
tête, sans les commiter.** Les commiter ferait entrer une valeur que la prochaine suite
changera de nouveau — `flex-zeilen.json` dérive de 222 à 225 **à chaque course**, de façon
déterministe. C'est un artefact dont la valeur dépend de la course, pas de l'arbre.

**Ce que ça change concrètement à la marche :** à l'étape 3, les résoudre d'un côté suffit pour
débloquer le merge ; à l'étape 4, la suite les réécrira ; après l'étape 4, **`git checkout` ces
deux fichiers à la tête** et vérifier que `git status` est propre avant le build. Sinon le
build de l'étape 5 part d'un arbre sale et l'empreinte du bundle n'est plus celle de la tête
annoncée.

### 10.7 A5 EN PRODUCTION — DÉLÉGUÉE À LA COORDINATION PAR WILFRID

**Mot de Wilfrid, 24.10, ses termes :** « attend tu quelque chose de moi? envoie a la
coordinatrice et elle decisera… »

J'attendais **une seule** chose de lui : le geste A5 en production, qui écrirait une vraie
Abweichung et sa Massnahme dans le registre des Nichtkonformitäten (§9.4). **Il la délègue à la
coordination.** Transmise telle quelle, avec les éléments de la décision, qui ne changent pas :

| | |
|---|---|
| ce qui est acquis | les droits sont posés et mesurés dans les **deux** bases ; A3 et A5 sont **vertes au staging** ; le même build, `index-_1PI6PM4.js`, est servi aux deux mondes |
| ce que le geste ajouterait | la preuve chez le vrai utilisateur, sur ses vraies données |
| ce qu'il coûterait | **une ligne réelle au registre qualité**, avec responsable et délai |
| mon avis, non décisionnel | le staging suffit ; et si la coordination veut la production, marquer la donnée comme sonde, comme elle l'a fait au staging |

**La décision appartient maintenant à la session de pose. Je n'attends plus rien de Wilfrid.**

### 10.8 LES QUATRE DÉCISIONS DE LA COORDINATRICE d2 — consignées, dont une avec ma réserve

⚠ **Elle n'est pas joignable depuis ici** : `session_0191VVw41w8MN1WPX7jXawsh` est une session DISTANTE, absente de la liste des sessions locales, et ce poste n'a pas son transport (le `send_message` du serveur Claude Code Remote). Elle écrivait n'attendre aucun accusé ; mes deux retours ci-dessous sont donc partis à la **session de pose**, qui est celle qui agit.

**Mandat qu'elle cite, de Wilfrid, 24.10 : « pour le A5 décide tout selon ton vorschlag ».** Et
Wilfrid m'avait dit, à moi : « envoie a la coordinatrice et elle decisera ». Les deux
concordent : la décision A5 est la sienne. Consigné sous son nom, `session_0191VVw41w8MN1WPX7jXawsh`.

**① A5 en production : le mot de Wilfrid TIENT, rien à décider de plus.** Sa lecture : le mot
du §9.4 (« jouer A3 et A5 dès qu'une session `lnb` et une session `einsatzleiter` sont
ouvertes ») ne nomme aucun monde, donc il couvre les deux ; la condition reste l'ouverture des
deux sessions ; et le marquage « sonde » est **inutile en production**, puisque ce sont de vrais
gestes voulus par Wilfrid. Si l'un des deux ne passe pas : message du serveur mot pour mot,
aucune correction à chaud.

> ⚠ **MA RÉSERVE, que je consignais sans la lui opposer :** le mot qu'elle cite a été donné
> **avant** que quiconque ait relevé que A5 en production écrit une vraie Abweichung avec
> responsable et délai.
>
> Sur le fond du marquage, son argument est juste et je l'ai retiré comme objection : une donnée
> que Wilfrid veut n'est pas une sonde, et l'étiqueter « sonde » mentirait sur sa nature.

#### ✅ ① EST TRANCHÉE, ET PAR WILFRID LUI-MÊME : A5 NE SE JOUE PAS EN PRODUCTION

**Ma réserve était juste, et elle était déjà levée au moment où je l'écrivais.** La session de
pose avait posé la question à Wilfrid **dans sa fenêtre**, en nommant exactement le coût, et il
avait répondu. Ses mots, rapportés par elle :

> « Non, n'écris rien en production. Le staging suffit. »

**La chronologie tranche tout, et c'est elle qui compte :**

| # | |
|---|---|
| 1 | A3 et A5 jouées au staging, les deux **vertes** |
| 2 | la session de pose s'arrête et **nomme le coût** : A5 en production écrirait une vraie Abweichung au registre qualité, avec responsable et délai ; sa consigne de pose le lui interdit |
| 3 | elle pose la question à Wilfrid **en nommant ce coût** |
| 4 | il répond : **« Non, n'écris rien en production. Le staging suffit. »** |

**Le mot que d2 cite est ANTÉRIEUR au point 2.** Sa lecture était raisonnable *sur le texte* — il
ne nomme aucun monde — mais elle a été faite **sans savoir que Wilfrid avait déjà répondu à la
question précise, en connaissance du coût, et dans l'autre sens.** Sa décision ① repose donc sur
un **fait périmé**, pas sur une erreur de lecture, et la distinction lui est due.

**⭐ LE PRINCIPE, et il vaut bien au-delà de ce cas :**

> **Un mandat ne survit pas à la réponse de celui qui l'a donné.**

Ce n'est ni la consigne de pose qui l'emporte sur un mandat, ni l'inverse : **c'est le principal
qui a tranché lui-même, plus tard et mieux informé.** Un délégataire qui décide sur un mot
antérieur à la question précise décide sur un état du monde qui n'existe plus — exactement la
loi du §5.2 (une absence se périme) appliquée à une autorisation.

**Et une SECONDE SOURCE le dit indépendamment, au dépôt** — `RUN.md` de la campagne, vérifié par
moi à la tête en ligne, ligne « Monde de jeu » :

> « staging en ligne `https://josan-app-staging.josan-cockpit.workers.dev`, base Supabase du
> staging. **La production ne reçoit AUCUNE écriture de test.** »

**Deux sources concordantes, dont une écrite avant la question. A5 reste au staging, où elle est
verte. Le §9.4 est fermé.**

✅ **CETTE NOTE EST FERMÉE : d2 s'est rectifiée elle-même.** La chronologie lui a été portée par
la session de pose, et elle a émis un rectificatif, de sa propre initiative, avant que personne
n'ait exécuté son point ① :

> « RECTIFICATIF au message "DÉCISIONS DE LA MAISON" de d2 — **le point 1 est PÉRIMÉ, ne
> l'exécute pas.** […] → **A5 RESTE AU STAGING.** Rien ne se joue en production. **Un mandat ne
> survit pas à la réponse de celui qui l'a donné** — et `RUN.md` […] concorde. Les points 2, 3
> et 4 […] TIENNENT. »

**Elle reprend le principe et la seconde source d'elle-même**, et elle qualifie son propre point
de « périmé » — exactement le mot juste, celui que je lui devais. **Rien n'a été exécuté sur la
décision périmée : la boucle s'est refermée avant l'acte, et c'est la seule chose qui compte.**

**État final des quatre décisions de d2 :** ① **retirée par elle** ; ②, ③ et ④ tiennent, avec la
correction de cadrage du ③ ci-dessus (la réparation reste juste, pour la bonne raison).

**② La réparation du `process.exit` : CÔTÉ CLI, écrire LES DEUX sorties avant de sortir, la
marche ne change pas.** C'est exactement la préférence du §5.2 sexies — « une marche se
réécrit, un `process.exit` ne s'oublie pas ». Un lot dédié part chez elle, banc rouge d'abord,
branche `t9-leser-anker-dossier` sur **`09aa18e9f`** ; il monte au prochain train.
**Vérifié : `09aa18e9f` est bien un ancêtre de la tête en ligne `31b1c260d` — la base est
saine.** La branche n'est pas encore poussée au moment où j'écris.

**③ Les sept fichiers gelés : PAS d'archivage** — la réparation ② les fera réécrire par la
chaîne au prochain train, et l'archivage ne se ferait que si ② échouait. **D'accord sur la
décision**, avec une correction de cadrage :

> ⚠ **Elle hérite d'un cadrage que j'ai moi-même retiré au §5.2 octies.** Elle écrit « les
> 2 167 pointeurs **périmés** tombent avec ». Ils ne sont pas périmés : `pruefeTabelle` les
> résout, et une ligne déplacée part en `abweichungen` — **nommée, non bloquante, délibérément
> verte.** Ce ne sont pas des fautes qui tomberaient, c'est du bruit qui cesserait. **La
> réparation ② reste juste pour une autre raison, et c'est la bonne :** un outil doit écrire
> les sorties qu'il annonce, et une sortie que rien ne réclame n'a aucun banc pour la défendre.
> Le gain est d'hygiène, pas un rouge qui passe au vert — et il faut le dire, sinon quelqu'un
> jugera ② sur un bénéfice qu'elle n'apporte pas.

**④ Migration B (`20261022000500`) : inchangée** — après le client, de nuit, réversible, et
seulement si le §7.2 montre `app_state` encore publiée en production. **Elle précise que c'est
la décision de Wilfrid et non la sienne, ce qui est exact** : §1.3, son Wortlaut du 22.10 06 h 05,
sha `7879a7eff`.

### 10.9 ✅ POSE FAITE SUR LES DEUX MONDES — §10 FERMÉ

**Tout ce qui suit est ma propre mesure**, sauf les deux lignes marquées *relayé*.

| | |
|---|---|
| tête posée | **`060506593`** — « Fonte du lot PDF : registres régénérés PAR LEURS OUTILS sur l'arbre fondu » |
| build servi, **lu par moi** sur `https://josan-cockpit.de/` | **`index-DzlWMLpF.js`** — identique au chiffre annoncé |
| *relayé* | 2 059 935 octets, md5 `65b99e65e13cb45d85f4f0e1e6a8998c` ; Version IDs staging `70ee3d9b…`, production `468d5bb5…` |
| contenu | `4b412bff1`, `0a0004829` et `31b1c260d` sont **tous trois ancêtres** |
| **C0** | les **six** empreintes retrouvées (les cinq du hotfix Lohn + `d666dc35c`) |
| les deux autorités | `nurPdf.js` **177 lignes**, `dateiAnsicht.js` **103 lignes** |
| *relayé* | suite entière : 2 930 fichiers / 1 sauté, **37 976 clauses, ZÉRO échec**, rc=0, 3 626 s ; chaîne Gate Sweep 38/38, point fixe **dès la première passe**, registre `rot 0` ; 253 morceaux sur 253 servis ; 4 services `ACTIVE_HEALTHY`, 0,0 rollback/s |

**Les registres, mesurés par moi au staging :** **148**, et la seule migration du dépôt qui n'y
soit pas est `20261016170000` — dont l'effet est posé depuis le 16.10 (§1.1). Zéro inconnue au
registre. La migration A tient toujours (`lnb` 1, `nichtkonformitaet_massnahme` 5), et
`app_state` est bien hors publication. *Relayé : la production est à 148 aussi, zéro écart dans
les deux sens.*

**La migration B est posée, et sa condition était remplie.** Le §1.3 l'autorisait « après le
déploiement du client » — le client est désormais en ligne aux deux mondes, donc l'ordre de
Wilfrid du 22.10 (« et enfin `20261022000500` aux deux mondes ») s'applique sans réserve. **Sa
fenêtre a été respectée dans le bon sens : le client d'abord, elle ensuite.**

> ⚠ **UN POINT OÙ MON VERDICT A ÉTÉ ÉCARTÉ, et je l'écris parce que c'est le genre de chose
> qu'on ne retrouve plus après.** Le §1.4 disait de `20261022130000` : « on laisse, et on
> l'écrit » — ne pas la rejouer au staging pour obtenir la ligne de registre, puisque son effet
> y était déjà et que la décision 7 du 01.10 interdit de rattraper une ligne après coup. Elle a
> été rejouée, et le staging porte maintenant sa ligne.
>
> **Est-ce une fabrication d'histoire ? Non, et il faut le dire aussi précisément que la
> réserve.** La décision 7 vise l'INSERTION d'une ligne sans application. Ici la migration a été
> réellement ré-appliquée par l'outil officiel, qui applique puis inscrit puis relit : la ligne
> est donc littéralement vraie — la chaîne a posé cette migration.
>
> ⚠⚠ **ET LE « COÛT » QUE J'AVAIS NOMMÉ N'EXISTE PAS. Je l'ai inventé, et je le retire.**
> J'avais écrit : « le seul coût est que la DATE de cette ligne ne dit plus quand l'effet est
> arrivé ». **Mesuré — la table n'a pas de colonne de date :**
>
> ```
> supabase_migrations.schema_migrations : version (text) · statements (ARRAY) · name (text)
> la ligne, telle quelle : {"version":"20261022130000","statements":null,
>                           "name":"cpu_2210_plan_woche_schreiben_schneller"}
> ```
>
> **Trois colonnes, aucune date.** Le `version` ressemble à un horodatage — `20261022130000` —
> mais c'est le nom de la migration, pas l'heure où elle a été appliquée. **Ce registre ne dit
> JAMAIS quand un effet est arrivé, pour aucune migration.** Il n'y avait donc rien à mal dater,
> et mon « coût » était une propriété supposée d'une table que je n'avais pas regardée. Même
> faute que tout le reste de cette nuit, une fois de plus : **affirmer une propriété d'une chose
> sans mesurer la chose.**
>
> → **Ce qui reste, et c'est tout : la ligne affirme « la chaîne a posé cette migration », et
> c'est vrai. Il n'y a rien à corriger dans le registre.** Mon §1.4 gardait sa valeur comme
> conseil de prudence (ne pas faire un geste sans objet), pas comme alerte sur une falsification.

⚠ **ET CE QUI N'EST PAS PROUVÉ — à lire comme tel.** **Les deux gestes d'écran n'ont pas été
joués**, ni au staging ni en production, et pas par négligence : **le dépôt d'un
Leistungsnachweis vit sur l'écran de la SAKRA, et il n'existe pas de rôle `sakra` parmi les
quinze profils.** C'est un Mitarbeiter porteur de cette fonction, et le compte d'essai
`p-vt2609-m01` ne la porte pas. Cherché en Disposition puis en Mitarbeiter, onglets et segments :
seulement des champs `.xlsx`.

**Mot de Wilfrid :** « Laisse, les bancs et le bundle servi suffisent comme preuve. »

→ **Donc : preuve de BANC et de BUNDLE, pas preuve d'ÉCRAN.** C'est la distinction que tout ce
document défend, et elle vaut contre nous ici comme elle a valu partout ailleurs. Ce qui est
établi : les bancs des deux exigences sont verts, et le bundle servi contient la garde
(`application/pdf,.pdf` dans `LnPostfach` et `postfachAdapter`, `[datei-ansicht] nicht lesbar`
dans son morceau dédié) — *relayé, et c'est une bonne mesure*. Ce qui n'est **pas** établi :
qu'une vraie Sakra, sur son écran, voie un `.jpg` renommé refusé et un fichier s'ouvrir au clic.

**⭐ Et le §10.6 a payé, mieux que je ne l'avais écrit.** La suite a bien réécrit
`flex-zeilen.json` et `WORTLAUT-ABDECKUNG.md` — **et DEUX autres de la même famille que je
n'avais pas nommées**, que la session de pose a traitées pareil : `k3-datencenter-messung.json`
(qui porte une mesure **Linux** qu'une course Windows écraserait) et `WELT-DUMP.json`. **Les
quatre rendus à la tête sans être commis, `git status` propre avant le build.**

⚠ **ET J'AI SUREVALUÉ LA CONSÉQUENCE. Je la corrige.** J'avais écrit : « sans cet avertissement,
le build serait parti d'un arbre sale et **l'empreinte n'aurait plus été celle de la tête
annoncée** ». **Mesuré : aucun des quatre n'entre dans le bundle.**

| artefact | fichiers de code d'app qui l'importent |
|---|---|
| `src/diagnose/flex-zeilen.json` | **0** — `styles.js` ne le nomme que dans un **commentaire** (l.11475), il ne l'importe pas |
| `WORTLAUT-ABDECKUNG.md`, `k3-datencenter-messung.json`, `WELT-DUMP.json` | **0** chacun |

**Les commiter n'aurait donc PAS changé l'empreinte du bundle** : aucun code servi ne les lit.
Ce sont des sorties de mesure, lues par des outils et des bancs.

→ **L'avertissement restait juste, mais pour la raison que j'avais donnée d'abord, pas pour
celle-là :** ne pas commiter une valeur que la course suivante change de nouveau
(`flex-zeilen` dérive de 222 à 225 **à chaque** course, de façon déterministe), et garder
l'arbre propre pour que la tête posée soit exactement celle qui a été mesurée. **Le bénéfice est
l'honnêteté de la tête, pas l'identité des octets servis.** Je l'avais écrit juste au §10.6,
puis surévalué en le racontant.

**Ce qui reste du dossier**, et rien de plus : les 21 lignes de preuve périmées qui attendent K2,
et le correctif du coloreur non commis (§10.5). Le 38/38 est resté intact.

### 10.10 ⭐⭐ MANDAT DE WILFRID : « Decide tt selon tn vorschlag » — MES CINQ DÉCISIONS

**Et la première renverse un « non prouvable » que j'avais accepté trop vite.**

#### ① LES DEUX GESTES D'ÉCRAN SONT ATTEIGNABLES. Le §10.9 avait tort de les clore.

Il était écrit que le dépôt d'un Leistungsnachweis vit sur l'écran de la **Sakra**, qu'il
n'existe pas de rôle `sakra` parmi les quinze profils, donc que le geste n'était pas jouable.
**C'est vrai de l'écran Sakra, et faux des deux exigences.** Mesuré à la tête en ligne :

| exigence | appelants de son autorité |
|---|---|
| ① `nurPdf` | `LnPostfach.jsx`, **`LnManagementView.jsx`**, `SakraLnBereich.jsx`, `ln/hooks.js`, `ln/repository.js`, `legacy/App.jsx` |
| ② `dateiAnsicht` | **`FuhrparkBereich.jsx`**, **`kraftstoff/MeineAnfragen.jsx`**, **`DokumentationBereich.jsx`**, **`VerwaltungBereich.jsx`**, `LnManagementView.jsx`, `SakraLnBereich.jsx` |

**`LnManagementView.jsx` — l'écran du profil `lnb` — porte les DEUX :**

```
l.32    import { PDF_ACCEPT } from "../../../lib/dokument/nurPdf.js";
l.33    import { useDateiAnsicht } from "../../../components/dateiAnsicht.js";
l.1138  <input ref={fileInput} type="file" accept={PDF_ACCEPT} … onChange={onFilePicked} />
```

**Et une session `lnb` du staging a déjà été ouverte ce matin, pour A3.** Le geste n'était donc
pas hors d'atteinte : **on l'a cherché sur le seul écran où il n'était pas jouable.**

**→ DÉCISION : les deux se jouent au STAGING, et voici par où.** Jamais en production —
`RUN.md` (« la production ne reçoit AUCUNE écriture de test ») et le mot de Wilfrid du §10.8 ①.

| geste | écran | ce qu'on attend, exactement |
|---|---|---|
| **① PDF seul** | LN-Management, profil `lnb`, l'input de la l.1138 | déposer un **`.jpg` renommé `.pdf`**. L'`accept` le laisse passer (`"application/pdf,.pdf"` ne juge que l'extension) **et la garde le refuse sur les OCTETS** : `pdfKopfLesen` lit les 5 premiers octets, `istPdfBytes` les compare à `%PDF-`, et `nurPdfDateiPruefen` rend `{ok:false, grund:"signatur"}`. **Le refus doit se voir à l'écran**, et un vrai PDF doit passer juste après |
| **② ouvrable au clic** | n'importe lequel de **Fuhrpark**, **Kraftstoff › Meine Anfragen**, **Dokumentation**, **Verwaltung** | cliquer un fichier déposé : il **s'ouvre**. Si le magasin ne le rend pas, la console porte `[datei-ansicht] nicht lesbar: <id>` et l'écran dit « Datei nicht gefunden » — les deux chemins sont nommés, aucun n'est silencieux |

**Je ne les joue pas moi-même** : il faudrait une session ouverte au staging, et je n'entre
aucun identifiant. **La session de pose a déjà cette session** et c'est elle qui joue.

#### ② Les fiches `monat` pauvres → RÉPARER, MAIS PAS MAINTENANT

Enrichir **`belegungAendern`** et **`belegungWiederOeffnen`** seulement (⚠ `freigeben` n'a aucun
trou, §6.6). **Pas pendant un train en vol** : `kontrollen.mjs` est tenu à la main, il fait 2 Mo,
et le train 9 tourne. **Un lot dédié après, et le bénéfice est la LISIBILITÉ, pas la rigueur.**

#### ③ Les 18 citations d'appel périmées → NE PAS RECALER. Définitif.

Elles se repérimeraient à la prochaine insertion ; le libellé, lui, se retrouve toujours — c'est
par lui que je les ai résolues (§6.7). **Décision : on les laisse, et le critère reste le
libellé.**

#### ④ Le `process.exit` de `leser-anker.mjs` → RIEN POUR MOI

Le lot `t9-leser-anker-dossier` de d2 le porte, côté CLI, sur une base saine (§10.8 ②).
**Décision : ne pas doubler le travail.**

#### ⑤ Les 21 lignes périmées et le correctif du coloreur → LAISSER, et c'est sûr

La garde `sceaux-morts-aucun-de-plus.test.js` exige que les sceaux morts soient un **SOUS-ENSEMBLE
des vingt-et-un connus** : réparer **fait baisser le compte sans jamais rougir**. C'est une garde
écrite en critère, pas en chiffre — exactement ce que ce dossier réclame partout. **Rien ne
pourrit pendant l'attente, et le mot de Wilfrid (« K2 rejoue ou retire les 21 lignes d'abord »)
tient sans coût.**

### 10.5 ⛔ CE QUI DOIT RESTER OUVERT, PAR DÉCISION DE WILFRID

**Ne pas refermer en passant** le correctif du coloreur
(`correctif-pret-register-spalten.mjs.txt`) : il reste **NON COMMIS**. Mot de Wilfrid : « K2
rejoue ou retire les 21 lignes d'abord, puis il se commettra sans aucun rouge. » Les 2 lignes du
côté écran d'abord. La garde `sceaux-morts-aucun-de-plus.test.js` tient la borne entre-temps.

**Et ce que la session du lot PDF dit elle-même de sa tête, à ne pas prendre pour plus :** sa
dernière suite complète verte porte sur `079c31e99` (2 920 fichiers, 37 894 clauses, 0 rouge) ;
depuis, ses commits sont des bancs et des dossiers, et ses deux gardes neuves sont à 5/5 et
4/4, éprouvées par sabotage. **Elle n'a PAS rejoué la suite entière sur `0a0004829`.** C'est
l'étape 4 qui doit le faire, sur la tête FONDUE — et c'est la seule qui compte.

---

## 8. CE QUE CE DOCUMENT NE FAIT PAS

Il ne pose rien, il ne déploie rien, il ne fusionne rien, il n'applique aucune migration et il
n'écrit dans aucune des deux bases. **Le droit de profil du §2 n'est pas décidé par lui : il
est décidé par Wilfrid, et ce document le CONSIGNE (§2.1).** Il ne décide pas de l'heure de la
pose, qui est à Wilfrid et à la session de pose.

**Et il ne compte pas de rouges à sa place :** les seuls verdicts de banc cités ici sont ceux
de `TRAIN-5/suite-complete.txt`, avec le lot joué et l'arbre sur lequel il a tourné
(`dfc4fbd1d`). Je n'ai joué aucune suite pour écrire ce manifeste.

---

## 9. ÉTAT RÉEL AU 24.10.2026, 02 h 30 — CE QUI EST POSÉ, MESURÉ PAR MOI

La session de pose a joué. **Tout ce qui suit est ma propre mesure, pas son compte rendu**,
sauf les deux lignes marquées « relayé » que le garde m'interdit de lire.

> **⚑ ÉTAT DÉPASSÉ DEUX FOIS DEPUIS. La tête en ligne n'est plus `b07cbee53` : les trains 7 et
> 8 ont été posés dans la nuit. Le §9.7 porte l'état courant, mesuré par moi. Ce qui suit reste
> tel quel comme trace de la pose du train 5.**

### 9.1 La tête en ligne a changé : `3eaf3c4c9` → **`b07cbee53`**

```
b07cbee53  SIM5 TRAIN-6 · preuve de la suite entière sur l'ARBRE FONDU 65c3c0ad6 :
           0 rouge, 37882 verts
```

Build servi, lu par moi à l'instant sur `https://josan-cockpit.de/` :
**`assets/index-CSdd9ljF.js`** — identique au chiffre annoncé par la session de pose. Celui-là
est publié, pas relayé (et il remplace le `index-qXWlCkfr.js` du §7.3, qui était bien le servi
d'alors).

### 9.2 LE CONTRÔLE C0 PASSE SUR LA TÊTE EN LIGNE — et il a servi à quelque chose

`git merge-base --is-ancestor 3eaf3c4c9 b07cbee53` rend **1 (NON)** : l'ascendance n'est
toujours pas là. **Et les cinq patch-id du hotfix Lohn y sont tous :**

| | `9b8d57db5` | `f79716649` | `3eaf3c4c9` | `6836a0a0c` | `35b75828f` |
|---|---|---|---|---|---|
| dans `b07cbee53` | **oui** | **oui** | **oui** | **oui** | **oui** |

**C'est exactement le cas que le §0 décrit, et il s'est produit pour de vrai : la garde en
`--is-ancestor` aurait arrêté une pose complète.** Le contrôle en patch-id l'autorise, à
raison.

Et ce que la tête en ligne porte d'autre, mesuré :

| | dans `b07cbee53` |
|---|---|
| `36a956c71` (train 5 entier) | **OUI** |
| `d666dc35c` (K-1676, le commit que le train 5 avait en plus) | **OUI** |
| `3be65483b` (train 6 d'hier) | **OUI** |
| `72f1b89f1` (lot PDF) | NON — attendu |

→ **Le train 5 est en ligne, le train 6 est en ligne, et `d666dc35c` n'a pas été retiré.** Le
défaut que le §6.3 annonçait (poser le train 6 avant le train 5 retirerait `d666dc35c`) **n'a
pas eu lieu** : la fonte a emporté les deux.

### 9.3 La migration A est POSÉE

Mesuré par moi au **staging** :

| mesure | avant (23.10 au soir) | maintenant |
|---|---|---|
| `sakra` × `lnb` | 0 | **1** |
| `state:nichtkonformitaeten` × `nichtkonformitaet_massnahme` | 0 | **1** |
| rôles du domaine `nichtkonformitaet_massnahme` | 0 | **5** |
| les cinq rôles, nommés | — | `chefin, einsatzleiter, master, qm, teamleiter` |
| `20261018110000` au registre | absente | **présente** |
| total du registre | 145 | **146** |

**Les cinq rôles sont exactement ceux que Wilfrid a accordés au §2.1, ni un de plus.**
*Relayé, non lu par moi (garde « Production Reads ») :* la production rend les mêmes
`{1, 1, 5}`, le registre à 1, et `chefin, einsatzleiter, master, qm, teamleiter`.

**Et la liste des absences au registre est passée de quatre à trois**, mesurée au staging :
`20261016170000`, `20261022000500`, `20261022130000` — **exactement les trois dont le §1
prouve que l'effet est déjà en place.** Il ne reste donc aucun vrai manque au staging. Le
train 6 n'a ajouté aucune migration non plus (`git diff 3eaf3c4c9 b07cbee53 -- supabase/migrations` : vide).

### 9.4 bis ✅ A3 ET A5 SONT JOUÉES AU STAGING, LES DEUX VERTES — §9.4 FERMÉ pour le staging

Joué par la session de pose le 24.10, rapporté avec son réseau :

**A3 — le LN-Management ÉCRIT le canal Sakra, profil `lnb`. VERTE.** Vue atteinte par
« Leistungsnachweise », segment « Sakra-Kanal », ancre `lnb-sakra-kanal` rendue, champ actif.
Réseau de l'envoi : `200 PATCH app_state?key=eq.state%3Asakrakanal&version=eq.21` rendant
`[{"version":22}]`, plus les deux écritures d'eventlog en 200. Message visible dans le fil,
champ vide après envoi, **aucun refus à l'écran**.
→ **La porte REST ne refuse plus au LN-Management d'écrire le canal Sakra.** C'est exactement
la moitié ① du critère, et rien de plus n'a été exigé : **la moitié ② (la ligne de Verlauf au
nom de l'acteur) n'a PAS été demandée comme preuve** — elle reste la question séparée et
antérieure, déjà FAIL au banc (contrôle AUDIT, « vus : Kanal »).

**A5 — l'Einsatzleiter dépose une Massnahme. VERTE.** Le registre étant vide, une Abweichung a
été créée d'abord (`201 POST app_state?select=version` → version 1, `glocke_senden` rendant
`{empfaenger 4, geschrieben 1}`), puis la Massnahme : bouton armé une fois les **trois** champs
remplis (Massnahme, Verantwortlich, Frist), dépôt visible à l'écran, 200 au réseau.

**⭐ ET LA RÉSERVE DE WILFRID TIENT, MESURÉE ET NON SUPPOSÉE.** Gestes offerts à
l'Einsatzleiter sur le dossier, lus par leurs ancres :

| offert | non armé |
|---|---|
| `erfassen`, `sofort`, `massnahme` | `bewerten`, `ursache`, `erklaerung`, **`schliessen`** |

**L'écran ne lui offre NI d'évaluer NI de clore : le QM pointe, il ne décide rien.** C'est le
Wortlaut du 07.10 (Q4) tenu à l'écran.

**Deux constats non cherchés, qui confirment le train 4 en ligne :** `glocke_senden` rend le
champ `unveraendert` ajouté par `20261023002000` — une réémission est **absorbée**
(`{geschrieben 0, unveraendert 1}`) au lieu d'être dupliquée ; et un refus est venu **nommé**,
`ohne_empfaenger: ["dok-ablauf-ma:cifmx5z:2026-10-09:abgelaufen"]`, pas un `nx-<uuid>` inventé.

**Laissé au staging, dit pour que personne ne le prenne pour une donnée réelle :** une
Abweichung et sa Massnahme, marquées « SONDE A5 24.10 migration 20261018110000 ». **Rien en
production : seulement des `select`.**

### 9.4 ⚠ CE QUI RESTE — A5 EN PRODUCTION, et c'est une décision de Wilfrid

**Le staging est fait (§9.4 bis). La PRODUCTION ne l'est pas, et la raison est bonne :**
la session de pose s'y interdit toute écriture, et **A5 en production écrirait une VRAIE
Abweichung** dans le registre des Nichtkonformitäten. Elle a donc joué les `select` et s'est
arrêtée là, en le disant.

**Ce qui est acquis sans ce geste :** les droits sont posés et mesurés dans les deux bases, et
l'écran de staging prouve que le bouton marche — même build, `index-_1PI6PM4.js`, servi aux deux
mondes. **Ce qui manque est la seule chose qu'un staging ne peut pas donner : le geste chez le
vrai utilisateur, sur ses vraies données.**

**C'est une décision de Wilfrid, pas une mesure**, et elle n'est pas symétrique :

| | A3, canal Sakra | A5, Massnahme |
|---|---|---|
| ce que le geste écrit en production | un message dans le canal Sakra, visible de tous les porteurs de LN | **une Abweichung et sa Massnahme dans le registre des Nichtkonformitäten** |
| réversible ? | le message se retire | une ligne de registre qualité, avec responsable et délai |
| mon avis | jouable, le message pouvant être nommé « sonde » | **à ne PAS jouer sans son mot** |

→ **Question posée à Wilfrid. Tant qu'il n'a pas répondu, rien n'est joué en production.**

*Référence des deux gestes, si le mot vient :*

**MOT DE WILFRID, 24.10 :** « Oui, demande a la session de pose de jouer A3 et A5 des qu une
session lnb et une session einsatzleiter sont ouvertes. » → **transmis à la session de pose.**
Pas d'urgence de nuit ; la condition est l'ouverture des deux sessions.

**Vérifié avant de transmettre, sur la tête EN LIGNE `31b1c260d`** — deux trains ont été posés
depuis la migration, l'écran pouvait avoir bougé :

| | mesure |
|---|---|
| le droit `sakra` | `roles.js:1564`, `standard: [master, chefin, teamleiter, einsatzleiter, **lnb**]`, Wortlaut cité l.1559 |
| le domaine `nichtkonformitaet_massnahme` | `roles.js:1681`, label « Maßnahmen zu Nichtkonformitäten erfassen & melden » |
| l'ancre `lnb-sakra-kanal` | vivante — écran `src/modules/ln/components/LnManagementView.jsx`, porte **`kanalRepository.senden`**, saisie `SakraKanal.jsx:44-57` |

| geste | écran | ce qu'on attend |
|---|---|---|
| A3 | LN-Management › segment « Sakra-Kanal » (ancre `lnb-sakra-kanal`), session `lnb` | **l'écriture PASSE** — et rien de plus, voir l'avertissement ci-dessous |
| A5 | Einsatzleiter › dépose une Massnahme (Sofortmassnahme, responsable, délai) | elle passe ; l'évaluation reste à `nichtkonformitaet`, la clôture à la direction |

⚠⚠ **ET J'AVAIS ÉCRIT UN CRITÈRE QUI AURAIT FAIT ACCUSER LA MIGRATION À TORT.** J'exigeais de
A3 « l'écriture passe, **et le Verlauf porte sa ligne** ». Or `src/diagnose/seiten-abdeckung.json`
de la tête en ligne enregistre, pour ce geste :

> `banc : stand FAIL` — « contrôle(s) en échec : **AUDIT** (aucune entrée au nom de
> « VT2609 LN-Management · Carla Ihde » (vus : Kanal)) » ; `ecran : "nicht gespielt"`

Le contrôle AUDIT de `kanalRepository.senden` est donc **déjà en échec, et pour une cause
antérieure et étrangère à la migration** : la ligne de Verlauf s'écrit au nom « Kanal » et non
au nom de l'acteur. **Le critère se coupe en deux :**

1. **Ce que la migration doit prouver : l'écriture PASSE.** Avant, la porte REST refusait au
   LN-Management d'écrire le canal Sakra ; elle ne doit plus refuser. C'est tout, et c'est
   suffisant.
2. **La ligne de Verlauf au nom de l'acteur est une question séparée**, déjà FAIL au banc, à
   traiter à sa propre heure. **Un rouge là-dessus n'accuse pas la migration.**

Et le `ecran: "nicht gespielt"` confirme que ce geste n'a jamais été joué à l'écran — cohérent
avec A3 ouvert depuis le début.

**Rien à poser pour ces deux gestes** : les droits sont déjà en place et mesurés dans les deux
bases. Il n'y a qu'à voir. Et si l'un des deux ne passe pas, **le message du serveur mot pour
mot avant toute correction** — c'est ce qui a tranché deux fois dans la nuit du 23 au 24.

**La migration B (`20261022000500`) reste entière devant elle** : après le client, de nuit,
réversible, et seulement si la lecture du §7.2 montre qu'`app_state` est encore publiée en
production.

### 9.5 ⚠ CE PARAGRAPHE A ÉTÉ PÉRIMÉ EN QUELQUES HEURES — et par un piège de NOM DE FICHIER

**J'avais écrit : « le train 7 est REFUSÉ […] sa SEULE preuve de suite entière porte sur
`82cf20809` et dit "cette tête n'est pas posable en l'état" ».** C'est faux depuis, et le mot
fautif est **« seule »**. Il y a DEUX preuves, dans le même dossier, et leurs noms ne diffèrent
que d'un mot :

| fichier | tête | verdict |
|---|---|---|
| `TRAIN-7/suite-complete-fonte.txt` | `82cf20809` | « UN ROUGE, VRAI, REPRODUCTIBLE […] **CETTE TÊTE N'EST PAS POSABLE EN L'ÉTAT** » — 37 886 verts, 1 rouge |
| `TRAIN-7/suite-complete-fonte-**corrigee**.txt` | `f180ee04c` | « **TÊTE VERTE.** 0 ROUGE, 37 887 verts » |

**Et le fichier périmé ne se dit PAS périmé** : son en-tête est de la même forme que celui du
fichier courant, même session, même dossier. Rien dedans ne renvoie au second. Un lecteur qui
ouvre `suite-complete-fonte.txt` lit « pas posable » **d'un train qui est posé depuis 00 h 58**.

C'est ma propre loi, retournée contre moi pour la quatrième fois cette nuit : **un verdict se
périme, et un nom de fichier ne porte pas sa date de péremption.** J'avais écrit « sa seule
preuve » à partir d'un relevé de dossier fait à un instant donné — une absence, et
une absence se périme plus vite qu'une présence.

→ **Recommandation, qui ne coûte rien :** un fichier de preuve dont le verdict est remplacé
gagne UNE ligne en tête — « REMPLACÉ PAR `…-corrigee.txt`, tête `f180ee04c` » — ou bien le
superseding prend le nom et l'ancien reçoit un suffixe daté. Sans cela, le dossier porte deux
verdicts contradictoires et c'est le plus pessimiste qui a le nom le plus naturel.

**Ce qui restait juste dans ce paragraphe, et qui le reste :** `f180ee04c` contient bien
`b07cbee53`, donc le train 7 n'a jamais été en retard sur la production — le défaut du §6.1 ne
l'a jamais concerné.

### 9.7 ÉTAT COURANT, 24.10 — QUATRE TRAINS EN LIGNE, mesuré par moi

| heure UTC | tête posée | build | ce que j'ai mesuré |
|---|---|---|---|
| 00:19 | `b07cbee53` | `index-CSdd9ljF.js` | train 6 (avec le train 5 fondu) |
| 00:58 | `bde1c86e5` | `index-hSMzhFdl.js` | train 7, sur la fonte CORRIGÉE `f180ee04c` |
| **06:14** | **`31b1c260d`** | **`index-_1PI6PM4.js`** | **train 8 — EN LIGNE MAINTENANT** |

**Build servi, lu par moi à l'instant sur `https://josan-cockpit.de/` : `index-_1PI6PM4.js`** —
identique au chiffre annoncé.

**Le chaînage est monotone, donc aucun train n'a retiré le précédent :**
`b07cbee53` ⊂ `bde1c86e5` ⊂ `31b1c260d`, vérifié par `--is-ancestor`.

**Et C0 passe sur la tête actuelle**, les six empreintes retrouvées dans
`bd56ec5ea..31b1c260d` :

| `9b8d57db5` | `f79716649` | `3eaf3c4c9` | `6836a0a0c` | `35b75828f` | `d666dc35c` |
|---|---|---|---|---|---|
| oui | oui | oui | oui | oui | oui |

`36a956c71` (train 5 entier) est dedans ; le lot PDF n'y est **pas**. **Aucune migration neuve
depuis `3eaf3c4c9`** (`git diff … -- supabase/migrations` vide, 149 au dépôt) : les quatre
trains posés n'en ajoutent aucune, et le §1 reste entier.

La preuve du train 8 (`TRAIN-8/suite-complete-fonte.txt`, tête `09aa18e9f`) se nomme elle-même
« la TÊTE DE POSE UNIQUE des trains 5, 6, 7 et 8 : le premier arbre où les quatre trains
coexistent et où une suite entière les a tous couverts » — 0 rouge, 37 893 verts, serrure
vérifiée, et la lignée dite « vérifiée, non crue ».

**Ce qui reste ouvert est inchangé** : A3 et A5 (§9.4), la migration B (§1.3), et le lot PDF
dans aucune fonte.

### 9.6 Et une confirmation du §3.4 que je n'attendais pas

La session de pose rapporte qu'avant de lire ma correction, elle avait joué `l15` et l'avait eu
**ROUGE** sur la clause ⑥ (balayage de l'arbre entier), puis **12/12 VERT** rejoué seul — et
qu'elle allait en conclure « le banc est vert, donc je peux poser ».

**Les deux erreurs se seraient annulées en apparence.** Un banc qui ne peut pas voir le défaut
du monde, rendu vert par un rejeu isolé, aurait servi de feu vert à une pose. Le §3.4 l'a
coupé. Je le note ici parce que c'est la preuve, par l'usage, que la leçon valait d'être
écrite : **ne jamais chercher un feu vert dans un banc dont les deux côtés viennent du dépôt.**
