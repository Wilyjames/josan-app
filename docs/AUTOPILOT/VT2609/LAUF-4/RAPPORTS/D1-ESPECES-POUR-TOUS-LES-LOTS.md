# D1 → TOUS LES LOTS — TROIS ESPÈCES DE FAUSSE ACCUSATION, COMPTÉES SUR LES 466 CELLULES

15.10.2026 · lot D1 · branche `l4c-d1` · instrument :
`scripts/v10/lauf4/especes-fausses-accusations.mjs` (EXIT=0, re-jouable).

**POURQUOI CE RAPPORT EXISTE : chaque lot ne voit que sa colonne.** Les trois
espèces ci-dessous sont des causes d'INSTRUMENT. Elles frappent partout, et
**aucune ne se voit depuis une seule colonne.** Je les ai trouvées en jugeant
mes trois blocs (9 FAIL de K12, paquet 1 et 2 des orphelins, domaine Schicht,
plus les 3 RÜCKWEG de `dokumentAblage`), puis je les ai comptées sur le relevé
entier.

**CE QUE CE RAPPORT N'EST PAS : un verdict.** L'instrument reconnaît des
FORMES. Une forme reconnue est une **présomption à vérifier par un banc, porte
par porte**. Je le dis d'expérience : sur mes propres blocs, **sept de mes
présomptions sont tombées à la mesure**, dont deux que j'avais déjà annoncées à
la coordination comme des défauts.

---

## ⑦ LE LIBELLÉ COMPOSÉ — **78 cellules sur les 86 AUDIT du relevé (90,7 %)**

> Une entrée au journal déclarée **ABSENTE** parce que le contrôle attend un
> libellé **COMPOSÉ** — `« <mandant> <Rôle> · <Nom> »` — là où la maison écrit
> le nom dans `akteur` et le rôle dans `rolle`, **deux champs**.

**ET LA MESURE DU CONTRÔLE IMPRIME L'ENTRÉE QU'ELLE DÉCLARE ABSENTE.** Le
motif se lit tout seul :

```
« aucune entrée au nom de « VT2609 Master · Wilfrid Nya » (vus : Wilfrid Nya) »
mesure.eintraege : [ { domaene: "system", aktion: "protokolle_geloescht",
                       akteur: "Wilfrid Nya", rolle: "master", grund: "…" } ]
```

La maison écrit `spure({ akteur: person, rolle: DROLE_LABEL[rolle] })`. Le
contrôle compare le libellé composé **au seul champ `akteur`**.

| lot | cellules |
|---|---|
| orphelins (sans lot) | 30 |
| D2 | 30 |
| D3 | 18 |
| **total** | **78** |

**LES 8 AUTRES CELLULES AUDIT sont d'une autre forme** et méritent chacune sa
mesure : `anschlaegeRepository.erstellen`,
`planungRepository.writeWeekZusammengefuehrt`,
`datencenterRepository.einstellungenSpeichern`,
`durchfuehrungRepository.setzen`,
`verwaltungRepository.dokumentTypenDublettenZusammenfuehren` (« aucune entrée
au journal ») et les trois `fuhrparkRepository.*Loeschen` (« le motif … n'est
pas au journal »). **J'ai déjà jugé les deux qui sont à moi, et ce sont des
DÉCISIONS, pas des défauts :** `writeWeekZusammengefuehrt` (le journal du plan
ne compte pas les frappes — raison écrite à la ligne) et
`durchfuehrungRepository.setzen` (garde Q20 : reposer le même état ne décide
rien). Bancs : `d1-15`, `d1-19`.

---

## ⑥ LA PORTE QUI RETIRE — 3 cellules, 3 portes

> Un contrôle **NOTIFICATION** qui exige une **ÉMISSION** d'une porte dont
> l'acte même est de **RETIRER** une cloche. **Aucune émission ne peut le
> satisfaire : il accuse une porte d'avoir fait exactement ce qu'on lui
> demande.**

- `nichtkonformitaetenRepository.erklaerungZurueckziehen` — orphelin, **jugé par
  moi** (paquet 1, banc `d1-11`) : la demande sonne chez la personne, le
  retrait l'enlève, la question reste au dossier avec son motif.
- `lnDossierRepository.phaseZuruecknehmen` — **D2** (M4 l'avait déjà nommée).
- `lnPostfachRepository.erwartungZuruecknehmen` — **D2, et celle-ci est NEUVE :
  elle n'était dans aucune liste.**

**LA RÈGLE DE RECONNAISSANCE, pour qui veut la rejouer :** le nom de la méthode
finit par `zurueckziehen` / `zuruecknehmen` / `zurueckgeben` / `zurueckgezogen`,
le contrôle est NOTIFICATION, et le motif dit « aucun avis n'est parti ».
**MAIS LE NOM NE SUFFIT PAS À CONCLURE** — et c'est une leçon que la mesure m'a
donnée cette nuit : `durchfuehrungRepository.alleDurchgefuehrt` RETIRE bien une
cloche (`ziehGlockeZurueck`), mais la vraie raison de son silence est **écrite
à la ligne** (« confirmer trente Schichten d'un clic enverrait trente cloches
que personne n'a demandées »). **L'espèce se présume au nom, elle se conclut au
code.**

---

## ⑧ LA CELLULE QUI SE CONTREDIT — 8 cellules, 4 portes

> `mesure.abweichung: []` — **RIEN N'A DÉVIÉ** — sous un `grund` qui raconte un
> monde qui change. **C'est la MESURE qui fait foi.**

- `bestaetigungRepository.antwort` (×2) — à moi
- `rueckRepository.erfassen` (×2) — à moi
- `zeitbefundRepository.korrigieren` (×2) — à moi, **et son second appel
  REFUSE** (« Für dieses Jahr ist kein Verfall gebucht ») : la porte EST
  idempotente, et le motif de son refus ne parle même pas d'une correction.
- **`sonstigeAntraegeRepository.checkinBuchen` (×2) — PAS à moi, et personne ne
  peut le voir depuis sa colonne.**

**ET POUR QUATRE DE CES HUIT, LA CAUSE EST NOMMÉE :** le `grund` compte la
boîte d'avis **en ABSOLU** (« `<meldungen>` : 1106 → 1107 avis ») sur une boîte
qui porte la **GRAINE DE DÉMO**.

**LE CHIFFRE À SURVEILLER : 28 des 71 cellules DOUBLE CLICK / IDEMPOTENCE du
relevé citent un compte d'avis sous cette forme absolue.** Un compte absolu
n'est pas faux en soi — il l'est sur une boîte que le banc ne remet pas à zéro
entre les deux jeux. **Pour les 4 ci-dessus il est la SEULE preuve, et la
mesure du contrôle le contredit.** C'est mon propre piège : un `toHaveLength(0)`
sur une boîte semée m'a pris au paquet 1, et la coordination l'a appelé « ton
piège du descripteur sous une troisième forme ». **En voici la quatrième — et
cette fois elle est dans l'instrument, pas dans mon banc.**

---

## ⑨ LA FICHE DIT « VOULU » ET LE CONTRÔLE DIT FAIL — 2 cellules, 2 portes

> La fiche `FAKTEN` de la porte, dans `kontrollen.mjs`, **déclare elle-même que
> le rejeu est VOULU** — et le contrôle IDEMPOTENCE met la cellule en FAIL.
> **Le contrôle ne lit pas le verdict de sa propre fiche.**

C'est la réfutation la plus nette que j'aie trouvée cette nuit, et aucune
lecture du code ne pouvait me la donner : elle est dans les mots de
l'instrument.

- `backup.dashboardsZuruecksetzen` · `idempotenz.verhalten` :
  « *…l'AUDIT, lui, n'a pas d'identité stable (I1 : « admin-reset-<Date.now()> »,
  l.1071) — rejouer le geste ajoute une entrée et une cloche de plus, **et c'est
  voulu : deux remises à zéro sont deux actes**.* »
- `backup.adminProtokolleLoeschen` · `idempotenz.verhalten` :
  « *…l'entrée d'audit, elle, porte un id de temps (I1, l.1298), donc rejouer
  ajoute une entrée — **deux effacements sont deux actes**.* »

**Ce sont exactement les deux cellules que j'avais annoncées comme des défauts
et que la mesure m'a fait retirer.** La fiche le disait depuis le début. Je ne
l'ai vu qu'en allant vérifier, pour une autre raison, si l'entrée `glocke` que
j'attends de K4 était arrivée.

**Compté sur les 71 cellules DOUBLE CLICK / IDEMPOTENCE du relevé : 2.** Ce
n'est pas une épidémie — c'est un défaut de l'instrument sur deux portes
précises, et il est réparable en une ligne : **quand `idempotenz.verhalten`
déclare le rejeu voulu, la cellule n'est pas un FAIL.**

---

## ET UNE QUATRIÈME CAUSE, QUI N'EST PAS UNE ESPÈCE MAIS LA MÊME ERREUR DANS TROIS INSTRUMENTS

> **UNE PROSE LÀ OÙ UNE VALEUR ALLAIT.**

- `soll.zustand` = « **l'état d'avant le passage** » : **36 des 37 lignes
  `lesen`** des cellules RÜCKWEG du relevé. Aucun statut ne peut égaler cette
  phrase. **La 37e porte de vraies valeurs** (« sans Zuordnung » /
  `rechnung_zuordnung_aufgehoben`) — et c'est elle qui prouve que le champ est
  FAIT pour recevoir une attente résolue.
- `backup.backupWiederherstellen`, dont l'argument enregistré est
  `objekt.obj = « une photo du 2026-11-30 (novembre encore ouvert), clé
  backup:admin_reset… »`. Le refus « Keine Josan-Backup-Datei » est la porte
  qui répond à une prose.
- le `rueckweg` de `dokumentAblage.zuordnen` dans `FAKTEN` : **trois** gabarits
  non résolus (`« <baustelle d'avant…> »`, `« <zeitraum d'avant…> »`,
  `« <kunde d'avant> »`), et celui de `versionAnlegen` un quatrième pour son
  `id`.

C'est la cause de **D2** d'un cran plus loin : chez elle un **LIBELLÉ d'écran**
là où une **clé de lecteur** allait. **Ses lecteurs sont bien nommés — c'est
pour cela que sa cause n'explique pas ces trois-là.**

---

## CE QUE JE DEMANDE, ET CE QUE JE NE DEMANDE PAS

**Je ne touche aucun fichier d'un autre lot** — ni `kontrollen.mjs`, ni les
`*.kontrolle.json`, ni `liens.mjs`. Ce rapport est une MESURE posée à côté
d'eux, avec son instrument re-jouable.

**Ce qu'une seule correction d'instrument changerait :** l'espèce ⑦ compte
**78 cellules sur 78 portes** et touche **trois lots à la fois**. Comparer le
libellé attendu au couple (`akteur`, `rolle`) au lieu du seul `akteur` les
ferme toutes. **C'est, de loin, le plus gros effet de levier du relevé.**

**Et une réserve que je dois dire, par la règle de D2** (« un PASS né de
*rien n'a été mesuré* qui devient FAIL quand la chose est enfin mesurée n'est
pas une régression : c'est l'instrument qui s'éveille ») : **ce relevé a été lu
le 13.10, et `kontrollen.mjs` comme `banc/tore.mjs` ont changé au train de
cette nuit.** Les formes ci-dessus sont comptées sur le relevé du 13.10. Si
l'instrument a déjà corrigé l'une d'elles, le compte baissera — et ce sera la
bonne nouvelle.
