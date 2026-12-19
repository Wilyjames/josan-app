# I163b · deux défauts d'écran (remontés par I158c et I150e) — patchs `git am`

Les deux lignes fautives n'ont pas été écrites par le compte 2 (`git blame`). Le correctif est donc livré en patch, au format
`git am`, avec COMPTE2 pour auteur. Chaque patch contient son code, sa fiche et son banc.

| Patch | Défaut | Ligne (auteur) | Clé |
|---|---|---|---|
| `01-ausfuehrung-datum.patch` | L'écran « Ausführung der Entscheidungen » affiche « Entschieden am 18.12. 21:05 », sans l'année. Quand la lecture des mesures tombe, il dit « Ergebnis nicht gemessen ». | `src/modules/v2/ansicht/ausfuehrung/stand.js` `zeitBerlin` l. 41-48 (**REPRISE**, LOT E) et `dreiFragen` l. 130-142 (**REPRISE**, G3) ; `V2Ausfuehrung.jsx` l. 85 (`setJe(m.lief ? m.je : {})`) et l. 123 (**REPRISE**) | `fix:v2_ausfuehrung_datum_1219`, **neuve**, AUS (fiche `docs/schalter/fix-v2-ausfuehrung-datum-1219.md`) |
| `02-stunden-std.patch` | L'écran Stunden du MA affiche « davon 8-h-Minimum +4:20 h » | `src/modules/maDesign2/stunden/Stunden.jsx` l. 289 (**Claude**, ba-01 express2, 12.11) | `fix:ma_plan_std_1219` (créée par I150e pour Plan.jsx), **étendue** : pas de 2e clé |

## (1) L'écran d'exécution : TT.MM.JJJJ, et « nicht gelesen » quand les mesures ne sont pas lues
Avec la clé AUS, l'écran reste celui d'avant, à l'octet. Avec la clé AN :
- « Entschieden am », « Ausgeführt am », « Einspruch bis » et « Getan: Ausgeführt am … » s'écrivent « 18.12.2026, 21:05 ».
  - Le format vient de `src/modules/v2/zeit/anzeigeDatum.js` (I158), en heure de Berlin.
  - `V2Ausfuehrung.jsx` importe `anzeigeDatum` et le passe à `stand.js` sous AN : `zeitBerlin(iso, neu)` rend
    `neu(d.toISOString())`. Une date illisible donne toujours "".
- Si `messungenLesen` rend `lief: false`, `V2Ausfuehrung` garde `je = false` au lieu de `{}`.
  - Dans ce cas, `dreiFragen(d, false, true)` dit « Ergebnis nicht gelesen ».
  - Une lecture réussie mais vide dit encore « Ergebnis nicht gemessen ».
- Lecteur : `ansicht/ausfuehrung/schalter.js#ausfuehrungDatumAn`, `karte(clé) === true`.
- `stand.js` reste sans import (règle du banc LOT E `ausfuehrung-e` ①). Sous AUS, `neu` vaut `null`.
- `zweiterStand.js` (zweiterZeile) appelle aussi `dossierZeile`, mais n'affiche aucune date. Il reste inchangé, car `neu` vaut `null` par défaut.
- Le patch passe `c2-cles-2bis-1219.test.js` à **63 clés**. Il faut donc d'abord le lot I163 (62 clés).

## (2) Stunden : « Std. » sous la clé d'I150e
`Stunden.jsx` l. 289 change dans une seule expression : `{stundenStdAn("fix:ma_plan_std_1219") === true ? "Std." : "h"}`. L'import
`schalterAn as stundenStdAn` (`lib/schalterKarte.js`) est ajouté à la fin de la ligne d'import de `funktionen.js`, sans ligne de plus.
La fiche `fix-ma-plan-std-1219.md` nomme désormais les deux écrans.
- **Paie** : Stunden.jsx importe `../../../lib/woche.js`, `../../../lib/lohn.js` (`PAUSENREGEL`, `konstatOffen`),
  `../../zeitbefund/maLohnSicht.js`, `../../lohn/vertragsWochen.js` et `../../lohn/stundenkontoGutschrift.js`. Ces imports sont
  cités ici, leurs cibles n'ont pas été ouvertes, et aucune de ces lignes n'est touchée. `mBoden` est une durée (minimum de 8 h),
  pas un montant. Le banc n'affiche aucun montant.
- `MaPlan.jsx` l. 174 (le message vers `lohnauto`) : **non touché**.
- Relevé hors lot (non corrigé, pas demandé) : Stunden.jsx l. 288 `<small>h</small>` sous « Netto-Arbeitsstunden », et l. 289
  « zählt erst nach Prüfung +… h ».

## Appliquer
```
# (2) sur la tête, après le patch d'I150e qui crée la clé et sa fiche
git am docs/plan-1217/compte2/besoins/I150e/02-maplan-std.patch     # (branche reprise/c2-seul-i150e-1219)
git am docs/plan-1217/compte2/besoins/I163b/02-stunden-std.patch
# (1) après reprise/c2-seul-5-fiches-1219 (I163, c2-cles à 62 clés) et le commit d'I158 qui crée zeit/anzeigeDatum.js
#     (reprise/c2-seul-regles-ecran-1219, 09873ecc77)
git am docs/plan-1217/compte2/besoins/I163b/01-ausfuehrung-datum.patch
node scripts/zwilling-fichen-index.mjs && node scripts/messung-schalter-manifest.mjs   # fichiers générés, par leurs scripts
```
Essayé avec `git am` sur des arbres propres :
- (2) sur la tête 9cceb27ef3 + I150e/02 ;
- (1) sur 83688946a1 (I163) + 09873ecc77 (I158) ;
- les quatre ensemble.

Chaque fois, les patchs s'appliquent sans conflit, et l'arbre est celui qui a été mesuré.

## Mesuré (19.12, chaque fichier lancé seul, `--maxWorkers=1`, UTC et Europe/Berlin)
Voir le message PRÊT d'I163b pour les chiffres (bancs, voisins).
- `scripts/c2-ausfuehrung-datum/ausfuehrung-datum.chromium.test.mjs` : **4/4** en UTC et en Berlin.
  - Porte A61 remplie, 0 requête réseau, 0 erreur de page, écran monté et non vide.
  - AUS (absente, "aus", "AUS", "", false), mesures lues ou tombées : sha **53ecf928859d535a**. C'est le sha du code d'avant,
    mesuré sur ce même banc, en UTC et en Berlin.
  - AN : sha 03f48740790dd23d avec mesures lues, 9572aa3a7c9c2d92 avec mesures tombées. Seules les dates et le mot
    « gelesen » changent, et le banc vérifie la page entière.
  - Sur le code d'avant, le test AN est rouge : le banc mord.
- `scripts/c2-stunden-std/stunden-std.chromium.test.mjs` : **4/4** en UTC et en Berlin.
  - Monde palette (`seedPalette.stunden.js`) décalé au 14.12.2026 : le mercredi 02.12. de 4 h donne « +4:20 ».
  - AUS : sha **00051290c9eae38d** en UTC et en Berlin, identique au code d'avant (I150e/02 seul), mesuré sur ce même banc.
  - AN : la page AUS avec « h » remplacé par « Std. » dans `[data-testid="ma-stunden-boden"]`, rien d'autre.
  - Sur le code d'avant, le test AN est rouge.
- `scripts/c2-fichen/pruefen.mjs --check` : les deux fiches sont conformes.

## Rouge déjà présent sur la tête (pas de ce lot)
`src/__tests__/m2-reste-1112/k436-gemeldet-nur-doppelschicht.test.js` est déjà rouge sur la tête 9cceb27ef3 : deux lectures
« gemeldet » de `planspiel1215/lesen/innen/_schichten.js` et `wochenplan.js` ne sont pas déclarées. Il est rouge avec ou sans
ce patch.

## À trancher par la coordinatrice : I150e/02 et `c2-cles-2bis`
Arbre combiné : tête 9cceb27ef3 + I163 (83688946a1) + I158 (09873ecc77) + 01 + I150e/02 + 02, fichiers générés régénérés.
- Les trois bancs Chromium (ausfuehrung-datum, stunden-std, maplan-std) passent 4/4 en UTC et en Berlin.
- `c2-cles-2bis-1219` est rouge, avec 140/141 en UTC et en Berlin. Le test qui tombe exige que chaque fiche c2 soit une clé de
  la liste. Or I150e/02 crée `fix-ma-plan-std-1219.md` avec COMPTE2 pour auteur : la fiche est donc c2, mais sa clé n'est pas
  dans `LECTEUR`.
- Ce rouge vient d'I150e/02, pas d'I163b : sans I150e/02, le patch 01 est vert (141/141).
- Le correctif demande deux choses :
  - ajouter `"fix:ma_plan_std_1219"` à `LECTEUR`, ce qui fait 64 clés ;
  - réécrire ses lecteurs (Plan.jsx, Stunden.jsx) sous une forme que le banc reconnaît. Aujourd'hui, l'alias
    `planStdAn(…) === true` n'est pas vu par la regex.

  Je ne l'ai pas fait : la décision revient à la coordinatrice.
