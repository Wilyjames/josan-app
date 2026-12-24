# perf:ma_heute_sofort_1223 — le Mitarbeiter voit sa Schicht du jour avant que l'app soit chargée

**Clé** : `read_from["perf:ma_heute_sofort_1223"] = "an"` — **livrée AUS** (absente). Côté client seulement, aucune migration. Demande `ma:heute_block_1219` (déjà « an » en production).

**Profil** : Mitarbeiter seulement, sur la coque qui s'affiche pendant le chargement (`src/ma/MaSchlank.jsx`).

**Pourquoi** : la coque montre « Heute » d'après une carte que l'app a posée sur ce téléphone. Chaque matin, cette carte date d'hier : la coque disait « nicht gelesen » jusqu'à l'arrivée de l'app, 5,5 à 8 s plus tard.

**Ce que fait la clé**
1. Sans carte valable, la coque demande au serveur **sa part** de quatre semaines et de sa fiche (`src/ma/heuteSofort.js`), par la porte que l'app prend déjà. Le serveur décide seul de ce qui est à lui. C'est une lecture de plus par ouverture.
2. Le calcul est celui de l'app (`nextShifts`), pas une copie.
3. La coque reste devant l'app tant que celle-ci n'a rien écrit : avant, la carte disparaissait 1 à 2 s derrière « WIRD GELADEN ». Un onglet touché pendant ce temps ouvre le bon écran. Au plus 8 s ; une panne ou un avis de l'app passe tout de suite.
4. **Une phrase fausse disparaît** : une Schicht commencée depuis plus de 6 h sort de la carte de l'app. À 13 h, la coque disait « Heute kein Einsatz. » à quelqu'un parti à 07:00. Sous la clé, la coque redemande dans ce cas, et la Schicht du jour reste affichée toute la journée.

Rien de lu (réseau, droit, fiche ou semaine absente) → « nicht gelesen ». Jamais une Schicht devinée. Rien n'est écrit, ni au serveur ni sur le téléphone.

**Mesuré** (360×780, processeur ×4, 9 Mbit/s, 170 ms, monde de banc, téléphone sans carte du jour, deux séries alternées, médianes)

| | sa Schicht visible | app complète |
|---|---|---|
| aujourd'hui | 8,0 et 7,5 s (avec l'app) | 8,0 et 7,5 s |
| avec cette clé, `perf-ma-leicht` et les autres clés du lot | **1,7 et 1,5 s** | 5,9 et 5,7 s |

À la réouverture (fichiers en cache) l'app arrive en 2,8 à 2,9 s, avant que la carte ne soit lue : la clé n'y change presque rien.

**Il faut le build `perf:ma_leicht_1223`** pour ce gain : le calcul y a son petit morceau (`geteilt-heute`, 66 Ko). Sans lui, la clé reste juste mais attend le gros morceau de l'app.

**Pas essayé** : vrai téléphone, vraie base.

**Rückweg** : « aus » ou absente → la coque d'hier. Le téléphone garde la clé en mémoire (`v2:schalter_gemerkt`) : l'extinction vaut dès la carte suivante lue.

**Empfehlung: an**

**Bancs** : `src/__tests__/start-ma-leicht-1223/heute-sofort.test.js`.
