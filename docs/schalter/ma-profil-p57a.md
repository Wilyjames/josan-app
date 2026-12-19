# Interrupteur `ma:profil_p57a` (T44.9, portage MQ_PROFIL — P57 A)

Depuis `MQ_PROFIL=true` (`src/legacy/App.jsx:654`), l'écran du profil MA est `ProfilMaquette.jsx` ; `MaProfil` n'est plus monté. Neuf lignes écrites le 30.10 pour `MaProfil` sont donc restées dans une zone morte : personne ne les voit. Cette clé allume leur portage dans l'écran vivant.

- Où : `app_config.read_from["ma:profil_p57a"]`. `"an"` = allumé ; absente ou toute autre valeur : AUS.
- Client seul. Aucune migration, aucun droit, aucune écriture de plus.
- Porte unique : `p57aAn()` (`src/ma/profilHilfen.js`), lue dans un `try`. Si le lecteur de la carte jette, on reste AUS — le profil ne tombe pas à cause d'une clé.

## AUS (défaut, livré ainsi)
`ProfilMaquette` se comporte exactement comme aujourd'hui, au mot près : `getFile` nu et la phrase unique « Datei nicht gefunden », un seul `catch` autour de la photo, `error.message` brut pour le mot de passe, le gabarit allemand non traduit, et aucun bouton « Änderung melden ». Le sonstiger Antrag s'ouvre blanc même si le relais a été rempli.

## AN — les six corrections
1. **Ouvrir une pièce** (`maAnsehen`) passe par `dateiLaden` : hors ligne, absent et refusé ne se confondent plus — trois phrases au lieu d'une.
2. **Photo** (`upFoto`) : `compressImage` et `sSet` ont chacun leur phrase. Un refus d'écriture ne s'affiche plus comme « photo illisible ».
3. **Bulletin** (`down`) passe par `dateiLaden(…, { merken: true })` : les trois phrases, et le dernier bulletin ouvert reste en mémoire — lié au COMPTE, donc un changement de compte dans le même onglet ne rend jamais la pièce de l'autre.
4. **Mot de passe** : `passwortFehlerText(error)` — jamais le texte anglais brut du serveur d'authentification.
5. **« noch N Tage »** passe par `ttSatz` : la phrase entière se traduit, pas seulement ses morceaux.
6. **« Änderung melden »** : un bouton dans MEINE DATEN remplit le relais `antragVorlageSetzen(AENDERUNG_VORLAGE)` et ouvre le sonstiger Antrag DÉJÀ rempli de son sujet. Le bouton ne s'affiche ni en lecture seule, ni en « voir comme ». `antragVorlageSetzen` n'avait AUCUN appelant hors bancs au code 43 : le pré-remplissage n'avait jamais marché.

## Allumage
`read_from["ma:profil_p57a"] = "an"` — staging d'abord. Rien d'autre, aucun ordre à respecter.

## Retour arrière
Immédiat : retirer la clé de `read_from`.

## Bancs
- `src/__tests__/k3/k3-ma-dokumente.test.js` — les gestes purs (déjà là) PLUS les clauses qui jugent le FICHIER CIBLE et la clause « vivant » (la cible est bien l'écran monté, et n'est pas elle-même sous `!MQ_PROFIL`).
- `src/__tests__/t44-mq-profil/p57a-c2-vorlage.test.jsx` — ⑥ mesuré à l'ouverture du formulaire, dans les deux positions.

Les clauses d'origine qui lisent `App.jsx` ne sont NI retirées NI désarmées : elles restent le contrôle d'assemblage de la zone morte, à re-pointer au lot de retrait (décision M6).

**Profil** : Sichtbar für: nur Mitarbeiter — in der Mitarbeiter-App; Büro-Profile sehen es nur in der geliehenen Ansicht „als Mitarbeiter“ (Nur-Ansicht). Beleg: `src/legacy/App.jsx:3292` (`screen==="ma"`), `src/legacy/App.jsx:3275` (`viewAsMa`), `src/legacy/App.jsx:20066` (`MaC2Antrag`).
