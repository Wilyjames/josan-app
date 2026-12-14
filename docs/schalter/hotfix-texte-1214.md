# hotfix:texte_1214 — durées en « Std. », Abläufe, pied du menu (hotfix de la propriétaire, 14.12)

Clé client seule (pas dans ETAT-CIBLE, pas de migration). Lue par `src/lib/hotfixTexte1214.js` (`hfTexteAn()`, même carte
que `backendFlag.schalterAn`). Livrée **AUS** : rien n'est appelé, l'app d'aujourd'hui bit pour bit (vérifié au banc).

## Ce qui change sous la clé (`"an"`)

| Défaut relevé (prod dfa3a8d662, 2560 et 1440) | Où | Sous la clé |
|---|---|---|
| « 7,5 h », « 24 h », « 312,5 h », « 46 h », « 0,5 h », « 11 h », « 5h », « 9h » | **aucun formateur commun** : l'unité « h » est écrite en dur derrière le nombre dans ~80 fichiers, dont 24 endroits de `legacy/App.jsx` (aucune ligne ajoutable). La source commune est le rendu : `gemeinsam/hfTexte1214.js` (un MutationObserver), monté par `ZentraleBand` (rendue par App.jsx sur chaque vue) | « 7,5 Std. », « 24 Std. », « 5 Std. », « 7:30 Std. » ; « 07:30 Uhr » et « 7:30 » restent |
| « im Regler » (le menu dit « Zwilling-Steuerung ») | même passage (`reglerWort`) : textes affichés seulement | « in der Zwilling-Steuerung » ; identifiants (`zwilling_regler` …) intacts |
| « ■ » devant les titres d'Abläufe | les emoji 💡 🎛️ ⚡ 🙋 💶 📏 … du Cockpit du Netz (`netzIc`, `tagesbericht/netzLinien.jsx`) : sans police emoji, un carré | l'icône au trait de la maison (`LinienIcon`, même table que netz:audit_bild_1205), sans les graisses de cette clé-là |
| « Gerade ist Testbetrieb » | `wasText` (`tagesbericht/netzCockpit.js`) : un stand **illisible** (`unbekannt`) retombait sur le texte du Testbetrieb. Ce n'est pas une donnée de banc : en prod (testmodus=false) une lecture en panne l'affichait aussi | `unbekannt` → `WAS_TEXT_UNBEKANNT` (aucun mode affirmé) ; un vrai Testbetrieb / pausiert le dit toujours |
| `div.side-foot` 250/248, `button.fs-btn` et `button.ui-ic` 38/32 | la zone de touche invisible `::after` (navigation/zielZonen.css, cible 44) dépasse la boîte à droite et en bas | `gemeinsam/hfTexte1214.css` : à la souris (`pointer: fine`) pas de zone sur ces quatre boutons du pied (la cible visible fait 32, ≥ 24 WCAG 2.5.8) ; au tactile elle reste. Attribut `html[data-hf-texte-1214]`, absent AUS |

## La paie reste sur l'ancien chemin

- Vues jamais réécrites : `lohnauto`, `lohnmonat`, `lohn`, `loehne`, `abwesenheiten` ; ni une zone dont la classe ou l'ancre contient « lohn ».
- Exports (DATEV, Stundenzettel, PDF, CSV, impression) : ne passent pas par le DOM de l'app, gardent « h ».
- Aucun fichier de paie modifié ni n'importe le hotfix (lohn.js, lohnsaetze.js, src/lib/lohn*, src/modules/lohn/**, AbwesenheitenView.jsx) — assertion au banc.
- Aucun formateur partagé avec la paie n'est modifié (`lib/format.js` `fmtH`/`stunden` intacts).

## Bancs

- `src/__tests__/hf-texte-1214/hf-texte.test.js` (vitest, UTC et Europe/Berlin).
- `scripts/hf-texte-1214/banc.mjs` : chefin, 1440 et 2560, AUS puis AN, 11 vues, sonde injectée → `docs/releves/hf-texte-1214/banc.json`.
