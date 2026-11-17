# ln:pflicht_liste

- **Clé** : `app_config.read_from["ln:pflicht_liste"]` — allumée : `"an"` (`schalterAn`). Absente ou autre valeur : AUS.
- **Lecteur** : `src/modules/ln/pflichtListe.js` (`pflichtListeAn`) ; écran `src/modules/ln/components/PflichtListe.jsx`,
  monté dans `LnManagementView.jsx` (onglet « LNW-Vorbereitung », au-dessus de la préparation).
- **État à la livraison** : AUS (clé neuve, 17.11.2026, HF15 — décision M6, à la place de « Nummern nachtragen »).
- **Lecture seule** : l'écran n'écrit rien. Aucune migration.

## Constat (prod, lecture seule, 17.11.2026)

87 Leistungsnachweise (60 Kästen) et 195 Baustellen-Checklisten (85 Kästen) restent en « zu ergänzen ». Ce qui les y
tient, ce sont des Pflichtangaben ouvertes — LNW-Typ des Kunden (31 LN), Sakra, Auftraggeber, Ausfallschicht,
Funktionscode ; AKTE (195 Checklisten), Eigentum der Maßnahme (126), Fremdfirma, A-Nummer. Les numéros
(Leistungsnachweis-Nr., Projekt-Nr., interne Nr., SAP/IH) sont des rappels (`pflicht = false`) : ils ne bloquent
rien. Chaque pièce dit son manque dans sa propre fiche ; personne ne voyait l'ensemble, ni où le fermer.

## AUS (défaut)
L'écran n'existe pas.

## AN
Au LN-Management, onglet « LNW-Vorbereitung », une section « PFLICHTANGABEN NACHTRAGEN (n) » :
- les têtes de chaîne en « zu ergänzen » qui portent au moins une Pflicht ouverte (non quittancée), groupées par
  Kasten, le plus chargé d'abord ;
- pour chaque pièce : sa Vorlage, son Zeitraum, « Dokument öffnen », et chaque Pflicht ouverte avec le geste qui la
  ferme : LNW-Typ → Kundenstammdaten ; Sakra, Auftraggeber, A-Nummer → Wochenplan ; AKTE, Eigentum der Maßnahme,
  Ausfallschicht, Funktionscode → dans le document ;
- les rappels (numéros) à part, sous « Hinweise (halten nichts auf) » ;
- des filtres par nature, avec leur compte ; et la liste des Kunden dont le LNW-Typ reste à confirmer (un Typ
  confirmé vaut pour tous les LN du Kunde au passage suivant du plan).

## Ce qui n'est PAS dans ce lot
La saisie en ligne du LNW-Typ par Kunde (une écriture qui touche plusieurs LN) : sous-clé séparée, lot suivant.
Les LN « Entwurf » prêts et les LN nés avant le 12.11 ne sont ni listés ni touchés.

## Preuve
`src/__tests__/hf15/hf15-pflicht-liste.test.js` (la logique) et `hf15-pflicht-liste-schirm.test.jsx` (l'écran).

## Retour arrière
Retirer la valeur.
