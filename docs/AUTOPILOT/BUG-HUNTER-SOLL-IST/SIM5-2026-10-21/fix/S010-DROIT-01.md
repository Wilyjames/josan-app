# S010-DROIT-01 — l'ecran du registre demande a la garde qu'il pousse, et le dit AVANT le clic

**Ligne O4 (paie et administration), 22.10.2026. Branche `sim5/korrektur-o4`.**
**Commits : `d25887cbe` (le lot), `c127d7b83` (le voisin).**

**VERDICT : CONSTRUIT ET VERT.** Rouge d'abord (3 clauses sur 6), correctif au
plus petit, 6/6 vertes ; un voisin rougi par le geste, nomme et corrige dans
sa loi ; Gate Sweep inchange, 0 rouge.

---

## 1. Ce que ce lot EST, et ce qu'il n'est pas

Il construit la **regle d'ecran** tranchee par la coordination le 22.10 a 07 h
selon la recommandation posee par O4 en `SOLL-TO-DECIDE-S010-DROIT-01`
(CONSIGNES-SIM5 §0 bis, bloc « 22.10, 07 h »).

**AUCUN DROIT NE BOUGE.** Creer un Dokumenttyp reste a `master`, `chefin` et
`verwaltung`, exactement comme hier : la matrice (`SCHREIB_BEREICHE.verwaltung`)
n'est pas touchee, `DISPO_ALLOW` non plus, aucune porte de repository non plus.
La decision ne retire ni n'accorde rien a personne — c'est ce qui la garde hors
de la reserve « droit » de le propriétaire. **Ce qui change est l'ECRAN.**

**Ce lot ne ferme PAS S010.** La cause racine de S010 (garde vs file de
storage, les deux candidats de `fix/ABW-S010-1.md` §4) n'est pas ici : elle
attend la remesure de S1-bureau sur `[data-testid="toast"]`. Ce lot repare un
fait vrai **quel que soit** ce verdict, et deja nomme dans `ABW-S010-1.md` sous
« trouve en chemin » : l'ecran offrait quatre gestes d'ecriture a qui ne peut
pas ecrire.

## 2. Le defaut, en une phrase

`VerwaltungBereich.jsx` ne consultait **jamais** la matrice d'ecriture : aucun
`darfSchreiben`, aucun `schreibRechte`, aucun `torWache` dans tout le fichier.
Le registre des Dokumenttypen offrait donc « ＋ Typ », « Speichern », la bascule
Pflicht et la corbeille **a tout profil qui a le droit de VOIR l'ecran**
(`DISPO_ALLOW`, roles.js:339) — alors que la porte qu'il pousse,
`verwaltungRepository.dokumentTypSpeichern` (repository.js:3393), est gardee
par `torWache("verwaltung")` (repository.js:3561).

Famille **« une porte insatisfaisable est un mur »**. Au mieux, le refus
arrivait **apres** le clic, en toast de trois secondes. Le cas reel de la
maison : `qm` (Qualitätsmanagement) voit « dokumente » dans son menu et n'ecrit
pas le domaine « verwaltung » — c'est le seul profil dans ce cas, et c'est lui
que la clause ② monte.

## 3. Le rouge, d'abord

`evidence/S010-DROIT-01/fix/rouge.txt` — **6 clauses, 3 rouges**, sur l'ecran
non corrige. Le markup **recu** y est imprime en entier et montre le defaut
sans avoir a le croire : `＋ Typ` present, `data-anker="…pflicht-umschalten"`
present, `data-anker="…dokument-typ-loeschen"` present, `✎` present, et aucune
phrase « Keine Berechtigung » nulle part — sous `qm`, sous chaque profil refuse,
et sous la surcharge des Stammdaten.

Le banc **monte l'ecran** (`renderToStaticMarkup`), il ne lit pas une intention.

## 4. Le correctif, au plus petit

**(b) L'ecran interroge la garde qu'il pousse.** `DokumentTypen` appelle
`useSchreibWache("verwaltung", "dokumentTypSpeichern")` — **la MEME garde** que
le repository, `torWache` (src/lib/torwache.js:66-86). Les quatre gestes
d'ecriture ne sont rendus que si elle laisse passer, et le refus s'affiche
**a demeure**, en toutes lettres, dans le corps de la section et **avant** le
registre, en `.hint.orange` (une graphie que la maison peint deja,
styles.js:5240) avec `role="status"` et l'ancre de sonde
`data-testid="verwaltung-schreibwache-refus"`.

**(c) Elle se tait comme la garde.** Hors session (pas de `drole`) et devant un
non-profil (« mitarbeiter »), `torWache` rend `null` (torwache.js:70-78) — et
l'ecran rend donc exactement ce qu'il rendait hier. C'est ce qui fait que cette
regle ne retire un ecran **a personne** : ni aux bancs, ni aux semis, ni a
l'ecran du Mitarbeiter. Les clauses ③ et ④ le mesurent.

**UNE SEULE SOURCE DE VERITE.** Pas de seconde liste de roles a l'ecran : le
mot affiche est celui que la garde redige. La clause ⑥ le prouve la ou une
liste recopiee se trahirait — la surcharge des Stammdaten
(`setSchreibRechteAktuell`) retire « verwaltung » du domaine « verwaltung », et
l'ecran suit la garde, pas la matrice figee.

**LE TEXTE est celui de la garde, mot pour mot** :
`Keine Berechtigung: Rolle „…“ darf im Bereich „…“ nicht schreiben`.
**Aucune clef i18n nouvelle n'a ete necessaire** : la phrase est construite par
`torwache.js:83-84` a partir de `DROLE_LABEL` et de `SCHREIB_BEREICHE[].label`,
deja traduits. Rien a recopier, donc rien a desynchroniser.

### Le remplacement, ligne pour ligne

`VerwaltungBereich.jsx` est cite par numero de ligne par les artefacts du
LAUF 4 **et** edite EN LOCAL par la fenetre « Probleme CPU Supabase »
(`josan-pose`, jamais touche depuis ici). Le remplacement est donc **strictement
ligne pour ligne** :

| Mesure | Valeur |
|---|---|
| `git diff --numstat` | **9 insertions, 9 suppressions** |
| lignes du fichier avant | **3113** |
| lignes du fichier apres | **3113** |

Les 9 lignes remplacees : l'import (l.32), la tete de `DokumentTypen` (l.674),
le « ＋ Typ » et l'ouverture de `.sec-b` (l.750, 755), le « Speichern » (l.838),
la bascule Pflicht (l.891, 894) et la cellule d'actions (l.897, 901).

**Le surplus vit dans un hook NOMME du perimetre** :
`src/modules/verwaltung/components/schreibWache.js` (`useSchreibWache`,
`schreibWacheFehler`), appele depuis une ligne remplacee — comme la consigne le
demande.

### Deux choses que le correctif assume, et pourquoi

- **Le refus se trace.** `torWache` appelle `zugriffVerweigert` quand elle
  refuse (torwache.js:82) : poser la question depuis l'ecran ecrit donc une
  ligne `zugriff_verweigert` au Verlauf. Elle se dedoublonne a la minute
  (verlauf.js:616-644) et le `useMemo` ne refait la demande qu'au changement de
  session ou de surcharge — **une ligne a l'ouverture de l'ecran, pas une par
  rendu**. Un refus MONTRE est un refus : il merite sa trace autant que celui
  qui tombe au clic.
- **Une garde qui tombe ne ferme pas un ecran.** `schreibWacheFehler` enveloppe
  l'appel : `torWache` ne leve pas, mais si elle le faisait un jour, un ecran
  mort serait un degat plus grand qu'un bouton de trop — et la PORTE, elle,
  refuse toujours.

## 5. Le vert

`evidence/S010-DROIT-01/fix/vert.txt` — **6/6**, rejoue sur la tete courante
apres fusion de `origin/sim5/kampagne`.

| Clause | Ce qu'elle tient |
|---|---|
| ① `verwaltung` | les quatre gestes sont la, aucun refus |
| ② `qm` | le refus a demeure, mot pour mot ; **zero** geste ; pas de `btn-prim fp-einst-btn` ; la phrase **avant** le `<table>` |
| ③ hors session | l'ecran se tait, les quatre gestes restent |
| ④ `mitarbeiter` | l'ecran se tait, les quatre gestes restent |
| ⑤ chaque profil refuse | le mot de la garde, pour tous, sans recopie |
| ⑥ surcharge Stammdaten | l'ecran suit la garde, et revient quand elle est levee |

## 6. Les voisins

- **`src/modules/verwaltung/__tests__` : 77 fichiers, 958 tests, tous verts.**
- **Mon banc S010 (`sim5-abw-s010-…`) : 6/6, vert.**
- **`lauf4/leser-anker`, `n181`, `a9-ronde8`, `design.sektionen-koerper`,
  `n471` : verts.** Les deux ancres (`…pflicht-umschalten`,
  `…dokument-typ-loeschen`) restent dans la SOURCE — elles sont enveloppees,
  pas retirees — donc les catalogues du LAUF 4 qui les lisent par balayage de
  source ne bougent pas.
- **Un rouge, un seul, et il est nomme** : `agenten-11-09-rezept-pruefungsschein-funktion`
  clause ⑩. Voir §7.

## 7. Le voisin rougi : une loi citee par sa ponctuation

**Rouge** : `evidence/S010-DROIT-01/fix/rouge-voisin-rezept-p6.txt` (1/94).
**Vert** : `evidence/S010-DROIT-01/fix/vert-voisin-rezept-p6.txt` (94/94).

La clause ⑩ dit une loi **juste** — « l'ecran RETIRE le bouton ＋ Typ, il ne le
desactive pas » — mais elle la citait par sa graphie exacte :
`/\{!form && <button/`. Le « ＋ Typ » porte desormais **deux** gardes
(`{!form && !wacheFehler && <button …>}`), et le banc rougissait sur la
ponctuation alors que sa loi est intacte, et meme renforcee.

**La loi ne bouge pas d'un mot ; seule la graphie se desserre**, juste assez
pour une garde de plus et pas plus : `[^<]{0,40}` interdit d'enjamber une autre
balise. **Ce n'est pas un rouge masque, et c'est prouve** — les trois facons de
casser la loi rougissent toujours :

| Gabarit soumis au motif elargi | Verdict |
|---|---|
| le reel, deux gardes | MATCH |
| « !form » retire du gabarit | **ROUGE** |
| un bouton `disabled` au lieu de retire | **ROUGE** |
| une balise enjambee entre les deux | **ROUGE** |

Le « ＋ Dokument hinzufügen » de l'Unterlagenkasten garde sa graphie **stricte** :
il n'a pas change, sa clause non plus.

## 8. Gate Sweep des portes touchees

**Aucune porte n'a ete modifiee** — le correctif est entierement a l'ecran.
Balayage complet rejoue pour le prouver, et non pour le supposer :

```
portes 673 · gruen 4206 · rot 0 · ohne 3197 · ohneTor 69
```

Et la porte que l'ecran pousse, lue une a une
(`gate-sweep.mjs --tor verwaltungRepository.dokumentTypSpeichern`) :
**GOOD ACTOR / WRONG ACTOR / LIVE RIGHT REMOVED — les trois `gruen`**, tous
trois prouves par la meme ligne `repository.js:3561 wache: torWache("verwaltung", …)`.
C'est exactement la garde que l'ecran interroge desormais : **la porte et
l'ecran disent maintenant la meme chose, et c'est la meme ligne de code qui le
dit.**

## 9. Interdits respectes

- **aucun rouge masque** : pas de `skip` / `todo` / `it.fails`, aucun timeout
  hausse, aucun plafond remonte ; la seule graphie de banc desserree est
  prouvee mordante en §7
- **aucun oracle, fixture, snapshot ni registre regenere** ; `src/diagnose/*.json`
  jamais edite
- **aucun KRITERIEN ni exemption du Gate Sweep touches**
- **REMPLACER, JAMAIS INSERER** : `VerwaltungBereich.jsx` 9 pour 9, 3113 lignes
  avant comme apres (§4) ; `App.jsx` jamais ouvert ; `josan-pose` jamais touche
- **aucun droit modifie** : matrice, `DISPO_ALLOW` et portes intactes
- **aucune dependance ajoutee** ; `npm install` / `ci` jamais appele
  (node_modules est une JONCTION)
- **aucune migration, aucun deploiement, aucun compte staging, aucun
  navigateur, jamais la production, jamais le coffre**
- **jamais la suite complete** : bancs cibles, `--maxWorkers=1`, RAM relue avant
  chaque lancement (1626 Mo, puis 1623 Mo)
- **BEFUNDE-M4.jsonl** : sans objet, aucun rouge du Pruefstand corrige ici

## 10. Ce que ce lot ne prouve pas

Il n'a **pas** ete rejoue a l'ecran : aucun correcteur n'ouvre un compte
staging. Il ne dit **pas** lequel des deux candidats de `ABW-S010-1.md` a joue
le 21.10 au soir — la remesure de S1-bureau sur `[data-testid="toast"]` reste
la seule chose qui le dira, et ce lot ne la remplace pas. Ce qui est acquis est
plus etroit et plus sur : **a partir de maintenant, ce que l'ecran offre et ce
que la porte accepte sont la meme chose, lue au meme endroit.**
