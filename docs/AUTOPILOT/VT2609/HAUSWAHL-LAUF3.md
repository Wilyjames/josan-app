# LAUF 3 — LES SONDES ET LA LISTE DE CHOIX DE LA MAISON (clause 459)

08.10.2026, branche `l3-hauswahl`. le propriétaire, le 08.10 : « corriger tout ce qui n'est pas ok », « à fond ».

## LE CONSTAT

Depuis la clause 459 (« les listes de choix natives ne paraissent plus dans l'app »), une liste de choix est une **JosanWahl** (`src/modules/gemeinsam/JosanWahl.jsx`) : un bouton `.jw-knopf` qui porte l'ancre, et une feuille `role="listbox"` posée **par portail dans `document.body`** (clause 511), qui porte `data-anker="<ancre>.blatt"` et dont les options `role="option"` **n'existent dans le DOM qu'une fois la feuille ouverte**.

Compté dans le socle le 08.10 : **268 JosanWahl** dans l'app, dont **215 sans aucune ancre**, contre une poignée de `<select>` natifs encore en place (`AuthGate`, `legacy/App.jsx`, `RechnungAbgleich` l.476, `MaterialVerfolgung`, `KostenInventar`, `DatencenterView`, `MaSonstigeAntraege`, `SchwarzesBrett`, `VerlaufView`, `LnPostfach`). **L'app porte donc les DEUX formes**, et un outil qui n'en connaîtrait qu'une déplacerait le défaut au lieu de le fermer.

## TROIS DÉFAUTS, ET LE SECOND EST LE PIRE

**① La sonde ne trouve plus rien.** Un sélecteur qui nomme la balise (`.wp select`, `select.k2-in.st-sel`, `select.inp`) ne trouve plus l'élément : la recette sort BLOCKED « introuvable » sur un écran parfaitement monté. C'est ce qui a été mesuré le 08.10 au soir sur le staging (paquet `CbCej41A`) pour `vt2609-wirtschaft` et `vt2609-buero-monat`.

**② La sonde rend un VRAI « oui » pour un geste qui n'a rien fait.** Vingt lots portent leur propre poseur de champ, de la même forme : `const proto = el.tagName === "SELECT" ? HTMLSelectElement.prototype : HTMLInputElement.prototype`. Comme `data-anker` et `data-testid` sont posés **sur le bouton**, dès qu'un de ces poseurs vise une ancre il ramène le bouton, prend la branche `HTMLInputElement`, pose une propriété `value` sur un `<button>` que personne ne lit, et **rend `true`**. La recette est verte et l'écran n'a pas bougé. C'est exactement le défaut que [[un-pass-qui-commente-le-desastre]] nomme, et il était silencieux.

**③ La VALEUR d'une option n'existe plus.** La feuille de la maison ne porte que des libellés ; `JosanWahl` garde la valeur dans son état React. Tout geste qui désignait une option **par sa valeur** a perdu sa clef. Ce n'est pas un détail de forme : plusieurs gardes du LAUF 3 reposent dessus (voir « Ce qui est refusé, et pourquoi »).

## CE QUI A ÉTÉ POSÉ

### Le sélecteur partagé — `scripts/v10/schirm/proben/_hauswahl.mjs`

Il lit la **forme** de l'élément, joue le geste de cette forme, et la **NOMME** dans son verdict (`art: "nativ" | "hauswahl"`). Aucun verdict muet : toute sortie porte `{ ok, art, grund }`, et `grund` est rempli dès que `ok` est faux.

- `wahlFinden(page, cible, opts)` — reconnaît la forme et rend un chemin de retour vérifié.
- `waehlen(page, o, cible, texte, opts)` — le geste. `cible` est une ancre, un sélecteur CSS, ou `{ innerhalb, index }` / `{ innerhalb, enthaelt }` pour les 215 listes sans ancre. `texte` est un libellé, un **rang**, une **liste de fragments** (tous exigés), ou `{ wert, text }`.
- `lireWahl(page, cible)` — la valeur affichée sous les deux formes ; `wert` vaut `null` sur une hauswahl, un `null` qui **dit** son ignorance au lieu d'un zéro ([[une-source-absente-et-un-zero-disent-deux-choses]]).
- `wahlOptionenLesen(page, cible)` — ouvre la feuille, lit, **referme**.
- `wocheLesen` / `wocheSetzen` / `WOCHE_WAHL` — le sélecteur de semaine `.wp`, écrit **45 fois dans 15 sondes**. Une loi, un endroit.

Ce qu'il fait et que l'ancien `_josan-wahl.mjs` ne faisait pas :

1. **La feuille se cherche par son ancre** (`<ancre>.blatt`), sinon par l'`aria-controls` du bouton **ouvert** (le composant ne pose cet attribut qu'à l'ouverture), et seulement en dernier recours par `.jw-blatt` — et **la voie employée est nommée** (`blattWegArt`). Un `querySelector(".jw-blatt")` ramasse la feuille d'une autre liste restée ouverte et pose une valeur dans un autre champ sans que rien ne le dise.
2. **La feuille est attendue, pas supposée.** Un sommeil fixe de 250 ms rend vrai un jour et faux le jour où la machine est chargée ([[le-chargement-se-paie-avant-la-montre]]).
3. **Le choix est relu sur le bouton** après le clic : un clic qui part n'est pas un choix qui tient.
4. **Le point central de la ligne doit la rendre** (`elementFromPoint`) : c'était le défaut de la clause 511, où un clic tombait sur `.content` ([[clic-sur-l-emballage]]).
5. **Le niveau de correspondance est rendu** (`genau`, `wert`, `gleich-ohne-schrift`, `ohne-zeichen`, `enthalten`, `enthalten-alle`, `rang`) : un « contient » ne se lit jamais comme un « égale ». `opts.genau` refuse les niveaux larges.
6. **Un pictogramme de tête n'est pas un nom** : `« VT2609-U01 Mannheim »` égale `« 🏠 VT2609-U01 Mannheim »`, niveau `ohne-zeichen` — la leçon payée le 17.09 sur `UnterkunftVertraege` est reprise dans la loi commune.

`_josan-wahl.mjs` (lot H2, neuf sondes `u-*`) n'est plus qu'une **porte** vers ce module : même signature, même forme de résultat, plus `art`.

### Le poseur de champ partagé — `feldSetzen` de `_rz-el-gemeinsam.mjs`

Importé par **45 sondes**. Il garde son contrat à trois valeurs (`true` / `false` / `"option-absente"`), et il gagne :

- `alsHauswahl(selektor)` — pur, benché : traduit un sélecteur de balise en sélecteur de la maison. Les **classes** suivent l'enveloppe `.jw`, tout le reste suit le bouton (`select.k2-in.st-sel` → `.jw.k2-in.st-sel > .jw-knopf`).
- il **refuse** de remplir un bouton par un setter ;
- sur une hauswahl, **seul le libellé EXACT vaut**. `.wp select` recevait l'**index** de la semaine comme valeur (`value={i}`) : un « contient » sur `"3"` aurait cliqué `« KW 43 »` en croyant poser l'index 3. La fonction rend `"option-absente"` et dit quoi appeler.
- `feldWaehlen(page, selektor, ziel, opts)` — le geste nommé, pour le code neuf (rang, fragments, `{ wert, text }`).
- `feldGrund(selektor)` — le motif du dernier refus, qu'un retour `false` ne porte pas ([[refus-motif-obligatoire]]).

### La garde contre le vrai « oui » — 105 endroits, 80 fichiers

Tout endroit du dossier des sondes qui branche un setter sur la balise `el.tagName === "SELECT"`, sous ses **trois écritures**, est désormais **précédé d'une garde** qui refuse une JosanWahl et **lève**, avec un motif qui nomme la clause, la dette et le bon outil. Une recette sort alors BLOCKED en **disant** pourquoi, au lieu de rendre un vert faux.

La loi distingue ce qu'elle protège de ce qu'elle punirait à tort, et c'est pourquoi elle tient : les archives `_archiv-*` sont écartées (elles ne se rejouent pas) ; un RELEVÉ qui lit la balise sans rien écrire n'est pas un poseur ; et un lookup qui NOMME déjà `.jw-knopf` est sûr sans garde, parce qu'il n'a jamais cru qu'une liste était un `<select>`. Un rouge injuste finit par être désarmé, et le banc porte ces trois témoins.

## CE QUI EST REFUSÉ, ET POURQUOI

Deux gestes de `be/lnb-3.mjs` désignent un Baustellenkasten **par sa clé** et non par son titre, parce que le plan ouvre un Kasten **par homme** et que deux d'entre eux portent le même titre : viser le titre rattacherait la pièce au dossier d'un autre, où le ménage ne la retrouverait plus (garde écrite avant le 08.10). La clause 459 a retiré la valeur du DOM. Ces gestes sont donc **refusés avec leur motif**, et la dette est nommée : *l'option de JosanWahl doit porter sa valeur dans le DOM pour que ce geste redevienne jouable*. Convertir ce geste en un choix par titre aurait été contourner une garde, pas la servir ([[une-garde-se-respecte-elle-ne-se-contourne-pas]]).

Même refus nommé dans `selectSetzen` de `be/verwaltung-4.mjs` quand l'appel ne donne qu'une valeur.

## LES BANCS

- `src/__tests__/vt2609/hauswahl-selecteur-lauf3.test.js` — le sélecteur partagé, sur une doublure DOM des **deux formes** (`hauswahl-doublure-dom.js`), qui imite ce qui a cassé : feuille fermée, **aucune option dans le DOM** ; feuille posée dans `body`, pas sous son bouton.
- `src/__tests__/vt2609/hauswahl-feldsetzen-lauf3.test.js` — `alsHauswahl`, `feldSetzen`, `feldWaehlen`, dont les **deux témoins qui comptent** : un index posé sur une JosanWahl est refusé (jamais la semaine voisine), et un bouton de la maison n'est jamais rempli par un setter.
- `src/__tests__/vt2609/hauswahl-garde-des-poseurs-lauf3.test.js` — la loi sur le **code** des sondes : aucun poseur sans sa garde, sur tout le dossier, avec son témoin négatif (un poseur fabriqué sans garde doit être détecté, et un **commentaire** ne tient pas lieu de garde).

Chaque loi porte un témoin positif **et** un témoin négatif.

## LE TABLEAU, FICHIER PAR FICHIER

Les 62 fichiers de la campagne LAUF 3 qui visaient une liste de choix par la **balise** `select` (les deux exclus de ce lot, `rz-frei-statistiker-defizit` et `rz-frei-verwaltung`, sont confiés à `l3-rezepte2` et ne figurent pas ici).

« porte vers le sélecteur » dit par où le fichier atteint la loi commune : `_hauswahl` (import direct), `feldSetzen` (le poseur partagé, qui sert les deux formes depuis ce lot), `wahlSetzen` (l'ancienne porte du lot H2, qui délègue maintenant).

Les deux dernières colonnes comptent ce qui **reste** à convertir dans le fichier, commentaires exclus : chaque chiffre est un geste encore écrit contre la balise ou contre le prototype natif. Ces gestes ne rendent plus de vert faux (la garde les arrête), mais ils ne jouent pas encore sous la forme de la maison.

| fichier | garde posée | porte vers le sélecteur | `querySelectorAll("…select…")` restants | `HTMLSelectElement` restants |
| --- | --- | --- | --- | --- |
| `_rz-abschluss-gemeinsam.mjs` | oui | — | 1 | 2 |
| `_rz-dok-gemeinsam.mjs` | — | feldSetzen | 2 | 1 |
| `_rz-el-gemeinsam.mjs` | — | _hauswahl | 0 | 1 |
| `_rz-fg-gemeinsam.mjs` | — | — | 2 | 1 |
| `_vt2609-frei-gemeinsam.mjs` | — | — | 2 | 3 |
| `_vt2609-kampagne.mjs` | oui | — | 1 | 1 |
| `_vt2609-leser.mjs` | — | _hauswahl | 1 | 1 |
| `be/einsatzleiter-4.mjs` | oui | feldSetzen | 1 | 5 |
| `be/fahrgemeinschaft-1.mjs` | oui | feldSetzen | 2 | 1 |
| `be/fahrgemeinschaft-2.mjs` | oui | feldSetzen | 1 | 2 |
| `be/fuhrpark-1.mjs` | oui | feldSetzen | 1 | 5 |
| `be/fuhrpark-3.mjs` | — | — | 1 | 2 |
| `be/fuhrpark-4.mjs` | — | feldSetzen | 1 | 3 |
| `be/gf-1.mjs` | oui | — | 1 | 1 |
| `be/kraftstoff-2.mjs` | — | feldSetzen | 1 | 1 |
| `be/kraftstoff-3.mjs` | — | — | 4 | 2 |
| `be/lnb-1.mjs` | — | _hauswahl | 3 | 1 |
| `be/lnb-3.mjs` | — | _hauswahl | 4 | 2 |
| `be/lohn-3.mjs` | oui | _hauswahl | 3 | 2 |
| `be/material-2.mjs` | oui | feldSetzen | 4 | 3 |
| `be/material-3.mjs` | — | feldSetzen | 3 | 3 |
| `be/material-4.mjs` | oui | feldSetzen | 1 | 1 |
| `be/mitarbeiter-1.mjs` | — | _hauswahl | 0 | 0 |
| `be/mitarbeiter-3.mjs` | oui | _hauswahl | 1 | 1 |
| `be/mitarbeiter-4.mjs` | oui | — | 2 | 1 |
| `be/statistiker-1.mjs` | — | feldSetzen | 1 | 6 |
| `be/statistiker-2.mjs` | oui | feldSetzen | 5 | 5 |
| `be/statistiker-3.mjs` | — | _hauswahl+feldSetzen | 3 | 3 |
| `be/teamleiter-2.mjs` | oui | — | 1 | 2 |
| `be/teamleiter-3.mjs` | oui | — | 5 | 2 |
| `be/unterkunft-1.mjs` | oui | feldSetzen | 1 | 3 |
| `be/verwaltung-2.mjs` | oui | _hauswahl | 0 | 2 |
| `be/verwaltung-3.mjs` | oui | — | 2 | 1 |
| `be/verwaltung-4.mjs` | — | _hauswahl | 0 | 0 |
| `rz-abschluss-blick.schirm.mjs` | — | — | 1 | 0 |
| `rz-abschluss-sperre.schirm.mjs` | — | — | 1 | 0 |
| `rz-dok-lnb-postfach.schirm.mjs` | — | — | 2 | 1 |
| `rz-fp-ereignis.schirm.mjs` | — | — | 1 | 1 |
| `rz-fp-frei.schirm.mjs` | oui | — | 1 | 2 |
| `rz-fp-kfzkosten.schirm.mjs` | — | — | 1 | 1 |
| `rz-frei-fahrgemeinschaft.schirm.mjs` | — | — | 2 | 1 |
| `rz-frei-lnb.schirm.mjs` | — | — | 1 | 0 |
| `rz-frei-lohn-f1.schirm.mjs` | — | — | 2 | 1 |
| `rz-frei-statistiker-umlage.schirm.mjs` | — | — | 1 | 0 |
| `rz-lnb-ln.schirm.mjs` | — | — | 1 | 1 |
| `rz-lnb-rechnung.schirm.mjs` | — | — | 2 | 1 |
| `rz-lohn-monatsabschluss.schirm.mjs` | — | — | 2 | 2 |
| `rz-ma-rueckgabe.schirm.mjs` | — | — | 1 | 1 |
| `rz-master-gate-sweep.schirm.mjs` | — | — | 2 | 1 |
| `rz-vw-frei.schirm.mjs` | oui | — | 1 | 2 |
| `rz-vw-reparatur.schirm.mjs` | — | — | 1 | 1 |
| `u-akte.schirm.mjs` | oui | — | 3 | 2 |
| `u-dokument-ansicht.schirm.mjs` | — | wahlSetzen | 2 | 0 |
| `u-import-vorschau.schirm.mjs` | oui | — | 1 | 1 |
| `u-nachweis-panel.schirm.mjs` | oui | — | 1 | 1 |
| `u-schicht-detail.schirm.mjs` | oui | — | 1 | 1 |
| `u-wochenplan-material.schirm.mjs` | oui | — | 1 | 1 |
| `u-wochenplan-zelle-zusatz.schirm.mjs` | oui | — | 1 | 1 |
| `vt2609-gleich-ueberall.schirm.mjs` | — | — | 1 | 1 |
| `vt2609-rechnungen-oracle.schirm.mjs` | — | — | 2 | 1 |
| `vt2609-statistik-oracle.schirm.mjs` | — | — | 1 | 1 |
| `vt2609-vier-schirme.schirm.mjs` | — | _hauswahl | 1 | 1 |

## LES CONVERSIONS FAITES, GESTE PAR GESTE

| fichier | le geste | l'élément de l'app | forme aujourd'hui | conversion |
| --- | --- | --- | --- | --- |
| `_rz-el-gemeinsam.mjs` | `feldSetzen` (45 sondes l'importent) | tout champ visé par un sélecteur | les deux | reconnaît la JosanWahl, refuse le setter sur un bouton, exige le libellé exact ; `alsHauswahl`, `feldWaehlen`, `feldGrund` |
| `_rz-el-gemeinsam.mjs` | `wochenKopf` / `wocheSichern` | `.wp` (`App.jsx` l.3339) | hauswahl | `wochenKopfVoll` joint les semaines par `wocheLesen` ; le choix par `wocheSetzen(i)` |
| `_josan-wahl.mjs` | `wahlSetzen` / `wahlOptionen` (9 sondes `u-*`) | listes à ancre | les deux | délègue à `_hauswahl.mjs` : feuille par l'ancre, attente réelle, verdict nommé |
| `_vt2609-leser.mjs` | `wocheWaehlen(libellé)` | `.wp` | hauswahl | `wocheSetzen`, et les options lues par `wocheLesen` en cas de refus |
| `be/einsatzleiter-2.mjs` | `wocheWaehlen(i)`, la semaine du board `.ub` | `.wp` | hauswahl | `wocheSetzen(i)` / `wocheLesen().gewaehlt` |
| `be/lnb-1.mjs` | `wocheLesen` (couverture du jour) | `.wp` | hauswahl | `hwWocheLesen`, le libellé lu sur le bouton |
| `be/lnb-3.mjs` | `panelLesen` (relevé du panneau 🎯) | `RechnungAbgleich.jsx` l.181-292 | hauswahl ×6 | lit `select, .jw-knopf` sans ouvrir ; `anzahl: null` sur la hauswahl |
| `be/lnb-3.mjs` | `panelSelect(idx, teil)` | idem, sans ancre | hauswahl | `waehlen` par rang dans `{ sel: "section.sec", hat: ".ln-panel", text: "🎯", innen: ".ln-panel" }` |
| `be/lnb-3.mjs` | `panelSelectOptionen` | idem | hauswahl | `wahlOptionenLesen` ; `wert: null`, le rang devient la clef |
| `be/lnb-3.mjs` | `panelSelectWert` → `panelSelectRang` | Von / Bis du mode 🗓 | hauswahl | le dimanche se retrouve par la **date** de son libellé (`tagLabelsVon`), puis par son rang |
| `be/lnb-3.mjs` | `tbFicheLesen` / `tbFicheSelect` / `tbFicheOptionen` | `LnManagementView.jsx` l.1529-1567 | hauswahl ×6 | sortis de l'`evaluate`, conteneur `{ sel: ".ln-panel", hat: "textarea", text: "🛠" }` ; **refus nommé** quand le geste exige la clé |
| `be/lnb-3.mjs` | `tbZeitraumWaehlen` | Von / Bis de la fiche 🛠 | hauswahl | `zeitraumPaare` paire désormais des **rangs** et non des valeurs |
| `be/lnb-3.mjs` | `postfachBaustellen` / `…Waehlen` | `BaustellenPostfach.jsx` l.1056 | hauswahl | conteneur `{ sel: "label", text: "Baustelle", selbst: true }` ; les 6 appels passent le rang |
| `be/lnb-3.mjs` | `postfachFeld(…, "select", …)` | `BaustellenPostfach.jsx` l.423, 430, 477 | hauswahl | `postfachSelect` par rang visible dans la section ➕ |
| `be/lnb-3.mjs` | `wochenLesen` / `wocheWaehlen(tagISO)` | `.wp` | hauswahl | `hwWocheLesen` + `wocheSetzen(ziel.i)` |
| `be/lohn-3.mjs` | la carte des Konditionen, reconnue par son contenu | `BueroTab.jsx` l.489, 494, 566 | hauswahl ×3 | conteneurs `{ sel: ".uk-karte", ohne: 'input[type=date]', hatMind: { sel: "select, .jw-knopf", n: 2 } }` ; le Mitarbeiter par égalité (le « ⚙ » de son option est retiré aux deux bouts), le Modus par son rang |
| `be/lohn-3.mjs` | `kondiLesen` (relevé) | idem | hauswahl | rend le LIBELLÉ quand la valeur n'est pas lisible, et dit sous quelle forme |
| `be/lohn-3.mjs` | `nachweisWahl` (l'homme et LE MOIS) | `NachweisTab.jsx` l.295, 302 | hauswahl ×2 | l'homme : sa valeur EST son nom ; le mois : `monatSetzen` recalcule `monthLabel` dans les **six langues** de la maison et cherche l'égalité |
| `be/lohn-3.mjs` | `verlaufWahl` | la barre du Mitarbeiter-Verlauf | hauswahl | la valeur EST le nom : le geste passe des deux côtés |
| `be/mitarbeiter-3.mjs` | le formulaire du Schicht-Tausch | `MaSonstigeAntraege.jsx` l.224, 233 | hauswahl x2 | les options lues feuille ouverte, le choix par leur RANG, et le collegue RELU par son NOM (la valeur n est plus lisible) |
| `be/mitarbeiter-3.mjs` | la feuille de Rueckgabe | `MaterialMaBereich.jsx` l.606, 614 | hauswahl x2 | le libelle de la Baustelle n est PAS sa valeur (« nom (quantite) ») : l option se trouve par un DEBUT de chaine, se pose par son rang, et la relecture compare le debut — jamais une inclusion, qui elirait B01 dans B012. Le Zustand par son rang 0 |
| `be/material-1.mjs` | `wochenLesen` / `wocheWaehlen(i)` / `materialDa` | `.wp` | hauswahl | `wocheLesen` / `wocheSetzen` ; la présence lit **les deux** formes |
| `be/material-2.mjs` | `wochenwahl` (présence) | `.wp` | hauswahl | lit `select, .jw-knopf` |
| `be/mitarbeiter-1.mjs` | `heuteSpalteSichern` (parcourt les semaines) | `.wp` | hauswahl | les semaines lues **une fois**, le choix par rang |
| `be/statistiker-3.mjs` | relevé de la semaine ×2, `wocheWaehlen(i)` | `.wp` | hauswahl | relevé sur le bouton (`anzahl: null`), choix par `wocheSetzen` |
| `be/verwaltung-2.mjs` | les trois listes du formulaire 🎓 | `VerwaltungBereich.jsx` l.1348, 1363, 1371 | hauswahl ×3 | `waehlen` : le Mitarbeiter par égalité, la Baustelle par son ancre et son rang 0, le paiement par son rang 0 (leurs libellés passent par `tt()`) |
| `be/verwaltung-2.mjs` | `maWaehlen` (en-tête 🗄️) | liste de l'en-tête | hauswahl | conteneur `{ … innen: ".sec-h" }`, égalité stricte |
| `be/verwaltung-2.mjs` | le Dokumenttyp du formulaire 🗄️ | liste du formulaire | hauswahl | `{ wert: id, text }` — l'id du registre **et** le nom lu sur le même écran |
| `be/verwaltung-2.mjs` | « Bezahlt? » remis à « offen » | 3ᵉ liste de la fiche 🎓 | hauswahl | par le rang 0 : la valeur `bezahlt` de l'autre option n'existe plus dans la feuille |
| `be/verwaltung-4.mjs` | `selectSetzen` (6 appels) | `pruef-status`, `bestaetigungen-ma`, Vertraege, Bestellungen | hauswahl | `waehlen` avec `genau`, conteneur par le pictogramme de section ; **refus nommé** quand l'appel ne donne qu'une valeur |
| `vt2609-vier-schirme.schirm.mjs` | la semaine du Wochenplan | `.wp` | hauswahl | `wocheSetzen(WOCHE)` |
| 80 fichiers du dossier | tout poseur de champ qui branche sur la balise | tout élément visé | les deux | garde qui **lève** au lieu de rendre un vert faux (105 endroits, trois écritures du poseur) |

## CE QUI RESTE, ET POURQUOI

Les chiffres du tableau ci-dessus le disent fichier par fichier. Ce qui reste, ce sont les gestes que **chaque lot porte en propre** : une copie du poseur, un `evaluate` qui cherche un `select` dans un conteneur sans nom, un choix par la valeur d'une option.

**La raison est technique et elle a un nom : la conversion n'est pas mécanique.** Chaque geste restant demande de lire le composant de l'app pour deux choses, et aucune ne se devine :

1. **Quelle forme a l'élément aujourd'hui** — l'app porte les deux, et 215 de ses 268 JosanWahl ne portent aucune ancre : seul le conteneur et le rang les désignent, et le rang dépend de l'ordre réel du JSX.
2. **Si la CLEF du geste survit à la clause 459** — et plusieurs n'y survivent pas. Les deux gestes de `lnb-3` et un de `verwaltung-4` ont dû être **refusés** plutôt que convertis, parce que la garde qu'ils servent repose sur la valeur de l'option, que la feuille de la maison ne porte pas. Une réécriture en bloc les aurait convertis en choix par titre, ce qui aurait rattaché de l'argent au dossier d'un autre homme sans que rien ne le dise. C'est la raison pour laquelle ce lot a converti **les portes partagées d'abord** (`feldSetzen`, 45 sondes ; `_josan-wahl`, 9 sondes ; `wocheSetzen`, 15 sondes) et posé **la garde partout** : un geste non converti rend aujourd'hui un BLOCKED qui dit son motif, et plus jamais un vert faux.

### Confié à `l3-rezepte2`, hors de ce lot

`rz-frei-statistiker-defizit`, `rz-frei-statistiker-erloes`, `rz-frei-master`, `rz-frei-verwaltung`, `scripts/v10/balayage/lauf3-namen-formen.mjs`.

### Laissés nommés, hors campagne

`scripts/v10/schirm/proben/_archiv-v6-lohn-august/*` (12 fichiers) : archive d'un lauf d'août, qui ne se rejoue pas. Les sondes `s01`–`s99`, `k0*`, `mesureur-*`, `zz-*`, `m8-*`, `p-*`, `l2-*`, `lohn-*`, `anmeldung-*`, `cache-leeren-*` et `vt10f-*` appartiennent à des campagnes closes (les 500 exécutions, VT10F du 10.09) ; elles ont **reçu la garde** mais pas la conversion, et elles ne sont pas sur le chemin du LAUF 3.

## LE MOIS N'EST PLUS UNE DETTE, ET VOICI POURQUOI

Le sélecteur de mois du Nachweis portait `value="2026-09"` et un libellé traduit : la sonde posait la valeur, et la clause 459 l'a retirée du DOM. C'est la seconde recette que le 08.10 au soir a vue tomber (`vt2609-buero-monat`).

Ce libellé n'est pas un mot traduit à la main : il est **calculé**, et la formule est écrite chez son producteur — `new Date(annee, mois - 1, 1).toLocaleDateString(activeLocale(), { month: "long", year: "numeric" })` (`src/lib/dates.js` l.199). `monatMarken` / `monatSetzen` le **recalculent**, pour les **six langues** de la maison (`src/i18n.js` l.2828), et cherchent l'**égalité**. Aucune devinette : la même fonction, les mêmes données, et l'égalité vérifiée sur ce que l'écran montre ([[lire-la-forme-chez-son-producteur]]). Les six langues sont essayées, pas seulement celle qu'on croit : un compte de la campagne peut rendre une autre langue, et une sonde qui n'essaierait que l'allemand rougirait sur un écran parfait.

## LA DETTE DE L'APP, NOMMÉE

Un geste qui doit désigner une option **par sa clé** ne peut plus le faire : `JosanWahl` garde la valeur dans son état React et n'en met rien dans le DOM. Trois gestes du LAUF 3 en dépendent encore, et ils sortent BLOCKED en le disant : deux Baustellenkästen de `be/lnb-3` et un appel de `selectSetzen` dans `be/verwaltung-4`. Partout ailleurs, la clef a pu être remplacée sans rien perdre — par le **rang** quand l'ordre du JSX le fixe, par le **nom** quand la valeur EST le nom, par le **libellé recalculé** quand une formule le produit.

Le remède est dans l'app, pas dans les sondes : que l'option de `JosanWahl` porte sa valeur dans le DOM de la feuille (un `data-wert` sur le `[role="option"]`). Une ligne dans le composant rouvrirait les trois gestes, et rendrait au passage le rang inutile partout où la valeur est la vraie clef. **Ce lot ne touche aucun fichier de l'app** : la décision revient à le propriétaire.
