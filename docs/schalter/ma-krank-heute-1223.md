# ma:krank_heute_1223 — krank gemeldet : « Heute » le dit

**Clé** : `read_from["ma:krank_heute_1223"] = "an"` — **livrée AUS** (absente). Côté client seulement, aucune migration.

**Profil** : Mitarbeiter, sur son propre téléphone. Aucun droit changé, aucun calcul de paie touché.

**Le défaut** : après « Krankmeldung gesendet », Heute restait « Beginn in 1 Std. 45 Min. », « Schicht bereit », « PSA bestätigen », « Präsenz deines Teams melden ». La personne malade ne sait pas si elle doit venir.

**Ce que fait la clé** :
- Heute affiche « Krank gemeldet », l'heure d'envoi, et si l'Einsatzleitung a confirmé ; puis « Du musst heute nicht zur Schicht » ;
- les tâches de cette Schicht ne sont plus demandées ;
- le formulaire propose aujourd'hui pour « Krank von » (modifiable).

**Inchangé** : le plan et le bureau attendent toujours la confirmation de l'Einsatzleitung. Un autre écran ne voit rien de plus.

**Sans clé, corrigé quand même** : une absence confirmée pendant que Heute est ouvert est relue tout de suite (avant : il fallait changer d'onglet) ; « Dein Stand » ne dit plus « bereit » pour un jour d'absence.

**24.12.2026** (essai MA-RECETTE) : ce jour-là, « Für dich » ne demande plus « Fahrgemeinschaft: Ich komme? » ni l'Einweisung, et « Weitere Schichten in deiner Mappe » ne montre plus la Schicht de l'absence. Pareil pour une absence déjà accordée, avec ou sans la clé.

**La nuit** : la Schicht commencée la veille court encore ; elle garde l'en-tête et son « Feierabend », « Krank gemeldet » vient dessous.

**Rückweg** : « aus » ou absente → l'en-tête d'hier.

**Empfehlung: an**

**Bancs** : `src/modules/ma-design/__tests__/krank-heute-1223.test.jsx`.
