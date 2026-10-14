# LAUF 4 · ANC3 — LES ANCRES D'APP, PAQUET 3

MODÈLE EXIGÉ : claude-opus-5

Branche : `l4c-anc3`, partie d'`origin/v2-socle`. Lot ouvert le 14.10.2026.
Paquet lu sur `origin/l4c-k7` à `0297ccb19`
(`docs/AUTOPILOT/VT2609/LAUF-4/ANKER-APP-A-POSER.md`, §④).

## Mon paquet, remesuré et non recopié

Les trois tables du socle ne sont PAS celles de `l4c-k7` (trois blobs différents) : le
glouton de `paquets()` rejoué sur les tables du socle rend ANC1 à 2 101 citations au lieu
de 2 315, donc une autre répartition. **La répartition qui fait loi est celle que les
trois fenêtres lisent**, c'est-à-dire celle du §④ de l'extraction, engendrée sur les
tables de `l4c-k7`. Rejouée sur ces tables-là, elle rend exactement l'attendu :

```
ANC3 21 fichiers 36 endroits 1368 cit 139 noms
```

C'est cette liste de 21 fichiers que je pose, et elle seule.

## Ce que je ne touche pas

| fichier | pourquoi |
|---|---|
| `src/modules/material/components/MaterialVerfolgung.jsx` (2 endroits, 65 cit.) | Le glouton du §④ le met dans ANC3, mais c'est l'un des **7 composants partagés** du §①, et mon brief les donne tous à ANC1 (« ni les 7 composants partagés »). Deux lots n'écrivent jamais le même fichier : je m'abstiens plutôt que de risquer la double pose. **Question à la coordinatrice ci-dessous.** |
| `docs/AUTOPILOT/VT2609/LAUF-4/APP-STRUKTUR-LAUF-4.json` (1 endroit, 1 cit.) | Artefact fabriqué (`scripts/v10/lauf4/app-struktur-4.mjs`), pas une source : il naît à la pose, chez la coordinatrice. Il n'y a pas d'ancre à y poser. |

Reste à ma main : **19 fichiers, 33 endroits**.

## État

| quand | ligne |
|---|---|
| 14.10, ouverture | OUVERT — paquet remesuré (21/36/1368/139), page posée, pose commencée. |
| 14.10, pose 1 | RENDU `FuhrparkBereich.jsx` — 8 endroits, 39 noms (28 gestes + 11 racines d'écran), 275 citations. eslint 0, `src/modules/fuhrpark` 0 (595 essais), les 6 bancs qui lisent le texte du fichier 0 (167 essais). Reste : 18 fichiers, 25 endroits. |
| 14.10, pose 2 | RENDU `MaChatSchichten.jsx`, `DispoChatFaeden.jsx`, `MaSonstigeAntraege.jsx`, `FgProbleme.jsx` — 4 endroits, 9 noms, 325 citations. eslint 0 ; chat+antraege+fahrgemeinschaft 0 (1 262 essais) ; les 9 bancs hors module 0. |
| 14.10, pose 3 | RENDU `LnManagementView.jsx` — 2 endroits, 18 noms, 141 citations. eslint 0 ; `src/modules/ln` 0 (985 essais) ; les 10 bancs hors module 0. |
| 14.10, pose 4 | RENDU `VerwaltungBereich.jsx` — 3 endroits, 16 noms sur 17, 130 citations. **DEUX BANCS ROUGES corrigés, pas remontés** : `n467` ④ (aucune ancre en double) et `agenten-format-baustellen-chat` (aucun style en ligne) — la FORME de pose a changé partout : un nom, un porteur, et les 14 enveloppes portent la classe `.jt-tor` de la maison au lieu d'un style de ligne. Détail dans `RAPPORTS/ANC3.md`. eslint 0 ; les 6 modules touchés 0 (3 792 essais) ; les 13 modules voisins + 9 bancs 0 (7 402 essais). Reste : 14 fichiers, 15 endroits. |

## BLOQUÉ — deux questions, exactes

**① `src/modules/ln/components/SakraKanal.jsx` n'est dans AUCUN des trois paquets. À qui ?**

Les deux fiches du Sakra-Kanal (`teamleiter-sakra-kanal`, 18 cit. ; `lnb-sakra-kanal`,
12 cit.) sont rangées par l'extraction sous l'endroit
`LnManagementView.jsx # LnManagementView / Sakra-Kanal` — mon paquet. J'y ai posé la
RACINE du fil (sous le nom du rôle qui le lit, voir `RAPPORTS/ANC3.md`). Mais « la ligne
d'un message », « son état lu / non lu » et « l'annonce épinglée », que les deux fiches
nomment aussi, sont rendues par `SakraKanal.jsx` — un fichier qui n'apparaît ni dans la
liste d'ANC1, ni dans celle d'ANC2, ni dans la mienne au §④. Je n'écris pas un fichier
hors paquet. **Me l'attribues-tu, ou va-t-il à un autre lot ?**

**② `chefin-bestaetigung-stellvertretend` (1 cit., V3) est un nom de MON paquet dont
l'élément est dans le fichier d'ANC1. Qui le pose ?**

L'extraction range ce nom sous `VerwaltungBereich.jsx` (mon paquet) parce que l'écran s'y
résout, mais la réponse « stellvertretend » est rendue par
`src/modules/verwaltung/components/BestaetigungenTab.jsx` — le paquet d'ANC1, où ANC1 pose
`verwaltung-bestaetigungen` (94 cit.) sur la rangée « wer hat für wen bestätigt », qui
porte justement la procuration. Je n'écris pas son fichier. **Recommandation : qu'ANC1
porte ce nom en même temps que le sien, sur la procuration de cette rangée.** C'est le
seul des 139 noms de mon paquet que je ne peux pas poser moi-même.
