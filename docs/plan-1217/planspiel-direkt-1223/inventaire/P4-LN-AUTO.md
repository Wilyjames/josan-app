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
| Accepter un document au Postfach ne sonne pas « abrechenbar » (seul le dépôt papier le fait) | lu dans le code | | MANQUE, faible |
| Un LN Büro pas encore signé dit « Nächste Handlung: nichts offen » | app montée, puis la chaîne | f117b5e1a9c | FAIT |
| « Unterschrift fehlt » montre les noms techniques des zones | app montée | f117b5e1a9c | FAIT |
| En 390, le volet d'aperçu du Postfach couvre les boutons de la ligne ouverte (Öffnen, libérer), et « Schließen » referme aussi la ligne (`lnPostfachDesign1212.css:527`) | app montée | pour la fenêtre CSS | MANQUE |
| « Sakra » écrite comme manquante sur un LN Büro, qui n'en a pas | `ln-buero-freigabe-pflicht-offen-1223.test.js` | b797267b28a | FAIT, vu dans l'app montée |
| Libérer ne disait pas que l'e-mail au client peut partir, ni à qui, ni quand | `ln-freigabe-versand-1223.test.js` | b797267b28a | FAIT, vu dans l'app montée |
| Le chiffre serveur du menu « Postfach » compte encore Sakra pour un LN Büro | lu dans le code (`dokument_offene_pflicht`) | migration à écrire | MANQUE, faible |

Vérifié, pas un défaut : l'action du Zwilling qui libère un LN ne part qu'après le « Ja » d'une personne, et exige elle aussi la signature du bureau. Le journal nomme alors « Zwilling », pas la personne.

Trouvés 15, corrigés 12 (dont 1 par P5), restants 3 : volet du Postfach en 390 (CSS), cloche « abrechenbar » (faible), chiffre serveur du Postfach (faible).
