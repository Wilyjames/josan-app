# R9 · HF16 `ln:pflicht_liste_typ` — données à fabriquer (M6.DIAG, 17.11 16:32Z)

Code de référence : 4ed30914fe. Rien n'est écrit en SQL : tout passe par les gestes de l'app.

## Pourquoi la R9 de 15:30Z n'a rien vu
Le manque « LNW-Typ des Kunden bestätigen » naît **seulement** quand le Kunde du plan n'est pas réglé
(`lnwPlanEingaben.js` `kundeFuerPlan`, `kunden.js` `kundeEntscheidung`) :
- le Kunde n'a pas de fiche avec un LNW-Typ dans les Kundenstammdaten, **et**
- son nom ne contient ni « InfraGO », ni « FWD », ni « FSG », ni « Fahrwegdienste » (sinon le nom décide).
Le LN né au geste HF18 avait un Kunde réglé : donc pas ce manque.

## Pré-conditions au staging (relire avant)
- `ln:pflicht_liste` = an ; `ln:pflicht_liste_typ` = an (HF16).
- `ln:auf_kommando` = an, `ln:vorbereitet_nur_auf_wunsch` = an, `ln:bestellung_gebiert` = an (le chemin HF18, déjà prouvé OK).

## Donnée inventée
- Kunde : **« R9 Testkunde Nord »** (n'existe pas dans les Kundenstammdaten ; le nom ne déduit aucun gabarit).
- Un Kasten de test avec 1–2 jours au plan cette semaine, Kunde = « R9 Testkunde Nord ».

## Geste
1. Wochenplan : sur le Kasten de test, mettre Kunde = « R9 Testkunde Nord » ; cocher « LN vorbereitet (App) ».
2. Attendre le passage du plan (comme HF18).
3. **Relire (SQL lecture)** : une pièce LN en « zu ergänzen », non archivée, avec une Pflicht `feld = lnwTyp` ;
   `felder.auftraggeber.wert` = « R9 Testkunde Nord » ; gabarit FWD (le défaut).
4. LN › Vorbereitung & Versand › LNW-Vorbereitung › « Pflichtangaben nachtragen » : le filtre
   **« LNW-Typ des Kunden »** apparaît ; « R9 Testkunde Nord » est dans la liste des Kunden à confirmer.
5. Confirmer un modèle (FWD, FSG ou InfraGO — « manuell » et « andere » sont refusés par la porte).
6. **Relire** : Kundenstammdaten = une fiche « R9 Testkunde Nord » avec ce `lnwTyp` ; au passage suivant du plan,
   le LN suit (le manque lnwTyp disparaît, nouvelle version si le contenu change) et quitte la liste.

## Retour
- Retirer `ln:pflicht_liste_typ`. Supprimer la fiche « R9 Testkunde Nord » à l'écran des Kunden ; décocher
  « LN vorbereitet (App) » sur le Kasten de test, puis archiver le LN de test (geste « Archivieren »).
