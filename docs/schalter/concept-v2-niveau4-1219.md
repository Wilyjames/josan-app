# concept:v2_niveau4_1219

**Profil** : kein Bildschirm — reiner Motor (Geschäftsführung, Einsatzleitung und Disposition sehen ihn erst über einen V2-Bildschirm, der ihn ruft).

**Clé** : `read_from["concept:v2_niveau4_1219"]` = "an" (AUS par défaut), client seulement.

**Empfehlung: an** (ordre du Chef du 18.12 « tout eingestellt ») — aucune donnée, aucun stockage, aucune migration, aucun geste.

**Rückweg** : clé absente, illisible ou ≠ "an" → `niveau4Bild` et `nachweisBild` rendent `{ aktiv: false }` ; aucun écran n'importe
`src/modules/v2/autonomie/niveau4.js` ni `src/modules/v2/ausfuehrung/nachweis.js` ; `autonomie/index.js` et `ausfuehrung/index.js`
gardent leurs exports d'avant (moteur ausfuehrung aktiviert : même sortie qu'avant). App identique à l'octet. Bancs :
`src/modules/v2/autonomie/__tests__/niveau4-1219.test.js`, `src/modules/v2/ausfuehrung/__tests__/nachweis-1219.test.js`.
En base : rien n'est écrit, aucune migration ni table — après l'arrêt de la clé, rien ne reste et rien n'est à défaire.

**Ce que fait la clé** (concept V2 14.5 et 14.7, lot C2-NIVEAU4 du compte 2) :
- 14.5 — le niveau 4 observé sur le catalogue LU, par famille (neuf familles avec leur lecture), et les entrées qui restent
  « bei dir » réparties Projekte / eigene Regel / Lohn. La politique n'est jamais l'activité : sans trace lue, « nicht gelesen ».
  Vue personnelle : étape de paie ou d'argent → titre seul.
- 14.7 — la preuve supplémentaire de chaque ligne du tableau : relance datée (Europe/Berlin) avec réponse attendue et prochaine
  échéance, justificatif (identité, version, validation, Schichten couvertes), transfert d'un justificatif carburant (main
  humaine, réponse, rapprochement, rien depuis une simulation), surveillance par domaine, suspension (nouveaux départs bloqués,
  actes transmis gardés et rapprochables), variante mixte.

**Valeurs par défaut posées (sources)** :
- délai de réponse à une relance : **24 Std.** — `src/modules/signale1216/signalPlan.js`, type `bestaetigung_erinnerung`
  (« Einmal, 24 Std. nach dem Senden ohne Antwort ») ;
- seuil du niveau 4 : Stufe ≥ 4 — concept 14.6 (4–5 = action sous conditions), `autonomie/zulaessigkeit.js` REGEL.ALLEIN ;
- départ de Projekte : Stufe 2 — concept 14.5 ; surveillance : les 3 dernières exécutions par domaine ;
- les neuf familles et leur ordre : tableau du concept 14.5 (témoin `autonomie/katalog.js` INVENTAR_1214, jamais affiché).

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Lohn reste Stufe 1, menschlich, même lu plus haut ; Projekte reste manuel et
un changement de niveau exige un accord explicite. Lexoffice : jamais automatique (migration 20261214160200).

**Signaux** : ce lot ne crée aucun signal. Une relance « überfällig » relève des types existants (`bestaetigung_erinnerung`,
`anforderung_erinnerung`) de `signalPlan.js` — aucune entrée nouvelle demandée.
