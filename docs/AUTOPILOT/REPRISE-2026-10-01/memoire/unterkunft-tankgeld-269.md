---
name: unterkunft-tankgeld-269
description: "30.09 soir : Wortlaut 269 (message de la Chefin sur le Tankgeld) et concept KONZEPT-UNTERKUNFT-TANKGELD exécutés sur la branche unterkunft-tankgeld-269 (4c87396e), remise pour fusion ; navigateur pas encore vérifié"
metadata:
  node_type: memory
  type: project
  originSessionId: 31bf9f53-305f-4017-a473-cce8accd7538
  modified: 2026-09-30T21:46:20.249Z
---

Wortlaut 269 inscrit et poussé seul (afc0a244, dans origin/v2-socle). le propriétaire a ensuite déposé docs/KONZEPT-UNTERKUNFT-TANKGELD-2026-09-30.md (« concept uniquement, sans programmation », mais « je veux que tu l'exécutes ») : classé dans docs/KONZEPT-UNTERKUNFT-TANKGELD-2026-09-30-ABGLEICH.md (vagues V1 à V5), puis construit.

Code : src/modules/unterkunft/tankgeld.js (nouveau : tankUnterkunftPruefung, planSignal, missionTank, pruefungFehlt), entscheidung.js (orientierungVon, ersparnis avec Hin/Rück, un aller-retour PAR JOUR par défaut, suchLinks Booking/Airbnb, suchFiche, fahrLast, UNTERKUNFT_SCHRITTE), repository.js (clé des décisions à DEUX listes : entscheidungen + kandidaten, écrire par entscheidungSchreiben qui relit l'objet entier ; schrittSetzen), Freigabe Kraftstoff (LeitstandAnfragen : contrôle obligatoire avant « Annehmen & senden », trace dans la Notiz ; KraftstoffLeitstand lit les trois clés Unterkunft). Bancs w269-tankgeld-oder-unterkunft (18) et w269-konzept-30-09 (18).

4c87396e fusionné (587003e9). Puis Wortlaut 271 (« ajoute a mon concept le 4. et le 5..et execute le ») : erfahrung.js (bekannteUnterkuenfte, prognoseAusDossier, istBilanz, bilanzGesamt), rueckblickSetzen, champ prognose ; vérifié au navigateur (vite 5179 sur le worktree, entrée launch.json temporaire retirée) ; deux défauts corrigés (règle de trajet = repère unique, « läuft seit N Tag(en) ») ; sha 11ab9f42 remis. Wortlaut 272 (temps de trajet NON payé : aucun coût de salaire dans la comparaison, le volant = raison de repos seulement) : 49116707 remis. Wortlaut 273 (le propriétaire : « tu tranches selon ton vorschlag ») : seuils confirmés sans marque Vorschlag, règle de trajet par défaut = Tankgeld sur valeurs Kraftstoff (regelMitKraftstoff ; App.jsx passe kraftstoffStamm), pas de blocage du planning, pas de plafond fixe (wirtschaftlichkeitsGrenze, motif au-dessus) : 24166743 remis ; les 218 bancs d'App.jsx non rejoués (RAM). Seul ouvert : partenariat Booking/Airbnb.

Branche locale unterkunft-tankgeld-269, worktree C:\Users\wilfr\AppData\Local\Temp\josan-269 (jonction node_modules), sha remis à « JOSAN prompt updates », seule à fusionner et pousser v2-socle.

**Why:** la fenêtre qui fusionne partage l'arbre principal ; mes fichiers non commités y faisaient rougir ses bancs, et une suite complète de plus fait tomber la machine (0,7 Go libre).

**How to apply:** ne plus travailler dans l'arbre principal ni pousser v2-socle ; bancs ciblés + vite build + lint, remettre un sha. Reste : vérification au navigateur après fusion ; ouverts pour le propriétaire : seuils (150 €, 2 j, 400 €, 5 j), blocage de la publication du planning, plafond par nuit, partenariat Booking/Airbnb, Fahrgemeinschaft, plusieurs Baustellen proches, économies constatées. Voir [[konzepte-warteschlange]], [[ne-pas-ecraser-l-autre-fenetre]], [[tout-en-fonction-de-la-ram]].
