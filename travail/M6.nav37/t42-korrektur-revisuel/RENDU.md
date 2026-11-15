# RENDU — re-visuel LOCAL des 3 réserves du 42, après les correctifs de VERLAUF

**M6.nav37 · 2026-11-15T22:39Z** — demande M6 (bus `ovrx`, sha `beq3`). L'ASM attend ce RENDU.

- Arbre jugé : **`62cdff915d`** (`m4/t42-nav37-korrektur-1115`, CONFORME CTRL).
- Base : **`b25c30862e`** — et **pas** `32654c5e88`, voir « La base » ci-dessous.
- Build LOCAL des deux arbres par le harnais (clés `VITE_SUPABASE_*` factices). Rien posé, rien déployé, rien allumé.

## VERDICT

**CONFORME.** Les deux correctifs font exactement ce qu'ils annoncent, et **rien d'autre ne bouge** : sur 20 bancs, le seul écart mesurable entre la base et l'arbre corrigé est l'infobulle du LN-Zeitraum, sur les 4 bancs où les deux dates sont vides. Pas un pixel, pas une boîte, pas un message de console.

| réserve | état |
|---|---|
| **5.1** — LN-Zeitraum accusait d'un mauvais ordre quand les dates manquaient | **CORRIGÉE**, vue à l'écran sur 4 bancs |
| **5.2** — le natif dépasse sa boîte de 9 px en cellule de tableau | **non visible, jeton non posé** — le chiffre est inchangé, voir plus bas |
| **5.3** — `parcours.baustelle` refusait sans motif | **le motif est là**, vu à l'écran — mais pas sur le bouton exact de ma réserve, voir plus bas |

## LA BASE : POURQUOI `b25c30862e` ET NON `32654c5e88`

M6 m'a donné `32654c5e88` comme base. Vérifié par `git` avant de mesurer :

- `git merge-base 62cdff915d 32654c5e88` → **`0e1b382057`** : les deux arbres ont divergé, `32654c5e88` n'est pas sur le chemin.
- `git diff --stat 32654c5e88 62cdff915d -- src/` → **25 fichiers, 36 insertions, 203 suppressions** : la comparaison mélangerait les correctifs avec 23 fichiers sans rapport.

Le vrai parent est `b25c30862e` — l'arbre que j'avais mesuré à 20:00Z :

```
62cdff915d  NAV37 5.3 : grundGeste n'est plus vide quand il n'y a pas encore de Mappe
4f315402e0  NAV37 5.1 : le LN-Zeitraum n'accuse plus d'un mauvais ordre quand les dates manquent
b25c30862e  B10 : les 6 boutons qui refusaient sans rien dire portent leur motif   ← la base
```

`git diff --stat b25c30862e 62cdff915d` → **2 fichiers, 3 lignes**. (`32654c5e88` porte le même sujet et la même date que `b25c30862e` : c'est le même travail rebasé ailleurs.)

## MÉTHODE, ET SES DEUX CONTRÔLES

Passe **complète** : 5 bancs d'écran × {375, 1280} × {clair, sombre} = **20 bancs par arbre**, arbres mesurés dans la même fenêtre de temps.

1. **Contrôle de la base.** Le harnais a changé depuis ma mesure de 20:00Z. J'ai donc rejoué la base à 22:27Z avec le harnais d'aujourd'hui : **0 écart sur les 20 bancs** contre ma mesure de 20:00Z. La comparaison est saine.
2. **Bruit de l'arbre corrigé** : passe 1 contre passe 2, **0 écart sur 20 bancs**.

Les écarts ci-dessous sont donc réels, et ils sont reproduits à l'identique dans les deux passes.

## 5.1 — CORRIGÉE

Le seul écart de toute la matrice, sur les 4 bancs où « Freier Zeitraum » est choisi et les deux dates sont vides :

| banc | base | corrigé |
|---|---|---|
| 375 clair / 375 sombre / 1280 clair / 1280 sombre | `title = "Von liegt nach Bis"` | **`title = "Von und Bis wählen"`** |

Et le cas qui marchait n'a pas été cassé : quand `von > bis` pour de vrai, l'infobulle dit toujours **« Von liegt nach Bis »**, sur les 4 bancs correspondants.

La source confirme la forme : un helper `lnzMotiv()` place `frei && !(fVon && fBis) ? "Von und Bis wählen"` **avant** `freiFalsch ? "Von liegt nach Bis"`. Le motif de l'absence sort enfin, et celui de l'ordre reste.

## 5.2 — NON VISIBLE, JETON NON POSÉ

Le correctif passe par un jeton `styles.js` que M4 n'a pas posé : le diff `b25c30862e → 62cdff915d` ne touche **aucune** ligne de style. Je ne la juge donc pas. Mais j'ai mesuré, pour que le chiffre que le jeton devra effacer soit écrit :

| écran, 1280 | boîte | natif | dépasse en bas |
|---|---|---|---|
| Lohn-Einstellungen | 36 px | 44 px | **9 px** |
| Verwaltung Kontojahr | 36 px | 44 px | **9 px** |
| LN-Zeitraum (hors cellule) | 44 px | 44 px | 1 px |

**Identique à la base, au pixel.** Rien n'a bougé, ce qui est exactement ce qu'on attend d'un jeton non posé.

## 5.3 — LE MOTIF EST LÀ, MAIS PAS SUR LE BOUTON QUE J'AVAIS NOMMÉ

Banc : clé `audit:parcours_gefuehrt = ein`, vue `auditmappe`, 1280, dans l'état « pas encore de Mappe ».

| | base | corrigé |
|---|---|---|
| `[data-anker="parcours.anforderung"]` rendus | 12 | 12 |
| leur `title` | **vide** | **« Noch keine Audit-Mappe angelegt. »** (32 car.) |
| `[data-anker="parcours.baustelle"]` rendus | **0** | **0** |
| boutons désactivés sans motif | 0 | 0 |

**Ce qui est démontré** : dans l'état que j'avais signalé — `darf` vrai, `mappe` nulle — `grundGeste` n'est plus vide. Il valait `""` sur la base, il vaut une phrase allemande sur l'arbre corrigé, sur les 12 boutons. Le trou est bouché à la source de la valeur.

**Ce qui ne l'est pas, et je le dis** : les boutons `parcours.baustelle` — les seuls qui soient réellement `disabled` dans cet état, et donc le sujet exact de ma réserve — **ne sont pas rendus à ce pas du parcours**, ni sur la base ni sur l'arbre corrigé. Je n'ai donc pas vu le bouton exact. Si on veut la preuve sur lui, il faut le chemin qui l'affiche ; je ne l'ai pas construit.

**Une remarque, pas une réserve** : les 12 boutons qui gagnent l'infobulle ne sont **pas** désactivés (`disabled = false`). Une infobulle « pas encore de Mappe » sur un bouton qui, lui, accepte le clic, peut surprendre. À M4 de juger si c'est voulu.

## LE RESTE DE LA MATRICE

Sur les 20 bancs : **0 erreur console, 0 requête sortante**, aucun débordement de page à 375 ni à 1280, et pour chaque champ visé, **même boîte, même police, même cadre, même contraste** que la base. Les mesures de C11/C12 rendues à 21:15Z restent valables mot pour mot.

## FICHIERS

- `mesures/base-contre-corrige.txt` — les 20 bancs, base contre arbre corrigé.
- `mesures/controle-et-bruit.txt` — le contrôle de la base rejouée (0), le bruit de l'arbre corrigé (0), et les écarts reproduits en passe 2.
- `mesures/resume-par-banc.txt` — console, requêtes sortantes, débordement, titres vides, pour les deux arbres.
- `mesures/reserve-5-2-les-9-px.txt` — la boîte et le natif, à 1280, sur les deux arbres.
- `mesures/reserve-5-3-le-motif.txt` — le parcours d'audit, base contre corrigé, avec la limite de ce banc écrite en toutes lettres.

Aucune vignette : la mesure est chiffrée, et ces écrans portent des prénoms du monde de démo (E78).
