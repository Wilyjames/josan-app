# I150e · deux défauts d'écran trouvés par I150d — patchs (lignes du compte 1 : BESOIN COMPTE 1)

Les deux défauts sont dans des lignes écrites par le compte 1. Ces fichiers ne sont pas en zone interdite, mais la règle COORD
s'applique : le correctif est livré en patch, au format `git am`, avec COMPTE2 pour auteur. Les fiches touchées et les bancs
sont dans les patchs.

| Patch | Défaut | Lignes (auteur) | Clé |
|---|---|---|---|
| `01-assistent-abwesend-buero.patch` | L'assistant du bureau (Disposition, GF) montre « Urlaub », « krank », « Krankmeldungen », « (0 Urlaub, 1 Krankmeldung) » | `src/lib/assistent/wissen/gruppe-betrieb.js`, domaine `abwesenheit`, l. 248-290 (**Z1**, 8415a913b3 / b8d935254b, 13.12) ; `meine_antraege`, l. 364-373 (Z1, puis I151c COMPTE2) | `fix:assistent_ma_abwesend_1219`, **étendue** au bureau (pas de 2e clé) |
| `02-maplan-std.patch` | L'en-tête de semaine du Plan MA affiche « 3 Einsätze · 22:30 h » | `src/modules/maDesign2/plan/Plan.jsx` l. 177 (**M6**, HF-ENTZOGEN-KARTE-2-1120) | `fix:ma_plan_std_1219`, **neue** (fiche `docs/schalter/fix-ma-plan-std-1219.md`) |

## (a) Une seule clé suffit, et elle couvre le bureau
`fix:assistent_ma_abwesend_1219` est étendue à tous les profils. Clé AUS, toutes les réponses sont celles d'avant, à l'octet.
Clé AN :
- **Abwesenheiten (bureau)** : « Mittwoch, 16.12.: 2 Personen abwesend. », puis « Bruno Fremd: abwesend 16.12.–18.12. ».
  - Un seul compteur, toutes absences confondues.
  - Un arrêt se dit « abwesend » comme un congé, avec le nom de la personne. Le bureau planifie avec ce nom.
  - Source : « Anträge (Abwesenheiten) ». Limite : « Abwesenheiten nenne ich ohne Grund. »
- **Meine Anträge (tous)** : « Abwesend 21.12.–22.12.: eingereicht » à sa place dans la liste. Il n'y a plus de compteur
  « Krankmeldungen: n » ni « Weitere Abwesenheiten gemeldet: n ».
- L'exemple « Ist mein Urlaub genehmigt? » devient « Ist meine Abwesenheit genehmigt? ». L'aide « Was kannst du? » ne nomme
  donc plus de motif.
- **Le contrat d'I151c change sous AN**. Avant, le banc d'I151c disait que le bureau garde le motif sous AN. Le patch met à jour
  ces trois assertions et `ZEILEN_AN` dans `assistent-ma-1219.test.js`.
- **Choix à valider par C1** : un arrêt (Krankmeldung) apparaît maintenant par nom pour le bureau, comme « abwesend », sans motif.
  Avant, il n'était donné qu'en nombre. Pour garder les arrêts anonymes, il faudrait un compteur à part, donc un compteur par
  motif, ce qui est contraire à la règle.

## (b) La ligne à corriger est dans `maDesign2/plan/Plan.jsx`, pas dans `MaPlan.jsx`
`MaPlan.jsx` l. 355 rend `<Plan>` de `maDesign2`, car `MQ2.plan` vaut `true` (`src/modules/maDesign2/mq.js`). L'ancien
`.ma-hsum` de `MaPlan.jsx` l. 357 n'est plus monté. Je ne l'ai donc pas touché : aucun delta t36 n'est nécessaire, et
`e1-maplan` et `e2-maplan` restent verts.
- La somme : `kopfMin` vient de `e.net` des Einsätze passés par MaPlan (`weekEinsaetze`, import `../../lib/woche.js`, que je
  n'ai pas ouvert). `fmtH` vient de `src/lib/format.js`.
- Plan.jsx importe aussi `../../zeitbefund/maLohnSicht.js`. Je cite l'import sans ouvrir la cible.
- Ce n'est pas un montant.
- Le patch ne touche que la ligne d'import de `format.js` et la ligne 177 : aucune ligne ajoutée ni décalée.

## Appliquer et prouver
```
git am docs/plan-1217/compte2/besoins/I150e/02-maplan-std.patch            # sur la tête
git am docs/plan-1217/compte2/besoins/I150e/01-assistent-abwesend-buero.patch  # APRÈS reprise/c2-seul-assistent-ma-1219 (I151c)
node scripts/zwilling-fichen-index.mjs && node scripts/messung-schalter-manifest.mjs   # fichiers générés, par leurs scripts
for tz in UTC Europe/Berlin; do for t in src/__tests__/c2-abwesend-buero-1219/abwesend-buero-1219.test.js \
  src/__tests__/c2-assistent-ma-1219/assistent-ma-1219.test.js scripts/c2-maplan-std/maplan-std.chromium.test.mjs; do
  TZ=$tz npx vitest run $t --maxWorkers=1; done; done
```

## Mesuré (19.12, chaque fichier seul, `--maxWorkers=1`)
Arbre : tête 813997e1de + I151c f083af401d + 02 + 01 (par `git am`) + fichiers générés régénérés.
- `abwesend-buero-1219` : 26/26 en UTC et en Berlin. Ce sont les 9 tests du banc et les 17 du banc I151c qu'il importe.
  - Les 5 formes de AUS (absente, "aus", "AUS", "", false) donnent les 85 réponses de `aus-gold.json` à l'octet. Ce fichier
    a été relevé sur le code d'avant le correctif.
  - Sur le code d'avant, les 3 tests AN sont rouges : le banc mord.
- `assistent-ma-1219` : 17/17 en UTC et en Berlin.
- `maplan-std.chromium` : 4/4 en UTC et en Berlin.
  - Clé AUS, la page garde le sha d'avant le correctif. Clé AN, la page AUS avec seulement « h » remplacé par « Std. ».
  - Porte A61 remplie, 0 requête, 0 erreur de page.
- Voisins de Plan.jsx, 16 fichiers verts en UTC et en Berlin : hf11, wochenplan-knopf ×2, ln-gesten, ln-entfernen, pr-ma-c-03/04,
  audit-a1-homonym, entzogen-knoepfe-kopf, gros3-postfach, ma-gesten ×2, g2 ×2, ln-digital, plan-chat-sakra.
- `scripts/c2-fichen/pruefen.mjs --check` : les deux fiches sont conformes (classées COMPTE2 par l'auteur de `git am`).

## Hors de ce lot (relevé, non corrigé)
- `maDesign2/stunden/Stunden.jsx` l. 289 : « davon 8-h-Minimum +{fmtH(mBoden)} h ». C'est un autre écran du MA, avec « h ».
- `MaPlan.jsx` l. 174 : « (geplant … h) », dans un message vers la vue `lohnauto` (paie), que je n'ai pas touché.
