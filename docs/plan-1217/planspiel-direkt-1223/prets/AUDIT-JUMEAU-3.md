# AUDIT-JUMEAU-3 · ce qui est derrière le jumeau · 24.12.2026

Fenêtre JUMEAU-3. Part : Zwilling-Steuerung, Regler, Ziele, réglages standard, mémoire, prévisions, coûts, autopilote ; le jumeau lit-il toute l'app ; chaque nombre contre son module ; les fonctions du serveur ; la liaison avec la paie, les LN, les Projekte et Josan.

Comment je regarde : l'app de production (h176, 2cb1d990d49) montée dans un vrai navigateur, avec les clés de production (`passation-coord2/listes/cles.tsv`, moins les six clés éteintes ou retirées ce matin) et un monde inventé (banc `scripts/planspiel-abnahme-1222`). Aucune vraie donnée, aucun vrai serveur.

État : **ouvert** = pas encore corrigé · **corrigé** = lot poussé, pas encore en production · **en production** = COORD a écrit l'heure dans « Posés ».

| N° | Point | D'où il vient | Ce qu'on voit aujourd'hui | Le défaut | Corrigé par | En production |
|---|---|---|---|---|---|---|
| 1 | Zwilling-Steuerung, « 13 warten auf dein Ja · Öffnen » | écran, geste joué (direction, 1440 et 390) | le bouton ouvre « Mein Überblick » en haut ; les 13 ordres sont dans la ligne fermée « Vorschläge des Zwillings », tout en bas | le geste ne va pas jusqu'au bout : il faut chercher puis ouvrir la ligne | 7665cbb8cea · `c4/jumeau3-wartet-oeffnen-1224` · images `bilder-JUMEAU-3/l1-*` | — |
| 2 | Fonctions du serveur appelées par l'app, sans fichier dans `supabase/migrations` | comparaison de tous les appels de l'app avec toutes les migrations du dépôt | 9 fonctions : `v2_praeferenzen_lesen`, `v2_praeferenz_setzen`, `v2_praeferenz_loeschen`, `v2_sicht_audit_schreiben`, `zwilling_auftrag_ja_version`, `zwilling_auftrag_ja_entwerten`, `zwilling_entscheidung_phasen_lesen`, `zwilling_entscheidung_phase_notieren`, `zwilling_entscheidung_operationen_melden`, `zwilling_entscheidung_bezuege_lesen`. Leurs clés sont allumées en production (`concept:v2_praeferenzen_1220`, `concept:v2_sicht_audit_1220`, `concept:v2_dossier_phasen_1220`, `…_mehrere_auftraege_1220`, `…_statistik_1220`, `fix:v2_ja_veraltet_1220`). Le SQL existe seulement dans `docs/plan-1217/compte3/besoins/` | soit elles sont posées en base sans fichier (onze versions du 20 et 21.12. sont « fichier absent » dans `listes/migrations.tsv`), soit elles manquent et l'écran se tait. D'ici je ne peux pas lire la base : **question à COORD** | — | — |
| 3 | Zwilling-Steuerung, « Seit wann » d'un Bereich | écran (Geld ouvert) | « Unter den letzten 2 Umstellungen ist keine für diesen Bereich », alors que le bas dit « Zuletzt umgestellt (0) » | deux nombres différents pour la même liste | ouvert | — |
| 4 | Zwilling-Steuerung, « Wann er handelt » | écran (Geld ouvert) | « Er arbeitet nur, solange im Büro jemand die App offen hat » | à comparer avec les tâches du serveur (`stufe4-server-lauf`, `netz-motor`, `vernetzung-tick` tournent en production toutes les 15 minutes) | ouvert | — |
| 5 | Anciens réglages, « Gleiches Ziel, vier Blickwinkel » | écran (« Alle weiteren Einstellungen ») | « Angestrebt 472 Std. · Heute bereit: 0 Std. » ; « Bei Störung 0 Std. statt 0 Std. » | un zéro sans raison dite ; le Wochenplan du même monde a 435 Std. planifiées et 375 confirmées | ouvert | — |
| 6 | Tâches du serveur vers Lexoffice | `listes/cron-prod.tsv` | `geld-lexoffice-auto-freigabe` (4 fois par heure) et `geld-lexoffice-auto-abgleich` sont actives en production | vérifier dans le SQL qu'elles ne font rien tant que `autopilot:geld_1214` est éteinte | ouvert | — |
| 7 | Prévisions, « 7, 30, 90 Tage » | audit du Chef du 23.12., page 9 | — | « 30 Tage » compte 28 jours, « 90 Tage » 91 ; « précision non mesurée » à dire quand il n'y a aucune comparaison | ouvert | — |
| 8 | Autopilote, reprise après un arrêt | audit du Chef, page 10 | — | après un arrêt pour source manquante, une réponse vide permet la reprise ; le motif doit rester jusqu'au retour de la source | ouvert | — |
| 9 | Coûts, « Die Grenze hält » avec un prix manquant | audit du Chef, page 2 | — | écran de la ville (JUMEAU-1) ; je vérifie le calcul derrière | ouvert | — |
| 10 | « Kette der Stunde » : chaque nombre contre son module | écran des anciens réglages | Beauftragt 277,5 · Geplant 262,5 · Bestätigt 232,5 · Durchgeführt 217,5 · Freigegeben 142,5 Std. | à comparer avec Wochenplan, Durchführung, LN et Lohn du même monde | ouvert | — |
| 11 | Anciens réglages : Ziele, Glieder, Fristen, Szenarien, Vergleich, Selbstständigkeit, Übersicht, Dossier, Einstellen, Schwellen | écran | la page s'ouvre (lente : plusieurs secondes de « Wird geladen … ») | chaque onglet et chaque geste à jouer | ouvert | — |
| 12 | Réglages standard (Standardwerte), mémoire, prévisions à l'écran | concept | — | à ouvrir et à jouer | ouvert | — |
| 13 | Liaison avec la paie, les LN, les Projekte et Josan | ma part | « Lohn : meldet nur, 0 von 72 Abläufen » | à vérifier dans les deux sens | ouvert | — |
| 14 | La Steuerung pour les 16 profils, à 360/390, en sombre | ordre du Chef du 24.12., 00:09 | vu : direction et Administrator à 1440 | les autres profils et largeurs | ouvert | — |

## Ce qui marche (joué à l'écran)
- « Alles anhalten » → « Ja, alles anhalten » : les dix Bereiche passent à « steht still », dix écritures au serveur ; « Wieder starten » les remet, dix écritures. Administrator, 1440.
- Les trois onglets du module et la page « Alle weiteren Einstellungen: Ziele, Fristen, Vertretung » s'ouvrent.
