---
name: page-download-et-programmes
description: "24.09 : page /download (toutes les versions, 6 langues) + programme Windows auto-actualisé (desktop/windows) + APK ; Mac .dmg et app iPhone impossibles sans compte Apple Developer ; comment publier une nouvelle version"
metadata:
  node_type: memory
  type: project
  originSessionId: 359be129-b3bb-478d-a232-a634fe34fc03
  modified: 2026-09-24T17:27:43.097Z
---

**EN LIGNE depuis le 24.09.2026 12:17:41** (production seule, version c903a9c3, paquet
index-CHFQuPkj.js ; staging aligné par « Gate Sweep » à 12:22:53, version ff98a06e).
Vérifié : 3 lectures concordantes, empreintes .exe/.apk servies = versionen.json,
lien du pied cliqué dans un navigateur ayant déjà le service worker → la vraie page.

**Page `https://josan-cockpit.de/download/`** (commits 4c8e4b3f, e9ccceab, 24.09.2026) :
`public/download/index.html` + `download.js` (la CSP interdit le script en ligne),
statique hors authentification comme [[pages-legales-et-propriete]]. Lien
« App installieren » au pied d'AuthGate (masqué en `display-mode: standalone`).
Six langues, même clé `josan_login_lang` que l'écran de connexion. Installation en
un clic par `beforeinstallprompt` (Chrome/Edge : Android, Windows, Mac) ; iPhone et
Safari = marche à suivre illustrée (Apple interdit tout autre chemin).

**Téléchargements et mise à jour automatique** : `public/download/versionen.json`
porte version, taille et SHA-256 de `JosanCockpit-Setup.exe` et `JosanCockpit.apk`.
Le programme Windows (`desktop/windows/JosanCockpit.cs`, C# 5 compilé par le csc du
.NET Framework livré avec Windows, 103 Ko, sans admin : LOCALAPPDATA + HKCU) ouvre
`msedge --app=https://josan-cockpit.de/` et, à chaque démarrage, lit
versionen.json et se REMPLACE si la version est plus haute et l'empreinte juste.
**Publier une nouvelle version du .exe** : monter `VERSION` dans le .cs, lancer
`powershell -ExecutionPolicy Bypass -File desktop/windows/bauen.ps1`, puis le banc
`pruefen.ps1` (17 contrôles sous `--testwurzel`, jamais sur le poste réel), commit
.exe + versionen.json ensemble, déployer. **Nouvel APK** (après [[google-play-build]]) :
copier en `public/download/JosanCockpit.apk`, relancer bauen.ps1 `-AndroidVersion N`.

**Décisions de le propriétaire, 24.09** : design « premium » navy/or (titres serif avec un mot
doré en italique, cartes à structure unique, appareils en titane montrant l'app réelle,
menu des langues à drapeaux ronds). Captures = écran de connexion PUBLIC seulement :
jamais l'intérieur de l'app sur une page publique (données de salariés).
**Mac .dmg et app iPhone : expliqué, le propriétaire « d'accord »** : sans compte Apple
Developer (99 $/an, idéalement au nom de Josan, D-U-N-S existant) macOS bloque tout
programme non notarisé et iOS n'installe rien hors App Store/TestFlight. À proposer
aussi : signature du .exe (ex. Microsoft Trusted Signing) pour ôter l'avertissement
SmartScreen « Der Computer wurde durch Windows geschützt ».

**Téléphone (fd4ef6b1, « pas harmonieux » deux fois)** : pas de boîte dans une boîte
(encadrés intérieurs → filets), héros centré avec le nom sur UNE ligne (10.6vw), un seul
bouton doré puis « Alle Versionen » en lien, appareils visibles aussi sur téléphone
(`.held-text{display:contents}` + `order`), chiffres en 3 colonnes. Le lien du pied
d'AuthGate reste visible dans l'app installée (6ddfb6ca) : le propriétaire le cherchait dans son APK.

**Fin de journée 24.09 (8fd3f022 en ligne 16 h 14 par Repair ; 7fd56937 poussé,
attend la bascule suivante)** : écran de connexion à une seule échelle sur téléphone
(carte 340 px, mention et liens sous la carte, `.jg-hinweis` masqué) ; maquettes
au format EXACT des captures (16/10 et 390/844, `aspect-ratio` sur l'écran, cadre
qui suit) ; dans les téléphones l'écran « Profil wählen » réel (`app-profilwahl.jpg`),
capturé par une sonde `schirm.mjs --produktion --filtre … --profil <couloir voie1>`
temporaire (un onglet neuf montre la porte de lui-même : le choix vit en
sessionStorage), puis sonde et rapport retirés ; bandeau `position:relative`.
Depuis 15 h : plus JAMAIS de production seule (« ça ne doit plus diverger »,
garde dans deploy-guard), un seul porteur, RAM mesurée avant tout lancement lourd.

**EN LIGNE deux mondes le 24.09 à 19 h 25 (87b22376, index-CUeptk42.js, staging 19:24:29
version 6234960c, production 19:25:00 version de6c793c)** : écran de connexion dans les
téléphones, bandeau non collant, raffinement téléphone (bloc @media 640 px en fin de feuille :
tout un cran plus fin et plus aéré, bureau intact), droit Teamleiter 7f5a99f1. Portage par
moi au créneau ouvert 17:33 par la Seitenabdeckung, deploy:beide entier (témoin
deploy-zeuge), suite complète 21 387 verts + 1 rouge environnemental (EADDRINUSE 45995,
rejoué seul 29/29). Reste chez le propriétaire : dire ce qu'il veut encore de « plus premium ».

**Soirée du 24.09, l'image du téléphone** : « Profil wählen » REFUSÉ par le propriétaire, retour
à l'écran de connexion (51939cca, « remets l'écran du login, c'est mieux »). Trois voies
mesurées pour une capture de l'intérieur : (1) production = AUCUNE Schicht dans aucune
semaine (sonde couloir, 12 semaines parcourues) ; (2) le monde de démonstration local
(`public/_vitrine-demo.html` rendant `<App/>` sans compte, réseau supabase bloqué par
interception) charge la démo et ouvre la Disposition, mais le MENU (`data-view`) n'existe
plus sans compte (les droits viennent du compte) : voie morte ; (3) le STAGING a des
Wochenplan pleins (plan:week:28.09-04.10.26 …) avec des noms DÉJÀ fictifs (M01 Jonas
Weber, M02 Emre Kaya…), lus par la fenêtre Dokumentation par SQL : la bonne source si
une capture de l'intérieur redevient nécessaire, sous couloir, hors tour, sans écrire.
Pièges : Vite dev n'écoute qu'en IPv6 (`localhost` oui, `127.0.0.1` non, port 5174 réel,
57653 = mandataire du panneau) ; une page hors index.html doit poser le préambule
`/@react-refresh`, importer les deps optimisées avec le `?v=<browserHash>` de
`node_modules/.vite/deps/_metadata.json` (react-dom_client en import par défaut,
@tanstack en nommé) et envelopper `<App/>` d'un `QueryClientProvider`.

**How to apply:** toute retouche de la page se vérifie par
`scratchpad/seite-pruefen.mjs`-type (puppeteer, 320 à 1440 px : débordement, libellés
coupés, erreurs console) sur un serveur local qui applique `public/_headers`. Piège
payé : dans `String.replace(x, "…")` la chaîne de remplacement transforme `$$` en `$`
(le `$$(` du script devenait `$(` : page vide) ; passer une fonction `() => neu`.
Lié : [[deploiement-arbre-propre]], [[deploiement-prevenir-les-autres-fenetres]], [[pwa-icone-et-distribution-17-09]].
