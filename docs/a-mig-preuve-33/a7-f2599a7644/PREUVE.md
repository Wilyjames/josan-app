# A7 express 33a — preuve PG16 (A.mig, 12.11.2026)

Branche m2/zero-a7-express-1111 @f2599a7644 : 20261111429305 + 20261111429310. 429300 : m2/zero-material-ma-1111 (md5 183ba12d…, même fichier sur zero-a7-leer).

| Étape | prod 32q (p32e) | tête du 33 @4d0df8522f (pf ; supabase/ = FIGÉ 9da32eaea6) |
|---|---|---|
| 429305, 429310, puis rejeu des deux | rc 0 ×4 ; seconde passe : catalogue identique | idem |
| Diff du catalogue après 33a | 1 ligne : app_state_ma_pruefen (greffe « schalter », 1 marque) | idem |
| Règle state:material | teile.nichtErhalten = schalter exact ; rest gleich ; bewegungen intact ; notiz 429310 ×1 | idem |
| + 429300 ×2 | ① sautée (marque toujours 1, pas de double effet) ; ② eintrag_eigen ; ③ bewegungen → schalter ; nichtErhalten intact | idem + ④ greffe 428700 |
| Comportement (pruefen) | AUS : nouveau signalement refusé (« nicht verändert ») · EIN : neuf à son nom accepté ; au nom d'un autre, retrait, changement : refusés | idem |

Le texte greffé par 429305 ① est le même, mot pour mot, que celui de 429300 ①. Seuls les messages NOTICE et EXCEPTION diffèrent.
Bancs de la branche (PGlite) : material-ma-nicht-erhalten et material-429305-schalter-form, 10/10.
Sonde staging (lecture seule) : sonde-a7-33a.sql, valeurs attendues en commentaire.
