# I163d · Überwachung : dates sans année — patch C1 (`git am`)

> **Mise à jour (19.12, 07:45Z)** : le patch a été refait sur la tête **3681fcd12c**, qui contient abc41f0566.
> - Dans `c2-cles-2bis`, C1 y a déjà posé `fix:assistent_ma_abwesend_1219` (66 clés). Ce patch passe donc à **67**.
> - Le rendu de la tête a changé depuis bb612c980c, donc le sha AUS a été remesuré sur le code d'avant de cette base :
>   **d5a6880a2cb28d0b**, inscrit dans le banc et dans la fiche.
> - Les chiffres de la version bb612c980c, plus bas, restent comme historique.
> - Remesuré sur 3681fcd12c :
>   - `ueberwachung-datum.chromium` : 4/4 en UTC et en Berlin. Sur le code d'avant, le test AN est rouge.
>   - `c2-cles-2bis` : 150/150, vert.
>   - Voisins (72 fichiers) : 2169 tests réussis en UTC et en Berlin. Les deux rouges sont **identiques sur la tête nue
>     3681fcd12c**, donc sans lien avec ce patch :
>     - `c2-aus-octet-global-1219` : 6 échecs (référence de rendu d'une tête plus ancienne) ;
>     - `c2-zugang-1219-chromium` : 8 échecs.
> - CSS partagé (règle C1 07:11Z) : `git diff -- '*.css' '**/stil.js'` donne 0 ligne, et aucun `*_CSS` n'est touché.

Défaut relevé par I165. Dans l'écran « Überwachung » (Selbstständigkeit), `src/modules/v2/ansicht/ueberwachung/modell.js` `zeitText`
(l. 10-18, **REPRISE** 30d6eb36c3) écrit « Fr 18.12., 19:00 », sans année. La zone `v2/ansicht/ueberwachung` est interdite au
compte 2 : le correctif est donc livré en patch, au format `git am`, avec COMPTE2 pour auteur. L'outil d'édition n'a rien refusé :
le patch est **prouvé** (bancs plus bas).

## Le patch : `01-ueberwachung-datum.patch`
Il ajoute la clé **neuve** `fix:v2_ueberwachung_datum_1219`, AUS par défaut, avec sa fiche c2 `docs/schalter/fix-v2-ueberwachung-datum-1219.md`.
- `schalter.js` reçoit le lecteur `ueberwachungDatumAn`, qui lit `schalterAn(clé) === true` (« an » strict).
- `modell.js` reste pur. `zeitText(iso, neu)` et `ueberwachungBild(stand, neu)` reçoivent un paramètre `neu`, `null` par défaut.
  Quand `neu` est fourni, la date devient « Fr 18.12.2026, 19:00 » (jour gardé, puis `anzeigeDatum`).
- `V2Ueberwachung.jsx` passe `anzeigeDatum` quand la clé est AN. Les deux lignes sont modifiées sur place : aucune ligne n'est
  ajoutée, et le fichier garde 79 lignes.
- `c2-cles-2bis-1219.test.js` reçoit la nouvelle clé : 65 → **66** sur la tête bb612c980c.
- Le banc est `scripts/c2-ueberwachung-datum/ueberwachung-datum.chromium.test.mjs`.

### Pourquoi une 2e clé plutôt qu'élargir `fix:v2_ausfuehrung_datum_1219` (I163b/01)
1. I163b/01 n'est pas encore sur la tête. L'élargir rendrait ce patch dépendant de 01 : ni l'un ni l'autre ne pourrait être posé seul.
2. Le nom et la fiche de 01 parlent de l'écran d'exécution, et 01 corrige aussi « nicht gelesen » pour les mesures. Une clé qui
   couvre deux écrans sans rapport rendrait le Rückweg moins clair : on ne pourrait plus revenir en arrière sur un écran seul.
3. Les deux écrans ne s'adressent pas au même public : Überwachung est réservé à la Geschäftsführung, Ausführung au bureau.
Si C1 préfère une clé unique « dates V2 », les deux patchs peuvent être fondus plus tard sous une seule clé. Les deux lecteurs
ont la même forme.

## Appliquer
```
# sur reprise/pose-1218-n-essai @ 3681fcd12c
git cherry-pick 09873ecc77          # I158 (reprise/c2-seul-regles-ecran-1219) : crée src/modules/v2/zeit/anzeigeDatum.js
git am docs/plan-1217/compte2/besoins/I163d/ueberwachung-datum/01-ueberwachung-datum.patch
node scripts/zwilling-fichen-index.mjs && node scripts/messung-schalter-manifest.mjs   # fichiers générés, par leurs scripts
```
Ce patch s'applique sans conflit sur cette base. Avec d'autres patchs qui ajoutent une clé à `c2-cles-2bis` (I150e/02b, I163b/01,
I154g), seul le compte `toBe(N)` et la ligne de `LECTEUR` sont à fondre. Le compte final est 65 + le nombre de clés posées.

## Mesuré (19.12, chaque fichier lancé seul, `--maxWorkers=1`, UTC et Europe/Berlin)
- `ueberwachung-datum.chromium` : **4/4** en UTC et en Berlin.
  - Porte A61 remplie, 0 requête réseau, 0 erreur de page. L'écran est monté et non vide, avec tous les Bereiche ouverts.
  - AUS (absente, "aus", "AUS", "", false) : sha **33e82b0ed797829d**. C'est exactement le sha du code d'avant, mesuré sur ce
    banc en UTC et en Berlin, et il est inscrit dans le banc.
  - AN : sha 1514d54d5582754f. La page est la page AUS où seule l'année est ajoutée aux dates (le banc compare la page entière).
  - **Contre-épreuve** : sur le code d'avant, le test AN est rouge dans les deux fuseaux.
- `pruefen --check` : 68 fiches, 0 manque.
- Voisins (72 fichiers qui citent `ueberwachung`, plus `c2-cles-2bis` et `pruefen.test`) : 2175 tests réussis en UTC et 2175 en
  Berlin. Deux rouges restent, et **tous deux existent déjà sur la tête nue bb612c980c** :
  - `c2-cles-2bis` (147/148) : la fiche c2 `fix-assistent-ma-abwesend-1219.md` n'a pas de clé dans `LECTEUR`. La nouvelle clé
    d'I163d, elle, est verte : +2 tests.
  - `pilot-173-174` (16/17) : la fiche `concept-v2-rechnungen-echt-1219.md` n'est pas dans le plan pilote.

## Autres dates sans année dans les écrans V2 (relevé, NON corrigé)
Recherche dans `src/modules/v2` (hors `__tests__`, paie exclue) des formats `JJ.MM.` sans année : `Intl` avec day+month sans
year, gabarits `${d}.${m}.`, `slice(8,10).slice(5,7).`. Auteur de la ligne selon `git blame` sur la tête bb612c980c.

| Fichier : ligne | Ce qui s'affiche | Auteur (commit) |
|---|---|---|
| `ansicht/ueberwachung/modell.js:17` | « Fr 18.12., 19:00 » | REPRISE (30d6eb36c3) — **ce patch** |
| `ansicht/ausfuehrung/stand.js:47` `zeitBerlin` | « 18.12. 21:05 » | REPRISE — **I163b/01** |
| `ansicht/lagekopf/modell.js:13` `kurz` | « 18.12. » | REPRISE (8cb263ddd4) |
| `ansicht/warum/dossier.js:133` `berlinZeit` | « Fr 18.12. 21:05 » | REPRISE (46892ad945) |
| `audit104/erster.js:24` `datumDe` | « 18.12. » | REPRISE (1fcd6827a7) |
| `resilienz/letzterMoment.js:22` | « 21:05 Uhr (18.12.) » | REPRISE (e351040c53) |
| `anschluss/echt.js:220` `tagText` | « Fr 18.12. » | REPRISE (9064915a49) |
| `anschluss/namenSicht.js:33` `tagKurz` | « Fr 18.12. » | REPRISE (f6f69172af) |
| `anschluss/zielEcht.js:19` `tag` | « 18.12. » | REPRISE (9908463a8e) |
| `anschluss/quellenZeit.js:41` `tagKurz` | « 18.12. » | REPRISE (0ed2c669a9) |
| `quellen/stempel.js:45` | « Stand 18.12. 21:05 » | REPRISE (7541c90954) |
| `quellen/stempel.js:130` `kurz` | « 18.12. » | REPRISE (7541c90954) |
| `a53/rueckgabe.js:50` | « Fr 18.12. » | REPRISE (9778811686) |
| `ansicht/zwilling/reel.js:59` `tagKurz` | « Fr 18.12. » | **COMPTE2** (ffbf90b2dc) |
| `ansicht/zwilling/ReelModi.jsx:24` `tagKurz` | « Fr 18.12. » | **COMPTE2** (ffbf90b2dc) |
| `auditreste/reste.js:32` `datumText` | « 18.12. 21:05 » | **COMPTE2** (a5ebd876d5) |
| `versprechen/versprechen.js:20` `berlinZeitText` | « 18.12. 21:05 » | **COMPTE2** (c4f18454a4) |
| `gedaechtnis/rahmenZeilen.js:24` | « Fr 18.12. 21:05 » | **COMPTE2** (7f773f1b30) |
| `ausfuehrung/nachweis.js:38` | « Fr 18.12., 21:05 » | **COMPTE2** (cf24e9244f) |
| `pilot/plan.js:396` | « Fr 18.12. » | **COMPTE2** (65c8c61db6) |

Total : 13 lignes REPRISE, dont 2 déjà traitées (ce patch et I163b/01), et 7 lignes COMPTE2.
- Les 7 lignes COMPTE2 peuvent être corrigées sur une branche du compte 2, derrière une clé AUS.
- Les 11 autres lignes REPRISE demandent chacune un patch C1.
- Toutes ces fonctions produisent un texte. Je n'ai pas vérifié écran par écran si chaque texte est monté aujourd'hui.
  - Plusieurs sont derrière des clés AUS.
  - Certaines rendent un jour de la semaine ou de la journée en cours (« heute »), où l'année n'est pas ambiguë. C1 peut
    décider de les laisser.
