# PAQUETS CHROMIUM c2 — la paie embarquée (I164d, compte 2, 19.12.2026, tête `pose-1218-n-essai` 56c0ca6bb7)

**Constat d'origine (I164c)** : `scripts/paie-garde.wache.mjs` ne voit pas les lectures du bundler (rolldown lit ses modules
en NATIF) ; un banc Chromium peut embarquer la paie dans son paquet avec « [wache] …, 0 paie ». **Recensement seulement :
aucun banc n'est corrigé ici.**

## Outil et méthode
- `src/__tests__/c2-paquet-1219/paquetOhnePaie.js` : les modules d'un paquet assemblé (régions `//#region <chemin>` et/ou
  liste de modules), testés par leur **NOM** avec `PAIE_NAME` (importé de `docs/ablaeufe-1216/dissection/d2-alt-spuren.mjs`,
  pas recopié). N'ouvre aucun fichier.
- `src/__tests__/c2-paquet-1219/buendelnOhnePaie.js` : assemble une scène avec le greffon **`paieHorsScene`** (AVANT toute
  lecture : un module dont le nom répond à PAIE_NAME devient un bouchon vide, sa région reste) + `shimMissingExports`.
  **Mesure sans lire la paie** : chaque module de paie que la scène tire est compté par son bouchon.
- Bancs recensés : les fichiers Chromium de la tête dont le commit d'AJOUT (`git log --diff-filter=A`) est d'auteur
  **COMPTE2** — 12. Pour chacun : la scène refaite de SES imports `src/…` (en espace de noms, tout gardé ; vsk-a : ceux de
  `_chromium-serie.js` + `_serie.jsx`), assemblée par `buendelnOhnePaie`, mesurée par `paquetOhnePaie`. Chargement node :
  le banc lancé tel quel sous `paie-garde.wache.mjs` (UTC). Mesure : `[wache] 268 lectures, 0 paie`.
- Un assemblage SANS bouchon des scènes qui tirent la paie n'a PAS été fait (il ferait lire la paie au bundler, hors de
  la vue du surveillant).

## Résultat — 12 bancs, 12 embarquent la paie
| banc (auteur de l'ajout : COMPTE2) | sous le surveillant | tire la paie par | régions | modules de paie | remède proposé |
|---|---|---|---|---|---|
| `scripts/c2-allumage-post-pose/post-pose.chromium.test.mjs` | refusé au chargement (lohn.js) | backendFlag.js, FaulerBildschirm.jsx, rechte.js, fixProfileSicht1216.js | 4441 | **54** | greffon paieHorsScene + shimMissingExports (la scène monte des écrans à hôte : la porte A61 est consultée) |
| `scripts/c2-sicht-ma-hors-v2/sicht-ma-hors-v2.chromium.test.mjs` | refusé au chargement (lohn.js) | backendFlag.js, FaulerBildschirm.jsx, rechte.js, fixProfileSicht1216.js | 1521 | **37** | greffon paieHorsScene + shimMissingExports (la scène monte des écrans à hôte : la porte A61 est consultée) |
| `scripts/c2-sicht-ma-tete/sicht-ma-tete.chromium.test.mjs` | refusé au chargement (lohn.js) | backendFlag.js, FaulerBildschirm.jsx, rechte.js, fixProfileSicht1216.js | 1676 | **37** | greffon paieHorsScene + shimMissingExports (la scène monte des écrans à hôte : la porte A61 est consultée) |
| `src/__tests__/c2-echt-rouges-1219/selbst-echt-10-6-chromium.test.js` | refusé au chargement (lohn.js) | backendFlag.js, FaulerBildschirm.jsx, rechte.js, fixProfileSicht1216.js, styles.js | 1418 | **37** | greffon paieHorsScene + shimMissingExports (la scène monte des écrans à hôte : la porte A61 est consultée) |
| `src/__tests__/c2-langsam-1219/langsam-daumen-1219-chromium.test.js` | refusé au chargement (lohn.js) | backendFlag.js, styles.js | 2009 | **37** | porte non concernée : carte par schalterLeserSetzen au lieu de backendFlag._readFromFuerBank, sans styles.js (ou greffon paieHorsScene) |
| `src/__tests__/c2-vsk-1219/vsk-a-1219-chromium.test.js` | refusé au chargement (lohn.js) | FaulerBildschirm, rechte.js, fixProfileSicht1216, backendFlag (via _chromium-serie.js) | 1583 | **37** | greffon paieHorsScene + shimMissingExports (la scène monte des écrans à hôte : la porte A61 est consultée) |
| `src/modules/v2/ansicht/__tests__/c2-recette-an-1219-chromium.test.jsx` | refusé au chargement (lohn.js) | backendFlag.js, FaulerBildschirm.jsx, rechte.js, fixProfileSicht1216.js, styles.js | 1650 | **37** | greffon paieHorsScene + shimMissingExports (la scène monte des écrans à hôte : la porte A61 est consultée) |
| `src/modules/v2/ansicht/__tests__/c2-zugang-1219-chromium.test.jsx` | refusé au chargement (lohn.js) | backendFlag.js, FaulerBildschirm.jsx, rechte.js, fixProfileSicht1216.js | 1692 | **37** | greffon paieHorsScene + shimMissingExports (la scène monte des écrans à hôte : la porte A61 est consultée) |
| `src/modules/v2/ansicht/karte/__tests__/liste-karte-1219-chromium.test.js` | refusé au chargement (lohn.js) | backendFlag.js, styles.js | 1478 | **37** | porte non concernée : carte par schalterLeserSetzen au lieu de backendFlag._readFromFuerBank, sans styles.js (ou greffon paieHorsScene) |
| `src/modules/v2/ansicht/verantwortlich/__tests__/relecture-verantwortlich-fokus-1219-chromium.test.js` | refusé au chargement (lohn.js) | backendFlag.js, styles.js | 1397 | **37** | porte non concernée : carte par schalterLeserSetzen au lieu de backendFlag._readFromFuerBank, sans styles.js (ou greffon paieHorsScene) |
| `src/modules/v2/ansicht/zwilling/__tests__/relecture-graphe-fokus-1219-chromium.test.js` | refusé au chargement (lohn.js) | backendFlag.js, styles.js | 1550 | **37** | porte non concernée : carte par schalterLeserSetzen au lieu de backendFlag._readFromFuerBank, sans styles.js (ou greffon paieHorsScene) |
| `src/modules/v2/ansicht/zwilling/__tests__/zwilling-graphe-1219-chromium.test.js` | refusé au chargement (lohn.js) | backendFlag.js, styles.js | 1550 | **37** | porte non concernée : carte par schalterLeserSetzen au lieu de backendFlag._readFromFuerBank, sans styles.js (ou greffon paieHorsScene) |

- **37** modules de paie à chaque fois (**54** pour post-pose, qui monte plus d'écrans) : `src/lib/lohn*`, `src/modules/lohn/**`,
  `woche.js`, `vertretungQuelle.js`, `AbwesenheitenView.jsx`, `styles/refonte/lohn.js`… (noms seulement, aucun contenu lu).
- `src/data/backendFlag.js` **seul** tire les 37 (bancs langsam, liste-karte, relecture-*, zwilling-graphe) ; les scènes qui
  remplissent la porte A61 (FaulerBildschirm, rechte.js, fixProfileSicht1216.js) aussi.
- **Chargement node** : les 12 sont refusés par le surveillant dès l'import (`lohn.js` : `src/styles.js` →
  `styles/refonte/index.js` → `styles/refonte/lohn.js`, ou la chaîne de `backendFlag.js`) — ils ne tournent pas sous la règle 07:44Z.

## Remèdes (à poser par chaque propriétaire de banc ; rien n'est modifié ici)
1. **Greffon `paieHorsScene` + `shimMissingExports`** (méthode de `besoins/I160e/banc/02` @ b538bce972 ; implémentation c2
   commune : `buendelnOhnePaie.js`) quand la scène monte des écrans qui consultent la porte A61 (hôtes `*Host.jsx` → `appFaul`,
   V2Ausfuehrung / EntscheidungAnlegen / V2Pilot → `appHatRecht` / `appMeineProfile`).
2. **Porte vide** quand la chaîne ne la consulte pas (exemple : banc I164c `c2-vergleich-ng-1219`, V2Vergleich) ; carte par
   `schalterLeserSetzen` (pas `backendFlag._readFromFuerBank`) ; pas de `src/styles.js` (l'écran V2 porte ses styles, `V2Stil`).
3. Dans tous les cas : le banc ajoute `paquetOhnePaie(paquet).paie` = `[]` (ou = ses bouchons) comme assertion.

## Preuve de l'outil
`src/__tests__/c2-paquet-1219/paquet-ohne-paie-1219.test.js` : scène I164c → 151 régions, 0 paie, 0 bouchon ;
contre-épreuve + FaulerBildschirm.jsx → 37 modules de paie détectés = exactement les bouchons ; UTC et Berlin, sous le
surveillant `[wache] 268 lectures, 0 paie`.
