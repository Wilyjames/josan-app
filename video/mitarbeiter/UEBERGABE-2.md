# Übergabe 2 : le film par thèmes, rendu à Fable 5.1

8 octobre 2026, vers 10 h 55. Complète `UEBERGABE.md`. Rien ne tourne : aucun Vite, aucun Chrome, aucun rendu.


## 0. Ce que Wilfrid a dit de la vidéo 1 (Start, allemand), mot pour mot

« Il ya un probleme avec la video..il ya bcp de partie sauté..ge n edt pas synchrone avec les captures..recommence », « Donne ce travail a fabie », « Je suis tres decu...on doit egalement un peu plus ecouter la musique juste ub peu plus..et les captures doivent montrer au maximum ce que la voix dit...il ya des captures qui n avais rien avoir avec la voix ».

Et à la coordination (10 h 50) : « refait toi meme les captures ultra premium ..le maxi de capture possible par video et par theme..donne moi un resultat hyper mega premium ».


## 1. Mon diagnostic de la vidéo 1 (une image au milieu de chaque scène)

1. **Capture sans rapport avec la phrase** : la page /download a été capturée avec l'agent utilisateur d'un ORDINATEUR (viewport de téléphone mais UA de bureau) ; elle propose donc « Für Windows herunterladen » et l'onglet Windows, pendant que la voix parle d'« App installieren » au pied de l'écran de connexion, puis de l'iPhone et d'Android. À faire : capturer avec un UA iPhone puis un UA Android (`page.setUserAgent`), et l'écran de connexion avec son lien « App installieren » en bas.
2. **Une seule image pour une longue phrase** : une scène de 15 à 25 s reste sur UNE capture, alors que la voix y énumère trois gestes. C'est l'effet « parties sautées, pas synchrone ». À faire : une capture PAR GESTE nommé (plusieurs captures par scène), calée sur le mot de la voix (les WordBoundary d'edge-tts sont dans `<plan>.json` à côté de chaque wav : `{t, d, w}` en secondes).
3. **Zone trop petite** : le rectangle mesuré tombe parfois sur une étiquette de 19 px (« Notfallkontakt ») ; le zoom est alors nul et le flou couvre tout l'écran. À faire : agrandir le rectangle au bloc parent qui porte le geste, et limiter le flou aux scènes où la zone fait au moins un quart de l'écran.
4. **Musique** : Wilfrid veut l'entendre « juste un peu plus » ; dans `mischen2.py`, `g = 0.42` et `duck = 1 - 0.72 * env` : passer à `g ≈ 0.52` et `0.66`.


## 2. Worktree et code servi

Worktree `C:\Users\wilfr\AppData\Local\Temp\josan-video`, branche `video-mitarbeiter`, HEAD `8052a4ed46f642dd230364da4bdfbf9d7b05378b` (contient a03e1f085, donc 495). Mon ancien lecteur pour l'app est rangé dans `git stash` (« video-mitarbeiter : lecteur abandonné (491) »), à ne pas réappliquer. Vite : config `josan-video` de `.claude/launch.json`, port 5211.


## 3. Les quinze thèmes et leurs fichiers

| Rôle | Fichier | Remarque |
|---|---|---|
| Scènes et texte DE/TR des 15 thèmes | `video/mitarbeiter/themen.mjs` | 112 scènes, 81 à capturer par langue ; libellés « » traduits automatiquement |
| Captures (moteur) | `scripts/handbuch/video-szenen.mjs` | profil démo, onglet, gestes, rectangle MESURÉ ; 390 × 844 DPR 3 ; `node scripts/handbuch/video-szenen.mjs de,tr [thème ou scène,…]` |
| Préparation | `video/mitarbeiter/bauen2.mjs` | `node video/mitarbeiter/bauen2.mjs output/video-themen output/video-mitarbeiter/szenen <worktree>` |
| Voix | `video/mitarbeiter/stimmen.py` | edge-tts ; DE `de-DE-SeraphinaMultilingualNeural` −10 % −2 Hz ; TR `tr-TR-EmelNeural` −12 % −2 Hz ; chaîne `FINITION` (ffmpeg) ; cache par empreinte ; sorties `output/video-themen/{de,tr}/<thème>/` |
| Musique | `video/mitarbeiter/musik.py` | synthétisée par le script, propriété Josan, aucune licence ; extrait `output/video-mitarbeiter/musik/Musik-Probe-premium.mp3` |
| Mixage | `video/mitarbeiter/mischen2.py` | `python mischen2.py output/video-themen/<lang>/<thème>` (PYTHONPATH : outils + `video/mitarbeiter`) |
| Image | `video/mitarbeiter/film2.html`, `film2.js` | présentation de la planche validée par Wilfrid (`video/mitarbeiter/planche.py`, `output/video-mitarbeiter/planche/`) |
| Rendu d'un thème | `video/mitarbeiter/rendern2.mjs` | `node video/mitarbeiter/rendern2.mjs output/video-themen <lang> <thème>` → `output/video-themen/LIEFERUNG/<lang>/Josan-<LANG>-<nn>-<Titel>.mp4` (720 × 1280, 25 i/s, −16 LUFS, prêt pour WhatsApp) ; images identiques non rephotographiées |
| Enchaînement par thème | `video/mitarbeiter/themen-reihe.sh` | captures, voix, mixage, rendu DE puis TR, relecture du fichier |

Outils : `C:\Users\wilfr\AppData\Local\Temp\claude\C--Users-wilfr-josan-app\20692ad0-ec03-44ad-b319-347e941f483f\scratchpad\py` (edge-tts, imageio-ffmpeg, numpy, pillow) ; `FFMPEG` = `…\py\imageio_ffmpeg\binaries\ffmpeg-win-x86_64-v7.1.exe` ; `PYTHONIOENCODING=utf-8`.

De bout en bout pour un thème :
```
node scripts/handbuch/video-szenen.mjs de,tr 02-heute
node video/mitarbeiter/bauen2.mjs output/video-themen output/video-mitarbeiter/szenen C:/Users/wilfr/AppData/Local/Temp/josan-video
python video/mitarbeiter/stimmen.py output/video-themen
python video/mitarbeiter/mischen2.py output/video-themen/de/02-heute
node video/mitarbeiter/rendern2.mjs output/video-themen de 02-heute
```
(JOSAN_BILDER=output/video-mitarbeiter/szenen pour le rendu.)


## 4. Ce qui est capturé sur 495

Dossier `output/video-mitarbeiter/szenen`, 390 × 844 en DPR 3 (1170 × 2532), manifeste `manifest-<lang>.json` (rectangle en px CSS).

1. **Allemand** : les 81 scènes, dont 3 sans rectangle (09-material__zurueck avant correction, 06-checkliste__signieren, 06-checkliste__kunde). Les six scènes de Fabian (06-checkliste) montrent son ÉCRAN D'ACCUEIL : le lien « Später einrichten » ne répond qu'à un vrai clic de souris (corrigé dans le script, pas encore rejoué).
2. **Turc** : seulement le thème 01 (6 scènes) est à jour ; le reste est à capturer.
3. Les captures du dossier `output/video-mitarbeiter/bilder` (design 444, avant 495) ne servent plus.


## 5. Pièges nouveaux depuis UEBERGABE.md

1. Démo : l'écran Mitarbeiter se choisit par le panneau `.drp-btn` puis `.drp-item` (nom) ; Timon Neuber = MA ordinaire, Fabian Nack = Sakra avec Checkliste et Kontrolle mais premier démarrage pas fait, Dorian Hellmann = Sakra, véhicule, Fahrgemeinschaft, Kraftstoff, matériel (déjà en « Rückgabe wird geprüft »), Milan Alder = Unterkunft.
2. Ce qui n'existe pas dans la démo à cette date : « Team melden » (seulement le jour même du Sakra), la remise de matériel sur la Baustelle, « Ins Lager zurückbringen » pour Dorian. Semer ou choisir un autre profil, ou ne pas en parler.
3. Turc : comparer les textes en `toLocaleLowerCase('tr')` (İ, ı) ; un libellé de l'app porte souvent un émoji ou un complément (« 🗺 Route », « ⏰ Wecker laden (.ics) ») : chercher l'entrée la plus proche du dictionnaire (fait dans `video-szenen.mjs` et `bauen2.mjs`).
4. Langue de la tête MA : `JosanWahl` (clause 459), plus de `<select>` : ouvrir `.ma-lang .jw-knopf` puis `.jw-zeile` « TR ».
5. Sélecteurs réels : `.ma-week`, `.mcard`, `.bst-woche`, `.antr-btns`, `.antr-list`, `[data-anker="ma-stunden-kopf"]`, `.warn-gross`, `.sm-mappe`, `.jg-wrap`, page /download `.btn-gold.btn-gross` et `.schritte`.
6. Mémoire : quand la machine est sous 300 Mo libres, les voix, les mixages et les rendus ralentissent fortement ; deux épisodes de l'ancien rendu sont sortis avec des zones de zéros (relire chaque mp4 : `ffmpeg -v error -i f.mp4 -f null -`).
7. Arrêter un processus par motif de ligne de commande tue aussi la commande qui contient ce motif : composer le motif en morceaux.
