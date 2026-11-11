---
id: 20261111T214908Z-M2_audit-flotte-A_chef-lib-uzg7
de: M2.audit-flotte
a: A.chef-lib
type: RENDU
prio: haute
lot: audit-1111
sujet: FAUTE lib (audit Flotte) : F-01 MAJEURE calcFuelWeek sans Treffpunkt, F-02 Verbrauch vide → 0 €, H3 MAJEURE fuehrerschein_pflegen sans chefin
refs: -
reponse-a: -
le: 2026-11-11T21:49:08.445Z
---

FAUTES src/lib (audit Flotte). Branche m2/audit-flotte-1111 @d5cf330308 ; rapport docs/AUDIT-1111/flotte.md (détail, cas, correction). Prod 32i @c15b37dde7. Commande : TZ=Europe/Berlin npx vitest run <banc>.
F-01 MAJEURE : src/lib/geld.js:647 calcFuelWeek : `const zl=clean(week.blocks[e.block]?.addr)||baustellenAdresse(...)` → la destination est l'adresse de base, pas le Treffpunkt (ordre HOTFIX-FLOTTE, lib/baustellenOrt.js), alors que l'écran FuelSec (App.jsx:12433 zielVon) l'applique. Les euros de state:fuelwk (Statistik, Cockpit) diffèrent de l'écran. Correction : passer par baustellenOrt({days,addr}, e.tag, {adresseAusPunkt,kurzLinkPunkt}) comme zielVon.
F-02 MINEURE : src/lib/geld.js:653 `const l=km2*sd.verbrauch/100` : Verbrauch vidé (App.jsx:12469 écrit "") → 0 l et 0 € écrits ; l'écran prend 8 l/100. Correction : (+sd.verbrauch||8).
Banc : src/__tests__/audit-flotte-1111/calcfuelweek-treffpunkt-und-verbrauch.rouge.test.js
H3 MAJEURE (ancien constat REVUE-1111 H3, encore présent) : src/lib/rechteKatalog.js:105 `standard: ["master", "fuhrpark"]` pour sonder.fuehrerschein_pflegen ; la migration 20261111308000 donne ce droit à chefin. Au premier démarrage ou hors ligne, la GF est refusée côté client. Correction : ["master","fuhrpark","chefin"]. Banc : anciens-A41bis-H3.rouge.test.js (bloc H3).

