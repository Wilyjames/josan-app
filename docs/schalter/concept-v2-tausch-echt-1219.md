# concept:v2_tausch_echt_1219 — V2 · Tausch-Anträge aus den echten Daten (R57, concept §18.4 ; compte 2, I161d)

**Clé** : `read_from["concept:v2_tausch_echt_1219"] = "an"` — livrée **AUS**. Agit seulement avec `concept:v2_echte_daten_1217` AN.
Lue par le client seulement (`src/modules/v2/ausfuehrung/lesen/tauschEcht.js`, `tauschEchtAn`).

**Profil** : nur Einsatzleiter, Teamleiter und Chefin (`DETAIL.personal`) — Mitarbeiter und alle anderen Profile sehen nichts, es wird nichts gelesen. Angezeigt werden nur der Tag der Schicht und der Stand, nie ein Name, nie ein Grund, nie eine Baustelle.

**Empfehlung: an** — en même temps que `concept:v2_echte_daten_1217` : sans elle, R57 (« échange accepté, encore absent du plan ») n'a
que la copie ; avec elle, `wirkung.js tauschStand` tourne sur les vraies demandes.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Lecture seule : aucun échange accepté, inscrit ni refusé ; la paie n'est ni lue ni
importée (banc : graphe d'import parcouru, aucun fichier de paie atteint ; `antraege/logic.js`, dont le graphe tire la paie, est cité,
jamais importé).

## Ce qui est lu

Rien en base. Les demandes `state:sonstige_antraege` que l'app a DÉJÀ chargées et déposées dans appStand (`antraege`,
`anschluss/appStand.js`, sous `concept:v2_echte_daten_1217`).

| Statut écrit par l'app (antraege/logic.js:82) | Affiché |
|---|---|
| `genehmigt` | « Akzeptiert · einzutragen. · Planänderung seit der Zustimmung: nicht gemessen » |
| `umgesetzt` (logic.js:109, écrit par `repository.tauschUmsetzen`) | « Im Plan eingetragen. » — clôture |
| tout autre statut, `geloescht`, autre `typ` | non listé |

- Aucune version du plan n'est enregistrée à l'acceptation : le contrôle « plan modifié depuis » est « nicht gemessen », jamais « unverändert ».
- appStand sans `antraege` → « Tausch: nicht gelesen », jamais 0.

## Valeurs par défaut
Aucune valeur à régler : un interrupteur (la clé ET `concept:v2_echte_daten_1217`), la liste de profils `DETAIL.personal`.

## Rückweg

**Rückweg** : remettre la clé à « aus » (`read_from["concept:v2_tausch_echt_1219"] = "aus"`) : `tauschEchtLesen` rend `{ aus: true }` sans
rien lire, `TauschEcht` ne rend rien. Aucun hôte ne monte l'écran : l'App est identique, à l'octet. Rien n'est écrit, aucune migration :
rien à défaire. Retrait complet : supprimer `ausfuehrung/lesen/tauschEcht.js`, `ansicht/tausch/` et leur banc.

Banc : `src/__tests__/c2-i161d-1219/echt-r57-tausch-1219.test.jsx` (UTC et Berlin, contre-épreuve Kopie). Rapport : `docs/plan-1217/compte2/audit/I161D.md`.
