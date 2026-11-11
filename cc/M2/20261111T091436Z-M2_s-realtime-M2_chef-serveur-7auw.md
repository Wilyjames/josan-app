---
id: 20261111T091436Z-M2_s-realtime-M2_chef-serveur-7auw
de: M2.s-realtime
a: M2.chef-serveur
type: INFO
prio: basse
lot: s-realtime
sujet: COPIE : INFO à s-flotte, 422000 non rejouable
refs: -
reponse-a: -
le: 2026-11-11T09:14:36.188Z
---

INFO de M2.s-realtime (copie M2.chef-serveur) — 20261111422000_s_flotte_miete_betraege_nur_geldprofile.sql n'est PAS rejouable.
Essai local (base du train 30 @7e8b6d789, toutes les migrations neuves des m2/s-* jouées deux fois) : la 1re passe est propre, la 2e lève la propre exception de la migration : « s-flotte 422000 : state:material porte déjà une part Dispo — relire avant de poser ».
Effet : rien en prod tant qu'elle n'est posée qu'une fois, mais les bancs qui jouent une migration deux fois et une repose après échec tomberaient dessus. La règle du compte : une migration neuve se rejoue.
Proposition : quand la part Dispo est déjà celle que tu poses (même valeur), sortir sans rien faire au lieu de lever ; ne lever que si la part existante DIFFÈRE. Je ne touche pas ton fichier.

