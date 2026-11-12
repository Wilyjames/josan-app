# X05 MISSING REASON — la famille du RETOUR MUET

**O4** (paie et administration) · 22.10.2026 · branche `sim5/korrektur-o4`

## §0 · De quoi ce lot est la seconde moitié

Le lot précédent (`fix/X05-MISSING-REASON.md`, `fix/X05-LOHN-DATEIEN.md`) a fermé
les refus que la **garde prononce** : ils arrivent à l'écran avec leur texte exact,
et aucune section n'offre un geste qu'elle sait refusé.

Ce lot ferme l'autre moitié de la même loi. Le défaut n'est plus un refus perdu en
route, c'est un **non-effet silencieux** : une porte qui ne **lève** pas mais **rend**
le faux (`null`, un objet sans la pièce attendue, une liste de rejets), et un écran
qui ne lit que le cas heureux. La personne clique, la maison ne fait pas ce qu'elle
attendait, et le message qui remonte est rassurant.

Ce n'est **pas** un refus de droit : ceux-là parlent déjà, partout où j'ai regardé.

## §1 · Méthode — deux balayages, reproductibles

Les deux scanners sont dans le brouillon de session, pas livrés (ils ne valent que
pour ce balayage) ; leur loi est ici pour qu'on puisse les refaire.

1. **Un retour de porte testé.** Toute ligne qui `await` et **assigne**, suivie dans
   les 8 lignes d'un `if` qui teste cette variable. → **44 chemins** dans les six
   modules + `stammdatenTabellen.js`.
2. **Un toast de succès après une écriture conditionnelle.** Un `if (…) {` ouvert
   au **même niveau d'indentation** que le toast, et refermé **avant** lui.
   → **5 chemins**.

## §2 · L'inventaire, classé

| | chemin | la porte | ce qui rend le faux | atteignable | verdict |
|---|---|---|---|---|---|
| **B** | `verwaltung/components/VerwaltungBereich.jsx:2500-2504` | `medizinischOeffnen` | `getFile(r.dateiId)` rend `null` : le binaire a été effacé, la fiche garde son `dateiId` | **oui, prouvé** | **ÉCART — corrigé** |
| **C** | `datencenter/components/DatencenterSituationen.jsx:75-76` | `zeigerSetzen` via `vorschlaegeErzeugen` | la porte **rend** `{refus}` ; le moteur les compte dans `abgelehnt` | **oui, prouvé** | **ÉCART — corrigé** |
| D | `verwaltung/components/FunktionsListe.jsx:206` | `onUebernehmen` via `rufen` | `rufen` rend `false` | oui | **non-écart** (§4-a) |
| E | `datencenter/components/DatencenterSituationen.jsx:37` | `vorschlagBestaetigen` / `vorschlagVerwerfen` via `porte()` | un `r` nul tomberait dans le succès | **non** (§4-b) | non-écart |
| F | `dateien/components/DokumentAnsicht.jsx:682, 702, 842` | `onExport` / `onAnsehen` | `melde(r)` traite le refus d'abord | — | **non-écart** (§4-c) |
| G | `lohn/*` — 18 chemins (`repository.js`, `klaerung.js`, `buero.js`) | les verrous de mois, de document, de clarification | `if (x) throw new Error(x)` | — | non-écart : le refus **lève**, donc il parle |
| H | 7 chemins `const ja = await frage(…)` | — | une question annulée | — | non-écart : un « non » de la personne n'est pas un refus de la maison |
| I | `verwaltung/components/VerwaltungBereich.jsx:1796`, `dateien/.../BaustellenPostfach.jsx:839` | `getFile` | fichier absent | oui | non-écart : **ils le disent déjà** — et c'est eux qui ont servi de modèle à B |
| J | `datencenter/planAusfuehrung.js:75`, `registerRepository.js:364` | — | — | — | non-écart : le refus est **rendu dans la structure du plan**, pas avalé |

Le tableau ci-dessus est la lecture; **l'inventaire complet, cas par cas, est en
annexe lisible par machine** : `fix/X05-FAMILLE-RES-MUET-INVENTAIRE.jsonl`, une ligne
par chemin avec `fichier`, `ligne`, `porte`, `verdict`, `atteignable`, `pourquoi`.

**55 cas, tous tranchés — aucun laissé « à voir ».**

| verdict | cas |
|---|---|
| **écart — corrigé** | **2** (B et C) |
| **écart mineur — non corrigé, nommé** | **1** (§9bis) |
| pas un écart | 50 |
| pas un écart, et **la meilleure forme de la maison** | 1 (`DatencenterView.jsx:345`) |
| pas un écart, et **le précédent de ma propre clause** | 1 (`textExtraktion.js:102`) |

Deux cas méritent d'être lus par qui reprendra cette famille, parce qu'ils sont le
**modèle** et non le défaut :

- **`datencenter/components/DatencenterView.jsx:345`** (et `:364`) repeint sur l'état
  **réel** puis nomme le motif avec **deux clefs déjà traduites dans les cinq langues**.
  Son commentaire dit même pourquoi : *« une tournure neuve n'aurait parlé qu'allemand,
  et le refus muet serait resté muet pour cinq sixièmes de la maison »*.
- **`datencenter/textExtraktion.js:102`** — *« ZÉRO PAGE N'EST PAS UN SUCCÈS »* (S105-5).
  C'est exactement la loi de ma clause ⑩, *« un zéro par refus n'est pas un zéro par
  calme »*, déjà posée ici par une autre main. Je ne l'ai pas inventée : je l'ai étendue.

Et un cas corrobore le correctif **C** de l'extérieur : `registerNachfuehrung.js:69`, la
veille de fond, **range déjà** le compte des rejets (`abgelehnt: v.abgelehnt.length`).
L'écran de `DatencenterSituationen` était bien le **seul** à le laisser tomber.

## §3 · Les deux écarts, et la preuve qu'ils sont atteignables

Un correctif sur un cas que la maison ne produit jamais est un rouge d'intention.
Les deux faits sont donc des clauses du banc, pas une lecture de source.

### B · l'accès médical disait « c'est tracé » quand rien ne descendait

`medizinischOeffnen` (`verwaltung/repository.js:1728`) **écrit toujours** : elle range
l'accès au journal DSGVO et pose sa ligne de Verlauf. Elle rend ensuite
`{ dateiId, fname }` (`:1759`). L'écran faisait :

```js
if (r.dateiId) { const f = await getFile(r.dateiId);
  if (f && f.data) { downloadDataUrl(…); } }        // ← le silence est ici
toast("🔒 Zugriff protokolliert (DSGVO)" + (r.dateiId ? "" : " · keine Datei hinterlegt"));
```

Le toast connaissait **deux** cas sur trois. Le troisième — *le dossier revendique une
pièce, mais le binaire n'est plus là* — tombait dans le cas heureux.

**Atteignable** (clause ① du banc) : `getFile(id)` = `sGet("file:"+id, null)`
(`lib/files.js:130`), et le dépôt **efface** le binaire dès qu'un `dateiId` n'est plus
revendiqué par aucune pièce (`verwaltung/repository.js:998`, `dateiEntfernen`, sous la
garde `nochBeansprucht` de `:996-997`). Une fiche qui garde son `dateiId` après cet
effacement tombe exactement ici.

La trace **reste dite** dans les trois cas : l'accès a vraiment eu lieu, il est écrit
durablement, et le taire serait le second tort (décision n°403).

### C · la recherche de propositions comptait les refus et ne les disait pas

`zeigerSetzen` **rend** son refus (`{ refus: … }`) au lieu de le lever. Le moteur
`vorschlagLauf.js:75` les empile dans `abgelehnt` et les range même dans les détails du
Verlauf (`:82`). L'écran (`:75-76`) annonçait `Neue Vorschläge: N · geprüfte Dokumente: M`
— **jamais `abgelehnt`**.

Le pire cas était le plus muet : douze portes disent non, et le compte-rendu affichait
« Neue Vorschläge: 0 » sur le ton d'une **info**. *Un zéro par refus n'est pas un zéro
par calme*, et c'est la clause ⑩ du banc.

**Atteignable** (clause ②) : le banc appelle `zeigerSetzen` avec une racine inconnue et
exige un `{refus}`. Les motifs sont de la donnée ordinaire — `ohne_wurzel`,
`ziel_art_unbekannt`, `zeiger_rolle_unbekannt` (`registerRepository.js:494-499`).

## §4 · Les non-écarts, nommés pour qu'on ne les rouvre pas

**a · `FunktionsListe.jsx:206`** — `if (ok) setWahl(…)` sans `else` **ressemble** au
défaut. Ce n'en est pas un : `rufen` (`:136-160`) parle sur **tous** ses chemins —
`setRefusText` quand aucune porte n'est branchée, le toast du succès, `setRefusText`
pour la cascade `zuordnungFehler`. Le `if (ok)` ne décide que si la main se vide
(décision S201-1, délibérée : *« la main ne se vide QUE si la maison a pris »*).

**b · le helper `porte()`** de `DatencenterSituationen.jsx:34-44` traite `r.refus`, les
levées, et le succès. Un `r` **nul** tomberait dans le succès — mais les deux portes
qu'il appelle rendent **toujours** un objet (`vorschlagBestaetigen` rend `{refus}` ou la
fiche ; `vorschlagVerwerfen` rend `{refus}` ou délègue à `zeigerSchliessen`). Le helper
est sain **par la convention de ces portes** : c'est un couplage documenté ici, pas un
écart. Si une porte de cette famille se met un jour à rendre `null`, ce helper se tait.

**c · `DokumentAnsicht.jsx`** — ses trois toasts suivent un `if (melde(r)) return;` : le
refus est traité **avant**, par un helper nommé. C'est la bonne forme, et elle existait
déjà.

## §5 · Pourquoi le banc éprouve des fonctions et non des clics

La maison n'a **ni jsdom ni testing-library**, et aucune dépendance ne peut être ajoutée
(interdit de campagne). Les bancs qui « éprouvent » un handler lisent donc sa **source** —
`agenten-bauD-frage-vor-dem-geld.test.jsx:104` cherche la graphie d'un `onClick`. C'est
un rouge d'intention : il tombe dès qu'on réécrit la même loi autrement, et il ne dit
rien de ce que la personne lit.

L'idiome de la maison pour **ce qu'on dit à la personne** existe déjà, et il est
éprouvable pour de vrai : des fonctions pures exportées — `lohnSperrGrundText`,
`lohnKlaerungFallText`, `lohnDokumentSperrText`, `vmaRechtText`, `fallNummerText`.

Le correctif suit cet idiome : il **sort du corps du handler la décision « qu'est-ce
qu'on lui dit »** et la nomme. Ce n'est pas un détour pour le banc — c'est ce qui rend
la phrase relisible et comparable entre ses trois cas.

Banc : `src/modules/verwaltung/__tests__/sim5-x05-famille-res-muet.test.jsx`, 10 clauses.

**Le rouge a parlé de la loi, pas d'un module absent.** Les deux fonctions ont d'abord
été posées **au comportement d'aujourd'hui, mot pour mot** : les 4 clauses nommées
« LE DEFAUT » sont tombées, les 6 autres sont passées — dont les deux faits
d'atteignabilité. `evidence/X05-FAMILLE-RES-MUET/fix/rouge.txt`.

## §6 · Ce qui est touché

| fichier | geste |
|---|---|
| `src/modules/verwaltung/meldungen.js` | **neuf** — `medizinischZugriffMeldung` |
| `src/modules/datencenter/meldungen.js` | **neuf** — `vorschlagLaufMeldung` |
| `src/modules/verwaltung/components/VerwaltungBereich.jsx` | **6 lignes pour 6**, 3114 → 3114 |
| `src/modules/datencenter/components/DatencenterSituationen.jsx` | **3 lignes pour 3**, 185 → 185 |
| `src/modules/verwaltung/__tests__/sim5-x05-famille-res-muet.test.jsx` | **neuf** — 10 clauses |

`VerwaltungBereich.jsx` est **cité par ligne** par les bancs du LAUF 4 : l'interdit
« REMPLACER JAMAIS INSÉRER » s'y applique. Vérifié trois fois — `git diff --numstat`
rend `6 6`, le compte total est inchangé, et **chaque hunk est `@@ -N +N @@`**. L'import
est replié sur la ligne 22 existante plutôt qu'inséré. Même discipline appliquée à
`DatencenterSituationen.jsx` (`3 3`) bien qu'il ne soit cité que par **nom**
(`w455-lot-d-drei-blicke-und-die-zeiger.test.js:281`, une liste de fichiers).

**Les phrases sont déjà traduites** : `tt("Datei nicht gefunden")` (5 tables i18n) et
`tt("abgelehnt")` (i18n.js:283). Aucune clef neuve.

## §7 · Les voisins

| | |
|---|---|
| `src/modules/verwaltung/__tests__` | **79 fichiers / 1004 clauses — vert** |
| `src/modules/datencenter/__tests__` | **32 fichiers / 360 clauses — vert** |
| ESLint, les 5 fichiers touchés | **propre** |
| Gate Sweep | **673 / 4206 verts / 0 rouge / 3197 sans / 69 sans tor** — identique à toutes les lectures de la campagne |
| `BEFUNDE-M4.jsonl` | relu : **aucun rouge tenu ouvert** chez moi (sa seule entrée voisine vise `antraege`, à O3) |

Aucun banc ne citait les phrases touchées. Les deux sondes du Prüfstand qui les
mentionnent restent satisfaites : `scripts/v10/schirm/proben/be/verwaltung-3.mjs:2578`
n'en parle qu'en **commentaire**, et `scripts/v10/oeil/r07-a10-medizinisch-loeschen-probe.mjs:274`
cherche `/protokolliert/`, que les **trois** cas gardent.

Un fichier de mesure (`docs/AUTOPILOT/REPRISE-2026-10-01/mesures/k3-datencenter-messung.json`)
a été réécrit par le passage des bancs : bruit de machine (`win32` → `linux`, des
millisecondes), hors périmètre — **rendu tel qu'il était, non livré**.

## §8 · Ce que je n'ai pas fait

- **Aucun droit n'a bougé.** Ni la matrice, ni `DISPO_ALLOW`, ni une porte. Ce lot ne
  parle que de ce qui est **dit** après un geste.
- **Aucun fichier hors périmètre.** `src/lib` intact, `App.jsx` intact.
- **Le cas E n'est pas « durci ».** Ajouter une branche pour un `r` nul que les portes
  ne produisent pas serait du code contre un cas imaginaire. Il est **documenté** en
  §4-b, ce qui coûte zéro ligne et se relit.
- **Aucune dépendance**, aucun compte staging, aucun navigateur, aucun déploiement.

## §9bis · Un écart mineur trouvé en finissant l'inventaire, et NON corrigé

**`dokumentation/repository.js:1411` ET `:1468`** — le PDF de table des matières d'un
dossier ZIP est best-effort, et le `catch` ne fait qu'un `console.warn`. Un dossier part
donc **sans son index** et personne ne l'apprend — la forme même que la décision **n°158**
(`agenten-spur-stille-schreibungen`) reproche.

> **Rectificatif du 22.10 au soir — deux erreurs dans ma propre première rédaction,
> corrigées après vérification à la source.**
>
> 1. **J'avais nommé la mauvaise cause.** J'écrivais « `if (roh)` sans `else`, atteignable ».
>    C'est faux : `pdfBytes` (`lib/export/pdf.js:362-365`) rend
>    `new Uint8Array(doc.output("arraybuffer"))` — **toujours vrai** — ou **lève**. Le
>    `if (roh)` est donc mort en pratique, et la vraie silence est **le `catch`**. Il est
>    bien atteignable : `baueDokument` lève `Kein gültiges Dokument` dès que `!dok.titel`
>    (`pdf.js:126`), et l'import dynamique peut échouer aussi. Un correctif bâti sur ma
>    première lecture aurait durci une branche morte et laissé le silence intact.
> 2. **Le défaut est à DEUX endroits, pas un.** `:1411` porte le même `catch` muet, sans
>    même un `if`. Mon balayage l'avait manqué parce qu'il affecte directement dans
>    `dateien[…]` sans passer par un `const … = await` testé ensuite — limite connue du
>    scanner, écrite dans l'annexe pour qui le refera.
>
> Ironie utile : `:1411` porte juste au-dessus un long commentaire sur un **autre** danger
> silencieux du même ZIP — une collision de nom qui aurait écrasé le PDF du livre
> *« silencieusement, puisqu'un objet n'a qu'une clef par nom »*. Celui qui a posé cette
> garde était donc en alerte sur les silences de ce zip, ce qui fait du `catch` muet un
> **oubli, pas un choix**.

Je ne le corrige pas dans ce lot, et c'est un choix, pas un oubli : **ce qu'il faut dire
à quelqu'un dont le dossier est complet SAUF son index est une question de produit**
(un toast, qui aura disparu quand il ouvrira le zip ? une ligne **dans** le zip, qui
voyage avec lui ? rien, parce que l'index est un extra ?). Je ne tranche pas à la place
de le propriétaire pour un geste qui change ce que reçoit un destinataire.

**Ma recommandation** : une ligne dans le zip, parce qu'elle voyage avec le dossier et
se relit quand on l'ouvre — un toast, lui, meurt avant.

**Ce que j'ai cherché pour rendre la décision bon marché**, puisque le reste du lot
montre que suivre une convention existante n'est pas arbitrer :

- **une convention maison pour une note DANS un dossier** — il n'y en a pas. `JAHR_HINWEIS`
  (`dokumentation/logic.js:538`) est un sous-titre **dans un PDF**, pas un fichier de note.
  Les seules clefs que `dateien[…]` reçoit sont des PDF et des Belege. Donc la forme (a)
  serait une **invention**, pas une conformité.
- **une phrase déjà traduite** pour un export incomplet — il n'y en a pas non plus.
  `Export unvollständig`, `ohne Inhaltsverzeichnis`, `Teilweise` : **0** bloc chacun. Seul
  le mot `unvollständig` existe dans les cinq langues. Donc la forme (b) demande une
  **phrase neuve dans les cinq blocs**.

La question est donc **plus nette qu'hier** — ce n'est pas « que faire d'un retour faux »
mais « que dire quand la fabrication de l'index a **levé** » — et moins chère à trancher.
Mais aucune des deux formes ne se réduit à appliquer une règle existante : **les deux
créent quelque chose de neuf pour le destinataire**. C'est pourquoi elle reste à le propriétaire.

Nommé `BLANC-O4-X05-04`.

## §9 · Ce qui reste ouvert

- `BLANC-O4-X05-03` — la convention « une porte de cette famille rend toujours un
  objet » n'est écrite nulle part ; `porte()` en dépend (§4-b). Une clause qui l'exige
  des portes du register fermerait le couplage. C'est du `datencenter` (à moi) **et** du
  `registerRepository` (à moi) : faisable, mais c'est une loi neuve, pas un écart — donc
  je la propose au lieu de la poser.

## §10 · i18n — vérifié, aucune clef neuve

Un message relayé m'a averti que les phrases neuves doivent aller dans `i18n.auto.js`,
une clef par ligne en fin de chaque bloc de langue, sinon `i18n.coverage` et
`i18n.doublons` rougissent. **L'avertissement ne s'applique pas à ce lot, et c'est
vérifié plutôt que supposé.**

Les sept phrases que les deux fonctions de message emploient ont **chacune leurs cinq
blocs de langue** dans `i18n.auto.js` :

| phrase | `i18n.auto.js` | `i18n.js` |
|---|---|---|
| `Zugriff protokolliert (DSGVO)` | 5 | 0 |
| `keine Datei hinterlegt` | 5 | 0 |
| `Datei nicht gefunden` | 5 | 5 |
| `Neue Vorschläge` | 5 | 0 |
| `geprüfte Dokumente` | 5 | 0 |
| `Vorschläge sind ausgeschaltet.` | 5 | 0 |
| `abgelehnt` | 5 | 5 |

Six d'entre elles étaient **déplacées** depuis les handlers, mot pour mot. La seule que
j'ai introduite sur un chemin où elle n'était pas — `Datei nicht gefunden`, sur l'accès
médical — était déjà traduite partout, et c'est précisément pourquoi je l'ai choisie
plutôt que d'écrire une tournure neuve : la leçon est celle du commentaire de
`DatencenterView.jsx:345` cité en §2.

`src/__tests__/i18n.coverage.test.js` + `src/__tests__/i18n.doublons.test.js` :
**2 fichiers / 15 clauses — vert.**
