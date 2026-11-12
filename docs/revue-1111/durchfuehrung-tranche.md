# Durchführung — décisions tranchées (REV-DF-1111, 11.11.2026)

Délégation de le propriétaire du 10.11 : chaque décision ouverte de l'audit
`a/mod-durchfuehrung-1111` est tranchée selon la recommandation la plus
prudente — celle qui change le moins ce que voit et peut faire chaque profil,
ne perd aucune donnée et se défait facilement.

| id | question | TRANCHÉ | alternative écartée | commit |
|---|---|---|---|---|
| D1 | « Alle als durchgeführt » renverse un « nicht durchgeführt » posé entre-temps par un collègue | **On ne change rien.** Le renversement est tracé au Verlauf, la note −5, la cloche et le conducteur reviennent avec lui (épinglé par `agenten-r10-massenkonstat`, `gs0-d1/d3`, familles 20 et querschnitt). L'écran n'envoie au geste de masse que les lignes « offen » : le cas n'arrive qu'avec un écran périmé. | Sauter la ligne : réécrirait une douzaine de bancs du propriétaire et changerait ce que fait le bouton. | — |
| D2 | La liste des Schichten finies est figée tant que l'écran reste ouvert | **Corrigé** : la liste se relit chaque minute. Rien n'est écrit. | Laisser figé. | b2ac457364 |
| D3 | `istFaellig` juge la fin de Schicht à l'heure de l'appareil, pas de Berlin | **On ne change rien.** Sans effet sur un appareil réglé en Allemagne ; passer à Berlin déplacerait tous les jugements des bancs et des appareils mal réglés en même temps (plus de risque que de gain). À reprendre si un jour l'app sert hors de l'heure allemande. | Passer par `berlinWandMs`. | — |
| D4 | Nom introuvable dans les Stammdaten : ni cloche ni note, alors que la boîte promet « Der Mitarbeiter wird benachrichtigt » | **Corrigé** : la boîte dit qu'aucune notification ne part. Le constat s'écrit comme avant. | Bloquer le constat / chercher le Mitarbeiter autrement. | cd6a6c5ede |
| ⑤ | Une Ist-Zeit ne se libère plus en passant le curseur dans le champ | **On garde la correction de l'audit** (a6e2e74be2) : sortir d'un champ sans le changer n'écrit rien ; la libération reste le geste explicite de la Zeiterfassung (Freigabe). Aucun droit retiré : le profil qui libère libère toujours, par la porte prévue. | Revenir à l'écriture au passage du curseur (paie sans décision). | — |
| H3 | Constat « Krank gemeldet » retiré : la Krankmeldung « zu klären » et sa cloche Verwaltung restent | **Rien dans ce périmètre** (aucune donnée effacée). Hors périmètre, décrit pour `abwesenheit` : `ausDurchfuehrung.js` crée `krank-df-…` (statut « eingereicht ») et la cloche `krank-aus-durchfuehrung:<id>` ; il manque l'inverse. Proposition : une fonction `krankAusDurchfuehrungZurueck({ maId, name, tag, akteur })` qui ARCHIVE (ne supprime pas) la demande encore « eingereicht » née du constat (statut « zurückgezogen », motif « Feststellung zurückgenommen ») et retire la cloche ; `durchfuehrung/repository.js#setzen` l'appellerait dans le bloc « SCÉNARIO 1B » (quand `vorherSt === "nicht_durchgefuehrt"` et l'ancien `grundId === "krank"`). | Effacer la Krankmeldung. | — |
