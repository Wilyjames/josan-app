# V2 · Plan du pilote (concept 17.2, 17.3, 17.4)

Compte 2, fenêtre C2-PILOT, 19.12.2026. Code : `src/modules/v2/pilot/plan.js` (pur) ; écran : `src/modules/v2/ansicht/pilot/V2Pilot.jsx`
(clé `concept:v2_pilot_1219`, fiche `docs/schalter/concept-v2-pilot-1219.md`). Bancs : `src/modules/v2/pilot/__tests__/pilot-173-174.test.js`,
`src/modules/v2/ansicht/pilot/__tests__/pilot-ecran-1219.test.jsx`.

## 17.2 · Première tranche — déjà livrée (non refaite)
`src/modules/v2/ansicht/tranche172.js`, `V2Dossier.jsx`, banc `src/modules/v2/ansicht/__tests__/ecrans-172-1217.test.jsx` :
la question « Zwei Baustellen, ein Mitarbeiter », les cinq étapes, Verstärkung Y, les quatre contre-épreuves, la copie
(rien écrit, personne prévenu). Le pilote la reprend comme cas du jour 2.

## 17.3 · Déploiement aux équipes — les clés, phase par phase

| Phase | Critère de poursuite | Clés à mettre sur « an » | Qui voit |
|---|---|---|---|
| Referenz | Résultats attendus écrits avant le calcul | v2_ausfuehrung_1216, v2_dossier_1216, v2_modell_1218, v2_personal_1216, v2_pilot_1219, v2_propagation_1216, v2_resilienz_1216, v2_ressourcen_1216, v2_szenario_1216, v2_ziel_1216 | moteurs : personne ; Pilot : chefin, master |
| Vergleich | Divergences importantes expliquées ou corrigées | v2_ecran_krise_1217, v2_ecran_vergleich_1217, v2_krise_voll_1218 | chefin, master |
| Pilot auf Lesen | Les équipes comprennent le résultat et les inconnues | v2_echte_daten_1217, v2_ecran_dossier_1217, v2_ecran_lage_1217, v2_ecran_lage_voll_1218, v2_warum_1218 | chefin, master |
| Vorbereitung | Chaque opération se relit et se rapproche de la décision | v2_assistent_1218, v2_ecran_mz_1217, v2_ecran_stadt_1217, v2_ecran_terrain_1217, v2_ecran_wochenplan_1217, v2_ergebnis_1218, v2_libellen_1218, v2_quellen_zeit_1218, v2_signal_zustaende_1218, v2_signale_1218 | Wochenplan & co : les 15 profils ; Terrain, Ergebnis : chefin, master (+ chaque Mitarbeiter pour lui-même) ; Signale : chefin, einsatzleiter |
| Erweiterung | Surveillance, arrêt et retour démontrés | v2_ecran_selbst_1217, v2_selbst_faelle_1217, v2_ueberwachung_1218 | chefin |

(Toutes les clés ont le préfixe `concept:`.) La liste par profil (15 profils × 5 phases) est calculée par
`schluesselJeProfil()` et affichée dans l'écran (« Schalter je Profil »).

**Suspendre** si : une variante déplace en silence une affectation protégée ; une demande crée deux effets ; un dossier
confidentiel apparaît hors droits ; une simulation modifie le réel ; le pilote crée une affectation, réservation ou message.
Le retour : la clé de la phase sur AUS → les écrans métier inchangés.

**Constat honnête** : une clé est globale. La phase « Pilot auf Lesen » ne s'ouvre aujourd'hui qu'à chefin et master ;
l'Einsatzleitung et le Fuhrpark du périmètre 17.4 ne voient pas ces écrans (`pilotLuecken()`). Pour les inclure sans ouvrir
le Wochenplan aux 15 profils, il faut un filtre de population côté hôte — BESOIN COMPTE 1 (voir PRÊT).

## 17.4 · Déroulé du pilote

Périmètre : Disposition (einsatzleiter), Ressourcen (fuhrpark), Entscheider (chefin) ; une semaine, deux sites, voisins inclus.
Aucune affectation, réservation ou communication supplémentaire.

| Jour | Phase | Qui | Quoi | Fini quand |
|---|---|---|---|---|
| 1 | Referenz | chefin, einsatzleiter, fuhrpark | Écrire les résultats attendus avant tout calcul | Attente écrite par cas |
| 2 | Referenz | einsatzleiter | Tranche 17.2 sur la copie + 4 contre-épreuves | 4 contre-épreuves conformes |
| 3 | Vergleich | chefin, einsatzleiter | Lecture parallèle actuel / V2 ; chaque différence notée | Chaque différence a un motif |
| 4 | Vergleich | einsatzleiter, fuhrpark | Classer (6 motifs), rejouer chaque correction avec son cas | Divergences importantes expliquées |
| 5 | Pilot | chefin, einsatzleiter, fuhrpark | Données réelles en lecture, en parallèle du planning | Résultat et inconnues compris |
| 6 | Pilot | master | Tester l'arrêt (clé AUS = app identique) ; unités et droits | Arrêt testé |
| 7 | Pilot | chefin | Décision : Vorbereitung ou pilote reste en lecture | Décision motivée |

Chaque jour : contrôle des 5 motifs d'arrêt. Les dates sont posées à partir du prochain lundi (Europe/Berlin).

Différence : proposition actuelle, variante V2, versions lues, décision motivée, motif parmi périmètre différent, donnée
manquante, règle erronée, conflit réel, solution utile manquée, explication insuffisante (`abweichungAnlegen`).

Passage en Vorbereitung : Disposition vérifie, Ressourcen confirment, responsable métier valide unités et droits,
cas critiques expliqués, recettes réussies, arrêt testé, Geschäftsführung décide (`uebergangPruefen`). Sinon : le pilote
reste en lecture.

Lohn/Projekte : manuell, auf Wunsch des Chefs.
