# PRÊT · S2-HANDELN · lots 1 à 3 (23.12.2026)

- Branche `c4/smart-josan-handeln-1223`, sha `85ae74df6a5`. Base `c8df5beecde` + S7 `e783488af57`.
- Clé `josan:zwilling_eins_1223`, livrée AUS. Rien n'est posé, aucune clé n'est allumée.
- Migrations avec retour, à poser dans cet ordre : `20261223300000` (ordres permanents), `20261223301000` (relais), `20261223302000` (un ordre ne part qu'une fois). Retour dans l'ordre inverse. **À poser avant d'allumer la clé.**

## Ce que la personne voit
1. « Jeden Freitag um 15 Uhr: … » crée un ordre permanent après son oui ; il est le même sur tous ses appareils.
2. À l'heure dite, une seule préparation attend, avec une cloche ; elle dit oui ou « Diesmal nicht » ; le résultat s'affiche.
3. Deux appareils disent oui ensemble : un seul envoi part, l'autre lit « schon beantwortet ». Le serveur se tait : rien ne part.
4. Une question à un autre profil arrive avec ses faits ; la première réponse gagne et revient dans la Lage de qui demandait.
5. Après un retour en arrière, la seconde nouvelle est montrée et attend son propre oui.

## Joué
- Essai Chromium, deux appareils, vrai Postgres (PGlite), clés de production H96 : 7/7 (UTC et Berlin).
- Bancs PGlite et lecture des phrases, `josan-handeln-1223` : 45/45 (UTC, essai navigateur compris).
- Berlin : `modules/assistent` + `lib/assistent` 1745/1745 (aussi UTC), `smart` + `notifications` + `smart-srv` 1081/1081, `einsatzsteuerung` 1333/1333.

## Pas joué
- La suite entière ; `smart`, `notifications` et `einsatzsteuerung` en UTC.
- L'ouverture de l'assistant depuis la cloche `assistent_vorbereitung`, dans l'app complète.
- Mode sombre ; 768 et 1440 seulement en partie (voir les captures). Les nouvelles phrases sont en allemand seulement.

## Fichiers d'autres fenêtres touchés, très petit
- S7 : `lib/assistent/auftragAusSatz.js`, `auftragLauf.js` ; `AssistentFrage.jsx`, `AuftragKarte.jsx`, `AuftraegeListe.jsx`, `HeuteReiter.jsx`.
- S5 : `smart/components/Lage.jsx` (la carte du relais). Aussi `PlanungsPanel.jsx` et `NotificationBell.jsx`.

Captures : `docs/plan-1217/compte4/captures/zwilling-1223/s2-*.png` (noms inventés).
