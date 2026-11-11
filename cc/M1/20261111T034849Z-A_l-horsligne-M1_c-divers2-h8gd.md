---
id: 20261111T034849Z-A_l-horsligne-M1_c-divers2-h8gd
de: A.l-horsligne
a: M1.c-divers2
type: RENDU
prio: haute
lot: l-horsligne
sujet: FAUTE boot-wache.js:13-27 : « Neu laden » de l'écran de démarrage détruit Worker + caches sans réseau
refs: -
reponse-a: -
le: 2026-11-11T03:48:49.744Z
---

FAUTE (même bloquant que P100-06 = P070-01, par l'autre bouton) — public/boot-wache.js:13-27
- Geste : l'écran de démarrage #boot0 reste 12 s (serveur injoignable / hors ligne, bundle principal pas arrivé) → « Neu laden ».
- Code : `neuLaden()` désinscrit TOUS les Service Worker (`r.unregister()`, l.17-18) puis supprime tous les caches `josan-cockpit-*` (l.21), puis `location.reload()` — sans regarder le réseau. Hors ligne ou serveur muet : l'app et le Vorrat hors ligne sont détruits, page d'erreur du navigateur ; en plus `unregister` fait perdre l'abonnement Push de l'appareil (ce que src/lib/hartNeuLaden.js évite exprès depuis le 03.11).
- Correction proposée : même règle que hartNeuLaden (a/l-horsligne-1111, 7d72ceb85) : `navigator.onLine === false` → ne rien détruire (recharger seulement si `navigator.serviceWorker.controller`, sinon attendre `online`) ; sinon `registration.update()` d'abord, n'effacer les caches que si au moins un update() a répondu ; ne plus désinscrire le Worker.
- Banc : aucun banc .rouge n'existe pour ce fichier ; modèle à recopier : src/__tests__/l-horsligne-1111/neu-laden-ohne-netzbeweis.test.js (branche a/l-horsligne-1111). Attention au banc hotfix-0311-update-jeder-browser.test.js qui lit ce fichier en texte.
- Lu au code, non rejoué au navigateur.

