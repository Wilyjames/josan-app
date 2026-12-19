# PATCHS EN CHAÎNE N2 : la chaîne rejouée sur la nouvelle tête de la pose n (C2-EN-CHAINE-N2, lot I80, 19.12.2026)

Suite de `PATCHS-EN-CHAINE-N.md` (lot I48, base d740a110be, @8742386ffa).

**Base** : `reprise/pose-1218-n-essai`. La tête a bougé deux fois pendant l'état des lieux (`ls-remote`) : 101168038d → c66236039a
→ **e009364b97**. Le lot est figé à **e009364b97** (C2-PATCH-BLOQUANT-M 04, au-dessus des fusions 74 à 86 et de f55/01).
Elle contient e1a1bffb40 et les n°84 (2fd7bb83ec), 85 (6aa6923afe), 86 (1e0c4e75f3) et 71 (2dec4196a6) annoncés : vérifié par
`git merge-base --is-ancestor`.
Méthode : la même qu'en N1. Chaque banc est lancé seul (`--maxWorkers=1`), en UTC puis en Europe/Berlin, avec `C2_ROUGE=1`. Les
rouges sont rejoués sur e009364b97 **nu** (avec le seul banc de recette ajouté) et comparés test par test. Paie jamais ouverte.

## 1. Ce qui est déjà posé : preuve par git, pas sur parole

Pour chaque patch de la chaîne N1, sur e009364b97 : `git apply --check` (le patch s'applique-t-il ?) et `git apply --check -R` (est-il déjà là ?).
Quand aucun des deux ne passe, le contenu est contrôlé directement.

| Patch N1 | Preuve sur e009364b97 | État |
|---|---|---|
| A01 stil-aria-disabled | `--check` OK, `-R` non ; `stil.js:34` porte encore `.v2e-knopf:disabled,.v2e-knopf[aria-disabled="true"]{…}` | **pas posé** |
| A02, A03, A04 | `-R` OK (commits a0286a3e32, 343da49f6b, e009364b97) | déjà posé |
| B01, B02 | `-R` OK | déjà posé |
| B03 F50 | contexte bougé ; `nichtBuero` présent (speicher.js ×8, zweiter.js ×5), banc c2-f50 présent | déjà posé (00702d4079) |
| C01, C02, C03b, C04, C05, C06 | `-R` OK | déjà posé (RACCORD) |
| C07 pl-zu | règle `pl-zu{width:2.75rem…}` dans plan-app.css **et** dans planspiel.gen.js | déjà posé (fusion 47 : gen régénéré) |
| D01–D05 | 20261218595000 … 595400 présentes ; contenu = nos 506200–506204 au numéro près (N1 §6) | déjà posé (DOSSIER da0351a8bd) |
| D07 F44 | 20261218595600 présente, sous la clé `fix:` | posé, **mais la ligne 4 cite encore `concept:v2_…`** |
| reinheit `/__tests__/` | ligne présente | déjà posé (fusion 56) |
| DOSSIER rouges c4631e4c39 | `NACH_661000` = [730000, 730700, 200000, 595600], `toHaveLength(4)` ; concept-reste `SPAETER` | déjà posé (fusion 59, résolution N1 §4) |
| E lage-port | `--check` OK | **pas posé** (empreintes à re-mesurer) |
| F55 signale (I48) | ne s'applique plus : `besoins/f55/01` du lot C2-F55-RESTE est posé (5f84f0b08e) | **sans objet** : signale 27/27 sur la chaîne |

## 2. Ce qui reste : `besoins/en-chaine-n2/`, chaque patch s'applique seul sur e009364b97

| # | Patch | Régénéré ? | Preuve |
|---|---|---|---|
| 01 | `01-stil-aria-disabled.patch` (= A01, c2-patch-bloquant-m) | non (s'applique tel quel) | `stil-ohne-schluessel` 5/5 (UTC, Berlin) ; `warum-dossier-aus-1218` : 3 rouges, les mêmes que sur e009364b97 nu (empreintes d6d256a42d dépassées, déjà en N1) |
| 02 | `02-lage-port-sur-n2.patch` (E) | **oui** : empreintes seules | une sonde rend les 3 HTML avant et après E sur e009364b97 + A01 : ab454012872a692a / bdc9f933ca7e7eef / ab454012872a692a, identiques. Le patch de N1 portait 30968cc5…, donc 2 rouges ici ; régénéré : `lage-rechnen-gleich-1219` 5/5 (UTC, Berlin) |
| 03 | `03-595600-commentaire-r33.patch` | nouveau, compte 1 | ligne 4 : `(Web Locks, concept:v2_zwei_tabs_c2_1219)` → `(Web Locks, sous sa propre clé V2)`. Corps et inverse inchangés. `r33-recette-pglite` : **2 rouges sur 5 sur e009364b97 nu (UTC et Berlin) → 5/5** sur la chaîne |

**Nouvel ordre** (sur e009364b97) : 01 → 02 → 03 (`git am`). Rien d'autre de la chaîne N1 n'est à poser.
**Ne pas poser** : C03, C08, D06 (sans objet, N1) ni F55-I48 (sans objet, ci-dessus).

## 3. Bancs : arbre final wf = e009364b97 + 01 + 02 + 03 (+ banc de recette `c2-recette-pose-n-1219`)

Même liste qu'en N1 (160 fichiers), chaque fichier seul, en UTC et en Berlin.

**Résultat : 160 fichiers en UTC et 160 en Berlin. 144 verts, 16 rouges, les mêmes fichiers et les mêmes tests dans les deux fuseaux.
Les 16 rouges sont IDENTIQUES, test par test, sur e009364b97 nu (UTC et Berlin) : la chaîne n'en crée aucun.**

Verts (UTC = Berlin), parmi d'autres :
- gardes : keine-paie 345/345 · hf-ios/garde-statique 4/4 · compat-ios-build-1218 5/5 · g6-inverse-gardes 10/10 · vertretung-pglite 24/24 · reinheit 10/10 ;
- patchs de la chaîne : stil-ohne-schluessel (01) 5/5 · lage-rechnen-gleich (02) 5/5 · r33-recette (03) 5/5 ;
- anciens rouges de n, verts : 7-ereignis-start 16/16 · concept-reste 7/7 · signale 27/27 · relecture-pose-m 6 + 6 attendus ;
- planspiel-1215-sicherheit (Chromium) 9/9.

Le seul `skipped` est app-pruefung-1215 (`it.skip` du fichier), comme sur la pose nue.

Les 16 rouges, tous préexistants : sicht-1218 ④, ecrans-echt-1218, ecrans-172-1217, warum-1218, montages-c2-1219, tafel-1219,
terrain-1218, warum-fahrten-1218, liste-karte-1219, warum-dossier-aus-1218, zugang-c1-1219-chromium (« clé AUS · Lage voll 390 »),
registre-recette-1218, zeit (hôtes `useC2Quellen`, corrigé sur c2-recette-an), c2-recette-pose-n-1219 (`C2_ROUGE=1` : Wochenplan
R1, corrigé sur c2-recette-an ; constats R2 et R3 voulus), et, **nouveaux depuis N1** : speicher-r6 ① et ausfuehrung-audit19-1218-chromium (§5).

## 4. Build factice (les six `VITE_SUPABASE_*` à `https://faux.supabase.co` / `faux`)

Arbre wf : 161 assets (192 fichiers), 0 hôte réel (seulement `faux.supabase.co`, plus le factice `bank.supabase.co` de la liste de
blocage), 0 lookbehind dans dist.

## 5. BESOIN COMPTE 1

1. Poser `besoins/en-chaine-n2/` 01 → 02 → 03 sur la pose n (e009364b97 ou après).
   - 01 : obligatoire avant la prod de la pose m (c2-patch-bloquant-m) ; il manque encore sur n.
   - 03 : sinon `r33-recette-pglite` ② / ④ restent rouges sur n.
2. Les 16 rouges qui restent sont tous préexistants sur e009364b97 (§3). Les deux nouveaux depuis N1 :
   - `speicher-r6` ① : `v2/ansicht/entscheidung/{EntscheidungAnlegen.jsx, modell.js, schalter.js}` importent `speicher.js` hors de la liste ;
   - `ausfuehrung-audit19-1218-chromium` : 390 et 1280, `locator.waitFor` dépasse son délai de 30 s.
   Ils sont à classer par leurs lots (vague 6), hors de cette chaîne.
