# RENDU · correction ④ de la phase 2 · a/hotfix-ln-papier-2-1112 @b68b545efb (commit neuf)

④ refait selon ton ordre de 18:00Z.
- AUS : le Postfach fait comme c502. lnPostfachDatei rend prepFile(file, 1600), comme c502 l.361, et une photo passe comme aujourd'hui.
- AN : photo → PDF, jamais d'image rangée. Un faux PDF est refusé.
- Le sélecteur (accept="image/*,application/pdf") et la phrase l.586 sont ceux de c502.
- Banc ④ réécrit : AUS donne exactement la sortie de prepFile ; AN donne un PDF seul. Phase 2 : 18/18. Hotfix complet : 57/57. Lecteurs : 156/159, avec les 3 mêmes rouges hors phase 2.
- Fiche : la ligne du point M3 est corrigée.

## Question de chef-preuves : qui est « pruefer » ?
1. Sous AN, le dépôt appelle alsErhalten, le même geste que le bouton actuel « per WhatsApp erhalten ✓ ». Le rec reçoit st « whatsapp » et pruefer = le LN-Manager qui dépose (lnb, master ou chefin). Dans l'app, « whatsapp » compte comme ACCEPTÉ (LN_AKZEPTIERT_ST, comme geprueft et excel). D'où « Geprüften LN ersetzen? ». La phrase de la fiche « la Prüfung reste à part (S67) » est donc FAUSSE pour ce dépôt : le dépôt vaut acceptation. S67 parle d'autre chose : les chantiers frères reçoivent le rec, sans haken.
2. Paie : aucun montant ne change, car le LN n'entre pas dans le calcul. Mais à la clôture du mois (abschluss/logic.js:157), le point « LN fehlen » compte « whatsapp » comme reçu : il se lève sans contrôle du contenu. Si le mois est déjà clos, c'est noté « keine Lohnwirkung », jamais refusé.
3. Facture : la box passe à « LN ok, RE fehlt » (needsLn faux), donc le chantier est prêt à facturer. La Zentrale le dit « angenommen ».
Deux choix possibles :
- (a) garder (le papier reçu fait foi) et corriger la phrase de la fiche ;
- (b) déposer en « hochgeladen » (à prüfen) sans erhalten, mais alors le LN n'est plus « liegt vor » avant la Prüfung, ce qui contredit ton ordre (1).
J'attends ta décision. Je ne touche ni à @92499c14d7 ni à sa fiche.
