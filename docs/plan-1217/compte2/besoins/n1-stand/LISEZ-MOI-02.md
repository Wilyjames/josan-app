# N1 — variante 02 : « Stand » de la Lage V2 en TT.MM.JJJJ DERRIÈRE UNE CLÉ fix AUS (compte 2, I146b, 19.12.2026)

BESOIN COMPTE 1 : `src/modules/v2/ansicht/lage/V2LageVoll.jsx` est au compte 1 (REPRISE `80e7c451c1`). La variante 01
(`01-n1-stand-datum.patch`, branche `reprise/c2-recette-n-tete-1219`) change l'écran sans clé ; la variante 02 fait la
même correction derrière `fix:lage_voll_datum_1219` (AUS) et formate avec `src/modules/v2/zeit/anzeigeDatum.js` (I158).

## Prérequis

`src/modules/v2/zeit/anzeigeDatum.js` doit être dans l'arbre : il est livré par I158 (`reprise/c2-seul-regles-ecran-1219`,
commit `09873ecc77`). Il n'est pas encore dans `reprise/pose-1218-n-essai` @ `9cceb27ef3`. Le patch ne le recrée pas, pour
ne pas entrer en conflit avec I158.

`git apply --check` : OK sur `9cceb27ef3` + `anzeigeDatum.js` d'I158.

## Le patch `02-n1-stand-datum-cle.patch`

| Fichier | Changement |
|---|---|
| `v2/ansicht/lage/V2LageVoll.jsx` | **0 ligne ajoutée** (156 lignes avant et après). Trois lignes existantes sont complétées : l'import de `tt` (+ `schalterAn`, `anzeigeDatum`), l.56 (`q.stand`) et l.133 (`ex.stand`) : `schalterAn("fix:lage_voll_datum_1219") ? anzeigeDatum(x) : x` |
| `v2/ansicht/__tests__/_montagesFremd.js` | fichier généré : régénéré par `node scripts/c2-montages-fremd.mjs` (`--pruefen` : aktuell) |
| `docs/schalter/fix-lage-voll-datum-1219.md` | fiche de la clé : Rückweg, ce qu'elle fait, ce qu'elle ne fait pas |
| `v2/ansicht/lage/__tests__/lage-voll-datum-1219.test.jsx` | banc : ① AN (« Stand: 18.12.2026 », instant UTC → heure de Berlin, texte déjà allemand inchangé) ; ② AUS (absente, « aus », « AN », « ») → valeur brute |

Avec la clé AN : « 2026-12-18 » devient « 18.12.2026 » ; « 2026-12-18 21:50 UTC » devient « 18.12.2026, 22:50 ». Une valeur
absente donne « nicht gelesen ». Aucun lookbehind, aucun px, aucune paie, aucun fichier épinglé.

## Preuve dans un arbre jetable (`9cceb27ef3` + anzeigeDatum.js ; chaque fichier seul, `--maxWorkers=1`, UTC et Europe/Berlin)

**AUS = octet** : 72 rendus de `LageVollAnsicht` ont été comparés avant et après le patch, octet par octet, en UTC et en
Berlin, et ils sont identiques. Le jeu couvre :
- 4 cartes AUS : `{}`, « aus », « AN », « » ;
- 6 valeurs de Stand : ISO, ISO UTC, texte allemand, « », undefined, null ;
- 3 modes.

| Banc | UTC | Berlin |
|---|---|---|
| lage-voll-datum-1219 (nouveau) | 6/6 | 6/6 |
| lage-voll-1218 | 17/17 | 17/17 |
| lage-null-1218 / lage-null-1219 | 5/5 · 14/14 | 5/5 · 14/14 |
| montages-c2-1219 (hôtes, aucune ligne ajoutée) | 8/8 | 8/8 |
| scripts c2-montages-fremd | 4/4 | 4/4 |
| aus-octet-global-1219 | 10/10 | 10/10 |
| cycles-scenes-1219 | 9/9 | 9/9 |
| keine-paie | 472/472 | 472/472 |
| keine-paie-jsx-1219 | 81 + 5 « expected fail » (inchangé) | idem |
| rechte-v2-weitere-1219 · fermeture-1219 · glossar-a30 · sprache-1219 | 19 · 12 · 7 · 10 | idem |
| lage-gesten · lage-kopf-details · lage-umfang · zugang-c1-aus · pilot-173-174 · quellen-montage · widerspruch-lage-a42 | 5 · 7 · 8 · 4 · 17 · 8 · 5 | idem |

Rouges **préexistants** : même test rouge sur `9cceb27ef3` sans le patch.
- `c2-cles-2bis-1219` 136/137 : « 61 clés … et réciproquement ». La nouvelle fiche n'est pas une fiche c2 au sens de C2_FICHE
  tant que le compte 1 la pose ; elle n'est pas dans la liste.
- `karte/liste-karte-1219` 8/9 : « le rendu de la Lage clé AUS = le rendu du V2LageVoll.jsx d'avant ».

## Après application

Retirer l'entrée `GEERBT` V2LageVoll du banc `c2-regles-ecran-1219` (I158) quand la clé passe AN.
