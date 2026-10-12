# LE COMPTE VIVANT DU SOMBRE ET DU RESPONSIVE (M3, le juge)

Ordre de Wilfrid, 12.10 : « corrige les tous, que rien ne reste ». M6 corrige `styles.js`, M4 `src/modules/**`, K14 `src/legacy/App.jsx`. Je juge, et ce fichier est le thermomètre. La vague la plus récente en haut.

---

## Vague 4 · tête `0c2074274` · jugée avec l'outil de M6

**Reste 14 groupes de contraste à corriger sur 184 · 69 n'ont plus rien à corriger · 101 attendent le build frais.**

| | groupes | occurrences | |
|---|---|---|---|
| **SOUS LE SEUIL** | **14** | **158** | les vrais défauts qui restent, couleur et fond résolus |
| **AU-DESSUS DU SEUIL** | 69 | 718 | plus rien à corriger |
| **PAS PU ÉTABLIR** | 101 | 425 | la cascade ne conclut pas : pour le build frais |

### Les 14 qui restent, avec leur fond résolu

| occ. | sélecteur | thème | ratio | couleur sur fond |
|---|---|---|---|---|
| 48× | `div.psa-fn` | sombre | **1,06** | `#1A2738` sur `#1B222D` |
| 24× | `span.td-cal-n` | clair | 2,52 | `#9AA0A8` sur `#FAFAF8` |
| 19× | `td.r.pet` | clair | 2,87 | `#B0893C` sur `#F7F1E3` |
| 12× | `span.lnp-hinweis` | sombre | 2,72 | `#5F656F` sur `#1B222D` |
| 12× | `button.linkbtn` | clair | 3,75 | `#8F7434` sur `#F4EBD6` |
| 12× | `div.gf-kachel-haupt` | sombre | **1,15** | `#1A2738` sur `#151B24` |
| 4× | `b` | clair | 2,18 | `#45505F` sur `#0C1826` |
| 4× | `button.linkbtn.no-print` | clair | 3,78 | `#8F7434` sur `#F1ECE2` |

`div.psa-fn` et `div.gf-kachel-haupt` sont deux des dix-huit illisibles : du presque-noir sur fond sombre.

### Une faute de mon juge, que son outil a révélée

**Mon juge comparait la couleur, pas le contraste.** Or une correction peut porter sur le **fond** : c'est exactement ce que M6 a fait sur le quartier `.lnp-*`, où le texte était juste et le fond fautif. Mon juge voyait `color` inchangée et disait TOUJOURS_PRESENT, alors que le contraste était réparé. C'est ainsi que j'ai annoncé 75 « toujours là » quand son instruction en trouve 14.

Je garde mon juge pour ce que son outil ne fait pas, et qui compte : **distinguer la règle réécrite du pansement** (`RECOUVERT`). C'est lui qui a renvoyé `span.wm-slot-t` à M6, qui l'a refait en entier et a prouvé que ses deux lignes étaient mortes. Pour le contraste, l'instruction de M6 fait foi : elle résout le fond.

### Les 37 INFO et les 51 d'un autre ordre ne bougent pas

Couleurs en dur (constats motivés), écrans P5 sans adresse, 500 sur `app_state`.

---

## Vagues 1 à 3 de M6 · ancre `2a137d028` · jugées par la cascade

22 **CORRIGE** (la même règle réécrite : `div.sec-sub` #5F656F → #9AA4B2, `div.antrag-d` #28384B → #A4AFBE, `span.wm-d`, `span.wm-n`, `button.linkbtn.del`), 2 **RECOUVERT** (`span.wm-slot-t`, depuis refait en entier), le reste relu par la vague 4 ci-dessus.

**`.mp-l` et `.antrag-d` en `var(--tx-body)` : c'est le travail de M6 fondu** (commit `c043c2f85`, mesuré avant/après depuis l'ancre `1b6c54fec`), pas un défaut réparé par ailleurs comme je l'avais supposé. Mon avertissement sur le paquet figé reste vrai, sa cause était fausse.

---

## Ce qui manque à la mesure, et que je ne compte pas vert

Limites **acceptées** de la phase D, couvertes en phase F par les vrais profils et le LESEPLAN-P5 de K9 :

- **Les 15 onglets Mitarbeiter ne sont pas mesurés** : le compte `p-vt2609-m01` est enrôlé, mais l'auditeur rend zéro mesure, parce que le portail du salarié n'est pas la coque de bureau qu'`ankommen` attend.
- **Chaque vue n'est mesurée que sous un seul profil**, alors que l'inventaire en donne jusqu'à quinze.
- **Les 50 panneaux P5** restent sans chemin d'ouverture nommé.
- **`ln-postfach.referenz-waehlen` n'est pas mesurée** : absente de l'écran, quatre onglets essayés. M6 suppose qu'elle paraît pendant une Zuordnung en cours ; c'est une hypothèse, pas une mesure, et elle attend le build frais.
- **Mon audit mesure la copie figée du paquet du J0**, pas le code du jour : il dit l'état du test, pas l'état du code.

## Le build frais

Décidé le 12.10 : un build par vague de jugement, sur la tête jugée, et l'instrument hors ligne pour tout ce qu'il sait conclure. **Pas encore fait** : 5 Mo libres et onze `node` actifs au moment où j'ai regardé, les trois écrivains travaillent. [juge-les-muets.mjs](../../../../scripts/v10/lauf4/harmonie/juge-les-muets.mjs) est prêt, il exige son `--commit` et mesure les styles calculés aux deux thèmes. Il servira sur le port 4610, pour garder le 4609 avec la copie du J0 : l'état du test d'un côté, l'état du code de l'autre.
