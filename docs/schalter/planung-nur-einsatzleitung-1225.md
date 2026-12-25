# `planung:nur_einsatzleitung_1225`

Allumée au test et en production le 25.12.2026. Migrations `20261224019800`, `20261224019900`, inverses à côté.

**Ordre du Chef (25.12., 13:18 et 13:30).** La planification (personnel, véhicules, matériel, Unterkunft, Fahrgemeinschaft) et le salaire : toujours des propositions, jamais automatiquement. Seule l'Einsatzleitung planifie.

**Allumée.** Le Zwilling prépare et attend un Ja (niveau 3 au plus), d'où que vienne le réglage ; personne ne peut remonter ces lignes à 4. Pour la planification, le Ja, le Nein et le Rückgängig : Einsatzleitung et Administrator ; les autres lisent « Das entscheidet: Einsatzleitung. » Pour la paie, celui qui dit Ja ne change pas.

**Dans l'app (FONCTIONS-1).** L'app connaît la même limite (`src/lib/vernetzung/nurVorschlag1225.js`) : avant, elle demandait le niveau 4, le serveur refusait, et la proposition n'apparaissait nulle part. L'échange de Schicht accordé ne s'inscrit plus seul au plan : le bouton reste. Un ordre déjà annoncé redevient une question (`20261224020400`). L'Einsatzleitung lit et accepte aussi ce qu'elle n'écrit pas elle-même (un véhicule) : son Ja est gardé, l'app l'exécute dès que le Fuhrpark, la direction ou l'administrateur ouvre l'app. Banc : `scripts/alle-tueren-1225/planung-nach-ja.mjs`.
**Suite `20261224020000` (Z4).** Un ordre déjà annoncé (« in 24 Stunden ») quand la clé s'allume attend maintenant un Ja, il ne part plus seul ; un ordre neuf demandé à 4 naît comme proposition au lieu d'être refusé. Dans l'app, un échange de Schicht accordé ne s'inscrit plus seul au plan : le bouton « Jetzt im Plan eintragen » reste. Banc : `scripts/dossier-1225/nurvor.mjs`.

**Pas touché.** Les rappels et messages, les délais (TÜV, Führerschein), ce que l'ouvrier fait lui-même. Les droits d'écriture à la main dans les écrans : lot à part.

**Éteinte.** Les règles d'hier ; les niveaux restent à 3 tant que l'inverse n'est pas jouée.

**Correction du Chef, 25.12. vers 15:00 (vaut sur tout ce qui précède).** 1) Par standard rien ne part seul en planification et en paie, mais tout se fait sur commande, et tout se règle, automatique compris : 3 est le standard, un niveau 4 posé exprès vaut (`20261224020700`). 2) On n'enlève à personne les droits de son travail : le Ja revient aux métiers (`20261224020800`), dans l'app les droits d'écriture d'avant décident seuls. La clé ne dit plus qui planifie.

**Dans l'app après la correction (FONCTIONS-1).** `gewollt` (rendu par `autopilot_stufen_lesen`) arrive jusqu'à `stufe.js` par `lauf.js` et `pupitre.js` : un Bereich Planung ou Ressourcen mis exprès à 4 agit seul, un 4 hérité pose une question. **Paie :** treize gestes qui ont un Rückgängig se règlent jusqu'à 4 ; sans Rückgängig 3 ; la seconde paire d'yeux (Büro-Stunden, Büro-Monat prüfen) 3, car sans personne l'app refuse. « Ketten » règle la paie Ablauf par Ablauf dès que `vernetzung:wirkung_lohn_1217` est allumée. **Lexoffice :** jamais seul, aucun geste au-dessus de 3. Banc : `scripts/alle-tueren-1225/planung-nach-ja.mjs`.

**Suite `20261224021000` (Z4) : absent, mais confirmé au plan.** Ouvrir une semaine levait la confirmation de la personne, et le serveur faisait de même toutes les 15 minutes. Clé allumée : ouvrir n'écrit plus rien. « Mein Zwilling » demande « Zusage aufheben: Person ist abwesend », avec le nom, le jour et la Baustelle. Un Ja lève cette seule confirmation, ouvre le Planungsfall et prévient ; « Rückgängig » remet tout. Ablauf `D1.app.abwesenheitAbgleich` réglé exprès à 4 : annoncé, puis fait seul, dans l'app comme au serveur. L'ordre ne garde ni nom ni raison de l'absence. Un 4 réglé exprès au Bereich Planung ou Ressourcen est maintenant aussi compris par l'app (`lauf.js`, `gewollt`). Banc : `scripts/dossier-1225/abwesend.mjs`.
