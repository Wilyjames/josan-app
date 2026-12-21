# ln:glocken_nach_entscheidung_1121

- **Clé** : `app_config.read_from["ln:glocken_nach_entscheidung_1121"]` — allumée : `"an"` (`schalterAn`). Absente ou autre valeur : AUS.
- **Lecteur** : `src/modules/ln/glockenNachEntscheidung.js` (`lnGlockenAus`).
- **État à la livraison** : AUS (clé neuve, nuit du 21.11.2026, lot `m8/nuit-lnw-glocken-1121`, règle de M6). Aucune migration.
- **Défaut corrigé** : §11.1 — « la notification disparaît quand le problème est RÉSOLU ». Dans le circuit LN, seul le retrait
  du dépôt par le Mitarbeiter retirait une cloche ; un Nachweis jugé laissait les siennes allumées.

## AUS (défaut)
Aujourd'hui, octet pour octet : aucune décision ne demande de retrait (`zurueckziehenAlle` n'est pas appelée).

## AN
En tâche de fond, après la décision (qui n'attend pas, hors ligne compris) :
- **Akzeptieren** et **Als erhalten** : tombent `ln-eingereicht:<key>` (LN-Management), `ln-abgelehnt:<key>` (Mitarbeiter),
  `ln-eskalation:<key>` (Teamleiter), `ln-abgelehnt-esk:<profil>:<key>` (Einsatzleitung, Projektmanager).
- **Ablehnen** : tombe `ln-eingereicht:<key>` ; le refus sonne ensuite sous ses propres ids.

## Ce qui ne change pas
L'état du Nachweis, le Verlauf, l'entrée de Koordination `ln-abgelehnt:<key>` (des humains la ferment), les droits, les textes
des cloches. Les confirmations de période d'une Baustellenbox ne jugent pas un dépôt : elles ne retirent rien.

## Preuve
`src/__tests__/nuit-1121/lnw-glocken-nach-entscheidung.test.js` (AN, hors ligne, témoin AUS).

## Retour arrière
Retirer la valeur.
