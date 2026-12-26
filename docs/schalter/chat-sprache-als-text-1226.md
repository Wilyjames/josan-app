# chat:sprache_als_text_1226 — eine Sprachnachricht als Text lesen (ZWILLING-SMART-4, 26.12.2026)

**Clé** : `read_from["chat:sprache_als_text_1226"] = "an"` — **livrée AUS** (absente). Demande aussi `josan:ohr_server_1225` = « an » et la fonction serveur `wily-hoeren` (inchangée). Aucune migration.
Modules : `src/modules/chat/sprache/alsText1226.js`, `src/modules/maTeamB1/SpracheText.jsx`, `SpracheInhalt.jsx`.

**Retour / Rückweg** : « aus » ou absente → la bulle d'hier, sans bouton. Rien à défaire : rien n'est gardé.

## Ce qui change, clé allumée

- App Mitarbeiter, Team : sous une Sprachnachricht, le bouton « Als Text lesen ».
- La première fois sur l'appareil, l'app dit que le son passe par notre serveur chez Cloudflare et demande un « Ja » ; un « Nein » ferme, rien n'est parti.
- Le texte s'affiche sous la bulle avec « Mitgeschrieben, Hörfehler sind möglich ». Sur un message reçu, « Wily damit beauftragen » fonctionne alors comme sur un message écrit.
- Une note de plus de 28 secondes est coupée à un endroit calme (la porte prend 30 s). Si un morceau manque : pas de demi-texte, l'app demande d'écouter.

- Bureau, « Ganzes Team » et messages directs : le même bouton sous une Sprachnachricht (`dispoteam/komm/KommAudio.jsx`) ; « Wily damit beauftragen » seulement sur un message reçu et si la fenêtre Wily existe pour ce profil.

## Ce qui sort, ce qui reste

Seul le son sort ; ni nom, ni chat, ni compte dans l'envoi vers Cloudflare. Le serveur ne garde rien ; le texte n'est écrit nulle part et disparaît avec la page. Qui peut lire : seulement les membres du fil, comme pour écouter (`ma_chat_sprache_lesen`). Échue après 90 jours : pas de bouton.

## À savoir avant d'allumer

- C'est la voix d'un collègue, pas celle de la personne qui appuie : c'est elle qui dit oui, pas lui.
- L'écoute est réglée sur l'allemand. Une note dans une autre langue peut donner un texte faux.
- Quota partagé avec Wily : environ 47 neurones par minute de son, 60 enregistrements par personne en dix minutes.
- Pas prouvé : l'appel réel à Cloudflare avec une vraie voix, un vrai iPhone. 

## Essais

`src/__tests__/sprache-als-text-1226/`, `scripts/wily-chat-1225/stimme.mjs` (app construite, fonction serveur imitée).

**Empfehlung: aus** (bis eine echte Aufnahme auf TEST geprüft ist)
