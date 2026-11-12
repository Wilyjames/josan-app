# RAPPORT m1/ba-13-itfails-1112 — zéro rouge ④, catégorie A (5 it.fails préexistants)

Base : prod @ed7fbec01e. Branche : 5 commits devant, 0 derrière. Un it.fails par commit.
Accord : A.chef-lib (OUI sous conditions), partage M1 (A et B à ba-13, C en attente de M2, D hors lot).

| commit | cas | banc | monde | contrôle (même valeur, sans assertion retirée, sans borne) | vert d'après (banc frère) |
|---|---|---|---|---|---|
| 748da3060c | dat-07 | dat-dateien-perf-pglite | sans 421400 | `ohneIndex()` n'est PAS `[]` | fk-indizes-dateien-perf-pglite |
| 693304bc99 | pd-04 | pd-projekte-rechte-pglite | sans 421700 | `r` n'est PAS `true` | zeilen-setzen-schon-pglite |
| dbbc082cff | uk-08 | uk-droits-16-pglite | sans 421600 | `umschreiben()` vaut `"ok"` | unterkunft-monat-garde-pglite |
| f36f80c51e | ln-06 state:ln | ln-kv-schreiben-perf-pglite | sans 421200 | ratio ln4000/ln1000 n'est PAS < 8 | ln-kv-schreiben-linear-perf |
| ef16e4fa9a | ln-06 rechnungzuordnung | ln-kv-schreiben-perf-pglite | sans 421200 | ratio rz2000/rz500 n'est PAS < 8 | ln-kv-schreiben-linear-perf |

## Bancs (lanceur-piège, 4 VITE_SUPABASE_* retirées)
- VERT : 8 fichiers (4 bancs + 4 frères), 58 passed + 6 expected fail (it.fails des catégories B/C laissés tels quels), tentatives sortantes : 0.
- ROUGE (worktree jetable, monde AVEC la migration, `ohne` retiré) : les 5 contrôles rougissent.
  - dat-07, pd-04, ln-06 ×2 : rouges (11 rouges sur 4 fichiers), sortantes 0.
  - uk-08 : rouge une fois l'interrupteur `read_from["unterkunft:monat_garde"]="an"` allumé (AssertionError : expected '42501' to be 'ok'), sortantes 0. Sans interrupteur, la garde dort (AUS par défaut).
- Worktree retiré, dist/ supprimé.

## Stabilité des contrôles perf ln-06 (mesurée le 12.11.2026, 13:00–13:20Z, demande M1 12:58Z ; décision M1 13:20Z : GARDÉ retourné)
Ratios t(×4)/t(×1), banc ln-kv-schreiben-perf-pglite, 5 passages sous le piège, journal par fichier (sonde temporaire, retirée, non committée).
- À vide : ln 16.59 / 15.22 / 11.91 / 14.09 / 15.84 (min 11.91, max 16.59) ; rz 16.46 / 13.84 / 14.37 / 10.56 / 12.09 (min 10.56, max 16.46). 5/5 verts, sortantes 0.
- Sous charge (liste propre complète en tranches de 400, en parallèle, load average 8.4 sur 4 cœurs) : ln 15.80 / 17.99 / 16.28 / 16.58 / 12.82 (min 12.82, max 17.99) ; rz 14.12 / 15.15 / 14.33 / 12.88 / 10.14 (min 10.14, max 15.15). 5/5 verts, sortantes 0.
- Le pire cas vaut 10.14, soit une marge de ×1.27 sur le seuil de 8. La variance vient du petit dénominateur (rz500 : 80 à 139 ms).
- Le même seuil (> 8, même mesure) existe déjà, avant ce lot, dans les deux tests CONSTAT du même fichier. Le retournement n'ajoute donc aucune fragilité nouvelle.
- dat-07 et pd-04 ne mesurent pas de temps (présence d'index, valeur de retour) : ils ne dépendent pas de la charge.

## pd-08 (a) : constat déclaré (décision du propriétaire, M2 12.11 13:48Z, bus msoo)
- Commit à lui : l'it.fails « un livre d'une semaine ne lit pas tout l'index (statistik) » devient le constat déclaré « … lit tout l'index, PAS moins de la moitié » (`not.toBeLessThan(WOCHEN / 2)`, même valeur). Le Wirtschaftsbuch garde la lecture de toutes les semaines, comme l'écran : ses chiffres ne changent pas.
- VERT : pd-doku-wochen-n1, 5 passed + 1 expected fail (pd-08 b, catégorie B, en attente), sortantes 0.
- ROUGE : LESER.statistik borné à la période (essai dans l'arbre, défait) → « expected 2 to be not less than 52 », sortantes 0.

## Reste
- 32 it.fails vivants dans src/__tests__.
- Catégorie B (ln-11, uk-06, uk-07, pd-08 ×2) : envoyée à M2, attend l'attribution.
- Catégorie C (22, migrations) : pas pour ba-13 sans le mot de M2. Catégorie D (ext03, luecke-g20) : non touchée.

## POINT D'ARRÊT
Catégorie A finie et poussée. Rien d'autre en cours. Prochain geste : B si M2 l'attribue.

## Si ln-06 rougit un jour
Mesuré le 12.11.2026 : ratio t(×4)/t(×1) entre 10.14 (min, rz, sous charge) et 17.99 (max, ln, sous charge). Seuil 8. Un rouge sur l'un des deux contrôles S-CHANTIER-02 du monde SANS 421200 tombe d'abord sur la marge du dénominateur (rz500, environ 100 ms). Les deux CONSTAT voisins (l.111, l.122) portent le même seuil et rougiront en même temps : c'est la machine, pas un défaut. On ne monte pas la borne.
