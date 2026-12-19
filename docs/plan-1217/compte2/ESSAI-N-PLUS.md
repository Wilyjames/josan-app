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

## Bilan des fusions
8 fusions (① → ⑦ + ⑧ rouges-pose-n) ; **30 conflits, 30 résolus** (① 13, ② 6, ③ 1, ④ 2, ⑤ 1, ⑥ 3, ⑦ 5, ⑧ 1). F55 (`c2-r10-503600-n-1219`) pas encore poussée.
Conflits de sens sans marqueur, trouvés aux bancs : `pilot-p3-1219` (5e motif de B), `pilot-1218` (p3Messung importe pilot1218), `zeit.test` et `architektur-16-1-2` (neuBewertung168 de ⑤).

## Contrôles sur la tête de l'essai (`d0fb2150d5` + ce document)
- **keine-paie** : 351/351 UTC, 351/351 Europe/Berlin ; grep `failed|skipped|:: *$` vide.
- **Graphe paie** (`node scripts/c2-paie/graphe.mjs --check --base origin/reprise/pose-1218-n-essai`) : 53 chaînes, **0 fautive**. Aucun fichier de paie ouvert.
- **hf-ios** : garde-statique 3/3, regex-ohne-lookbehind 16/16, kompat-polyfills 9/9, UTC et Berlin.
- **Bancs**, chaque fichier seul, `--maxWorkers=1`, UTC puis Europe/Berlin (mêmes résultats dans les deux fuseaux) :
  - les 45 bancs de CONTROLE-POSE-N : la liste n'est pas écrite dans le rapport ; reconstituée = 37 bancs du delta déjà sur n + les 7 nommés au § 4a
    (lot6-konvergenz, warum-dossier-aus, architektur-16-1-2, sicht-1218, t12-etat-cible-pglite, keine-paie, c2-fichen pruefen) = **44 fichiers : 33 verts, 11 rouges** ;
  - les 42 bancs nouveaux du delta : **36 verts, 6 rouges** ;
  - en plus, trouvé en vérifiant les écrans zwilling : `ergebnis-1218` rouge.
  - Rouges déjà rouges sur la pose n pure (`d740a110be`, UTC) : c2-fichen, chiffres-einsatz, sicht-1218, montages-c2, liste-karte, warum-dossier-aus, architektur-16-1-2, pilot-173-174, zeit.test.
- **Build factice** (11 variables `VITE_SUPABASE_*` = `https://faux.supabase.co`, `npx vite build`) : OK, **161 assets** (≤ 400), hôtes supabase dans dist : `faux.supabase.co` seul
  (+ `bank.supabase.co`, sentinelle de test dans une liste d'hôtes refusés, pas un hôte réel) → **0 hôte réel**.

## Rouges qui restent (18)
| # | banc | cause | propriétaire | fenêtre qui le corrige |
|---|---|---|---|---|
| 1 | `pilot/__tests__/pilot-p3-1219.test.jsx` (8/16) | pose n (`50749f54ae`, B) ajoute le 5e motif `pilotErzeugtAkt` à `pilot1218.js` ; `p3Messung.js` n'en mesure que 4 → 5 « nicht gemessen » au lieu de 4 | c2 | C2-PILOT-P3 (mesurer `pilot_erzeugt_akt`, ou le dire « nicht gemessen » et ajuster le banc) |
| 2 | `pilot/__tests__/pilot-1218.test.js` (1/16) | `pilot/p3Messung.js` (④) importe `pilot1218.js` ; la liste des importeurs autorisés n'a que PilotBranche.jsx et branche.js | c2 | C2-PILOT-P3 (ajouter p3Messung.js à la liste, avec sa raison) |
| 3 | `pilot/__tests__/pilot-173-174.test.js` (1/17) | 4 fiches sans clé dans `pilot/plan.js` SCHLUESSEL : pilot-p3, neuberechnen, kontinuitaet-experte, zugang-c1 (arrivées par ④⑤⑥⑦ après ⑧) | c2 | C2-ROUGES-POSE-N (4 clés au plan ; revoir `von: 10`) |
| 4 | `scripts/c2-fichen/__tests__/pruefen.test.js` (1/7) | 5 fiches avec manque : « Rückweg : App identisch » (bestaetigung-verantwortlich, kontinuitaet-experte, neuberechnen, zugang-c1) ; « was in der Datenbank bleibt » (ressource-rueckkehr) | c2 | C2-ROUGES-POSE-N (compléter les 5 fiches) |
| 5 | `v2/zeit/__tests__/zeit.test.js` (1/33) | `zeit/neuBewertung168.js` (⑤) importe `src/lib/schalterKarte.js` et `anschluss/neuberechnen.js` (→ dossier → autopilotRessourcen) : le module zeit doit rester pur | c2 | C2-168-APPELANT (sortir neuBewertung168 de zeit/, ou injecter la clé et le calcul) |
| 6 | `v2/architektur/__tests__/architektur-16-1-2.test.js` (2/97) | (a) arête `zeit/neuBewertung168.js → anschluss/neuberechnen.js` (⑤) ; (b) arête `ressourcen → personal` (`ressourcen/rueckkehr.js` F30, déjà sur n) non écrite au §1b | c2 | (a) C2-168-APPELANT ; (b) C2-RESSOURCE-RETOUR (porte ou §1b à jour) |
| 7 | `anschluss/__tests__/sicht-1218.test.js` (1/17) | `ansicht/zwilling/echt.js` et `ansicht/zwilling/reel.js` lisent echt/lage hors LAUF_LESER (rouge aussi sur n, integ, rouges-base) | c2 (liste dans `anschluss/sicht.js` = zone compte 1) | C2-ROUGES-POSE-N : passer par la porte unique ; sinon BESOIN COMPTE 1 (V2-RACCORD) : les 2 fichiers dans LAUF_LESER avec raison |
| 8 | `ansicht/__tests__/montages-c2-1219.test.jsx` (1/8) | `V2LageKopf.jsx` : 6 lignes changées > 4 contre la base `9f927aafe1` (lignes complétées par V2-MZ lot C du compte 1 dans n) ; vert sur integ seule | c2 | C2-ROUGES-POSE-N (base du banc = pose n, ou compter les lignes compte 1 à part) |
| 9 | `karte/__tests__/liste-karte-1219.test.jsx` (1/9) | rendu Lage clé AUS ≠ V2LageVoll « d'avant » (la base du banc ne connaît pas les ajouts de n) ; vert sur integ seule | c2 | C2-LISTE-KARTE (base = pose n) |
| 10 | `karte/__tests__/liste-karte-1219-chromium.test.js` (2/4) | même cause que 9, dans Chromium | c2 | C2-LISTE-KARTE |
| 11 | `warum/__tests__/warum-dossier-aus-1218.test.jsx` (3/4) | empreinte sha256 du rendu AUS figée sur rouges-base seule (15915 o) ; arbre fusionné : 15948 o (ajouts de n et integ dans la Lage) ; vert sur rouges-base seule | c2 | C2-ROUGES-BASE (refiger l'empreinte sur la tête fusionnée, après revue du diff de rendu) |
| 12 | `chiffres-einsatz-1215.test.jsx` (1/20) | `src/legacy/App.jsx` ≠ la base du banc (App.jsx changé dans n par le compte 1) ; sur n : 2 rouges, ② en règle 1 | c2 | C2-ROUGES-BASE (base du banc = pose n ; styles.js, § 4b n°5) |
| 13 | `v2/__tests__/paie-garde-graphe-1219.test.js` (1/5) | contre `pose-1217-l` : `src/__tests__/vitesse-1218/week-einsaetze-gemerkt.test.js` (banc du compte 1) importe `src/lib/woche.js` en direct. Contre pose n : 0 fautive | c2 | C2-PAIE-GARDE (base du banc = pose n ; la chaîne est un banc du compte 1, pas une modification de paie — **ne pas** l'exclure) |
| 14 | `ansicht/__tests__/zugang-1219.test.jsx` (1/7) | `ansicht/stil.js` et `lage/stil.js` ≠ ceux de pose-1217-l (changés par pose m P `76a0f941e5`, pose n) | c2 | C2-ZUGANG (base = pose n) |
| 15 | `zugangc1/__tests__/zugang-c1-aus-1219.test.jsx` (1/4) | empreintes AUS figées sur pose m ; lageVoll a changé (ajouts de n, ②, ⑦) | c2 | C2-ZUGANG-C1 (refiger sur la tête fusionnée) |
| 16 | `inverse/__tests__/inverse-reel-1219.test.jsx` (1/20) | « V2Vergleich.jsx inchangé » : n (`trancheVergleichDazu`) et integ (`mitBerichtZeile`) ont complété sa ligne d'imports | c2 | C2-INVERSE-REEL (base = pose n) |
| 17 | `inverse/__tests__/doublon-strategie-1219.test.js` (1/11) | la copie de comparaison de `zwilling/echt.js` (partie Strategie) a divergé : `3482bb771c` (fix:v2_wochen_montag_1218) dans n | c2 | C2-INVERSE-REEL (reprendre la copie de n) |
| 18 | `ergebnis/__tests__/ergebnis-1218.test.jsx` (1/5) | « aucun fichier hors ergebnis/ n'importe l'écran » : 2 bancs c2 l'importent (`rechte-v2-weitere-1219.test.jsx`, `c2-zugang-1219-chromium.test.jsx`) | compte 1 (banc) | BESOIN COMPTE 1 (P) : ignorer les `__tests__` dans ce compte ; sinon c2 : les 2 bancs passent par V2Zwilling |

Totaux : **18 rouges — c2 17, compte 1 1** (le 7 a une ligne possible en zone compte 1, compté c2).
Aucun rouge ne touche la paie ; aucun ne change l'app clé AUS hors des bancs « à l'octet » dont la base est ancienne (9, 10, 11, 14, 15, 16, 17).

## Pour B (compte 1)
Reprendre `reprise/c2-essai-n-plus-1219` (tête poussée), ou rejouer l'ordre ① → ⑧ ci-dessus sur la pose n avec les mêmes résolutions.
Points à regarder en premier : V2Krise/V2Vergleich/Teile/V2LageVoll (une ligne d'imports chacune, 0 ligne ajoutée), zyklus.js = ①, deux clés zugang gardées.

## Reprise 2 (têtes à jour envoyées par la COORDINATION 2)
Fusionnées sur `7e0e41d19a`, dans cet ordre :
- ⑤' `c2-168-appelant-1219` @ `1e0c4e75f3` (neuBewertung168 pur) — 0 conflit.
- ②' `c2-rouges-base-1219` @ `aaa9e835d5` — 0 conflit.
- ⑧' `c2-rouges-pose-n-1219` @ `85864e4dd9` — 0 conflit.
- ⑨ `c2-r10-503600-1219` @ `e5598fdc15` (F55 ; la branche s'appelle `…-1219`, pas `…-n-1219`) — 6 conflits :
  | fichier | résolution |
  |---|---|
  | `docs/schalter/ETAT-CIBLE.json` | union par (quelle, cle) : n ⊇ F55 → version de l'essai |
  | `vertretung-pglite.test.js` (NACH) | union triée : 447 ∪ 446 = 447 → version de l'essai |
  | `src/lib/zwilling/__tests__/g6-inverse-gardes-1204-pglite.test.js` (SANS_AUCH) | union triée : + `20261219503600_v2_chat_ereignis.sql` (F55) |
  | `src/__tests__/design.klassen-existieren.test.js` | version de l'essai (les `lesen()` de F55 ⊆ ceux de l'essai) |
  | fichenIndex.json, schalterManifest.json (+ REGISTRE) | scripts |
- `c2-recette-an` 8ac46e10ac : déjà dans l'essai (via ③) ; ligne chatHost.js de rouges-base gardée.
- ⑩ `c2-stil-cle-1219` @ `3c916207e1` (F53) — 5 conflits, résolution de STIL-CLE (= déjà celle de ⑦ dans l'essai) :
  | fichier | résolution |
  |---|---|
  | `ansicht/Teile.jsx` | essai : `V2Stil = () => <><style>{v2ZugangAn() ? V2E_CSS + ZUGANG_CSS : V2E_CSS}</style><ZugangC1Stil /></>` + les 2 imports |
  | `ansicht/lage/V2LageVoll.jsx` | essai : `style={v2ZugangAn() ? undefined : lageKetteStil()}` + les 2 imports |
  | `pilot/plan.js` | essai (les clés de F53 ⊆ celles de l'essai) |
  | fichenIndex.json, schalterManifest.json (+ REGISTRE) | scripts |

### Contrôles après la reprise 2 (tête `00328b401a` + ce paragraphe)
- keine-paie 351/351 UTC + Berlin ; graphe paie contre pose n (`e1a1bffb40` à ce moment) : 54 chaînes, **0 fautive** ; hf-ios garde-statique 3/3 et lookbehind 16/16 ;
  t12-etat-cible 6/6, g6-inverse-gardes 10/10, vertretung-pglite 24/24 ; build factice 161 assets, 0 hôte réel.
- **Devenus verts** : `zeit.test` 33/33, `architektur-16-1-2` 97/97 (les deux arêtes ont disparu, y compris ressourcen → personal), `neuberechnen-1219` 13/13, `purete-168-1219` 17/17.
  → les rouges **5** et **6** du tableau sont réglés.
- **Restent 16 rouges**, mêmes causes qu'au tableau (n° 1–4, 7–18), UTC et Berlin identiques. pilot-173-174 : toujours les 4 fiches sans clé ; c2-fichen : toujours les 5 fiches.
  Totaux : **16 rouges — c2 15, compte 1 1** (ergebnis-1218).
- La pose n a avancé à `e1a1bffb40` pendant l'essai : **non fusionnée** ici (l'essai part de `d740a110be`).

---

# ESSAI-N-PLUS 2 — recalage sur la pose n `e1a1bffb40` (branche `reprise/c2-essai-n-plus-2-1219`)

Demandé par la COORDINATION 2 le 19.12 vers 01:00 UTC. Pose n vérifiée par ls-remote : **`e1a1bffb40`** (101 commits de plus que `d740a110be`).
Têtes du moment : integration **`ca2878e495`** (⊃ rouges-base `aaa9e835d5`, paie-jsx, bancs-paie-coupe, einmal-pur, garde-hotes, preuves-lignes, solveur-reprise, faisable-rouge…),
rouges-base `aaa9e835d5`, recette-an `a256184cca`, pilot-p3 `cc7e048099`, 168-appelant **`1e0c4e75f3`** (remplace `9b3f90e410`), kontinuitaet `552a36ae5a`,
zugang-c1 **`c6ed9a0a3b`**, rouges-pose-n **`85864e4dd9`** (finale), stil-cle `3c916207e1`. F55 : non prise (fenêtre F55-RESTE en cours).
« reprise essai 1 » = résolution recopiée du commit de l'essai 1, après contrôle que ni n ni la branche n'ont changé ce fichier depuis.

### ①₂ `c2-integration-1219` @ `ca2878e495` — 19 conflits
| fichier | résolution |
|---|---|
| ETAT-CIBLE.json | union par (quelle, cle) : n (458 entrées… en-tête n) ⊇ integ → n |
| vertretung-pglite.test.js (NACH) | union triée 458 ∪ 436 = 458 → n |
| design.klassen-existieren.test.js | n (lesen() d'integ ⊆ n) |
| V2Krise.jsx l.13 | n + `import { fristenDazu } …` (union, 0 ligne ajoutée) — comme essai 1 |
| V2Vergleich.jsx l.13 | n + `import { mitBerichtZeile } …` — comme essai 1 |
| Teile.jsx l.6 | n + `import { v2ZugangAn, ZUGANG_CSS } from "./zugang.js";` (rouges-base est maintenant dans integ) — comme ② de l'essai 1 |
| lage/V2LageVoll.jsx l.23 | n + `import { v2ZugangAn, ZUGANG_LAGE_CSS } …` — comme ② de l'essai 1 |
| zeit.test.js (2 hunks) | hunk 1 : n ; hunk 2 : union (lignes de n + ligne `useC2Quellen.js → ansicht/kanal/chatHost.js`) — comme ② de l'essai 1 |
| concept-v2-audit-10-4-1219.md, concept-v2-pilot-1218.md | integ — reprise essai 1 |
| concept-v2-bestaetigung-verantwortlich-1219.md, bestaetigung-verantwortlich-1219(.test.jsx, -chromium.test.js) | n — reprise essai 1 |
| verantwortlich/KriseVerantwortlich.jsx | code integ (B-V1) + en-tête n — reprise essai 1 |
| **nouveau** `scripts/c2-403/scan.mjs` (add/add) | fusion 3 voies sur la base F46 `62c3588f92` : gardes client de n (ROUGES 403 : `clientGarden`, `istClientGarde`) + options `branche`/`gegen` et `tabNamen` d'integ (C2-403-C2) ; seule ligne en conflit : la signature de `scannen`, prise d'integ (⊇) |
| **nouveau** `scripts/c2-403/__tests__/c2-403-scan.test.mjs` (add/add) | fusion 3 voies sur `62c3588f92`, sans conflit : monde sans `fix_403_rest` (n) + mutations C2-MUTATION-BANCS (integ) |
| **nouveau** `v2/kanal/__tests__/zwei-tabs-c2-server-1219-pglite.test.js` (add/add) | fusion 3 voies sur `3ad87d1cc7` : = n (patch C2-PATCHS-SQL 07 appliqué par DOSSIER, `it`/`it.fails` inversés ; integ n'a rien changé depuis) |
| fichenIndex, schalterManifest, REGISTRE | scripts |

### ②₂ `c2-rouges-base-1219` @ `aaa9e835d5` — déjà dans integ `ca2878e495` (« Already up to date »).

### ③₂ `c2-recette-an-1219` @ `a256184cca` — 1 conflit (comme essai 1)
| zeit.test.js (bloc useC2Quellen) | ligne de rouges-base (`ansicht/kanal/chatHost.js`) ; reste de ③ ; `V2_HOSTS[ReglerSeite].push(V2Zwilling)` de ③ retiré (doublon) |

### ④₂ `c2-pilot-p3-1219` @ `cc7e048099` — 2 conflits
| PilotBranche.jsx | union B-P1 (jour `tag`) + P3 — reprise essai 1 (`d85438f145`) |
| fichenIndex.json | script |

### ⑤₂ `c2-168-appelant-1219` @ `1e0c4e75f3` (neuBewertung168 pur) — 1 conflit
| fichenIndex.json | script |

### ⑥₂ `c2-kontinuitaet-experte-1219` @ `552a36ae5a` — 3 conflits
| BueroEcht.jsx, V2Zwilling.jsx | union garde 403 + Fachleute — reprise essai 1 (`610cef91f5`) |
| fichenIndex.json | script |

### ⑦₂ `c2-zugang-c1-1219` @ `c6ed9a0a3b` (nouvelle tête : ZUGANG-C1 **sans ligne dans Teile.jsx**, `ZugangC1Stil` monté écran par écran) — 7 conflits
Les deux clés restent : `concept:v2_zugang_1219` (rouges-base, via integ) et `concept:v2_zugang_c1_1219`.
| fichier | résolution |
|---|---|
| `Teile.jsx` | **pas de conflit** : reste la version rouges-base (`V2Stil = () => <style>{v2ZugangAn() ? V2E_CSS + ZUGANG_CSS : V2E_CSS}</style>`). La résolution STIL-CLE de l'essai 1 (`<ZugangC1Stil />` dans V2Stil) **ne s'applique plus** : zugang-c1 ne passe plus par Teile. |
| `V2Dossier.jsx` l.11 | union des imports : n (`ArbeitsstandMarke`) + `import { ZugangC1Stil } …` (le rendu `<V2Stil /><ZugangC1Stil />` arrive sans conflit) |
| `lage/V2LageVoll.jsx` l.14 | union des imports : n (`ArbeitsstandMarke`) + `import { lageKetteStil, ZugangC1Stil } …` |
| `lage/V2LageVoll.jsx` l.50 | `<V2Stil /><ZugangC1Stil /><style>{v2ZugangAn() ? V2L_CSS + ZUGANG_LAGE_CSS : V2L_CSS}</style>` (les deux) |
| `lage/V2LageVoll.jsx` l.127 | `style={v2ZugangAn() ? undefined : lageKetteStil()}` (comme essai 1) |
| `__tests__/_c2-maquette-gemeinsam.js` (add/add) | n (comme essai 1) |
| `zugangc1/__tests__/zugang-c1-1219-chromium.test.js`, `zugang-c1-planspiel-1219-chromium.test.js` (add/add) | fusion 3 voies sur `0e97524152`, sans conflit : `it.fails → it` de C2-PATCHS-JS (n) + bancs « pose m et pose n » de ZUGANG-ROUGES |
| fichenIndex, schalterManifest, REGISTRE | scripts |

### ⑧₂ `c2-rouges-pose-n-1219` @ `85864e4dd9` (finale) — 2 conflits
| fichier | résolution |
|---|---|
| `docs/schalter/ETAT-CIBLE.json` | union par (quelle, cle) : + 1 entrée de ⑧ (`read_from` `zwilling:chat_ereignis_1219`, t12) |
| `pilot/__tests__/pilot-173-174.test.js` | ⑧ : `von: 10` (comme essai 1) |

### ⑨₂ `c2-stil-cle-1219` @ `3c916207e1` — 4 conflits
| fichier | résolution |
|---|---|
| `lage/V2LageVoll.jsx` (2 hunks) | essai (⑦₂ ⊇ stil-cle : même feuille `v2ZugangAn()`, plus `ZugangC1Stil` et `lageKetteStil()`) |
| `pilot/plan.js` | essai (clés de stil-cle ⊆ essai) |
| fichenIndex, schalterManifest, REGISTRE | scripts |
`Teile.jsx` : pas de conflit (stil-cle = rouges-base sur ce fichier).

### ⑩₂ `c2-integration-1219` @ `4c34e80f29` (PRÊT 14 : + `c2-paie-jsx-1219` @ `907ad3d40c`, PAIE-JSX v2) — 0 conflit ; générés vérifiés par script.
F55 : non prise (F55-RESTE en cours).

### Liste CONTROLE (écrite ici, demande de la COORDINATION 2)
Liste reconstituée en essai 1 : 37 bancs du delta déjà présents sur n `58cd803f58` + 7 nommés au § 4a de POSE-N-DELTA-C2 = **44 fichiers** ;
plus les **42 bancs nouveaux** du delta ; plus `ergebnis-1218` et les 3 bancs hf-ios. Chaque fichier seul, `--maxWorkers=1`, UTC puis Europe/Berlin.

<details><summary>44 bancs CONTROLE</summary>

- `scripts/c2-fichen/__tests__/pruefen.test.js`
- `src/__tests__/c2-langsam-1219/langsam-daumen-1219-chromium.test.js`
- `src/__tests__/chiffres-einsatz-1215/chiffres-einsatz-1215.test.jsx`
- `src/__tests__/design.klassen-existieren.test.js`
- `src/__tests__/m2-t12/t12-etat-cible-pglite.test.js`
- `src/lib/__tests__/wache1-jede-tabelle-sagt-ihre-klasse.test.js`
- `src/modules/planspiel1215/host/pupitre/__tests__/lesen-pur-1218.test.js`
- `src/modules/tagesbericht/__tests__/vertretung-pglite.test.js`
- `src/modules/v2/__tests__/keine-paie.test.js`
- `src/modules/v2/anschluss/__tests__/lot6-konvergenz-1218.test.js`
- `src/modules/v2/anschluss/__tests__/maxalter-band-1219.test.js`
- `src/modules/v2/anschluss/__tests__/sicht-1218.test.js`
- `src/modules/v2/ansicht/__tests__/c2-zugang-1219-chromium.test.jsx`
- `src/modules/v2/ansicht/__tests__/montages-c2-1219.test.jsx`
- `src/modules/v2/ansicht/karte/__tests__/liste-karte-1219-chromium.test.js`
- `src/modules/v2/ansicht/karte/__tests__/liste-karte-1219.test.jsx`
- `src/modules/v2/ansicht/pilot/__tests__/pilot-ecran-1219.test.jsx`
- `src/modules/v2/ansicht/tafel/__tests__/tafel-1219.test.jsx`
- `src/modules/v2/ansicht/warum/__tests__/warum-dossier-aus-1218.test.jsx`
- `src/modules/v2/ansicht/zeit/__tests__/ecran-zeit-1219.test.jsx`
- `src/modules/v2/ansicht/zwilling/__tests__/buero-offen-1218-pglite.test.js`
- `src/modules/v2/ansicht/zwilling/__tests__/zwilling-audit-1218-chromium.test.js`
- `src/modules/v2/ansicht/zwilling/__tests__/zwilling-audit-1218.test.jsx`
- `src/modules/v2/ansicht/zwilling/__tests__/zwilling-d2-1218-chromium.test.js`
- `src/modules/v2/ansicht/zwilling/__tests__/zwilling-d2-1218.test.jsx`
- `src/modules/v2/ansicht/zwilling/__tests__/zwilling-echt-1218-chromium.test.js`
- `src/modules/v2/ansicht/zwilling/__tests__/zwilling-echt-1218.test.jsx`
- `src/modules/v2/ansicht/zwilling/__tests__/zwilling-suite-1218-chromium.test.js`
- `src/modules/v2/ansicht/zwilling/__tests__/zwilling-suite-1218.test.jsx`
- `src/modules/v2/architektur/__tests__/architektur-16-1-2.test.js`
- `src/modules/v2/kanal/__tests__/chat-ereignis-1219.test.jsx`
- `src/modules/v2/kanal/__tests__/einmal-1219.test.js`
- `src/modules/v2/pilot/__tests__/pilot-1218.test.js`
- `src/modules/v2/pilot/__tests__/pilot-173-174.test.js`
- `src/modules/v2/pilot/__tests__/population-1219.test.js`
- `src/modules/v2/propagation/__tests__/zyklus-1219.test.js`
- `src/modules/v2/ressourcen/__tests__/c2-ressourcen-1219.test.js`
- `src/modules/v2/stammqualitaet/__tests__/stammqualitaet-1219.test.jsx`
- `src/modules/v2/vergleich/__tests__/vergleich-r11-1219.test.js`
- `src/modules/v2/versprechen/__tests__/versprechen-1219.test.js`
- `src/modules/v2/zeit/__tests__/zeit-audit13-1219.test.js`
- `src/modules/v2/zeit/__tests__/zeit-genau-1219.test.js`
- `src/modules/v2/zeit/__tests__/zeit.test.js`
- `src/modules/v2/ziel/__tests__/rahmen-audit08-1219.test.js`

</details>

<details><summary>42 bancs nouveaux</summary>

- `scripts/c2-403/__tests__/c2-403-c2.test.mjs`
- `scripts/c2-403/__tests__/c2-403-scan.test.mjs`
- `scripts/c2-langue/__tests__/pruefen.test.js`
- `src/__tests__/c2-sicht-ma/sicht-ma-c2.test.jsx`
- `src/modules/v2/__tests__/paie-garde-graphe-1219.test.js`
- `src/modules/v2/anschluss/__tests__/maxalter-heiss-1219-browser.test.jsx`
- `src/modules/v2/ansicht/__tests__/c2-recette-an-1219-chromium.test.jsx`
- `src/modules/v2/ansicht/__tests__/zugang-1219.test.jsx`
- `src/modules/v2/ansicht/fristen/__tests__/fristen-8-3-8-4-1219.test.jsx`
- `src/modules/v2/ansicht/haus/__tests__/fragilitaet-fahrzeug-1219.test.js`
- `src/modules/v2/ansicht/haus/__tests__/ziel-haus-1219.test.js`
- `src/modules/v2/ansicht/inverse/__tests__/doublon-strategie-1219.test.js`
- `src/modules/v2/ansicht/inverse/__tests__/inverse-reel-1219.test.jsx`
- `src/modules/v2/ansicht/inverse/__tests__/relecture-inverse-1219.test.jsx`
- `src/modules/v2/ansicht/pilotbranche/__tests__/pilot-branche-1219.test.jsx`
- `src/modules/v2/ansicht/pilotbranche/__tests__/relecture-pilot-branche-1219.test.jsx`
- `src/modules/v2/ansicht/verantwortlich/__tests__/bestaetigung-verantwortlich-1219-chromium.test.js`
- `src/modules/v2/ansicht/verantwortlich/__tests__/bestaetigung-verantwortlich-1219.test.jsx`
- `src/modules/v2/ansicht/verantwortlich/__tests__/relecture-verantwortlich-fokus-1219-chromium.test.js`
- `src/modules/v2/ansicht/zugangc1/__tests__/zugang-c1-1219-chromium.test.js`
- `src/modules/v2/ansicht/zugangc1/__tests__/zugang-c1-aus-1219.test.jsx`
- `src/modules/v2/ansicht/zugangc1/__tests__/zugang-c1-planspiel-1219-chromium.test.js`
- `src/modules/v2/ansicht/zwilling/__tests__/kontinuitaet-experte-1219-chromium.test.js`
- `src/modules/v2/ansicht/zwilling/__tests__/kontinuitaet-experte-1219.test.jsx`
- `src/modules/v2/ansicht/zwilling/__tests__/relecture-graphe-1219.test.jsx`
- `src/modules/v2/ansicht/zwilling/__tests__/relecture-graphe-fokus-1219-chromium.test.js`
- `src/modules/v2/ansicht/zwilling/__tests__/zwilling-403-c2-1219.test.jsx`
- `src/modules/v2/ansicht/zwilling/__tests__/zwilling-graphe-1219-chromium.test.js`
- `src/modules/v2/ansicht/zwilling/__tests__/zwilling-graphe-1219.test.jsx`
- `src/modules/v2/ansicht/zwilling/__tests__/zwilling-reel-1219.test.jsx`
- `src/modules/v2/audit104/__tests__/audit-10-4.test.jsx`
- `src/modules/v2/audit104/__tests__/relecture-audit104-1219.test.jsx`
- `src/modules/v2/audit1820/__tests__/relecture-moteurs-1219.test.js`
- `src/modules/v2/auditreste/__tests__/audit-reste-1219.test.jsx`
- `src/modules/v2/kanal/__tests__/zwei-tabs-c2-1219.test.js`
- `src/modules/v2/kanal/__tests__/zwei-tabs-c2-server-1219-pglite.test.js`
- `src/modules/v2/pilot/__tests__/pilot-p3-1219.test.jsx`
- `src/modules/v2/propagation/__tests__/audit12-1219.test.js`
- `src/modules/v2/stammqualitaet/__tests__/relecture-stammqualitaet-1219.test.jsx`
- `src/modules/v2/zeit/__tests__/neuberechnen-1219.test.js`
- `src/modules/v2/ziel/__tests__/abwaegung-rang-1219.test.jsx`
- `src/modules/v2/ziel/__tests__/kreuz-8-1-1219.test.js`

</details>

### Contrôles de l'essai 2 (tête `a086a9024a` + ce document)
- **keine-paie** 367/367 UTC + Berlin ; **graphe paie** contre pose n : 64 chaînes, **0 fautive** ; **hf-ios** 3/3, 16/16, 9/9 ; t12 6/6.
- **Bancs** (liste ci-dessus, 90 fichiers, chacun seul, UTC puis Berlin) : **69 verts, 21 rouges**, mêmes dans les deux fuseaux.
- **Build factice** : 161 assets, 0 hôte réel (`faux.supabase.co` ; `bank.supabase.co` = sentinelle de test).
- La pose n a encore bougé pendant l'essai 2 : `c66236039a` (non prise ; l'essai 2 part de `e1a1bffb40`).

### Rouges : essai 1 (18) → essai 2 (21)
**Réglés (3)** : `zeit.test` (neuBewertung168 pur, ⑤₂) ; `chiffres-einsatz-1215` (vert) ; `architektur-16-1-2` pour ses 2 anciennes arêtes (neuBewertung168, ressourcen → personal) — mais rouge pour 3 nouvelles, voir n° 9.
**Toujours là (15)** : n° 1–4, 7–18 de l'essai 1 sauf 12 (chiffres-einsatz) → listés ci-dessous.
**Nouveaux (6, dont 5 qui viennent de la pose n `e1a1bffb40`)** : c2-zugang-chromium, zugang-c1-chromium, c2-recette-an-chromium, ziel-haus, architektur (arêtes nouvelles), einmal-1219.

| # | banc | cause | vient de | propriétaire | qui corrige |
|---|---|---|---|---|---|
| 1 | `pilot-p3-1219` (8/16) | 5e motif `pilotErzeugtAkt` de B non mesuré par `p3Messung.js` | fusion (sens) | c2 | C2-PAIE-JSX / C2-PILOT-P3 (PAIE-JSX v2 ne l'a pas réglé) |
| 2 | `pilot-1218` (1/16) | `p3Messung.js` importe `pilot1218.js`, absent de la liste des importeurs | fusion (sens) | c2 | idem |
| 3 | `pilot-173-174` (1/17) | 4 fiches sans clé dans `pilot/plan.js` : pilot-p3, neuberechnen, kontinuitaet-experte, zugang-c1 | c2 | c2 | C2-ROUGES-POSE-N |
| 4 | `c2-fichen pruefen` (1/7) | 5 fiches : « Rückweg : App identisch » (4) / « was in der Datenbank bleibt » (ressource-rueckkehr) | c2 | c2 | C2-ROUGES-POSE-N |
| 5 | `sicht-1218` (1/17) | `zwilling/echt.js`, `zwilling/reel.js` hors LAUF_LESER | c2 + liste compte 1 | c2 | C2-ROUGES-POSE-N, sinon BESOIN COMPTE 1 (V2-RACCORD) |
| 6 | `montages-c2-1219` (1/8) | V2LageKopf : lignes de V2-MZ (compte 1) comptées contre la base c2 | base ancienne | c2 | C2-ROUGES-POSE-N |
| 7 | `liste-karte-1219` (1/9) | rendu Lage AUS ≠ base ancienne | base ancienne | c2 | C2-LISTE-KARTE |
| 8 | `liste-karte-1219-chromium` (**4/4**, essai 1 : 2/4) | idem + scène Chromium | base ancienne + pose n | c2 | C2-LISTE-KARTE |
| 9 | `architektur-16-1-2` (1/97) | **nouvelles** arêtes `ausfuehrung → autonomie`, `dossier → autonomie, zeit` : `ausfuehrung/voreinstellung.js`, `dossier/voreinstellung.js` (C2-EINSTELLEN-B `a754e6b23f`, entrés par la pose n) ; rouge aussi sur n seule | pose n | c2 | C2-EINSTELLEN (porte ou §1b à jour) |
| 10 | `ziel-haus-1219` (1/12) | `ziel/voreinstellung.js` (C2-EINSTELLEN-A `3385d89e21`, entré par la pose n) appelle `zielSuche(` en direct ; vert sur integ seule | pose n | c2 | C2-EINSTELLEN (passer par `sucheFuer`) |
| 11 | `einmal-1219` (1/12) | graphe statique de l'original : 73 chemins « lohn » atteints (chemins lus seulement, aucun fichier de paie ouvert) ; rouge aussi sur integ `4c34e80f29` seule | integ | c2 | C2-EINMAL-PUR |
| 12 | `c2-recette-an-1219-chromium` (no tests) | la fiche `fix-ereignis-frist-vorwaerts-1219.md` (patch C2-PATCHS-SQL 07, entrée par la pose n) ne commence ni par `concept-` ni par `zwilling-` → `m` null au chargement | pose n | c2 | C2-RECETTE-AN (accepter `fix-`, ou filtrer) |
| 13 | `c2-zugang-1219-chromium` (19/19) | la scène ne se charge pas : `init_logic$17 is not a function` (ordre d'initialisation du paquet) ; **rouge aussi sur la pose n seule**, vert sur integ seule | pose n | à trancher : c2 (scène du banc) | C2-ZUGANG ; si la cause est un cycle d'import du compte 1 → BESOIN COMPTE 1 |
| 14 | `zugang-c1-1219-chromium` (9/9) | même cause (`window.__zeigen is not a function`) ; rouge aussi sur la pose n seule | pose n | idem | C2-ZUGANG-C1 |
| 15 | `warum-dossier-aus-1218` (3/4) | empreinte du rendu AUS figée sur rouges-base seule | base ancienne | c2 | C2-ROUGES-BASE |
| 16 | `paie-garde-graphe-1219` (1/5) | base pose-1217-l : banc vitesse du compte 1 → woche.js ; contre pose n : 0 fautive | base ancienne | c2 | C2-PAIE-GARDE (base = pose n, **sans** exclusion) |
| 17 | `zugang-1219` (1/7) | stil.js ≠ pose-1217-l | base ancienne | c2 | C2-ZUGANG |
| 18 | `zugang-c1-aus-1219` (1/4) | empreintes AUS figées | base ancienne | c2 | C2-ZUGANG-C1 |
| 19 | `inverse-reel-1219` (1/20) | V2Vergleich.jsx complété par n et integ | base ancienne | c2 | C2-INVERSE-REEL |
| 20 | `doublon-strategie-1219` (1/11) | copie de `zwilling/echt.js` (Strategie) divergée | base ancienne | c2 | C2-INVERSE-REEL |
| 21 | `ergebnis-1218` (1/5) | 2 bancs c2 importent l'écran Ergebnis | compte 1 (banc) | **compte 1** | BESOIN COMPTE 1 (P) |

**Totaux essai 2 : 21 rouges — c2 20, compte 1 1.** Aucun ne touche la paie.

### ⑪₂ `c2-sens-essai-n-1219` @ `5bfcb903e3` (C2-SENS-ESSAI-N, PRÊT inscrit) — 12 conflits
Branche partie de l'essai 1 (`7e0e41d19a`, pose n `d740a110be`) : la plupart des conflits sont des restes de l'essai 1 contre l'essai 2.
| fichier | résolution |
|---|---|
| `src/modules/v2/neubewertung/neuBewertung168.js` + `neubewertung/__tests__/neuberechnen-1219.test.js` (renommage `zeit/ → neubewertung/`) | **essai 2 : fichier gardé dans `zeit/`, version pure de 168 @`1e0c4e75f3`** (seul import : `./vertraege.js`), déjà verte sur zeit, architektur, neuberechnen et purete-168. Le déplacement de SENS règle le même rouge par un autre chemin ; les deux ensemble donnaient un fichier non pur hors de zeit/. `neubewertung/` supprimé. |
| `docs/schalter/concept-v2-neuberechnen-1219.md` (pas en conflit) | essai 2 (le texte de SENS parle de `neubewertung/`, qui n'existe plus ici) |
| `ARCHITEKTUR-16.md`, `architektur-16-1-2.test.js` | essai 2 (l'intégration récente n'a plus l'arête ressourcen → personal ; ziel → modell gardé) |
| `Teile.jsx`, `lage/V2LageVoll.jsx`, `ESSAI-N-PLUS.md` | essai 2 (SENS ne les modifie pas : versions de l'essai 1) |
| ETAT-CIBLE.json, NACH | union : essai 2 ⊇ SENS |
| fichenIndex, schalterManifest, REGISTRE | scripts |
**Pris de SENS** : `pilot/p3Messung.js` et `pilot-p3-1219.test.jsx` (5e motif « nicht gemessen » ; plus d'import de `pilot1218.js`), `docs/plan-1217/audit/SENS-ESSAI-N.md`, `besoins/sens-essai-n/README.md`.

### ⑫₂ `c2-sens-essai-n-1219` @ `16a26fc6fb` (suite : C2-DEFAUTS-ESSAI-N I72, « PRÊT 2 ») — 2 conflits
| fichier | résolution |
|---|---|
| `docs/schalter/concept-v2-zugang-c1-1219.md` (Rückweg) | essai 2 = ZUGANG-ROUGES I49 (`c6ed9a0a3b`) : empreintes par pose pure (m et n), `ZugangC1Stil` monté par V2LageVoll / V2Dossier ; le texte DEFAUTS décrit l'ancienne forme (V2Stil, base pose m seule) |
| `zugangc1/__tests__/zugang-c1-aus-1219.json` | essai 2 (une entrée par pose, format lu par le banc de I49) |
| générés | scripts |
Pris de DEFAUTS sans conflit : fiches kontinuitaet-experte / neuberechnen / ressource-rueckkehr, `pilot/plan.js` (+4 clés), bases de chiffres-einsatz, paie-garde-graphe, montages-c2, zugang-1219, liste-karte (+chromium), inverse-reel, doublon-strategie (+ `_zwillingEchtP.js`), patchs compte 1 dans `besoins/defauts-essai-n/`.
| `docs/schalter/concept-v2-zugang-c1-1219.md` (après bancs) | union : texte I49 + « App identisch (unverändert). » de DEFAUTS (c2-fichen : 3 → 2 manques) |

### Vérification « build réel » de `init_logic$17` (demande de la COORDINATION 2)
Sur la pose n du moment `c66236039a` (⊃ `e009364b97`) : `npx vite build`, toutes les `VITE_SUPABASE_*` à faux → OK, 144 js, 0 hôte réel.
Page servie (`python3 -m http.server` sur `dist/`), ouverte dans Chromium sous un nom d'hôte « staging » redirigé vers 127.0.0.1
(sur 127.0.0.1, le garde-fou `keinRueckfallAufProduktion` refuse de démarrer : normal). Démarrage : 0 pageerror, 0 erreur console ;
puis `import()` de **chacun des 143 morceaux JS** de `dist/assets` dans la page : **0 erreur, aucune trace d'`init_`**.
Même tête : `c2-zugang-1219-chromium` 19/19 rouges. **Verdict : banc cassé (paquet IIFE de la scène), pas l'app.**
Sonde : `/tmp/claude-0/s/949925453404/scratchpad/probe.cjs` (hors dépôt).

### Contrôles de l'essai 2 après SENS + DEFAUTS (tête `9187f4748c` + fiche zugang-c1)
- keine-paie 367/367 ; graphe paie 65 chaînes, 0 fautive ; hf-ios vert ; build factice 161 assets, 0 hôte réel.
- 90 bancs, UTC = Berlin : **75 verts, 15 rouges** (avant SENS/DEFAUTS : 69 / 21).
- Pose n à cet instant : `f07082ce10` (non prise). `c2-corrige-delta-n-1219` @ `a463b2d3c3` : non prise (pas de feu vert).

### Rouges : 21 → 15
**Devenus verts (6)** : pilot-p3 (17/17), pilot-1218 (16/16), zugang-1219 (7/7), inverse-reel (20/20), doublon-strategie (15/15), paie-garde-graphe (5/5).
| # | banc | cause aujourd'hui | propriétaire | qui |
|---|---|---|---|---|
| 1 | pilot-173-174 (1/17) | nouvelle fiche `concept-v2-perf-1219.md` (arrivée par l'intégration récente, lot solveur/perf) sans clé dans `pilot/plan.js` ; les 4 clés de DEFAUTS sont bien là | c2 | C2-INTEGRATION ou DEFAUTS |
| 2 | c2-fichen (1/7) | 2 manques, tous deux fiches du compte 1 : `concept-v2-bestaetigung-verantwortlich-1219.md` (patch `2-fiche-bestaetigung-rueckweg-compte1.patch`), `fix-ereignis-frist-vorwaerts-1219.md` (DB) | compte 1 | BESOIN COMPTE 1 |
| 3 | sicht-1218 (1/17) | porte unique à poser dans `anschluss/` | compte 1 | patch `3-porte-zwilling-sicht-compte1.patch` |
| 4 | warum-dossier-aus (3/4) | base livrée en patch `04-warum-dossier-aus-base.patch` (zone compte 1) | compte 1 | BESOIN COMPTE 1 |
| 5 | montages-c2-1219 (1/8) | correction DEFAUTS faite sur zugang-c1 `0e97524152` ; l'essai 2 a zugang-c1 I49 `c6ed9a0a3b` (montage par écran) → 3 hôtes comptés autrement | c2 | DEFAUTS + ZUGANG-ROUGES (accorder) |
| 6 | liste-karte-1219 (1/9) | même raison : base attendue de `3f90aad9e1` (I49) non retrouvée | c2 | idem |
| 7 | zugang-c1-aus-1219 (1/4) | empreintes I49 par pose pure (m, n `d740a110be`) : aucune pour la pose n actuelle | c2 | ZUGANG-ROUGES (`ZC1_AUS_SCHREIBEN` sur la pose n pure du moment) |
| 8 | liste-karte-1219-chromium (4/4) | `init_logic$17` (paquet de banc, pose n) | compte 1 | BESOIN COMPTE 1 (cycle kraftstoff) |
| 9 | c2-zugang-1219-chromium (19/19) | idem | compte 1 | idem |
| 10 | zugang-c1-1219-chromium (9/9) | idem | compte 1 | idem |
| 11 | c2-recette-an-1219-chromium (no tests) | fiche `fix-ereignis-frist-vorwaerts-1219.md` (préfixe `fix-`) | c2 | C2-RECETTE-AN |
| 12 | ziel-haus-1219 (1/12) | `ziel/voreinstellung.js` (EINSTELLEN-A, pose n) appelle `zielSuche(` en direct | c2 | C2-EINSTELLEN |
| 13 | architektur-16-1-2 (1/97) | arêtes `ausfuehrung → autonomie`, `dossier → autonomie, zeit` (voreinstellung.js d'EINSTELLEN-B, pose n) | c2 | C2-EINSTELLEN |
| 14 | einmal-1219 (1/12) | 73 chemins « lohn » atteints dans le graphe de l'original (rouge aussi sur integ seule) | c2 | C2-EINMAL-PUR |
| 15 | ergebnis-1218 (1/5) | 2 bancs c2 importent l'écran Ergebnis | compte 1 | BESOIN COMPTE 1 (P) |
**Totaux : 15 rouges — c2 8, compte 1 7** (dont 3 par la même cause `init_logic$17`).

**Décision COORDINATION 2 (19.12, 01:44 UTC)** : neuBewertung168 — d'accord : `168-purete` `1e0c4e75f3` est la version pure, déjà posée par le compte 1 (n°86) ;
le déplacement `neubewertung/` de SENS n'a plus d'objet.

---

# ESSAI-N-PLUS 3 — pose n figée à `f07082ce10` (branche `reprise/c2-essai-n-plus-3-1219`)

Pose n relevée par ls-remote au départ : **`f07082ce10`** (« fusion 113 »), figée pour tout l'essai 3.
Déjà dans cette pose : 168-appelant `1e0c4e75f3`, F55-reste `2fd7bb83ec` (et `5f84f0b08e`), base d'audit12-gf `e19e77461b`.
Têtes : integration **`16d58517dd`**, recette-an `a256184cca`, pilot-p3 `cc7e048099`, kontinuitaet `552a36ae5a`, zugang-c1 `c6ed9a0a3b`,
rouges-pose-n `85864e4dd9`, stil-cle `3c916207e1`, sens-essai-n `16a26fc6fb`, corrige-delta-n `a463b2d3c3`, audit12-gf `9430a45e28`, bancs-uniques `d6e8e83f61`.
« reprise essai 2 » = résolution recopiée de l'essai 2 : ni la pose n (`e1a1bffb40` → `f07082ce10`) ni la branche n'ont changé le fichier depuis.

### ①₃ `c2-integration-1219` @ `16d58517dd` — 27 conflits
| fichier | résolution |
|---|---|
| concept-v2-pilot-1218.md, c2-403-scan.test.mjs, design.klassen, vertretung-pglite (NACH), Teile.jsx, V2Krise.jsx, V2Vergleich.jsx, KriseVerantwortlich.jsx, bestaetigung-verantwortlich-1219(.test.jsx, -chromium), zwei-tabs-c2-server-pglite | reprise essai 2 (`53d3853261`) — 11 fichiers |
| ETAT-CIBLE.json | union (quelle, cle) : n ⊇ integ |
| concept-v2-audit-10-4-1219.md | n (montage fait par RACCORD sur c66236039a) + ligne « Suite I28 » d'integ |
| concept-v2-audit-18-20-1219.md, concept-v2-bestaetigung-verantwortlich-1219.md, concept-v2-modell-1218.md | n (textes posés par le compte 1 : patchs appliqués, Profil unique F56) |
| ARCHITEKTUR-16.md §5 | n (arêtes voreinstellung, rueckkehr) + « ziel → modell (c2-solveur …) » d'integ |
| architektur-16-1-2.test.js | n + `ziel: ["kern", "modell", "personal"]` d'integ → 97/97 |
| vergleich-r11-1219.test.js | n (A31 : V2Pilot.jsx, pilotDaten.js) + `pilotbranche/PilotBranche.jsx` d'integ → 10/10 |
| zeit.test.js | hunk 1 : n ; hunk 2 : union (lignes de n, dont `EntscheidungAnlegen.jsx`, + ligne useC2Quellen → chatHost) |
| lage/V2LageVoll.jsx l.23 | n + `import { v2ZugangAn, ZUGANG_LAGE_CSS } …` |
| ansicht/pilot/V2Pilot.jsx | union : imports A31 de n (`v2VergleichAn`, `pilotDaten`, `useAppStand`, `hatRecht`) + `PilotBrancheTor` d'integ ; rendu : `<ProfilPilotTor … vergleich/v2 />` (n) puis `<PilotBrancheTor karte heute={tag} ich={ich} />` (integ) |
| scripts/c2-403/scan.mjs (add/add) | 3 voies sur `62c3588f92` : gardes client de n (`GARDEN_DATEI`, `clientGarden`, `istClientGarde`) + options `branche`/`gegen`/`tabNamen` d'integ ; le filtre `a.datei !== GARDEN_DATEI` de n remis après le choix du front → banc 11/11 |
| audit104/HeuteZuerst.jsx, audit104/__tests__/audit-10-4.test.jsx (add/add) | **n** (le compte 1 a repris HeuteZuerst de `a256184cca` et l'a monté dans tagesbericht/index.js). La suite I28 + B-A1 d'integ (E-3/E-4 rendus par V2-MZ, `mitFristTag`, `heuteWoche`) n'est **pas** prise : 2 conflits de fond en 3 voies (API du bloc différente). → rouge, voir tableau. |
| fichenIndex, schalterManifest, REGISTRE | scripts |

### ③₃ `c2-recette-an-1219` @ `a256184cca` — 1 conflit
| zeit.test.js (bloc useC2Quellen) | comme essais 1 et 2 : ligne chatHost.js de rouges-base, push ReglerSeite retiré (doublon) |

### ④₃ `c2-pilot-p3-1219` @ `cc7e048099` — 2 conflits
| PilotBranche.jsx | reprise essai 2 (= essai 1 `d85438f145`) |
| fichenIndex | script |

### ⑥₃ `c2-kontinuitaet-experte-1219` @ `552a36ae5a` — 3 conflits
| BueroEcht.jsx, V2Zwilling.jsx | reprise essais 1 et 2 (`610cef91f5`) |
| fichenIndex | script |
(⑤ 168-appelant : déjà dans la pose n.)

### ⑦₃ `c2-zugang-c1-1219` @ `c6ed9a0a3b` — 7 conflits
| fichier | résolution |
|---|---|
| V2Dossier.jsx, zugang-c1-planspiel-1219-chromium.test.js | reprise essai 2 (`a671304855`) |
| lage/V2LageVoll.jsx | n (imports `ArbeitsstandMarke`, `glossarDazu` A30, `v2SichtbarFuerIch`) + `import { lageKetteStil, ZugangC1Stil }` ; `<V2Stil /><ZugangC1Stil /><style>{v2ZugangAn() ? … : V2L_CSS}</style>` ; `style={v2ZugangAn() ? undefined : lageKetteStil()}` (comme essai 2) |
| `_c2-maquette-gemeinsam.js` | n (la règle « h » réécrite SANS lookbehind par le compte 1, contrôle de date) |
| `zugangc1/__tests__/zugang-c1-1219-chromium.test.js` | 3 voies sur `0e97524152` : 2 conflits → n (RACCORD : style CALCULÉ de la liste, assembleur adapté) |
| fichenIndex, schalterManifest, REGISTRE | scripts |

### ⑧₃ `c2-rouges-pose-n-1219` @ `85864e4dd9` — 2 conflits
| ETAT-CIBLE.json | n (l’entrée `zwilling:chat_ereignis_1219` existe déjà dans n, texte du compte 1 gardé) |
| pilot-173-174.test.js | `von: 10` (consigne) |

### ⑨₃ `c2-stil-cle-1219` @ `3c916207e1` — 4 conflits
| V2LageVoll.jsx (2), plan.js | essai (⊇ stil-cle), comme essai 2 |
| générés | scripts |

### ⑩₃ `c2-sens-essai-n-1219` @ `16a26fc6fb` (SENS `5bfcb903e3` + DEFAUTS I72) — 18 conflits
| fichier | résolution |
|---|---|
| neubewertung/neuBewertung168.js + son banc (renommage) | **comme essai 2 et décision COORD** : version pure dans `zeit/` (celle de la pose n, 168 `1e0c4e75f3`) ; `neubewertung/` supprimé |
| concept-v2-neuberechnen-1219.md | n (chemins `zeit/`) + ligne **Rückweg** de DEFAUTS (« App identisch ») |
| concept-v2-zugang-c1-1219.md | reprise essai 2 (I49 + « App identisch ») |
| zugang-c1-aus-1219.json | essai (I49) |
| concept-v2-audit-10-4-1219.md, concept-v2-ressource-rueckkehr-1219.md | n (montage RACCORD ; phrase « En base : rien n'est écrit… rien ne reste » déjà posée par le compte 1) |
| ETAT-CIBLE (n ⊇), NACH (union 458) | union |
| Teile.jsx, V2LageVoll.jsx, `_c2-maquette-gemeinsam.js`, ARCHITEKTUR-16.md, architektur-16-1-2.test.js, zeit.test.js, ESSAI-N-PLUS.md | essai (SENS/DEFAUTS ne les changent pas : versions de l'essai 1) |
| générés | scripts |
Pris de SENS/DEFAUTS sans conflit : p3Messung + pilot-p3 (5e motif), plan.js (+4 clés), bases de bancs (chiffres-einsatz, paie-garde-graphe, montages, zugang-1219, liste-karte, inverse-reel, doublon-strategie), patchs `besoins/defauts-essai-n/`.

### ⑪₃ `c2-corrige-delta-n-1219` @ `a463b2d3c3` (I70, feu vert COORD) — 2 conflits (générés : scripts)
Pris : D-2 / D-3 (`zwilling/graph.js`, `Kontinuitaet.jsx`, `kontinuitaet.js`, `ReelModi.jsx`, `reel.js` et leurs bancs), relecture I64, patch D-1 dans `besoins/delta-n/`.
**Exclu (consigne COORD 02:07 : doublon de I94 AUDIT12-GF)** : la partie alarm-vorrang — `propagation/audit12.js` remis à l'essai,
`propagation/__tests__/alarm-vorrang-1219.test.js` et `docs/schalter/concept-v2-alarm-vorrang-1219.md` non pris, ligne `concept:v2_alarm_vorrang_1219` retirée de `pilot/plan.js`.

### ⑫₃ `c2-audit12-gf-1219` @ `9430a45e28` (I94) — 0 conflit (base pose n `e19e77461b`) ; générés vérifiés par script.

### ⑬₃ `c2-bancs-uniques-1219` @ `d6e8e83f61` (I90) — 2 conflits
| fichier | résolution |
|---|---|
| `maoptionen/__tests__/ma-optionen-1219.test.jsx` | BANCS-UNIQUES (preuve I77 : nos deux compléments, sans base figée) — c'est le banc retenu par I90 → 11/11 |
| `vergleich/__tests__/vergleich-r11-1219.test.js` | motif d'import de I77 (+ import nu et dynamique) ; liste attendue de l'essai (V2Pilot.jsx, pilotDaten.js, PilotBranche.jsx) → 10/10 |
| générés | scripts |

### Correctif de résolution (après bancs)
| architektur-16-1-2.test.js, ARCHITEKTUR-16.md §5 | `ressourcen → kern` seul : rouges-pose-n (`dddd250cef`) a retiré l’import de personal dans `rueckkehr.js` ; la ligne de n (avec personal) prise en ① était devenue fausse → 97/97 UTC et Berlin |

## Essai 3 — contrôles (tête `6de8eb466d` + ce document ; pose n figée `f07082ce10`)

### ⓪ BUILD RÉEL — `init_logic$17` dans l'app : **NON**
`npx vite build` (toutes les `VITE_SUPABASE_*` à faux) sur la tête de l'essai 3 → OK, 147 js, 0 hôte réel. Page servie, ouverte dans Chromium sous un hôte
« staging » : 0 pageerror, 0 erreur console ; `import()` de chacun des **145** morceaux JS : **0 erreur, aucune trace d'`init_`**.
(Même vérification faite avant sur la pose n `c66236039a` seule : 143 morceaux, 0 erreur.) Dans l'essai 3, les 3 bancs Chromium touchés
(c2-zugang, liste-karte, zugang-c1) sont **verts** : la pose n `f07082ce10` a réglé le cycle.

### Autres contrôles
- graphe paie contre `f07082ce10` : 64 chaînes, **0 fautive** ; hf-ios 4/4, 16/16, 9/9 ; build factice 163 assets, 0 hôte réel.
- **keine-paie : rouge 7 (UTC = Berlin), à part** :
  - 2 **préexistants sur la pose n seule** : `ansicht/zweiter/zweiterStand.js` (→ `lib/rechte.js` → `lohnKontoProfile.js`, A32 `be1e8b1155`) — **attendu I100** ;
    `audit104/HeuteZuerst.jsx` (version reprise par le compte 1) ;
  - 5 écrans c2 `.jsx` qui atteignent la paie par des fichiers partagés du compte 1 : `V2Fristen.jsx`, `fristenHost.jsx`, `InverseEcht.jsx`, `PilotBranche.jsx`
    (→ `anschluss/QuellenBand.jsx` → `fahrgemeinschaft/logic.js` → `lib/woche.js`) et `ReelModi.jsx` (→ `supabase.js` → `data/backendFlag.js` → `lib/lohnEntscheide1111.js`).
    Chemins seulement, aucun fichier de paie ouvert ; correctif = patchs PAIE-JSX pour le compte 1.
- 90 bancs, UTC = Berlin : **72 verts, 18 rouges** (architektur corrigé après coup : 97/97).

### Rouges : essai 2 (21) → essai 3 (18)
Devenus verts depuis l'essai 2 : pilot-p3, pilot-1218, zugang-1219, inverse-reel, doublon-strategie (SENS/DEFAUTS), architektur (rueckkehr), c2-zugang-chromium,
liste-karte-chromium, zugang-c1-chromium (cycle réglé dans la pose n). Nouveaux : keine-paie (voir plus haut), chiffres-einsatz, lot6-konvergenz, zeit-audit13,
relecture-audit104, audit-10-4 — tous entrés avec la pose n `f07082ce10` ou avec la reprise de HeuteZuerst par le compte 1.

| # | banc | cause | propriétaire | qui |
|---|---|---|---|---|
| 1 | keine-paie (7/419) | voir plus haut | compte 1 (2 + chaînes partagées) | I100 ; patchs PAIE-JSX |
| 2 | audit-10-4 (1/21) | `mz/V2MeinZwilling.jsx` ≠ pose : suite I28 (c2) contre HeuteZuerst repris par le compte 1 | c2 + compte 1 | fenêtre audit 10.4 + V2-MZ |
| 3 | relecture-audit104-1219 (4/4) | même divergence HeuteZuerst (API du bloc) | c2 + compte 1 | idem |
| 4 | pilot-173-174 (1/17) | 6 fiches sans clé au plan : auftrag-ein-fakt (A17, dans n), entscheidung-anlegen (A2, n), glossar (A30, n), perf, projekte-deckel… | c2 | DEFAUTS / INTEGRATION |
| 5 | c2-fichen (1/7) | 9 fiches `fix-*` du compte 1 (dans n) + concept-v2-auftrag-ein-fakt-1219 (A17) | compte 1 (9) + c2 (1) | BESOIN COMPTE 1 |
| 6 | zeit.test (1/33) | 5 imports v2 nouveaux du compte 1 non déclarés (innenMotor.jsx → quellen/anschluss, bestaetigung/hooks.js → quellen) | compte 1 | BESOIN COMPTE 1 (P) |
| 7 | lot6-konvergenz (1/?) | `bestaetigung/hooks.js` lit `v2/quellen/` en direct (pose n) | compte 1 | idem |
| 8 | zeit-audit13 (1/10) | `v2/quellen/widerspruchLage.js` importe `zeit/audit13.js` (pose n) | compte 1 | idem |
| 9 | chiffres-einsatz (1/20) | fichier interdit touché : `planspiel1215/lesen/innen/signalOhneAblauf.js` (pose n, P) | compte 1 | idem |
| 10 | paie-garde-graphe (1/5) | contre `d740a110be` : banc compte 1 `quellen-a15/bestaetigung-version-kette-1219.test.js` → woche.js ; `zweiterStand.js` → rechte.js | compte 1 | I100 + base à jour |
| 11 | sicht-1218 (1/17) | porte unique dans `anschluss/` | compte 1 | patch DEFAUTS n°3 |
| 12 | montages-c2-1219 (1/8) | DEFAUTS sur zugang-c1 `0e97` ≠ essai (I49) | c2 | DEFAUTS + ZUGANG-ROUGES |
| 13 | liste-karte-1219 (1/9) | idem | c2 | idem |
| 14 | zugang-c1-aus-1219 (1/4) | aucune empreinte pour la pose n actuelle | c2 | ZUGANG-ROUGES |
| 15 | c2-recette-an-chromium (no tests) | fiches `fix-*` (préfixe) | c2 | C2-RECETTE-AN |
| 16 | ziel-haus-1219 (1/12) | `ziel/voreinstellung.js` appelle `zielSuche(` en direct | c2 | C2-EINSTELLEN |
| 17 | einmal-1219 (1/12) | chemins « lohn » dans le graphe de l'original | c2 | C2-EINMAL-PUR |
| 18 | ergebnis-1218 (1/5) | 2 bancs c2 importent l'écran | compte 1 | BESOIN COMPTE 1 (P) |
**Totaux : 18 rouges — c2 8 (n° 4, 12–17), compte 1 8 (n° 1, 6–11, 18 ; dont keine-paie), partagés 2 (n° 2, 3).**
