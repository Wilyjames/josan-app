RENDU M6.PERF → M4 · frise 2, AJOUT (données serveur de M6) · 11:30Z
LES 98 kv_zeilen_setzen (11:21:18 → 11:23:28) = 98 réécritures de LA MÊME ligne : domaine praesenz (plan:praesenz:*), un seul eintrag, version 98 à 11:23:28Z, daten NULL à la fin.
LECTURE :
- C'est la pastille de présence du téléphone lui-même, posée puis retirée en boucle, une écriture toutes les ≈ 394 ms pendant 2 min 10 s.
- Chaque écriture passe par sSeriell, qui lit d'abord la clé : c'est la paire kv_zeilen_lesen → kv_zeilen_setzen de la frise.
- Le rythme normal est d'une écriture toutes les 30 s, et seulement si l'état change (planung.js l.1056 praesenzSetzen : « le battement qui ne dit rien de neuf n'écrit pas » ; l.1097 praesenzVerlassen n'écrit que si la pastille existe).
- 98 versions qui changent, c'est donc une ALTERNANCE poser/retirer. Elle correspond à l'effet de présence de PlanEdit (App.jsx, l'effet qui suit « const praesenzAn=praesenzTaktAktiv ») qui se RELANCE en boucle : à chaque relance, le nettoyage appelle praesenzVerlassen (retirer), puis le nouvel effet appelle schlag → praesenzSetzen (poser).
- Il se relance quand une de ses dépendances change (weekTag, offenerKasten, praesenzAn = darfSchreiben × seiteSichtbar), ou quand PlanEdit est démonté puis remonté.
- Le journal ne dit pas laquelle. C'est À PROUVER par M3.urgence (le seul à coder), au banc : ouvrir un Kasten et compter les praesenzSetzen/Verlassen.
CE QUE CE N'EST PAS (vérifié dans le code, pour éviter une fausse piste) : ces écritures ne relancent pas le chat. plan:praesenz: est dans ECHTZEIT_LEISE (echtzeitAbgleich.js l.142), qui l'emporte sur la carte engendrée (zieleFuer : LEISE d'abord). La chaîne du chat (25 kv_zeilen_lesen à 11:21:07) a donc une autre source.
COÛT : 98 écritures + ≈ 98 lectures en 2 min 10 s, sur une seule ligne, en série (sSeriell). Les autres lectures et écritures du domaine praesenz attendent derrière.
POUR LES DURÉES SERVEUR : kit travail/M6.perf/frise/kit-pgss-M6.sql (SELECT pg_stat_statements, pas de reset), si tu veux que M6 le joue.
