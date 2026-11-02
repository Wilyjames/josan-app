# Lot C — relecture au banc de la Schulung du lot A (23.10, lecture seule)

Pièce : `sim5/provenance-1a1`, commit **`ba1db7f52`**. **Rien corrigé.**
Cinq trouvailles. Les cinq critères de la coordination, dans l'ordre :

| critère | verdict |
|---|---|
| l'avis part à l'annulation **et** au Wiederherstellen, vers l'homme | **tenu** — deux avis neufs, `ma:<id>` ou `ma:*`, et le bureau garde le sien |
| `Ort` est porté, dans sa langue | **tenu pour la cloche** (jeton `{t:"Ort"}`, 5/5) — **pas pour le texte plat** de l'annulation ni du retour : trouvaille ② |
| l'émetteur voit que l'avis est parti, ou pourquoi | **tenu à la porte pour les trois** ; **à l'écran, pour une seule** : trouvaille ① |
| une Schulung sans date est refusée avec un motif | **tenu, et à la PORTE** (pas seulement à l'écran) — effet de bord en ⑤ |
| 1:1 dans les fichiers cités ; i18n cinq langues | **1:1 strict mesuré** ; i18n 5/5 — mais 25 lignes insérées dans le dictionnaire : trouvaille ③ |

---

## ① L'émetteur ne voit le sort de l'avis que sur UNE des trois portes

Le remède n°4 de la pièce dit « Les TROIS portes le remontent », et c'est vrai :
`schulungSpeichern`, `schulungLoeschen` et `schulungWiederherstellen` rendent
toutes `avis` (`{ok, grund}` ou `null`), et le cas ⑧ du banc le prouve **à la
porte**.

À l'écran, un seul des trois appels lit ce retour :

| appel | ligne | le retour est… |
|---|---|---|
| enregistrement | `VerwaltungBereich.jsx:1522` | **retenu** (`const gespeichert = …`) et dit en `warn` |
| annulation | `:1553` | `try { await vw.schulungLoeschen(…) }` — **jeté** |
| retour du Papierkorb | `:1721` | `onGrund={(g) => vw.schulungWiederherstellen({…})}` — **jeté, et pas même attendu** |
| « Als bezahlt markieren » | `:1683` | **jeté** |

Après une annulation, l'écran dit « Schulung entfernt — im Papierkorb » même
quand la cloche est tombée : celui qui annule croit l'homme prévenu. Or
l'annulation est précisément ce que cette pièce a été écrite pour ajouter, et
c'est le critère que la coordination nomme en troisième.

Les deux lignes sont **antérieures** à la pièce (son diff ne les touche pas), et
elles s'étendent toutes deux **en 1:1**, exactement comme la pièce l'a fait en
`:1522`.

## ② Le lieu n'atteint pas le texte plat de l'annulation ni du retour

Mesuré en **exécutant** `schulungAvis.js` du commit, mêmes données pour les
trois avis (`ort: "Schulungszentrum Mainz"`) :

| avis | `text` (le plat) | lieu dedans ? |
|---|---|---|
| annonce | `Muster-Thema · 03.11.2026 · Schulungszentrum Mainz` | **OUI** |
| annulation | `Muster-Thema · 03.11.2026 — Dozent krank` | **NON** |
| retour | `Muster-Thema · 03.11.2026 — neu angesetzt` | **NON** |

Les trois portent bien `{t:"Ort"},{v:"Schulungszentrum Mainz"}` dans
`textTeile` — la cloche, elle, l'affiche, et dans sa langue (le jeton `Ort` est
5/5 au dictionnaire). Mais le fichier dit lui-même ce qu'est le plat :

> « Le plat reste allemand — c'est la retombée de tout ce qui ne connaît pas
> `textTeile` (push, exports). »

Donc **sur le téléphone et dans les exports**, le lieu paraît sur l'annonce et
disparaît sur l'annulation — alors que l'en-tête de la fonction annonce
l'inverse : « elle se dit avec le même soin que l'annonce — thème, date, **lieu
s'il existe**, et le MOTIF ».

Le banc ne peut pas l'attraper : son cas ④ n'éprouve le lieu que sur
`schulung_angekuendigt`.

## ③ Vingt-cinq lignes insérées dans `i18n.auto.js`, huit renvois décalés

Le dictionnaire reçoit 5 clés × 5 blocs = **25 lignes insérées** (`+25 / −0`),
aux lignes 13825, 27628, 41431, 55240 et 69044. Il porte **28 renvois par
numéro** dans l'arbre, dont **8 au-delà du premier point**, décalés de +5 à +20 :

- `scripts/v10/schirm/proben/lohn-transversal-konkurrenz.schirm.mjs:125` (14148)
  et `:126` (18740) ;
- `docs/AUTOPILOT/BUGS-947/RAPPORT-L09.md` : 19625, 33263, 46902, 60549 ;
- `docs/AUTOPILOT/VT2609/LAUF-4/HERITAGE-LAUF-4.json` : 35367 et 62455.

**Aucun banc ne rougit**, vérifié sur les deux porteurs qui pouvaient mordre :
dans la sonde `schirm`, les numéros ne sont que des **commentaires** à côté d'un
`KOLLISION_MUSTER` qui reconnaît par le TEXTE ; et `heritage.test.js` ⑧ ne garde
que le **fichier** d'une entrée `code` (`String(c).split(":")[0]` +
`existsSync`), les symboles étant vérifiés par leur contenu.

Le cas ⑫ de la pièce mesure durement les quatre fichiers **sources** cités ; il
ne dit rien du dictionnaire. L'affirmation « 1:1 dans les fichiers cités » n'est
donc pas fausse — elle est **incomplète**, et c'est la seule famille où cette
pièce insère.

## ④ Le lieu s'écrit et ne se relit nulle part

`.ort` : **zéro occurrence** dans `VerwaltungBereich.jsx`. Le champ vit dans le
fichier neuf (`SchulungOrtFeld.jsx`), la porte l'écrit, l'avis le porte — mais
**la liste des Schulungen ne l'affiche pas**. Le bureau ne peut ni vérifier ce
qu'il a envoyé, ni lire le lieu d'une formation déjà inscrite sans rouvrir le
formulaire. Un champ qu'on écrit sans jamais le relire est un champ dont on
cesse de s'occuper.

## ⑤ La date obligatoire s'applique à TOUTES les écritures, « bezahlt » comprise

`schulungFehler` est le juge unique de `kv.schulungSpeichern`
(`repository.js:1765`) — c'est la bonne place, et c'est pourquoi le critère 4
est tenu. Mais l'action en ligne « Als bezahlt markieren » (`:1683`) renvoie
**l'enregistrement entier** (`{ ...s, bezahlt: "bezahlt" }`). Sur une Schulung
ancienne sans `von` **ni** `datum`, un simple clic « payé » est donc refusé avec
un motif qui parle de date — pour une opération qui n'a rien à voir avec elle.
Le refus est attrapé et dit (`catch → toast(tt(e.message), "err")`), donc rien
n'est muet ; mais le motif ne correspond pas au geste.

Portée mesurée : les semis de démo (`repository.js:3851-3853`) portent tous
`datum`, donc ils passent — c'est exactement ce que garde le cas ⑩. Restent les
enregistrements réels sans aucune des deux graphies, possibles puisque la porte
ne demandait que `thema` avant cette pièce.

---

## Ce que j'ai couvert et qui n'a rien donné

- **Le 1:1, mesuré et non cru** : `repository.js` 3900 → 3900,
  `VerwaltungBereich.jsx` 3113 → 3113, `logic.js` 1472 → 1472,
  `notifications/ereignisse.js` 2081 → 2081 (**absent du diff**). `numstat` :
  10/10, 4/4, 1/1 — autant d'un côté que de l'autre, donc remplacement sur
  place. Tout le neuf vit dans **deux fichiers neufs**. Et le cas ⑫ garde ces
  quatre comptes par un nombre dur.
- **Le refus de date est à la PORTE**, pas seulement à l'écran
  (`repository.js:1765` appelle `schulungFehler`), et son motif est une **clé**
  de dictionnaire, 5/5 — la règle de la maison sur les messages d'erreur.
- **Les cinq langues** : les 5 clés neuves sont 5/5, et les jetons réutilisés
  `Ort`, `von`, `Grund` aussi — « dans sa langue » tient pour la cloche.
- **Les trois bancs voisins** n'ont pas été affaiblis : chacun reçoit une **date
  dans sa donnée d'essai**, avec un commentaire qui dit pourquoi. Aucune
  assertion desserrée.
- **L'adresse de l'avis** : `ma:<id>`, et `ma:*` pour une Gruppenschulung —
  la même règle que l'annonce (cas ③).
- **L'écriture tient quand la cloche tombe** : le cas ⑦ remplace
  `notificationsRepository.sende` par une fonction qui lève, et vérifie que la
  Schulung **existe** quand même. C'est un banc de comportement, pas de texte.
- **La couche publique** rend bien le résultat de `kv` (avec `avis`), et le
  miroir dual n'emporte que des champs nommés (`source_key, thema, datum,
  ablauf_am, kosten`) : `avis` ne part jamais au magasin distant. `ort` n'y part
  pas non plus — comme `notiz`, et le miroir est partiel par construction.
- **`Grund ist Pflicht` est vrai** : la porte le lève (`repository.js:1913`)
  avant toute écriture, donc le motif de l'avis n'est jamais vide.
- **L'annonce existante n'est pas réécrite** : `schulungAngekuendigtMitOrt`
  l'enveloppe, et `ereignisse.js` garde son texte, son `an`, son `typ` et ses
  67 citations.
- **Le banc est honnête sur sa limite** : son cas ⑧⑧ dit lui-même qu'il prouve
  « le CÂBLAGE, pas le pixel », parce que `VerwaltungBereich.jsx` n'est monté
  nulle part dans la suite.

## Ce que je n'ai PAS couvert

- **Je n'ai pas joué le banc de la pièce** : elle vit sur une autre branche.
  J'ai en revanche **exécuté son `schulungAvis.js`** directement — c'est ainsi
  que ② est mesuré, et non lu.
- **Le rendu de la cloche** (`textAusTeilen`) : je prends le fichier au mot
  quand il dit qu'un `{t}` passe par `tt()`. Je n'ai pas relu ce lecteur.
- **Le push** : j'ai mesuré que le champ `text` ne porte pas le lieu, pas ce que
  la chaîne de push envoie réellement.
- **La fréquence réelle** des Schulungen anciennes sans date (poids de ⑤).
