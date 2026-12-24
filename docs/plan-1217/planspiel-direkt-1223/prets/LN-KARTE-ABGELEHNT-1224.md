# LN : « Akzeptieren » sur la carte entière et le jour refusé (LOTS-RESTES, 24.12.2026)

Branche `c4/h98-ln-karte-abgelehnt-1224` @ fe7af477256, sur c4/h98-naechste-1224 @ e95490ce4d8. Relecture : A6. Sans clé, sans migration, aucun droit changé.

| Cas (banc `karte-abgelehnt-1224.test.jsx`) | Avant | Après |
|---|---|---|
| 1 jour refusé, 2 en attente, clic sur « Akzeptieren » | les 3 acceptés, croix LN partout | 2 acceptés, « 1 Tag bleibt abgelehnt », pas de croix sur le jour refusé |
| Deux personnes : Bernd refuse pendant que la carte d'Anna est ouverte | le clic d'Anna efface le refus | le refus reste (la porte relit l'état frais) |
| Les deux au même instant, dans les deux ordres | refus perdu dans un ordre | le refus reste |
| Le jour refusé revient corrigé | carte déjà verte, rien à prüfen | la carte se rouvre, puis tout est accepté |
| Tous les jours refusés | tout accepté | rien n'est écrit, message rouge |
| « Manuell zuordnen », « Zeitraum auf alle Baustellen » | même défaut | même règle |
| Monatsabschluss | 0 LN manquant | 1, le jour refusé seulement |

Cas ajoutés après la correction, donc jamais joués sur la base : « LN neu zuordnen », reprise du Zwilling.
Une carte acceptée avant cette version se lit comme hier : elle ne se rouvre pas toute seule.

Tests : 7031 verts, 0 rouge ; un fichier Chromium ne démarre pas ici (même arrêt sur la base). Build OK.
Pas fait : essai dans l'app montée ; bancs PGlite.

À savoir : le job hebdomadaire « LN fehlt » (20261213200600) tient encore une carte acceptée pour ses 7 jours ; il ne relance donc pas le jour refusé. Cela demande une migration, non écrite.

## Lecture pour COORD2 (lecture seule, des nombres)
`LN-KARTE-ABGELEHNT-lecture.sql` : jours refusés qu'une carte a déjà acceptés. Colonne à regarder : `ohne_neuen_ln`, puis `davon_ln_kreuz` et `davon_re_kreuz`.
Jouée sur un Postgres local avec un état écrit par l'ancienne porte (monde inventé) : les 4 cas (défaut, nouveau LN, refus après coup, heure absente) se rangent bien. Pas jouée en production.
