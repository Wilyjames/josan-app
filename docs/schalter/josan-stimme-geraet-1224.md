# `josan:stimme_geraet_1224` — Josan : la reconnaissance de la voix sur l'appareil

**Clé** : `read_from["josan:stimme_geraet_1224"]` = `"an"`. Livrée AUS. Client seul : aucune migration, aucun droit, aucune donnée de plus.

**Pourquoi** : ordre du Chef, 24.12., 13:19 : « la reconnaissance meme de la voix n est tjrs pas effective ». La dictée dépendait de `SpeechRecognition` du navigateur : rien sur l'iPhone installé, rien dans Brave ou Firefox, « network » ailleurs.

| Avant | AN |
|---|---|
| Le micro de Josan n'existe que si le navigateur porte sa propre reconnaissance | le micro existe partout où il y a un Worker, WebAssembly et un micro |
| Le navigateur peut confier le son à son fournisseur | le son ne quitte pas l'appareil : Vosk (Kaldi en WebAssembly) dans un Worker, petit modèle allemand servi par notre site (`/stimme/`), en morceaux de 4 Mio contrôlés un par un (`src/lib/stimme/geraet.js`, SRV2) |
| — | premier appui : « Sprache wird geladen … % » (47 Mo, une fois ; une coupure ne fait reprendre que le morceau en cours), puis le modèle reste sur l'appareil |
| Les mots arrivent selon le navigateur | les mots s'écrivent pendant qu'on parle ; la fin de phrase est reconnue seule ; « sechs bis vierzehn uhr » devient « 6 bis 14 Uhr », « halb sechs » « 5:30 Uhr », « vom vierten januar » « vom 4. Januar » |

Autre langue que l'allemand, ou moteur qui ne se charge pas : la dictée du navigateur prend le relais quand elle existe. AUS : l'écran d'aujourd'hui, à l'octet ; le Worker et le modèle ne sont jamais demandés.

Mesuré le 24.12. (40 phrases de Josan, voix de synthèse, propre et avec bruit de chantier ; 33 vraies voix) : 25 % de mots faux (27 % dans le bruit), 0,4 s par phrase. Les noms mal entendus sont rapprochés par `lib/assistent/namen1224.js` (clé `josan:namen_1224`), à la porte de la question, pour le texte dit comme pour le texte tapé. Pas de liste de mots donnée au moteur : mesuré, il refuse tout nom absent de son dictionnaire et perd des phrases (9 justes sur 40 au lieu de 16).

Aucun plafond de durée ni de longueur (COORD, 24.12.) : Vosk ferme une phrase de lui-même après 20 s, même au milieu d'un mot ; l'app continue alors d'écouter et met les parties bout à bout. L'ordre finit à la pause.

**Rückweg** : `update public.app_config set value = value - 'josan:stimme_geraet_1224' where key = 'read_from';`

**Banc** : `src/__tests__/stimme-geraet/stimme-geraet.test.js` (le micro, la fin de phrase, le choix du moteur) et `src/__tests__/stimme-geraet-1224/` (le modèle gardé). Les morceaux sont faits par `scripts/stimme/vosk-packen.mjs`.

## Valeurs par défaut
Aucune valeur à régler.

**Empfehlung: an**
