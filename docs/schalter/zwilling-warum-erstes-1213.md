# zwilling:warum_erstes_1213

**Clé** : `read_from["zwilling:warum_erstes_1213"] = "an"` (AUS par défaut). Lot N4, 13.12.2026, ligne 208 du tableau
final (M4.6 « Warum? remonte au premier événement »), parts **JosanBand** et **Herkunft**. La part Material est sous
`zwilling:material_warum_1213`.

**AN, bande « Josan denkt mit »** : « Warum? » ouvert, la cause écrite d'hier est remplacée par la chaîne vivante :
- la phrase, rattachée au fait de la file du serveur qui porte le même identifiant (chantier, Schicht, personne) ;
- son premier passage dans la file, l'échéance, les événements datés du même objet ;
- les Schichten touchées, si `zwilling:concept_reste_1213` est allumée (le plan n'est lu que par elle) ;
- la cause et la règle, en dernier.

Le maillon vécu le plus ancien est marqué « erstes Ereignis ». Rien de daté : « Kein datiertes Ereignis bekannt — nichts
wird erfunden. » Le juge est `warumLebendig` (`conceptReste/warum.js`), le même que le Zwilling, pas un second.
Le constat n'est pas répété (la phrase est juste au-dessus) ; l'échéance n'est écrite qu'une fois, dans la chaîne.
Verantwortlich, Abschluss et « Dossier öffnen » restent à leur place.

**AN, volet Herkunft (« Warum? » à côté d'un chiffre)** : une section « Seit wann » :
- l'heure de chaque source lue qui en porte une (ex. le tour de la Prüfung de l'Unterkunft) ;
- l'heure de lecture d'une réponse de Josan ;
- dans la Lage, pour les trois comptes de la file (Kompass, Vorschau, Radar), la plus ancienne tâche de la file de
  cette dimension.

La plus ancienne est marquée « erstes Ereignis ». Rien de daté : « Kein datiertes Ereignis — die Zahl zeigt den Stand von
jetzt. »

**Jamais lu** : aucun fait protégé (santé, paie : liste `GESCHUETZT`), ni dans la bande ni dans la Lage.

**AUS** : la bande et le volet d'hier, au caractère près ; aucune lecture de plus.

**Code** : `src/modules/smart/warumErstes.js`, `smart/components/WarumErstes.jsx`. Une ligne modifiée dans chacun de
`JosanBand.jsx`, `Herkunft.jsx` et `Lage.jsx`, à nombre de lignes constant. **Banc** :
`src/__tests__/n4-modules-1213/e-warum-erstes.test.jsx`. **Retour** : `read_from` sans la clé.
