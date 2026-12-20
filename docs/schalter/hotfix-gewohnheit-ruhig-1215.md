# hotfix:gewohnheit_ruhig_1215

**Clé** : `read_from["hotfix:gewohnheit_ruhig_1215"]` = "an" (AUS par défaut), client seulement.
Rückweg : clé absente ou ≠ "an" → l'app d'aujourd'hui, à l'octet (banc ② : PlanZwilling rendu contre AppZwilling.jsx de
la base cea39e9d30, sous la carte de prod du 15.12 après la pose d — einsatz_ruhig AN —, 5 mondes, 4 valeurs éteintes).
Aucune donnée à reprendre, aucun stockage, aucune migration.

**Pourquoi** (propriétaire, 15.12, sur la capture de la carte « Gewohnheit der Woche ») : « et ça pourquoi tu n'as pas
fait pareil ? » ; puis « non tu ne touches que ce que je te demande de faire, juste ça ».

**Ce que fait la clé** (affichage seul, SEULEMENT la carte « Zwilling · Gewohnheit der Woche »,
`zwilling.plan-auffaellig`, au même endroit, au-dessus du Wochenplan ; le modèle de `hotfix:einsatz_ruhig_1215`) :
- UNE ligne : un point de couleur, le sur-titre, une phrase — « KW 51: 13 Personen deutlich über ihrer üblichen
  Planung · 0 Baustellen auffällig » —, une ligne de contexte (cachée au téléphone) — « dazu 2 übliche Baustellen diese
  Woche ohne Stunden · 29 ohne Gewohnheit (nicht gemessen) » —, un bouton crème et or « Liste zeigen » (le geste
  existant « Details » : ouvre le détail et amène la liste en vue) et « Details » ;
- tout le détail d'aujourd'hui (paragraphe de méthode, les 3 tuiles, la liste, « Alle zeigen », « Warum? ») reste
  derrière « Details », replié par défaut, monté tel quel ;
- rien d'auffällig : une ligne verte (« KW 51 entspricht der Gewohnheit der letzten 8 Wochen ») ; plan non lu ou moins de
  4 semaines : une ligne neutre « … nicht gemessen » ;
- seulement des Baustellen qui manquent : la phrase d'aujourd'hui (« KW 51: 2 Baustellen fehlen gegenüber der
  Gewohnheit »).

**13 / 15** : le titre d'aujourd'hui compte les Abweichungen (Personen über Gewohnheit + Baustellen auffällig = 13 + 0),
mais la liste porte aussi les Baustellen qui tournent d'habitude et n'ont aucune heure cette semaine (lignes
« diese Woche nicht im Plan », 2) : « Alle zeigen (15) ». Sous la clé, le titre du détail dit chaque nombre :
« KW 51: 15 Hinweise in der Liste — 13 Personen über ihrer Gewohnheit, 0 Baustellen auffällig, 2 übliche Baustellen
diese Woche ohne Stunden ». Aucun chiffre nouveau (tous du même Befund `planAuffaelligBefund`). Quand la liste n'a pas de
Baustelle manquante, le titre d'aujourd'hui reste.

Fichiers : `src/lib/hotfixGewohnheitRuhig1215.js` (la clé ; phrase pure `gewohnheitRuhig`) ; la ligne est celle de
`EinsatzRuhig1215.jsx` (inchangé) ; `src/modules/zwillingRegler/verhalten/AppZwilling.jsx` l.38 et l.116 : lignes
complétées, aucune ajoutée (202 lignes). Aucune ligne dans App.jsx, AssistentFrage.jsx, styles.js, ZwillingBefund,
planZwilling, LeitstandPremium, NetzCockpit, KommTeam, BandPremium, ZwillingModulBand, ni la paie.
Banc : `src/__tests__/gewohnheit-ruhig-1215/gewohnheit-ruhig-1215.test.jsx` (UTC et Europe/Berlin) — ① clé, ② AUS à
l'octet, ③ AN moins la carte = AUS moins la carte, ④ phrases et 13/15, ⑤ règles. Captures et diff HTML de la page :
docs/captures/gewohnheit-ruhig-1215/ (données inventées, « (erfunden) »).
