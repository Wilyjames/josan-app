# Lot n°484-PAQUET — `ABW-N484-PAQUET-NE-BORNE-PAS-25-10`

**Arbre** : `lot-n484-paquet`, parti de `lot-file-cliente-latenz` (`94ce9d1db`).
Cet arbre porte le correctif `archivScheibeKey` de FILE-CLIENTE (tranche
d'archive à l'**heure**), qui **n'est dans aucun train**. Toute mesure
ci-dessous vaut sur *cet* arbre et ne se compare pas à une mesure de
`fonte-train25` sans le dire.

**Banc** : `src/__tests__/sim5-n484-paquet-01-das-paket-das-nicht-begrenzte.test.js`

---

## ① Reproduit chez moi — le banc de FILE-CLIENTE rougit, et le mien aussi

La clause ⑦ de FILE-CLIENTE rejouée telle quelle sur cet arbre :

    [FILE-CLIENTE ⑦] 10 actes → 10 écritures d'archive (9692 octets, soit 969
                     par écriture) ; la tranche de JOUR en pesait 4 068 501

Le régime annoncé est bien là. Mon banc l'étend à cent actes :

    [n484-PAQUET ①] 100 actes → 100 écritures d'archive (1 034 027 octets) ;
                    attendu avec un paquet qui borne : ≤ 3 ;
                    écritures TOTALES 400 ; compteur vif 100 ;
                    compteur d'archive 100

**ROUGE.** Quatre écritures `app_state` par acte, dont une réécriture entière
de la tranche d'archive de l'heure.

---

## ② La cause n'est PAS celle qu'on m'a donnée — je contredis FILE-CLIENTE et la coordination

L'en-tête de la clause ⑦ et la note de lancement nomment tous deux **« le
plafond du serveur qui tronque `liveScheiben()` »**. J'ai mesuré les deux
portes qui mènent à `scheiben = null`. **Aucune des deux n'est celle qui mord.**

### a) Le plafond est hors d'atteinte

`src/supabase.js` : `PRAEFIX_MAX: 20000`, et
`abgeschnitten: roh.length >= SUPABASE_SPEICHER.PRAEFIX_MAX`. Le plafond compte
des **lignes**. La famille vive porte **une ligne par jour**
(`liveTagKey` = préfixe + `ts.slice(0,10)`).

    [n484-PAQUET ②] 2000 tranches vives lues, abgeschnitten=false ;
                    plafond 20000 lignes, soit 54.8 ans de tranches

Il faudrait **cinquante-quatre ans** de journal pour toucher ce plafond.
(La doublure de la clause ⑦ de FILE-CLIENTE court-circuite `getPraefix` par un
interrupteur `tronque` ; elle ne pouvait donc pas voir que le plafond réel est
inatteignable. La mienne applique la règle du vrai serveur, et ② bis vérifie
que le nombre du banc est bien celui du fichier.)

### b) La lecture qui lève n'est pas nécessaire

    [n484-PAQUET ③] 60 actes — famille LISIBLE : 60 écritures d'archive ;
                    famille qui LÈVE : 60 écritures
                    — la levée ne change rien, ce n'est donc pas elle la cause

Le défaut est **entier sans aucune levée et sans aucune troncature**.

---

## ③ La vraie porte, nommée à la ligne

```js
for (const z of (scheiben || []).sort(…)) {
  if (genug <= 0) break;
  if (!frischGelesen(z.key)) continue;     // ← ICI
```

* `liveScheiben()` lit **par préfixe**. `sGetPraefix` le dit en toutes lettres :
  *« Aucune version n'est retenue … cette porte est en LECTURE SEULE »*.
* `frischGelesen(k)` n'est rien d'autre que `versionen.has(echteKey(k))`.
* Donc, en mode équipe, **toute tranche que la page n'a pas lue par `sGet` a
  `frischGelesen === false`**, et le `continue` la saute.

**La boucle de drainage ne draine jamais rien**, et rien dans ce chemin ne fait
le `sGet` qui la rouvrirait : l'état **ne se répare pas tout seul**.

    [n484-PAQUET ③bis] tranche de la veille après UN acte —
      sans lecture fraîche : 499 entrées (rien n'est drainé, 1 écriture
                             d'archive pour 1 entrée) ;
      avec lecture fraîche : 449 entrées (le paquet de 50 part)

Un `sGet` — et **rien d'autre** — fait toute la différence.

### Le témoin : quatre levées posées, la matrice relevée

Témoin (exception) posé dans chaque branche, puis retiré ; `verlauf.js` est
identique à son état d'origine (`git diff` vide).

| branche | régime du défaut | régime sain (`sGet` préalable) | hors ligne (`getPraefix` lève) |
|---|---|---|---|
| `continue` sur `!frischGelesen` | **LÈVE** | — | — |
| corps du drainage (`raus = …`)  | — (**branche morte**) | **LÈVE** | — |
| tête du jour (`kopf = …`)       | **LÈVE** | — | **LÈVE** |
| `catch { scheiben = null }`     | — | — | **LÈVE** |

Dans le régime du défaut, le corps du drainage **ne s'exécute jamais** et le
`catch` **ne s'exécute jamais**. Les deux explications fournies sont écartées
par la mesure, pas par le raisonnement.

---

## ④ Quand cela arrive, en une phrase

Au **premier acte d'un jour nouveau**, la rotation fait un vrai `sGet` sur la
tranche de la veille : ce jour-là tout va bien, le paquet de cinquante part.
Mais `versionen` est une **Map de module** : **un rechargement de page la vide**.
Après un rechargement, la tranche de la veille porte ses ~450 entrées, le
compteur dit 500, et plus personne ne la relit — **chaque acte archive UNE
entrée et réécrit la tranche d'archive**.

C'est « 101 écritures pour cent actes », et c'est aussi **« 45 réécritures pour
un geste de 45 lignes »**, le compte de KW45 — sans avoir besoin d'un plafond
que personne n'a jamais touché.

*Piège de banc, et il m'a eu* : `versionen` colle d'un cas à l'autre. Un seul
`sGet` posé par un cas précédent rendait `frischGelesen` vrai dans tous les
suivants, et mon cas ⑤ est passé au **vert** pour cette seule raison. Corrigé
par `vi.resetModules()` à chaque cas — ce qui est exactement un rechargement de
page, c'est-à-dire le mécanisme lui-même.

---

## ⑤ Ce que le défaut coûte — avec sa composition et son régime

    [n484-PAQUET ⑤] 25 actes → 25 écritures d'archive, 62 852 octets ;
                   100 actes → 100 écritures, 1 034 027 octets
                   — écritures ×4.0 pour 4× les actes, octets ×16.5
                   ; écritures TOTALES (toutes clefs) 100 → 400

**Sur CET arbre** (avec `archivScheibeKey`), le désastre d'**octets est déjà
fermé par FILE-CLIENTE** : la tranche réécrite est celle de l'heure, pas celle
du jour (969 octets par écriture au départ, et non 2,9 Mo). Ce qui reste est :

1. un compte d'**écritures** linéaire en actes (4 par acte) — des allers-retours ;
2. une croissance des octets **en n²** *dans l'heure* (×16,5 pour ×4 actes),
   parce que chaque réécriture emporte tout ce que l'heure a déjà reçu.

**Je n'annonce donc PAS « 129,2 Mo » ici.** Ce chiffre est celui de
`fonte-train25`, *sans* `archivScheibeKey` ; le reprendre sur cet arbre serait
rejouer exactement la faute que FILE-CLIENTE a dû corriger aujourd'hui.

---

## ⑥ Ce qui n'est PAS ce défaut

`state:eventlog` réécrit en entier à chaque acte (~146 ko par ligne, mesuré par
la clause ② de FILE-CLIENTE : 437 151 octets pour 3 actes) est un coût
**permanent du n°484**, indépendant du paquet : il est là en régime sain aussi.
Dans le régime du défaut, la tranche du jour est au contraire minuscule.
Deux chantiers, pas un.

---

## État à ce jalon

Rouge poussé **avant** tout remède. `src/lib/verlauf.js` **non modifié**.
Les options de correction et ce que chacune change à l'éviction suivent au
jalon suivant.
