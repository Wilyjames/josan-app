# hotfix:chiffres_c_1217

**Clé** : `read_from["hotfix:chiffres_c_1217"]` = "an" (AUS par défaut), client seulement. Aucune migration.
Rückweg : clé AUS → chaque écran rend ce qu'il rend aujourd'hui, à l'octet (banc ①).

**Profil** : Büro-Profile mit Leitstand, Eine Seite, Regler, Planspiel, Kennzahlen oder Cockpit: nur Zahlenformat, Einheiten und Texte. Rechte unverändert.

**Ce que fait la clé** (FIX-CHIFFRES lot 11 ; audit 1, `docs/audit-1216/1-CHIFFRES.md`, les cosmétiques ; `src/lib/hotfixChiffresC1217.js`) :

| Point | Écran | Avant | Clé AN |
|---|---|---|---|
| TempoKarte | Leitstand › Monat (`q5t7/TempoKarte.jsx`) | « Am meisten verliert … » (pertes du mois, une 5e définition) | « Engpass: … » = LE goulot du Leitstand (`engpassEinheitlich`, lot 10) |
| C3 | Eine Seite › Soll-Ziele (`eineSeite/SollZiele.jsx`) | « 7,5 h blockiert je Woche », sans séparateur de milliers | « 7,5 Std. blockiert je Woche », « 1.234,5 » |
| C4 | Regler › Verlauf (`reglerPremium/modell.js`) | un Soll en Fälle affiché « X Stunden » | l'unité stockée : « 3 Fälle », « 1 Fall », « 7,5 Std. » |
| C6 | Planspiel › Was wäre (`planspiel1215/lesen/wasWaere.js`) | « (2026-11-18 bis 2026-12-16) » | « (18.11.–16.12.) » |
| C7 | Planspiel (`planspiel1215/host/appDaten.jsx`) | « heute » à l'heure de l'appareil | « heute » à Berlin |
| C8 | Kennzahlen (`kennzahlenSchirm/KennzahlenSchirm.jsx`) | « 2.5 Tage », « Mittel 3.7 » | « 2,5 Tage », « Mittel 3,7 » |
| C9 | Regler › Glieder (`reglerPremium/GliederPremium.jsx`, `modellVoll.js`) | « Soll seit 8 Wochen nie erreicht » en dur | le nombre de semaines mesuré (8 à 12) |
| C10 | Leitstand premium, curseur Q6 (`leitstandPremium/modell.js`) | semaine passée : les conditions des 4 semaines À VENIR | semaine passée : ses jours échus |
| C11 | Q6 âge, Leitstand ausnahmen (`q6/alter.js`, `leitstand/ausnahmen.js`) | jour pris en UTC (`slice(0,10)`) : « seit gestern » pour un cas de 00:30 | le jour de Berlin |
| C12 | Cockpit métier (`cockpitMetier/logik.js`) | `anzahl: 0` compte pour 1 | 0 compte 0 ; 1 seulement si absent |

**Non fait, noté** : C5 (`lib/zwilling/machbarkeit.js`, « × 7,833333333333333 h ») — FAIT le 18.12 sous sa propre clé, `hotfix:chiffres_c5_1217` (docs/schalter/hotfix-chiffres-c5-1217.md). Ce fichier importe `lib/lohn.js` et
`lib/woche.js` (chaîne de la paie) : laissé intact par la règle « paie intouchable », à trancher par REPRISE. La phrase
« Zwei Monate nicht erreicht — am meisten verliert … » de `q5t7/tempo.js` (proposition du mois) garde la perte du mois.

Banc : `src/__tests__/fix-chiffres-1217/c-kosmetik.test.js`.
