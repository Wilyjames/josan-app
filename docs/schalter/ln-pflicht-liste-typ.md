# ln:pflicht_liste_typ

- **Clé** : `app_config.read_from["ln:pflicht_liste_typ"]` — allumée : `"an"` (`schalterAn`). Absente ou autre valeur : AUS.
- **Dépend de** : `ln:pflicht_liste` = `"an"` (l'écran « Pflichtangaben nachtragen », HF15). Seule, elle ne fait rien.
- **Lecteur** : `src/modules/ln/pflichtListe.js` (`pflichtTypAn`, `kundenTypSetzen`) ; geste dans
  `src/modules/ln/components/PflichtListe.jsx` ; porte au montage dans `LnManagementView.jsx`.
- **État à la livraison** : AUS (clé neuve, 17.11.2026, HF16). Aucune migration.
- **Écriture** : OUI — une fiche de `stammdaten.kundenStammdaten`, par `setStammdaten` (la sauvegarde ordinaire des
  Stammdaten). Aucun document n'est écrit par ce geste.

## AUS (défaut)
L'écran de HF15 : les Kunden sans LNW-Typ sont nommés, avec le renvoi « Kundenstammdaten öffnen ».

## AN
Pour qui a le droit des Betriebsregeln (`darfBetriebsregeln` : le même droit que l'écran des Kunden), chaque Kunde
dont le LNW-Typ manque porte les trois modèles (FWD, FSG, InfraGO). Un clic choisit ; une seconde ligne demande
« … bestätigen? Gilt für alle Leistungsnachweise dieses Kunden. » ; « Bestätigen » écrit la fiche par
`kundeSetzen` (la porte de l'écran des Kunden : les autres champs de la fiche et les autres fiches restent).
Un refus de la porte est affiché, rien n'est écrit. Sans le droit : l'écran de HF15.
Le Kunde confirmé reste dans la liste, marqué « ✓ … bestätigt, die Dokumente folgen », jusqu'à ce que ses LN
soient rederivés par le passage suivant du plan (`planFolger`), qui lit `kundeEntscheidung`.

## Portée de l'écriture (pour le R9)
Une fiche Kunde. Effet indirect voulu : tous les LN de ce Kunde encore en « zu ergänzen » pour ce motif sont
rederivés avec le modèle choisi. « manuell » et « andere » sont refusés (ils ne règlent rien au LN).
À vérifier en staging : confirmer un Kunde, laisser passer le plan, voir ses LN quitter la liste ; un second
poste ouvert sur les Kundenstammdaten voit la fiche.

## Preuve
`src/__tests__/hf16/hf16-pflicht-liste-typ.test.jsx`.

## Retour arrière
Retirer la valeur : le geste disparaît ; les fiches déjà confirmées restent (elles sont des Kundenstammdaten ordinaires).
