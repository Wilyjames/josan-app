# X05 MISSING REASON — « un refus ne se tait jamais », sur les cinq gestes de la Verwaltung

**Ligne** O4 (paie et administration, Opus 5, CLOUD) · **Branche** `sim5/korrektur-o4`
**Date** 22.10.2026 · **TZ** Europe/Berlin

Les cinq gestes du contrat que la mesure d'écran a vus muets (BLANC-S1-chap3-005) :

| Instance | Geste | Porte | Section d'écran |
|---|---|---|---|
| S010 | « ＋ Typ » au registre | `dokumentTypSpeichern` | `DokumentTypen` |
| S013 | « ＋ Dokument hinzufügen » (Alice) | `dokumentSpeichern` | `MaDokumente` |
| S017 | « ＋ Schulung » | `schulungSpeichern` | `SchulungenTab` |
| S019 | « ＋ Hochladen » (Art. 9) | `dokumentSpeichern` | `MedizinischTab` |
| S020 | « ＋ PSA-Artikel » | `psaArtikelSpeichern` | `PsaKleidungTab` |

---

## 1. La part (1) de mon lot — « où se perd le texte de la garde ? » : NULLE PART, et c'est prouvé

**Verdict : PAS D'ÉCART sur ce chemin.** La perte que la décision de 10 h 45
supposait n'existe pas, ni à la porte de S010 ni aux quatre autres. Ce n'est pas
une lecture de code : c'est la famille **(A)** du banc, qui APPELLE les cinq
portes sous un profil refusé et mesure ce qu'elles rendent.

Le chemin, bout à bout, et la ligne qui le prouve :

1. **La garde rédige la phrase** — `src/lib/torwache.js:80-81`, puis `:82-84` :
   elle écrit le journal (`zugriffVerweigert`) **et** rend le texte.
2. **L'enveloppe la transforme en levée** — `src/lib/storage.js:1591` (doctrine
   écrite en `:1578-1583`) :
   `if(wache){const fehler=wache(name);if(fehler){if(verweigert)return verweigert(fehler);throw new Error(fehler);}}`.
   **Aucune des cinq portes ne porte l'option `verweigert`**
   (`src/modules/verwaltung/repository.js:3547-3570`, la garde est posée en
   `:3561`) : le refus **lève** donc, avec le message exact.
3. **Le hook ne l'avale pas** — `src/modules/verwaltung/hooks.js:31-35` :
   `aktion` fait `await fn(...)` puis `refresh()`. Une levée traverse.
4. **Les cinq écrans l'attrapent et le toastent** en rouge, mot pour mot :
   `VerwaltungBereich.jsx:683` (S010), `:1151` (S013), `:1531` (S017),
   `:2558` (S019), `:2716` (S020) — tous de la forme
   `catch (e) { toast && toast(tt(e.message), "err"); }`, et le `setForm(null)`
   est **derrière** le `await` : le formulaire ne se ferme pas et ne prétend rien.
5. **Et `tt()` ne perd pas la phrase** — `src/i18n.js:3350-3354` retombe sur le
   texte source quand il n'est pas au dictionnaire ; son pli sur `": "`
   (`:3342-3345`) traduit « Keine Berechtigung » et garde le reste intact.

**Ce verdict CONFIRME la correction du 22.10 à 12 h 10** (CONSIGNES §0 bis), qui
avait retiré la cause « garde » pour `dokumentTypSpeichern`, et il l'**étend aux
quatre autres portes** — qui n'avaient jamais été vérifiées. Il n'y a donc rien
à corriger ici, et **aucun routage vers O2 n'est dû pour cette part** : la perte
n'est pas dans `src/lib`, elle n'est nulle part.

### Ce que ce verdict ne dit pas, et à qui appartient le reste

Le **symptôme** S010/S013 reste réel (rien n'atteint `state:verwaltung`, aucun
message). Sa cause vivante est désormais celle que la correction de 12 h 10
nomme : **une clef tenue par `sSeriell` derrière une promesse qui ne se tient
jamais** (`src/lib/storage.js:1551-1558`). Elle est **à O2**, branche
`sim5/korrektur`, **en cours au moment où j'écris**. Je ne l'ai pas touchée et je
n'ai rien dupliqué de son travail : `src/lib` n'est pas mon périmètre, et le
routage existant (`ROUTAGE.jsonl`, `ABW-S010-1` → O2) couvre déjà exactement ce
chemin. **Rien à y ajouter.**

Une file bloquée explique le silence SANS qu'aucun refus se perde : la promesse
ne se résout ni ne rejette, donc ni toast de succès ni toast d'erreur. C'est
pourquoi les deux faits — « la porte parle » et « l'écran s'est tu au staging » —
tiennent ensemble sans se contredire.

---

## 2. La part (2) — la règle d'écran, étendue aux quatre autres sections

**C'est le correctif de ce lot**, et il est **entièrement à l'écran**.

La règle tranchée par la coordination le 22.10 à 07 h
(`SOLL-TO-DECIDE-S010-DROIT-01`) et construite pour S010 en `d25887cbe` ne vivait
que dans `DokumentTypen`. Les quatre autres sections offraient leur geste
d'écriture à **tout profil qui a le droit de VOIR l'écran** (`DISPO_ALLOW`), sans
jamais demander à la garde qui tient la porte si elle laisserait passer. Famille
**« une porte insatisfaisable est un mur »** : au mieux, le refus arrive après
coup, en toast de trois secondes, à quelqu'un qui a déjà cru pouvoir agir.

**Cause, fichier:ligne** — `src/modules/verwaltung/components/VerwaltungBereich.jsx`,
quatre sections qui n'appelaient pas `useSchreibWache` :
`MaDokumente:956`, `SchulungenTab:1478`, `MedizinischTab:2475`, `PsaKleidungTab:2694`.

Chaque section interroge maintenant **la même garde que sa porte pousse** —
`torWache("verwaltung")`, via le hook `schreibWache.js` déjà posé — et :

* **le refus s'affiche À DEMEURE**, en toutes lettres, dans le corps de la
  section, en `.hint.orange` (`src/styles.js:5240`, les deux thèmes) avec
  `role="status"` et une ancre de sonde par section ;
* **aucun geste d'écriture n'est offert** quand elle refuse : ni le « ＋ » qui
  ouvre le formulaire, ni le « Speichern » qui le valide.

| Section | Hook | Ancre du refus |
|---|---|---|
| `MaDokumente` | `useSchreibWache("verwaltung", "dokumentSpeichern")` | `verwaltung-ma-dokumente-schreibwache-refus` |
| `SchulungenTab` | `…"schulungSpeichern")` | `verwaltung-schulungen-schreibwache-refus` |
| `MedizinischTab` | `…"dokumentSpeichern")` | `verwaltung-medizinisch-schreibwache-refus` |
| `PsaKleidungTab` | `…"psaArtikelSpeichern")` | `verwaltung-psa-artikel-schreibwache-refus` |

### Aucun droit ne bouge

Vérifié et assumé : `SCHREIB_BEREICHE`, `DISPO_ALLOW` et **toutes les portes**
sont intacts. Les cinq gestes restent à master, chefin et verwaltung, exactement
comme hier. La décision ne retire ni n'accorde rien à personne — c'est ce qui la
garde hors de la réserve « droit » de le propriétaire. **La surcharge des droits du
staging n'a pas été touchée** : c'est une donnée que S1-bureau réaligne à
l'écran, ce n'est pas mon lot.

### Une seule source de vérité

Aucune seconde liste de rôles à l'écran. Le mot affiché est celui que la garde
rédige (`torwache.js:80-81`), et **le banc ne le recopie pas : il le DEMANDE** à
`torWache` à l'instant de l'assertion. La clause ⑦ le prouve là où une liste
figée se trahirait — la surcharge des Stammdaten peut retirer « verwaltung » du
domaine « verwaltung », et les cinq écrans suivent la garde, pas la matrice.
Aucune clef i18n nouvelle : la phrase se construit depuis `DROLE_LABEL` et
`SCHREIB_BEREICHE[].label`, déjà traduits.

### Elle se tait comme la garde

Hors session et devant un non-profil (« mitarbeiter »), `torWache` rend `null`
(`torwache.js:70-78`) et les cinq sections rendent **exactement** ce qu'elles
rendaient hier (clause ⑤). Cette règle ne retire un écran à **personne** : ni aux
bancs, ni aux semis, ni à l'écran du Mitarbeiter.

---

## 3. Rouge d'abord, puis vert

**Banc** `src/modules/verwaltung/__tests__/sim5-x05-missing-reason-ein-verweigern-schweigt-nie.test.jsx`
— il **monte** les cinq sections (`renderToStaticMarkup`) et **appelle** les cinq
portes ; il ne lit pas une intention dans la source.

* **Rouge** (`evidence/X05-MISSING-REASON/fix/rouge.txt`) : **6 rouges, 18 vertes**.
  La famille (A) est verte d'emblée — c'est le verdict de la part (1). La famille
  (B) est rouge sur les quatre sections et **verte sur S010**, qui porte déjà la
  règle : le témoin prouve que le banc mord là où il doit. Le markup **reçu** est
  imprimé en entier : les quatre « ＋ » sont offerts à un profil refusé et
  « Keine Berechtigung » n'apparaît nulle part.
* **Vert** (`fix/vert.txt`) : **24/24**. La famille (A) n'a pas bougé d'un mot —
  le correctif ne touche aucune porte.

## 4. Voisins

| Banc | Résultat |
|---|---|
| `src/modules/verwaltung` (tout le module) | **78 fichiers, 982 tests, verts** |
| `agenten-11-09-rezept-pruefungsschein-funktion` | 1 rouge nommé, corrigé dans sa loi → **94/94** |
| `lauf4/leser-anker*`, `banc-ankertabelle`, `code-anker-register` | **88 verts, 1 skip préexistant** |
| `a9-ronde8`, `design.sektionen-koerper`, `n181`, `n471` | **26 verts** |
| 12 bancs `src/__tests__` lisant cet écran (dont `bugs947/l12/S201-6`, `S202-1`, `S203-1`, `n469`) | **80 verts** |
| 12 bancs de modules lisant cet écran (abwesenheit, bestaetigung, einsatzsteuerung, ketten, koordination, lohn, notifications, pflichten, statistik) | **190 verts** |

### Le rouge voisin, nommé et corrigé dans sa loi

`agenten-11-09-rezept-pruefungsschein-funktion`, clause ⑩ : elle dit une loi
juste — « l'écran RETIRE le bouton, il ne le désactive pas » — mais citait le
« ＋ Dokument hinzufügen » par sa **graphie** exacte. Le bouton porte désormais
deux gardes. **La loi ne bouge pas d'un mot ; seule la ponctuation cède**, de
`\{!form && <button` à `\{!form &&[^<]{0,40}<button` — juste assez pour une garde
de plus et pas plus. C'est **mot pour mot le desserrage déjà appliqué au « ＋ Typ »
le 22.10 au matin** (S010-DROIT-01), avec la même justification.

**CE N'EST PAS UN ROUGE MASQUÉ, ET C'EST PROUVÉ.** Les trois façons de casser sa
loi rougissent toujours (sonde jetable, hors dépôt, passée sur la source réelle
et sur trois mutations) :

| Cas | Verdict |
|---|---|
| source réelle | MATCH |
| (a) `!form` retiré — le bouton ne dépend plus du formulaire | NO MATCH → rougit |
| (b) bouton `disabled` au lieu d'être RETIRÉ | NO MATCH → rougit |
| (c) une balise enjambée entre la garde et le bouton | NO MATCH → rougit |

Rouge et vert du voisin : `fix/rouge-voisin-rezept-dokument.txt`,
`fix/vert-voisin-rezept-dokument.txt`.

## 5. Gate Sweep

**Aucune porte modifiée** — le correctif est entièrement à l'écran. Balayage
rejoué pour le **prouver** et non le supposer :

* balayage complet : **portes 673, gruen 4206, rot 0, ohne 3197, ohneTor 69** —
  identique au relevé du lot précédent, rien n'a bougé ;
* les quatre portes lues une à une (`--tor verwaltungRepository.<porte>`) :
  **GOOD ACTOR, WRONG ACTOR et LIVE RIGHT REMOVED gruen sur les quatre**, tous
  prouvés par la **même ligne `repository.js:3561`** que l'écran interroge
  désormais ;
* banc du Gate Sweep (`src/__tests__/gate-sweep`) : **3 fichiers, 55 tests, verts**.

`MISSING REASON` se lit `ohne` sur les quatre portes, et c'est juste au sens de
l'instrument : il mesure le motif d'un geste qui **défait** quelque chose. L'écart
X05 de ce lot n'est pas celui-là — c'est le **motif d'un refus**, qui vit à la
garde et à l'écran, pas au corps de la porte.

## 6. Remplacer, jamais insérer

`VerwaltungBereich.jsx` est cité par numéro de ligne par les artefacts du LAUF 4
**et** édité en local par la fenêtre « Problème CPU Supabase » (`josan-pose`,
jamais touché depuis ici). Remplacement **strictement** ligne pour ligne, mesuré
et non supposé :

* `git diff --numstat` = **17 insertions / 17 suppressions** ;
* fichier à **3113 lignes avant comme après** ;
* **les dix-sept hunks sont tous de la forme `@@ -N +N @@`** — même numéro en
  entrée et en sortie, aucune dérive ;
* lignes remplacées : 961, 1220, 1320, 1349 (S013) · 1479, 1568, 1571, 1635
  (S017) · 2476, 2567, 2570, 2599, 2602 (S019) · 2695, 2791, 2794, 2811 (S020).
  Les quatre déclarations passent `export` **sur leur propre ligne** pour que le
  banc les MONTE ; aucun banc ne citait leur graphie de déclaration (vérifié).
* **Aucun surplus** : le hook `schreibWache.js` existait déjà, posé par le lot
  précédent. Ce lot n'ajoute aucun fichier de source.

## 6 bis. Ce que ce lot apporte à `BLANC-S1-chap3-005`

Ce blanc nomme **exactement** mes quatre formulaires (S013, S017, S019, S020) et
pose sa condition de fermeture ainsi : « une contre-vérification indépendante
(**lecture du code des gestionnaires Speichern** de verwaltung-dokumente /
-schulungen / -medizinisch / -psakleidung …) distingue harnais vs app ». Cette
lecture est faite ici, et elle est doublée d'un banc. Trois apports :

1. **Aucun des quatre gestionnaires n'avale une erreur.** Les quatre sont de la
   forme `try { await vw.<porte>(…); toast("✓ …"); setForm(null); } catch (e) {
   toast(tt(e.message), "err"); }` — le toast de succès et la fermeture du
   formulaire sont **derrière** l'`await`, et le `catch` toaste le message exact.
2. **Aucun des quatre ne sort en silence côté client.** Les deux qui valident
   avant d'écrire (`speichernDok` sur `typId`, le `speichern` médical sur
   `mitarbeiterId` + `typId`) toastent un `"warn"` nommé ; les deux autres vont
   droit à la porte, qui lève son propre motif. L'hypothèse du blanc — « une
   validation côté client silencieuse qui n'émet ni toast ni erreur » — **ne
   tient pas** pour ces quatre chemins.
3. **Mais une piste précise reste, et elle est pour S019 seulement.** Le bouton
   « Speichern » du formulaire médical est le **seul des cinq** à porter
   `disabled` sur des champs : `disabled={busy || !form.mitarbeiterId ||
   !form.typId}` (`VerwaltungBereich.jsx:2599`). Un clic sur un bouton désactivé
   **ne fait rien, sans toast et sans requête** — la signature exacte que la
   mesure décrit. Ce qui manque n'est pas visible à un script : le motif vit dans
   l'attribut `title` (décision S38 du 11.09, « chacun se nomme »). **Pour
   S1-bureau** : avant de conclure à un défaut sur S019, relire si le bouton
   était `disabled` au moment du clic, et lequel des deux champs manquait. Je ne
   corrige rien ici — c'est un fait de mesure à établir, pas un écart prouvé, et
   la décision S38 nomme déjà le motif.

Les quatre autres gestes n'ont pas cette porte de sortie : leur « Speichern »
n'est jamais désactivé sur un champ.

## 7. Ce qui reste nommé, et n'est pas fermé par ce lot

* **La cause racine du symptôme S010/S013** — la file `sSeriell` — est **à O2**,
  en cours. Ce lot ne la ferme pas et ne la touche pas.
* **Ce lot n'a pas été rejoué à l'écran** : aucun correcteur n'ouvre un compte
  staging. Ce qui est acquis est plus étroit et plus sûr : ce que les cinq
  sections OFFRENT et ce que les cinq portes ACCEPTENT sont désormais la même
  chose, lue au même endroit.
* ~~**Trois sections sœurs du même domaine ne portent pas encore la règle.**~~
  **TRANCHÉ ET FERMÉ** le 22.10 après-midi par le propriétaire — « étends la règle aux
  trois sections sœurs » : la règle vaut pour **tout le domaine `verwaltung`**,
  pas seulement pour les gestes mesurés. Voir §9. `BLANC-O4-X05-01` est clos.

## 8. Les interdits, tenus

* **aucun rouge masqué** : pas de `skip`/`todo`/`it.fails`, aucun timeout haussé,
  aucun plafond remonté. La seule graphie de banc desserrée est **prouvée
  mordante** sur les trois façons de casser sa loi ;
* aucun oracle, fixture, snapshot ni registre régénéré ; `src/diagnose/*.json`
  jamais ouvert ; `git status` relu après chaque passe de bancs pour le vérifier ;
* aucun `KRITERIEN` ni exemption du Gate Sweep touchés ;
* **aucun droit modifié** : matrice, `DISPO_ALLOW` et portes intactes ; aucune
  donnée de droits du staging approchée ;
* `src/legacy/App.jsx` jamais ouvert ; `src/lib` jamais modifié ;
* aucune dépendance ajoutée (`npm ci` seul, sur le lockfile) ;
* aucune migration SQL, aucun déploiement, aucun compte staging, aucun
  navigateur, jamais la production, jamais le coffre ;
* `scripts/v10` : seul `gardes/gate-sweep.mjs` appelé, **après lecture de son
  en-tête**, avec sa seule option documentée `--tor` ; jamais `--help`, jamais
  une option inconnue ;
* `BEFUNDE-M4.jsonl` : sans objet, aucun rouge du Prüfstand corrigé ici ;
* bancs **ciblés**, `--maxWorkers=1`, un lancement à la fois, jamais la suite
  complète ;
* commit et push après chaque geste utile — le rouge a été poussé avant que le
  correctif existe.

---

# 9. La règle étendue aux TROIS SECTIONS SŒURS — décision de le propriétaire, 22.10 après-midi

**Son mot : « étends la règle aux trois sections sœurs (UrlaubTab, KostenTab,
Bestellungen) ».** Cela tranche `BLANC-O4-X05-01`, que j'avais laissé ouvert
nommé : **la règle d'écran vaut pour tout le domaine `verwaltung`**, pas
seulement pour les cinq gestes que le contrat mesure. Les trois sœurs ne portent
aucune instance SIM5 — elles portent le **même domaine**, donc le **même mur**.

## 9.1 Les trois chemins, et ce qui les distingue

| Section | Porte | Ancre du refus |
|---|---|---|
| `UrlaubTab:1741` | `urlaubSpeichern` | `verwaltung-urlaub-schreibwache-refus` |
| `KostenTab:2180` | `kostenSpeichern` | `verwaltung-kosten-schreibwache-refus` |
| « Bestellungen » (dans `PsaKleidungTab`) | `psaBestellungSpeichern` | `verwaltung-psa-bestellung-schreibwache-refus` |

**Le cas qui méritait d'être vu : `PsaKleidungTab` pousse DEUX portes.** Le
composant rend le stock (`psaArtikelSpeichern`) **et** les commandes
(`psaBestellungSpeichern`). Une garde unique aurait menti sur l'une des deux : le
composant porte donc **deux hooks nommés** (`wacheFehler`, `wacheBestellung`) et
**deux refus distincts**, un par section. C'est la règle « une porte, une garde,
au même endroit » tenue jusqu'au bout.

## 9.2 Tous les gestes d'écriture de chaque section, pas seulement son « ＋ »

Ces trois sections n'ont pas la forme « un ＋ et un Speichern » des cinq
premières : leurs écritures sont dispersées en boutons de ligne. Tous sont
désormais derrière la garde, sinon l'écran resterait un mur à l'endroit qu'on
n'aurait pas regardé :

* **`UrlaubTab`** — le ✎ `bearbeiten` d'une ligne (`:2127`), le ✓ `Speichern` de
  la ligne en édition (`:2103`), et le ↻ `erneut übernehmen` du Jahreswechsel en
  panne (`:2010`), qui écrit par `urlaubJahrUebernehmen`.
* **`KostenTab`** — le ＋ `Kostenposition` (`:2264`), le `Speichern` du
  formulaire (`:2370`), et le ＋ de saisie rapide de la Verpflegung par chantier
  (`:2310`), qui écrit par `kostenSpeichern`.
* **« Bestellungen »** — le ＋ `Bestellung` (`:2855`), son `Speichern`
  (`:2892`), et le 📦 `geliefert` (`:2916`), qui écrit par
  `psaBestellungLiefern` : une livraison crédite le stock ET crée sa
  Kostenposition, c'est l'écriture la plus lourde de la section.

Les `RueckwegKnopf` ne sont pas touchés : ils portent **leur propre droit**
(`darf={darfRueckweg}`) et leur propre chemin de refus, déjà sonore.

## 9.3 Rouge d'abord, puis vert

* **Rouge** (`evidence/X05-MISSING-REASON/fix/rouge-soeurs.txt`) : le banc passe
  de cinq chemins à **sept**. **5 rouges sur 36.** La famille (A) reste verte —
  les sept portes refusent déjà à voix haute, les trois sœurs comprises : **rien
  à corriger de ce côté non plus**. La famille (B) rougit sur les trois sœurs et
  reste verte sur les cinq déjà gardées : le témoin prouve que le banc mord là où
  il doit. Et **la clause ③ passe sur les trois** — sous le profil qui écrit,
  leur geste d'entrée est bien offert, donc le rouge porte sur le refus manquant,
  pas sur un sélecteur raté.
* **Vert** (`fix/vert-soeurs.txt`) : **36/36**.

**L'écran monte désormais dans SON contexte** (`QueryClientProvider`) :
`KostenTab` appelle `useFuhrpark()` (`modules/fuhrpark/hooks.js:16`), qui exige le
QueryClient de la maison. Sans lui, le montage levait « No QueryClient set » et
le rouge aurait parlé de l'atelier au lieu de parler de l'écran.

## 9.4 Voisins

| Banc | Résultat |
|---|---|
| `src/modules/verwaltung` (tout le module) | **78 fichiers, 994 tests, verts** |
| `n466`, `n467` (les deux qui citent les ancres d'Urlaub) | **verts** — ils lisent la **SOURCE**, où les ancres restent (enveloppées, pas retirées) |
| 13 bancs `src/__tests__` lisant cet écran | **172 verts** |
| `lauf4/*` + `gate-sweep` | **171 verts, 1 skip préexistant** |
| 12 bancs de modules + tout `src/modules/fuhrpark` | **785 verts** |

### Le second rouge voisin, nommé et corrigé dans sa loi

`agenten-format-kosten`, clause « le formulaire garde ses étiquettes `.lbl`
VISIBLES et ses champs `.inp` » : **même famille que la clause ⑩ du rezept P6 ce
matin.** La loi est juste — la rangée d'actions du formulaire **commence par le
bouton primaire** — mais elle la citait par sa graphie. **La loi ne bouge pas
d'un mot ; seule la ponctuation cède**, de `<button className="btn-prim` à
`[^<\n]{0,40}<button className="btn-prim` : `[^<\n]` interdit d'enjamber une
balise **et** de changer de ligne.

**CE N'EST PAS UN ROUGE MASQUÉ, ET C'EST PROUVÉ.** Les **quatre** façons de
casser sa loi rougissent toujours (sonde jetable, hors dépôt) :

| Cas | Verdict |
|---|---|
| source réelle | MATCH |
| (a) plus de `btn-prim` du tout | NO MATCH → rougit |
| (b) un `btn-ghost` mis **en tête** de la rangée | NO MATCH → rougit |
| (c) une balise enjambée avant le primaire | NO MATCH → rougit |
| (d) la rangée n'est plus `kf-lt-akt` | NO MATCH → rougit |

Rouge et vert : `fix/rouge-voisin-format-kosten.txt`,
`fix/vert-voisin-format-kosten.txt` (1/27 puis 994/994 sur tout le module).

## 9.5 Gate Sweep

**Aucune porte modifiée** — le correctif reste entièrement à l'écran. Balayage
complet rejoué : **portes 673, gruen 4206, rot 0, ohne 3197, ohneTor 69** —
identique aux deux relevés précédents. Les **trois nouvelles portes** lues une à
une : `GOOD ACTOR`, `WRONG ACTOR` et `LIVE RIGHT REMOVED` **gruen sur les
trois**, tous prouvés par la **même ligne `repository.js:3561`** que les sections
interrogent désormais. Banc du Gate Sweep : vert.

## 9.6 Remplacer, jamais insérer — deuxième passe

* `git diff --numstat` = **17 insertions / 17 suppressions** ;
* fichier à **3113 lignes avant comme après** ;
* **les seize hunks sont tous sans dérive** — quinze en `@@ -N +N @@` et un en
  `@@ -2127,2 +2127,2 @@` (même début, même compte) ;
* lignes remplacées : 1742, 1914, 2010, 2015, 2103, 2127-2128 (Urlaub) · 2181,
  2264, 2271, 2310, 2370 (Kosten) · 2696, 2855, 2858, 2892, 2916 (Bestellungen).
  `UrlaubTab` et `KostenTab` passent `export` **sur leur propre ligne** ;
* **aucun fichier de source ajouté** : le hook `schreibWache.js` sert les sept
  chemins.

## 9.7 Ce qui reste nommé après cette passe

Le domaine `verwaltung` est désormais **couvert en entier à l'écran** : les sept
portes que ses sections poussent demandent la garde avant le clic. Il reste
`BLANC-O4-X05-02` — **ce lot n'a pas été rejoué à l'écran**, et aucun correcteur
n'ouvre un compte staging.

Et une remarque qui n'est pas de mon périmètre mais qui se voit d'ici : la même
famille existe partout où un écran offre un geste que `torWache` refusera. Ce lot
ne traite que `verwaltung`. Les autres domaines (`lohn`, `dateien`, `abwesenheit`,
`meldungen`…) n'ont pas été regardés — **ce n'est ni un verdict ni une absence de
défaut, c'est hors lot.**
