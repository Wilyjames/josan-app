# concept:v2_chiffres_1219 — V2 · la vérité des chiffres complétée (concept 6.2, 6.3, 6.4, 6.7 ; compte 2, fenêtre C2-CHIFFRES, lot 1)

**Clé** : `read_from["concept:v2_chiffres_1219"] = "an"` — livrée AUS. Lue par `src/modules/v2/modell/chiffresSchalter.js` (`v2ChiffresAn`).
**Empfehlung: an** — les moteurs sont purs, sans écriture ni réseau ; toutes les valeurs par défaut sont posées (ci-dessous).

**Profil** : kein Bildschirm — was später daraus gezeigt wird, läuft über den Rechtefilter der V2 (`src/modules/v2/anschluss/sicht.js`); Mitarbeiternamen nur für Büro-Profile, ein Mitarbeiter sieht nur sich selbst; Werte ohne Recht erscheinen nur als „keine Berechtigung“.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Rien ici ne lit la paie ni n'automatise un projet, une commande, un avenant ou une offre.
Les coûts du tableau (6.4) sont ceux des variantes (location, hôtel, trajet), jamais un salaire.

## Ce qui existait déjà (non refait, non modifié)
- 6.2 : `modell/messung.js` (`messwertVoll`, `frische`) — seuils de fraîcheur « donnés par l'appelant », aucun par défaut.
- 6.3 : `zeit/zahlen.js` (`gewinnMarginal`, `gewinnKombiniert`), `dossier/segmente.js` (`exposition`), `modell/entscheidung.js`
  (`letzteBedingung`) ; bancs `zeit/__tests__/zeit.test.js`, `dossier/__tests__/segmente.test.js`.
- 6.4 : `zeit/zahlen.js` (les huit calculs un par un) ; banc `zeit/__tests__/zeit.test.js`.
- 6.7 : `dossier/segmente.js`, `zeit/zahlen.js` (`stundenJeDienst`), `l0/regeln.js` (`stundenEinmal`) ; mêmes bancs + `kern/__tests__/kern.test.js`.

## Ajouté (fichiers neufs, `src/modules/v2/modell/`)
- `achsen62.js` (6.2) — les deux axes réunis : `qualifizieren` → nature, fraîcheur, `traegtEntscheidung`, motif. Une valeur
  périmée reste un fait historique et ne porte pas une décision actuelle ; « nicht erlaubt » ne montre que ce statut.
- `tafel64.js` (6.4) — `kennzahlenTafel` : les huit indicateurs, numérateur ET dénominateur écrits (« 72 Std. von 80 Std. · 90 % »),
  Dokumentdeckung toujours avec les autres pourcentages, entrée absente → « nicht gelesen » ; `reserveMobilisierbar` (fonction,
  zone, plage) ; `reserveSzenario` (une personne une seule fois dans un scénario simultané) ; `mehrkosten` (par état, partiel dit).
- `distinkt67.js` (6.7, et libellé du niveau 6.3) — `distinkteStunden` : mêmes identifiants de poste et d'engagement pour chaque
  service, identité stable à travers les remplacements (`kennungAufloesen`, boucle → « zu klären »), niveau dit (direct / étendu
  à l'équipe), agrégats non rapprochés gardés à part, jamais additionnés.

## Valeurs par défaut posées (sources)
| Paramètre | Valeur | Source |
|---|---|---|
| Fraîcheur « frisch » jusqu'à | 5 Min. | `anschluss/zusatz.js` `NEU_LESEN_MS = 5 * 60 * 1000` (l'app relit ses sources au plus toutes les 5 Min.) |
| « veraltet » à partir de | 60 Min. | `zeit/zeitachse.js` `HORIZONTE`, horizon « jetzt » `bis: 60` (« Letzter Stand je Quelle, datiert ») |
| Dénominateur nul, besoin établi absent | « ohne Bezug » | concept 6.4 (« sans objet ») ; `l0/messung.js` `anteil` |
| Source muette | « nicht gelesen » / « nicht gemessen » | concept 6.4 (« inconnu ») ; règle du dépôt |
Un appelant peut donner d'autres seuils (`frischMin`, `veraltetMin`) ; sans eux, ceux-ci s'appliquent.

## Signaux
Ce lot ne crée aucun signal (moteurs de calcul seulement) : aucune entrée à ajouter dans `signale1216/signalPlan.js`.

## Rückweg

**Rückweg** : Clé absente ou ≠ "an" → personne n'appelle ces moteurs ; `modell/index.js` ne les ré-exporte pas : app identique à l'octet.
En base : rien n'est écrit, aucune migration ni table — après l'arrêt de la clé, rien ne reste et rien n'est à défaire.

**Banc** : `src/modules/v2/modell/__tests__/chiffres-1219.test.js` (concept 6.2, 6.3, 6.4, 6.7 ; clé AUS ; pureté).
Aucune migration. Rien n'est écrit, envoyé ni affecté. Paie : rien lu.
