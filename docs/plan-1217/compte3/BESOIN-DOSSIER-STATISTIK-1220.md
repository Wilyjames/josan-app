# BESOIN — lot 12 `concept:v2_dossier_statistik_1220` (§16.2) : le lien décision → opération → quantité → preuve doit être STOCKÉ

20.12.2026, compte 3, fenêtre P-INNEN-WOCHE-BAU, ordre n°105 (train 8). Base : tête du train 7 `99b9508554`. **Aucun code, aucune migration écrite** (règle : « si le lien doit être stocké, c'est une migration : BESOIN, sans code »). Aucun montant, aucun nom.

## Ce qui existe (lu dans le code de 99b9508554)
- **Décision** : `zwilling_entscheidungen` (migration 20261218490000) — diagnostic, mandat, options, choix, qui, quand, `auftrag_id` / `auftrag_schluessel` (`v2dossier:<id>:<option>`). Lecture : `zwilling_entscheidungen_lesen` → `v2_dossier_zeile`.
- **Opération** : `zwilling_auftraege` — geste, ablauf, schritt, stufe, status, dates. `v2_dossier_zeile` renvoie l'ordre SANS `entwurf` ni `ergebnis` (le brouillon qui nommerait la cible n'est pas lu).
- **Mesure** : `zwilling_entscheidung_messungen` (20261218540100) — population, période, résultat, source : **texte libre**.
- **Objet du dossier** : `mandat.objekt` = **texte libre** saisi au formulaire « Entscheidung anlegen » (`ansicht/entscheidung/EntscheidungAnlegen.jsx` l.136, `modell.js` l.37) ; aucun identifiant de Schicht, de Baustelle ou de LN.
- `gedaechtnis/wirtschaft.js` rapproche des factures en EUROS (hors périmètre : aucun montant dans ce lot).

## Pourquoi le lien ne se calcule pas à la lecture
Pour aller de l'opération à la **quantité** (heures de la Statistik) et à la **preuve** (LN), il faut savoir QUELLES Schichten / quel LN l'opération touche. Cette cible n'est stockée nulle part de façon lisible : ni dans le dossier (objet en texte libre), ni dans la ligne rendue par le serveur (sans `entwurf`). Deviner la cible depuis un texte libre serait inventer un lien (interdit).

## Ce qu'il faut (proposition pour COORD2 / compte 1 — migration, avec son inverse)
1. `zwilling_entscheidungen.bezug jsonb` (nullable) : `{ schichten: [sid…], ln: [id…] }` — identifiants seulement, posé à `zwilling_entscheidung_speichern` (paramètre optionnel `p_bezug`) ; garde `v2_dossier_verbotene_schluessel` appliquée ; aucun montant, aucun nom.
2. `v2_dossier_zeile` renvoie `bezug` (et rien d'autre de neuf).
3. Inverse : `alter table … drop column if exists bezug` + la fonction d'avant.
4. Ensuite seulement (lot de code, clé AUS `concept:v2_dossier_statistik_1220`) : `dossier/speicher.js` passe `bezug` ; l'écran « Entscheidung anlegen » montre, par dossier décidé : opération (statut, date) → quantité (heures de la Statistik pour `bezug.schichten`, SELECT existant, sans paie ; absent → « nicht gemessen ») → preuve (état du LN, absent → « nicht gelesen »).

## Question unique
COORD2 : autorises-tu la colonne `bezug` (identifiants seulement) sur `zwilling_entscheidungen`, et son retour par `v2_dossier_zeile` ? Sans elle, le lot 12 reste « pas programmé ».
