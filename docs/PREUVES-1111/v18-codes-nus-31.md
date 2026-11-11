# Mesures nues du delta train 31 (tête jugée `d39850566`)

Rien ici ne vit seulement dans mon brouillon : chaque verdict de `DELTA-31.md` se relit ci-dessous.

## Les passages

| passe | ce qui a été rejoué | BANK_TMP / TMPDIR | code nu |
|---|---|---|---|
| A | les 133 premiers des 266 bancs `src/__tests__/preuves-1111/` (fenêtres v02..v17 + les miens) | `banktmp-t31` neuf | **1** (87 fichiers rouges / 133) |
| B | les 133 suivants | idem | **1** |
| C | les 15 dossiers `parcours-086..100-1111` | `banktmp-t31c/NNN` neuf par parcours | 089 : **0** ; les 14 autres : **1** |
| D | les 15 dossiers des parcours de 006–085 dont une faute n'a pas de banc nommé | `banktmp-t31d/NNN` | 014, 036, 063 : **0** ; les autres : **1** |
| E | 6 bancs qui vivent hors `preuves-1111` | `banktmp-t31e/i` | voir ci-dessous |
| F | 093, 094, 099, 080, 084 rejoués après le piège Chrome | `/tmp/pwF/NNN` (court) | 093 : **0** ; 094, 099, 080, 084 : **1** |

## Passe E, banc par banc

| banc | code nu | lecture |
|---|---|---|
| `src/__tests__/rev-smart-1111/r4-p015-f3-antraege-entscheidbar.test.js ` | ** 0** | |
| `src/__tests__/parcours-034-1111/p034-01-teamleiter-gesten-browser.rouge.test.js ` | ** 1** | |
| `src/__tests__/l-horsligne-1111/p060-f1-startwache-offline.test.js ` | ** 0** | |
| `src/__tests__/rev-components-1111/p014-5-offline-bereich-sagt-nicht-neue-version.test.jsx ` | ** 0** | |
| `src/modules/lohn/__tests__/p058-5-freigabe-ohne-netz-sagt-es.test.js ` | ** 1** | |
| `src/__tests__/parcours-059-1111/p059-5-wochenstunden-ueber-168.test.jsx ` | ** 1** | |
| `parcours-034-1111/p034-01-teamleiter-gesten-browser.rouge.test.js` (rejeu, TMPDIR court) | **0** | le rouge de la 1re mesure était `Socket path too long` |
| `parcours-100-1111/p100-verlauf-richtigstellung-ohne-uuid.rouge.test.js` (seul) | **0** | rouverture P100-09 levée |

## Les 242 commits annulés au train 31

Construits ainsi, pour chacun des 16 reverts de `git log d39850566` :

```bash
git rev-list <fusion>^2 --not <fusion>^1
```

| wagon reverté | fusion annulée | commits annulés |
|---|---|---|
| `u-app2` | `27e97a2ea + 41769aee5 (reverts 13ac7dd8e, bfb86552d)` | 40 |
| `rev-unterkunft` | `87f412049 (revert d57540dc9)` | 40 |
| `rev-ln` | `5721149ac (revert e9ea362ed)` | 30 |
| `rev-fuhrpark` | `5099aa4cb (revert ee95dc3f4)` | 29 |
| `rev-todo` | `5c232a612 (revert ce7ca7239)` | 16 |
| `lot-h` | `82abeeead9 (revert 34e8c8488)` | 16 |
| `rev-rechte` | `f9f861a30 (revert 0759405ef)` | 14 |
| `c-antraege` | `8e1ffd470 (revert 5eb26ef30)` | 12 |
| `rev-verlauf` | `c594c5ad3 (revert b7756d1ae)` | 9 |
| `s-komm` | `810c6280c (revert 0a4f610a1)` | 8 |
| `rev-notifications` | `25e420fcb (revert 0744b2fa2)` | 6 |
| `lot-d` | `134b233ce (revert 81641884a)` | 6 |
| `l-woche` | `d5cc32962 (revert bbf82f64d)` | 5 |
| `s-realtime` | `5f3fa2788 (revert 5132952ce)` | 4 |
| `rev-ma-design` | `d4170644b (revert a4812a9a8)` | 4 |
| `s-index` | `1bef5d673 (revert 5b94c0532)` | 3 |

## Ancestralité vérifiée, correctif par correctif (les rouges qui auraient pu passer pour des rouvertures)

`git merge-base --is-ancestor <hash> d39850566` ; code 0 = DANS.

| faute | hash du delta | vrai correctif (colonne « correctif » de sa fiche) | DANS ? | conclusion |
|---|---|---|---|---|
| P007-3 | `35a2d2ba88` (tête rev-pwa) | `4ce1c4d2aa` (part mateam) ; part pwa jamais écrite | HORS | PAS DANS CE TRAIN |
| P030-3 | `ce7d2cbc7f` | `ce7d2cbc7f` | **DANS** | livrée derrière l'interrupteur `entscheidungen:nur_recht` (AUS) → pas une faute |
| P053-1 | `8429f3f0c2` (assemblage 31) | `70847ab99a` + `a409468211` | HORS / HORS | PAS DANS CE TRAIN |
| 054-1 | `8429f3f0c2` | `0db2e38adf` | HORS | PAS DANS CE TRAIN |
| 056-2 | `992228966b` | `996824a32a` | HORS | PAS DANS CE TRAIN |
| 058-3 | `9d7684a035` (wagon lot-k) | `0fe48b43fe` | HORS | PAS DANS CE TRAIN |
| P059-2 | `9d7684a035` | `762f613780` | HORS | PAS DANS CE TRAIN |
| 058-5 | `9d7684a035` | `ac5edfc35c` + `cd562af012` | HORS | PAS DANS CE TRAIN (le banc ne se charge pas : `../freigabeNetz.js` absent) |
| P059-5 | `9d7684a035` | `762f613780` | HORS | PAS DANS CE TRAIN |
| P067-3 | `d04d6564b2` | `c82f0b0a41` + `8ea65d97cf` + `d57a246b18` + `d04d6564b2` | HORS ×3, DANS ×1 | correction incomplète → PAS DANS CE TRAIN |
| P076-F6 | `46336c7d94` | `5071abdd62` (verwaltung) + `46336c7d94` (pflichten) | HORS / DANS | correction incomplète → PAS DANS CE TRAIN |
| P073-F4 | `105160ba19`, `ed856919e` | les mêmes | **DANS**, vivants | **ROUVERTE** |
| P087-F4 | `15b755d165` | `15b755d165` | DANS mais **annulé** (rev-notifications) | PAS DANS CE TRAIN |
| P097-4 | `9ec5f90230` | `9ec5f90230` | DANS mais **annulé** | PAS DANS CE TRAIN |
| P098-1, P098-6 | `9d7684a035` | correctifs lot-k | HORS | PAS DANS CE TRAIN (paie) |
| P098-4, P098-7, P098-8 | `b566f39087` (wagon) | `970706d35` | HORS | PAS DANS CE TRAIN |
| P100-03 | `0ac2191c4f`, `2af3435417` | `0ac2191c4f` | DANS mais **annulé** (rev-verlauf) | PAS DANS CE TRAIN |
| P090-01 | `fbe3ab299d` | **aucun** (fix-lib corrige P070-10, pas cette garde) | — | reste ouverte |
| P096-04 | `8310ecf95` | `8310ecf95` | **HORS** (train 32 visé) | PAS DANS CE TRAIN — faute toujours en prod |
| 086-1 | `11b5610b5d` | `11b5610b5d` + `feb977957b` | DANS / HORS | correction incomplète → PAS DANS CE TRAIN |
