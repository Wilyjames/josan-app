# hotfix:einsatz_ruhig_1215

**Clé** : `read_from["hotfix:einsatz_ruhig_1215"]` = "an" (AUS par défaut), client seulement.
Rückweg : clé absente ou ≠ "an" → l'app d'aujourd'hui, à l'octet (banc ② : PlanZwilling et ZwillingBefund rendus
contre leur version de la base 44cd4f079a, sous la carte de prod du 15.12, 5 mondes, 4 valeurs éteintes).
Aucune donnée à reprendre, aucun stockage, aucune migration.

**Pourquoi** (propriétaire, 15.12, sur la capture du Wochenplan) : « les 2 ci c est fait too much.. tu dois trouver une
façon de donner l'info sans surmener le einsatzplanung » ; puis « ça a sa place, l'info est essentielle... mais on ne
doit pas trop souffrir pour arriver au planning ».

**Ce que fait la clé** (affichage seul, SEULEMENT ces deux cartes, au même endroit, au-dessus du Wochenplan) :
- « Zwilling · Abdeckung der nächsten Wochen » (`zwilling.plan-abdeckung`) et « Zwilling · Ablauf der nächsten Woche »
  (`zwilling.plan-ablauf`) deviennent chacune UNE ligne : un point de couleur, le sur-titre, une phrase qui dit
  l'essentiel, au plus une ligne de contexte, au plus un bouton (crème et or, plus de bouton noir) et « Details » ;
- tout le détail d'aujourd'hui (tuiles, ligne KW, paragraphe du modèle, les 4 étapes, « Warum? ») reste derrière
  « Details », replié par défaut, monté tel quel (ses ancres et ses gestes restent) ;
- rien d'ouvert : une ligne verte discrète ; source non lue : une ligne neutre « … nicht gemessen » ;
- « nicht prüfbar » n'apparaît que dans le détail ;
- Abdeckung : d'abord ce qui est besetzbar (« KW 51: alle 156 Schichttage besetzbar »), puis ce qui reste incertain
  (« 89 Personen haben ihre Verfügbarkeit noch nicht bestätigt ») ; le contexte : « Sicher verfügbar: 104 Personen-Tage ·
  noch offen: 478 Personen-Tage (KW 51) ». Une vraie lacune garde la phrase d'aujourd'hui
  (« KW 51: 12 Schichttage noch nicht besetzt »). Aucun chiffre nouveau : mêmes sources (abdeckung4Wochen →
  abdeckungBefund) ;
- 478 ≠ 439 + 60 : sous `hotfix:machbarkeit_paar_1215`, « noch offen » compte chaque personne une fois par jour, alors que
  les motifs comptent une fois par motif ; un Personen-Tag peut avoir deux motifs, ou être déjà « verfügbar » pour une
  autre fonction. La ligne KW du détail dit « (darunter … 439, … 60) » et son « Warum? » dit combien se recouvrent ;
  jamais une addition fausse ;
- Ablauf : l'étape la plus urgente dans ses propres mots (« KW 52 ist noch nicht angelegt », « KW 52: 1 Schicht ohne
  Person », « KW 52: Zusage verspätet — … ») ; le bouton : « KW 52 im Plan öffnen » (geste d'aujourd'hui) ; si la semaine
  n'existe pas : « Zu „+ Woche“ », qui va au champ « + Woche » existant du Wochenplan (rien n'est créé d'ici ; désactivé
  avec un title si le champ n'est pas là, par ex. en lecture seule).

Fichiers : `src/lib/hotfixEinsatzRuhig1215.js` (la clé ; phrases pures `abdeckungRuhig`, `ablaufRuhig`) ;
`src/modules/zwillingRegler/verhalten/EinsatzRuhig1215.jsx` (la ligne, jetons de l'app, rem et filets 1px) ;
`src/modules/zwillingRegler/verhalten/AppZwilling.jsx` l.38, l.61, l.107 et `ZwillingBefund.jsx` l.17, l.90 : lignes
complétées, aucune ajoutée (131 lignes). Aucune ligne dans App.jsx, AssistentFrage.jsx, styles.js, LeitstandPremium,
NetzCockpit, KommTeam, BandPremium, ZwillingModulBand, ni la paie.
Banc : `src/__tests__/einsatz-ruhig-1215/einsatz-ruhig-1215.test.jsx` (UTC et Europe/Berlin) — ① clé, ② AUS à l'octet,
③ AN moins les deux cartes = AUS moins les deux cartes, ④ phrases, ⑤ règles. Captures et diff HTML de la page :
docs/captures/einsatz-ruhig-1215/ (données inventées, « (erfunden) »).
