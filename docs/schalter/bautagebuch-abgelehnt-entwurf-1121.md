# bautagebuch:abgelehnt_entwurf_1121

- **Clé** : `app_config.read_from["bautagebuch:abgelehnt_entwurf_1121"]` — allumée : `"an"` (`schalterAn`). Absente ou autre valeur : AUS.
- **Lecteur** : `src/modules/bautagebuch/abgelehntEntwurf.js` (`abgelehnterEntwurf`), appelé par `components/BautagebuchEintrag.jsx`.
- **État à la livraison** : AUS (clé neuve, nuit du 21.11.2026, lot `m8/nuit-bautagebuch-entwurf-1121`). Aucune migration.
- **Suppose** : `doku:bautagebuch` = `"an"` (sans elle la feuille n'existe pas).
- **Défaut corrigé** : le Sakra écrit sa journée sans réseau ; au rejeu le serveur la refuse. Le magasin local garde l'entrée
  entière, mais la feuille rouverte montrait « Vom Server abgelehnt: … » au-dessus d'un formulaire VIDE, et « Verstanden »
  effaçait le seul exemplaire de son texte.

## AUS (défaut)
Aujourd'hui, octet pour octet : le motif du refus, un formulaire vide (ou l'entrée déjà au serveur).

## AN
- La feuille rouverte reprend le texte refusé (Wetter, Temperatur, Leistung, Behinderungen, Mängel, Fotos, Personal), sous le motif.
- Si une entrée existe déjà au serveur pour ce jour, son identité est gardée (pas de seconde entrée) mais elle n'écrase pas le
  texte refusé.
- Le renvoi réussi, ou remis en file sans réseau, solde le refus (le bandeau « abgelehnt » ne revient pas).

## Ce qui ne change pas
Le serveur rejuge tout (`bautagebuch_schreiben`) ; le rejeu ; « Verstanden » ; le magasin par compte ; aucun texte d'écran neuf.

## Preuve
`src/__tests__/nuit-1121/lnw-bautagebuch-abgelehnter-entwurf.test.jsx` (AN, témoin AUS, règle pure).

## Retour arrière
Retirer la valeur.

**Profil** : nur Mitarbeiter — in der Mitarbeiter-App; Büro-Profile sehen es nur in der geliehenen Ansicht „als Mitarbeiter“ (Nur-Ansicht). Beleg: `src/legacy/App.jsx:3292` (`screen==="ma"`), `src/legacy/App.jsx:3275` (`viewAsMa`), `src/legacy/App.jsx:19961` (`LageMitarbeiter`).
