# T27 — inventaire des endroits qui affichent un statut

Méthode : on ne juge pas le code, on juge **ce qui arrive à l'écran**. Pour
chaque endroit, on remonte au domaine de valeurs du champ (la table ou la
fonction qui le produit), et on regarde si une **clé machine** peut y passer.

Une clé machine, c'est deux formes et deux seulement :
le **serpent** (`in_pruefung`, `papier_zu_pruefen`) et l'**umlaut replié en
ASCII** (`geprueft`, `verfuegbar`, `bestaetigt`). Un mot allemand ordinaire
(« Entwurf », « gesendet », « genehmigt ») n'en est pas un.

## A — FAUTES : la clé brute arrive vraiment à l'écran

| fichier:ligne | champ | domaine | état |
|---|---|---|---|
| `src/legacy/App.jsx:21556` | `a.status` (Antrag du MA) | `eingereicht`, `in_pruefung`, `kollege`, `beantragt`, `rueckfrage`, `storniert` | **FAUTE T27-1**, envoyée à A (compte A) |
| `src/modules/verwaltung/components/VerwaltungBereich.jsx:2020` | `a.status` (Urlaubsantrag) | le même | **corrigé** sur `m3/t27-1112` |

Mesure du second, en rendu, avant correctif :
`… 01.12.26 – 03.12.26 in_pruefung … rueckfrage … kollege … beantragt …`

## B — Cités par le concept, mais DÉJÀ propres (mesurés, non touchés)

| fichier:ligne | pourquoi ce n'en est pas une |
|---|---|
| `src/modules/abwesenheit/components/AbwesenheitenView.jsx:38` | `z.status` vient de `periodenStatus` (`abwesenheit/logic.js:48`) : `aktiv`, `vorbei`, `kommend`, `unbekannt`. Les Anträge non approuvés n'entrent pas dans la liste. |
| `src/modules/dateien/components/DokumentAnsicht.jsx:997` | `d.zustand` ∈ `DOKUMENT_ZUSTAENDE` (`lib/dokument/objekt.js:96`) : « Entwurf », « zu ergänzen », « gesendet »… |
| `src/modules/dateien/components/DokumentAnsicht.jsx:223` | `DIM_FARBE` est une table de COULEURS. L'écran (l. 1197) rend `dimensionen[k].satz` = `DIMENSION_SATZ` (`lib/dokument/vertrauen.js:941`), une phrase allemande. |
| `src/i18n.js:17` | `tt()` est l'identité : c'est la CAUSE du défaut, pas un endroit d'affichage. Fichier non touché. |

## C — Autres candidats examinés et écartés

| fichier:ligne | ce qui s'affiche |
|---|---|
| `src/modules/fahrgemeinschaft/components/FgVorschlaege.jsx:434` | « Bestätigt », « Problem » |
| `src/modules/material/components/MaterialVerfolgung.jsx:879` | « im Lager », « vollständig angenommen », « Ausgabe fehlgeschlagen » |
| `src/modules/einsatzsteuerung/components/SchichtDetail.jsx:562` et les `TABLE[x] \|\| x` du même fichier | passent déjà par une table de libellés |
| `src/modules/smart/components/DossierSchirm.jsx:438` | **non examiné à fond : Smart appartient au compte M2** — pas touché, signalé ici |

## D — Le vrai danger, et comment il est tenu

QUATRE tables de statuts d'Antrag vivaient côte à côte :

- `src/modules/antraege/timeline.js:29` — `ANTRAG_TIMELINE_WORT` (le canon déclaré)
- `src/modules/chat/gesendetAnsicht.js:11` — `ZWISCHEN`
- `src/modules/dispoteam/komm/kommRubriken.js:77` — `AST`
- `src/components/MaSearch.jsx:18` — `ANTRAG_STATUS_TEXT`

(plus `src/modules/abwesenheit/logic.js:288`, `antragStatusMeldung`.)

Elles ne sont **pas** réécrites : aucun mot d'écran ne bouge chez elles. Mais
le banc ③ de
`src/modules/gemeinsam/__tests__/t27-keine-rohschluessel-am-schirm.test.jsx`
exige que la table unique connaisse **chacune de leurs clés**. Un état neuf ne
peut donc plus atteindre un écran sans son mot.

Les faire passer toutes à `statusWort` est l'étape suivante possible — elle
CHANGE des mots d'écran (« in Prüfung » → « In Prüfung » dans la recherche MA,
« offen » → « Eingereicht » dans les rubriques du Dispo-Team). C'est un choix
de mots, pas une faute : elle demande un accord.
