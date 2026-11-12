---
name: decisions-en-attente-24-09
description: "Les dix décisions du 24.09 (cascade, Sentinelle, fiches BE, marque de divergence) TRANCHÉES par le propriétaire vers 14 h : « décide tout selon ton vorschlag » ; chaque reco est un ORDRE"
metadata:
  node_type: memory
  type: project
  originSessionId: a36463ca-1fca-4a3b-98d1-8a32829dd5c3
  modified: 2026-09-24T11:09:10.176Z
---

Présentées en français le 24.09 vers 13 h. **TRANCHÉES le 24.09 vers 14 h : « décide tout selon ton vorschlag ».** Chaque « Reco » ci-dessous est désormais la décision. Pour 10 : corriger d'abord (la sortie d'usine et la restauration doivent atteindre les tables), puis lever la marque avec son motif. Pour l'intention « alles » coincée en production : la fermer à la main (CAS, photo avant, motif, ligne de Verlauf) une fois la cause corrigée par Repair.

1. Einsatzleitung : droit de FINIR une suppression de chantier (droit étroit, pas `config.write` entier) ou refus du geste devant. Reco : droit étroit.
2. Qui relance une suppression inachevée : tout le monde (espacé 6 h, en place depuis 8b349302) ou seul un compte qui peut finir, les autres voient « inachevée ». Reco : le second.
3. Reclic humain après suppression partielle : `anwesen` redécalé. Voies : noter au journal les clefs déjà réindexées (reco), écrire la semaine avant le lot, ou ne plus redécaler après le 1er essai.
4. Abklingzeit : 6 h (mon choix) ou autre chiffre.
5. Sentinelle : tolérer les écritures légitimes au chargement par une marque ÉTROITE posée par la porte elle-même (reco), sinon elle reste 🟠.
6. Client du contrat pm-baustellen-uebernehmen : « Fwd » (reco) ; et faut-il un retrait au Kundenstamm (aucun écran ne retire un client).
7. Sperrregel assouplie : retrait silencieux des avis nicht_planbar (fait) ; en plus toast « N Mitarbeiter wieder planbar » (reco) et/ou avis au salarié ; fermer aussi les 4 autres routes (pièce déposée, Pflicht retirée, type supprimé, fonction changée).
8. Escalade des tâches 24 h : corriger la FICHE (reco) ou faire nommer les tâches par le radar « Aufgabe(n) überfällig ».
9. Kraftstoff Annehmen : la semence n'a pas de justificatif, `dateiGeprueft` jamais mesuré ; accepter le PASS ou semer avec un Beleg (reco).
10. Marque de divergence (contrôle ⑫, b10b0282) : « la sortie d'usine et la restauration n'atteignent aucune table », ouverte depuis le 12.09 ; lever = signature humaine, ou corriger d'abord. Ne jamais la lever pour faire du vert.

Aussi demandé : ouvrir la production en compte admin pour que l'app ferme les 4 suppressions de test ouvertes. Hygiène sans urgence : `app_state_schreibbar` exécutable par anon (prédicat inoffensif).

Voir [[kaskade-rejeu-a-chaque-chargement]], [[un-refus-exige-son-motif]].
