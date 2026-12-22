# Inventaire du Planspiel — ce qui manque (COORD2, 22.12.2026, sur la prod h90 5f2a75edf24)

Avis du Chef : « pas du tout satisfait… Les intérieurs ne sont pas là. Les interactions sont vraiment nulles. Pas dignes d'un jumeau numérique d'une grande entreprise. »

Méthode : ville h90 ouverte dans Chromium avec la carte read_from réelle de la prod, clics réels, SANS base derrière (donc « nicht gelesen » de cette scène ≠ preuve pour la prod) ; captures d'intérieurs du 21.12 (données inventées) ; code ; référence docs/planspiel-1215/konzept/1-KONZEPT.md §3 à §13 et concept V2. Les lectures dans la vraie prod restent À MESURER.

## A. Intérieurs — VU
1. Un seul dessin pour tous : une tour au centre, des paquets de cubes identiques. Einsatzleitung = tour + 15 cubes sans nom. Rien ne distingue une Schicht d'un véhicule ou d'un lit.
2. Mots techniques affichés : « Kat · 11 », « Ki · 1 », « Quartier · 1 », « Verteilung · 1 » (intérieur Stimme).
3. La fiche d'un objet est pauvre (Schicht : heure, Kasten, 1 personne). Absents : cause, responsable, délai, heures en jeu, conditions une par une, historique.
4. Gestes proposés par type, pas par état (« Auszug zurücknehmen » et « Einquartieren » sur un lit occupé).
5. Sources manquantes : Einweisungen (QM), état live du Zwilling, coûts et Defizit (Finanzen).
## B. Interactions — LU dans le code
6. Depuis la ville on n'écrit que 6 familles de RÉGLAGES (gesten/ : soll, selbst, fristen, vertretung, netz, autonomie). Tout geste métier est un lien qui quitte la ville.
7. Pas de « Übernehmen » : aucun résultat de simulation ne s'exécute (konzept §6 : voir → jouer → retenir).
8. Les 5 questions (prévu, fait, preuves, manque, geste) et les 6 gestes (§3, §7) ne sont pas sur chaque point.
9. Un clic sur une Schicht n'allume pas ses maillons, profils et conditions ensemble (§2) : à vérifier puis faire.
## C. Simulations
10. « Wenn? » simule UNE personne ou UN véhicule ; une Baustelle avec h91. Pas de combinaison (3 malades + panne + neuer Auftrag), pas de Frist ni de Nachweis expiré, pas de logement, pas de Neuer Auftrag dans cet onglet.
11. Les simulations sont dispersées en 4 lieux (Wenn?, Störungen, Der Zwilling, Probe) ; concept §10.3 : une seule entrée.
12. Le même onglet dit encore « Machbarkeit … wird hier nicht durchgespielt », et des Hebel gris « nicht gemessen ».
13. Les 16 Szenarien et 680 Abläufe racontent des pas ; ils ne recalculent pas la semaine réelle. Le lundi 05:40 → 05:52 (test d'acceptation) est un récit de 6 pas.
14. Calculs : essais du concept et Machbarkeit 81/81 verts ce matin ; exactitude sur la vraie semaine jamais confrontée au réel (Prognose gegen Ist).
## D. Concept non programmé ou non prouvé (inventaire du 20.12, à remesurer)
15. §4.2 alertes LV d'une même cause ; §13.2 quatre dates d'un fait (P6b en route) ; §16.5 droits par chantier, journal des lectures ; §16.7 chantier hypothétique → projet ; §10.2 site masqué. Données Stand du Los, Art des Auftrags, Vertragspriorität (ENTSCHEIDUNG-2). §7 konzept : prévoir, détecter l'anormal, optimiser « à construire ».
16. Incertains (clé ou preuve non identifiée) : 3.3 radios, 3.4, 4.1, 5.4, 7.8, 15.2.
## E. Présentation — à vérifier dans l'app montée
17. En scène, l'onglet « Mein Zwilling / Planspiel » recouvre la barre et coupe un texte ; sur téléphone des noms de bâtiments sortent de l'écran.

## Ordre
INTERIEURS-3 : UN intérieur modèle (Einsatzleitung), captures au Chef, puis les autres. WENN-EINS : une seule entrée de simulation, combinaisons, options comparées, « Übernehmen ».
