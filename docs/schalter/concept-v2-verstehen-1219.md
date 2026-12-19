# concept:v2_verstehen_1219

**Profil** : kein Bildschirm — reine Motoren (`src/modules/v2/modell/verstehen.js`, `verbessern.js`); was später daraus gezeigt wird, läuft über den Rechtefilter der V2 (`src/modules/v2/anschluss/sicht.js`).

**Clé** : `read_from["concept:v2_verstehen_1219"]` = "an" (AUS par défaut), client seulement. Lue par `src/modules/v2/modell/schalter1219.js` (`v2VerstehenAn`). **Empfehlung: an** (après la pose, par la COORDINATION 1 : sans appelant, l'allumer ne change rien à l'écran ; elle autorise un futur appelant).
**Rückweg** : clé absente ou ≠ "an" → personne n'appelle les deux moteurs ; aucun fichier de `src` ne les importe (banc `src/modules/v2/modell/__tests__/verstehen-1219.test.js`, « AUS = l'app identique à l'octet »). Aucune donnée, aucun stockage, aucune migration.

**Ce que fait la clé** (lot C2-CITATIONS 17b) :
- **concept 3.1 · Comprendre** (`ursacheVerstehen`) : distingue cause avérée, dépendance et coïncidence. Réutilise sans le modifier
  `zusammenhang` (`modell/entscheidung.js:124`) et ajoute la PREUVE : une cause n'est « belegte Ursache » que si toutes les relations
  du chemin sont `geprueft`, aucune n'est `fakultativ` ni `provisorisch`, chaque relation `alternativ` n'a plus d'alternative libre
  (attestée hors service par une source), l'événement est attesté par une source et commence avant la fin de l'effet. Sinon
  « Ursache nicht belegt », avec chaque motif. Jamais une cause inventée.
- **concept 1.2 · Améliorer l'entreprise** (`verbesserungWaehlen`) : lit (sans le recalculer) le résultat de `ziel/strategie.js`
  `strategieVergleich` (8.5), les problèmes récurrents (`modell/entscheidung.js` `wiederkehr`) et la qualité des prévisions
  (`zeit/zeitachse.js` `fehlerMasse`, 13.4) ; rend un choix argumenté entre Umorganisation, Schulung, Reservekapazität, Investition,
  avec les arguments pour et contre de chaque catégorie.

**Valeurs par défaut posées (sources)** :
| Valeur | Défaut | Source |
|---|---|---|
| Catégories 1.2 ↔ options 8.5 | Umorganisation = `umorganisation`, Schulung = `schulung`, Reservekapazität = `einstellung`, Investition = `langzeitmiete` | concept 1.2 (quatre catégories) et 8.5 (quatre options) |
| Cause → catégorie | person/funktion → Schulung, Reservekapazität ; qualifikation → Schulung ; fahrzeug/material/artikel/bett/unterkunft → Investition ; ablauf/zuteilung/posten/baustelle/buero → Umorganisation | concept 3.1 (capacités) et 8.5 (leviers) ; art des nœuds de `dossier/beziehung.js` |
| Problème récurrent | `einstufung: "wiederkehrend"` de `wiederkehr` (plus d'une occurrence) | `modell/entscheidung.js` (E1-103), aucun nouveau seuil |
| Argument admis | seulement une cause « belegt » | concept 3.1 « cause avérée » ; ordre COORDINATION 2 « jamais de cause inventée » |
| Classement | problèmes récurrents ouverts traités ↓, Std. gagnées ↓, coût connu ↑ (inconnu en dernier), disponibilité ↑ | concept 1.2 (entrées : problèmes récurrents, résultats, coûts) ; 8.2 (volume avant coût) |
| Stand « begruendet » | seulement si la prévision bat la référence simple (`besserAlsReferenz`) ; sinon « nur_annahme » | concept 13.4 |
| Preuve d'une cause | relation `geprueft`, événement avec `quelle`, événement avant la fin de l'effet | concept 3.1, 15.1 (niveaux de preuve), `dossier/beziehung.js` (`pruefung`) |

**Signale** : aucun signal créé (moteurs sans écran) ; rien à ajouter à `src/modules/signale1216/signalPlan.js`.
**Lohn/Projekte : manuell, auf Wunsch des Chefs** — la sortie est une proposition sur copie (`kopie: true`) ; rien n'est exécuté ; aucun montant de paie, aucun nom, aucun motif d'absence.
