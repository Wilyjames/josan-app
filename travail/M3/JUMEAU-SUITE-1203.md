# Jumeau numérique Josan — suite (03.12.2026) · poste M10
Concept de référence (propriétaire) : Claude Doc « Concept — Jumeau numérique Josan » (la propriétaire peut le partager). Résumé utile ci-dessous.

## Ce qui est en prod (ne pas refaire)
- Netz réel : moteur serveur /15 min (netz_motor_stufe 0–3, netz_motor_aktionen, netz_motor_vorgaenge), anciennes propositions qui suivent le niveau (netz_vorschlaege_folgen), garde-fous : paie/argent ≤ 1, Ablauf neu/modifié ≤ 1.
- Cockpit + Steuerung + écran Leitung + historique : src/modules/tagesbericht/components/NetzCockpit.jsx, netzVorschlaege.js, schalter.js.
- « Was wäre, wenn » (clé zwilling:was_waere_1203, AN) : src/modules/tagesbericht/wasWaere.js — cascade en jours ouvrés, charge par fonction, blocages, date de fin. Le jumeau N'ÉCRIT JAMAIS.
- Mesures (clé zwilling:messung_1203, AN) : netzMessung.js + migrations 20261203000100/000300 — délai réel par étape, goulots, part dans les temps.
- Filtrage QV (migrations 20261203000050/000200) : GF tout, Einsatzleitung le planning, chaque Abteilung sa part.

## À faire — 3 fenêtres en parallèle maximum, chacune sa branche et sa clé AUS
### Fenêtre 1 · Lot L « Apprendre » (clé zwilling:lernen_1203) — plan validé par M3 le 03.12
(a) Propositions de délai : si une étape a ≥ 5 cas mesurés, proposer un délai = médiane mesurée (montrer médiane, n, source). Clic → ouvre l'éditeur de la Steuerung PRÉ-REMPLI + simulation (Was wäre) ; jamais d'application directe.
(b) Paliers d'escalade proposés comme BROUILLON dans la Steuerung (rappel → Vertretung → Leitung), à valider.
(c) « Étape déplaçable » (une étape de l'Einsatzleitung qui pourrait passer à Sicherung/Fuhrpark) : INDICE seulement, avec la preuve mesurée.
Paie/argent : jamais de proposition qui monte au-dessus du niveau 1.
### Fenêtre 2 · Lot R « Tester un réglage avant de l'appliquer » (clé zwilling:rejeu_reglage_1203)
Dans la Steuerung : tout changement (niveau d'un Ablauf, délai, porteur, seuil de signal) → « Simulieren » rejoue les 4 dernières semaines RÉELLES avec le réglage proposé (lecture seule) et montre le diff : actions qui auraient changé, retards évités/créés, charge par fonction avant/après. Puis « Übernehmen » (écriture versionnée, droit Leitung, jugé au serveur) ou « Verwerfen ». Chaque version annulable en un clic. Le rejeu remplace les 4 semaines réelles comme preuve (décision propriétaire 01.12).
### Fenêtre 3 · Lot QV-2 + décharge Einsatzleitung (clé zwilling:qv2_entlastung_1203)
- Cockpit en LECTURE pour Einsatzleitung (partie planning) et chaque Abteilung (sa part), mêmes juges que le filtrage QV déjà en prod ; aucune action de Leitung pour eux.
- Écran « Entlastung Einsatzleitung » (GF/Leitung) : simulation (Was wäre) des étapes de l'Einsatzleitung transférables à Sicherung ou Fuhrpark (premier usage décidé le 30.11 ; l'Einsatzleitung porte ~38 étapes dans 35 Abläufe sur 48). Tableau : étape, Ablauf, fonction proposée, effet simulé (charge, délais), preuve mesurée. Décision par étape = brouillon Steuerung passant par le lot R (simuler → übernehmen). Rien d'automatique.

## Règles
- Le jumeau n'écrit jamais ; seule l'action « Übernehmen » de la Leitung écrit, versionnée et annulable.
- « nicht gelesen » s'affiche, jamais un faux « en ordre ».
- Le Netz ne doit pas ralentir l'app : mesurer, plafonner (passage serveur < 1 s, rendu client sans boucle lourde).
- Chaque clé livrée AUS = l'app d'hier à l'octet (bancs de paires md5).
- Fichiers partagés : les 3 fenêtres touchent NetzCockpit.jsx → chacune ajoute son composant neuf et UNE ligne de montage ; merges coordonnés dans travail/M10/ETAT.md.
