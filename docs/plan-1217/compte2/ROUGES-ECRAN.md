# I168 · C2-ROUGES-ECRAN — les bancs rouges signalés par I146e (19.12.2026)

Base : la tête `origin/reprise/pose-1218-n-essai` a bougé pendant le lot. ed033a29a9 → **f6a860c6f8** (fusions
raccord-fiches-dossier et planspiel3-cles-essai-2). Travail fait sur f6a860c6f8. Branche `reprise/c2-seul-rouges-ecran-1219`.
`dist/` rebâti sur la tête, avec les adresses factices du hook.
Tous les lancements se font sous `node --import $SCRATCH/wache/paie-garde.wache.mjs` (surveillant de reprise/c-paie-scripts-1219), `--maxWorkers=1`,
en UTC et en Europe/Berlin, un fichier à la fois.

| Banc | Auteur | Sur la tête, sous wache | Classement | Suite |
|---|---|---|---|---|
| factice-erreichbar-1219 | REPRISE | ne démarre pas : `lecture refusée (maLohnSicht.js)` ; avec la regex corrigée, **5 rouges** (garde COPIE_V2) | banc périmé (I160b, 53715369ef) + trou dans sa garde de paie | **patch** besoins/I168/factice-erreichbar — 75/75 UTC+Berlin |
| wenn-browser-1219 | REPRISE (planspiel1215) | timeout 600 s : vite lit la paie, le surveillant refuse | zone interdite | **NON PROUVÉ** + BESOIN C1, besoins/I168/wenn-browser |
| langsam-daumen-1219-chromium | COMPTE2 (ed9d8ce895) | ne démarre pas : `lecture refusée (lohn.js)` via styles.js → refonte/lohn.js ; rolldown lisait 13 fichiers de paie **en natif** (invisible pour wache) | banc c2 périmé | **corrigé sur la branche** ; reste 4 rouges, puis 3 avec le patch lage-kopf |

## 1. factice-erreichbar-1219 (patch)
- La regex `PAIE` du banc oubliait `maLohnSicht.js`, donc la trace statique **lisait** `src/modules/zeitbefund/maLohnSicht.js`.
- Les 5 rouges : ③ `SCHLUESSEL kriseWelt.js / krise.js / krise/uebung.js / ergebnis/beispiel.js — garde schalter.js` et
  G1 « `kopie()` n'est appelé que sous clé AUS ». Le banc attend la ligne d'avant I160b. La nouvelle ligne est plus stricte : clé AN sans
  lecteur → « nicht gelesen ». Il faut donc corriger le banc, pas l'app.
- Preuve avec le patch : 75/75 UTC et Berlin, `[wache] 268 lectures, 0 paie`.

## 2. wenn-browser-1219 (NON PROUVÉ)
Le banc sert l'app entière par vite dev. Sous wache, vite ne peut pas lire `woche.js`, `lohn.js`, `lohnKontoProfile.js`… → la page ne
s'affiche jamais. Je ne l'ai pas lancé sans surveillant (interdit). Remède proposé à C1 : un plugin vite qui met une souche à la place de la paie,
sur le modèle de `paieHorsScene()` (voir §3).

## 3. langsam-daumen-1219-chromium (corrigé sur la branche, fichiers c2)
- `langsam-daumen-1219-chromium.test.js`
  - `vi.mock("../../styles/refonte/lohn.js", () => ({ REFONTE_LOHN_CSS: "" }))` : le nom vient de l'importeur (`styles/refonte/index.js:18`), le fichier n'est jamais lu.
  - La carte V2 reçoit `"concept:v2_zugang_c1_1219": "an"`. Depuis 9f027c75d4, les cibles 2.75rem F12/F17 de ce banc vivent sous cette clé (comme I163f pour c2-zugang).
  - Scène Lage : `V2LageKopf` reçoit `lage: lageErgebnis(...)` (QUELLEN-T4, ad570cf45f), comme I163f.
  - Chaque scène journalise les fichiers de paie coupés (leurs noms seulement).
- `_langsam.js`
  - `paieHorsScene()` : rolldown lit en natif et le surveillant ne le voit pas. Toute cible résolue qui tombe sous PAIE_REGEL devient
    une souche `\0paie:<chemin>`. Il n'y a jamais de lecture. Les noms d'export viennent des importeurs (BUEHNE-KERN.md) : `woche.js` → weekEinsaetze et allEinsaetze vides.
  - Pour le reste : `shimMissingExports`.
  - Avant I168, le banc **lisait** 13 fichiers de paie à l'assemblage, dont lib/lohn.js, lohnsaetze.js, woche.js et modules/lohn/*.
- Résultat sur la branche, UTC et Berlin : 4 rouges, 5 verts, `[wache] 360 lectures, 0 paie`.
  - **Cibles d'I154p, je n'y touche pas** :
    - V2 Wochenplan : `button.v2e-vd « nicht möglich » 7.90 × 1.75 rem`
    - V2 Krise : `P0` `P1` `P2` 2.25 rem, `Suchfiche kopieren` 2.25 rem
    - V2 Stadt : `Durchspielen` ×2, 2.25 rem
  - **V2 Lage, « Dossier öffnen » (`v2e-knopf[data-klein]`, 2.25 rem)** : ce n'est pas dans la liste d'I154p. C'est une régression de 9f027c75d4 : `ZugangC1Stil` n'est pas posé par
    V2LageKopf.jsx (fichier REPRISE). → **patch** besoins/I168/lage-kopf-zugang (2 lignes complétées, clé existante, AUS = `null` à
    l'octet, `_montagesFremd.js` + fiche). Avec le patch : V2 Lage passe au VERT, il reste 3 rouges (I154p), `[wache] 355 lectures, 0 paie`.
- V2 Dossier passe au vert grâce à la clé zugang-c1 dans la carte.
- Les données de la scène Lage ne sont plus les mêmes : la semaine est vide, faute de `woche.js`. Le banc mesure la vitesse et les cibles, pas les chiffres.

## BESOIN C1
1. `git apply docs/plan-1217/compte2/besoins/I168/factice-erreichbar/factice-erreichbar-1219.patch`
2. `git apply docs/plan-1217/compte2/besoins/I168/lage-kopf-zugang/01-V2LageKopf-ZugangC1Stil.patch`, puis relancer
   zugang-c1-aus-1219. Il est NON PROUVÉ sous wache car il charge lohnKontoProfile.js.
3. wenn-browser-1219 : un plugin vite « paie hors scène » dans le banc (zone PLANSPIEL), puis relever le rouge.
