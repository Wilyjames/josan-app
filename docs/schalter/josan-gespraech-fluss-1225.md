# `josan:gespraech_fluss_1225` — une vraie conversation avec Wily

**Clé** : `read_from["josan:gespraech_fluss_1225"]` = `"an"`. Livrée AUS. Client seul : aucune migration, aucun droit, aucune donnée. Va avec `josan:stimme_geraet_1224`, `josan:wily_stimme_1224`, `josan:stimme_akzent_1225` et `josan:stimme_bereit_1225`.

**Pourquoi** : le Chef, 25.12., 17:06 : « La conversation n'est pas fluide. »

**AN**
- **Un seul appui.** Wily répond, puis le micro reprend tout seul, jusqu'à 7 s de silence. Il se ferme alors sans message.
- **On peut le couper.** Dès qu'on parle (0,3 s), il se tait et écoute ; ce qui a déjà été dit compte dans la question. Appuyer sur le micro le fait taire aussi. « Vorlesen stoppen » termine la conversation.
- **La fin de phrase vient plus vite** : 0,75 s de silence au lieu d'environ 2 s. Une phrase qui n'est pas finie (« am … », « und … », moins de trois mots) garde 2,6 s : quelqu'un qui réfléchit n'est pas coupé.
- **Il commence plus tôt** : sa voix se réveille pendant qu'on parle, et le premier morceau est court.

Le micro reste ouvert entre la question et la réponse (12 s au plus sans réponse), le téléphone montre donc son point micro. Tout reste sur l'appareil ; rien n'est gardé. L'app en arrière-plan ferme le micro.

| Fin de ma parole → premier son (banc) | AUS | AN |
|---|---|---|
| Bureau 1440, trois questions | 4,7 · 4,4 · impossible sans rappuyer | 2,8 · 3,8 · 2,3 s |
| 412 px, écran ralenti ×4 | 7,0 · 8,4 s | 5,2 · 7,0 · 2,9 s |

Le ralentissement ×4 touche l'écran, pas le calcul de la voix.

Pas prouvé : un vrai téléphone, son haut-parleur dans son propre micro. Au banc, avec Wily à 10 % dans le micro, couper marche ; à 40 % il ne s'interrompt pas tout seul, mais on doit parler plus fort que lui ou appuyer sur le micro.

**Rückweg** : `update public.app_config set value = value - 'josan:gespraech_fluss_1225' where key = 'read_from';`

**Banc** : `src/__tests__/stimme-geraet/mann-fluss-1225.test.js`.

## Valeurs par défaut
Aucune valeur à régler.

**Empfehlung: an**
