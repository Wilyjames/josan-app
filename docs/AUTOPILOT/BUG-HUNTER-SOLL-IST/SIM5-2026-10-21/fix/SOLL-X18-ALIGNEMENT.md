# SOLL-X18-ALIGNEMENT · la nuit du changement d'heure se compte en heures écoulées

**Ligne** O2 (Opus 5) · **branche** `sim5/korrektur` · **21.10.2026, 21 h 15 (Berlin)**
**Ferme** `SOLL-TO-DECIDE-X18-DST-01` (dossier d'O3, branche `sim5/korrektur-o3`),
pour la part qui tombe dans `src/lib`.

## La décision

le propriétaire, 21.10.2026 au soir, cité au mot (`CONSIGNES-SIM5.md` §0 bis) :

> « Tranche en heures écoulées : la nuit du 25.10 compte le temps réellement
> écoulé (la nuit fait 9 h de présence réelle), pour le repos et la paie.
> Écris-le au Soll et fais faire les trois gestes. »

Geste ① sur trois. Les gestes ② (`App.jsx`, O1) et ③ (`src/i18n.js`, O6) ne sont
pas à moi et ne sont pas faits ici.

## La cause

La maison avait **trois** lois du même nom pour la question « combien de temps ? ».
Deux comptaient à l'horloge, en additionnant `jour × 1440 + minutes` ; une
comptait en temps réellement écoulé. Sur une nuit irrégulière elles divergent
d'exactement une heure.

| lecture | où | nuit du 24 au 25.10.2026 |
|---|---|---|
| horloge | `netMinutes` (`lib/lohn.js:926-929`) | 22:00-06:00 = 480 brutes, **450 nettes** |
| horloge | `arbzgMessung` (`lib/arbzg.js:236-238`) | repos sa 22:00 → di 08:30 = **630 min**, constat « <11h Ruhe » |
| horloge | `arbzgMap` (`lib/planungsAssistent.js:99-100`) | même constat, sur la cellule du plan |
| **écoulée** | `ruheVerstoesse` (`lib/woche.js:1101-1139`) | repos = **690 min**, **aucun constat** |

La lecture écoulée est la bonne, et elle était déjà **délibérée** : le commentaire
de `ruheVerstoesse` nomme cette nuit-là depuis le 02.09.2026. La décision de
le propriétaire en fait la loi de la maison ; les trois jumelles s'alignent dessus.

**Et le sens de mars est le plus coûteux.** Mesuré, pas raisonné : un repos
samedi 28.03 21:00 → dimanche 29.03 08:00 dure **réellement dix heures** (la nuit
fait 23 h). `arbzgMessung` en lisait 660, c'est-à-dire exactement onze heures, et
**ne sortait aucun constat** : le radar était muet pendant une violation réelle.
`ruheVerstoesse`, lui, voyait bien les 10 h.

## Le rouge, d'abord

`src/lib/__tests__/sim5-x18-zeitumstellung-verstrichene-stunden.test.js`, joué
`TZ=Europe/Berlin`, **sans `page.clock` ni `Date` truquée** : les semaines
19-25.10.2026 et 23-29.03.2026 portent le cas pour de vrai, il suffit de les dater.

- rouge : `evidence/SOLL-X18-ALIGNEMENT/fix/rouge.txt` — **6 échoués, 3 passés**.
  Les trois qui passent sont les témoins (le fuseau, une nuit ordinaire, une
  saisie impossible) : le banc n'échoue pas partout, il échoue là où il doit.
- vert : `evidence/SOLL-X18-ALIGNEMENT/fix/vert.txt` — **9/9**, et G2 **41/41**.

L'instrument d'O3 (`evidence/ABW-X18-DST-01/deux-lectures.mjs`) a été rejoué tel
quel sur ma tête avant toute correction : il rend les mêmes chiffres que chez lui
(copie en `evidence/SOLL-X18-ALIGNEMENT/deux-lectures-o3.mjs`). L'écart n'est donc
pas un artefact de son arbre.

## Le correctif

Un seul repère commun, puis quatre lectures qui s'y branchent.

| fichier | ce qui change |
|---|---|
| `src/lib/dates.js` | **ajout** de `minutenSeitBasis(basis, tage, minuten)` : les minutes réellement écoulées entre le minuit local de `basis` et l'instant qui porte, `tage` jours plus loin, l'heure d'horloge `minuten`. Posée **en fin de fichier**, après la dernière citation du LAUF 4. |
| `src/lib/lohn.js:926-929` | `netMinutes(von, bis, datum)` — `datum` **facultatif**, le jour du début du poste. |
| `src/lib/arbzg.js:230-238, 320-329` | `dienste` pose ses bornes avec `minutenSeitBasis` ; l'écart entre deux lundis est l'écart **réel**, plus `7 × 1440` en dur. |
| `src/lib/planungsAssistent.js:95, 99-100` | même repère pour `arbzgMap`. |
| `src/lib/woche.js:816` | `weekEinsaetze` passe enfin la date : `netMinutes(von, bis, dayDate(week.monday, d))`. |

**Rien n'est inventé quand la date manque.** Sans date lisible,
`minutenSeitBasis` rend `null` et chaque appelant retombe sur `tage × 1440 +
minuten`, c'est-à-dire sur le comportement d'avant. Une semaine ordinaire rend
**exactement** le même nombre qu'avant : seule une semaine qui porte un changement
d'heure bouge — et c'est précisément là qu'elle doit bouger. C'est ce qui explique
qu'aucun ancien vert ne se perde.

**`netMinutes` n'est pas déformée pour éviter un routage.** Elle a **21 appelants**
dans le dépôt, dont la plupart n'ont que deux chaînes `von`/`bis` et aucune date.
Un troisième argument facultatif laisse chacun d'eux intact et ouvre la porte à
ceux qui connaissent la date. Le seul appelant de `src/lib` qui la connaissait
déjà — `weekEinsaetze` — la passe désormais ; les appelants hors `src/lib` partent
en `ROUTAGE.jsonl`.

### Ce que je n'ai pas touché, et pourquoi

`src/lib/lohn.js:655-667` porte le **Wortlaut 455** du 08.10.2026 : l'attribution
du **jour** des majorations, en jours du calendrier, et il nomme déjà le
25.10.2026 comme jour de 25 h. Mon brief me l'interdit nommément, et la décision
de le propriétaire porte la **durée**, pas l'attribution du jour. Il n'y a **pas une ligne**
de moi dedans.

Il en reste un résidu, **mesuré et nommé** plutôt que laissé derrière :
`BLANC-O2-X18-ZUSCHLAG-01`, preuve `evidence/SOLL-X18-ALIGNEMENT/zuschlag-residu.txt`.
Au taux de 20 €/h, sur cette nuit : **avant** 7,500 h de Nachtzuschlag + 5,625 h
de Sonntagszuschlag = 93,75 € ; **après** 8,000 h + 6,000 h = 100,00 € ; la
présence de nuit réelle vaut 8,250 h. Le lot **améliore** le chiffre et ne le casse
pas ; il reste un quart d'heure de majoration sous le compte pour cette seule nuit.
La fermer demanderait de réécrire la boucle du Wortlaut 455 — donc une parole de
le propriétaire, pas un geste de correcteur.

## Le banc G2, qui ne voyait rien

`src/lib/__tests__/g2-arbzg-mesure-et-juge.test.js` existe **précisément** pour
empêcher que « deux lois du même nom divergent ». Il croisait `arbzgMap` contre
`arbzgMessung` — **les deux jumelles qui comptent déjà pareil**. O3 l'a prouvé :
**zéro occurrence** de `ruheVerstoesse` dans le banc. Trente-deux tests verts, et
la divergence d'une heure passait dessous. *Une garde qui se compare à elle-même
reste verte.*

Section **⑨** ajoutée (`G2 ⑨ les TROIS lois du repos ne divergent pas, changement
d'heure compris`) : le troisième terme entre au croisement, joué sur les deux
semaines irrégulières et sur une semaine ordinaire comme témoin.

**Aucune garde affaiblie.** Rien retiré, aucun seuil déplacé, aucun `skip`, aucun
timeout haussé : 32 anciens tests + 9 nouveaux = **41**.

**Et la nouvelle garde est rouge sur le code d'avant** — vérifié en restaurant les
cinq fichiers depuis `HEAD` et en rejouant G2 :
`evidence/SOLL-X18-ALIGNEMENT/fix/rouge-g2.txt`, **2 échoués / 39 passés**. Une
garde qu'on ajoute sans la voir rougir ne garde rien.

## Les contrôles

| contrôle | résultat |
|---|---|
| `sim5-x18-...test.js` | **9/9** |
| `g2-arbzg-mesure-et-juge.test.js` | **41/41** (32 anciens intacts) |
| voisins : `lohn`, `woche`, `agenten-zeit-monatsgrenze-und-mitternacht`, `wortlaut-374`, `wortlaut-479` | **159/159** (8 fichiers) |
| repos et chevauchements : `JOSAN-V2-R06`, `L05-doppelte-schicht`, `L05-ruheLuecken-zwei-raender`, `n321`, `n322`, `abschluss.lohnpruefung` | **99/99** (7 fichiers) |
| `node scripts/v10/gardes/gate-sweep.mjs` | 673 portes, **4206 verts, 0 rouge** |
| `npx vitest run src/__tests__/gate-sweep` | **55/55** (3 fichiers) |
| `src/diagnose/*.json` | **non touchés** |

## REMPLACER, JAMAIS INSÉRER

`arbzg.js`, `lohn.js`, `woche.js`, `planungsAssistent.js` et `storage.js` sont
cités **par numéro de ligne** par les artefacts du LAUF 4. Chaque fichier garde
**exactement** son compte de lignes, obtenu en réécrivant des lignes existantes
(blocs de commentaire compactés), jamais en insérant :

| fichier | avant | après |
|---|---|---|
| `lohn.js` | 1183 | **1183** |
| `arbzg.js` | 614 | **614** |
| `planungsAssistent.js` | 672 | **672** |
| `woche.js` | 1325 | **1325** |

Citations relues après coup : `arbzg.js:345`, `lohn.js:941/946/1023`,
`planungsAssistent.js:359/409/463/473`, `woche.js:899/951/1043/1128` — **inchangées**.
`dates.js` reçoit son ajout **en fin de fichier** (dernière citation : 222-223),
donc aucune ligne existante ne bouge.

`docs/AUTOPILOT/VT2609/LAUF-4/BEFUNDE-M4.jsonl` relu avant de corriger : ses six
constats tenus ouverts portent sur `src/modules/unterkunft/`, hors de ce lot.

## Ce qui part ailleurs

`ROUTAGE.jsonl`, deux entrées vers **O3**, la décision citée dans chacune :

1. `src/modules/durchfuehrung/differenz.js:44-50` — `spanneMinuten`, même
   arithmétique d'horloge, sans date.
2. `src/modules/zeitbefund/abrechnung.js:278` — `MINUTEN_MAX = 1440` plafonne une
   journée à 24 h, alors que le 25.10.2026 en dure 25 ; plus ses deux appels à
   `netMinutes` (l.338, l.640), qui peuvent désormais recevoir le jour.

Je ne touche pas ce plafond depuis ma ligne : **les plafonds de cette maison ne
montent jamais** sans que celui à qui le fichier appartient l'ait mesuré.

## Une conséquence pour la coordination

Le recalcul du Soll (S4) se rejoue après ce lot : **un oracle qui porte une
vacation enjambant la nuit du 24 au 25.10.2026 bouge, et ce n'est pas un écart —
c'est la décision qui s'applique.**
