# PATCH-A2-ma-16 — Heute « Schichten bestätigen · N offen » ne compte que ce que le Plan laisse confirmer

Faute (fiche M1.a2-ma, moyenne) : `lage.bestaetigen.unbestaetigt` (src/lib/smart/lageMitarbeiter.js:198-200) compte toutes
les Schichten non confirmées à venir, y compris celles des semaines PAS ENCORE ENVOYÉES (boutons du Plan désarmés,
`wocheFreigegeben` faux) et celles des jours d'absence accordée (le Plan les dit « abwesend », non comptées).
Heute peut dire « 7 offen » quand le Plan n'en laisse confirmer que 2.

La seule bonne correction touche src/lib (lageMitarbeiter) et App.jsx (qui seul connaît `waState` et `abs`) → jeton demandé à M1.
Remplacements de lignes, aucune insertion (App.jsx reste à 22520 lignes).

## 1) src/lib/smart/lageMitarbeiter.js
- l.123 (signature, même ligne) : `vorschau = null, auftraege = null, dossiers = undefined,` → `vorschau = null, auftraege = null, dossiers = undefined, zaehlt = null,`
- l.199 : `? { unbestaetigt: schichten.filter((e) => schichtTag(e) >= heute && e.unbestaetigt).length,`
  → `? { unbestaetigt: schichten.filter((e) => schichtTag(e) >= heute && e.unbestaetigt && (typeof zaehlt !== "function" || zaehlt(e))).length,`
  (sans `zaehlt` : le comportement d'aujourd'hui, au caractère près.)

## 2) legacy/App.jsx — les DEUX appels `lageMitarbeiter({data,person:maPerson,jetzt:new Date(),…})` (l.19790 et l.19962)
Ajouter dans l'objet, sur la même ligne : `zaehlt:(e)=>{const w=e&&e.monday?{tag:e.weekTag,monday:e.monday}:null;return !!w&&schichtFreigegeben({tag:w.tag,monday:w.monday,name,waState})&&!(abs&&isAbsent(abs,name,e.date||dayDate(e.monday,e.tag)));}`
(la même règle que la pastille du Plan, l.19915 : `freigegeben` + `ausser`).

## Banc à poser avec le patch
`lageMitarbeiter({ …, zaehlt: () => false }).bestaetigen.unbestaetigt === 0` ; sans `zaehlt`, la valeur d'aujourd'hui.
