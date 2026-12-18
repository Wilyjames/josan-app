# Tri de l'audit « nicht gelesen / nicht gemessen ≠ 0 » — écrans du jumeau et pupitre (QUELLEN, 18.12.2026)

Constats bruts : `NULL-STATT-0-JUMEAU.md`, généré par `node scripts/quellen-1218/null-statt-0.mjs --wurzeln … --dateien …`
(la commande exacte est en tête du fichier), sur la base pose-1218-m cea0b203ea.
- Rendus : 2 720 rendus SSR, soit 170 composants × 16 profils (les 15 BUERO + mitarbeiter), sans aucune source lue, toutes les clés « an » sauf paie.
- Périmètre : `zwillingMa/**`, `zwillingRegler/**` (dont Leitstand et LeitstandPremium), `planspiel1215/host/pupitre/**`,
  `tagesbericht/components/MeinZwilling.jsx`, `tagesbericht/components/NetzCockpit.jsx`, `kraftstoff/components/KraftstoffLeitstand.jsx`.
- Fichiers épinglés : rendus, jamais modifiés.
- Paie : aucun fichier dont le chemin nomme lohn/gehalt/abwesenheit/woche.js n'est rendu ni lu. `zwillingRegler/q2/AbwesenheitErsatz.jsx` est donc exclu lui aussi.
- Aucun « h » au lieu de « Std. ». Aucun constat dans mes fichiers : aucune correction.

## Aux propriétaires

| fichier | composant | constat sans source lue | propriétaire (commit d'origine) | correction proposée |
|---|---|---|---|---|
| `zwillingMa/ZwillingMaAnsicht.jsx:120-128` | `ZwillingMaFiche` (fiche Zwilling d'un Mitarbeiter, vue bureau) | `welt` non lu : « 0 beim Mitarbeiter », « 0 beim Büro », « 0 Kettenbrüche », compteur des Brüche « 0 » | M3 | tant que `welt`/les sources ne sont pas lus (`maLaedt` existe déjà pour la vue ma) : « nicht gelesen » au lieu des compteurs |
| `zwillingRegler/reglerPremium/FristenPremium.jsx:50-89` | `FristenPremium` (Regler, onglet Fristen) | `daten` non lu → `fristen` [] → chiffre « 0 » « eigene Fristen » et « Alle Fristen folgen dem Standard. » (affirmation non lue) | HOTFIX 3 (HF3, fc762f4713) | `daten == null` → « Fristen nicht gelesen » et zahl « nicht gelesen » |

## Non rendus sans props (35) — éléments que leur hôte alimente toujours

La liste est en bas de `NULL-STATT-0-JUMEAU.md`. Deux d'entre eux méritent un regard du propriétaire, car l'erreur vient d'une date absente
(« Invalid time value ») et pas d'un objet absent : `zwillingRegler/leitstand/Leitstand.jsx` `LeitstandAnsicht` et
`zwillingRegler/q6/Zeitregler.jsx` `Zeitregler`. Si l'hôte peut les rendre avant d'avoir la date du jour (chargement),
ils plantent. Non prouvé ici : à vérifier par leur banc.
