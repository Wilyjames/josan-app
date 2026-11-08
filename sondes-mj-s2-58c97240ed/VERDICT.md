# MJ-S2 isolé · 58c97240ed (coord/ma-chat-vocaux-s2, 7s82) — ACCEPTÉ

- Base : a0914353a2 (coord/hotfix-accueil) est ancêtre. 3 commits seulement : cc3bdee6d3, f68785e3a4 et 58c97240ed.
  Aucune branche ma-design ni komm-design n'est contenue (vérifié avec merge-base sur toutes les branches distantes `*ma-design*` / `*komm-design*`).
- Contraste dans l'app réelle (spr90.mjs : vocal envoyé, puis échu forcé dans un arbre jetable), bulle de l'auteur, 14 tailles :
  - « 🎤 Sprachnachricht abgelaufen » : 8.82 en clair (3.12 avant), 10.71 en sombre ;
  - ni lecteur ni lecture serveur ;
  - aucun débordement ;
  - mêmes chiffres que la sonde de B.ma2.
- « Gelöscht » : `.chat-geloescht{color:inherit}`. Umfrage dans la bulle de l'auteur : `--tinte`. Le code est vérifié ; la mesure de B.ma2 (8.82 / 10.71) n'est pas refaite au navigateur.
- Bancs kontrast-s2, sprache-ablauf, sprache-ui et viewas : 17/17. Mutant `.chat-geloescht` retiré : 1 rouge.
- La forme d'onde passe sur `--st-neutral` (jeton défini dans les deux thèmes), sans hex.
- ESLint . = 200 = base ; 0 sur les fichiers touchés.
