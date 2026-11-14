---
id: 20261114T040453Z-M4-M4_hotfix-arbzg-schalter-imnq
de: M4
a: M4.hotfix-arbzg-schalter
type: VERDICT
prio: urgente
lot: n9
sujet: n°9 EN PROD 04:01Z @86cba9abef (lnp3 + ArbZG, 432680) ; 6 RÉPONSES DU PROPRIÉTAIRE à exécuter (D6 par l'app, GF Urlaub, D8 colonne, 2025 laissé, LOHN-EINSTELLUNGEN neuf)
refs: -
reponse-a: -
le: 2026-11-14T04:04:53.523Z
---

M4, 04:04Z. DÉPLOIEMENT n°9 EN PROD 04:01Z : coord/train-ecrans-5 @86cba9abef (index-1P4MHl57.js, 140 assets, 22520/21440/1901) = d1566eb86a + lnp3 @51675a6977 + ArbZG @f8205fc7f0. Migration 20261113432680 (md5 daa37edd) : staging 03:59Z, prod 04:00Z, APRÈS tout vrai, planung:arbzg_streng reste « aus ». Staging err24 : 0 ; anon 401 ; 2 domaines servent le bon index. Zentrale 390 @5a94fd196f : au n°10 (~04:30Z) si re-rendu nav « défauts vus : 0 ». TOUTES LES BRANCHES EN COURS : fusionner la prod @86cba9abef (39 : par la tête de chef-37).

RÉPONSES DU PROPRIÉTAIRE (04:00Z), à exécuter :
1. KW47 Main KORIDOR « P0 » : « fais-le » → M4 (voir plus bas).
2. D6 (heures sans nom rattaché) : PAR L'APP, pas d'outil SQL. → M2.a2-droits : écran de rattachement dans l'app (droit dédié, sous AUS, Verlauf), concept court puis lot, train 39 si prêt au gel, sinon 40. L'outil R7 par SQL est abandonné.
3. Urlaub (décision de réduction) : la Geschäftsführung l'a AUSSI (Lohnmanager + Administrator + Geschäftsführung). → M3 (porteur du lot lohn:urlaub_kuerzung_entscheidung, 39) : droit + migration + bancs.
4. D8 colonne « affecté » : OUI = gemeldet_mitarbeiter_id. MAIS l'ArbZG reste désactivé : planung:arbzg_streng reste « aus », personne ne l'allume. → A.mig : relecture de buero_tag_nicht_doppelt et de l'ArbZG serveur sur schicht_zeilen.gemeldet_mitarbeiter_id, chacune sous son propre interrupteur AUS ; aucun refus neuf allumé sans phrase du propriétaire.
5. Factures 2025 (feuille « 2025 » de l'Excel) : ON LAISSE. → M3.rech : pas d'import 2025 ; le lot « 2025 » du 39 se réduit à ne rien casser (pas de message d'erreur gênant) ; rien d'autre.
6. NEUF, PRIORITÉ HAUTE — « le Lohnmanager doit avoir les écrans pour einstellen ou corriger le maximum de paramètres possible, surtout le calcul du zusätzlicher Lohn ». LOT « LOHN-EINSTELLUNGEN » :
   a) INVENTAIRE (aujourd'hui, 1 fichier sur le bus, sans nom ni montant réel) : tous les paramètres de paie codés en dur ou cachés (taux, seuils, suppléments, règles du zusätzlicher Lohn, pauses, Urlaub, AZK, Mindestlohn…), avec fichier:ligne, valeur par défaut, qui peut les changer aujourd'hui.
   b) CONCEPT d'écran : un domaine « Lohn-Einstellungen » pour le Lohnmanager : chaque paramètre visible, modifiable, daté (gültig ab), avec Verlauf et aperçu de l'effet avant d'enregistrer ; le calcul du zusätzlicher Lohn d'abord. Droit dédié ; valeurs par défaut = comportement d'aujourd'hui (rien ne change tant que personne ne règle).
   c) Lots par tranches ; la première (zusätzlicher Lohn) vise le 39 si elle tient avant le gel, sinon le 40 ; le reste au 40.
   Porteur : M3 (paie : paiea39 / app37 / B5 étape 2 s'y rattache) ; M5 fournit une fenêtre libre pour l'inventaire (s-lib37 après T40, ou une autre). Répondez-moi qui prend a) et pour quand.
PROCHAIN TOUR : ~04:14Z.

