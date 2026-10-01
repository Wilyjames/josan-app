---
name: clic-hors-ecran-vert
description: "7e forme du faux vert — el.click() réussit sur un élément HORS écran ; mesurer le rectangle face à la fenêtre, sinon une sonde verte cache une porte inatteignable"
metadata: 
  node_type: memory
  type: feedback
  originSessionId: 65928afb-ad44-4261-8c2f-8e6a2dfbf098
  modified: 2026-09-12T02:24:47.580Z
---

12.09.2026, recette de la réception (Wortlaut 197 bis). La sonde disait
« l'aperçu s'ouvre », « le PDF se monte », « Herunterladen rend le fichier » :
tout vert. À l'écran, la fenêtre d'aperçu était posée à **top = -376 px** dans
une fenêtre de 900 ; son en-tête et son bouton de téléchargement étaient
entièrement au-dessus du bord. Le destinataire ne pouvait ni lire le nom, ni
télécharger, ni fermer. La sonde ne l'avait pas vu parce que `b.click()`
atteint un bouton hors écran.

**Why:** « monté dans le DOM » et « visible par l'homme qui clique » sont deux
faits différents. Un clic programmatique ne franchit aucune des barrières
qu'un humain rencontre (hors écran, recouvert, `pointer-events`, hauteur nulle).

**How to apply:** pour toute porte qu'un humain doit atteindre, mesurer
`getBoundingClientRect()` de l'élément ET de son en-tête face à
`window.innerWidth/innerHeight`, et l'affirmer. Pour une fenêtre modale,
mesurer aussi le rect du FOND : s'il ne fait pas la taille de l'écran, le
`position:fixed` a été capturé par un ancêtre.

**La cause trouvée ce jour-là, à garder en tête :** `backdrop-filter` (comme
`transform`, `filter`, `perspective`, `contain`, `will-change`) sur un ancêtre
crée un BLOC CONTENANT pour les `position:fixed` descendants. L'aperçu était
rendu dans le panneau de la cloche, sous `HEADER.mainbar` qui porte
`backdrop-filter: saturate(1.35) blur(14px)` : le fond « fixed » mesurait 68 px
de haut (la barre) au lieu de l'écran, et centrait une fenêtre de 820 px dedans,
d'où exactement (68-820)/2 = -376. Le remède est un `createPortal` sur
`document.body`. L'instrument qui cherche ce piege partout : `scripts/v10/schirm/proben/rz-fixed-im-rahmen.schirm.mjs` (lecture seule) ; le defaut lui-meme porte le n°422 et son banc garde les trois pieces du raisonnement. Voir [[banc-nest-pas-navigateur]], [[faux-vert-picto-du-bouton]],
[[clic-sur-l-emballage]].

## Le pendant : mesurer ce qu'un voile RECOUVRE (12.09.2026)
Un calque `position:fixed` invisible ne cache rien a l'oeil et prend quand meme
les clics. `.nbell-ov` (rattrape-clic de la cloche, `inset:0`) ne couvrait que
les 68 px de la barre et etait AU-DESSUS en 9 points sur 9 : pendant que la
cloche etait ouverte, il volait les clics de la loupe, de la langue, du 🔑 et de
la deconnexion. J'avais d'abord ecrit « residu, pas un defaut » parce que la
fermeture passe par un ecouteur document : c'etait trop indulgent.
**Regle :** pour tout voile, demander `document.elementFromPoint` en plusieurs
points de son rectangle ; un element invisible qui repond « moi » est un voleur
de clics. La sonde `rz-fixed-im-rahmen.schirm.mjs` le fait sur sept releves,
dont la modale du mot de passe et la barre laterale en 390x844.

## Deux filtres et deux trouvailles (12.09.2026)
**Filtre a poser sur toute sonde qui compte des rects :** un element reserve aux
LECTEURS D'ECRAN (`clip-path: inset(50%)`, largeur 1 px, `visibility:hidden`,
`opacity:0`) a un rectangle qui sort de l'ecran alors que RIEN n'est visible.
Sans ce filtre, une sonde crie au debordement sur les en-tetes de tableaux
passes en mode cartes (onze faux positifs mesures par la fenetre de campagne).
Un voile a deux dimensions d'au moins 8 px.
**Les erreurs de console sont une mesure :** en posant ce filtre, la sonde a
trouve qu'en PRODUCTION la police Inter n'a jamais charge (lien
fonts.googleapis.com dans index.html contre `style-src 'self' 'unsafe-inline'`
de public/_headers) — et qu'un banc GARDAIT l'etat casse en exigeant cette
chaine. Remede : servir la police depuis son propre domaine.
**Chercher un mot dans un PDF :** jsPDF espace les mots a l'interieur des
cellules (« DURCHGEFÜH RT ») ; comparer AUSSI sur le texte sans espaces, sinon
un mot interdit se deguise entre deux items.
