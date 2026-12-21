# kraftstoff:beleg_verlust_warnung_1121

- **Clé** : `app_config.read_from["kraftstoff:beleg_verlust_warnung_1121"]` — allumée : `"an"` (`schalterAn(K) === true`, lu dans un try/catch). Absente, `""`, `"aus"`, `"ein"`, `true`, `"AN"` : AUS.
- **Lecteur** : `src/modules/maB3/TankNachtraeglich.jsx` (`belegVerlustWarnungAn`, composant `BelegVerlustWarnung`), dans `TankMaAktionen`.
- **État à la livraison** : AUS (clé neuve, nuit du 21.11.2026, lot `m8/nuit-beleg-verlust-warnung-1121`, n°190). Aucune migration.
- **Suppose** : `kraftstoff:ma_nachtraeglich` = `"ein"` (sans elle la rangée « Beleg verloren » n'est pas montée).
- **Décision** : propriétaire ; texte figé par M3 (bus `inbox/M6/20261121T062556Z-M3-M6-rh4a.md`, point 2).

## AUS (défaut)
L'écran d'aujourd'hui : « Beleg verloren » ouvre tout de suite la boîte « Beleg verloren? » (« Was ist passiert? (Pflicht) »).

## AN
Le tap sur « Beleg verloren » ouvre d'abord un avertissement (`role="alertdialog"`), le même pour une demande ouverte ou close :
- titre « Achtung: Abzug vom Lohn » ;
- texte « Wenn du den Beleg als verloren meldest, wird der Betrag von deinem Lohn abgezogen. Das ist die Regel. » ;
- case obligatoire « Ich habe verstanden, dass der Betrag von meinem Lohn abgezogen wird. » (libellé de 44 px de haut), vidée à chaque ouverture ;
- « Beleg als verloren melden », actif seulement case cochée → la boîte d'hier, puis `belegVerlustMelden` comme avant ;
- « Abbrechen » ferme l'avertissement : rien n'est demandé, rien n'est déclaré.

## Ce qui ne change pas
Aucun montant dans le texte. Aucune écriture lohn nouvelle : le Lohnabzug existant reste le seul chemin. La déclaration, son serveur et la décision du Kraftstoff-Manager.

## Preuve
`src/__tests__/m8-nuit-1121/beleg-verlust-warnung.test.jsx` (AN mot pour mot, case, Abbrechen, 44 px, témoin des cartes, témoin AUS).

## Retour arrière
Retirer la valeur.

**Profil** : Sichtbar für: nur Mitarbeiter — in der Mitarbeiter-App; Büro-Profile sehen es nur in der geliehenen Ansicht „als Mitarbeiter“ (Nur-Ansicht). Beleg: `src/legacy/App.jsx:3292` (`screen==="ma"`), `src/legacy/App.jsx:3275` (`viewAsMa`), `src/legacy/App.jsx:20012` (`MaAntraege`).
