# planspiel:v2_zeit_ort_1221 — Planspiel : le lieu « Zeit » ouvre l'écran Zeit V2 (C3, 21.12.2026, ordre n°138, lot L3 P-V2-ZEIT-ORT)

**Clé** : `read_from["planspiel:v2_zeit_ort_1221"] = "an"` — **livrée AUS** (absente). Lue par le client seulement : `src/modules/planspiel1215/host/zeitOrt1221.js` (`zeitOrtAn`, `zeitOrtWas`, `zeitOrtLesen`), appelée par `host/innenMotor.jsx` (`was`, `lesen`) ; la vue `host/ZeitOrtAnsicht1221.jsx` est chargée par le moteur (`host/innenMotor.jsx#ansichtMit`, `ZEIT_ORT_ANSICHT`), hors du registre `ANSICHTEN` (liste figée par le banc gedaechtnis-ort-1221).
**Retour** : « aus » ou absente → `zeitOrtWas` rend null : un clic sur « Zeit » ouvre ce qu'il ouvrait hier ; la vue n'est jamais chargée ; rien n'est lu. Aucune donnée écrite.

**Pourquoi** : ordre n°138 du Chef (« tout le concept dans le Planspiel ») ; la carte `docs/plan-1217/compte3/PLANSPIEL-CARTE-CONCEPT-1221.md` classe §2.3, §13.2, §13.4, §13.5, §13.6, §16.8 en MANQUE : l'écran Zeit V2 n'existait que hors du Planspiel.

**Profil** : la Leitung (chefin, master ; même règle que la Zentrale E6 : `rechtOderListe1219("sonder.vollzugriff")`). Les autres profils : le clic d'hier.

**Dépend de** : `planspiel:innen_ansicht_1218` AN (le moteur des intérieurs ; sans lui, aucun intérieur ne s'ouvre).

## Ce que fait la clé AN

Planspiel › Karte › lieu « Zeit » → un intérieur (Zurück, fil « Stadt › Zeit », Einstellen) qui MONTE les écrans existants, sans les réécrire :

- **§2.3** « Fehlende Personentage und offene Stellen » : les deux libellés §10.2 (`v2/ansicht/libellen`, Deckung et Machbarkeit) et ce que chaque chiffre mesure et ce qui lui manque (`v2/zeit/lage.js#deckungUndMachbarkeit`). Le Planspiel ne lit pas ces chiffres : « nicht gemessen », jamais 0.
- **§13.2 / §13.4 / §13.5** : `v2/ansicht/zeit/V2ZeitBand.jsx#ZeitAnsicht` (Bezugszeit et ses six vues, vier Daten je Fakt, Prognose gegen Ist à chaque Stichtag, Prognosefehler je Horizont), avec les props de `v2ZeitDazu` : données réelles (`concept:v2_echte_daten_1217` AN) → l'horloge, faits « nicht gelesen », prévision « nicht gemessen » ; sinon la copie de référence, marquée. Puis les cartes réelles : `prognoseEchtDazu` (concept:v2_prognose_echt_1219), `vierDatenDazu` (concept:v2_vier_daten_basis_1220), `wissenAmDazu` (concept:v2_wissen_am_1220).
- **§13.6** : `folgewocheDazu` (concept:v2_vergleich_folgewoche_1220), `varianteDazu` (concept:v2_variante_neu_1220 : variante d'origine gardée, variante recalculée, postes touchés).
- **§16.8** « Neu rechnen oder neue Zustimmung » : le tableau unique `anschluss/neuberechnen.js#ZEILEN_168` (Änderung, neu geprüft, Entscheidung) ; avec `fix:v2_neubewerten_einheit_1220` AN, la décision du moteur (`entscheidung168`) : « neu rechnen », « neue Zustimmung einholen », « bleibt, wie es ist ».
- Une carte dont la clé de lecture est AUS : « <Titel>: nicht gelesen · Lesung aus ». Aucun chiffre inventé, aucun ✓, aucun nom, aucun montant, aucune donnée de paie.

## Empfehlung

**Empfehlung: an** — après relecture des captures (`docs/plan-1217/compte3/captures-planspiel-v2-zeit-ort-1221/`). Pour des données réelles dans toutes les cartes : `concept:v2_echte_daten_1217` et les clés de lecture citées ci-dessus AN.

## Rückweg

Clé à « aus » : effet immédiat. Retrait complet : supprimer `host/zeitOrt1221.js`, `host/zeitOrtModell1221.js`, `host/ZeitOrtAnsicht1221.jsx`, leur banc, les lignes de `host/innenMotor.jsx` marquées « L3 », cette fiche. (Pas de ligne dans `src/modules/v2/pilot/plan.js` : son banc `pilot-173-174` n’y admet que les clés concept-v2-* et une liste d’exceptions écrite dans le banc ; règle repli : le banc n’est pas modifié.)

## Bancs

`src/modules/planspiel1215/host/__tests__/zeit-ort-1221.test.jsx` (UTC et Europe/Berlin) : AUS (absente, « aus », illisible) = aucun élément détourné, lecture « aus », vue non demandée ; AN = « ort.zeit » → l'écran Zeit pour la Leitung seulement ; les six parties présentes ; données réelles et cartes AUS → « nicht gelesen » ; §16.8 décision seulement avec la clé fix ; règles d'écran.

## Standardwerte

Aucun : aucune durée, aucun seuil, aucun prix.
