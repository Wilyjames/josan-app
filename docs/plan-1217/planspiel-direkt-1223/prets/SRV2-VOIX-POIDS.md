# La voix sur l'appareil : poids, temps, garde (SRV2, 24.12.2026, pour FONCTIONS-2)

## Fait : le modèle servi par nous, coupé et gardé (24.12., 18:00) — `c4/vosk-geraet-1224` @ 670c2d7b36511fb59b6734b12fd56d1fc438d51c
L'appel, pour FONCTIONS-2 : `src/lib/stimme/geraet.js` → `stand()`, `laden({ onFortschritt, signal })`, `bereit()`, `hoerer({ woerter, onTeil, onText })` → `{ ton(Float32Array, takt), fertig(), zu() }`, `loeschen()`.
- 47 Mo en douze morceaux de 4 Mio au plus, et le moteur (4,3 Mo), sous `/stimme/`. Chaque fichier porte son empreinte ; elle est contrôlée avant de garder.
- Coupure : seul le morceau en cours se recharge. Sans réseau, tout marche une fois chargé. Le modèle ne se garde plus qu'une fois, compressé : 51 Mo au lieu de 61 plus la copie.
- Prêt en 1,2 s (ordinateur), 8,7 s (navigateur bridé à un quart de cœur), sans figer l'écran plus de 0,3 s. Réponse après la phrase avec 40 mots : 0,06 à 0,17 s, bridé compris.
- `hoerer()` est prêt tout de suite : ce qui est dit pendant la préparation attend, il n'est pas perdu. Appeler `bereit()` à l'ouverture du micro.
- Le moteur se ferme après 3 minutes sans écoute. Moins de 3 Go de mémoire : `stand()` répond `kann: false`.
- Rien ne se charge sans demande ; aucun écran ne l'appelle encore. Refaire les fichiers : `scripts/stimme/vosk-packen.mjs`.

**Avis : Vosk, avec une liste de mots.** C'est le seul des trois assez rapide sur un appareil lent. La qualité se juge chez FONCTIONS-2.

Banc : Chromium, politique de sécurité de l'app telle quelle, un seul fil de calcul. « Lent » = le navigateur bridé à un quart d'un cœur de ce serveur. Ce n'est pas un vrai téléphone : à confirmer sur un appareil. Voix de synthèse (espeak), donc les textes ci-dessous ne jugent pas la qualité.

| | Vosk small-de 0.15 | Whisper tiny | Whisper base |
|---|---|---|---|
| Modèle | 46,5 Mo | 40,8 Mo (+ 2,5 Mo de vocabulaire) | 76,9 Mo (+ 2,5) |
| Moteur, envoyé compressé | 1,8 Mo (5,8 brut) | 2,7 Mo + 0,46 Mo de code | pareil |
| Premier chargement, estimé pour 10 Mbit/s / 2 Mbit/s | 39 s / 3 min 15 | 37 s / 3 min 05 | 66 s / 5 min 30 |
| Préparer, réseau à part : normal / lent | 3,5 / 14 s | 3,8 / 14,5 s | 4,0 / 18,6 s |
| Fois suivantes : normal / lent | 2,0 / 7,9 s | 3,4 / 12,6 s | 3,8 / 15,9 s |
| Attente après la phrase, normal | 0,1 à 0,2 s | 2,7 à 4,8 s | 4,8 à 6,6 s |
| Attente après la phrase, lent | 2,9 à 5,9 s ; **0,3 s avec une liste de 40 mots** | 10 à 19 s | 24 à 28 s |
| Mémoire en plus, au plus haut | 320 à 440 Mo | 430 à 460 Mo | 560 Mo |
| Gardé sur l'appareil | 61 Mo (IndexedDB) | 44 Mo (Cache) | 80 Mo |

- **Pourquoi Vosk est plus rapide** : il travaille pendant que la personne parle. Whisper commence après, et calcule toujours une fenêtre de 30 s, même pour deux mots.
- **La liste de mots** aide aussi le texte. Sans : « morgen brauche ich mai leute auf der baustelle den muss kraft hat ». Avec : « morgen brauche ich zwei leute auf baustelle den ». Un mot hors de la liste est perdu : à mesurer avec la vraie liste (gestes de Josan, chantiers, collègues), qui sera plus longue que 40 mots.
- **Whisper s'emballe** : sur une phrase il a répété « sehr » jusqu'à la limite, 20 s sur un appareil normal. S'il est retenu, borner `max_new_tokens`.

## Ce qui bloque, et la réponse
1. **Politique de sécurité.** Vosk 0.0.8 tel quel ne démarre pas : il fabrique du code (`new Function`), que l'app interdit. Ne pas ouvrir `unsafe-eval`. `SRV2-outils/voix/csp-vosk.py` remplace les trois endroits par des fonctions ordinaires : il démarre avec la politique d'aujourd'hui, et rend les mêmes textes. Whisper : mettre `env.useWasmCache = false` et prendre `ort-wasm-simd-threaded.wasm` (14 Mo) au lieu de la version « asyncify » (27 Mo).
2. **Fichiers trop gros.** Cloudflare refuse un fichier de plus de 25 Mio dans les assets. Vosk (46,5 Mo) et le décodeur de Whisper (30,7 et 53,7 Mo) dépassent. Deux voies : deux morceaux réunis par le Worker de l'app, ou le stockage Supabase, déjà permis par la politique. **Fait** (voir en haut) : des morceaux de 4 Mio, réunis sur l'appareil ; le Worker de Cloudflare n'a rien à faire.
3. **Aucun serveur tiers** : ni Hugging Face ni alphacephei à l'exécution, tout vient de chez nous.

## Garder sans gêner l'app
- Jamais au démarrage. Charger après l'accord de la personne, en disant la taille (« 48 MB, einmal »), de préférence en WLAN.
- Le moteur tourne à part (Worker) : pendant la préparation sur l'appareil lent, l'écran n'a jamais été bloqué plus de 0,2 s.
- Vosk garde lui-même son modèle dans IndexedDB : le ménage de `sw.js` ne touche que le cache des fichiers, il ne l'efface pas. Sans réseau, il repart en 8,4 s sur l'appareil lent, sans aucune demande.
- Préparer le moteur à l'ouverture du micro, pas avant ; le fermer (`terminate`) après quelques minutes sans parole, à cause des 320 à 440 Mo.
- Fait : `navigator.storage.persist()`, sinon le navigateur peut effacer les 61 Mo quand la place manque ; et un petit téléphone (2 Go de mémoire) : ne pas proposer (`navigator.deviceMemory`).

## Pas prouvé
Vrai téléphone, iPhone (Safari), vrai micro, réseau réel (les temps de chargement sont calculés), licence des modèles à relire avant la pose.
