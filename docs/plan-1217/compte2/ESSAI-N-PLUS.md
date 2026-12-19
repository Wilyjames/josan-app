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

### ② `reprise/c2-rouges-base-1219` @ `ad4ec5687a` (⊃ `f7855771c0`) — 6 conflits
| fichier | résolution |
|---|---|
| `src/modules/v2/ansicht/Teile.jsx` l.6 | union des imports : ligne de n + `import { v2ZugangAn, ZUGANG_CSS } from "./zugang.js";` (0 ligne ajoutée) |
| `src/modules/v2/ansicht/lage/V2LageVoll.jsx` l.23 | union des imports : ligne de n + `import { v2ZugangAn, ZUGANG_LAGE_CSS } from "../zugang.js";` (0 ligne ajoutée) |
| `src/modules/v2/propagation/zyklus.js` | version ① (zyklus-pur : `./wirkungRegeln.js`) ; **et** `propagation/__tests__/zyklus-1219.test.js` remis à ① aussi (fusionné sans conflit, mais il testait le correctif de ②, `spur.niveau`, qui n'est plus là) |
| `src/modules/v2/zeit/__tests__/zeit.test.js` hunk 1 (Leitstand, ReglerSeite) | n (mêmes cibles + `warum/kachelWeg.js`, `BedingungenLibell.jsx`) |
| `src/modules/v2/zeit/__tests__/zeit.test.js` hunk 2 | union : lignes de n (MeinZwillingD1, quartiere, FallNacht, FallEinheiten) + `"src/hooks/useC2Quellen.js": ["ansicht/kanal/chatHost.js"]` de ② |
| fichenIndex.json, schalterManifest.json, REGISTRE | scripts |

### ③ `reprise/c2-recette-an-1219` @ `a256184cca` — 1 conflit
| fichier | résolution |
|---|---|
| `src/modules/v2/zeit/__tests__/zeit.test.js` (bloc useC2Quellen) | ligne de ② (`"src/hooks/useC2Quellen.js": ["ansicht/kanal/chatHost.js"]`, règle de convergence) ; le reste de ③ gardé (table `module`, etc.). La ligne `V2_HOSTS[ReglerSeite].push("ansicht/zwilling/V2Zwilling.jsx")` de ③ est retirée : n la déclare déjà dans la liste (doublon). zeit.test : 33/33 UTC. |

### ④ `reprise/c2-pilot-p3-1219` @ `cc7e048099` — 2 conflits
| fichier | résolution |
|---|---|
| `src/modules/v2/ansicht/pilotbranche/PilotBranche.jsx` (corps de `PilotBranche`) | union : jour `tag` et dépendance `[echt, stand, tag]` de B-P1 (relecture-c2-ecrans, via ①) + `p3Schalter`/`p3` et `brancheModell({…, befunde, p3Quellen})` de ④ (+2 lignes, fichier c2). Bancs pilot-branche-1219 13/13, relecture-pilot-branche-1219 2/2 (UTC). |
| fichenIndex.json | script |

**Conflit de sens (sans marqueur)** : `pilot/__tests__/pilot-p3-1219.test.jsx` est vert sur sa branche (16/16) mais **rouge après fusion (8/16)** :
la pose n contient `50749f54ae` (B, « PILOT cohérence ») qui ajoute un 5e motif de suspension `pilotErzeugtAkt` à `pilot1218.js AUSSETZ_GRUENDE`.
`p3Messung.js` ne mesure que 4 motifs → `nichtGemessen` = 5 au lieu de 4, et 2 « nicht gemessen » au lieu de 1. Correctif c2 (voir tableau des rouges).

### ⑤ `reprise/c2-168-appelant-1219` @ `9b3f90e410` — 1 conflit
| fichier | résolution |
|---|---|
| fichenIndex.json | script |

### ⑥ `reprise/c2-kontinuitaet-experte-1219` @ `552a36ae5a` — 3 conflits
| fichier | résolution |
|---|---|
| `src/modules/v2/ansicht/zwilling/BueroEcht.jsx` (imports) | union : `bueroTor.js` (garde 403, via ①) + `kontinuitaet.js` / `Kontinuitaet.jsx` (⑥) |
| `src/modules/v2/ansicht/zwilling/V2Zwilling.jsx` (modes unternehmen / karte) | union : les deux lignes de n/① (`reel ? <UnternehmenEcht/> : …`, `reel ? <KarteEcht/> : …`) + la ligne `<Fachleute …/>` de ⑥ |
| fichenIndex.json | script |

Bancs zwilling (UTC) après ⑥ : d2 21/21, 403-c2 8/8, finition 15/15, audit 14/14, suite 14/14, reel 24/24, graphe 17/17, kontinuitaet-experte 28/28, echt 16/16.

### ⑦ `reprise/c2-zugang-c1-1219` @ `0e97524152` — 5 conflits
Deux clés d'accessibilité se croisent : `concept:v2_zugang_1219` (②, rouges-base) et `concept:v2_zugang_c1_1219` (⑦). Les deux sont gardées.
| fichier | résolution |
|---|---|
| `src/modules/v2/ansicht/Teile.jsx` l.6–9 | union des imports (`zugang.js` de ② ; `ZugangC1Stil` de ⑦ sur la ligne 7) ; `V2Stil = () => <><style>{v2ZugangAn() ? V2E_CSS + ZUGANG_CSS : V2E_CSS}</style><ZugangC1Stil /></>` (les deux clés AUS : même `<style>`, `ZugangC1Stil` rend null) |
| `src/modules/v2/ansicht/lage/V2LageVoll.jsx` l.14 | union des imports : `ArbeitsstandMarke` (n) + `lageKetteStil` (⑦) |
| `src/modules/v2/ansicht/lage/V2LageVoll.jsx` l.127 | `style={v2ZugangAn() ? undefined : lageKetteStil()}` (② AN → la feuille ZUGANG ; sinon ⑦ : AN → feuille c1, AUS → `LAGE_KETTE_ALT`, le style d'avant à l'octet) |
| `src/modules/v2/ansicht/__tests__/_c2-maquette-gemeinsam.js` (add/add) | version de n/① (contrôle de date AAAA-MM-JJ en plus ; règle « h » qui ignore `key: "24h"`) |
| fichenIndex.json, schalterManifest.json, REGISTRE | scripts |

### ⑧ (en plus) `reprise/c2-rouges-pose-n-1219` @ `1b0bcb74f4` (F54 `8642a057a3` + t12 + pilot-173-174) — 1 conflit
| fichier | résolution |
|---|---|
| `src/modules/v2/pilot/__tests__/pilot-173-174.test.js` (phase pilot) | ⑧ : `von: 10` (6 clés C2 + 4 Lage du compte 1 ajoutées au plan par ⑧) |

Après ⑧ : pilot-173-174 16/17 — 4 fiches arrivées par ④⑤⑥⑦ n'ont pas de clé dans `pilot/plan.js` : `concept-v2-pilot-p3-1219`, `concept-v2-neuberechnen-1219`,
`concept-v2-kontinuitaet-experte-1219`, `concept-v2-zugang-c1-1219` (voir rouges).

### ⑨ (en plus) `reprise/c2-r10-503600-n-1219` (F55) — **pas poussée** au moment de l'essai (ls-remote vide) : non fusionnée.
