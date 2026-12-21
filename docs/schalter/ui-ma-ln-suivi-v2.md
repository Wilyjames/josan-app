# ui:ma_ln_suivi_v2

- **Clé** : `app_config.read_from["ui:ma_ln_suivi_v2"]` — allumée : `"an"` (`schalterAn`). Absente ou autre valeur : AUS.
- **Lecteur** : `src/modules/ln/sakraLnSuivi.js` (`lnSuiviV2An`) ; écran `src/modules/ln/components/SakraLnSuivi.jsx`,
  monté par `SakraLnBereich.jsx` (app Mitarbeiter, Team › Anträge › Leistungsnachweise).
- **État à la livraison** : AUS (clé neuve, 17.11.2026, HF21). Aucune migration.
- **Pur affichage** : mêmes données (`useSakraLn`), mêmes gestes (déposer, corriger, redéposer, retirer, ouvrir le PDF,
  régler le Zeitraum), mêmes droits, même lecture seule en « Ansicht ». Aucune écriture neuve.
- **Demande** : propriétaire, 17.11 13:40Z, quatre captures au téléphone.

## AUS (défaut)
L'écran d'hier, mot pour mot.

## AN
- En tête, quatre nombres : **Zu erledigen · In Prüfung · Akzeptiert · Nicht möglich** (chacun mène à sa rubrique).
- La règle (Periodizität, un Nachweis pour plusieurs Schichten) et le texte d'aide : derrière « ⓘ Regeln ».
- **Zu erledigen** d'abord : les refusés en tête, puis les demandés, chacun avec sa Baustelle, « Fr 06.11. · 22:00 – 05:00 ·
  150 SA · Kunde », le motif du refus, la période **von → bis sur une seule ligne**, et le bouton de dépôt en pleine largeur.
- **In Prüfung** : les pièces déposées (PDF ouvrables, « neu hochladen », « entfernen »).
- **Akzeptiert** : une liste compacte, une ligne par pièce, le PDF ouvrable.
- **Nicht möglich** : replié ; une ligne par Schicht, « Di 06.10. · ab 08:00 — Baustelle », et son motif.
- **Sakra-Kanal** : replié en bas de page (le même fil, les mêmes droits). Il vit aussi dans l'onglet Team › Chats,
  ligne « Sakra-Kanal », pour qui est Sakra au plan — c'était déjà le cas avant ce lot.

## Ce qui ne change pas
Le toast d'ouverture (« … abgelehnt — bitte korrigieren »), la garde S88 pendant un dépôt, le PDF seul (ou la photo
convertie sous `ln:foto_pdf`), la question « LÖSCHEN » avant de retirer une pièce.

## Preuve
`src/__tests__/hf21/ma-ln-suivi-v2.test.jsx` ; contrôle Chromium à 320, 390 et 1440 px.

## Retour arrière
Retirer la valeur.

**Profil** : nur Mitarbeiter — in der Mitarbeiter-App; Büro-Profile sehen es nur in der geliehenen Ansicht „als Mitarbeiter“ (Nur-Ansicht). Beleg: `src/legacy/App.jsx:3292` (`screen==="ma"`), `src/legacy/App.jsx:3275` (`viewAsMa`), `src/legacy/App.jsx:20012` (`MaAntraege`).
