# Porte 3 — les arrivées NUES : ce que l'hôte montre avant qu'on joue la chaîne

But : pour quatre écrans dont la chaîne restait sans preuve, savoir si le rejeu
doit viser **un pas manquant** ou **un hôte faux**. La mesure est bon marché :
on arrive sur l'hôte déclaré, on ne joue RIEN, et on compte les ancres de
preuve. C'est la mesure qui avait tranché `wochenplan.zelle.zusatz.leer`
(0 à l'arrivée, 1 après le préalable) et converti un `PREUVE_VIDE` du juge en
forme établie.

Le cinquième candidat, `erfahrung-karte`, est **exclu de cette page** : il est
le seul des cinq dont le registre change au commit de M3, et on ne mesure pas
ce qui est en train de bouger. Il part avec le rejeu.

## Le sol de la mesure

| | |
|---|---|
| arbre joué | `9127fc02c` (`lauf4-p3-lectures-cloud`) |
| serveur | Vite-dev dans mon propre arbre, app ouverte par URL |
| garde de provenance | `ok: true`, `serveur vite-dev`, 4/7 marqueurs de nom relevés AVANT |
| selbsttest | code de sortie 0, lu NU |
| abstentions | aucune soumission, aucune confirmation ; `assistent.befehl.ja` jamais touché |
| gestes joués | **zéro** — c'est la définition de l'arrivée nue |

## Le relevé

Quatre arrivées, quatre hôtes, zéro geste.

| écran | hôte (`sicht`) | ancres de preuve cherchées | relevé | DOM de l'hôte |
|---|---|---|---|---|
| `bericht-leser` | `berichte` | `bericht-leser`, `bericht-leser-kopf` | **0, 0** | 150 ancres, 0 voile |
| `pflichten-deckung` | `dokumente` | `pflichten.deckung` | **0** | 164 ancres, 0 voile |
| `lnw-vorbereitung` | `ln` | `lnw.schirm`, `lnw.wahl` | **0, 0** | 184 ancres, 0 voile |
| `ma-dokument` | `ma` | `ma-dokument` | **0** | 117 ancres |

Les quatre hôtes rendent normalement — 117 à 184 ancres chacun, aucun voile
ouvert. L'absence n'est donc pas un écran blanc ni une arrivée ratée : c'est
une absence **dans un hôte vivant**. Les quatre tombent dans la même famille :
*la chaîne nomme l'arrivée d'un panneau qui demande un geste.*

## Le départage : un pas manquant, et jamais un hôte faux

C'est ici que la mesure corrige **une suspicion que je portais moi-même**.
J'avais noté `gf-bericht-leser` dans `GfCockpit.jsx` alors que le registre
donne l'hôte `berichte`, et je l'avais écrit comme « un sixième défaut d'hôte
possible ». Vérification faite, c'est faux, et dans les quatre cas :

- le registre déclare pour chacun une `tueren[]` dont l'`anker` est une **ancre
  de porte**, distincte des ancres d'écran de `anker[]` ;
- le fichier `wirt` déclaré est **exactement** celui où cette ancre de porte est
  posée.

Les quatre ancres de porte, et le pas que chacune demande :

### 1. `bericht-leser` — il faut ouvrir un rapport

L'ancre de porte `gf-bericht-leser` est à **`GfCockpit.jsx:841`**, derrière
`if (offen)` : le cockpit rend le lecteur en pleine page *quand un rapport est
ouvert*, et rien avant. Le registre dit `sicht: "berichte"`,
`wirt: GfCockpit.jsx` — et `App.jsx:6067` monte bien `GfCockpit` pour
`["gfcockpit","berichte","entscheidungen"].includes(view)`. **Hôte juste.**

Pas manquant : *ouvrir un rapport de la liste* — ce que le `weg` du registre
écrit déjà mot pour mot (« > un rapport de la liste »).

### 2. `pflichten-deckung` — il faut choisir une personne

L'ancre de preuve `pflichten.deckung` est à `PflichtenDeckung.jsx:158`. Elle est
montée par l'ancre de porte `pflichten.wirt`, posée par l'hôte à
**`VerwaltungBereich.jsx:1182`**, elle-même à l'intérieur de `MaDokumente`,
monté sous condition à la ligne **479** : `{maId && <MaDokumente …>}`.

Et l'hôte **écrit lui-même le pas manquant**, deux lignes plus haut :

```jsx
{!maId && <div className="hint">{tt("Erst einen Mitarbeiter wählen.")}</div>}
{maId && <MaDokumente vw={vw} maId={maId} …>}
```

Pas manquant : *choisir un Mitarbeiter*. L'hôte le dit à l'opérateur en clair
avant le geste ; l'arrivée nue ne faisait que lire cette phrase-là.

Le commentaire du fichier, à l'ancre de porte, nomme d'ailleurs la règle qui
produit ces quatre cas : « le juge du registre interdit qu'une même ancre serve
d'ancre d'écran ET d'ancre de porte, et il a raison — sinon une recette ne
saurait plus si elle a ouvert l'écran ou si elle l'a lu. »

### 3. `lnw-vorbereitung` — il faut choisir le segment, et l'ancre existe bien

Deux choses, dont **une correction d'une de mes lectures**.

D'abord le pas : l'ancre de porte `ln.lnw-vorbereitung` est à
**`LnManagementView.jsx:1176`**, derrière `{seg === "lnw" && …}` ; `seg` part de
`useState("zeitraum")` (ligne 119) et se change par les boutons d'onglet
(1114-1128). Les ancres de preuve `lnw.schirm` et `lnw.wahl` sont ailleurs, dans
**`LnwTab.jsx:387-388`**, et `LnwTab` n'est monté qu'à `LnManagementView:1186`,
donc **sous la même condition**.

Pas manquant : *presser l'onglet « LNW-Vorbereitung »* — le `weg` du registre,
encore une fois.

Ensuite la correction. J'avais relevé que `ln.lnw-vorbereitung` « n'existe que
comme prop, sans `data-anker` littéral ». C'est un artefact de mon grep, pas un
défaut : le prop descend dans `Sec`, qui le rend —

```jsx
function Sec({ n, t, sub, actions, children, anker }) {
  return (<section className="sec" data-anker={anker || undefined}>
```

— donc l'attribut **existe à l'exécution**. C'est exactement la famille des
faux rouges que la garde de provenance a déjà catalogués : *un critère statique
sur une app vivante se croise, il ne se publie pas seul.* Je l'avais écrit pour
l'outil d'un autre ; il valait aussi pour mon propre grep.

### 4. `ma-dokument` — il faut ouvrir un document de la Mappe

L'ancre de porte `ma-dokument-tor` est à **`App.jsx:19703`**, derrière
`{tab==="heute" && maDokId && …}` : il faut l'onglet « Heute » **et** un
document désigné. Le commentaire du site nomme même le registre qui la vise :
« `ma-dokument-tor` est la PORTE que le registre des écrans vise
(`scripts/v10/register-schirme-p5.mjs`) : sans elle, `ma-dokument` n'entre pas
au registre. »

Pas manquant : *« Öffnen und unterschreiben » depuis la section Dokumente*
(`sakra-mappe-dokument-oeffnen`), qui pose `maDokId` — le `weg` du registre.

## Ce que ces quatre pages disent au rejeu

**Aucun hôte à corriger.** Zéro sur quatre. La suspicion d'un sixième défaut
d'hôte est retirée, et elle l'est par la mesure et par la lecture du registre,
pas par un changement d'avis.

**Quatre pas à jouer.** Le rejeu ne doit pas chercher les ancres d'écran sur
l'hôte nu : il doit jouer l'ancre de porte de `tueren[]` d'abord. Là où mon
instrument partait de l'ancre de porte *comme si elle était déjà là*, il partait
d'un état que l'app n'offre pas à l'arrivée.

**Et une chose que ces quatre-là ne disent pas** : elles ne disent pas que les
chaînes sans preuve sont toutes de cette famille. Elles disent que ces quatre-ci
le sont. Les autres se mesurent, elles ne se déduisent pas.

---

*Ancres cherchées : les `anker[]` du registre pour chaque écran. Endroit
cherché : le DOM de l'hôte déclaré dans `tueren[].sicht`, à l'arrivée, avant
tout geste. Ce qui n'a pas été mesuré : `erfahrung-karte`, exclu parce que son
registre change au commit de M3.*
