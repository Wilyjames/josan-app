# A15 ② — « le Unterkunft-Manager voit qu'il doit chercher le logement »

**O6 · 23.10.2026 · sur `sim5/korrektur-o6`.**

## L'ordre, vérifié à la source

`38267cb2f`, §0 bis, 23.10.2026 à 04 h 43 — **mots de le propriétaire** (le texte le dit
de lui-même : « ORDRE DE LE PROPRIÉTAIRE (ses mots) »), point (1) :

> Unterkunft décidée dans le Wochenplan, tâche « chercher le logement » chez le
> Unterkunft-Manager, « Unterkunft freigegeben » dans les infos du salarié (A15)

## Ce que la mesure a trouvé d'abord

`src/modules/unterkunft/planFreigabe.js` (171 lignes) portait **déjà** les trois
faits — `PLAN_FREIGABE_SCHRITT`, `sucheAufgabe`, `freigabeHinweis`,
`planFreigaben` — et son banc les prouvait. Mais **aucun fichier de production ne
les appelait** : seul le banc les importait. Des faits sans écran, exactement la
forme que j'avais déjà nommée pour la porte Nachfassen du QM. **Le manager ne
voyait rien.** Le défaut n'était pas dans le calcul : il était dans l'absence
d'écran.

## Le correctif, et les deux étages

| fichier | cité par ligne | ce qu'il gagne | Δ lignes |
| --- | --- | --- | --- |
| `components/UnterkunftSucheAufgaben.jsx` | non (neuf) | `SucheAufgabenTafel`, **pure** | +63 |
| `components/UnterkunftUebersicht.jsx` | **oui**, 25 lignes, la plus haute 794 | une props, un montage | **0** (`3 3`) |
| `components/UnterkunftBereich.jsx` | **oui**, 15 lignes | la lecture et la composition | **0** (`3 3`) |
| `planFreigabe.js` | non | `wer`, `ort` découpés une seule fois | +16 −2 |

**Les deux fichiers cités restent neutres en lignes**, et la l.794 — la plus
haute citation de l'écran — n'a pas changé d'un octet : la ligne d'import (l.12),
la signature (l.132) et le site d'appel du cockpit sont **étendus sur place**, et
le montage prend la place d'une **ligne vide** (l.795).

## LA FAUTE QUE J'AI FAITE, ET QUE LA MESURE A DITE

Mon premier panneau avait **deux** exports : la table pure, et un enrobage qui
faisait la lecture lui-même par `useQuery`. L'écran montait l'enrobage. Résultat
mesuré : **17 clauses existantes ont rougi**, dans **trois fichiers que je n'ai
pas écrits** — `No QueryClient set, use QueryClientProvider to set one`.

La cause est une règle de la maison que j'avais sous les yeux : **cet écran est
PUR**. Il prend tout en props (`UnterkunftUebersicht({ unterkuenfte = [], … })`,
l.132), il ne lit rien, et c'est le cockpit `UnterkunftBereich.jsx` qui lit — ce
que `anker.js:7` énonce noir sur blanc. Ses bancs le rendent donc **sans
fournisseur de requêtes**. Un enfant lecteur greffé dans un écran pur casse
**tout ce qui le rend**.

La lecture est donc remontée à l'étage qui lit (`qEnt`, l.86 du cockpit), la
composition avec elle (`planFreigaben`, au site d'appel), et le panneau ne lit
plus rien. **La clause ⑥ rend ce retour impossible sans bruit** : elle rend
l'écran nu, sans fournisseur, et exige qu'il ne jette pas.

## Deux autres corrections que la mesure m'a imposées

* **Le nom sortait deux fois, les nuits trois.** Le panneau rendait `wer` en tête
  **puis** `text` en entier — et `text` commence par `wer` et finit par les
  nuits, que la colonne de droite porte déjà. `sucheAufgabe` **découpe** donc
  maintenant une seule fois (`wer`, `ort`, `naechte`) et **recompose** `text` à
  partir des morceaux, **au caractère près ce qu'il valait hier** pour ses
  lecteurs existants (la cloche). Une seule autorité de mot pour un seul fait.
* **Ma clause disait sept nuits ; il y en a six** (02 → 08 novembre). La maison
  compte les **nuits**, pas les jours, et `naechteDesDossiers` a raison. Le
  chiffre est figé pour qu'un correctif qui compterait les jours tombe.

## Les mesures

* **Rouge d'abord** : 4 rouges / 1 vert (`evidence/A15-TACHE-MANAGER/fix/rouge.txt`).
* **Vert après** : **6/6**, et le banc A15 qui existait déjà reste vert (22/22 à deux).
* **Sondes de mutation, chacune avec son assertion d'applicabilité** (`.../sonde.txt`) :
  * **A** — le montage retiré de l'écran, **l'import laissé** : ① rougit seule.
    **Ma première clause ① ne prouvait rien**, et c'est cette sonde qui l'a dit :
    elle cherchait le *mot* « UnterkunftSucheAufgaben », que la ligne d'import
    porte. Un import sans montage, c'est le défaut même qu'on corrige. Import et
    montage se jugent désormais **séparément**.
  * **B** — le champ `wer` retiré de la tâche : ② rougit seule, les quatre
    autres restent vertes.
* **Voisinage** : `src/modules/unterkunft/` entier — **85 fichiers / 1 137
  clauses / 0 rouge** (les 17 rouges éteints) ; puis les **9 bancs hors module**
  qui nomment l'écran, le cockpit ou `planFreigabe` — **147 clauses / 0 rouge** ;
  puis les inventaires d'ancres et d'écrans du LAUF 4.

## Ce qui n'est pas à moi, et que je ne touche pas

* **Le Kasten du Wochenplan** (`src/modules/einsatzsteuerung`) — à la
  coordination principale, qui y fait la Doppelbelegung. Routé.
* **L'écran du salarié** (« Unterkunft freigegeben » dans les infos) —
  `src/legacy/App.jsx`, interdit d'écriture pour moi, à O1. La fonction qui le
  sert **existe déjà** : `freigabeHinweis` (`planFreigabe.js`), et elle est
  mesurée. Routé en la nommant.
* **Les clés i18n** des cinq langues — à O1, qui les pose le même jour. Les mots
  allemands passent par `tt()` et s'afficheront tels quels d'ici là.
