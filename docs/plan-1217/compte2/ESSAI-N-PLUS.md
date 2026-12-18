# ESSAI-N-PLUS — fusion à blanc des branches c2 sur la pose n (lot interne I45, COORDINATION 2)

19.12.2026. Fenêtre C2-ESSAI-N-PLUS. Branche : `reprise/c2-essai-n-plus-1219`. **C'est un essai, pas une pose.**
Pour : B (compte 1). B peut reprendre cette branche telle quelle, ou rejouer l'ordre ci-dessous.

Départ : `origin/reprise/pose-1218-n-essai` @ `d740a110be` (contient `de296ca9b4`).
Aucun fichier de paie ouvert. Générés régénérés par leur script :
`node scripts/zwilling-fichen-index.mjs` (fichenIndex.json), `node scripts/messung-schalter-manifest.mjs` (schalterManifest.json),
`node scripts/v2-registre/registre.mjs` (REGISTRE-LIVRAISON.md).

## Fusions, conflits et résolutions

### ① `reprise/c2-integration-1219` @ `3fe2e0148c` — 13 conflits
| fichier | résolution |
|---|---|
| `docs/schalter/ETAT-CIBLE.json` | union par (quelle, cle) : n contient déjà les 435 entrées d'integ (443 ⊃ 435), en-tête identique → version n à l'octet |
| `src/modules/tagesbericht/__tests__/vertretung-pglite.test.js` (NACH) | union triée : 447 (n) ∪ 436 (integ) = 447 → version n à l'octet |
| `src/__tests__/design.klassen-existieren.test.js` | n (sa ligne contient celle d'integ + les feuilles Planspiel `innen/ansicht`, `_spezial`, `liste/stil`) |
| `src/modules/v2/ansicht/V2Krise.jsx` l.13 | une seule ligne d'imports : n + `import { fristenDazu } …` d'integ (union, 0 ligne ajoutée) |
| `src/modules/v2/ansicht/V2Vergleich.jsx` l.13 | une seule ligne d'imports : n (`trancheVergleichDazu`) + `import { mitBerichtZeile } …` d'integ (union, 0 ligne ajoutée) |
| `docs/schalter/concept-v2-audit-10-4-1219.md` (add/add) | integ (suite I28) |
| `docs/schalter/concept-v2-pilot-1218.md` | integ : Profil (écran Pilot monté par integ) et Rückweg (PilotBrancheTor) sont ceux de l'arbre fusionné ; le Rückweg de n (« aucun importeur ») n'est plus vrai après ① |
| `docs/schalter/concept-v2-bestaetigung-verantwortlich-1219.md` (add/add) | n (F37 intégré par la fenêtre P dans KriseChronik, plus de patch) |
| `ansicht/verantwortlich/KriseVerantwortlich.jsx` (add/add) | code d'integ (correctif B-V1 : focus rendu au bouton, `useRef`) + en-tête de n (l.3 et l.8 : « branché par la fenêtre P ») |
| `ansicht/verantwortlich/__tests__/bestaetigung-verantwortlich-1219.test.jsx` (add/add) | n (banc sur le vrai KriseChronik intégré, base `cea0b203ea`) |
| `ansicht/verantwortlich/__tests__/bestaetigung-verantwortlich-1219-chromium.test.js` (add/add) | n (vrai KriseChronik) |
| `zwillingRegler/leitstand/fichenIndex.json` | script |
| `zwillingRegler/messung/schalterManifest.json` | script |
| `docs/v2-1216/REGISTRE-LIVRAISON.md` (pas en conflit, mais périmé après fusion) | script |
