# P4-LN-AUTO : les LN des projets, de la Schicht à la Rechnung

| Défaut | Preuve | Correction | État |
|---|---|---|---|
| Signature du bureau et Freigabe s'attendent l'une l'autre dès qu'une Pflichtangabe est ouverte | `ln-buero-freigabe-pflicht-offen-1223.test.js`, rouge avant | 22af77487d9 | FAIT, app montée à voir |
| Freigabe refusée depuis l'écran du document sans Sakra au plan | même banc, et `ln-buero-freigabe-schirm-1223.test.jsx` | 22af77487d9 | FAIT, app montée à voir |
| La Freigabe d'un LN Büro demandait au terrain de signer dans l'app | même banc | 22af77487d9 | FAIT |
| Un projet qui lève la signature obligatoire restait refusé depuis l'écran du document | banc d'écran | 22af77487d9 | FAIT |
| Toute la chaîne d'une pièce, du plan à la facture | `p4-ln-auto-1223/kette-plan-bis-rechnung.test.js` | | PROUVÉ sur données inventées, sauf l'e-mail réel (P5) |
| Le numéro de facture confirmé au Kasten est retapé au Los | même banc | 82961bd24b3, clé éteinte | FAIT |
| Le Postfach dit « versendet » pour un LN signé mais non libéré, et cache la libération qui manque | même banc, `of1-pdf-buero-1203` | a792bec377f | FAIT |
| Au Postfach, le bouton de libération d'un LN Büro n'est pas gris avant la signature : il refuse seulement après le clic | lu dans le code | | MANQUE |
| LN-Versand : un retour signé refusé est quand même marqué « bestätigt » | lu dans le code | chez P5, prévenu | MANQUE |
| Accepter un document au Postfach ne sonne pas « abrechenbar » (seul le dépôt papier le fait) | lu dans le code | | MANQUE, faible |
| Le Zwilling a une action qui libère un LN « nur nach Ja » : à vérifier contre « la Freigabe reste un geste humain » | lu dans le code | | À VÉRIFIER |

Trouvés 9, corrigés 6, restants 3, plus un point à vérifier.
