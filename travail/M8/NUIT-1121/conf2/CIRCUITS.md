# M8.conf2 — circuits (nuit 21.11) — mis à jour 2026-11-21T06:43:53Z

| module | circuit | état |
|---|---|---|
| bestaetigung | Réponse du Mitarbeiter sur une position renumérotée (CONF2-1) | défaut → lot m8/nuit-conf2-1-1121 @16cf0618bd (réserve CTRL levée), clé bestaetigung:plan_tor_1121 AUS, PRÊT |
| bestaetigung | Porte du plan, compte Mitarbeiter, planung = tables (R1) | vérifié sain (banc PGlite 11/11 : part de la copie KV, posée par le serveur dans la transaction) |
| bestaetigung | Lecture servie par le miroir (R2), lecture muette 4 s (R3) | vérifié sain (bancs du lot) |
| bestaetigung | Réponse hors ligne rejouée par la file (porte de rejeu) | dans le lot ; ne retire la file que si les gestes notés couvrent tout l'écart (banc 6/6) ; R4 attend M3 |
| storage → bestaetigung | Seconde écriture hors ligne de state:conf2 dans le même onglet : « Kollision (veraltet) » | MESURÉ (m8/nuit-storage-miroir-mesure-1121 @665fdf929d) : MaPlan.jsx:290 montre le texte brut, la réponse part quand même au retour du réseau ; non corrigé |
| planung → bestaetigung | Copie KV en retard sur les tables (repli kv:client) | non corrigé : la porte juge sur l'ancienne copie, l'app d'hier dans cette fenêtre (prouvé au banc) |
| planung → bestaetigung | Fenêtre entre plan enregistré et renumérotation de fond | non corrigé (hors lot, décision M6) |
| planung → bestaetigung | File hors ligne d'un poste Disposition | non corrigé (hors lot, décision M6) |
| bestaetigung | Réponse sans empreinte | non corrigé (la porte ne juge pas) |
| serveur | Garde trg_15y par position | non corrigé (migration : jamais cette nuit sans M6) |
| storage / kvEigen | Mesure n°66 : un Mitarbeiter modifie un existant interdit, 12 clés (MESURE-66.md) | MESURÉ : 9 clés par ligne + antraege = refus nommé, sain ; fuelreq et sonstige_antraege = 200 + chute silencieuse (succès annoncé, rien gardé) ; file « netz » sans fin seulement sur un poste sans rôle retenu ; non corrigé (mesure seule) |
| durchfuehrung | Constat sur une position renumérotée (n°15 DURCH-1) | défaut → lot m8/nuit-durch-1-1121 @e195a4b21d, clé durchfuehrung:plan_tor_1121 AUS, EMPILÉ sur CONF2-1 + N2, RENDU (attend OUI M3 sur la tête) |
| durchfuehrung | Le constat attend ses cloches (n°64) | défaut → même branche, commit e195a4b21d, sans clé |
| durchfuehrung | Constat depuis la Zeiterfassung / istSchritte (pas d'empreinte) | non corrigé : passe comme sous AUS (réserve du lot) |
| bestaetigung | CONF2-1 (b) : 2e réponse hors ligne gardée, non notée | défaut → lot m8/nuit-conf2-1b-1121 @bc94fc0be0, même clé bestaetigung:plan_tor_1121, EMPILÉ sur kollision-glocke, RENDU (attend OUI M3) |
| bestaetigung → einsatzsteuerung | CONF2-3 : retiré puis remis, la confirmation revit sans nouvel envoi (n°18) | défaut → lot m8/nuit-conf2-3-1121 @579114fa06, clé einsatzsteuerung:entfernt_wieder_senden_1121 AUS, RENDU (attend OUI M3) |
| anwesen → lohn | ANWESEN-1 : la présence suit la case, le nouvel occupant hérite (n°19) | défaut → lot m8/nuit-anwesen-1-1121 @e8ba9b34de, clé zeitbefund:anwesen_folgt_person_1121 AUS, RENDU (attend OUI M3) |
| anwesen / serveur | Sakra lit la case du collègue signalé (n°19b) | MESURÉ (banc PGlite @ba967cd769) : case vide pour le Sakra, motif qualifié perdu à la ré-signalisation, garde n°27 muette ; lot = migration, attend numéro + mot de M6 et OUI M3 |
| maDesign2 / Stunden | n°38 : l'écran Stunden juge au nom (homonymes, latent) | défaut → lot m8/nuit-stunden-nach-fiche-1121 @6c2cb6ce4f, clé ma:stunden_nach_fiche_1121 AUS, RENDU (App.jsx l.20011 libérée) |
