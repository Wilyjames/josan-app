# Paquet « noms fixés » — les 10 ancres dont l'app avait déjà écrit le nom

Fenêtre « Ancres d'app », 14.10.2026, branche `lauf4-ancres-app`.
Liste : `ANKER-APP-A-POSER-K7.md` (branche `lauf4-k7-reprise`, tête `aae91088a`),
**RÉSERVE 2 de la coordination : « DÉCISION DE LA COORDINATION, POSE-LES »**.

Ces dix noms sont écrits en clair dans deux registres de navigation de l'app —
`ENTSCHEIDUNG_ANKER` (`src/lib/entscheidungen.js:876-888`) et `REF_TABELLEN`
(`src/modules/todo/aufgabe.js:102-120`) — et **aucun composant ne les rendait** :
une escalade ouvrait la vue et ne trouvait pas sa cible, en silence. Le nom n'est
donc pas choisi : il est celui du registre. Je l'ai posé sur l'élément que
l'escalade doit MONTRER (ce sont des ancres de LECTURE, pas des boutons).

**10 posées, 0 BLOQUÉ.** Aucune ligne ajoutée ni retirée dans aucun fichier.

| nom (fixé par l'app) | cit. | posé sur | fichier:ligne |
|---|---|---|---|
| `einsatzleiter-unbest-board-lecture` | 17 | la `<section>` « WER HAT NICHT BESTÄTIGT » — elle porte le compte (`({ub.zeilen.length})`, :447) ET les rangées `.ub-row` (:470) | UnbestaetigtBoard.jsx:445 |
| `lnb-rechnung-abgleich` | 11 | la racine `.ln-mgmt` de l'écran de rapprochement | **RechnungAbgleich.jsx:167** |
| `verwaltung-abwesenheit-telefonisch` | 4 | la `Sec` « TELEFONISCH GEMELDET — ABSENZ ERFASSEN » (bouton, ligne créée et compte par type) | src/legacy/App.jsx:13389 |
| `verwaltung-unterkunft-vertrag` | 4 | la carte `.uk-karte` d'un Vertrag, clé par `v.id` | UnterkunftVertraege.jsx:216 |
| `mitarbeiter-kraftstoff-beleg` | 3 | la rangée `.kf-item` d'une demande, clé par `a.id` (sa classe porte l'état) | **MeineAnfragen.jsx:376** |
| `teamleiter-aufgabe-statut` | 3 | la `<section>` d'`AlleAufgaben` (compte, filtres, rangées) | TeamleiterBereich.jsx:947 |
| `chefin-bericht-lesen` | 2 | la CARTE `.kf-item klickbar` d'un Bericht, clé par `rolle` | GfCockpit.jsx:873 |
| `lohn-abzuege-kraftstoff-decide` | 1 | la `<section>` KRAFTSTOFF-ABZÜGE (compte, chips d'état, `AbzugZeile`) | LohnabzuegeTab.jsx:593 |
| `material-engpass-avant-einsatz` | 1 | la `<section className="mat-engpass">` de l'alerte | src/legacy/App.jsx:15517 |
| `verwaltung-dokument-pruefen` | 1 | le bloc `.kf-item-z` de vérification, clé par `d.id` | VerwaltungBereich.jsx:1268 |

## Deux divergences avec la colonne « fichier de pose » de K7

Dites comme la coordination le demande, sans les attendre :

1. **`lnb-rechnung-abgleich`** — K7 écrit `src/modules/ln/components/LnPostfach.jsx`.
   Mesure du 14.10 : le `rechnung` de LnPostfach est un CALCUL (`postfachRechnen`,
   l.223), pas l'écran de rapprochement. « La ligne de rapprochement d'une Rechnung :
   numéro, montant, état de la Zuordnung » est rendue par
   **`src/modules/ln/components/RechnungAbgleich.jsx`** (son propre fichier, racine
   `.ln-mgmt` l.167). Posé là.
2. **`mitarbeiter-kraftstoff-beleg`** — K7 écrit `src/legacy/App.jsx`. App.jsx n'en
   porte que l'ENTRÉE (`data-anker="ma-antrag-kraftstoff"`, l.21387) ; la ligne demandée
   est **trois composants plus loin** : `App.jsx` → `KraftstoffBereich` →
   **`MeineAnfragen.jsx:376`**. C'est exactement le chemin que l'avertissement
   d'instrument de K7 décrit (un lecteur par portée de lignes s'arrête au premier). Posé
   où la ligne est RENDUE.

## Un choix qui méritait d'être dit, et qui n'est pas un doublon

`chefin-bericht-lesen` : la section portait déjà `gf.berichte` (:863) et le bouton
`gf.bericht-lesen` (:881). **Je n'ai écrasé ni l'une ni l'autre** — RÉSERVE 1 interdit
une deuxième ancre pour la même chose. Mais la lecture demandée est « la CARTE d'un
Bericht et sa ligne d'accusé de lecture », et la carte (`.kf-item klickbar`, qui porte le
titre et les `BerichtChips`) **n'avait aucune ancre** : c'est un troisième élément, pas
un doublon de la section ni du bouton.

## RÉSERVE 3, respectée

Aucun `menue-gruppe-*` n'est posé : la liste n'en contient aucun parmi les dix.

## Preuves (code de sortie nu)

- relevé `codeAnker()` : 2 351 → 2 361. Les dix noms apparaissent, neuf en `attribut`
  et un en `prop` (`verwaltung-abwesenheit-telefonisch` passe par `Sec`, qui rend
  `data-anker={anker||undefined}` au même fichier, App.jsx:882 — la troisième voie du
  relevé, avec sa preuve locale).
- `npx vitest run` sur koordination, unterkunft, kraftstoff, verwaltung, ln,
  bestaetigung, lohn → **EXIT 1**, 6 592 verts, **1 rouge** :
  `n337-das-woerterbuch…` ⑧, **qui est dans la liste des rouges du socle nu**
  (mesurée en arbre séparé sur 93e776a0f) — pré-existant, pas de ma pose.
- Les bancs qui CITENT ces dix noms, cherchés puis joués (règle de la coordination) :
  `v10.be-semoire`, `d4-koordination-poste-de-decision`, `d2-aufgabe-rueckgrat`,
  `s4-kompass-und-nicht-erhalten`, `lauf4/ecran-befehle` → **EXIT 0**, 234 essais.
- `npm run build` → **EXIT 0**.
- Équilibre des lignes : **0 déséquilibre** sur les 21 fichiers source de la branche.
