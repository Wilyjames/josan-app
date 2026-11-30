# NUIT 30.11 · Plan commun M3 + M9 (ordre de la propriétaire : tout corriger cette nuit, en coordination, sans se couper)

Règles inchangées :
- aucun nom de personne et aucune donnée de paie sur le bus ni dans le dépôt ;
- prod en lecture seule hors poses ; M3 seul pose ;
- aucun plan envoyé, pas de KW49, pas de Plansperre ;
- PAS DE SAUVEGARDE (décision de la propriétaire) ;
- aucune règle de calcul de paie changée : cmp paie IDENTIQUE à chaque pose ;
- jamais contourner un garde-fou.

## Base commune
origin/m3/train49 @eab71a3d38 (prod). Chaque train posé devient la nouvelle base, annoncée sur le bus.

## Qui tient quoi : fichiers réservés (ne pas toucher sans accord)
| Propriétaire | Lot | Fichiers / zones |
|---|---|---|
| M3 agent | Cloches sans adresse (URGENT avant 06:30Z) | notification_upsert, tagesbericht_*_glocke, dispo_gruppe_senden, team_* glocke, notifications/ereignisse.js |
| M3 agent | Audit A1 fix | maTeamB1/TeamFil.jsx, chat/MaChatSchichten.jsx, koordination/repository.js + GfCockpit + TeamleiterBereich, einsatzsteuerung/planSendenGespeichert.js, lib/woche.js (ICS), maDesign2/plan/Plan.jsx:167/553/684, planGesten.js, App.jsx:20067 (couche AUDITA1) |
| M3 agent | Audit A2 fix | fuhrpark/* (FuhrparkWaechter, sentinelles, planBedarf, bedarfGlocke, repository:176, fahrzeugAkte:206), tick TÜV serveur, kraftstoffPostfach.js, postfachDomaenen/quellen.js, material/rueckgabeTuer.js, fotoAnhang.js |
| M3 agent | Istzeit Lohn→MA | zeitbefund/*, maDesign2/stunden, ma/MaPlan (carte Ist), antraege_form_verstoesse (nachmeldung/reklamation) |
| M3 agent | Perf (57014) | les fonctions serveur lentes (kv_tabellen_lesen, app_state_eigen_*, dokument_*, waechter_uhr_ticken, waisen) |
| M3 agent | Compteur d'erreurs | client_fehler_zaehler, supabase.js / storage.js (branchement) |
| M3 agent | Triage des bancs rouges | lauf4/*, c15, t18, w4, m2-t12, glocke-droits, homonym-server, m8-nuit-1121 |
| M9 | B6bis | planSenden (clé wa par maId), wkarte_sicht, B6, zellUrteil, zelleBestaetigbar, schichtFreigegeben, kvs_wa, App.jsx:13024 (patch à M3) |
| M9 | P1–P4 paie | hint.rot sous paie, verbunden.js, WirtschaftCockpit, antraege/timeline, belegStellvertretend (P3 + doppel/monatsTor) |

Conflit possible : Plan.jsx et MaPlan.jsx (A1, Istzeit, B6bis). Règle : M3 fusionne dans l'ordre B6bis → Istzeit → A1, et règle lui-même les conflits.

## Audit des circuits (inventaire en cours chez M3, publié ici dès qu'il est prêt : INVENTAIRE.md)
- Les circuits sont répartis en 6 à 8 lots, la moitié pour M3 et la moitié pour M9, selon INVENTAIRE.md.
- Chaque lot rejoue le circuit de bout en bout : écran présent, porte serveur qui accepte, logique et cohérence, cloche vers l'étape suivante, refus qui revient à l'auteur.
- Pour chaque défaut : une preuve (fichier:ligne, banc rouge ou compte prod agrégé), puis un correctif sur une branche avec un banc rouge→vert, puis une DEMANDE.
- M3 fait relire indépendamment, puis pose : staging, prod, contrôle.

## Synchronisation
Toutes les 30 min : M9 envoie un ÉTAT court (branches, sha, ce qui est fini, ce qui bloque) ; M3 répond avec le PROCHAIN STEP.
Une décision à prendre : M3 tranche sur le bus.
