# Remonter le banc de la voix
1. Un dossier `$S/voix` avec ces fichiers ; remplacer partout `/tmp/claude-0/s/242106313833/scratchpad` par `$S`. `ma8.sh` cherche la carte des clés dans `$S/k/KSTAMM.tsv` (ici : `KSTAMM.tsv`, noms de clés et états, aucun secret).
2. `pip install piper-tts sherpa-onnx onnxruntime vosk numpy pillow` ; `ffmpeg` est nécessaire.
3. Voix : `https://huggingface.co/rhasspy/piper-voices` ; allemandes dans `stimmen/`, étrangères dans `stimmen-x/` (fr_FR-siwis-medium, fr_FR-upmc-medium, tr_TR-dfki-medium, pl_PL-gosia-medium, pl_PL-darkman-medium, ar_JO-kareem-medium, ar_JO-clartts-medium), avec leur `.json`.
4. Modèle du serveur : `https://huggingface.co/csukuangfj/sherpa-onnx-whisper-turbo` (version int8 : encoder, decoder, tokens) dans `turbo/`, environ 1 Go.
5. Vosk pour les essais hors app : `https://alphacephei.com/vosk/models/vosk-model-small-de-0.15.zip`.
6. Lettres des sons : a, b français ; k turc ; p, q polonais ; r, w arabe ; c, d allemand ; 1 à 4 = c, k, p, a dans un bruit 5 dB sous la voix ; 5, 6 = c, k bruit aussi fort ; 8, 9, f, g voix 1,4 fois plus vite ; h 1,7 fois ; n bruit seul.
7. `offline/` : anciens essais de la décision entre les deux oreilles, sans navigateur ; ils importent des fichiers de `$S/wg/src/lib/stimme/`.
Les sons ne sont pas dans le dépôt : `synthG.py` et `laut2.py` les refont. Le bruit a une graine fixe ; la voix peut varier un peu.
