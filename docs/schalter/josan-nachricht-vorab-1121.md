# josan:nachricht_vorab_1121

- **Clé** : `app_config.read_from["josan:nachricht_vorab_1121"]` — allumée : `"an"` (`schalterAn(K) === true` dans un try/catch : `nachrichtVorabAn`). Absente, `""`, `"aus"`, `"ein"`, `true`, `"AN"` : AUS.
- **Lecteur** : `src/modules/assistent/handeln.js` (`artVon` : l'ordre `nachricht-senden` reçoit le brouillon « nachfassen »).
- **Dépend de** : `josan.handeln` = `"ein"`. Sans elle, cette clé ne change rien.
- **État à la livraison** : AUS (clé neuve, 21.11.2026, lot 7 de `m3/smart-fin-1121`). Aucune migration.

## Pourquoi
Vu au navigateur (local, démo) : « Schick eine Nachricht » offre « Ja, ausführen », puis dit « Nicht vollständig ausgeführt … Ohne Personalkennung lässt sich niemand benachrichtigen. » L'ordre voisin « Erinnere … » dit ce manque avant le oui ; « Nachricht senden » n'avait pas de brouillon.

## AUS (défaut)
L'ordre d'hier : pas de brouillon, le refus vient après le oui.

## AN
« Nachricht senden » reçoit le brouillon de « Erinnern » : lignes « An » et « Betreff », et le contrôle du destinataire par la porte de l'hôte `empfaengerFuer` (la même que le lot joue après le oui). Destinataire absent ou inconnu : « Empfänger unbekannt: niemand bekäme die Nachricht. », brouillon bloqué, pas de « Ja ». Destinataire connu : « Empfänger gefunden. », le brouillon attend le oui. Aucune étape n'est ajoutée à l'ordre (la proposition de Ersatz-Kette reste à « Erinnere … »). Aucun droit ne change, rien n'est envoyé sans oui.

## Preuve
`src/modules/assistent/__tests__/nachricht-vorab-1121.test.js` (témoin des cartes ; AUS = le befehl lui-même, aucune porte appelée ; AN = bloqué sans destinataire, en attente avec ; « Erinnere … » identique).

## Retour arrière
Retirer la valeur.
