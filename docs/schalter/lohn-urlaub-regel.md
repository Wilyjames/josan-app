# Interrupteur `read_from["lohn:urlaub_regel"]` — la règle du droit à congés devient réglable

**AUS par défaut.** Éteint, `urlaubsAnspruchStandard` rend ce qu'il rend
aujourd'hui : Vollzeit 24, Teilzeit 12, tout le reste `null`. À l'octet.

Remplace la fiche `lohn-urlaub-standard-parameter.md` (P54c), elle-même
remplacée par P54d sur correction du propriétaire. P54b (le plancher à
20 jours) reste abandonné.

## La décision

Le propriétaire, 16.11.2026 : d'abord « je pense 12 jours, mais ça doit être
réglable dans les paramètres » (P54c : deux nombres), puis **« non, il doit y
avoir un réglage où je peux changer la RÈGLE »**. M6 (`0m0r`) décide P54d
« Urlaubsregel ». M5 (`8ozg`) le relit en droit et le coupe en deux, parce
qu'une moitié serait **fausse** livrée seule.

## (d1) ce qui est livré · (d2) ce qui ne l'est pas, et pourquoi

| | règle | état |
|---|---|---|
| a | **Feste Tage je Vertragsart** — Vollzeit N1 (défaut 24), Teilzeit N2 (défaut 12). La règle d'aujourd'hui. | **livrée (d1)** |
| b | *Anteilig nach Arbeitstagen pro Woche* | (d2) — **pas même proposée** |
| c | *Gesetzliches Minimum (BUrlG)* = 4 × Arbeitstage pro Woche | (d2) — **pas même proposée** |

**Pourquoi b et c ne sont pas à l'écran** (M5, section B) : elles donnent un
droit en **jours de travail de la personne**. Or le compte Urlaub décompte
aujourd'hui **du lundi au vendredi pour tout le monde**
(`verwaltung/logic.js#urlaubstageListe`). Un 3 jours/semaine à qui l'on
donnerait 12 jours ne prendrait que 2,4 semaines : **sous le minimum légal**.
Les proposer avant (d2) serait proposer une règle fausse. `URLAUB_REGELN` ne
contient donc qu'une entrée, et le banc l'épingle.

## Les trois options (toutes livrées en (d1))

| option | clé | défaut | ce qu'elle fait |
|---|---|---|---|
| Gesetzliches Minimum als Untergrenze | `urlaub.untergrenze` | **aus** | relève un droit sous le minimum. Le minimum est en **semaines** (BUrlG §3 : 4) ; dans le décompte lun–ven de (d1), cela fait **20 jours**. Elle ne retire jamais rien : un droit plus haut reste plus haut. |
| Rundung des Anspruchs | `urlaub.rundung` | **keine** | `keine` / `halber_tag` / `ganzer_tag`. **Jamais vers le bas** — un jour commencé ne se perd pas. |
| Minijob einbeziehen | `urlaub.minijobEinbeziehen` | **aus** | cochée, le Minijob prend la ligne Teilzeit. Décochée, `null`, comme aujourd'hui. |

**L'ordre** : l'arrondi d'abord, l'Untergrenze ensuite — le minimum a le
dernier mot. Comme l'arrondi ne descend jamais, l'ordre ne peut faire perdre
un jour à personne. Épinglé au banc (⑥).

### ⚠ Réserve légale de M5 sur « Minijob einbeziehen »

M6 écrit « sinon, `null` comme aujourd'hui ». M5 écrit que **le BUrlG
s'applique aussi aux Minijobs** et que la case devrait donc être **cochée par
défaut**. Je ne tranche pas une règle de paie : la case est livrée
**décochée** — à l'allumage, rien ne change en silence — et la réserve est
écrite à l'écran (`garde` de la ligne `H4-urlaub-minijob`) **et ici**. La
décision revient au propriétaire, sur la capture.

## Où vit tout cela

Dans les **Lohn-Einstellungen existantes** (`state:lohneinstellungen`,
versions datées, append-only), six lignes du catalogue : `H0-urlaub-regel`,
`H1-urlaub-vollzeit`, `H1-urlaub-teilzeit`, `H2-urlaub-untergrenze`,
`H3-urlaub-rundung`, `H4-urlaub-minijob`. **Aucun écran neuf** — l'écran des
réglages Lohn est construit uniquement à partir de ce catalogue, et il sait
déjà faire les listes, les interrupteurs, la date d'effet, la Vorschau, le
motif obligatoire, la confirmation et le Verlauf.

La règle elle-même vit dans **`src/lib/urlaubRegel.js`**, qui n'importe pas
`vertrag.js` (aucun cycle). `vertrag.js` ne garde que le branchement et les
deux garanties qui ne doivent jamais dépendre d'un réglage.

## Les deux garanties

1. **La saisie de la personne passe avant.** `ma.urlaubTage` est une décision
   humaine ; aucune règle ne l'écrase. C'est le `??` de `vertrag.js` l.60.
2. **Éteint, c'est la ligne d'hier.** `urlaubRegelTage` rend `null` et les
   constantes du code reprennent la main.

Allumé, `null` garde son sens : la règle n'a **rien à dire** (un Minijob sans
la case). Le droit reste alors « nicht erfasst » au lieu d'être deviné.

## La date d'effet : au 1er janvier de l'année du compte Urlaub

Règle M5 (D). `urlaubJahresAnfang` ramène toute date au **1er janvier de son
année** avant d'interroger les réglages. Donc : **un réglage changé en cours
d'année ne réécrit pas l'année en cours**, et une version « gültig ab
2027-01 » ne touche pas 2026. Épinglé (⑦).

## La date arrive jusqu'aux lecteurs (delta M5, verdict `2xnd` · 1)

Lire le droit « au 1er janvier de l'année » ne suffit pas si le lecteur ne dit
pas DE QUELLE ANNÉE est le compte qu'il calcule. En janvier 2027, le
Resturlaub **de 2026** doit se calculer avec la version **2026**, même si une
version « gültig ab 2027-01 » existe déjà.

`urlaubsAnspruchStandard(ma, jahr)` et `urlaubAnspruchStandardFest(ma, jahr)`
prennent donc l'**année du compte Urlaub**, et les lecteurs qui calculent le
compte d'une année donnée la passent — ils l'avaient tous sous la main
(`konto.jahr`) :

| lecteur | d'où vient l'année |
|---|---|
| `abwesenheit/resturlaub.js:30` | `k.jahr` |
| `verwaltung/components/VerwaltungBereich.jsx` (4 appels + le hinweis) | `k.jahr`, `vw.urlaubKonto[maId].jahr` |
| `maDesign2/stunden/Stunden.jsx:226` | `kontoRoh.jahr` |
| `abwesenheit/useUrlaubVorschau.js:30` | `konto.jahr` |
| `lohn/components/BueroPersonal.jsx:53` | `urlaubKonto[m.id].jahr` |
| `legacy/App.jsx:21329` | `kontoRoh.jahr` |

**Sans année, c'est l'année d'aujourd'hui** — la signature garde son défaut,
donc sous la clé AUS rien ne change.

### Un défaut d'avant — et pourquoi il n'est PAS corrigé sous AUS (delta M5 · 6, corrigé par `1gag`)

`abwesenheit/resturlaub.js:30` lit `urlaubsAnspruchStandard` et **passe donc à
côté de « nicht erfasst »** : la colonne « reste de congés » de la liste des
absences dérive un 24/12 du contrat là où la Verwaltung, elle, dit
« nicht erfasst ». C'est antérieur à ce lot, et **nommé au DIAG**.

Ma première écriture le corrigeait sans condition. **M5 l'a refusée** (`1gag`),
et elle a raison : `verwaltung:urlaub_saisie_fest` vaut **« ein » en PROD**
(cartes V5b.12 et V6). Passer à `…Fest` sans clé aurait changé cette colonne
**dès le déploiement**, la clé du lot éteinte. La règle de la maison est sans
exception : **tout comportement neuf derrière une clé AUS.**

Donc, sur cette ligne :
- **clé AUS** → la ligne d'hier, **mot pour mot** : le défaut du contrat, avec
  l'année du compte (sans effet sous AUS). **L'écart d'hier reste**, et c'est
  voulu — il est au DIAG, il n'est pas corrigé en douce ;
- **clé AN** → `urlaubAnspruchStandardFest`, la porte des huit autres lecteurs.

**Le Resturlaub ne suit la porte `…Fest` que sous AN.**

## Point C : sous `verwaltung:urlaub_saisie_fest` EIN (la PROD)

Depuis le 12.11, une personne sans saisie reste **« nicht erfasst »** — « le
contrat ne devine pas ». Cette garde visait un défaut **câblé dans le code**,
que personne n'avait choisi.

M5 (section C) : **une règle que le propriétaire a écrite et datée est une
décision écrite, pas une devinette.** Donc, sous `lohn:urlaub_regel` AN, le
droit d'une personne sans saisie **est le résultat de la règle**. Quand la
règle n'a pas de quoi répondre, « nicht erfasst » reste.

Branché dans `verwaltung/urlaubSaisieFest.js#urlaubAnspruchStandardFest`,
**sans toucher l'écran** (voir le BLOQUÉ ci-dessous).

### Et l'écran NOMME la règle (delta M5 · 3)

« nicht erfasst » disait qu'**aucune source** ne donnait de droit. Sous la
règle, c'est faux : la règle en donne un, et elle a un nom. `anspruchQuelle`
rend donc `{ wert, quelle: "der Urlaubsregel" }`, et le hinweis sous le champ
devient **« Leer = aus der Urlaubsregel (14) »** au lieu de
« Leer = nicht erfasst (kein Wert aus dem Vertrag) ».
Quand la règle n'a rien à dire, « nicht erfasst » revient. Règle éteinte : la
ligne d'hier, mot pour mot. `urlaubAnspruch.js` n'est tenu par aucune garde
T36 — le texte a donc pu être livré, contrairement au gris du champ.

> **⚠ C'est le vrai écart de ce lot.** Le jour de l'allumage, des personnes
> aujourd'hui « nicht erfasst » **reçoivent un droit**. À montrer au
> propriétaire, en toutes lettres, avec la capture.

## ⛔ BLOQUÉ (hérité de P54c) : le gris du champ « Urlaub/J. »

Afficher la valeur proposée dans le gris du champ demande de toucher
`modules/stammdaten/StammdatenSchirm.jsx` l.1143. **Trois gardes l'épinglent** :

1. `__tests__/t36/e1-stammdaten-gleicher-text.test.js` — la preuve T36 E1 :
   l'écran est **octet pour octet** la fonction sortie d'App.jsx, et chacun de
   ses noms libres doit se résoudre vers la même source. Un import de plus
   casse le sha **et** la table. Le banc dit lui-même que sa fixture ne se
   réécrit **que sur la base**, jamais après le déplacement.
2. `__tests__/u-app1-conges-1111/urlaub-nicht-erfasst.test.js` — il **exécute**
   l'expression du placeholder avec une liste fermée de noms : un nom de plus
   lève `ReferenceError`.
3. `modules/verwaltung/__tests__/r33-urlaub-je-jahr-wirkt.test.js` — il épingle
   l'expression **mot pour mot**.

**Reco** : une **6ᵉ correction déclarée** dans `__tests__/t36/_design-stamm-5.js`
(qui ramène déjà cinq divergences voulues à leur forme d'avant), plus la mise à
jour des deux autres gardes. Toucher la preuve d'identité T36 est une décision
de CTRL. **Le point C ne l'attend pas** : la règle passe par
`urlaubSaisieFest.js`, sans l'écran. Seul l'affichage attend.

## Droits : AUCUN de neuf

Le champ suit **`lohn.einstellungen_pflegen`**, le droit d'écriture des
réglages Lohn qui existe déjà (`darfLohnEinstellungen`, défaut du code :
Administrateur + Lohnbuchhaltung). **`src/lib/roles.js` n'est pas touché**
(1901 lignes, épinglé au banc) et le catalogue des droits n'est pas modifié.

## Les douze lecteurs, qui suivent tous d'un coup

C'est la raison du choix de `vertrag.js` : une seule ligne change, et les
douze suivent.

`verwaltung/urlaubSaisieFest.js` · `verwaltung/urlaubAnspruch.js` ·
`verwaltung/components/VerwaltungBereich.jsx` (5 appels) ·
`verwaltung/logic.js` · `abwesenheit/resturlaub.js` ·
`abwesenheit/urlaubGenehmigung.js` · `abwesenheit/useUrlaubVorschau.js` ·
`lohn/components/AbwesenheitHinweise.jsx` · `lohn/components/BueroPersonal.jsx` ·
`maDesign2/stunden/Stunden.jsx` · `stammdaten/StammdatenSchirm.jsx` ·
`legacy/App.jsx:21329`.

## ⚠ ECARTS-PAIE-44

**Sous les défauts : AUCUN.** Mais changer la règle change le droit à congés,
et avec lui le **Resturlaub**, l'**Urlaubsabgeltung** à la sortie et
l'**Urlaubsentgelt** des jours pris. C'est de l'argent. S'y ajoute le point C
ci-dessus, qui donne un droit à des personnes qui n'en avaient pas.

**Capture de l'écran de réglages au propriétaire avant la prod**, avec le
point C et la réserve Minijob écrits en toutes lettres.

Hors lot, nommé par M5 pour le DIAG : l'**année incomplète** (BUrlG §5, entrée
ou sortie en cours d'année). On ne sait pas si l'app la proratise.

## Banc

`src/lib/__tests__/p1-p54d1-urlaubsregel.test.js`, **46 cas**. Il remplace
`p1-p54c-urlaub-standard-parameter.test.js` et **reprend ses 24 cas** ; aucun
n'a été perdu.

⑩ le delta M5 (l'année du compte jusqu'aux lecteurs, le Resturlaub 2026 lu en
janvier 2027, le texte « aus der Urlaubsregel », et la ligne d'hier sous la
clé éteinte) ·
① l'ÉTEINT (chaque interrupteur seul, la saisie qui passe avant, le décompte
lun–ven à l'octet) · ② la règle a (défauts, 26/15, illisible, la sorte de
contrat, b et c non proposées) · ③ Minijob einbeziehen · ④ Untergrenze
(le minimum en semaines, 12 → 20, un droit plus haut intact, aucun droit créé)
· ⑤ Rundung (les trois modes, jamais vers le bas) et ⑥ l'ordre
· ⑦ la date · ⑧ le point C · ⑨ l'écran (six lignes branchées, expliquées,
gardées ; le droit existant ; `roles.js` intact).

**Rouge d'abord, prouvé** sur `8b2c35a640`, le seul neuf greffé et les trois
branchements NON posés (l.60, `urlaubStandardTage`, point C) : **11 rouges**,
un par règle et par option, tous pour la bonne raison — « expected 24 to be
26 », « expected 12 to be 20 », « expected null to be 14 »…

## Allumage (staging d'abord, prod ensuite — décision du propriétaire)

```sql
insert into app_config (key, value) values ('lohn:urlaub_regel', 'an');
```

Le magasin des réglages doit l'être aussi (`lohn:einstellungen` = `ein`, déjà
le cas en prod). **Les deux sont nécessaires** pour que les VALEURS soient
servies.

### ⚠ Le cas `lohn:urlaub_regel` AN avec `lohn:einstellungen` AUS (delta M5 · 4)

Il ne se produit pas en prod aujourd'hui (`lohn:einstellungen` y vaut `ein`),
mais il est **possible**, et il n'est pas neutre :

- aucune version n'est servie → la règle rend **24 / 12**, les défauts du code,
  **sans Untergrenze, sans arrondi, sans Minijob** (ces options sont des
  réglages, et aucun réglage n'est lu) ;
- **MAIS le point C agit quand même** : sous `verwaltung:urlaub_saisie_fest`
  EIN, les personnes « nicht erfasst » reçoivent **24 / 12**.

Autrement dit : allumer `lohn:urlaub_regel` seul ne change aucune valeur de
réglage, mais **donne un droit à des gens qui n'en avaient pas**. Allumer les
deux, ou aucun.

## Retour arrière

```sql
delete from app_config where key = 'lohn:urlaub_regel';
```

Immédiat, sans migration : les versions posées restent au magasin, simplement
plus personne ne les lit. Rien n'a été réécrit dans les fiches des personnes.
