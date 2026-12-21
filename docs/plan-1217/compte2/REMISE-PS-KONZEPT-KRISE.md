# REMISE — C2-PS-KONZEPT-KRISE (compte 2, 21.12.2026)

Fenêtre C2-PS-KONZEPT-KRISE (session_013TyqLFYkFhN6DvKRL1yd81). Ordre : le Planspiel = la fenêtre où l'on FAIT tout le concept.
Ma part : ch. 9 (crise complète), ch. 8 (jumeau inversé, résilience), §7.7 (nouveau chantier A/B). Tout est lancé depuis la VILLE,
calculé sur une COPIE de la semaine lue (appStand), avec les moteurs existants ; rien n'est écrit en base ; « nicht gelesen » ;
aucun montant inventé (« 0 € bekannt · n Betrag nicht gemessen » → « nicht gemessen (n Beträge ohne Preis) » ; prix « simuliert » 55 € retiré).

## Paquets (branches EMPILÉES ; P1 EN PROD h77 ; P2–P4 recalés sur reprise/c2-hotfix-h78-1221 b5cc9594e4)

Les anciennes branches c2/ps-konzept-krise-p2/p3/p4-1221 (base h73) sont REMPLACÉES par p2b/p3b/p4b (pas de force-push).

| P | Branche | Clé (AUS, fiche Empfehlung: an) | Contenu | État |
|---|---|---|---|---|
| P1 | c2/ps-konzept-krise-p1-1221 | planspiel:konzept_krise_1221 | Karte › « Störungen » › « Krise durchspielen » : 1 Ausgangslage (nuit la plus tendue), 2 ce que le plan doit comprendre, 3 TROIS plans (zielEcht : Referenz/Sparsam/Robust ; case vide = raison du moteur), 4 Belastungsprobe. Ville : Störungen + Baustellen de la nuit marquées ; « Auf der Karte zeigen », « Markierung entfernen ». | EN PROD h77 (c1da26a970) |
| P2 | c2/ps-konzept-krise-p2b-1221 (sur h78) | planspiel:konzept_krise_1640_1221 | « Diesen Plan wählen (Probe) » ; 5 · écran 16:40 (erreicht / offen / Rückzug, deux coûts) ; 6 · chronique TT.MM.JJJJ HH:MM ; 7 · KriseEcht1640 réel monté (lecture bureau). Étiquette de la ville = plan choisi. | PRÊT 4e7ea572e9, CONTROLE-OK |
| P3 | c2/ps-konzept-krise-p3b-1221 (sur P2) | planspiel:konzept_inverse_1221 | Karte › « Der Zwilling » (zw.tuerme) › « Vom Ziel her rechnen » : 8.1 Ziel suchen (mandat, avec/sans Störung), 8.2 ordre ①…⑥ + plans classés, 8.3 Einzelpunkte (einzelpunkte, 40 pers. max ; double affectation dite avec les noms), 8.4 Fristen, 8.5 Strategie 30/90. Ville : « Der Zwilling » + Baustellen à Einzelpunkt. | PRÊT 473b3566f6, CONTROLE-OK |
| P4 | c2/ps-konzept-krise-p4b-1221 (sur P3) | planspiel:konzept_neu_ab_1221 | « Störungen » › 8 · Neuer Auftrag: Variante A und B (teamEcranModell ×2, équipe, date fixe/négociable, jours, Std. bereit, nuits ; aucun montant). | PRÊT 8d380074fd, CONTROLE-OK |

## Bancs
- Unitaires : host/__tests__/konzept-krise-1221, konzept-krise-1640-1221, konzept-inverse-1221, konzept-neu-ab-1221 (UTC et Berlin).
- App montée : `node scripts/planspiel-konzept-1221/krise-app.mjs --karte <CLES-PROD-1330.tsv> [--mit-1640] [--inverse] [--neu-ab] [--aus <captures>]`
  (build local faux hôte, coque réelle, monde PGlite inventé, clés AN de la prod ; AUS : ni section ni marque ; AN : geste → calcul → tiroir + ville ;
  écritures comptées hors RPC « …_lesen » et tampon zwilling_verteilung_stempel de l'app).
- Voisins src/modules/planspiel1215 + src/modules/v2 : comparer aux échecs de la prod (19 en UTC et Berlin sur h73). Listes fermées touchées :
  pilot-173-174 (HORS_V2 + mes 4 fiches), rahmen-audit08 (importeurs de reelWelt/reelSchalter + mes 4 fichiers),
  resilienz/reinheit (P3 : konzeptInverseModell1221.js lit einzelpunkte → exception nommée).

## Pièges
- La suite voisins prend ~18 min par fuseau ; lancer dans un worktree séparé (marche ici avec node_modules en lien).
- Un seul pied par lieu (host/innenPied1221.js) : gares 2…7 = TafelBahnhof ; « Störungen » et « Der Zwilling » = ce lot.
- Une seule simulation marquée à la fois sur la ville (host/krisenStadt1221.js, attribut data-krise-1221).
- NeueBaustelleKarte d'origine affiche « Preis je Nacht: 55 € (simuliert) » (moteur teamUnterkunft1219, D3) : à signaler à son lot.

## Reste à faire
- (rien d'obligatoire de ma part) Les allumages : les 4 clés, Empfehlung: an, avec planspiel:innen_ansicht_1218 et innen_zwilling_1218 (AN en prod).
