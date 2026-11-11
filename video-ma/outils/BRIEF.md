# Brief — chapitres vidéo « Josan-App · Mitarbeiter »

But : de courtes vidéos tutoriel (téléphone vertical, ultra premium) montrant l'app RÉELLE côté Mitarbeiter, en allemand (tutoiement « du »).
Le moteur existe déjà et le chapitre pilote (Team) est validé comme modèle. Tu écris le SCRIPT DE CAPTURE d'un ou deux chapitres.

## Interdits absolus
- Ne modifie AUCUN fichier du dépôt /home/user/josan-app (lecture seule). Aucun commit, push, PR, stash. Tout ce que tu écris va dans
  /tmp/claude-0/-home-user-josan-app/ea299af2-fbf9-58ad-a2b4-98bbed64ffc7/scratchpad/ (ci-dessous « S/ »), dans TES fichiers (kN.mjs, eN-*.mjs, cap/kN, shots/kN-*).
  Ne modifie pas cap.mjs, render.mjs, stage.html, lib.mjs, seed.mjs, k3.mjs (partagés) — si tu as besoin d'une aide en plus, écris-la dans ton script.
- Réseau : seulement http://127.0.0.1:5173 (serveur vite déjà lancé ; s'il est tombé : `cd /home/user/josan-app && nohup npx vite --host 127.0.0.1 --port 5173 >/dev/null 2>&1 &`). Jamais staging/prod, aucun identifiant.
- Données de démo seulement : monde « palette » (`?dev=ma&welt=palette&mid=ma-13`, personnes « MA-13 », « MA-14 »…). Aucun nom réel de personne, aucun téléphone réel. N'utilise PAS le monde `?demo=ma` (noms réalistes).
- N'invente aucune fonction : ne montre que ce que l'app fait vraiment. Si une fonction demandée n'existe pas côté Mitarbeiter, ne la montre pas et dis-le dans ton rapport.
- Si un écran a un défaut (texte coupé, bouton mort, erreur console, écran vide), ne le masque pas par un artifice : évite de le mettre en avant, note-le (capture dans S/shots/) et rapporte-le.

## Outils (lis-les d'abord, ils sont courts)
- S/lib.mjs : `open()`, `shot()`, `dump(p, max)` pour EXPLORER (dump = texte visible + contrôles avec positions). Limite toujours la sortie (`| head -c 4000`).
- S/cap.mjs : moteur de capture. `const c = await start("k4", { path: "/ma/tank", time?, mid?, vor? })` ; `c.p` = page Playwright ; puis
  `await c.go()` ; `c.say("Texte *mot en or*")` (légende, reste jusqu'à la suivante) ; `await c.tap(locator, { nach })` (le doigt va au bouton, appuie, clique) ;
  `await c.type(locator, "texte")` ; `await c.scroll(dy, ms)` (page) ou `c.scroll(dy, ms, "css du conteneur")` ; `await c.ring(locator, ms)` (surlignage or) ;
  `await c.lang(locator)` (appui long tactile) ; `c.ruhe()` (cache le doigt) ; `await c.wait(ms)` ; `await c.zoomAuf(locator, 1.2)` / `c.zoomAus()` (rare : tout zoom rogne les bords) ; `await c.end()`.
  L'horloge est figée (défaut lundi 09.11.2026 07:30, Berlin ; `time` la change ; `c.p.clock.setFixedTime(...)` en cours de route).
  Les routes : `path` ∈ /ma/heute, /ma/plan, /ma/stunden, /ma/chat (Team), /ma/tank, /ma/material (la navigation se fait par la barre d'onglets `[data-anker="ma-tab-…"]`).
  Sélecteur de fichier : `p.on("filechooser", fc => fc.setFiles(S + "assets/…jpg"))` ; images de démo prêtes : S/assets/Foto-Absperrung.jpg, S/assets/Tankbeleg.jpg (génère la tienne par Playwright si besoin, sans marque ni nom réel).
- S/k3.mjs : LE MODÈLE (chapitre Team). Copie son style, son rythme.
- Vérifier ton chapitre : `cd S && node kN.mjs` puis un rendu d'essai dans le scratchpad :
  `node -e 'import("./render.mjs").then(m=>m.render({marke:"Josan-App · Mitarbeiter",titel:{nr:"0N",h:"Titre",p:"Sous-titre"},ende:{h:"Fragen?",p:"Schreib im *Team* an die Einsatzleitung."},chipRechts:"Josan-App",segmente:[{cap:"kN",chip:"0N · Titre"}]},"/tmp/claude-0/-home-user-josan-app/ea299af2-fbf9-58ad-a2b4-98bbed64ffc7/scratchpad/essai-kN.mp4"))'`
  puis planche : `./sheet.sh essai-kN.mp4 2.2 kf/kN-a.jpg 0` (14 vignettes par planche ; 4e argument = début en s) et REGARDE-la (outil Read). Corrige ce qui est coupé, trop rapide, vide, ou une légende qui ne correspond pas à l'écran.

## Règles de réalisation
- Un chapitre = 35 à 55 s de capture (jamais plus de 60). 6 à 10 légendes.
- Légendes : allemand simple, « du », UNE idée, 2 lignes au plus : ≤ 50 caractères au total. Un mot-clé en or entre *astérisques*. Chaque légende reste ≥ 2,2 s à l'écran. La légende dit ce qu'on VOIT à cet instant ; pose `c.say` AVANT le geste.
- Rythme : `ring` sur le bouton important (≈1,3 s) puis `tap` ; après un changement d'écran, 0,9–1,5 s d'arrêt ; `c.ruhe()` quand on lit. Pas de gestes inutiles.
- Emploie les mots de l'app tels qu'ils sont à l'écran (p. ex. « Neue Anfrage », « Beleg senden »).
- Les gestes passent par la vraie interface. Semer des DONNÉES de démo avant la capture (option `vor`, comme S/seed.mjs) est permis si un écran est vide dans le monde palette ; forcer un état d'écran ne l'est pas.
- Si une action échoue en local faute de serveur (envoi, upload), arrête la scène juste avant et dis-le dans le rapport.

## Ce que tu rends (message final, court)
1. chemins de tes scripts kN.mjs (capture finale passant sans erreur), durée de chaque capture ;
2. pour chaque chapitre : nr, titre (h), sous-titre (p ≤ 70 car.) proposés, et la liste des légendes ;
3. ce qui était demandé mais n'existe pas / n'a pas pu être montré, et pourquoi ;
4. défauts de l'app vus (écran, quoi, capture S/shots/…).
