# Interrupteur `zeit:schicht_fahrt_nachtrag` (T41 · P1 P19 = P3 P46)

Lu par `read_from["zeit:schicht_fahrt_nachtrag"]` (`src/modules/zeitbefund/schichtFahrtNachtrag.js`). **AUS par défaut** : tout reste comme aujourd'hui.

AN :
- **①** `adapter.js` : un état de trajet (`unterwegs`, `vorort`, `feierabend`, ou tout mot hors `PRAESENZ_STATUS`) n'est plus pris pour une présence ; il est rangé sous `zb.fahrt` et le miroir le repose tel quel. La clôture du mois réclame à nouveau la présence.
- **②** `repository.js` `abrechnungNachtragen` : le même Nachtrag rejoué à l'identique (double clic, rejeu de file) ne pose ni second décompte ni cloches ; il rend la pièce d'origine (`unveraendert: true`).

Écran : Durchführung › Zeiterfassung (présence « noch offen » pour un homme en route ; clôture du mois) ; Nachtrag sur mois clos.
