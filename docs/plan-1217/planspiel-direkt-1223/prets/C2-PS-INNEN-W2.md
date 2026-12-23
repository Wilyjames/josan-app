PRÊT · Teil `sakra` · c2/direkt-sakra-1223 @ 1acdb16a1c4 · égalité : maison Sakra identique, Unterkunft 5/5 décisions · 1 800 ms
EN COURS · contrôle maison par maison, 2 (fuhrpark, fahrgemeinschaft, kraftstoff, unterkunft, sakra)

**Pour le Bauer `haeuser` (D1)** : `K.SAKRA` = `{ sakra, unterkunft }`, la forme exacte de `sakra.json`. `m.nichtGelesen` peut être présent sur `unterkunft`.
**Écarts voulus avec s7.js** (monde B du banc) : « fahrt » n'est plus compté comme un lit ; « offen » est au Bedarf ; un séjour à venir n'est plus dit « vorbei » ; un séjour sans fin court encore ; « kein Haus angelegt » se lit au lieu d'être supposé ; les maisons, le Bedarf de la semaine et les candidats de l'app s'ajoutent ; l'identifiant est celui de la décision.
**Rejouer** : `S7=<bus>/…/ausfuhr/s7.js KARTE=<clés>.tsv BANK_TMP=<dossier> node scripts/planspiel-innen-w2-1223/sakra-gleich.mjs A` (puis `B`). `bank-node.mjs` ouvre l'app en Node sur la base inventée en 7 s, sans navigateur : utilisable par toutes les fenêtres.
