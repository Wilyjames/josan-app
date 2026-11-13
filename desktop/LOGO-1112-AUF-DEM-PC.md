# Nouveau logo (12.11.2026, icône finale « JC · Aurore » choisie par le propriétaire à 11:3xZ) : les deux gestes qui ne se font que sur le PC du bureau

Le web (téléphone, PC, PWA installée) a déjà le nouveau logo : rien à faire.
Deux paquets portent leur icône À L'INTÉRIEUR du fichier et doivent être recompilés
sur le PC Windows du bureau, là où vivent `csc.exe` et la clé de signature Android.

## 1. Programme Windows (JosanCockpit-Setup.exe, version 1.0.1)

Icône déjà prête dans `desktop/windows/` (josan-cockpit.ico, kachel-256.png) et
VERSION déjà montée à 1.0.1 dans `JosanCockpit.cs`. Depuis la racine du dépôt :

    powershell -ExecutionPolicy Bypass -File desktop/windows/bauen.ps1

SANS `-IconNeu` : ce drapeau referait l'ancienne icône depuis le logo sur fond blanc.
Le script écrit `public/download/JosanCockpit-Setup.exe` et `versionen.json`.
Lancer l'exe une fois sur ce PC pour vérifier qu'il démarre ; ensuite seulement
commit + push + déploiement. Chaque PC installé se remplace tout seul au démarrage
suivant (versionen.json annonce 1.0.1).

## 2. Paquet Android (JosanCockpit.apk, versionCode 3)

Dans `C:/Users/wilfr/josan-twa/twa-manifest.json`, ajouter (ou corriger) :

    "monochromeIconUrl": "https://josan-cockpit.de/icon-monochrome-512.png",

C'est ce champ qui donne à la barre d'état le train blanc au lieu du carré blanc.
Puis, depuis `C:/Users/wilfr/josan-twa` (jamais avec `--help`, voir la mémoire
google-play-build) :

    cmd //c C:/Users/wilfr/AppData/Roaming/npm/bubblewrap.cmd update
    ./build-twa-gradle.sh

`update` retélécharge les icônes depuis josan-cockpit.de (déjà les nouvelles) et
monte versionCode à 3. Vérifier l'empreinte du signataire (apksigner) = celle de
`public/.well-known/assetlinks.json`. Copier l'APK en
`public/download/JosanCockpit.apk`, puis :

    powershell -ExecutionPolicy Bypass -File desktop/windows/bauen.ps1 -AndroidVersion 3

Puis commit + push + déploiement. Le `.aab` signé part sur Google Play quand le compte est ouvert.
