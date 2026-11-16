# ABW-S013-S017-S019-S020-PERSISTANCE — correctif

> # ⚠ PRÉMISSE RÉTRACTÉE, CONCLUSION MAINTENUE
>
> **À lire avant tout le reste.** Ce dossier reste valable, et son correctif
> reste bon — mais **le défaut qui l'a motivé n'existe pas tel qu'il est
> décrit ici.**
>
> · **CE QUI EST RÉTRACTÉ — la prémisse, c'est-à-dire le ROUGE.** « L'écriture
>   ne part jamais / zéro requête réseau » est **NON REPRODUCTIBLE**. Mesuré
>   au staging le 25.10 : le geste **part et aboutit** — `PATCH
>   /rest/v1/app_state` clef `state:verwaltung` → **200**, toast « ✓ Dokument
>   gespeichert », document retrouvé après rechargement complet. Les mesures
>   qui avaient conclu au contraire **abandonnaient après 1,5 s ou 4 s**,
>   alors que le geste met de 20 s à 135 s. Le rouge n'était pas un défaut :
>   c'était une échéance trop courte.
>
> · **CE QUI EST MAINTENU — la conclusion, c'est-à-dire le CORRECTIF.** Il
>   ferme un trou **réel et prouvé au banc** : une lecture qui ne répond
>   jamais garait la file d'écriture d'une clef pour toujours, en silence
>   (4 rouges / 6 verts sans lui, 10 verts avec). Ce trou existe
>   indépendamment de cet écart. L'autorité de ce maintien est le **§4 de
>   `REMESURE-25-10/KW45/06-TEMPS4-CORRECTION.md`**, qui l'écrit en toutes
>   lettres : « il ferme un trou réel et prouvé au banc […] et il reste bon à
>   ce titre — mais il ne faut pas le présenter comme le correctif de cet
>   écart-ci ».
>
> · **CE QU'IL NE FAUT PAS EN CONCLURE.** Ce correctif n'a pas débloqué le
>   geste, et on ne peut pas prétendre qu'il l'ait fait : aucune mesure
>   d'avant n'a jamais attendu assez longtemps pour le savoir.
>
> · **OÙ EST LE VRAI SUJET.** Au registre (`COUVERTURE-25-10.json`), l'écart
>   `ABW-S013-S017-S019-S020-PERSISTANCE-RECONFIRME-24-10` est **fermé NON
>   REPRODUCTIBLE** et remplacé par
>   `ABW-S013-VERWALTUNG-LATENZ-EXTREME-25-10` — « latence extrême et
>   variable de l'écriture Verwaltung » (~20 s / 111 s / 135 s au **staging** ;
>   **production non mesurée**). Sa cause est mesurée en octets par le
>   **temps ⑤ bis** (`REMESURE-25-10/KW45/09-TEMPS5B-BLOQUE-OU-ATTEND.md`,
>   `sim5-kw45-deblocage@d0e6fd054`) : **ni `storage.js`, ni la file par
>   clef** — le fil n'est pas bloqué (dérive médiane 0 ms sur 1 190
>   battements) et le serveur est rapide (~108 ms). C'est le **VOLUME** :
>   133,0 Mo de corps de requête pour un seul geste, dont **129,2 Mo (97 %)**
>   sur `state:eventlog_archiv_tag_<jour>`, l'archive du jour du journal,
>   **réécrite entière à chaque ligne**.
>
> *Bandeau posé par le lot `lot-file-cliente-latenz` (25.10), qui instruit
> cette latence-là.*


> ## ⚠ AMENDEMENT DU 25.10 — mesuré par le geste sur staging, correctif en ligne
>
> **⚠ PRÉMISSE RÉTRACTÉE, CONCLUSION MAINTENUE** — cet amendement est le texte
> qui a rétracté la prémisse ; ce qu'il annonçait comme « piste mesurée, non
> conclue » est depuis **conclu**. Lire le bandeau en tête du dossier : le
> ROUGE (« l'écriture ne part jamais ») est fermé NON REPRODUCTIBLE, le
> CORRECTIF reste bon (§4 de `06-TEMPS4-CORRECTION.md`), et la cause de la
> latence est établie en octets par le **temps ⑤ bis** — l'archive du jour du
> journal, réécrite entière à chaque ligne (97 % des octets du geste).
>
> **Ce correctif n'est pas le correctif de cet écart-ci, et il ne faut pas
> le présenter comme tel.**
>
> Mesure du 25.10 sur staging, ce correctif servi (`storage-Dd9GkW6m.js`,
> littéral « Lesen hat nicht geantwortet » vérifié) : le geste S013
> **réussit et persiste** — `PATCH /rest/v1/app_state` clef
> `state:verwaltung` → **200**, toast « ✓ Dokument gespeichert », document
> retrouvé après rechargement complet. Mais il met **~20 s à 111 s**, et
> toutes les mesures antérieures abandonnaient après **1,5 s** (relevé du
> 24.10) ou **4 s** (ma première passe). Le défaut tel qu'enregistré —
> « l'écriture ne part jamais, zéro requête réseau » — **n'est donc pas
> reproductible**.
>
> Je ne peux pas davantage prétendre que ce correctif a débloqué quoi que ce
> soit : **aucune mesure d'avant n'a jamais attendu assez longtemps** pour
> savoir si le geste aboutissait déjà sans lui.
>
> Ce que ce correctif vaut, et il le vaut toujours : il ferme un trou
> **réel et prouvé au banc** — une lecture qui ne répond jamais garait la
> file d'écriture d'une clef pour toujours, en silence (4 rouges / 6 verts
> sans lui, 10 verts avec ; suite entière au socle). Ce trou existe
> indépendamment de cet écart, et rien dans la mesure du 25.10 ne le dément.
> Mais il n'est pas démontré qu'il ait jamais été déclenché en vrai.
>
> **Le vrai sujet pour l'écart est désormais la LATENCE de l'écriture
> Verwaltung, pas son absence.** Piste mesurée, non conclue : rafale de
> collisions et de renvois sur `state:eventlog`,
> `state:eventlog_archiv_tag_*`, `state:notifv2` pendant le geste.
>
> Preuves et détail : `REMESURE-25-10/KW45/06-TEMPS4-CORRECTION.md`
> (branche `sim5-kw45-deblocage`).

**Lot** : `lot-verwaltung-persistenz` (depuis `pose-train18` @ `2cdf65ee0`)
**Date** : 25.10.2026
**Méthode imposée** : banc rouge d'abord, correctif minimal, banc vert, témoin avant/après.

---

## 1. Le fait, repris du relevé

`ist/kapitel-03-04.json`, mesuré les 21-22.10 et **reconfirmé le 24.10** sur
`index-Cj1OXjO1.js` (build bien postérieur). Quatre gestes Verwaltung
échouent **identiquement** : S013 (Dokument hinzufügen, M01 et M02), S017
(+ Schulung), S019 (Medizinisch hochladen), S020 (+ PSA-Artikel).

À chaque fois : type et personne bien choisis, Speichern bien cliqué, puis

- aucun toast,
- aucune ligne nouvelle,
- le bouton Speichern reste actif,
- **zéro requête réseau** vers la ressource métier,
- mais « seules des écritures annexes `glocke_senden`/`app_state` partent ».

## 2. Le mécanisme — et c'est le dernier détail qui le nomme

Si les clefs **voisines** écrivent encore pendant que `state:verwaltung` est
muet, alors ce qui est gelé l'est **par clef**. Et les quatre gestes qui
échouent sont exactement les quatre que `seriellesRepository` sérialise sur
cette clef (`repository.js:3574`) : ils partagent une file, et cette file ne
repart plus.

`storage.js` tenait **deux** files, et une seule portait une borne :

| File | Rôle | Borne |
|---|---|---|
| `seriellSchreiben` (l.674) | la section **réseau** d'une écriture | **oui** — 30 s (`mitSchreibFrist`, l.1707) |
| `sSeriell` (l.1551) | sérialise les **méthodes** d'un repository | **non** |

Or le corps d'une méthode commence par une **lecture** —
`dokumentSpeichern` (`repository.js:774`) fait `await sGet(VERWALTUNG_KEY, null)` —
et `sGet` (l.404) attendait `window.storage.get` **sans borne**.

Son `catch` sait traiter une lecture qui **tombe** ; il ne peut rien contre
une lecture qui ne **répond jamais**. Une seule lecture restée en suspens
garait donc définitivement **toutes** les écritures de sa clef, en silence :

```
lecture en suspens  →  le maillon de sSeriell ne se tient jamais
                    →  la file de state:verwaltung ne repart plus
                    →  le geste suivant n'atteint JAMAIS sSet
                    →  aucune requête réseau, aucun toast, aucune erreur
```

**La borne de 30 s posée sur l'écriture ne protège pas ce qui se passe avant
elle.** C'est toute l'asymétrie, et tout le défaut.

Conséquence aggravante mesurée au banc : le dépôt de la **doctrine B** vit
*dans* `sSet` (l.711). Jamais atteint, donc la saisie n'est même pas garée
dans `ausstand:*` — fermer l'onglet la perd, ce que la doctrine B promettait
précisément d'empêcher.

## 3. Le banc

`src/lib/__tests__/verwaltung-persistenz-die-lesung-die-nie-antwortete.test.js`
— 10 contrôles, trois étages :

- **SOURCE** (3) : l'asymétrie est dans le fichier, en toutes lettres ; et
  après correctif, la borne de lecture y est, avec le **même chiffre** que
  l'écriture.
- **ROUGE-AVANT** (4) : le mécanisme **nu**, mesuré et non raconté — les deux
  formes de file reproduites localement (l'une bornée, l'autre non) ; la clef
  **voisine** qui écrit pendant que la clef gelée se tait (le
  `glocke_senden`/`app_state` du relevé) ; et le **contraste** : quand c'est
  l'écriture qui pend, la borne joue et la file repart.
- **SOLL** (3) : ce que la maison doit faire — le geste ne reste pas suspendu,
  le geste **suivant** atteint le réseau, et la clef reste écrivable.

### Témoin avant / après

| | ROUGE-AVANT + voisine + contraste | SOURCE ③ (borne de lecture) | SOLL ⑤⑥⑦ |
|---|---|---|---|
| **sans le correctif** | vert (6) | **rouge** | **rouge** (3) |
| **avec le correctif** | vert (6) | vert | vert (3) |

`4 failed | 6 passed` sans le correctif, `10 passed` avec. Le témoin a été
pris en retirant la seule ligne modifiée (`git stash`), puis en la remettant
et en vérifiant le fichier identique à l'octet près.

## 4. Le correctif — minimal, et pourquoi il l'est

**Une ligne modifiée, un helper ajouté en fin de fichier.**

`src/lib/storage.js` l.408, dans `sGet` :

```js
try{const r=await mitLeseFrist(window.storage.get(key,true),key);
```

et, **en fin de fichier**, `mitLeseFrist` — jumeau exact de `mitSchreibFrist`,
réutilisant **le même** `SCHREIB_FRIST_MS` (30 s).

Pourquoi c'est le correctif minimal et non un élargissement :

1. **Il ne décide rien de neuf.** Le `catch` de `sGet` sait **déjà** quoi
   faire d'une lecture qui n'aboutit pas : il sert le dernier état connu et
   **gare la version** (`versionen.parken`) pour qu'aucun compare-and-swap
   aveugle ne parte ensuite. Ce chemin existe et est éprouvé par ses propres
   bancs — il n'était simplement jamais atteint quand la lecture ne tombait
   pas mais *pendait*. La borne ne fait que conduire ce cas-là vers le chemin
   qui l'attendait.
2. **Il reprend une doctrine déjà admise dans la maison**, celle de
   `mitSchreibFrist` : même forme, même chiffre, même `status: 408` (qu'
   `istVerweigert` exclut nommément — un 408 reste un réessai, pas un refus).
3. **Il ne touche ni les collisions, ni `ausstand`, ni le chemin d'écriture.**
   `istKollision`, `mitWiederholung`, `KOLLISION_VERSUCHE`, `nachKollision`,
   `versionen` et les chemins `kollision`/`sitzung`/`verweigert` sont intacts.
4. **Aucun numéro de ligne ne bouge.** Le fichier est cité par numéro de ligne
   par les artefacts du LAUF 4 ; la ligne 408 est modifiée *sur place* et le
   helper est posé en fin de fichier, comme `mitSchreibFrist` avant lui. Les
   repères 162, 206, 235, 319, 329, 404, 674, 711, 1003, 1215, 1551, 1707 ont
   été vérifiés inchangés après l'édition.

### Ce que j'ai écarté, et pourquoi

**Borner `sSeriell` lui-même.** C'était la correction la plus « symétrique »,
et elle est **dangereuse** : `sSeriell` existe pour garantir l'exclusion
mutuelle entre méthodes d'un repository. Couper un maillon au bout de N
secondes ne stoppe pas le corps déjà parti — il libère la file *pendant que la
méthode tourne encore*, donc deux méthodes écriraient la même clef en
parallèle. On guérirait un gel en fabriquant des collisions et des pertes de
mise à jour. **Non fait, délibérément.**

## 4 bis. La suite entière — 74 rouges, zéro imputable à ce lot

`npx vitest run` sur la tête de cette branche, correctif en place :

```
Test Files  18 failed | 2952 passed | 1 skipped (2971)
Tests       74 failed | 38365 passed | 10 skipped (38449)
Durée       1278,81 s
```

**Les 74 rouges sont le socle connu de ce conteneur, pas une régression.**
Un lot précédent les a mesurés et documentés le 24.10 (commit `90090a27`,
« T10 · RENDU section 8 — suite entiere : 74 rouges, zero imputable au lot »),
avant que ce correctif n'existe. Leur cause unique : **le clone est
superficiel** (`.git/shallow` présent, 449 commits ici) — les bancs qui vont
lire l'histoire git à un sha précis ne le trouvent pas.

La comparaison tient **motif par motif**, pas seulement par le total :

| Motif | T10, 24.10 (sans ce correctif) | Ce lot, 25.10 (avec) |
|---|---|---|
| « la feuille d'avant est introuvable à `<sha>` » | 70 | **70** |
| `git show <sha>:<fichier>` en échec | 2 | **2** |
| commit « Wortlaut 548 » absent du journal | 1 | **1** |
| harmonie-instrument : un objet au lieu d'une feuille | 1 | **1** |
| **total** | **74** | **74** |

Et les 18 fichiers rouges sont tous sous `src/__tests__/lauf4/` (15 bancs
`harmonie-*`, plus `compteurs-neufs`, `imports-pass`, `modelle-im-journal`).
**Aucun banc de `storage.js` n'est rouge**, et le banc de ce lot est vert
(10/10, vérifié seul).

Les artefacts régénérés par la seule exécution de la suite
(`seiten-abdeckung.json`, `flex-zeilen.json`, `WELT-DUMP.json`,
`WORTLAUT-ABDECKUNG.md`, `k3-datencenter-messung.json` — horodatages, et
`win32` → `linux`) ont été **revertis** : ils n'appartiennent pas à ce
changement. Même conduite que T10, pour le même motif.

## 5. Limites — ce que ce correctif ne prouve pas

À dire clairement, parce que cela compte pour la lecture du banc :

0. **La suite entière est au socle** (§4 bis) : 74 rouges, tous du clone
   superficiel, identiques motif par motif à la mesure du 24.10 faite avant
   ce correctif.
1. **Le mécanisme est prouvé ; le déclencheur exact au staging ne l'est pas.**
   Le banc établit qu'une lecture sans réponse gèle toute la clef, en silence,
   et cette signature correspond **trait pour trait** au relevé (gel par clef,
   quatre gestes de la même clef, voisines qui passent, zéro requête, zéro
   toast). Mais je n'ai **pas** reproduit le gel en direct sur staging : ce
   conteneur n'a pas de `.env`, donc la garde réseau anti-production du banc
   SIM5 n'est pas armable et aucune session de mesure ne s'ouvre (voir
   `REMESURE-25-10/KW45/03-REMESURE.md`). Je n'ai ni deviné les noms d'hôtes
   Supabase ni court-circuité cette garde.
2. **`sSeriell` reste sans borne**, par choix (§4). Le correctif ferme
   l'attente non bornée *connue* qui ouvre chaque écriture Verwaltung ; il ne
   rend pas la file immunisée contre tout autre corps qui pendrait.
3. **Il reste à vérifier par le GESTE**, sur staging, que la table de
   qualifications se remplit — et non par semis. C'est le temps ③ de la
   mission, conditionnel à ce correctif et à un environnement capable de
   mesurer.

## 6. Ce qui reste à faire

1. Déployer sur **staging** (hors de ce conteneur : `npm run deploy:staging`
   exige les secrets de déploiement).
2. Rejouer S013/S015/S017/S019/S020 **dans l'application**, sous
   `p-rolle-verwaltung`, et vérifier que les documents persistent après
   rechargement complet.
3. Alors seulement re-mesurer KW45/Lohn — verdicts à verser sur
   `sim5-kw45-deblocage`.
