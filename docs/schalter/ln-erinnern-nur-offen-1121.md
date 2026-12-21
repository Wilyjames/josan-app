# ln:erinnern_nur_offen_1121

- **Clé** : `app_config.read_from["ln:erinnern_nur_offen_1121"]` — allumée : `"an"` (`schalterAn`). Absente ou autre valeur : AUS.
- **Lecteur** : `src/modules/ln/anfrageErinnern.js` (`lnErinnernNurOffenAn`).
- **État à la livraison** : AUS (clé neuve, nuit du 21.11.2026, lot `m8/nuit-lnw-erinnern-1121`, empilé sur le lot `lnw-anfrage`). Aucune migration.
- **Indépendante** de `ln:anfrage_ma_erfuellt_1121` pour la décision (elle lit la même règle pure `lnAnfrageErfuellt`) ; le retrait
  de la cloche de la demande soldée, lui, suit la clé de `anfrageGlocke.js` (`ln:anfrage_ma_erfuellt_1121`). Ordre conseillé : celle-là d'abord.
- **Défaut corrigé** : la demande servie par le dépôt du Mitarbeiter reste « offen » au magasin (il ne peut pas l'écrire). Sur cette
  box le LN-Management disait « Erneut erinnern », et le toucher envoyait « Leistungsnachweis — Erinnerung » (kritisch, Mahnung)
  à un homme qui avait livré.

## AUS (défaut)
Aujourd'hui, octet pour octet : le bouton et la porte lisent le statut du magasin seul ; aucune lecture de plus.

## AN
- **LN-Management** : sur une box dont la demande est servie, le bouton redit « 📨 LN anfordern ».
- **Porte `anfordern`** : la demande servie de cette box est soldée (« erledigt », motif « eingereicht ») dans la même écriture, puis
  une demande NEUVE s'ouvre : cloche « Leistungsnachweis angefordert », wichtig, Mahnung 0.
- Sans dépôt, ou après un dépôt refusé : rien ne change, la relance reste une relance.
- `state:ln` illisible (hors ligne) : comme AUS.

## Ce qui ne change pas
Les droits (`ln_anforderung`), la garde des deux clics, le texte des cloches, le Verlauf (« ln_angefordert » pour la demande neuve).

## Preuve
`src/__tests__/nuit-1121/lnw-erinnern-nur-offen.test.js` (AN, dépôt refusé, témoin AUS, hors ligne, libellé).

## Retour arrière
Retirer la valeur.
