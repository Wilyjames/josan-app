# `planspiel:v2_stadt_echt_1221` — la couche V2 sous la ville du Planspiel, sur la semaine RÉELLE (K-PS-STADT, compte 3, 21.12.2026, lot L15 P-V2-STADT, ordres n°138 et n°142)

**Clé** : `read_from["planspiel:v2_stadt_echt_1221"] = "an"` — **livrée AUS** (absente). Lue par le client seulement : `src/modules/v2/ansicht/stadtEcht/schalter.js` (`stadtEchtAn`), appelée par `src/modules/v2/ansicht/stadt/stadtHost.jsx#V2StadtTor` (le relais que l'hôte du Planspiel pose déjà sous la ville, `host/PlanspielTor.jsx`, épinglé, NON touché).
**Retour** : « aus », absente ou toute valeur ≠ « an » → `V2StadtTor` fait exactement ce qu'il faisait hier (rendu identique à l'octet) ; le morceau `stadtEcht/V2StadtEcht.jsx` n'est jamais chargé. Aucune donnée écrite.

**Pourquoi** : ordre n°138 du Chef (« tout le concept dans le Planspiel ») et n°142 (« rien d'éteint »). La couche d'hier (`stadt/V2StadtSchicht.jsx`) ne montre que la copie inventée (Baustellen A · B · C, Krise A · B · C) et se retire sous `concept:v2_echte_daten_1217` AN (prod) et `planspiel:ohne_maquette_1218` : elle ne se rend donc jamais dans l'hôte réel (carte du concept, remarques 3 et 4).

**Profil** : les profils du bureau qui ont l'onglet « Planspiel » (même porte que la ville). Les verdicts et les écrans passent par le filtre de droits existant (`anschluss/sicht.js`, droit « plan ») ; l'écran de 16:40 par la garde du bureau (`zwillingBuero`).

## Ce que fait la clé AN

Sous la ville, une carte « Planspiel · echte Woche — Verdikte dieser Woche » et trois entrées « Was wäre, wenn? ». Elle monte des écrans RÉELS qui existent déjà, rien n'est recodé :

| § | Partie | Écran monté |
|---|---|---|
| 7.5 | Degré de certitude | les verdicts réels de la semaine (`anschluss/EchtAnsicht.jsx#useV2Verdikte`), « Grund und Quellen » au toucher |
| 7.7, 17.2 | Zwei Baustellen, ein Mitarbeiter | `EchtDossier` (chaque personne planifiée deux fois au même moment) |
| 9.1, 9.2, 9.3 | Krise : Was fehlt, Was das bedeutet, zwei Pläne + Rückfall | `EchtKrise` |
| 7.9 | Machbarkeitsnachweis | `ressourcen/V2Nachweis.jsx` (sur données réelles, il dit lui-même « nicht gelesen ») |
| 9.4, 9.6 | Belastungsprobe, écran de 16:40 | `kriseEcht/KriseEcht1640.jsx` (un dossier réel stocké, lecture seule) |

**Données** : clé de LECTURE `concept:v2_echte_daten_1217`. AUS → rien n'est lu ni calculé, chaque partie dit « nicht gelesen ». AN mais la semaine pas encore déposée par le relais du Wochenplan → « nicht gelesen » (« einmal den Wochenplan öffnen »). Jamais la copie A · B · C : `V2StadtEcht.jsx` n'importe ni `referenzVerdikte` comme données, ni `kriseWelt`, ni `V2Krise`, ni `V2Dossier`.
**Indépendance** : aucune clé « restent OFF » n'est lue ni allumée (`concept:v2_ecran_stadt_1217`, `concept:v2_ecran_krise_1217`, `concept:v2_krise_voll_1218`, `concept:v2_krise_echt_1219`… restent ce qu'elles sont) ; cette clé est le seul interrupteur de la couche réelle.
**Lecture seule** : aucun bouton n'écrit, n'envoie, ne réserve ni n'affecte.

**État prod** : absente (AUS).

**Rückweg** : Immédiat : `update public.app_config set value = value - 'planspiel:v2_stadt_echt_1221' where key = 'read_from';` — la ville revient telle qu'hier. Aucune écriture.

**Banc** : `src/modules/v2/ansicht/stadtEcht/__tests__/stadt-echt-1221.test.jsx` (UTC et Europe/Berlin) ; navigateur 390 px : `scripts/planspiel-v2-stadt-1221/carte-390.mjs` (captures `docs/plan-1217/compte3/captures-planspiel-v2-stadt-1221/`, `--empreinte` pour AUS = octet).

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Aucun calcul de paie lu ni modifié par cette clé ; Projekte non touché.
