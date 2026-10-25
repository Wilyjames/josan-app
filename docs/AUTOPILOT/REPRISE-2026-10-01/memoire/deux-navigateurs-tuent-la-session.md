---
name: deux-navigateurs-tuent-la-session
description: "Le jeton Supabase tourne à chaque chargement ; rafraîchir la session d'un profil de campagne dans un second navigateur la tue pour le lanceur. Connexion dans la fenêtre depuis le 14.09."
metadata: 
  node_type: memory
  type: project
  originSessionId: fccced87-22ca-4882-8ef8-0327eb03354d
  modified: 2026-09-16T20:21:14.926Z
---

Mesure du 14.09.2026, profil `profil-vt2609-unterkunft`. `scripts/v10/oeil/vt2609-profile.mjs` ouvre le dossier de profil et voit l'application (« Guten Abend », le menu STEUERUNG) : il conclut « session déjà ouverte » et ne tape rien. Six secondes plus tard `schirm.mjs` ouvre le MÊME dossier et trouve le formulaire de connexion.

Les deux disent vrai. Le refresh token de Supabase **tourne à chaque chargement de l'application** : le premier navigateur consomme le jeton du disque, en reçoit un neuf, et se ferme ; le second arrive avec un jeton déjà dépensé. C'est K-1715 §1 sous un autre jour, où une copie de session déconnectait l'original.

**Conséquence pratique : ne jamais rafraîchir la session d'un profil juste avant de le jouer.** Le geste censé réparer est celui qui casse. `be-treiben.mjs` doit tourner avec `--ohne-sitzung`.

**La réparation est celle de K-1715 §2** : la session naît DANS la fenêtre qui mesure. `scripts/v10/oeil/vt2609-anmeldung.mjs` fait pour un compte de campagne ce que `anmeldung-im-fenster.mjs` fait pour le maître : carte `JOSAN-VT2609.json` du profil pour l'adresse (en clair, ce n'est pas un secret), coffre `~/JosanV10/rollen-konten.credential.xml` pour le mot de passe partagé, lu en mémoire et jamais écrit. `schirm.mjs` l'appelle quand `anmeldungImFensterErlaubt` refuse avec `kein_couloir` et que l'écran montre le formulaire.

**Le piège dans le piège.** La première version rendait « après soumission, l'écran dit anmeldeformular » et s'arrêtait là. Un mot de passe refusé, une adresse inconnue, un quota de sécurité et une fenêtre trop pressée rendent tous la même phrase, et aucun des quatre ne se répare au même endroit. Il faut lire le bandeau `.jg-err` / `[role=alert]` et attendre comme le fait `vt2609-profile.mjs`, jusqu'à 45 s au demi seconde.

Voir [[un-port-ouvert-ne-prouve-pas-un-navigateur-vivant]], [[sonde-authentifiee-profil-couloir]].
