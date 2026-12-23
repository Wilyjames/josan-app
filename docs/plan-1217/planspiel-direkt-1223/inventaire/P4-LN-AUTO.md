# P4-LN-AUTO : les LN des projets, de la Schicht à la Rechnung

| Défaut | Preuve | Correction | État |
|---|---|---|---|
| Signature du bureau et Freigabe s'attendent l'une l'autre dès qu'une Pflichtangabe est ouverte | `ln-buero-freigabe-pflicht-offen-1223.test.js`, rouge avant | 22af77487d9 | FAIT, vu dans l'app montée |
| Freigabe refusée depuis l'écran du document sans Sakra au plan | même banc, et `ln-buero-freigabe-schirm-1223.test.jsx` | 22af77487d9 | FAIT, vu dans l'app montée |
| La Freigabe d'un LN Büro demandait au terrain de signer dans l'app | même banc | 22af77487d9 | FAIT |
| Un projet qui lève la signature obligatoire restait refusé depuis l'écran du document | banc d'écran | 22af77487d9 | FAIT |
| Toute la chaîne d'une pièce, du plan à la facture | `p4-ln-auto-1223/kette-plan-bis-rechnung.test.js` | | PROUVÉ sur données inventées, sauf l'e-mail réel (P5) |
| Le numéro de facture confirmé au Kasten est retapé au Los | même banc | 82961bd24b3 et 2ea982e72fd, clé éteinte | FAIT, vu dans l'app montée |
| Le Postfach dit « versendet » pour un LN signé mais non libéré, et cache la libération qui manque | même banc, `of1-pdf-buero-1203` | a792bec377f | FAIT |
| Au Postfach, le bouton de libération d'un LN Büro n'est pas gris avant la signature : il refuse seulement après le clic | `ln-postfach-buero-knopf-1223.test.js` | f117b5e1a9c | FAIT, vu dans l'app montée |
| LN-Versand : un retour signé refusé est quand même marqué « bestätigt » | lu dans le code | corrigé par P5, 9e6a4f4bba8 | FAIT chez P5 |
| Accepter un document au Postfach ne sonne pas « abrechenbar » (seul le dépôt papier le fait) | `ln-dokument-abrechenbar-1223.test.js` | 7ece663f0a6 | FAIT, vu dans l'app montée |
| Un LN Büro pas encore signé dit « Nächste Handlung: nichts offen » | app montée, puis la chaîne | f117b5e1a9c | FAIT |
| « Unterschrift fehlt » montre les noms techniques des zones | app montée | f117b5e1a9c | FAIT |
| En 390, le volet d'aperçu du Postfach couvre les boutons de la ligne ouverte (Öffnen, libérer), et « Schließen » referme aussi la ligne (`lnPostfachDesign1212.css:527`) | app montée | pour la fenêtre CSS | MANQUE |
| « Sakra » écrite comme manquante sur un LN Büro, qui n'en a pas | `ln-buero-freigabe-pflicht-offen-1223.test.js` | b797267b28a | FAIT, vu dans l'app montée |
| Libérer ne disait pas que l'e-mail au client peut partir, ni à qui, ni quand | `ln-freigabe-versand-1223.test.js` | b797267b28a | FAIT, vu dans l'app montée |
| Le chiffre serveur du menu « Postfach » compte encore Sakra pour un LN Büro | lu dans le code (`dokument_offene_pflicht`) | f04718568b7, migration 20261223450000 | ÉCRIT, à poser par COORD2 |
| Le « Ja » du Zwilling libérait un LN sans montrer à qui il part, et même avec un trou | `wirkung-terrain-reprise.test.js` | f04718568b7 | FAIT, vu dans l'app montée |
| Avec les clés de production, « Aufträge des Zwillings » et « Ausführung der Entscheidungen » ne sont pas sur « Mein digitaler Zwilling » : `zwilling:mein_fokus_1208` rend un autre écran avant (`MeinZwilling.jsx`). Un ordre qui attend un Ja n'y a donc pas de bouton | app montée, avec et sans la clé | repris par le nouvel écran de Z1-MEIN (écrit, clé éteinte) ; jusque-là, invisible | chez Z1 |
| Dans « Aufträge des Zwillings », la réponse (refus ou « Ausgeführt ») s'écrit en haut de la carte : hors de vue si la liste est longue ; et le nombre dit « nicht gemessen » | app montée | ancien écran, remplacé par celui de Z1-MEIN | chez Z1 |
| Le oui de « LN-Versand » restait valable après un changement de destinataire, d'Absender ou de Termin | RECETTE, puis `p5-mail-ln-1223-pglite.test.js` | efc083ad591, migration 20261223440000 corrigée | FAIT, à poser |
| Rien ne disait clairement que ce oui valait pour toujours | même banc, `p5-lage-1223-browser` | efc083ad591 | FAIT |
| Un réglage changé pendant que la liste était ouverte passait dans le oui sans être vu | même banc | efc083ad591 | FAIT |

Après un Ja du Zwilling, le journal nomme « Zwilling », pas la personne.

Trouvés 21, corrigés 18 (dont 1 par P5 et 2 qui attendent une migration), restants 3, tous chez d'autres fenêtres : volet du Postfach en 390 (CSS), ordres du Zwilling invisibles et réponse hors de vue (Z1-MEIN).
