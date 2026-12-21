# kasten:sonstiges_auch_mit_typ

- **Clé** : `kasten:sonstiges_auch_mit_typ` (carte `app_config.read_from`) — allumée : `"an"` (`schalterAn`). Absente ou autre valeur : éteinte.
- **Lecteur** : `src/modules/einsatzsteuerung/components/KastenAuftrag.jsx` → `kundeWahlVon` (`src/modules/einsatzsteuerung/kastenAuftrag.js`).
- **État à la livraison** : AUS (clé neuve, 17.11.2026, M6.DIAG, vu à la R9 du staging).

## Constat
Schicht-Details › Auftrag und Nachweis : quand le Kunde du plan porte déjà un type (« DB InfraGO AG », « FWD … »,
« FSG … »), le bouton « Sonstiges » ne s'ouvrait pas. Le choix suivait le type du nom d'abord, et le clic était
ignoré : impossible de saisir un autre client.

## Ce qu'elle change
- **Éteinte** : comme avant.
- **Allumée** : le clic « Sonstiges » l'emporte. Le champ « Name des Kunden » s'ouvre vide ; rien n'est écrit avant la
  saisie validée (`onCommit`, règle S124-1). Un clic sur InfraGO / FWD / FSG referme « Sonstiges », comme avant.

## Preuve
`src/__tests__/sonstiges-kunde-1117/sonstiges-auch-mit-typ.test.js`.

## Retour arrière
Retirer la clé de `read_from` : effet à la relecture de la carte (5 minutes).

**Profil** : Sichtbar für: jedes Profil mit der Ansicht „plan“ (Standard: alle Büro-Profile; die Rechte-Matrix kann sie öffnen oder schließen); Mitarbeiter sehen nichts. Beleg: `src/legacy/App.jsx:5724` (`view==="plan"`), `src/lib/roles.js:198` (`DISPO_ALLOW`).
