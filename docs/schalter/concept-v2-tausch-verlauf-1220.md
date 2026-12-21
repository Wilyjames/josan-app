# concept:v2_tausch_verlauf_1220 — V2 · Der Tausch in vier Ständen (concept §4.1 l.250, « Planning » ; compte 3, 20.12.2026)

**Clé** : `read_from["concept:v2_tausch_verlauf_1220"] = "an"` — **livrée AUS** (absente). Lue par `src/modules/v2/ansicht/tausch/tauschVerlaufEcht.js` (`tauschVerlaufAn`, lecteur strict `schalterAn(…) === true`).
Agit seulement avec `concept:v2_tausch_echt_1219` ET `concept:v2_echte_daten_1217` AN.

**Retour** (ce que voit le bureau) : pour chaque échange accepté, le jour et les quatre états — Zustimmung · Im Plan · Bestätigung an die Mitarbeiter · Ergebnis.

**Profil** : nur Einsatzleiter, Teamleiter und Chefin (`DETAIL.personal`), im Planungspanel der Einsatzsteuerung. Mitarbeiter und alle anderen Profile sehen nichts, es wird nichts gelesen. Nie ein Name, nie ein Grund, nie eine Baustelle, nie ein Betrag.

## Pourquoi

Le concept (§4.1, ligne « Planning », l.250) demande de distinguer accord, inscription effective au plan, confirmation au salarié et résultat. Le moteur
`ausfuehrung/tauschVerlauf.js` et la vue `ansicht/tausch/TauschEcht.jsx` existaient sans hôte (0 importeur). Cette clé les relie à un écran de l'app.

## Ce que fait la clé AN

- Par échange accepté (demandes `state:sonstige_antraege` déjà déposées dans appStand par `concept:v2_echte_daten_1217`) :
  - **Zustimmung** : toujours « erreicht » (statut `genehmigt` ou `umgesetzt`) ;
  - **Im Plan** : « erreicht » si statut `umgesetzt`, sinon « offen » ;
  - **Bestätigung an die Mitarbeiter** et **Ergebnis** : l'app ne dépose aucune trace de la confirmation envoyée ni du résultat réel. Plan inscrit → « nicht gelesen » ; plan pas encore inscrit → « offen » (le moteur n'atteint jamais une confirmation avant l'inscription).
- appStand sans `antraege` → « Tausch: nicht gelesen », jamais 0.
- Aucune étape inventée : jamais un « bestätigt » ou « geleistet » sans source lue.

## Standardwerte

Aucune valeur à régler. Un interrupteur (la clé + `concept:v2_tausch_echt_1219` + `concept:v2_echte_daten_1217`), la liste de profils `DETAIL.personal`. Dates TT.MM.JJJJ ; aucune heure.

**Empfehlung: an** — en même temps que `concept:v2_tausch_echt_1219` et `concept:v2_echte_daten_1217` (lecture seule, rien n'est écrit, aucune migration).

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Ni paie, ni Projekte, ni motif d'absence ; `antraege/logic.js` (graphe de paie) est cité, jamais importé.

## À allumer avec

`concept:v2_echte_daten_1217` et `concept:v2_tausch_echt_1219` (sans l'une des deux, la clé ne montre rien et ne lit rien).

## Rückweg

Remettre la clé à « aus » (ou la retirer) : `tauschVerlaufDazu()` rend `null`, rien n'est lu, rien n'est rendu — le Planungspanel est identique à l'octet.
Retrait complet : retirer l'import et l'appel `tauschVerlaufDazu()` de `PlanungsPanel.jsx`, supprimer `ansicht/tausch/tauschVerlaufEcht.js`, `TauschVerlauf.jsx`, la ligne de `pilot/plan.js`, cette fiche et le banc.

## Fichiers

- `src/modules/v2/ansicht/tausch/tauschVerlaufEcht.js` (lecteur, quatre états) · `TauschVerlauf.jsx` (écran, `tauschVerlaufDazu`)
- Hôte : `src/modules/einsatzsteuerung/components/PlanungsPanel.jsx` (1 import, 1 appel)
- Inchangés : `ausfuehrung/tauschVerlauf.js`, `ausfuehrung/wirkung.js`, `ansicht/tausch/tauschEcht.js`, `TauschEcht.jsx`
- `src/modules/v2/pilot/plan.js` (1 ligne)

## Bancs

`src/__tests__/c3-tausch-verlauf-1220/tausch-verlauf-1220.test.jsx` (UTC et Berlin) : clé AUS / absente / illisible = `null` (toBe) et rendu du panneau identique ; quatre états ; « nicht gelesen » ; MA : rien lu ; 0 paie dans le graphe d'import.
