# BLANC-O2-X18-ZUSCHLAG-01 · les majorations d'une nuit de changement d'heure se comptent en minutes vécues

**Ligne** O2 (Opus 5) · **branche** `sim5/korrektur` · **21.10.2026, 23 h 00 (Berlin)**
**Ferme** `BLANC-O2-X18-ZUSCHLAG-01`, ouvert par moi-même le 21.10 à 21 h 15.

## La décision

le propriétaire, 21.10.2026 vers 22 h 20, a délégué (« decide tt selon tn vorschlag »,
`CONSIGNES-SIM5.md` §0 bis). La recommandation posée, et donc tranchée :

> la boucle du Wortlaut 455 se réécrit pour que les majorations de la nuit du
> changement d'heure se comptent **exactes**, et **l'attribution du JOUR ne
> change pas**.

Les deux moitiés ont été tenues, et la seconde est la plus importante : la règle
du Wortlaut 455 (« le jour suivant se compte en jours du calendrier ») est
intacte, mot pour mot, à sa place.

## Ce que le geste A avait laissé ouvert

La **durée** était juste depuis le geste A : `netMinutes` rend 495 min nettes
pour la vacation 22:00-06:00 du 24 au 25.10.2026 (9 h de présence réelle).
Mais `zuschlaegeFuer` posait encore ses majorations sur des créneaux
d'**horloge** : `brut = b0 - a` vaut 480, et `ratio = min(1, net/brut)` plafonne
à 1. Les 495 minutes payées ne rentraient pas dans une fenêtre de 480, et il
manquait un quart d'heure de majoration de nuit.

**Pourquoi agrandir `brut` n'aurait pas suffi.** Les 540 minutes réellement
écoulées ne se projettent pas sur les créneaux d'horloge 22:00→07:00 par une
somme : l'heure vécue **deux fois** cette nuit-là est 02:00-03:00, et elle est
de nuit comme de dimanche les deux fois. Il faut parcourir les minutes écoulées
et lire chacune **à son instant**.

## Le geste

`src/lib/lohn.js`, **1183 → 1231 lignes, les 48 ajoutées toutes en fin de
fichier.** Les quatre retouches dans le corps sont des remplacements 1 pour 1 :

| ligne | avant | après |
|---|---|---|
| 633 | `const ratio=Math.min(1,e.net/brut);` | une ligne de commentaire qui renvoie à la 638 |
| 638 | `const res=[];` | `const res=[];` + `gelebteMinuten(...)` + le `ratio` sur les minutes vécues |
| 656-657 | `for(i<brut)` / `t=(a+i)%1440`, `off` | `for(i<gel.length)` / `t=gel[i].t`, `d=gel[i].d` |
| 661-664 | 3 lignes de commentaire + `const d=new Date(...+off)` | 4 lignes de commentaire (455 et 455 bis) + `const wd=...` |

`git diff -U0` ne rend que `@@ -633 +633 @@`, `@@ -638 +638 @@`,
`@@ -656,2 +656,2 @@`, `@@ -661,4 +661,4 @@` et le seul ajout `@@ -1183,0
+1184,48 @@`. **Aucune citation ne glisse** : `zuschlaegeFuer` débute toujours
l.612, `netMinutes` l.926, et `src/__tests__/lauf4/heritage.test.js` rend 12/12.

**`gelebteMinuten(base, a, b0, brut)`**, en fin de fichier, passe par la **même
porte que `netMinutes`** : `minutenSeitBasis` (`lib/dates.js`), celle du geste A.
C'était le plus petit changement cohérent — l'utilitaire `zeitumstellungIn`
qu'O1 nommait comme manquant aurait été une seconde loi du même fait. Sans date
lisible, la fonction rend exactement la suite d'avant (`(a+i) % 1440` et le jour
du calendrier) : on n'invente pas une saison qu'on ne connaît pas.

## Les chiffres, les deux saisons, taux 20 €/h

Mesurés par `evidence/BLANC-O2-X18-ZUSCHLAG/zuschlag-deux-saisons.mjs`
(`avant.txt` / `apres.txt`). Aucune horloge truquée : les deux nuits portent le
cas pour de vrai.

### Octobre, nuit de 25 h (24→25.10.2026) — la maison payait **moins**

| | avant | après | cible |
|---|---|---|---|
| Nachtzuschlag | 8,000 h · 40,00 € | **8,250 h · 41,25 €** | 8,250 h |
| Sonntagszuschlag | 6,000 h · 60,00 € | **6,417 h · 64,17 €** | 420 × (495/540) / 60 |
| somme | 100,00 € | **105,42 €** | |

Les 420 minutes vécues du dimanche 25.10 comprennent **deux fois** 02:00-03:00.

### Mars, nuit de 23 h (28→29.03.2026) — la maison payait l'heure **sautée**

| | avant | après | cible |
|---|---|---|---|
| Sonntagszuschlag | 4,875 h · 48,75 € | **4,643 h · 46,43 €** | 300 × (390/420) / 60 |
| Nachtzuschlag | 6,500 h · 32,50 € | **6,500 h · 32,50 €** | inchangé, et c'est normal |
| somme | 81,25 € | **78,93 €** | |

Le total de nuit ne bouge pas en mars : toute la vacation est dans la fenêtre de
nuit, donc son compte vaut déjà `net`. Seul le **dimanche** se corrige, et dans
le sens qui coûte à la maison.

### Le témoin — une semaine ordinaire ne bouge pas d'un centime

Nuit du 17 au 18.10.2026, mêmes bornes : 7,500 h · 37,50 € de nuit,
5,625 h · 56,25 € de dimanche, **93,75 €** avant comme après.

## Les verdicts

* **Le banc du blanc** · `src/lib/__tests__/sim5-x18-zuschlag-gelebte-minuten.test.js`
  (15 contrôles, 5 sections). **Rouge d'abord** (`fix/rouge.txt`, 5 échoués pour
  la bonne raison : 8 au lieu de 8,25), **15/15 vert** ensuite (`fix/vert.txt`).
  La section ③ tient la promesse « aucune semaine ordinaire ne bouge », la
  section ④ rejoue les gardes S073-5/6/7 déjà posées.
* **Les voisins** · 20 fichiers, **322 verts, 0 rouge** — les 6 bancs lohn du
  domaine qui appellent `zuschlaegeFuer`, les 41 de G2, les 9 du geste A,
  BUGS-947 l03 (S073-3, S073-5/7, L16-A2), et les trois scénarios de mois.
* **Gate Sweep** · 673 portes, 4206 verts, **rot: 0** — identique au compte
  d'avant le geste. Aucune porte du registre ne nomme `zuschlaegeFuer`.
* **Les gardes, avant/après** · `gardes-avant.txt` et `gardes-apres.txt` sont
  **identiques fichier pour fichier**, le clamp S073-5/7 compris (22:00-02:00,
  net 600 → 4 h de nuit, pas 10).

## Ce qui n'a pas été touché

`src/lib/storage.js`, les jumelles déjà alignées du geste A
(`arbzg.js`, `planungsAssistent.js`, `woche.js`, `dates.js`), `src/diagnose`.
Aucun plafond n'a bougé, aucun rouge n'a été masqué.

## Un fait de machine, pas de Josan

Le même banc, le même arbre, à quatre minutes d'écart : **10,73 s** quand la RAM
libre était à 553 Mo, **3,97 s** quand elle était remontée à 2 270 Mo. La lenteur
des mesures de ce soir est une contention mémoire de la machine (7,4 Go au
total), pas un coût du code.
