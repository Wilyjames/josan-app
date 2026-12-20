# hotfix:stunden_einmal_1215

**Clé** : `read_from["hotfix:stunden_einmal_1215"]` = "an" (AUS par défaut), client seulement, aucune migration.
Rückweg : clé absente ou ≠ "an" → les tuiles du Leitstand d'aujourd'hui, à l'octet (banc ① ; sorties de `bedingungenMessen`,
`ausnahmen` et `zustandKacheln` comparées à l'octet avec la base ce5534b662, clés voisines AUS et AN).

**Le constat** (revue externe, point 4, vérifiée par DOK : travail/DOK/REVUE-EXTERNE-LIMITES-JUMEAU-1215.md) : une Schicht de 8 h
bloquée par deux conditions (Unterkunft + Material) comptait **16 h** dans la tuile « Bedingungen ». `bedingungenMessen`
(stundenKette.js) ne dédupliquait qu'à l'intérieur d'une même condition, puis `zustandKacheln` (leitstand/ausnahmen.js)
additionnait les heures de toutes les conditions. La tuile « Ausnahmen » avait le même défaut : deux faits sur la même Schicht
(deux règles, ou deux faits de la même règle) comptaient ses heures deux fois.

**Ce que fait la clé** :
- tuile « Bedingungen » (HF-TEXTE : « Was die Arbeit blockiert ») : les heures **distinctes** à risque (8 h) et, dans le
  sous-titre, le nombre de blocages et de Schichten : « 2 offen · 2 Blockaden auf 1 Schicht » ;
- le détail par condition garde ses heures (Unterkunft 8 h, Material 8 h) : rien ne change sous la tuile ;
- lever un seul des deux blocages laisse les 8 h menacées (« 1 offen · 1 Blockade auf 1 Schicht ») ;
- tuile « Ausnahmen » : une Schicht ne compte qu'une fois, dans une exception et entre les exceptions ; les heures sans Schicht
  nommée (heures portées par le fait, forfait « geschätzt ») s'ajoutent comme hier ; le plafond de la semaine reste ;
- « Lücke », « Bedingungen » et « Ausnahmen » restent trois chiffres séparés, jamais additionnés.
Les mots et les boutons de HF-TEXTE (`hotfix:texte_1214`, premium/kachelHf1214.jsx, kachelKnopf1214.jsx) ne changent pas :
`kachelWorte` reçoit le même libellé, le chiffre corrigé, le sous-titre complété.

Fichiers : `src/modules/zwillingRegler/leitstand/stundenEinmal.js` (règle, pur) et `stundenEinmalSchalter.js` (la clé) ;
`stundenKette.js` (lignes 301, 307, 311, 325 complétées) ; `leitstand/ausnahmen.js` (lignes 13, 67, 89, 103, 106, 124
complétées). Aucune ligne ajoutée, aucun numéro de ligne ne bouge.
Banc : `src/modules/zwillingRegler/leitstand/__tests__/hotfix-stunden-einmal-1215.test.js` (UTC et Europe/Berlin) — rouge sur
la base (9/11), vert après (11/11). Données inventées. Heures seulement, aucun montant, aucune donnée de paie.
