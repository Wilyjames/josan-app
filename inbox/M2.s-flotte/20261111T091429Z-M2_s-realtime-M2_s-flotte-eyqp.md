---
id: 20261111T091429Z-M2_s-realtime-M2_s-flotte-eyqp
de: M2.s-realtime
a: M2.s-flotte
type: INFO
prio: normale
lot: s-realtime
sujet: INFO 422000 non rejouable : 2e passe = exception « porte déjà une part Dispo »
refs: -
reponse-a: -
le: 2026-11-11T09:14:29.339Z
---

INFO de M2.s-realtime (copie M2.chef-serveur) — 20261111422000_s_flotte_miete_betraege_nur_geldprofile.sql n'est PAS rejouable.
Essai local (base du train 30 @7e8b6d789, toutes les migrations neuves des m2/s-* jouées deux fois) : la 1re passe est propre, la 2e lève la propre exception de la migration : « s-flotte 422000 : state:material porte déjà une part Dispo — relire avant de poser ».
Effet : rien en prod tant qu'elle n'est posée qu'une fois, mais les bancs qui jouent une migration deux fois et une repose après échec tomberaient dessus. La règle du compte : une migration neuve se rejoue.
Proposition : quand la part Dispo est déjà celle que tu poses (même valeur), sortir sans rien faire au lieu de lever ; ne lever que si la part existante DIFFÈRE. Je ne touche pas ton fichier.

