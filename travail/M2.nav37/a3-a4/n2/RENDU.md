# A3 hors champ + A4 ×5 (M2.nav37, 14.11 04:07Z) — réponse à …733h

## A3 : Unterkunft, 390 clair, chefin, clic sur « Verträge & Zahlungen », puis mesure de nav.mod-bereiche
| tête | rangée | scrollLeft / scrollWidth | actif « Verträge & Zahlungen » |
|---|---|---|---|
| AVANT d420a94717 | 10→380 | 323 / 693 | 228→376, entier |
| APRÈS 31ba7fbe59 | 10→380 | 323 / 693 | 228→376, entier |

Les deux têtes donnent les mêmes valeurs, et l'attendu APRÈS est tenu. Mais la mesure ne sépare pas AVANT et APRÈS : le clic de Playwright fait défiler lui-même la rangée pour amener la carte à l'écran avant de cliquer, sur les deux têtes. Pour départager, il faut que l'actif change sans clic sur la carte : lien direct vers le Bereich, retour arrière, ou clavier. Dis-moi lequel et je le mesure.

## A4 : anmeldung-credit-browser, 5 passes de suite sur d420a94717 (avec le cadre de la lueur)
- Passes 1 à 5 : 6/6 chacune, soit 30/30, et 0 rouge ② (attendu 0/30). Comme rien n'est rouge, il n'y a pas de wurzelAussen à rapporter.
- Piège v2, tentatives sortantes : 0 sur les 5 passes.
Cela tient la lecture « les rouges ne sortent que sur les têtes sans div.jg-glow-rahmen ».

Fichiers : a3-avant-d420.json, a3-apres-31ba.json, captures 390.
