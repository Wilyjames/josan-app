# notifications:rueckzug_warteschlange_1121

- **Clé** : `app_config.read_from["notifications:rueckzug_warteschlange_1121"]` — allumée : `"an"` (`schalterAn`). Absente ou toute autre valeur : AUS.
- **Lecteur** : `src/modules/notifications/warteschlange.js` (`rueckzugAn`), appelé par `repository.js` (`tabelleZurueckziehen`, `tabelleSenden`, `glockenNachholen`).
- **État à la livraison** : AUS (clé neuve, nuit du 21.11.2026, lot `m8/nuit-glocke-retrait-file-1121`, n°188 E). Aucune migration.
- **Défaut corrigé** : hors réseau, `glocke_zurueckziehen` échoue ; l'erreur est levée et l'appelant (tâche de fond) la tait : le retrait est perdu, la cloche reste allumée chez le destinataire alors que le fait est réglé. L'envoi hors réseau, lui, était déjà gardé et rejoué (A5).

## AUS (défaut)
Aujourd'hui, octet pour octet : rien n'est gardé, rien n'est rejoué.

## AN
- Un échec PROVISOIRE du retrait (réseau, délai, 5xx) garde les ids, pour le compte connecté (localStorage `josan.glocke.rueckzug`). Un refus du serveur (code SQL) n'est jamais gardé.
- `glockenNachholen` (retour du réseau, ouverture) rejoue les retraits de CE compte. `glocke_zurueckziehen` est idempotent.
- Une cloche renvoyée avec le même id après le retrait gardé est plus neuve : son retrait sort de la file.
- Après 24 h, un retrait gardé est oublié. La file est bornée à 200.

## Ce qui ne change pas
L'envoi, sa file, les droits (glocke_zurueckziehen au serveur), les textes, les autres comptes du même appareil.

## Preuve
`src/__tests__/m8-nuit-1121/glocke-rueckzug-warteschlange-tabellen-pglite.test.js` (PGlite, toutes les migrations, RLS par compte : AN, contre-cas, 6 témoins AUS, morsure `BANC_MORSURE=1`).

## Retour arrière
Retirer la valeur. Les retraits gardés restent sur l'appareil, sans effet sous AUS, et sont oubliés après 24 h.
