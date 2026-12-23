# PRÊT · S2-HANDELN · lots 1 à 5 (23.12.2026)

- Branche `c4/smart-josan-handeln-1223`, sha `f6876a553de`. Base `c8df5beecde` + S7 `e783488af57`.
- Clé `josan:zwilling_eins_1223`, livrée AUS. Rien n'est posé, aucune clé n'est allumée.
- Migrations avec retour, à poser **avant la clé**, dans l'ordre : `20261223300000`, `20261223301000`, `20261223302000`, `20261223303000`. Retour : de 303000 à 300000. 303000 ajoute une tâche pg_cron, `josan-wachen`, toutes les 5 minutes.

## Ce que la personne voit
1. « Jeden Freitag um 15 Uhr: … » : un ordre permanent du compte, préparé au serveur, avec une cloche et son résultat.
2. Deux appareils disent oui ensemble : un seul envoi. Le serveur se tait : rien ne part.
3. Une question à un autre profil : une seule réponse gagne, elle revient dans la Lage de qui demandait.
4. Avant le oui, la carte montre les noms et le texte exact de la nouvelle. « Erinnere alle, die noch nicht bestätigt haben » trouve les personnes.
5. « Tausche A und B am … » : les deux lignes ou aucune, chaque personne jugée sur sa nouvelle place, avec le retour.
6. « Erinnere mich morgen um 8 an … », « Sag mir, wenn der LN Hanau da ist » : le serveur sonne une fois, même app fermée.
7. Après un retour en arrière, la seconde nouvelle attend son propre oui.

À savoir : tant que « Erinnern / Nachricht senden » et « Im Plan schreiben » sont sous la Stufe 3 dans le Regler, Josan prépare et ouvre l'écran ; il n'envoie pas.

## Joué
- Essai Chromium, deux appareils, vrai Postgres (PGlite), clés de production H96 : 8/8. 360, 768 et 1440, dont une vue sombre.
- `josan-handeln-1223` à Berlin : 71/72, le rouge était l'attente d'un de mes bancs ; corrigée, ce banc est vert seul (6/6). Deux tests ajoutés ensuite, verts.
- `modules/assistent` + `lib/assistent` : 1745/1745 (UTC). À Berlin 1744/1745 avant la correction ; `modules/assistent` rejoué ensuite 411/411.
- `smart` + `notifications` + `bestaetigung` + `smart-srv` : UTC 1564/1564 ; Berlin 1563/1564, `lage-schnell2-1220` a dépassé 20 s, vert seul (12/12). `smart` rejoué après le dernier changement : 377/377.
- `einsatzsteuerung` : 1333/1333 (UTC sur l'état d'avant le dernier changement, Berlin sur les lots 1 à 3).

## Pas joué, à savoir
- La suite entière ; l'app complète (App.jsx) avec la clé allumée ; pg_cron réel.
- La cloche ouvre l'assistant sur « Unterhaltung », pas directement sur « Heute ».
- L'échange dans le plan est essayé par ses tests, pas dans le navigateur.
- La liste d'exclusion des bancs PGlite n'est pas régénérée : son script demande `paie-garde.wache.mjs`, absent de ma machine. À lancer par COORD4 pour `dauer-`, `lauf-`, `relais-`, `wachen-pglite` et `handeln-browser`.

## Fichiers d'autres fenêtres touchés, très petit
- S7 : `lib/assistent/` (`auftragAusSatz`, `auftragLauf`, `planTuer`, `planZurueck`), `AssistentFrage`, `AuftragKarte`, `AuftraegeListe`, `HeuteReiter`, `handelnTueren`.
- S5 : `smart/components/Lage.jsx`. Aussi `PlanungsPanel.jsx` et `NotificationBell.jsx`.

Captures : `docs/plan-1217/compte4/captures/zwilling-1223/s2-*.png` (noms inventés).
