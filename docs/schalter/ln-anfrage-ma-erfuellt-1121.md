# ln:anfrage_ma_erfuellt_1121

- **Clé** : `app_config.read_from["ln:anfrage_ma_erfuellt_1121"]` — allumée : `"an"` (`schalterAn`). Absente ou autre valeur : AUS.
- **Lecteur** : `src/modules/ln/anfrageErfuellt.js` (`lnAnfrageMaErfuelltAn`) ; la règle pure `lnAnfrageErfuellt` est dans le même fichier.
- **État à la livraison** : AUS (clé neuve, nuit du 21.11.2026, lot `m8/nuit-lnw-anfrage-1121`, verdict de M6). Aucune migration.
- **Défaut corrigé** : « 📨 LN anfordern » promet une demande « refermée dès que le LN est déposé ». Seuls les deux dépôts faits
  PAR la Disposition (« LN selbst hochladen », « Aus Datencenter zuordnen ») refermaient la demande ; le dépôt du Mitarbeiter, non.

## AUS (défaut)
Aujourd'hui, octet pour octet : la carte « Leistungsnachweis angefordert · offen » reste dans les Anträge du Mitarbeiter après son
dépôt ; aucune cloche n'est retirée ; le LN-Buch lit le statut du magasin seul. Aucune lecture de plus.

## AN
- **Mitarbeiter, Anträge** : la carte « Leistungsnachweis angefordert · offen » disparaît dès qu'un Nachweis de la même
  Baustellenbox (pièce ou saisie digitale, non refusé) porte une date postérieure à la demande ou à sa dernière relance.
  Un dépôt refusé ou une relance voulue la font revenir. Rien n'est écrit dans `state:lnanfragen` par le Mitarbeiter.
- **Cloche du Mitarbeiter** : après son dépôt, sa copie de « Leistungsnachweis angefordert … bitte den Leistungsnachweis
  hochladen. » de cette box tombe (tâche de fond).
- **Cloches à la clôture** (`lnAnfrageRepository.erledigen`, côté Disposition) : la cloche de chaque destinataire tombe (tâche de fond).
- **Dokumentation › LN-Buch** : la demande servie n'est plus comptée dans « Anforderungen offen » ni listée « Anforderung ohne
  Antwort » ; sa ligne dit « eingereicht ».

## Ce qui ne change pas
Le statut au magasin (`state:lnanfragen` garde « offen » jusqu'à une clôture côté Disposition) ; le bouton « Erneut erinnern » du
LN-Management (lot séparé) ; les droits (`ln_anforderung`) ; le Verlauf.

## Preuve
`src/__tests__/nuit-1121/lnw-anfrage-schliesst-am-ma-upload.test.js` (AN, hors ligne, témoin AUS),
`src/__tests__/nuit-1121/lnw-lnbuch-anfrage-beantwortet.test.js` (AN, témoin AUS),
`src/__tests__/nuit-1121/lnw-anfrage-ma-liest-eigenes-pglite.test.js` (le Mitarbeiter lit son dépôt par la porte de la prod).

## Retour arrière
Retirer la valeur.
