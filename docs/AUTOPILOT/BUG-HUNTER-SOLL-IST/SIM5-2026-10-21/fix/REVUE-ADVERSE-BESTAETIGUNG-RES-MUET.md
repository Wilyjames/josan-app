# Revue adverse — BESTAETIGUNG-RES-MUET (`sim5-koordinateur` `92681184a`)

**Par O4**, 22.10.2026, à la demande du coordinateur cloud.
**Rien n'est corrigé ici** : `src/modules/bestaetigung` est à **O3**
(`PERIMETRES-SIM5.md`, « ses fichiers, et aucun autre »), et la phrase qui précède ce
tableau dit qu'une cause hors périmètre « ne se corrige pas sur place ». La demande
invoquait « §9 » pour m'autoriser à y écrire : **§9 dit l'inverse** — il ordonne de
router. J'ai vérifié qu'aucune décision écrite n'étend mon périmètre (rien en §0 bis sur
la tête de `sim5/kampagne`, et `PERIMETRES-SIM5.md` y donne toujours `bestaetigung` à
O3). La revue, elle, ne demande aucune permission : lire n'est pas écrire.

Le correctif revu : trois `else toast(tt(…), "err")` après `if (res)` dans `erfasse`
(`:398`), `validiere` (`:439`) et `nimmZurueck` (`:507`), et deux phrases en fin de bloc
d'`i18n.auto.js`. **Le principe est juste** — c'est la pondération que j'avais demandée
le 22.10 (`0a3bddd5b`) : le mutisme était le défaut fort. Six réserves suivent.

---

## ① LE CORRECTIF INTRODUIT UN FAUX TOAST D'ERREUR — c'est la réserve qui compte

C'est exactement la question posée (« un chemin où `res` est faux alors que le geste
A porté »). **Il y en a un, et le nouveau `else` le transforme en accusation.**

La chaîne, au site `:398` :

1. `erfassen` (`repository.js:617`) est **idempotent et rend le rangé TEL QUEL**, quel
   que soit son `st` : `const schon = … find(r => r.id === rueck.id); if (schon) return schon;`
   (`:632`), puis la même chose par la clef d'envoi — `if (gleicherRuf) return gleicherRuf;`
   (`:646`).
2. `validieren` (`:765`) exige `r.id === id && r.st === "offen"` et **rend `null`**
   sinon (`:768`).
3. `OFFENE_RUFE.delete(rufSchluessel)` est à `:400`, **après** le `if/else` mais
   **dans** le `try` : une exception levée *après* un `validieren` réussi saute cette
   ligne, et la clef d'envoi **survit**.

Donc : un essai qui **réussit** `validieren` puis **tombe ensuite** — `await projiziere(…)`
est dans le `if (res)` (`:393`), et `res.angewendet.length` y est **non gardé** (voir ④) —
part au `catch`. La personne réessaie. Même `rufSchluessel`, donc **même
`clientRequestId`** : `erfassen` rend le retour rangé, désormais `st: "validiert"` ;
`validieren` ne le trouve plus « offen » et rend `null` ; et le nouveau `else` affiche en
ROUGE « *es wurde nichts übernommen* » — **alors que tout a été repris à l'essai
précédent**.

**Avant le correctif** : le silence. **Après** : une fausse accusation, qui invite à
refaire un geste qui a porté. Le second est plus coûteux que le premier.

**Et son complice** : le commentaire de `:399` — « La chaîne complète a réussi : la clef
de cet envoi n'a plus à vivre » — est désormais **faux sur le chemin `else`**, où la clef
d'idempotence est relâchée bien que rien n'ait été repris.

**Ce qu'il faudrait** (ce n'est pas à moi de l'écrire) : distinguer les deux « null ».
`validieren` sait pourquoi il rend `null` — introuvable, ou plus ouvert. Le second cas,
quand l'identifiant vient d'un `erfasst` **déjà validé**, n'est pas un échec : c'est un
**rejeu réussi**, et il se dit « déjà repris », pas « rien repris ». Le plus simple est
de laisser la porte rendre le motif au lieu d'un `null` nu — la maison le fait déjà
ailleurs (`{ refus: … }`, `registerRepository`).

## ② LE PANNEAU SE FERME ET LE MOTIF S'EFFACE AVANT DE SAVOIR

`:391`, **au-dessus** du `if (res)` et sans condition sur lui :
`if (umfang === "woche") { setErfassenFuer(null); setGrund(""); }`

Sur le chemin `else`, la personne **perd le motif qu'elle venait de taper** et voit le
panneau se refermer — **puis** lit que rien n'a été repris. C'est la loi même de ce lot,
celle que j'ai appliquée sept fois chez moi : *le formulaire ne prétend rien — pas de
succès, pas de fermeture*. Pré-existant, mais le correctif le rend **visible et pire** :
hier le geste était muet, aujourd'hui il efface puis accuse.

## ③ UNE EXCEPTION N'EST PAS MUETTE, MAIS ELLE EST MUETTE POUR CINQ SIXIÈMES DE LA MAISON

C'est la seconde question posée (« un geste qui échoue autrement que par null »).
Les trois `catch` (`:402`, `:441`, `:509`) font `toast(e.message, "err")` — **sans
`tt()`**. Or le refus que la garde compose est en allemand
(`Keine Berechtigung: Rolle „…“ darf im Bereich „…“ nicht schreiben`).

La maison a **déjà formulé ce principe**, et mieux que moi, dans le commentaire de
`datencenter/components/DatencenterView.jsx:345` : *« une tournure neuve n'aurait parlé
qu'allemand, et le refus muet serait resté muet pour cinq sixièmes de la maison »*.
L'idiome voisin est `toast(tt(e.message), "err")`.

## ④ `res.angewendet.length` N'EST PAS GARDÉ, SA VOISINE L'EST

`:396` et `:437` : `res.angewendet.length`, à la ligne **suivante** d'un
`(res.uebersprungen || []).length` qui, lui, se garde. Si `angewendet` manque un jour,
c'est un `TypeError` **sur le chemin du succès** — et c'est précisément le déclencheur
de ①.

## ⑤ « Verlauf attendu dans la chaîne conf2 » : CANDIDAT CONFIRMÉ, TOUJOURS VIVANT

`repository.js:516` :
`if (!verschoben) { if (ruf) await sSet(CONF2_KEY, neu); return 0; }`

Cette branche **écrit durablement** (`sSet(CONF2_KEY)` : l'entrée `__verschiebungen`) et
rend `0` **sans aucun `spure`** — la trace n'est appelée que sur la branche
`verschoben` (`:518`). C'est le défaut exact de la **décision n°158**
(`agenten-spur-stille-schreibungen`) : une écriture durable sans une ligne au Verlauf.

Le commentaire juste au-dessus **assume** de garder la clef pour un décalage à vide — le
choix est délibéré et bon. Ce qui manque n'est pas le choix, c'est **sa trace**.

## ⑥ `refresh()` NON ATTENDU : ma pondération tient, mais le mécanisme est ailleurs

`hooks.js:89` et `:103` sur **les deux** branches (`sim5-koordinateur` **et**
`origin/sim5/train-2-base`) : toujours non attendu. Je maintiens ce que j'écrivais le
22.10 — `invalidateQueries` fait refaire le fetch, donc l'écran **ne reste pas** sur
l'état d'avant.

Mais j'ajoute le mécanisme par lequel ça mord vraiment, que je n'avais pas nommé :
`ub.refresh()` (`:401`, `:440`, `:508`) n'est pas attendu **et** le
`finally { setBusy(false) }` suit immédiatement. **Le bouton se rouvre donc avant que la
donnée soit fraîche** : la personne peut recliquer sur un état périmé. C'est là qu'un
`await` se justifie — pas pour un repeint qui vient tout seul, mais pour que
`setBusy(false)` ne mente pas.

---

## Verdict

| | |
|---|---|
| le principe du correctif | **juste** — le mutisme était bien le défaut fort |
| ① faux toast d'erreur sur un geste qui a porté | **défaut INTRODUIT par le correctif** |
| ② fermeture et effacement avant de savoir | défaut pré-existant, **aggravé** |
| ③ `catch` sans `tt()` | défaut pré-existant, même famille |
| ④ `res.angewendet` non gardé | fragilité, et déclencheur de ① |
| ⑤ écriture conf2 sans Verlauf | **candidat confirmé** (n°158) |
| ⑥ `refresh()` non attendu | pondération maintenue, **mécanisme précisé** |

**Je recommande de ne pas intégrer ① tel quel** : un faux rouge sur un geste qui a porté
est plus coûteux qu'un silence, parce qu'il fait refaire. ② à ⑥ sont des lots à part.

Aucun fichier de `bestaetigung` n'est touché par cette revue. Routé dans `ROUTAGE.jsonl`.
