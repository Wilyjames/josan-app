# ANFR-1 · Team Dispo › Anfragen — plus premium, mieux trié, mieux présenté

le propriétaire (09.11.2026) : « au niveau des Anträge le css et texte doit être plus
premium.. ça doit être mieux sortiert et mieux dargestellt. »

Captures du **monde de démo** (`?dev=dispo&welt=komm`, profil Administrator,
Team › Anfragen), bureau 1280 et 1920, téléphone 412, clair et sombre.
Aucune donnée personnelle : tout vient du monde de démo.

| | avant | après |
|---|---|---|
| bureau 1280 clair | `avant-1280-hell.png` | `apres-1280-hell.png` |
| bureau 1280 sombre | `avant-1280-dunkel.png` | `apres-1280-dunkel.png` |
| bureau 1920 clair | `avant-1920-hell.png` | `apres-1920-hell.png` |
| bureau 1920 sombre | `avant-1920-dunkel.png` | `apres-1920-dunkel.png` |
| téléphone 412 clair | `avant-412-hell.png` | `apres-412-hell.png` |
| téléphone 412 sombre | `avant-412-dunkel.png` | `apres-412-dunkel.png` |

## Ce qui change

**Mieux trié.** La file se lit en trois bandes — **Dringend** (en retard ou dû
aujourd'hui), **Diese Woche**, **Neu** —, chacune avec son point de couleur, son
compte et sa phrase. Aucune règle de priorité n'est nouvelle : c'est la
`dringlichkeit` déjà calculée, seulement nommée. Une bande vide ne paraît pas.
Dans la bande, l'ordre de la file est intact (le plus ancien devant), et la
ligne ne répète plus « Dringend » — la bande le dit une fois.

**Filtres.** Une seule rangée défilante : une Art sans demande se retire (elle
revient dès qu'elle a quelque chose), la puce choisie reste toujours là, et un
« N ohne Anfrage » discret dit ce qui dort. Les compteurs sont des chiffres
fins, plus des pastilles. La recherche est une pille dans la même barre ;
l'étiquette « MITARBEITER SUCHEN » ne crie plus (elle reste pour le lecteur
d'écran). Quand la place manque, la recherche passe dessous d'elle-même.

**Texte plus fin.** « wartet seit 20 Tagen » → **« 20 Tage »**, une pastille
tabulaire teintée selon l'attente (neutre, or, bordeaux). La phrase entière
reste dans `aria-label` et `title` : rien n'est perdu pour le lecteur d'écran.

**Palette.** Bleu nuit + or, la palette de Team Dispo : nom et titres en nuit,
action première en nuit sur or, action seconde en filet ; en sombre le nuit
devient la tinte de la maison et l'or prend l'action première.

## Décisions

1. **Spécificité, sans toucher au fichier d'un autre lot.**
   `src/styles/refonte/kommunikation.js` écrit la file sous `.rf-komm-msgs .mz-*`
   (0,2,0) et vient **après** dans `qualitaet.js` : elle gagnait sur tout.
   Ce fichier ne m'appartient pas (KOMM-12 travaille dans le même territoire).
   Donc : rien n'y est modifié ; les règles du panneau portent
   `.mz-zentrale.rf-komm-msgs` (0,3,0) et gagnent d'elles-mêmes. Les cibles au
   pouce du téléphone (`[class*=rf-komm] :is(…):not(#rf-komm-44)`, (1,2,0))
   restent plus fortes — c'est voulu.
2. **Un seul ascenseur.** `styles/scrollFein.js` bornait `.mz-schlange .mz-liste` :
   avec les bandes, chaque bande aurait eu le sien. Le panneau de Team défile,
   les bandes non.
3. **Aucune borne de banc montée.** Le balayage flex a signalé un cas neuf
   (`mz-leiste>mz-filter`) : la cause a été retirée — un `min-width:0`
   redondant sur un conteneur `overflow-x:auto`, qui a déjà 0 par la spec —,
   le registre `src/diagnose/flex-zeilen.json` n'est pas touché.
4. **Aucune perte de fonction** : mêmes gestes (Antworten / Entscheiden /
   Öffnen / Archivieren), mêmes droits, mêmes RPC, mêmes ancres, rien de neuf
   au serveur.

## Banc

`src/modules/mitteilungen/__tests__/anfragen-premium.test.jsx` verrouille le
NOUVEAU rendu, aussi strictement que l'ancien l'était : bandes et ordre,
puces à zéro retirées, âge court + phrase entière au lecteur d'écran, palette
nuit/or en clair et en sombre, coupe du téléphone, préfixe de spécificité,
et les règles de la maison (pas de hex, pas de dégradé, pas de fixed/sticky,
pas de z-index, pas de transform, pas de px de police).
