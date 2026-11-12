---
name: pwa-icone-et-distribution-17-09
description: "17.09 : icône PWA = logo COULEUR bleu sur blanc (décision le propriétaire), fond de manifeste = thème (clause 93), guide d'installation 6 langues dans docs/handbuch/installation, raccourci bureau Edge --app, paquet Android à recompiler à chaque changement d'icône"
metadata: 
  node_type: memory
  type: project
  originSessionId: 419c90e4-f779-4499-9c93-5775ba6e7246
  modified: 2026-09-17T08:44:18.383Z
---

**Décision de le propriétaire, 17.09.2026 : « voici le logo qu'il faut »** = le logo couleur
(train bleu, texte bleu, sur blanc ; source haute résolution
`C:/Users/wilfr/Downloads/cropped-logo-91.png`, 599x340, aussi copié en
`docs/handbuch/installation/logo-farbe.png`). La variante or sur marine reste pour
l'écran de connexion et les exports PDF (LOGO_GOLD), mais PAS pour l'icône installée.

**Ce qui est en ligne depuis 10 h 37 (0ebefb7b + 1d23b2f2 sur v2-socle) :**
- `public/icon-192/512/180.png` : logo à 82 % sur fond blanc ; `icon-maskable-512.png`
  à 64 % (Android découpe un cercle de rayon 40 %, sinon les coins du texte partent).
- `background_color` DOIT rester égal à `theme_color` (#0A1523) : clause 93 du Wortlaut,
  banc `agenten-axe-r24-a7` ⑭ et `agenten-r24-die-schale` le refusent sinon. Je l'avais
  passé au blanc pour accorder le splash à l'icône, deux bancs rouges : remis au marine.
- Le paquet JS n'a pas bougé pour ce changement (icônes = public/), le SW non plus.

**Distribution aux Mitarbeiter (question de le propriétaire, même jour) :** on partage
l'ADRESSE, pas un fichier. Guide `docs/handbuch/installation/` (497f0f88) : six pages
A4, une par langue DE FR EN TR PL RO, QR + trois gestes par appareil ; régénérable par
`node docs/handbuch/installation/bauen.mjs` depuis la racine (dossier à part pour ne pas
entrer dans la boucle de `scripts/handbuch/pdf.mjs`). Envoyé à le propriétaire en PDF pour
WhatsApp. iOS : Safari, Partager, Sur l'écran d'accueil ; Android : Chrome, trois
points, Installer ; PC : Edge/Chrome, icône Installer dans la barre d'adresse.

**Sur le PC de le propriétaire (hors dépôt) :** raccourci « Josan Cockpit.lnk » sur son Bureau
(redirigé OneDrive : `OneDrive - Josan GmbH/Einsatzplanung/Josan GmbH/Desktop`) vers
`msedge.exe --app=https://josan-cockpit.de`, icône `%LOCALAPPDATA%/JosanCockpit/josan-cockpit.ico`
(conteneur ICO à charge PNG 256, logo bleu). Pas d'installateur .exe : refusé comme inutile
(150 Mo, redistribution à chaque version) ; la PWA installée depuis Edge est l'app de bureau.

**Paquet Android (TWA) : v2 COMPILÉE le 17.09 à 10 h 55** (versionCode 2, logo bleu vérifié dans l APK, même clé, envoyée à le propriétaire en .apk et .aab). Son icône est CUITE dans l APK, un changement d icône web
n'y change rien : recompilation obligatoire (voir [[google-play-build]]). Le 17.09 :
twa-manifest passe en versionCode 2, `maskableIconUrl` pointe sur icon-maskable-512.png,
`backgroundColor` marine. Le compte Google Play est toujours en attente ([[google-play-paquet]]).

**Why:** trois surfaces (web, bureau, APK) portent le même logo mais par trois chemins
différents ; changer l'un sans les deux autres laisse la maison avec deux icônes.
**How to apply:** tout changement de logo = régénérer les cinq PNG (script
`icons.mjs`, rendu Chrome sur fond blanc), garder fond = thème, redéployer, recompiler
le TWA, refaire le .ico du raccourci, régénérer le guide.
Lié : [[google-play-build]], [[deploiement-prevenir-les-autres-fenetres]], [[project-state]].
