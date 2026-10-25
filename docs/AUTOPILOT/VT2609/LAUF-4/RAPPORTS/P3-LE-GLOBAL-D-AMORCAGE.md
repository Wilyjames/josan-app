# `window.__SEED__` — l'inconnue fermée, avec sa preuve

La question posée est une question de **sécurité pour toutes les fenêtres de
mesure** : si un global injecté au démarrage écrit le monde, toutes les gardes
de la campagne — les dix-huit verbes, les deux abstentions, le refus de cliquer
un bouton d'exécution, le refus de transporter un état de session — sont
contournées **par en dessous**, et aucune fenêtre ne le saurait.

**Réponse : non, ce n'est pas injectable sans le vouloir. L'inconnue est fermée,
et voici les quatre preuves.** Lecture de code seule, aucun navigateur.

## Et d'abord : ma propre note avait lancé une fausse piste

Mon relevé des écritures disait « **aucun poseur dans `src/` — il vient de
l'extérieur (page hôte, harnais)** ». **C'est l'inverse.** La coordination a
donc cherché dans le harnais ce qui était dans l'app, avec le soupçon le plus
inconfortable possible : que notre propre outillage écrive le monde. Je corrige
ma phrase à sa source, parce que c'est elle qui a orienté la recherche.

## ① Qui le pose, et où : l'app elle-même, dans un fichier TÉLÉCHARGÉ

`src/legacy/App.jsx`, dans `exportSeedApp(data, hinweise, toast)` :

```js
const doc = document.documentElement.cloneNode(true);
…
doc.querySelectorAll("script[data-seed]").forEach(s => s.remove());
const s = document.createElement("script"); s.setAttribute("data-seed", "1");
s.textContent = "window.__SEED__=" + JSON.stringify(seed).replace(/<\/script/gi, "<\\/script") + ";";
const babel = doc.querySelector('script[type="text/babel"]');
if (!babel) throw new Error("Quelltext nicht gefunden");
babel.parentNode.insertBefore(s, babel);
downloadText(`Josan_App_mit_Daten_${heuteIso()}.html`, "<!DOCTYPE html>\n" + doc.outerHTML, "text/html");
```

**Le global n'est jamais posé dans la page qui tourne.** L'app **clone** son
propre document, y insère un `<script data-seed="1">` qui pose le global, et
**télécharge le tout** comme un fichier autonome —
`Josan_App_mit_Daten_<date>.html`. Le toast le dit : « App-Datei mit
eingebetteten Daten erzeugt — an die Mitarbeiter weitergeben ». C'est la copie
de l'app destinée aux salariés qui n'ont pas Excel.

Le geste est un bouton, **réservé à l'administrateur** :
`{istAdmin(drole) && <button … onClick={() => exportSeedApp(data, hinweise, toast)}>📲 App-Datei mit Daten (für Mitarbeiter)</button>}`.

## ② Quand il est lu : seulement au boot DE CE FICHIER, et sur un monde vide

`App.jsx` : `if((!idx||!idx.length) && typeof window!=="undefined" && window.__SEED__){ … }`

Deux conditions, et la première est une garde de fond : **l'index du plan doit
être vide**. Le global ne peut donc amorcer que ce qui n'existe pas encore, et
seulement dans une page où le script en ligne l'a posé **avant** le démarrage de
l'app — c'est-à-dire dans le fichier exporté, pas ailleurs.

## ③ Pourquoi il n'est pas injectable sans le vouloir — quatre raisons indépendantes

**a) C'est un global de `window`, pas un stockage.** Il ne survit pas à un
rechargement et **aucune session précédente ne peut le laisser derrière elle**.
L'hypothèse du « reste de session » est structurellement impossible : il n'y a
rien à rester.

**b) Aucun outil de la campagne ne le pose.** `grep -rn "__SEED__" scripts/`
rend **zéro**. Et voici, en regard, **tout** ce que l'outillage injecte
réellement par `addInitScript` — la liste est courte et elle est close :
l'horloge de la maison (`uhrQuelle`, qui pose `__josanUhr`), le guetteur de
toasts (`TOAST_QUELLE`), un compteur (`ZAEHLER_QUELLE`), une clef de thème dans
`localStorage`, un désenregistrement de service worker, et une source de
code-barres. Les seuls `window.__*` posés dans `scripts/` sont `__maskieren`,
`__511` et `__WELT511`, tous dans `scripts/handbuch/`, c'est-à-dire les sondes
du manuel. **Rien n'amorce un monde.**

**c) Le producteur ne peut plus produire.** L'export exige
`doc.querySelector('script[type="text/babel"]')` et jette
`new Error("Quelltext nicht gefunden")` s'il ne le trouve pas. Or
`index.html` n'en contient **plus aucun** (compté : zéro) — cette cible
appartient à l'époque du fichier unique avec Babel dans le navigateur, avant
Vite. **Donc l'export échoue aujourd'hui, et aucun fichier d'amorçage neuf ne
peut être fabriqué.**

**d) Et mon propre instrument ne pose rien de tel** : il injecte l'horloge —
non, même pas : il n'injecte **que** la clef de densité du Wochenplan
(`josan:wochenplan:dichte` à `detail`), et aucune horloge, puisque la date du
conteneur tombe déjà dans la semaine peuplée.

## ④ La seule route qui reste, et la consigne qui en découle

Il reste **un** chemin, et il est volontaire : **ouvrir un ancien fichier
`Josan_App_mit_Daten_*.html`**, produit avant la migration Vite. Là, le global
est dans la page par construction, et s'il tombe sur un index vide il amorce le
monde — **ce qui est le but de ce fichier**, pas un défaut.

**La consigne, courte, pour toute fenêtre qui mesure un écran :**

> On mesure l'app **servie** — un Vite de développement dans son propre arbre,
> ou un `dist` daté. **Jamais un fichier `Josan_App_mit_Daten_*.html`** : ce
> n'est pas l'app, c'est une copie d'amorçage, et elle sème par dessein. Si le
> nom du fichier mesuré commence par `Josan_App_mit_Daten`, la mesure est à
> jeter et le monde est à vérifier.

## Ce que cette enquête apprend au-delà du cas

**Une inconnue se ferme avec sa preuve, sinon elle se réouvre au premier
doute** — et celle-ci s'était déjà réouverte une fois, sur ma propre
formulation. Mon « il vient de l'extérieur » n'était pas une mesure : c'était
une **déduction par absence** (« je n'ai pas trouvé, donc c'est ailleurs »), et
elle a envoyé la coordination chercher un défaut dans son propre outillage.

C'est la même faute de forme que mes trois autres de la nuit, dans une
quatrième robe : les deux faux verts testaient une forme possible de la chose,
le faux rouge lisait le mauvais champ, l'audit statique publiait sans croiser —
et ici, **une absence de preuve a été rendue comme une preuve d'absence**, puis
retournée en affirmation positive sur l'extérieur. Le remède est le même que la
loi du croisement : **ne conclure que sur ce qu'on a mesuré, et nommer
l'endroit où on a cherché.**
