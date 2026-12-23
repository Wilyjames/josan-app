# Klicks in der Stadt, Produktion h96k (58eb38969ba), 23.12.2026, 15:09

Für C2-PLAN-BILD und C2-VITESSE. Compte test Geschäftsführung, 1440 × 900, sans frein. Outil : `$S/prod/handy/prod-klick-profil.mjs` (profil CPU + longtask du cadre et de l'app). Seulement des noms de fonctions et des nombres. La machine de mesure était chargée (charge ≈ 10 sur 4 cœurs) : les durées absolues sont trop hautes, les parts sont justes.

**Ce que ça montre**
1. L'app derrière la ville travaille sur le même fil pendant qu'on clique : React de l'app (`vendor-start`, `wo`, `ku`, `Ou`) prend 0,7 s au clic « Simulation » et 0,4 s au clic « Vorschau » ; `geteilt-spaet HPt` 0,2 s au clic « Verlauf » ; `App-…`, `geteilt-…` (calculs de la semaine) à chaque lecture. En « Vorschau », le plus long blocage est de 1,6 s et il ne vient pas de la page.
2. Dans la page : `tafelR` (561 ms sur six clics), `rand` 234, `lageMass` 226, `zeitleiste` 197, `werte` 155, `schilder` 92.
3. `setItem` 76 ms, ramasse-miettes 519 ms : beaucoup d'objets faits et jetés.
4. Tailles : `RE` 787 276 caractères, `ZUSATZ` 1 329 486 ; 1 272 nœuds, dont 612 dans la ville.

**Proposition** : tant que la ville est ouverte en plein cadre, l'app derrière ne se redessine pas (elle garde son dernier état et rattrape à la fermeture), et ses calculs de semaine passent par le Worker.

```
Stadt offen nach 4.1 s
Größen (Zeichen, Einträge): {"RE":[787276,16],"ZUSATZ":[1329486,14],"dom":1272,"svg":612}

## Haus Einsatzleitung · Klick 1285 ms · neues Bild 1942 ms · Blöcke 11, längster 339 ms, zusammen 1792 ms
  selbst: 54 ms tafelR · direkt-8f5cde7f.js:5297 | 50 ms wo · vendor-start-CYXCK95W.js:18 | 41 ms zeitleiste · direkt-8f5cde7f.js:1277 | 28 ms PerformanceObserver.observe.entryTypes · (Browser):1 | 28 ms werte · direkt-8f5cde7f.js:1249 | 25 ms (ohne Namen) · (Browser):0 | 24 ms (ohne Namen) · (Browser):2 | 21 ms (ohne Namen) · direkt-8f5cde7f.js:4283
  mit Kindern: 214 ms malen · direkt-8f5cde7f.js:5299 | 167 ms (ohne Namen) · direkt-8f5cde7f.js:877 | 167 ms (ohne Namen) · direkt-8f5cde7f.js:852 | 167 ms zeig · direkt-8f5cde7f.js:852 | 82 ms oeffnen · direkt-8f5cde7f.js:5330 | 82 ms oeffnen · direkt-8f5cde7f.js:6537 | 82 ms ortOeffnen · direkt-8f5cde7f.js:5331 | 82 ms (ohne Namen) · direkt-8f5cde7f.js:6677 | 78 ms gu · vendor-start-CYXCK95W.js:18 | 78 ms cd · vendor-start-CYXCK95W.js:18 | 78 ms ne · vendor-start-CYXCK95W.js:11 | 78 ms tafelR · direkt-8f5cde7f.js:7109 | 77 ms ku · vendor-start-CYXCK95W.js:18 | 77 ms Ou · vendor-start-CYXCK95W.js:18

## Modus Verlauf · Klick 747 ms · neues Bild 1188 ms · Blöcke 52, längster 327 ms, zusammen 6042 ms
  selbst: 181 ms HPt · geteilt-spaet-xxRsoCC4.js:1365 | 91 ms (garbage collector) · (Browser):0 | 90 ms ae · geteilt-spaet-xxRsoCC4.js:1365 | 80 ms rand · direkt-8f5cde7f.js:6422 | 50 ms Blob · (Browser):0 | 44 ms getAttribute · (Browser):0 | 36 ms szene · direkt-8f5cde7f.js:912 | 33 ms oneLine · (Browser):8428
  mit Kindern: 329 ms ae · geteilt-spaet-xxRsoCC4.js:1365 | 267 ms A · Host-DMBHCA8x.js:2 | 239 ms HPt · geteilt-spaet-xxRsoCC4.js:1365 | 239 ms gib · geteilt-spaet-xxRsoCC4.js:1365 | 239 ms i.<computed> · Host-DMBHCA8x.js:2 | 239 ms O · Host-DMBHCA8x.js:2 | 216 ms act · direkt-8f5cde7f.js:6539 | 216 ms act · direkt-8f5cde7f.js:6662 | 216 ms act · direkt-8f5cde7f.js:1590 | 216 ms (ohne Namen) · direkt-8f5cde7f.js:6677 | 208 ms modus · direkt-8f5cde7f.js:5333 | 208 ms act · direkt-8f5cde7f.js:6602 | 208 ms act · direkt-8f5cde7f.js:5639 | 208 ms befReich · direkt-8f5cde7f.js:5480

## Modus Simulation · Klick 1728 ms · neues Bild 2014 ms · Blöcke 38, längster 719 ms, zusammen 7142 ms
  selbst: 162 ms tafelR · direkt-8f5cde7f.js:5297 | 150 ms (garbage collector) · (Browser):0 | 113 ms fetch · (Browser):0 | 97 ms Amt · geteilt-CzIfvRaP.js:71 | 73 ms Omt · geteilt-CzIfvRaP.js:71 | 72 ms eSe · App-CbJgApw5.js:872 | 61 ms Ar · geteilt-CzIfvRaP.js:7 | 56 ms rand · direkt-8f5cde7f.js:6422
  mit Kindern: 704 ms ne · vendor-start-CYXCK95W.js:11 | 692 ms gu · vendor-start-CYXCK95W.js:18 | 692 ms cd · vendor-start-CYXCK95W.js:18 | 668 ms ku · vendor-start-CYXCK95W.js:18 | 668 ms Ou · vendor-start-CYXCK95W.js:18 | 663 ms jc · vendor-start-CYXCK95W.js:18 | 651 ms wo · vendor-start-CYXCK95W.js:18 | 651 ms H · vendor-start-CYXCK95W.js:18 | 608 ms modus · direkt-8f5cde7f.js:5333 | 608 ms act · direkt-8f5cde7f.js:6602 | 608 ms act · direkt-8f5cde7f.js:5639 | 608 ms act · direkt-8f5cde7f.js:6539 | 608 ms act · direkt-8f5cde7f.js:6662 | 608 ms act · direkt-8f5cde7f.js:1590

## Modus Vorschau · Klick 4245 ms · neues Bild 4632 ms · Blöcke 68, längster 1567 ms, zusammen 13642 ms
  selbst: 163 ms (garbage collector) · (Browser):0 | 102 ms checkVisibility · (Browser):0 | 69 ms O7e · geteilt-CzIfvRaP.js:71 | 69 ms ant · geteilt-CzIfvRaP.js:71 | 55 ms K7e · geteilt-CzIfvRaP.js:71 | 52 ms hu · vendor-start-CYXCK95W.js:18 | 49 ms tafelR · direkt-8f5cde7f.js:5297 | 48 ms elementsFromPoint · (Browser):0
  mit Kindern: 420 ms gu · vendor-start-CYXCK95W.js:18 | 389 ms (ohne Namen) · vendor-start-CYXCK95W.js:18 | 383 ms ld · vendor-start-CYXCK95W.js:18 | 383 ms id · vendor-start-CYXCK95W.js:18 | 383 ms od · vendor-start-CYXCK95W.js:18 | 365 ms jc · vendor-start-CYXCK95W.js:18 | 365 ms ku · vendor-start-CYXCK95W.js:18 | 365 ms Ou · vendor-start-CYXCK95W.js:18 | 361 ms H · vendor-start-CYXCK95W.js:18 | 354 ms wo · vendor-start-CYXCK95W.js:18 | 290 ms modus · direkt-8f5cde7f.js:5333 | 290 ms act · direkt-8f5cde7f.js:6602 | 290 ms act · direkt-8f5cde7f.js:5639 | 290 ms act · direkt-8f5cde7f.js:6539

## Modus Jetzt · Klick 3332 ms · neues Bild 3540 ms · Blöcke 18, längster 415 ms, zusammen 3084 ms
  selbst: 273 ms tafelR · direkt-8f5cde7f.js:5297 | 139 ms lageMass · direkt-8f5cde7f.js:1024 | 75 ms schilder · direkt-8f5cde7f.js:1094 | 74 ms zeitleiste · direkt-8f5cde7f.js:1277 | 66 ms (ohne Namen) · (Browser):0 | 56 ms werte · direkt-8f5cde7f.js:1249 | 55 ms rand · direkt-8f5cde7f.js:6422 | 45 ms getTextAlternativeInternal · (Browser):3829
  mit Kindern: 608 ms malen · direkt-8f5cde7f.js:5299 | 377 ms (ohne Namen) · direkt-8f5cde7f.js:877 | 377 ms (ohne Namen) · direkt-8f5cde7f.js:852 | 377 ms zeig · direkt-8f5cde7f.js:852 | 366 ms modus · direkt-8f5cde7f.js:5333 | 366 ms act · direkt-8f5cde7f.js:6602 | 366 ms act · direkt-8f5cde7f.js:5639 | 366 ms act · direkt-8f5cde7f.js:6539 | 366 ms act · direkt-8f5cde7f.js:6662 | 366 ms act · direkt-8f5cde7f.js:1590 | 366 ms befReich · direkt-8f5cde7f.js:5480 | 366 ms ACT.<computed> · direkt-8f5cde7f.js:5481 | 366 ms (ohne Namen) · direkt-8f5cde7f.js:6677 | 302 ms tafelR · direkt-8f5cde7f.js:7109

## Haus Baustellen · Klick 837 ms · neues Bild 839 ms · Blöcke 4, längster 129 ms, zusammen 382 ms
  selbst: 108 ms showModal · (Browser):0 | 90 ms (garbage collector) · (Browser):0 | 37 ms (ohne Namen) · (Browser):5814 | 26 ms shouldSkipForTextMatching · (Browser):5302 | 18 ms (ohne Namen) · (Browser):0 | 13 ms querySelectorAll · (Browser):0 | 13 ms w · Host-DMBHCA8x.js:2 | 11 ms normalizeWhiteSpace · (Browser):464
  mit Kindern: 120 ms zeigen · direkt-8f5cde7f.js:5549 | 120 ms bs · direkt-8f5cde7f.js:5586 | 120 ms ACT.zahl · direkt-8f5cde7f.js:5606 | 120 ms act · direkt-8f5cde7f.js:6602 | 120 ms act · direkt-8f5cde7f.js:5639 | 120 ms act · direkt-8f5cde7f.js:6539 | 120 ms act · direkt-8f5cde7f.js:6662 | 120 ms act · direkt-8f5cde7f.js:1590 | 120 ms (ohne Namen) · direkt-8f5cde7f.js:6677 | 114 ms fenster · direkt-8f5cde7f.js:5325 | 13 ms w · Host-DMBHCA8x.js:2 | 13 ms wecken · Host-DMBHCA8x.js:2 | 10 ms (ohne Namen) · index-BalsgTud.js:30 | 10 ms (ohne Namen) · index-BalsgTud.js:22

## zusammen, selbst
561 ms tafelR · direkt-8f5cde7f.js:5297
519 ms (garbage collector) · (Browser):0
234 ms rand · direkt-8f5cde7f.js:6422
226 ms lageMass · direkt-8f5cde7f.js:1024
203 ms (ohne Namen) · (Browser):0
197 ms zeitleiste · direkt-8f5cde7f.js:1277
181 ms HPt · geteilt-spaet-xxRsoCC4.js:1365
164 ms fetch · (Browser):0
155 ms werte · direkt-8f5cde7f.js:1249
108 ms showModal · (Browser):0
104 ms Amt · geteilt-CzIfvRaP.js:71
102 ms checkVisibility · (Browser):0
99 ms O7e · geteilt-CzIfvRaP.js:71
92 ms schilder · direkt-8f5cde7f.js:1094
90 ms ae · geteilt-spaet-xxRsoCC4.js:1365
88 ms ant · geteilt-CzIfvRaP.js:71
76 ms setItem · (Browser):0
73 ms Omt · geteilt-CzIfvRaP.js:71
72 ms eSe · App-CbJgApw5.js:872
71 ms computeAriaRole · (Browser):3551
70 ms getImplicitAriaRole · (Browser):3433
66 ms elementsFromPoint · (Browser):0
61 ms Ar · geteilt-CzIfvRaP.js:7
56 ms requestAnimationFrame · (Browser):0
56 ms getAttribute · (Browser):0
```
