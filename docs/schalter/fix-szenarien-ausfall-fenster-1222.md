# fix:szenarien_ausfall_fenster_1222 — « Jemand fällt aus » rechnet wieder : seules les affectations de la fenêtre lue partent au moteur (C2-KONZEPT, 22.12.2026)

**Clé** : `read_from["fix:szenarien_ausfall_fenster_1222"] = "an"` — **livrée AUS** (absente). Lue par le client seulement :
`src/modules/v2/ansicht/szenarienEcht/schalter.js` (`ausfallFensterAn`), utilisée dans `szenarienEcht/modell.js#ausfall`.

**Base** : prod h85 59a908adc3.

**Retour / Rückweg** : « aus » ou absente → `ausfall` donne au moteur toutes les affectations lues, comme hier, à l'octet.
Retrait complet : supprimer les 4 lignes de `schalter.js` (commentées « C2-KONZEPT (22.12.2026) »), rendre à `ausfall` sa ligne
`rechnen(…, { zuteilungen: e.zuteilungen }, …)` et sa signature `{ rechnen = entfernen }`, retirer l'import `ausfallFensterAn`.

**Pourquoi** : capture Chromium de l'app montée (Planspiel › « Was wäre, wenn? » › « Jemand fällt aus », clés de prod AN, monde
de banc) : pour **toutes** les personnes, « Für diese Auswahl kann die Simulation nicht rechnen ». Cause mesurée : le moteur
(`v2/resilienz/fragilitaet.js#entfernen` → `engagementVerdikt` → `kern/verdikt.js#stabileId`) lève « Verdikt-ID: segment
ungültig ». La lecture (`anschluss/echt.js#lauf`) garde les affectations de la semaine d'avant (engagement « 14.12-20.12.26|0|0 »)
sans leur besoin ; le moteur cherche le segment de cet engagement parmi les besoins et n'en trouve aucun. Le même calcul sert
Zwilling-Steuerung › Szenarien : le défaut touche les deux écrans.

**Ce que fait la clé AN** : avant le calcul, `ausfall` ne garde que les affectations dont l'engagement a un besoin dans la
fenêtre lue. Le résultat ne montrait déjà que ces engagements-là (filtre `bedarf.has` sur `r.betroffen`) : aucune ligne n'est
inventée ni perdue — banc ③ : le résultat AN avec une affectation hors fenêtre est identique, octet pour octet, au résultat sans
elle. Sans affectation hors fenêtre, AN = AUS pour chaque personne (banc ④). Lecture seule, rien n'est écrit.

**Profil** : tous les profils qui voient « Jemand fällt aus » (Planspiel P1 `planspiel:wenn_simulation_1221`, Szenarien
`concept:v2_szenarien_echt_1219`). Aucun nom, aucun montant.

**Dépend de** : `concept:v2_echte_daten_1217` (l'état de l'app), et de l'un des deux écrans ci-dessus.

## Empfehlung

**Empfehlung: an** — sans elle, « Jemand fällt aus » ne rend rien dès que la lecture porte une affectation d'une autre semaine.

## Bancs

`src/__tests__/c2-szenarien-ausfall-fenster-1222/ausfall-fenster-1222.test.js` (UTC et Europe/Berlin).
