# hotfix:wirkung_datum_1215 — « wirkt auf » joint par date (AUTO-TERRAIN, 15.12.2026)

**Clé** : `read_from["hotfix:wirkung_datum_1215"] = "an"` — AUS par défaut. Clé client, sans migration.

**Pourquoi.** Revue externe (bus `travail/DOK/REVUE-EXTERNE-LIMITES-JUMEAU-1215.md`, point 5) : `anteileAusHistorie`
(leitstand/kette.js) rendait, par maillon, des parts SANS lundi ; `wirkungGemessen` (q6/wirkung.js) et les deux taux de
transmission (`lernen.js#querwirkung`, `modellVoll.js#querWirkung`) alignaient deux maillons par la fin. Une semaine absente
d'un côté décalait tout. Cas : Bestätigt S1–S5 = 75/90/75/90/75 %, Nachgewiesen S2–S6 = 35/60/35/60/35 % → annoncé r = +1 ;
vrai sur S2–S5 : r = −1.

## AN
- Chaque série garde ses lundis (propriété `wochen` non énumérable : la forme `{ [nr]: [part…] }` ne change pas).
- Deux maillons ne se comparent que sur leurs semaines COMMUNES ; le nombre de semaines est affiché ; sous 4 semaines
  communes : « zu wenig Verlauf », rien n'est mesuré. Une série sans lundis ne compte pas.
- Les mots (q6/WirktAuf.jsx, phrase du héros de GliederPremium) : « Hängt zusammen mit (gemessen) … (Gleichlauf r · n
  gemeinsame Wochen) », « Verknüpft laut Modell (angenommen, nicht gemessen) » ; jamais « wirkt auf ». Ajout : « Ein
  Zusammenhang, keine Wirkung: ob die Stellschraube wirkt, zeigt nur der Vergleich vorher/nachher. »
- Le Soll déduit (`sollJeGliederVoll`, `gliederZiele`, `gesamtZiel` : une série par maillon) ne change pas.
- (15.12, point 2) Les taux de transmission sont dits comme des RAPPORTS HISTORIQUES, joints par date, avec n semaines
  communes : ReglerF2b « Bisher gingen +1 Std. hier mit +x Std. bei „X“ einher (n gemeinsame Wochen) » (titre « Bisher
  zusammen mit den Gliedern danach ») ; GliederPremium « Bisher gingen +1 Pkt. hier mit … auf „X“ (n gemeinsame Wochen)
  einher » (« Bisheriger Zusammenhang mit der Kette », « ein Zusammenhang, keine Zusage »). Jamais « bringt », « Effekt »,
  « wirkt ».

## AUS
L'app d'aujourd'hui au caractère près (aucune date attachée, fonctions d'hier).

## Écrans
Regler › Glieder (GliederPremium, ReglerF2b, ReglerVoll) : la ligne « wirkt auf » d'une Stellschraube, les taux « +1 … ».

## Bancs
`src/modules/zwillingRegler/__tests__/wirkung-datum-1215.test.jsx` (le cas de la revue, UTC et Berlin) ;
`src/modules/zwillingRegler/__tests__/wirkung-datum-worte-1215.test.jsx` (les mots des taux).

## Complément REPRISE 15.12 — banc « à vérifier » de la correction 4 (R46, R47)
Banc : `src/modules/zwillingRegler/__tests__/wirkung-datum-verifier-1215.test.jsx` (six lundis fictifs, valeurs d'or à la
main, UTC et Berlin). Sur la base 2cfbe7e8a3 : vert pour le zéro mesuré (gardé, aussi écrit « 0 ») et l'absence (aucune
ligne ou Std. vide : exclue de la jointure, ni zéro ni décalage) ; vert pour le maillon réglé constant (« flach ») ; ROUGE
pour un maillon en aval constant sur les semaines communes (Pearson indéfini) : il était compté « mesuré » et l'écran disait
« kein Glied danach läuft messbar mit », une mesure qui n'a pas eu lieu. Après : 8/8.

**Changement AN (la clé est déjà AN en prod : il part à la pose)** : une paire constante sur ses semaines communes est
NON INTERPRÉTABLE et nommée — `flach: [{ nr, n }]`, à l'écran « nicht auswertbar, Verlauf gleichbleibend: Nachgewiesen
(6 gemeinsame Wochen) » ; si aucune paire n'est mesurable, rien n'est mesuré (gemessen: false, grund « flach », la liste
écrite « angenommen »). Les autres résultats AN ne changent pas (pas de champ `flach` sans paire plate). AUS : à l'octet
(empreinte md5 de 5 cas relevée sur la base). Retour arrière : clé AUS, comme ci-dessus.
