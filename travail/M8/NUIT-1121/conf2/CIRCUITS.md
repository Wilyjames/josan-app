# M8.conf2 — circuits (nuit 21.11) — mis à jour 2026-11-21T02:45:44Z

| module | circuit | état |
|---|---|---|
| bestaetigung | Réponse du Mitarbeiter sur une position renumérotée (CONF2-1) | défaut → lot m8/nuit-conf2-1-1121 @803156843f, clé bestaetigung:plan_tor_1121 AUS, PRÊT |
| bestaetigung | Porte du plan, compte Mitarbeiter, planung = tables (R1) | vérifié sain (banc PGlite 11/11 : part de la copie KV, posée par le serveur dans la transaction) |
| bestaetigung | Lecture servie par le miroir (R2), lecture muette 4 s (R3) | vérifié sain (bancs du lot) |
| bestaetigung | Réponse hors ligne rejouée par la file (porte de rejeu) | dans le lot ; R4 (heure d'origine) attend M3 |
| planung → bestaetigung | Copie KV en retard sur les tables (repli kv:client) | non corrigé : la porte juge sur l'ancienne copie, l'app d'hier dans cette fenêtre (prouvé au banc) |
| planung → bestaetigung | Fenêtre entre plan enregistré et renumérotation de fond | non corrigé (hors lot, décision M6) |
| planung → bestaetigung | File hors ligne d'un poste Disposition | non corrigé (hors lot, décision M6) |
| bestaetigung | Réponse sans empreinte | non corrigé (la porte ne juge pas) |
| serveur | Garde trg_15y par position | non corrigé (migration : jamais cette nuit sans M6) |
