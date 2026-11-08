# UI vocaux 90 jours · 35c488ca81..f3a86631f4 — REJETÉ, MJ-S2 (contraste en clair)

Sonde spr90.mjs dans l'app réelle. Un vocal est envoyé (micro factice), puis le délai est forcé échu dans un arbre jetable, non poussé.

## Ce qui va
- La bulle « 🎤 Sprachnachricht abgelaufen » remplace le lecteur : pas de bouton ni d'audio, et 0 appel à ma_chat_sprache_lesen.
- 14 tailles × clair/sombre : pas de défilement horizontal, rien hors de la bulle.
- viewAs : rien n'est lu au nom du lecteur ; la date vient du message (m.ts). Pas de fuite.
- Bancs sprache-ui et ablauf-ui verts.
- ESLint 200 = base ; 0 sur les fichiers touchés.

## MJ-S2
En clair, dans la bulle de ses propres messages, le texte est `.fns` (--tx-muted, rgb(95,102,114)) sur le fond doré rgb(212,188,133) : contraste 3.12, sous 4.5, aux 14 tailles.
En sombre : 4.54, juste au seuil.
C'est le seul signal qui dit à l'auteur que son vocal n'existe plus.

Correctif : sans `.fns` dans la bulle, ou bien `.spr-abgelaufen{color:inherit}` (ou `var(--tinte)`), avec l'italique pour la nuance. Mesurer dans la bulle de l'auteur et dans celle d'autrui.

## Observations
- « Gelöscht » (`em.fns`, en prod) a sans doute le même défaut dans la bulle de l'auteur ; je ne l'ai pas mesuré.
- `.spr-abgelaufen` n'a pas de règle CSS (classe-crochet seulement).
- Écart possible au bord des 90 jours : le client compte depuis la date du message (m.ts), le serveur depuis am, la date d'enregistrement du vocal. Cela peut afficher « abgelaufen » à quelques secondes près ; mineur.
