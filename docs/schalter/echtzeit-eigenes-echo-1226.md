# `echtzeit:eigenes_echo_1226` : l'app entend ses propres écritures, même sans le signal du serveur

**Clé** : `read_from["echtzeit:eigenes_echo_1226"] = "an"`. Livrée AUS. Lue par le client seul ; aucune migration, aucun droit ne change.

- **Avant** : l'app n'apprenait sa propre écriture que par le signal du serveur. S'il manquait, une chose réglée restait dans la liste (au banc : deux Tankanfragen encore là après 80 s).
- **AN** : si rien n'est venu pour cette clé 2,5 s après l'écriture, l'app se donne le même signal, et relit cette clé seule. Signal du serveur arrivé : rien de plus qu'aujourd'hui.
- **Sans réseau** : attend le retour du réseau.
- **AUS** : aucun minuteur, tout est comme avant.

**Retour** : clé sur « aus ».

**Essais** : `src/__tests__/a6-smart-1226/eigenes-echo.test.js`.
