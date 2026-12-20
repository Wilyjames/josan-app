# concept:v2_lage_verbraucher_1220 — V2 · Verbraucher des Plans: Ziele und Warnkarten im Register der Lage (compte 3, 20.12.2026)

**Clé** : `read_from["concept:v2_lage_verbraucher_1220"] = "an"` — AUS par défaut (absente). Lue par le client seulement
(`src/modules/v2/anschluss/lageVerbraucher.js`, `lageVerbraucherAn`), branchée dans `v2Lage` (`src/modules/v2/anschluss/lage.js`).

**Profil** : kein Bildschirm — le champ `verbraucher` ne vit que dans le résultat commun de la Lage (comme `parallel` et `vertrag`) ;
Geschäftsführung et Disposition le reçoivent par les mêmes écrans que `v2Lage`, Mitarbeiter : rien de nouveau (aucun nom, aucun montant).
Aucun Planspiel. L'hôte Lage (`concept:v2_ecran_lage_voll_1218`, AN) ne le montre pas encore : son fichier est tenu par une autre fenêtre.

**Retour (Rückweg)** : clé absente ou ≠ "an" → `v2Lage` rend exactement l'objet d'hier (pas de champ `verbraucher`) et `VERBRAUCHER`
(lage.js) reste à ses quatre entrées. Banc `src/modules/v2/anschluss/__tests__/lage-verbraucher-1220.test.js` : le résultat AN moins
le champ ajouté est profondément égal au résultat AUS, calculé à l'exécution. Aucune écriture, aucune migration, aucun stockage.

**Pourquoi** — concept 16, l.1271 : « Impact → *Lage, Ziele, fiches d'alerte, vue personnelle, assistant* ». AUDIT-16 : la Lage, la vue
personnelle (Meine Signale) et l'assistant étaient au registre `VERBRAUCHER` ; **les Ziele et les fiches d'alerte n'y étaient pas**
(« couvert partiel → G3 ») bien que `parallel.js` les lise déjà sur le calcul commun.

## Ce que fait la clé
`v2Lage` porte `verbraucher` : les quatre consommateurs d'hier tels quels, puis
- **Ziele** (Gleiches Ziel, vier Blickwinkel) : porte `parallel.js zieleParallel` (Lage) ; côté Zwilling-Steuerung (`zielEcht.js`) le champ
  `steuerung` dit « nicht gelesen » : la Steuerung reste AUS, ce consommateur n'y est ni lu ni montré ;
- **Warnkarten der Zwilling-Steuerung** : porte `parallel.js fichenParallel` (Schichten mit Handlungsbedarf).
Chacun porte `stand` POUR CE résultat : « gelesen » seulement si `concept:v2_parallel_1218` est AN et que les comptes de la Lage sont
des entiers lus ; sinon « nicht gelesen », jamais 0. Aucune lecture nouvelle, aucun calcul nouveau : un registre.

## Empfehlung
**an** (après relecture), avec `concept:v2_parallel_1218` et `concept:v2_echte_daten_1217`. N'allume pas la Steuerung. Lohn/Projekte :
manuell, auf Wunsch des Chefs — rien de paie, rien de Projekte, aucun motif d'absence.

## À allumer avec
`concept:v2_echte_daten_1217` (règle) ; `concept:v2_parallel_1218` pour que l'état des deux nouveaux consommateurs soit « gelesen ».

## Fichiers
`src/modules/v2/anschluss/lageVerbraucher.js` (neuf, pur), `src/modules/v2/anschluss/lage.js` (1 import + 1 champ), `src/modules/v2/pilot/plan.js`
(1 ligne), cette fiche, le banc. `V2LageVoll.jsx` : non touché. fichenIndex et schalterManifest : à régénérer au train (scripts de C).

## Bancs
`src/modules/v2/anschluss/__tests__/lage-verbraucher-1220.test.js` — AUS = octet (AN moins le champ = AUS ; `VERBRAUCHER` inchangé),
AN = Ziele et Warnkarten au registre avec leur état, « nicht gelesen » sans la clé parallel, aucune écriture appelée.

## Standardwerte
| Valeur | Défaut | Source |
|---|---|---|
| `stand` des deux nouveaux consommateurs | « nicht gelesen » | règle « rien d'inventé » ; « gelesen » seulement avec parallel AN et comptes entiers |
| `steuerung` (Ziele) | « nicht gelesen » | la Steuerung reste AUS (décision) |
| Prix | sans objet (aucun prix) | — |
