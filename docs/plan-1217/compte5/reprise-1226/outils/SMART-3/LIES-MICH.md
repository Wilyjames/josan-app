# Outils de SMART-3

Tous supposent deux arbres : `/home/user/app` (branche de l'app, avec node_modules) et `/home/user/bus` (branche de la page). Ils prennent leur dossier de travail dans `S=/tmp/claude-0/s/941201548191/scratchpad` : remplacer ce chemin partout par le tien avant de les lancer.

| Fichier | À quoi ça sert | Commande |
|---|---|---|
| muster.sh | monte la page avec les données d'essai anonymes du bus | `bash muster.sh /home/user/bus <travail>` (7 s) |
| bau.sh | rebâtit le noyau depuis l'app, monte la page, puis remet kern.js du bus comme avant | `bash bau.sh` |
| env.sh | variables d'une sonde (à lire avec `.`) | `. env.sh` |
| schau.mjs | état des neuf moteurs et image | `PS_NUR=1440 node schau.mjs <nom> <leit 0/1> 0 [motor:1]` |
| daten.mjs | pose des questions à la page montée ; blocs séparés par une ligne `---` | `PS_NUR=1440 node daten.mjs fragen-profile.txt` |
| fragen-profile.txt | ouvre les 17 profils et les neuf moteurs, cherche un montant interdit ou un texte cassé | voir ligne précédente |
| eine.sh | un seul essai de la page | `bash eine.sh <travail> test-77-motoren-klar 390` |
| shards.sh, rot.cjs | grande série en 24 morceaux avec JSON, puis liste des rouges | `bash shards.sh 1 24` ; `node rot.cjs` |
| rotdat.txt, vgl.sh, vgl.cjs | rejoue les fichiers rouges sur deux arbres et compare | `bash vgl.sh` (9 min) ; `node vgl.cjs` |
| rouges-connus-289b399bab4.txt | fichiers rouges au train 66 et sur 289b399bab4, les mêmes | |
| pausen-bau.mjs | bâtit l'app de mesure de `c4/smart3-halb-1226` | `node pausen-bau.mjs <dossier dist>` |
| buspush.sh | pousse le bus, rejoue mon commit si un autre a poussé avant | `bash buspush.sh` |

Dans le dépôt de l'app, `scripts/motoren-1225/` : `erstklick.mjs` (premier appui sur un moteur, app montée), `uhr.mjs` (heure fixée), `welt-viele.mjs` (semaine multipliée), `schirm.mjs` (écrans).
