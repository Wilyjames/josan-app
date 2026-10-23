# Lot C — relecture adverse des pièces du train 4 (23.10, lecture seule)

Sept pièces lues, **rien corrigé**. Quatre trouvailles, et la liste de ce que
j'ai couvert et écarté — pour qu'on sache aussi ce qui a été regardé sans rien
donner.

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
de Wilfrid demandait (« ça doit proposer », « ça doit signaler »).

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
