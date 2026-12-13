# fix:netz_lesen_ohne_stamm_1213

**Clé** : `read_from["fix:netz_lesen_ohne_stamm_1213"] = "an"` (AUS par défaut).

**Pourquoi** : en prod, `client_fehler_zaehler` compte `rpc:tagesbericht_stamm_lesen` · 42501 chaque jour du 07.12 au 11.12
(3 à 9 par jour). « Cockpit · Mein Teil des Netzes » (`NetzCockpitLesen`) et « Mein Teil des Netzes » (`NetzQvLesen`) se
montent hors Leitung et demandaient le Stamm, réservé à la Leitung : le refus est certain, et l'écran montrait déjà les
noms lisibles des ids quand le Stamm manque.

**AN** : ces deux vues ne demandent plus le Stamm (`src/modules/tagesbericht/netzLesenStamm.js`) ; aucune erreur comptée.
Écart : un compte multi-profils dont un profil est Leitung, regardant sous un profil hors Leitung, voit les noms lisibles
des ids au lieu des noms du Stamm.

**AUS** : l'appel d'hier, à l'octet.

**Banc** : `src/modules/tagesbericht/__tests__/netz-lesen-ohne-stamm-1213.test.jsx`.

**Retour** : `read_from` sans la clé (ou ≠ "an") ; relu dans les 5 minutes.
