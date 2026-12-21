# I163b · deux défauts d'écran (remontés par I158c et I150e) — patchs `git am`

> **Mise à jour I130f (19.12, tête 7f29601cca)** :
> - **01 = DÉJÀ DEDANS** (équivalent C1 **ea2ea6ad5d**, RACCORD I158c : `ansicht/ausfuehrung/anzeige1219.js`, clé
>   `fix:ausfuehrung_anzeige_1219` — année TT.MM.JJJJ et « Ergebnis nicht gelesen »). `i158c-anzeige-1219` 10/10 UTC et Berlin.
>   Le patch 01 entre en conflit avec ces lignes (stand.js, V2Ausfuehrung.jsx) : **ne pas le poser**.
> - **02 = À POSER** après `../I150e/02c-maplan-std.patch` (02b rebasé, voir `../I150e/LISEZ-MOI-02c.md`) : stunden-std 4/4.

> **Mise à jour I163c (19.12)** : les patchs 01 et 02 ont été refaits sur la tête **50d9ecb7db**, qui contient déjà I163 et
> P-49, et ils suivent maintenant **I150e/02b**, qui remplace I150e/02 (voir `../I150e/LISEZ-MOI-02b.md`).
> - 01 a été réconcilié avec HOTFIX7b, qui ajoute dans `V2Ausfuehrung.jsx` l'import `useLeser`/`ohneGeldTief` et `ohneBetrag`.
>   Ces lignes sont gardées.
> - c2-cles-2bis : 65 clés sur la tête, 66 avec 02b, **67** avec 01.
> - L'arbre combiné est vert : la section « À trancher » plus bas est résolue par 02b.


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
- Le patch passe `c2-cles-2bis-1219.test.js` à **67 clés** (après I150e/02b, qui en compte 66).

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

## Appliquer (sur reprise/pose-1218-n-essai @ 50d9ecb7db, dans cet ordre)
```
git am docs/plan-1217/compte2/besoins/I150e/02b-maplan-std.patch       # remplace I150e/02 : la clé, sa fiche, Plan.jsx ; 66 clés
git am docs/plan-1217/compte2/besoins/I163b/02-stunden-std.patch
git cherry-pick 09873ecc77                                              # I158 (reprise/c2-seul-regles-ecran-1219) : crée zeit/anzeigeDatum.js
git am docs/plan-1217/compte2/besoins/I163b/01-ausfuehrung-datum.patch  # 67 clés
node scripts/zwilling-fichen-index.mjs && node scripts/messung-schalter-manifest.mjs   # fichiers générés, par leurs scripts
```
Essayé sur un arbre propre (tête 50d9ecb7db) : la série s'applique sans conflit et donne l'arbre mesuré.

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

## Résolu (I163c) : I150e/02 et `c2-cles-2bis`
Avec I150e/02, l'arbre combiné rendait `c2-cles-2bis` rouge : sa fiche c2 n'avait pas de clé dans `LECTEUR`, et son lecteur
passait par un alias que la règle ne reconnaît pas. **02b** corrige les deux, avec un lecteur littéral `schalterAn(…) === true`
et la clé inscrite dans le banc, sans rien affaiblir. Sur l'arbre combiné de la tête 50d9ecb7db, `c2-cles-2bis` passe
**150/150** en UTC et en Berlin.
