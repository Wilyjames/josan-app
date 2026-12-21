# Interrupteur `ma:profil_pw_hinweis_1119` (T44.9, écran vivant du profil MA)

Vu au rendu local de l'écran VIVANT (`ProfilMaquette.jsx`, carte « PASSWORT ÄNDERN », 390 et 1280 px, code e27d61b295) : l'aide sous le bouton dit « Mindestens 6 Zeichen », alors que le même écran refuse tout mot de passe de moins de 10 caractères (`savePassword` : « Passwort: mindestens 10 Zeichen »), comme `AuthGate.jsx` et `rechte/neuesPasswort.js` (`MINDESTLAENGE = 10`). Le texte venait de l'écran mort (`App.jsx`, `MaProfil`), jamais monté depuis `MQ_PROFIL=true`.

- Où : `app_config.read_from["ma:profil_pw_hinweis_1119"]`. `"an"` = allumé ; absente ou toute autre valeur : AUS.
- Client seul. Aucune migration, aucun droit, aucune écriture.
- Porte unique : `pwHinweisAn()` (`src/ma/profilHilfen.js`), lue dans un `try` : si le lecteur de la carte jette, on reste AUS.

## AUS (défaut, livré ainsi)
L'aide d'aujourd'hui, au mot près : « Mindestens 6 Zeichen. Ändert dein Login-Passwort. »

## AN
« Mindestens 10 Zeichen. Ändert dein Login-Passwort. » — le plancher que l'écran applique déjà. Le refus lui-même ne change pas.

## Banc
`src/__tests__/t44-mq-profil/pw-hinweis-10.test.js` (rouge sur e27d61b295, vert ici).
Le code mort (`App.jsx:21863`) n'est pas touché : il part avec le lot de retrait des zones mortes.

**Profil** : nur Mitarbeiter — in der Mitarbeiter-App; Büro-Profile sehen es nur in der geliehenen Ansicht „als Mitarbeiter“ (Nur-Ansicht). Beleg: `src/legacy/App.jsx:3292` (`screen==="ma"`), `src/legacy/App.jsx:3275` (`viewAsMa`), `src/legacy/App.jsx:20045` (`ProfilMaquette`).
