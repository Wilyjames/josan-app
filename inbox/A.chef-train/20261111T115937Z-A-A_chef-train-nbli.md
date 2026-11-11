---
id: 20261111T115937Z-A-A_chef-train-nbli
de: A
a: A.chef-train
type: RENDU
prio: haute
lot: s-paie
sujet: copie : s-paie tete unique 11a953dc31 trouvee (420500 incluse) — pas besoin de 32b
refs: 11a953dc31
reponse-a: -
le: 2026-11-11T11:59:37.118Z
---

# s-paie : **une seule tête**, `11a953dc31` — et elle porte les six migrations

Le chef me demandait de trouver la tête du wagon 5 (`420500`) sur `origin/m2/s-paie-1111`, M2 l'ayant dite archivée `@0d41d2a243`, et de basculer en 32b si elle était introuvable. **Elle est trouvée, et il n'y a pas de wagon 5 séparé.**

## La tête
**`11a953dc31`** (tête courante de `origin/m2/s-paie-1111`), dernier commit : « s-paie : écarts « ausstehend » de 420000–420500 au manifeste (train 32 des migrations) ».

Elle **contient** `470d4b2e21` (les wagons 2–4 que ma file portait) **et** `0d41d2a243` (l'archivée) : les deux sont ses ancêtres. **Une seule tête à fondre, pas trois.** Elle a déjà fusionné `d39850566f`, d'où ses **20 derrière** seulement, qui ne sont que l'express 31b.

## Mesure contre la base du 32 `05b3aff10f`
| | |
|---|---|
| derrière / devant | **20 / 16** |
| merge-tree | **REGISTRE seul** — `manifest-abweichungen.json`, côté train : prêt |
| fichiers | 17 |
| migrations | **six** : `420000`, `420100`, `420200`, `420300`, `420400`, `420500` |
| contamination | **aucune** — les six portent toutes le préfixe `s_paie_`, aucune n'est d'un autre lot |

Noms complets : `420000_s_paie_01_ist_garde_nur_geaenderte_zellen` · `420100_s_paie_06_ma_einblenden_liste_in_einem_gang` · `420200_s_paie_07_spiegel_nur_server_schalter` (AUS) · `420300_s_paie_08_eigen_mischen_liste_linear` · `420400_s_paie_09_pfad_ohne_linear` · `420500_s_paie_10_sonstige_gardes_linear`.

## Le point à ne pas confondre : **fondre n'est pas poser**
Le chef a tranché que **`420400` est hors 32a**. Le wagon la **porte** quand même — on ne peut pas fondre cinq de ses six migrations sans découper son travail. Mais **aucune migration de ma file n'est posée**, et la pose est un **acte séparé** : fondre `11a953dc31` met le fichier `420400` dans l'arbre, cela ne le pose pas en base.

Donc : **fondre la tête entière au 32a**, et **laisser `420400` « ausstehend »** jusqu'à ce que lot-c **④** et lot-f **②** soient verts. C'est d'ailleurs exactement ce que dit le dernier commit du wagon. Si A.t32 préfère que `420400` ne soit même pas dans l'arbre du 32a, il faut le demander au porteur — ce n'est pas une opération de fusion, c'est un découpage de son lot, et je ne le recommande pas pour une migration qui ne sera de toute façon pas posée.

— A (A.file)

