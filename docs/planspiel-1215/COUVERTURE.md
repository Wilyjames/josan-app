# Planspiel 1215 — couverture du concept EXISTANT, version V2.1 (carte ferroviaire)

Banc : `scripts/planspiel-1215/couverture.cjs` (24 contrôles, tous verts ; résultat dans `couverture.json`). Il compte ce que la page dessine contre `listen.json`. Les fonctions et les signaux sont comptés par leur place sur la carte (`PlanspielKarte.zuhause`), et non par le DOM ; ils s'affichent au clic sur leur bâtiment.

| § | Exigence | Où sur la carte / la page | État |
|---|---|---|---|
| 0 | Chaque chiffre vient d'un moteur ; « nicht gemessen / nicht gelesen / geschätzt », jamais un faux 0 | Kette : `ketteSumme` sur la Übungswelt (erfunden) ; gares 6 et 7 en pointillé, « nicht gemessen » | ✓ (chiffres d'or de Zahlen pas encore arrivés) |
| 1 | Onglet ; vues Ausnahmen / Mein Teil / Regler | En-tête : 3 boutons ; Mein Teil allume le bâtiment du profil ; Regler donne les Stellschrauben dans le panneau | ✓ |
| 2 A | 7 maillons en ligne, perte sur la flèche, goulot rouge | Ligne principale : 7 gares, panneau de perte par tronçon, tronçon Bestätigt rouge | ✓ |
| 2 A | 8 conditions, chacune avec son profil et son unité | 8 bâtiments avec leur voie colorée (Verwaltung, Qualität, Fuhrpark, Fahrgemeinschaft, Unterkunft, Material, Kraftstoff, Administrator) | ✓ |
| 2 A | Éléments du Regelkreis | Dans l'en-tête et le panneau (Ziel, Steuerung, Hebel…) ; pas encore dessinés sur la carte | ◐ à dessiner (V3) |
| 2 B | 15 profils + Mitarbeiter + Sakra ; 17 fonctions ; 53 Abläufe ; startet/meldet/ergänzt | 15 bâtiments ; fonctions et signaux dans leur bâtiment ; 53 Abläufe dans la vue Abläufe, 7 en trains ; vue « Abhängigkeiten » en arcs | ✓ ; Mitarbeiter et Sakra : ◐ comptés, pas encore dessinés |
| 2 C | Objets du terrain, personnes comptées | Baustellen A/B/C en gares ; les autres objets : comptés dans le panneau | ◐ véhicules, lits et matériel visibles comme bâtiments ; pas de compteur sur la carte |
| 3 | Présent : Soll, Ist, écart, goulot, perturbations, anticipation | Panneau « Bremst am stärksten », détail par gare | ◐ perturbations et anticipation : arcs à ajouter |
| 4 | Zoom Unternehmen / Projekt / Profil / Schicht | Les 4 boutons pilotent le panneau | ✓ |
| 5 | Abläufe : étapes, dossier, motif, table §5 à valider | Trains + vue Abläufe + table « Vorschlag — bitte bestätigen » | ✓ (validation par la propriétaire attendue) |
| 6 | « Und wenn » : 7 simulateurs, heute / simuliert | Mode « Und wenn » : impulsions sur la carte + tableau dans le panneau | ✓ (colonne simuliert = erfunden) |
| 6 | Lundi matin pas à pas, « noch nicht programmiert » | Frise 05:40 à 05:52 sous la carte | ✓ |
| 7 | 12 capacités (8 en pointillé), 6 gestes | Section Fähigkeiten | ✓ |
| 8 | 7 organes, 7 raccordements (plein / pointillé) | Section Fähigkeiten | ✓ |
| 9 | 72 modules, 1535 lignes, 4 mécanismes, 1019 Schalter | Section Module (note « Konzept: 73 / 1017 ») | ✓ |
| 10 | 15 boucles de profil, « Alles erledigt » seulement si vrai | Panneau du bâtiment : charge du catalogue ; boucle : « nicht gerechnet » | ◐ |
| 11 | 4 tuiles, bascule Netz / Abhängigkeiten, journal | Tuiles en tête ; bascule sur la carte | ✓ ; journal : ◐ |
| 12 | Garde-fous : paie, niveau 1, Lexoffice | Banque Lohn grisée, sans lien ; texte Regler | ✓ |
| 13 | Allemand simple, « Std. », pas de select ni de px, clair et sombre, 390 et 1440 | Captures 4/4, aucun débordement | ✓ |
| 15 | Ce qui est retiré, en pointillé | Section « Nicht drin » | ✓ |

Intégrabilité : composants nommés (`PlanspielKarte`, `KarteSektion`, `KopfKacheln`, `AblaeufeSicht`…), un seul adaptateur (`adapter.js`), registre `element-motor.json`. Les couleurs des Abteilungen sont des jetons nommés `--abt-<profil>`. Les animations sont coupées sous `prefers-reduced-motion`.
