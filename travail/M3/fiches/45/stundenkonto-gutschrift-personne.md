# 45 — `stundenkontoGutschrift` selon les jours de la personne
lot 45 · M3.ma-a · 17.11.2026 · SANS CODE (fiche seule) · gel de lecture `8b2c35a640`
commande : M3 `20261117T012904Z-M3-M3_ma-a-kg79` · sorti de d2 par M5 : `20261117T010246Z-M5-M3_ma-a-gsb5` point 3 et `20261117T004903Z-M5-M3-3yxn`

## 1. ÉNONCÉ EXACT (recopié, non reformulé)

M5 `3yxn`, mot pour mot :
> - lohn/stundenkontoGutschrift.js:33 (crédit AZK des fériés) : HORS d2, intouché. C'est de la paie (EFZG §2 : le férié n'est payé que s'il aurait été travaillé). Il ira dans un lot suivant, sous sa propre clé, avec un écart nommé. Aucun montant ne bouge dans d2.

M5 `gsb5` point 3, mot pour mot :
> 3. stundenkontoGutschrift.js : D'ACCORD, il sort ENTIER de d2 (paire :58 / :61, le /5 en dur ; bug 03-M1). Lot suivant, sa propre clé, écart nommé.
>    ATTENTION : stundenkontoGutschrift.js:58 appelle urlaubstageListe. Si d2 change urlaubstageListe sous la clé, ce fichier change AUSSI, même « intouché ». d2 doit donc lui garder la liste lun–ven : une fonction séparée (urlaubstageListeLunVen ou un paramètre explicite), appelée par stundenkontoGutschrift.js. Le banc 18 doit le prouver clé AN.

Origine du fichier lui-même, son en-tête (audit 30.10.2026 · 03-M1), mot pour mot :
> une semaine servie avec un jour d'Urlaub et quatre Schichten comptait 40 h de Soll contre 32 h d'Ist : le salarié lisait −8 h pour un congé approuvé.

C'est **le même bug, d'un cran plus fin** : le fichier l'a fermé pour qui travaille cinq jours, et l'a laissé ouvert pour qui n'en travaille pas cinq.

## 2. LES LIEUX, AU GEL

`src/modules/lohn/stundenkontoGutschrift.js` — 1 fichier, 2 fonctions, 4 lignes qui comptent :

| ligne | ce qu'elle fait |
|---|---|
| `:33` | `abwesenheitsTage` — pour chaque férié : `for (const t of urlaubstageListe(iso, iso)) out[t] = "Feiertag"` |
| `:37` | pour chaque absence approuvée (Urlaub, Krank) : `for (const t of urlaubstageListe(a.von, a.bis)) if (!out[t]) out[t] = ARTEN[a.typ]` |
| `:58` | `stundenkontoGutschrift` — parcourt la semaine : `for (const t of urlaubstageListe(isoDay(mo), isoDay(so)))` |
| `:61` | **`minuten: Math.round((h * 60) / 5)`** — le **÷ 5 en dur** |

`h` vient de `vertragsWochenstunden(sd, ma, isoDay(mo), standard).stunden` (`lohn/vertragsWochen.js:42`) : les heures **hebdomadaires** du contrat de cette semaine-là (propre réglage `wochenstundenEintraege` → `vertragsart` → `standard`, et `fehlt: true` dans le dernier cas).

Qui l'appelle, et ce qu'il en fait — **un seul endroit vivant** :
- `src/modules/maDesign2/stunden/Stunden.jsx:239` → `const gs = stundenkontoGutschrift(...)`, puis **`:240` `const saldo = kontoNet + gs.minuten - sk.sollMin;`** — c'est l'AZK affiché au salarié.
- Le Soll en face : `stundenkontoSoll` (`vertragsWochen.js:59`) = somme des `vertragsWochenstunden` des **semaines servies**, soit `h` par semaine servie.
- `src/legacy/App.jsx:21347` appelle `stundenkontoSoll` (le Soll seul, pas la Gutschrift).

**La paire `:58` / `:61` est une identité comptable** : 5 jours × `h/5` = `h` = le Soll de la semaine. Casser un seul des deux termes déséquilibre l'AZK.

## 3. L'ERREUR, NOMMÉE

`urlaubstageListe` rend **lundi–vendredi pour tout le monde** (`verwaltung/logic.js:1093`, `if (wd !== 0 && wd !== 6)`). Donc, aujourd'hui, pour qui ne travaille pas exactement lundi–vendredi :

- **(A) un jour d'absence qui EST un jour travaillé** est crédité `h/5` alors que sa journée vaut `h/AT` → il **manque** `h × (1/AT − 1/5)` ;
- **(B) un jour d'absence qui n'est PAS un jour travaillé** (mais tombe lun–ven) est crédité `h/5` alors qu'il ne vaut **rien** → il est **offert** `h/5`. Pour un férié, c'est contraire à EFZG §2 tel que M5 le cite : « le férié n'est payé que s'il aurait été travaillé » ;
- **(C) le samedi est invisible** : `urlaubstageListe` ne rend jamais un samedi. Pour qui travaille le samedi, un férié ou un congé tombant un samedi n'est **jamais** crédité — il manque `h/AT` entier, et **rien à l'écran ne le dit**. C'est le cas le plus silencieux des trois.

`AT` = jours travaillés par semaine, c'est-à-dire le champ proposé en P54d2 § 3 (`ma.arbeitstage`, daté par `arbeitstageVerlauf`). **Pour `AT = 5`, les trois écarts valent zéro : un temps plein lun–ven n'est pas concerné.** Ce lot ne touche que les temps partiels et les semaines décalées.

## 4. L'ÉCART DE PAIE, CHIFFRÉ — 3 j/sem (lu, ma, me), 24 h/Woche

`h = 24`, `AT = 3`. Soll de la semaine servie = 24 h = 1440 min. Crédit actuel par jour : `24/5` = **4,8 h** ; crédit juste : `24/3` = **8 h**.

| cas | Ist | crédit aujourd'hui | AZK aujourd'hui | crédit juste | AZK juste | **écart** |
|---|---|---|---|---|---|---|
| **(A)** férié le **lundi** (jour travaillé), ma + me faits | 16 h | 4,8 h | 16 + 4,8 − 24 = **−3,2 h** | 8 h | **0** | **−3,2 h** au salarié |
| **(B)** férié le **vendredi** (jour non travaillé), lu + ma + me faits | 24 h | 4,8 h | 24 + 4,8 − 24 = **+4,8 h** | 0 | **0** | **+4,8 h** offerts |
| **(C)** férié le **samedi**, personne travaillant le samedi | — | 0 | manque `h/AT` | `h/AT` | 0 | **−8 h**, muet |

Formules générales, par jour d'absence : **(A) `h × (1/AT − 1/5)`** manquant · **(B) `h/5`** offert · **(C) `h/AT`** manquant.
Barème rapide : 4 j/sem à 32 h → (A) −1,6 h, (B) +6,4 h. 3 j/sem à 24 h → (A) −3,2 h, (B) +4,8 h. 5 j/sem → **0 partout**.

Les deux premiers écarts sont de **signes opposés** : ils ne s'annulent que par hasard sur une année, et jamais pour la même personne de façon prévisible. **Il ne faut donc pas conclure « ça se compense ».**

Cas « semaine entière d'absence » : **neutre**, et il le reste — elle est hors Soll et hors Gutschrift (en-tête du fichier, règle des semaines servies, S025-7). **C'est la semaine MIXTE qui casse.**

## 5. DÉPENDANCE À d2 — ce lot vient APRÈS, et pas dedans

Ce lot a besoin de deux choses que **P54d2 apporte** :
1. **la donnée** : `ma.arbeitstage` + `arbeitstageVerlauf` (P54d2 § 3) — sans les cases, `AT` n'existe pas et il n'y a rien à corriger ;
2. **la liste lun–ven séparée** : P54d2 § 10.10 doit livrer `urlaubstageListeLunVen(von, bis)`, appelée par `:33`, `:37` et `:58`, pour que d2 **ne change rien ici** (banc 18 de P54d2, clé AN, à l'octet).

Et il doit rester **dehors** de d2 parce que d2 ne déplace aucun montant (M5, `3yxn`) alors que ce lot en déplace, par construction.

**Ordre : d2 livré et vert → ce lot remplace, chez lui seulement, `urlaubstageListeLunVen` par la version qui suit la personne, et `/5` par `/AT`, sous sa propre clé.** Les deux gestes ensemble, jamais l'un sans l'autre : c'est tout le sujet du banc 3.

## 6. INTERRUPTEUR

Clé **NEUVE**, livrée **AUS**, lue par `schalterAn()` (jamais `kastenKarte`, qui ne prend pas d'argument). Nom proposé : **`lohn:gutschrift_personentage`**. Fiche à écrire sous `docs/schalter/lohn-gutschrift-personentage.md`.
Motif de maison (`obmq` + `94ec`) : si M6 veut l'adosser à d2, l'effet ne s'applique que si **cette clé ET celle de d2** sont « an ». Sans les cases d'une personne, le comportement reste lun–ven et `/5`, **pour elle**, même clé AN — même principe que le marqueur d'unité par compte de P54d2 § 10.9 : on ne bascule que ce qu'on sait basculer.
AUS doit être **inerte à l'octet** : mêmes minutes, mêmes jours, même AZK qu'au gel.

**Garde à ne pas oublier** : si `vertragsWochenstunden` rend `fehlt: true` (aucun contrat, `h` = le standard `sd.zielStunden || 40`), **on garde `/5`**. Diviser un 40 h de secours par 3 inventerait 13,3 h par jour de congé sur une donnée qui n'existe pas. Banc 6.

## 7. BANCS ROUGES À ÉCRIRE (rouges AVANT le code)

1. **AUS, à l'octet** : clé éteinte, cases posées → `abwesenheitsTage` rend les mêmes jours et `stundenkontoGutschrift` les mêmes minutes qu'au gel ; l'AZK de `Stunden.jsx:240` est identique.
2. **Vollzeit lun–ven, clé AN** : `AT = 5` → **rien ne change**, à l'octet. *(La preuve que le lot ne touche pas la majorité.)*
3. **La paire tient** : clé AN, 3 j/sem, 24 h — une semaine entièrement en Urlaub reste neutre, et une semaine servie avec les 3 jours en Urlaub crédite exactement `h` (3 × 8 h), pas `3 × 4,8 h`. *(Le banc qui tombe si quelqu'un fait suivre `:58` sans toucher `/5`, ou l'inverse.)*
4. **Cas (A)** : férié le lundi, ma + me faits → AZK **0** sous AN (−3,2 h sous AUS).
5. **Cas (B)** : férié le vendredi, lu + ma + me faits → AZK **0** sous AN (+4,8 h sous AUS). *(EFZG §2 : le férié d'un jour non travaillé ne se paie pas.)*
6. **Pas de contrat** : `vertragsWochenstunden.fehlt === true` → `/5` conservé même clé AN ; aucune minute inventée.
7. **Samedi (cas C)** : personne travaillant le samedi, férié un samedi → crédité `h/AT` sous AN ; **0 sous AUS**, et le banc le dit explicitement pour que l'écart soit visible au verdict.
8. **La date des jours compte** : une personne passée de 5 à 3 j/sem au 01.07 a ses semaines de janvier créditées à `/5` et celles d'août à `/3` (`arbeitstageVerlauf`, P54d2 § 3) — le changement ne rejoue pas le passé.
9. **Krank comme Urlaub** : `:37` traite `ARTEN = { urlaub, krank }` ; le banc couvre les deux, sinon la moitié du chemin reste à `/5`.
10. **d2 seul ne bouge rien ici** : d2 AN, **cette clé AUS** → mêmes minutes qu'au gel, à l'octet. *(C'est le banc 18 de P54d2 vu depuis ce lot ; il doit exister des deux côtés.)*

## 8. DROITS

**droits : aucun.** Lecture seule des mêmes données (`sd`, les Einsätze, les absences approuvées, les fériés) par le même écran, pour le même profil. Aucune clé de droits posée ni changée, aucun `roles.js`, aucune entrée de projection, aucune migration. Le champ `ma.arbeitstage` dont dépend ce lot est posé par P54d2 et y est déjà démontré sans droit ni migration (P54d2 § 3).

## 9. VOISINAGE — à relire, pas à changer ici

Le même « ÷ 5 » vit ailleurs, pour le Soll **journalier** du Büro-Personal : `lohn/buero.js:1209` et `:1362`, `lohn/bueroKalender.js:134` (`s.tag != null ? s.tag : s.woche / 5`). Trois différences qui les mettent hors de ce lot :
- il y a déjà une **échappatoire explicite** (`stundenTag` / `s.tag`) : un Büro à 3 jours peut aujourd'hui être réglé à la main, correctement ;
- `bueroKalender.js:38` **assume le choix par écrit** (« cinq, parce que la maison… ») — ce n'est pas un oubli ;
- c'est un autre calcul (Soll/jour du Büro) et un autre écran.
À signaler à M5 pour qu'elle décide s'ils rejoignent ce lot ou un suivant. **Je ne les touche pas.**

## 10. TRANCHÉ PAR M5 (verdict `20261117T013559Z-M5-M3_ma-a-jrnr`)

### 10.1 Le fondement — et ce qu'il n'est pas
M5, mot pour mot :
> On crédite à un jour d'absence ce que la personne AURAIT travaillé ce jour-là (principe du « Lohnausfall ») : férié : EFZG § 2 ; maladie : EFZG § 4 ; congé : le salaire suit BUrlG § 11, mais pour le compte d'heures, un jour de congé vaut le temps prévu de la personne ce jour-là.

Donc : **`h/AT` pour un jour qu'elle travaille, `0` pour un jour qu'elle ne travaille pas.** La fiche cite **ces deux articles et rien d'autre** (EFZG § 2, EFZG § 4) ; BUrlG § 11 est nommé pour le salaire, pas pour le compte d'heures.
Et M5 le borne explicitement — à reprendre tel quel sur la capture : **« C'est une règle de paie de la maison, sur la capture au propriétaire, pas un avis juridique. »**

### 10.2 Le cas (C), le samedi : corrigé DANS ce lot
Tranché : **oui, sous la même clé.** d2 apporte déjà les jours de la personne, et « laisser un trou muet n'est pas acceptable ». Le banc 7 passe donc du statut « à décider » à celui d'exigence.

### 10.3 Mesure avant allumage, et le sens de l'écart
Tranché : **oui.** Une lecture seule de l'écart d'AZK **par personne et par mois**, montrée au propriétaire **avant AN**. Rien n'est réécrit, puisque l'AZK se calcule à la lecture (`Stunden.jsx:240`).
**Avertissement de M5 à ne pas perdre** : le **cas (B) fait BAISSER l'AZK affiché** de certains temps partiels — ceux qui recevaient `h/5` pour un férié tombant un jour non travaillé. Ce n'est pas un détail de présentation : c'est la part du changement qui se voit contre la personne, et elle doit figurer **sur la capture**. M5 l'écrit dans ECARTS.

### 10.4 Le ÷ 5 du Büro : hors lot, définitivement
`buero.js:1209`, `:1362`, `bueroKalender.js:134` — **hors de ce lot** (choix assumé par écrit, autre calcul). Noté au DIAG, et rien de plus. La § 9 reste exacte ; elle n'appelle plus de décision.

### 10.5 Confirmé sans réserve par M5
- la clé `lohn:gutschrift_personentage`, **AUS**, inerte à l'octet ;
- la garde « `fehlt: true` → on garde `/5` » (banc 6) ;
- l'ordre : **d2 livré et vert**, puis ce lot remplace **les deux termes ensemble** (banc 3) ;
- le banc 10 **des deux côtés** (ici et dans P54d2).

### 10.7 Le régime d'une semaine est celui de son LUNDI (M5 `az0p` point 2)

Cas relevé par paiea39-r : **une semaine se calcule avec un seul régime, celui
de son lundi, pour la liste ET pour le diviseur.** Un passage de 5 à 3 jours un
**mercredi** ne coupe pas la semaine en deux — elle reste entière à 5, et la
suivante est à 3 ; le changement vaut à partir de la semaine qui suit. C'est
déjà la date à laquelle se lit le Soll (`vertragsWochenstunden(sd, ma, lundi)`),
donc la paire `AT × h/AT = h` reste une identité. Lire les jours au jour le
jour donnerait, sur la semaine du changement, une **liste à 3 jours contre un
diviseur à 5**, et l'AZK repartirait de travers comme dans le bug 03-M1.
Bancs ⑧bis : la semaine du changement entière à 5, la suivante à 3, le diviseur
qui suit, et la borne dimanche/lundi (un « lundi » calculé un jour trop tôt).

### 10.6 Reste ouvert, pour M6 seul
- **Adosser ou non la clé à celle de d2** (§ 6) — M5 ne l'a pas tranché, c'est une question d'orchestration.
- **À qui revient le lot** (M5 : « M6 décide à qui il revient »).
- **La condition de départ** : M5 écrit « Ce lot ne se code pas avant que d2 soit vert ». Si le code part d'un d2 **partiel**, cela doit être dit au verdict — voir § 11.

sans code · aucun fichier de `src` touché · lecture seule au gel `8b2c35a640`
