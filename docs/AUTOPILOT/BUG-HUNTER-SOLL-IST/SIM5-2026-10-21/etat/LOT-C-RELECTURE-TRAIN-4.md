# Lot C — relecture adverse des pièces du train 4 (23.10, lecture seule)

Dix pièces lues, **rien corrigé**. Huit trouvailles — dont trois sont des
observations de banc, et je le dis pièce par pièce — et la liste de ce que j'ai
couvert et écarté, pour qu'on sache aussi ce qui a été regardé sans rien donner.
Les sept premières pièces sont dans le train ; les trois de l'addendum, en bas,
ne le sont pas encore.

| pièce | verdict |
|---|---|
| `b00a01f02` A3 Treffpunkt | 1 trouvaille (banc) |
| `62fa92ce2` A2 Doppelbeleg | 2 trouvailles (banc + infobulle) |
| `0e2592a2d` A4 SAP/Share | rien — banc exemplaire |
| `157fb8500` A4 renforcement | rien |
| `891411ba1` O4 NOTIF-02 migration | rien |
| `d3af3988a` X05 silences de refus | 1 trouvaille (libellé) |
| `49c39f106` perf index | 1 observation (portée d'une clause) |

---

## ① `b00a01f02` et `62fa92ce2` — le banc nommé « écran » ne touche pas l'écran

Les deux fichiers s'appellent `...-ecran.test.js`, et les deux commits
annoncent que la chose « se propose **à l'écran** » / « se signale **à l'écran**
de la Prüfung ». Or **aucune** des clauses n'atteint l'écran : les cinq d'A3 ne
testent que `treffpunktVorschlag`, les cinq d'A2 que `doppelbelegSignale` — des
fonctions pures.

Rien n'y vérifie que le bouton ou la puce existe, qu'il est câblé
(`patch({ zielAdresse: v.adresse })`), qu'il porte son ancre
(`kraftstoff.treffpunkt-uebernehmen`, `kraftstoff.doppelbeleg-signal`), ni que
son libellé passe par `tt()`. **Le JSX des deux pièces pourrait être supprimé,
les deux bancs resteraient verts** — et c'est précisément l'écran que l'ordre
de le propriétaire demandait (« ça doit proposer », « ça doit signaler »).

Ce n'est pas une exigence que j'invente : `0e2592a2d` (A4), dans le même train,
**rend l'écran** et lit ses lignes par ancre (`zeile(html, "ma-schicht-sap")`),
puis vérifie en plus la lecture seule
(`not.toMatch(/<input|<button|<select|<textarea/)`). La maison sait le faire.

## ② `62fa92ce2` — une infobulle en FRANÇAIS, hors `tt()`, nouvellement visible

`doppelSignal` (`doppelbeleg.js:195`) rend :

```js
grund: befund.grund || DOPPEL_GRUND[befund.rang] || "",
```

**sans `tt()`**, et `DOPPEL_GRUND` contient de la prose française de
développeur :

- `ticket: "meme numero de ticket a la meme station"`
- `datei: "un fichier commun : c est le meme document"`
- `einkauf: "meme date, meme station, meme montant et memes litres"`

Le nouvel écran l'affiche en infobulle : `title={doppelSig.grund}`. Dans une app
à cinq langues dont les clefs sont allemandes, celui qui survole la puce lit du
**français**, quelle que soit sa langue.

Et c'est bien cette pièce qui le rend visible : avant elle, `doppelSignal`
n'avait **aucun appelant** dans `src` (mesuré sur `62fa92ce2~1` : seule sa
définition). Le commit a posé trois libellés avec leurs cinq langues et a
manqué celui-ci parce que ce n'est pas un appel à `tt()` du tout.

## ③ `d3af3988a` — le refus qu'on vient de rendre audible parle allemand aux cinq langues

La pièce retire `e.bereitsGemeldet = true` pour qu'un refus définitif de la clef
de paie ne soit plus muet. Le raisonnement est juste et le coût est annoncé.
Mais le message devient alors **visible**, et il n'est dans aucune langue :

- l'appelant est `toast(tt(schreibFehlerText(e)), "err")` (`App.jsx:2441`) ;
- `schreibFehlerText` rend `e.message` hors collision (`storage.js:332`) ;
- la clef est donc `"Lohnsätze nicht gespeichert — Stammdaten unverändert
  gelassen."` ;
- comptée dans `src/i18n.auto.js` à ce commit : **0 occurrence**.

Avant le correctif, le toast ne partait jamais et le trou dormait. Depuis, le
Lohnmanager francophone, turc, polonais ou roumain lit de l'allemand sur le
refus le plus coûteux de son écran. C'est la leçon d'A14 — un message de porte
doit être une **chaîne constante**, donc une clef de dictionnaire, et les cinq
langues le jour même.

## ④ `49c39f106` — la clause ④ promet plus large que ce qu'elle prouve

Clause ④ : « est dans `supabase/migrations` et **se rejoue deux fois sans
erreur** ». Elle joue la migration par `spielen`, qui fait `db.exec(...)` sur
**PGlite**, où `CREATE INDEX CONCURRENTLY` passe. Lue de l'extérieur, cette
clause verte dit « ce fichier est sain pour le lanceur de migrations » — or
c'est exactement ce que son propre en-tête **nie** :

> « `CONCURRENTLY` : ne peut pas s'exécuter dans un bloc de transaction — cette
> instruction doit donc être posée À LA MAIN […] PAS par le lanceur de
> migrations automatique s'il enveloppe les fichiers dans BEGIN/COMMIT. »

Le fichier est pourtant posé là où le lanceur automatique regarde, et c'est le
**seul** `CONCURRENTLY` de tout `supabase/migrations/` (mesuré : 0 précédent).
La seule chose qui en écarte le lanceur est un commentaire. Je ne demande pas de
le déplacer — je dis que le banc ne peut pas attraper ce danger-là, et que sa
formulation donne confiance là où l'en-tête met en garde.

---

## Ce que j'ai couvert et qui n'a rien donné

Je le liste parce qu'un « rien trouvé » muet ne dit pas si la chose a été
regardée.

- **A3, l'affirmation du commentaire** « rend `null` sur un désaccord entre deux
  Treffpunkte » : **vraie** — `treffpunktFuerBaustelle` met `adresse: null` dès
  que `kandidaten.length !== 1`, et le wrapper l'attrape.
- **A2, `anfragen={lt.anfragen}` non gardé** alors que la ligne voisine écrit
  `(lt && lt.schreibRechte)` : **pas un risque neuf** — `lt` est déréférencé sans
  garde partout dans `TransaktionsKarte` (224, 244, 254, 321, 338, et 367 juste
  au-dessus, toutes antérieures).
- **Les cinq langues des libellés ajoutés** : A3 `Treffpunkt der Baustelle
  übernehmen` 5/5 ; A2 `Möglicher Doppelbeleg`, `Doppelter Tankbeleg`, `Doppel`
  5/5 chacun ; `Zu prüfen` (déjà là) 5/5 ; A4 `SAP-Nr.` et `Share-ID` 5/5.
- **`157fb8500`** : doc + une assertion, aucun code. Ce n'est pas un rouge
  d'abord et son message ne le prétend pas ; l'assertion garde une régression
  plausible (la ligne Share recopiant le SAP en secours). Légitime.
- **Migration `891411ba1` contre son en-tête** : l'en-tête dit « écrite, jamais
  appliquée, aucun GRANT, aucune policy, aucun droit de profil ». Le corps ne
  fait qu'un `create or replace function public.glocke_senden` avec un `insert
  into public.notifications` — aucun `grant`, `policy`, `drop`, `truncate`,
  `alter table`. **L'en-tête tient.**
- **Recul de droits par `create or replace`** : la nouvelle fonction garde
  `language plpgsql` et `security definer set search_path = public, pg_temp`,
  identiques à la version d'avant (`20261022223000:114-115`). **Aucun recul.**
- **Insertions dans un fichier cité par ligne** (X05) : `src/lib/storage.js`
  porte **60** citations et faisait exactement **1646** lignes — l'insertion de
  50 lignes est **après la dernière**, aucune citation ne peut suivre ; la
  ligne 15 est un **vrai 1:1**. `src/lib/lohnsaetze.js` porte **12** citations,
  toutes **≤ 591**, et la modification est à 591. **Rien de cité ne bouge.** La
  pièce explique d'ailleurs elle-même cette discipline dans son commentaire.
- **Le prédicat `istVerweigert`** : `!istSitzungTot(fehler)` est correctement
  **factorisé** sur les trois branches, les précédences `&&`/`||` tiennent, et
  une session morte garde la priorité. **Aucune régression.**
- **Rouge d'abord réellement rouge** : les bancs d'A3 et d'A2 importent des
  symboles qui n'existent pas sur le parent (`treffpunkt.js` est un fichier neuf,
  `doppelbelegSignale` un export neuf), ceux d'A4 lisent des champs neufs. Les
  trois étaient donc rouges avant, pour de bon.
- **Banc perf, clauses ①–③, ⑤, ⑥** : solides — plan `EXPLAIN` réel avant/après
  (`Filter ~~` contre `Index Cond ~>=~ … ~<~`), identité des lignes rendues,
  vérification de l'opclass par `indexdef`, et une clause ⑥ qui documente
  honnêtement que PGlite ne choisit pas l'index de lui-même.

## Ce que je n'ai PAS couvert

- Je n'ai joué **aucun** de ces bancs : la consigne était la lecture du code, et
  les pièces vivent sur d'autres branches. Mes verdicts « rouge d'abord » sont
  lus sur le parent, pas rejoués.
- `49c39f106` : je n'ai pas vérifié empiriquement que PGlite tolère
  `CONCURRENTLY` — je constate que `spielen` fait un `db.exec` du fichier brut
  et que la clause est verte, ce qui l'implique, sans l'avoir prouvé moi-même.
- Les pièces `0e2592a2d` / `157fb8500` touchent `MaSchichtInfo.jsx` et
  `planNachricht.js` : je n'ai pas mesuré leurs citations par ligne (aucune
  insertion suspecte au diff, mais je ne l'ai pas chiffré comme pour X05).

---

# Addendum — trois pièces de plus (`afd66bc1a`, `456df84a0`, `5c5c524c2`)

Demandées par la coordination après le premier rendu. **Aucune des trois n'est
dans le train au moment où j'écris** : `afd66bc1a` ne vit que sur
`sim5/korrektur-o1`, `456df84a0` sur `sim5/provenance-1a1`, `5c5c524c2` sur
`sim5/korrektur-a16-stand` ; le train est à `f96309778` et n'en contient aucune.
Les deux trouvailles ci-dessous sont donc encore réparables **avant** la fusion,
et c'est pour ça que je les écris maintenant.

| pièce | verdict |
|---|---|
| `afd66bc1a` O1 (9)+(12) Nachfassen | 1 trouvaille (`styles.js` inséré) + 2 observations de banc |
| `456df84a0` lot A provenance 1:1 | rien — l'invariant est tenu **et** gardé par une clause |
| `5c5c524c2` lot B A16 stand | 1 trouvaille (l'écran n'est monté nulle part) |

## ⑤ `afd66bc1a` — deux lignes **insérées** dans `src/styles.js`, 32 renvois périmés

Le diff est `@@ -16079,0 +16080,2 @@` : deux lignes ajoutées **après** la ligne
16079 d'un fichier de 21 319 lignes vers lequel l'arbre fait **227 renvois par
numéro, depuis 82 fichiers** (131 numéros distincts).

```css
.qmu-rest-s{margin:0;font-size:var(--t-klein);color:var(--tx-muted);
 max-width:var(--lese);overflow-wrap:break-word}
```

La classe elle-même est juste, et la pièce explique très bien pourquoi elle ne
réemploie pas `qmu-raum-s` (elle ferait compter sept phrases là où `qm3 ⑦` en
attend six). C'est le **geste** qui est en cause : **32 de ces 227 renvois
tombent au-delà de 16079 — 12 numéros distincts, dans 23 fichiers — et tous les
32 désignent désormais un autre texte.**

| citation | désignait | désigne maintenant |
|---|---|---|
| `styles.js:19399` (**12 renvois**) | `.jw-wert{…overflow:hidden;text-overflow:ellipsis;white-space:nowrap…}` | `.jw-knopf:focus-visible{outline:…}` |
| `styles.js:20207` (5 renvois) | `padding-bottom:var(--sp-5);` | `overflow-y:auto;overscroll-behavior:auto;…` |
| `styles.js:21011` (3 renvois) | `.maapp .jd-namen{margin-left:var(--sp-1)}` | `.maapp .jd-zeile>*{display:inline;…}` |
| `styles.js:16415` | `[data-anker="checkliste.personal"] .ckl-tab tr{display:grid;…` | `… .ckl-tab thead{display:none}` |
| `styles.js:16623` | `.ja-ic:hover{background:var(--flaeche-tief)}` | `.ja-btn-stark{background:var(--akzent);…` |
| `styles.js:19167` | `.ja-wer{font-size:var(--t-mikro);…` | `.ja-antwort-kopf{min-height:0;…` |
| `styles.js:19421` | ` .jw-blatt{position:fixed;top:auto;bottom:0;…` | `   ne doit pas depasser l ecran ni se coller sous le doigt. */` |

(les cinq autres : 16624, 16626, 19256, 20606, 20667 — tous décalés de même.)

**Le renvoi le plus cher est `19399`.** Il désignait la règle de troncature
elle-même — `overflow:hidden;text-overflow:ellipsis` — et c'est la prémisse de
toute la famille X16-lang : « src/styles.js:19399 — la troncature est une règle
DÉLIBÉRÉE » (son banc, en-tête l.10). Il désigne maintenant un `:focus-visible`.

**Et je dis la sévérité telle qu'elle est : aucun banc, aucun outil ne rougit.**
Je l'ai vérifié sur les quatre porteurs qui pouvaient mordre, pas seulement sur
les deux bancs :

- `harmonie-coque-menu.test.js:154` et `sim5-x16-lang-19-23-…test.js:10, :77` :
  le numéro n'y est qu'en **commentaire**.
- `HERITAGE-INVARIANTS-LAUF-4.json` (renvoi 20606) est lu par
  `src/__tests__/lauf4/heritage.test.js`, mais sa clause ne garde que le
  **fichier** : `existsSync(String(c).split(":")[0])` (l.315). Le numéro n'est
  pas vérifié.
- `scripts/v10/lauf4/ecran/rezepte/durchfuehrung-setzen-nicht-durchgefuehrt.json`
  (renvoi 19256) le porte dans une **phrase** d'un pas de scénario, à côté du
  sélecteur nommé ; aucun outil n'en relit la ligne.

Le dégât est donc documentaire — mais c'est trente-deux renvois qui mènent à
côté, dont douze sur la prémisse d'une famille d'écarts, et personne pour s'en
apercevoir.

C'est mot pour mot la règle de la campagne — « REMPLACER JAMAIS INSERER dans
tout fichier cité par ligne ». Mon propre bloc A14 a dû déplacer 45 lignes pour
la respecter, et le lot A de ce même train en fait le sujet de sa clause ⑫. Une
sortie existe sans toucher au reste : poser `.qmu-rest-s` **en fin de la
déclaration voisine**, ou dans la queue WORTLAUT où les ajouts n'ont aucun
renvoi après eux.

## ⑥ `afd66bc1a` — la clause des cinq langues couvre 2 des 9 clés neuves

La clause ⑦ s'appelle « les deux phrases neuves parlent les cinq langues » et
boucle sur `[REFUS, GRENZE]`. Elle est donc **honnête dans son titre** — mais la
pièce pose **9 clés** (45 lignes : 9 × 5, et j'ai vérifié 13 286 clés par langue,
exactement ce que son message annonce). Les sept autres —
`Offene Tankanfragen`, `Werkstunden`, `Nachfassen`, `Nachgefasst ✓`,
`Schon nachgefasst — nichts Neues geschickt.`, `Nachfassen fehlgeschlagen`,
`Keine offene Tankanfrage gelesen …` — ne sont tenues par aucune clause de la
pièce.

**Ce n'est pas un trou de garantie** : `i18n.coverage.test.js:182` exige de
**tout** littéral `tt()` de `src/` qu'il existe dans les cinq langues, et j'ai
mesuré les neuf à 5/5. Le trou est local au banc de la pièce — je le note parce
qu'un banc qui dit « deux » là où la pièce en pose neuf laisse croire que le
compte est tenu chez lui.

## ⑦ `afd66bc1a` — la règle propre de l'écran n'est tenue par aucune clause rendue

L'écran se donne une règle, écrite deux fois dans son commentaire : « un zéro et
un inconnu ne se disent pas avec la même phrase », et il va jusqu'à dire que son
crochet ne l'autorise pas à trancher. Trois états en sortent — `laedt`
(`anfragen == null`), `leer`, et le message de `wiederholung` du second clic.
**Aucun des trois n'est rendu par une clause** : ⑨ et ⑩ ne passent qu'une file
NON vide, et rien ne monte l'écran avec `anfragen={null}`.

À côté : `renderToStaticMarkup` ne joue pas les effets, donc **aucune clause
n'exerce `nachfassenRepository.regardJe`** ni `nachfassen`. Un nom de méthode
faux serait resté vert. Je l'ai donc vérifié à la main (voir plus bas) — mais
c'est moi qui l'ai vérifié, pas le banc.

## ⑧ `5c5c524c2` — A16 livre un écran que personne ne monte

`BestaetigungsStand` n'apparaît dans `src/` qu'à **trois endroits** : son propre
fichier, la ligne d'export de `src/modules/bestaetigung/index.js`, et son banc.
**Rien ne le rend dans l'application.**

Le câblage est routé, et proprement : la doc §6 donne la ligne exacte
(`App.jsx:5766`, vue `unbest`), le `<>…</>` à poser, et les trois faits qui le
rendent possible — que j'ai vérifiés un par un sur l'`App.jsx` d'O1 :

- `App.jsx:4004` → `function Dispo(props){` ✔
- `App.jsx:4372` → `const ub=useUnbestaetigt(week,{waState:props.waState});` ✔
- `App.jsx:5766` → la ligne de la vue `unbest` ✔

Mais **le commit d'O1 de ce train (`afd66bc1a`) ne touche que la ligne 5731**
(`qmcockpit`). Tant que 5766 n'est pas remplacée, A16 est **verte partout et
invisible pour tout le monde** : son banc rend le composant directement, donc il
passe ; `i18n.coverage` voit ses clés, donc il passe ; aucun garde de la maison
ne sait qu'un écran livré n'est monté nulle part.

La comparaison avec le lot A est l'argument : lui garde **son** montage par sa
clause ⑫ (`/…\}<\/div>\}<IstzeitFehltHinweis n=\{n\} \/>/`), chez lui, dans le
fichier qu'il ne possède pas davantage. A16 ne pouvait pas le faire — le montage
n'existe pas encore — et c'est précisément pourquoi il n'y a pas de filet : la
seule trace de la dette est un paragraphe de doc.

## Ce que j'ai couvert sur ces trois pièces, et qui n'a rien donné

**`afd66bc1a` (O1)**

- **45 clés = 9 × 5**, et **13 286 par langue** : le compte du message est exact
  à l'unité (66 430 / 5). Aucune clé en double (5 occurrences chacune, pas 10).
- **`profil={drole}` est le bon vocabulaire ici**, malgré ma propre leçon A14 :
  `roles.js` ne connaît que les noms de drôle (`chefin` 98 fois, `"gf"`
  **0 fois**). Le piège gf/chefin est celui du schéma des gestes, pas celui de
  cette table. La ligne passait déjà `drole` avant la pièce.
- **La file n'est jamais bloquée sur « Wird gelesen … »** pour qui peut l'ouvrir :
  `SCHREIB_BEREICHE.nachfassen.standard` = `[master, chefin, qm]`, les trois
  portent `"fuel"` dans `DISPO_ALLOW` (qm : `roles.js:544`), et
  `bilanzLt = useLeitstand({enabled: ansichtenVon(drole).includes("fuel")})`.
  Le `null` perpétuel que je cherchais n'existe pas.
- **L'API appelée existe et correspond** (vérifié à la main, le banc ne
  l'exerçant pas) : `regardJe(art)` rend bien `{refId: ts}` — ce que l'écran lit
  par `regards[String(a.id)]` ; `nachfassen({art, refId, werkstunden})` rend
  `{…, wiederholung: true}` au second clic ; `antwortLage` lit
  `nachgefasstAm || ts` et rend `offen` / `wartetAuf` / `werkstunden` /
  `ueberfaellig`.
- **`App.jsx` : remplacement 1:1 strict** (1 ligne pour 1), commentaire **entre
  accolades et sans chevron**, et la clause ⑪ garde ce piège précis — la pièce
  raconte elle-même la casse qu'elle a payée.
- **Le motif de porte non traduisible** (`tt(e.message)`) est déclaré, pas caché,
  et routé comme écart ; le secours `Nachfassen fehlgeschlagen` est, lui, une clé.

**`456df84a0` (lot A)**

- **Le 1:1 est vrai, et c'est strict** : `NachweisTab.jsx` 2 remplacements,
  `nachweis.js` 2 remplacements, **zéro ligne ajoutée ou retirée** dans les deux.
  Les lignes modifiées (18, 461 ; 286, 327) **ne sont citées nulle part** — j'ai
  relevé toutes les citations `nachweis.js:N` / `NachweisTab.jsx:N` de l'arbre :
  aucune ne tombe sur ces quatre-là. L'affirmation du titre tient.
- **Et elle est gardée par un banc**, pas seulement affirmée : clause ⑫ —
  645 lignes exactement, ancre `lohn-nachweis-azk` en 309, ancre
  `lohn-nachweis-azk-korrektur` en 617, plus le motif du montage.
- **Le champ lu existe** : la ligne de `nachweisMonat` porte bien `art:"einsatz"`,
  `datum: isoDay(d)` et `netMin` (`nachweis.js:316-318`) — les trois que
  `tageOhneIstzeit` filtre. `istEinsatz` rend bien un **booléen** `ist`
  (`lib/lohn.js:753-761`), donc `aufIst` n'embarque pas un objet dans les lignes.
- **La garde de date est valide** : `ISTZEIT_PFLICHT_AB = "2026-09-01"` et
  `isoDay` rend `YYYY-MM-DD` — la comparaison lexicographique `>=` dit bien ce
  qu'elle veut dire.
- **Les clauses ⑧ et ⑨ partent du vrai `nachweisMonat`**, pas de lignes
  fabriquées à la main : le champ neuf est éprouvé à sa source.
- **1 clé × 5 langues** pour la phrase neuve.

**`5c5c524c2` (lot B)**

- **Rien ne fuit en allemand** : les 6 clés neuves sont à 5/5, et les libellés
  **non littéraux** — `tt(lbl)` des trois filtres, `tt(STAND_WORT[st])` des cinq
  états, que `i18n.coverage` ne peut pas voir — sont tous au dictionnaire 5/5,
  `"Schichten bestätigt"` compris (celle-là ne fait pas partie des six neuves).
- **Aucune feuille touchée, et aucune classe inventée** : `sec`, `sec-h`,
  `sec-t`, `hint`, `ub-chip`, `ub-row`, `ub-main`, `ub-name`, `bst-pill`
  existent déjà dans `styles.js`. C'est exactement la discipline qui manque à
  la trouvaille ⑤ d'en face.
- **Le juge n'est pas réécrit** : l'écran lit `standProPerson`, `STAND_WORT` et
  `farbeFuer` du module. Le board appelle déjà `standProPerson` en
  `UnbestaetigtBoard.jsx:529` — ce sera donc **deux lecteurs** du même juge sur
  le même écran après câblage, mais **du même `statusMap`** (passé en propriété,
  pas relu par un second crochet) : un calcul pur fait deux fois, jamais deux
  vérités. La doc l'avait vu et c'est pour ça qu'elle refuse un second
  `useUnbestaetigt`.
- **Le banc rend l'écran** (`renderToStaticMarkup`, 7 clauses) et couvre le vide
  (⑤) ainsi que la symétrie des cinq langues (⑦). Ordre cosmétique : ⑦ est
  écrite avant ⑥.

## Ce que je n'ai PAS couvert sur ces trois pièces

- **Je n'ai joué aucun de leurs bancs.** Les trois vivent sur des branches qui
  ne sont pas dans le train ; mes verdicts sont lus, pas rejoués.
- **O1, « Gate Sweep inchangé — 4267 vert, rot 0 »** : non vérifié. Je sais
  depuis l'A14 que cette affirmation-là se mesure en mémoire et pas sur le
  fichier posé ; je ne l'ai pas refaite ici.
- **Le second écart du lot A (A17, `sim5-a17-nachweis-null-euro-im-oktober`,
  187 lignes)** : je constate seulement qu'il **ne change aucune source** — son
  banc documente un zéro qui ne se reproduit pas. Je ne l'ai pas relu clause par
  clause.
- **La trouvaille ⑤ en aval** : j'ai mesuré les 32 renvois décalés, pas les
  conséquences sur chaque document ni ce que chacun voulait montrer.
