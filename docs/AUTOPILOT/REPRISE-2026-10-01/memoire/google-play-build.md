---
name: google-play-build
description: Comment recompiler le paquet Android (TWA) — outils installés, chemins, et les deux pièges du PATH sous Windows
metadata:
  type: project
---

Le paquet Android se régénère avec **Bubblewrap** (pas PWABuilder), en local, sans rien d'interactif.

- Projet : `C:\Users\wilfr\josan-twa` (hors du dépôt) — `twa-manifest.json` + projet Gradle généré.
- Outils installés le 18.08.2026 sous `C:\Users\wilfr\.bubblewrap\` : JDK 17.0.11 x64, SDK Android (build-tools 36.1.0, platforms/android-36, platform-tools), Gradle 8.11.1 via le wrapper. `config.json` y pointe.
- Script de compilation : `scratchpad/build-twa.sh` — lit le mot de passe dans `signing-key-info.txt`, ne le met jamais en argv (le classifieur d'auto-mode bloque sinon).

**Trois pièges, tous rencontrés :**
1. `bubblewrap build` demande une confirmation si `manifest-checksum.txt` manque → l'écrire soi-même : `sha1(twa-manifest.json)`.
2. Bubblewrap invoque `gradlew.bat` **sans** `./` → mettre le dossier du projet dans le `PATH`.
3. La signature du `.aab` appelle `jarsigner` → mettre `…/jdk-17.0.11+9/bin` dans le `PATH`.

Générer le projet sans prompts = script node qui appelle `TwaManifest.fromWebManifest(<url du manifest>)` puis `TwaGenerator.createTwaProject()`. `enableNotifications: true` est **obligatoire** ici : `sw.js` a un handler `push`, sinon les notifications sont muettes dans l'app installée.

Voir [[google-play-paquet]] pour la clé et l'identifiant figés.

**17.09.2026, deux pièges de plus, tous deux payés :**
4. `bubblewrap update --help` et `bubblewrap build --help` N'AFFICHENT PAS l'aide : ils
   EXÉCUTENT la commande. Le premier a régénéré le projet et monté versionCode à 2 depuis
   le dossier courant ; le second a demandé le mot de passe sur un stdin fermé. Ne jamais
   « sonder » Bubblewrap avec --help ; lire le code dans
   `AppData/Roaming/npm/node_modules/@bubblewrap/cli/dist/lib/cmds/`.
5. Les mots de passe passent par `BUBBLEWRAP_KEYSTORE_PASSWORD` et `BUBBLEWRAP_KEY_PASSWORD`
   (lus dans `build.js`), jamais en argv. Script prêt : `build-twa.sh` (scratchpad du
   17.09, à recopier) : remet la version à 1, `update` la monte à 2, écrit
   `manifest-checksum.txt`, puis `build`. `update` retélécharge les icônes depuis
   josan-cockpit.de : DÉPLOYER les icônes web AVANT de recompiler.
   Le CLI n'est pas dans le PATH de Git Bash : `cmd //c C:/Users/wilfr/AppData/Roaming/npm/bubblewrap.cmd`
   depuis `cd C:/Users/wilfr/josan-twa` (il lit twa-manifest.json dans le dossier courant).
6. **`bubblewrap build` est CASSÉ sur cette machine (17.09, trois essais)** : `JdkHelper.getEnv()`
   copie `process.env` et prefixe la clé `Path` (win32) ; depuis bash la clé s'appelle `PATH`, la
   copie porte deux clés et cmd ne retrouve ni gradlew.bat ni cmd.exe ; depuis cmd il échoue aussi.
   **Chemin qui marche, à la main : `C:/Users/wilfr/josan-twa/build-twa-gradle.sh`** (Gradle
   assembleRelease, zipalign, apksigner `--ks-pass env:`, puis bundleRelease et jarsigner
   `-storepass:env`) ; lancé depuis Git Bash, 3 min, sort `app-release-signed.apk` et
   `app-release-bundle.aab` dans josan-twa. `bubblewrap update` (sans --help !) reste utile pour
   retélécharger les icônes servies et monter versionCode ; il a produit la v2 le 17.09 à 10 h 44.
   Le script `build-twa.sh` du scratchpad (variables BUBBLEWRAP_*) est donc à NE PAS reprendre.
   Empreinte du signataire vérifiée par apksigner : 0648d1e0…8bec, celle de assetlinks.json.
