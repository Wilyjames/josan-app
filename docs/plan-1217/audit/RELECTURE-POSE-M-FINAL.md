# RELECTURE-POSE-M-FINAL (F51, COORDINATION 2) — 19.12.2026, 00:40 Berlin

Tête relue : `reprise/pose-1218-m` @ **e94a98fb28** (diff contre `cea0b203ea` seulement, 9 + 2 fusions, 14 commits utiles).
Branche : `reprise/c2-relecture-pose-m-final-1219` (créée depuis la pose m ; ajoute 2 bancs it.fails et ce rapport, aucun fichier de la pose m modifié).
Paie : aucun fichier de paie dans le diff, aucun ouvert. Épingles : aucune touchée. Zones F40/F45 : aucune touchée (rien d'aggravé, preuves non refaites).

## Verdict

**1 bug BLOQUANT** (rouge dans un banc existant), 1 bug mineur (non bloquant). Tout le reste fait ce qu'il annonce.

| Commit | Verdict | Preuve | Gravité | Bloque la prod |
|---|---|---|---|---|
| 76a0f941e5 P audit-gesten (fusion d8af6a4cf4) | **BUG** : ajoute `,.v2e-knopf[aria-disabled="true"]` (33 car.) à `V2E_CSS` (`src/modules/v2/ansicht/stil.js:34`) **sans clé** → toute page V2 change à l'octet | `warum-dossier-aus-1218.test.jsx` : 4/4 à cea0b203ea et à 76a0f941e5^, **1/4** à 76a0f941e5 et à la tête (longueur 15915 → 15948, +33), UTC et Berlin. Banc `src/__tests__/c2-relecture-pose-m-final-1219/stil-ohne-schluessel.test.js` (it.fails ; contre-épreuve : rouge à cea0b203ea) | haute (règle « clé AUS = octet », rouge) | **OUI** |
| 76a0f941e5 (même commit, V2Zwilling.jsx) | OK : `<button disabled>` → `<span aria-disabled>`, audit-gesten ① vert ; contre-épreuve : remettre le bouton → audit-gesten rouge | — | remarque : `aria-disabled` sur un `<span>` sans `role` n'est pas annoncé par les lecteurs d'écran | non |
| 1118ecc255 QUELLEN lookbehind (fusion af6b7389e8) — InnenAnsicht « gefahr » | **BUG mineur** : la réécriture n'est PAS exactement égale. Effacer « teilweise gestoppt » mange aussi le « t » final d'un mot « gefahr » collé devant (fehlt, gesperrt, defekt, storniert, gestoppt) | fuzz 300 000 chaînes : 2 236 écarts, **tous** de cette forme (« fehlteilweise gestoppt » : ancien = gefahr, nouveau = non). Banc `src/__tests__/c2-relecture-pose-m-final-1219/gefahr-gleich-angeklebt.test.js` (it.fails) | basse (texte collé, pas rencontré en allemand courant) | non |
| 1118ecc255 / f2434b4a77 / 89ca6594d4 — sicht.js `NIE` | OK : égal (seul usage `.test`, sans drapeau g) ; fuzz 300 000 : 0 écart ; contre-épreuve `[^\p{L}\d]` → banc rouge | — | — | non |
| 1118ecc255 — kriseFinition `festSatz`, `inWorten` | OK : égal. fuzz 300 000 + 800 000 : 0 écart pour des ids sans `$` (seule différence : un id contenant `$&`/`$1`, l'ancien l'interprétait comme motif de remplacement, le nouveau l'écrit tel quel — plus juste, ids réels A/B/C). Contre-épreuves (retirer `vor`) → banc rouge | — | — | non |
| HOTFIX iOS, garde | OK : **0** `(?<!` / `(?<=` dans src hors `__tests__` et `.json` ; garde-statique vert ; contre-épreuve littéral → rouge. Build factice à d25b2dccd9 : 156 assets, 0 hôte réel ; 1 seul lookbehind dans dist (`geteilt-spaet`), voir remarque R1 | — | — | non |
| dc2813a832 / 89ca6594d4 ROUGES pose-cloud alte-assets | OK : guard → alte-assets → wrangler, staging et prod, comme package.json ; `set -euo pipefail` : un échec de reprise arrête la publication ; le script retire ce qu'il avait repris pour le staging avant la prod (`aufraeumen`). Contre-épreuve : retirer la ligne produktion → banc rouge | — | remarque R2 | non |
| e6fca1e540 PLANSPIEL-2 lot6 quartiere | OK : exception nommée et verrouillée sur `quartiere.js → v2/kern/zeit.js` (berlinTeile seul). Contre-épreuves : 2e import kern, import modell → rouge | — | — | non |
| 44e489cab9 TERRAIN b6bis ③ | OK : migration 20261218520000 l.44 et l.48 lisent state:wa / wa_ohne et passent au juge `bestaetigung_offen_anwesend` (l.75), comme annoncé. Contre-épreuve : retirer la ligne → rouge | — | — | non |
| d3716ab3db TERRAIN fiches « **Profil** : » | OK : 10 fiches, allemand, aucune ville, aucun motif, aucun montant ; registre-recette-1218 vert | — | — | non |
| b208e89f60 P ergebnis-1218 ① | OK : liste exacte (V2Zwilling.jsx seul), rendu sous `suite && ergebnis` (V2Zwilling.jsx:100). Contre-épreuve : un autre importeur → rouge | — | — | non |
| b1c98ba0d1 q9 ② `_spezial.js` | OK : 9 tailles → palier le plus proche, égalité → le plus grand (vérifié avec l'échelle FS d'app-bauen) | — | — | non |
| 4e6dca33b8 / 19d8d4f304 PLANSPIEL-2 q9 + schrift | OK : paliers et replis justes (1.75rem → 5xl par égalité, 1.25rem → 2xl) ; q9-textes-garde et design.schrift-einheitlich verts | — | — | non |
| 2ba599541c SELBST selbst-zeit (bancs) | OK : semis à midi Berlin. Contre-épreuve partielle : l'ancien banc passe à 23:38 UTC — la fenêtre de faute est plus étroite que dit (≈ 23:00–23:30 UTC pour −30 min), le correctif reste juste | — | — | non |
| edd4db4d98 DOSSIER K6-abdeckung | OK : 99 vers un pas existant, 0 absent ; abdeckung-1217 vert | — | — | non |

Interface (diff entier) : aucun `<select>`, aucun px sauf 1px, aucun « h ».

## Remarques (hors diff ou sans faute)

- **R1 (préexistant, hors diff)** : deux motifs avec lookbehind vivent dans des générés (`planspiel1215/lesen/fiche.gen.json`, `host/planspiel.gen.js` : `(?<!« )ohne Hebel…`, `(?<!dem )(?<!laut )\b(?:Sakra|SAKRA) vor Ort\b`) et sont compilés à l'exécution sous `try/catch` (`hilfe/ficheSaeubern.js:31`, `planspiel.gen.js:14963`). Pas d'écran blanc, mais sur iOS < 16.4 ces deux filtres « maquette ≠ prod » sont **silencieusement ignorés**. Le garde statique ne voit ni les `.json` ni un lookbehind construit par concaténation (contre-épreuve : `new RegExp("(?<" + "!a)b")` dans src → garde vert).
- **R2** : la pose cloud doit joindre josan-cockpit.de et le staging workers.dev pour reprendre les anciens assets ; sinon elle s'arrête avant wrangler (voulu, mais à savoir dans un conteneur au réseau limité).

## Bancs joués (chaque fichier seul, --maxWorkers=1, UTC et Europe/Berlin)

lookbehind-gleich-1218, sicht-ohne-lookbehind-1218, garde-statique (hf-ios), b6bis-wa-leser-garde, pose-cloud-alte-assets, lot6-konvergenz-1218, ergebnis-1218, zwilling-d2-1218, zwilling-suite-1218, keine-paie, registre-recette-1218, audit-gesten-und-gardes, q9-textes-garde-1213, design.schrift-einheitlich, innen-ansicht, ansicht-spezial, abdeckung-1217, selbst-faelle-1217-pglite, selbst-faelle-2-1218-pglite, warum-dossier-aus-1218, + mes 2 it.fails.
Tous verts sauf **warum-dossier-aus-1218 (rouge, bug bloquant ci-dessus)** ; mes 2 bancs : « 1 expected fail » chacun.

## BESOIN COMPTE 1

1. **P** (bloquant) : retirer `,.v2e-knopf[aria-disabled="true"]` de `V2E_CSS` ; styler le `<span>` de V2Zwilling.jsx autrement (style en ligne ou règle posée seulement sous la clé de la suite). Puis retirer mon banc `stil-ohne-schluessel.test.js` (il deviendra rouge, c'est voulu).
2. QUELLEN (non bloquant) : rendre `gefahr` exactement égal : tester les autres mots sur la chaîne d'origine, et « gestoppt » seul en écartant les occurrences précédées de « teilweise » (boucle `matchAll(/gestoppt/gi)` + `slice(Math.max(0, i - 10), i).toLowerCase() !== "teilweise "`). Puis retirer `gefahr-gleich-angeklebt.test.js`.
3. PLANSPIEL / QUELLEN (R1) : réécrire les 2 motifs des générés sans lookbehind, et étendre le garde aux `.gen.json` / `.gen.js` lus par `new RegExp`.
