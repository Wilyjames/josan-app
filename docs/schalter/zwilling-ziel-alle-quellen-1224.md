# zwilling:ziel_alle_quellen_1224 — « Ziel umgekehrt » et « Strategie » lisent les 15 sources du moteur (JUMEAU-3, 24.12.2026)

**Clé** : `read_from["zwilling:ziel_alle_quellen_1224"] = "an"` — **livrée AUS** (absente). Client seulement ; aucune migration, aucune écriture.
Module : `src/modules/v2/ansicht/inverse/alleQuellen1224.js`.

**Retour / Rückweg** : « aus » ou absente → les deux cartes d'hier, à l'octet (rien n'est lu ni calculé de plus).

## Le défaut

Onglet « Vergleich » des anciens réglages du Zwilling : les cartes « Ziel umgekehrt » (les variantes) et « Strategie » (30 et 90 Tage) partaient de `realZustand`, qui écrivait en dur « Fahrzeuge, Unterkunft, Material : nicht gelesen » et ne recevait pas les Mitarbeiter-Dokumente. L'écran disait donc toujours « nicht gelesen: Fahrzeuge, Material, Mitarbeiter-Dokumente, Unterkunft », même quand l'app avait tout chargé ; sous chaque option de la Strategie, aussi « Abwesenheiten, Qualifikationen, Schulungen ». Aucune variante ne pouvait devenir « bereit ».

## Ce qui change, clé allumée

- La lecture du moteur (`anschlussLesen`, les 15 sources) et son calcul (`gesamtPruefen`) tournent sur l'horizon de la carte, une fois par état de l'app.
- L'état de chaque source est le vrai : lue ou non. « nicht gelesen » ne reste que si la source n'est vraiment pas chargée ; sinon « Alle Quellen gelesen ».
- Les Mitarbeiter-Dokumente, absences, qualifications et formations vont au juge sans paie (`RICHTER_OHNE_LOHN`), aussi pour la ligne sous chaque option.
- Une ligne dit, pour les Schichten de l'horizon telles que planifiées : « Fahrzeug: 27 bereit · Unterkunft: 0 bereit, 17 zu bestätigen · Material: 3 bereit, 3 nicht möglich (72 Std.) ».
- Une variante n'est « bereit » que si véhicule, lit et matériel de ses Schichten le sont ; sinon « zu bestätigen ». Ses heures ne changent pas.
- Sous une option : si une Schicht gagnée attend un véhicule, un lit ou du matériel, la ligne le dit (« Material: nicht möglich »), et l'option n'est pas « Belegt ».
- « Langzeitmiete » : les véhicules sont lus ; l'option n'est pas encore calculée, l'écran le dit (« noch nicht gerechnet »). « Umorganisation » : les Standorte ne sont pas une source de l'app, inchangé.

## Ce qui ne change pas

La recherche des variantes replace des personnes ; les véhicules, lits et articles restent ceux du plan. Rien n'est écrit. Aucun nom, aucun montant de paie.

## Essais

`src/modules/v2/ansicht/inverse/__tests__/alle-quellen-1224.test.js` (5) ; les bancs des deux cartes (clé éteinte = hier à l'octet) : `entlastung-belegt-1219.test.jsx`, compléments nommés.
